// Change detection for stored hours.
//
// Fetches each unique official sourceUrl from data/locations.ts,
// pulls time ranges (like "9:00 AM-8:00 PM") out of the page text,
// and compares them with the weekly hours QuietHaven stores. Pages
// whose printed times no longer match are listed for a human to
// check - this script NEVER edits app data and never publishes times
// it finds. Sites that block bots are reported as "skipped".
//
// Run it like:
//   node --no-warnings scripts/audit-changes.mjs
//
// Output: a summary on screen plus docs/audit/changes-latest.json
// (gitignored - regenerate it any time).
import { mkdirSync, writeFileSync } from 'node:fs';
import { locations } from '../data/locations.ts';

// Official pages write times many ways: "9:00 AM–8:00 PM", "9 a.m. to
// 8 p.m.", "10am-6pm". Every variant is canonicalized to
// "H:MMAM-H:MMPPM" with minutes filled in, so formats never differ.
const RANGE_PATTERN =
  /(\d{1,2})(?::(\d{2}))?(AM|PM)(?:-|TO)(\d{1,2})(?::(\d{2}))?(AM|PM)/g;

function canonical(h1, m1, mer1, h2, m2, mer2) {
  const mm = (m) => (m ?? '00').padStart(2, '0');
  return `${Number(h1)}:${mm(m1)}${mer1}-${Number(h2)}:${mm(m2)}${mer2}`;
}

// "9:00 AM–8:00 PM" -> "9:00AM-8:00PM" so stored times compare equal.
function normalizeRange(value) {
  if (!value || value === 'Closed' || value === '24 hours') return null;
  const compact = value
    .toUpperCase()
    .replace(/\s+/g, '')
    .replace(/A\.M\./g, 'AM')
    .replace(/P\.M\./g, 'PM')
    .replace('–', '-');
  const match = compact.match(
    /(\d{1,2})(?::(\d{2}))?(AM|PM)-(\d{1,2})(?::(\d{2}))?(AM|PM)/,
  );
  return match ? canonical(...match.slice(1)) : compact;
}

function extractPageTimes(html) {
  const text = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .toUpperCase()
    .replace(/A\.M\./g, 'AM')
    .replace(/P\.M\./g, 'PM')
    .replace(/\s+/g, '');
  const found = new Set();
  for (const match of text.matchAll(RANGE_PATTERN)) {
    found.add(canonical(...match.slice(1)));
  }
  return found;
}

// Group locations by source page so each page is fetched only once.
const bySource = new Map();
for (const location of locations) {
  const url = location.sourceUrl;
  if (!bySource.has(url)) bySource.set(url, []);
  bySource.get(url).push(location);
}

const results = [];
let fetched = 0;

for (const [url, group] of bySource) {
  const names = group.map((l) => l.name).join(', ');
  const stored = new Set();
  let has24h = false;
  for (const location of group) {
    if (!location.hours) continue;
    for (const value of Object.values(location.hours)) {
      if (value === '24 hours') has24h = true;
      const normalized = normalizeRange(value);
      if (normalized) stored.add(normalized);
    }
  }

  let pageTimes;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'QuietHavenChangeAudit/1.0 (quiethaven.app@gmail.com)',
      },
    });
    clearTimeout(timer);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    pageTimes = extractPageTimes(await response.text());
  } catch (error) {
    results.push({
      url,
      locations: names,
      status: 'skipped',
      reason: `Could not fetch (${error.message}) - check manually`,
    });
    continue;
  }
  fetched += 1;

  if (has24h) {
    results.push({ url, locations: names, status: 'skipped', reason: 'Open-24-hours place - times not compared' });
    continue;
  }

  const missing = [...stored].filter((t) => !pageTimes.has(t));
  const extra = [...pageTimes].filter((t) => !stored.has(t));

  if (missing.length === 0 && extra.length === 0) {
    results.push({ url, locations: names, status: 'ok' });
  } else {
    results.push({
      url,
      locations: names,
      status: 'check',
      storedNotOnPage: missing,
      onPageNotStored: extra.slice(0, 8),
      onPageNotStoredCount: extra.length,
      note: 'Page may list other branches, holiday hours, or program times - verify before changing anything.',
    });
  }

  // Be polite to official sites: one request at a time, small pause.
  await new Promise((resolve) => setTimeout(resolve, 300));
}

mkdirSync('docs/audit', { recursive: true });
const summary = {
  ok: results.filter((r) => r.status === 'ok').length,
  check: results.filter((r) => r.status === 'check').length,
  skipped: results.filter((r) => r.status === 'skipped').length,
};
writeFileSync(
  'docs/audit/changes-latest.json',
  JSON.stringify(
    { generatedAt: new Date().toISOString(), summary, results },
    null,
    2,
  ) + '\n',
);

console.log(`\nFetched ${fetched} of ${bySource.size} official pages.`);
console.log(`OK (times match):        ${summary.ok}`);
console.log(`CHECK (times differ):    ${summary.check}`);
console.log(`SKIPPED (could not fetch): ${summary.skipped}`);
for (const r of results) {
  if (r.status === 'check') {
    console.log(`\nCHECK ${r.locations}`);
    if (r.storedNotOnPage.length) console.log(`  stored but not on page: ${r.storedNotOnPage.join(', ')}`);
    if (r.onPageNotStoredCount) console.log(`  on page but not stored (${r.onPageNotStoredCount}): ${r.onPageNotStored.join(', ')}`);
  } else if (r.status === 'skipped') {
    console.log(`\nSKIPPED ${r.locations} - ${r.reason}`);
  }
}
console.log('\nFull report: docs/audit/changes-latest.json');
console.log('Nothing was changed in the app data. Verify flagged pages yourself before editing hours.');
