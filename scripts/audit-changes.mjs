// Change detection for stored hours.
//
// Fetches each unique official sourceUrl from data/locations.ts,
// pulls time ranges (like "9:00 AM-8:00 PM") out of the page text,
// and compares them with the weekly hours QuietHaven stores. Pages
// whose printed times no longer match are listed for a human to
// check - this script NEVER edits app data and never publishes times
// it finds. Sites that block bots are reported as "skipped".
//
// When a city's main site blocks automated fetching, official
// fallbacks are tried instead: the system's LibCal hours page, its
// official calendar, or a system-wide hours page. These are the
// venue's own published pages - never scraped-around bot walls.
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
  // 24-hour ranges like "9:00-18:00" (some official calendars use these).
  const to12 = (h, m) => {
    const hour = Number(h) % 24;
    const meridiem = hour >= 12 ? 'PM' : 'AM';
    const h12 = hour % 12 === 0 ? 12 : hour % 12;
    return `${h12}:${m}${meridiem}`;
  };
  for (const match of text.matchAll(/(\d{1,2}):(\d{2})-(\d{1,2}):(\d{2})(?!AM|PM)/g)) {
    found.add(`${to12(match[1], match[2])}-${to12(match[3], match[4])}`);
  }
  return found;
}

async function fetchPageTimes(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'QuietHavenChangeAudit/1.0 (quiethaven.app@gmail.com)',
      },
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return extractPageTimes(await response.text());
  } finally {
    clearTimeout(timer);
  }
}

// Official alternate pages by hostname, tried when the primary page
// cannot be fetched or does not contain the stored times.
const FALLBACK_SOURCES = {
  'www.mckinneytexas.org': ['https://mckinneytexas.libcal.com/hours'],
  'www.cityofirving.org': ['https://irvinglibrary.libcal.com/hours'],
  'www.irvingtx.gov': ['https://irvinglibrary.libcal.com/hours'],
  'irvingtx.gov': ['https://irvinglibrary.libcal.com/hours'],
  'www.eulesstx.gov': [
    'https://eulesslibrary.librarycalendar.com/branch/mary-lib-saleh-euless-public-library',
  ],
  'www.lakeworthtx.org': ['https://www.lakeworthtx.org/768/Library'],
  'www.dallaslibrary.org': ['https://www.dallaslibrary.org/about/hours'],
};

function fallbacksFor(url) {
  try {
    return FALLBACK_SOURCES[new URL(url).hostname] ?? [];
  } catch {
    return [];
  }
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

  const fallbacks = fallbacksFor(url);
  let pageTimes = null;
  let sourceUsed = url;
  let primaryError = null;
  try {
    pageTimes = await fetchPageTimes(url);
    fetched += 1;
  } catch (error) {
    primaryError = error;
  }

  // Primary page blocked/failed: try the official alternate pages.
  if (!pageTimes) {
    for (const fallback of fallbacks) {
      try {
        const times = await fetchPageTimes(fallback);
        fetched += 1;
        if (times.size > 0) {
          pageTimes = times;
          sourceUsed = fallback;
          break;
        }
      } catch {
        // Try the next fallback, if any.
      }
    }
  }

  if (!pageTimes) {
    results.push({
      url,
      locations: names,
      status: 'skipped',
      reason: `Could not fetch (${primaryError?.message ?? 'no times found'}) on primary or fallback pages - check manually`,
      fallbacksTried: fallbacks,
    });
    continue;
  }

  if (has24h) {
    results.push({ url, locations: names, status: 'skipped', reason: 'Open-24-hours place - times not compared', sourceUsed });
    continue;
  }

  let missing = [...stored].filter((t) => !pageTimes.has(t));
  // Stored times missing from the primary page: top up from official
  // fallback pages (e.g. a system hours page listing every branch).
  if (missing.length > 0) {
    for (const fallback of fallbacks) {
      try {
        const extraTimes = await fetchPageTimes(fallback);
        fetched += 1;
        for (const t of extraTimes) pageTimes.add(t);
        sourceUsed += ` + ${fallback}`;
        missing = [...stored].filter((t) => !pageTimes.has(t));
        if (missing.length === 0) break;
      } catch {
        // Keep the primary result; this fallback simply did not help.
      }
    }
  }
  const extra = [...pageTimes].filter((t) => !stored.has(t));

  if (missing.length === 0 && extra.length === 0) {
    results.push({ url, locations: names, status: 'ok', sourceUsed });
  } else {
    results.push({
      url,
      locations: names,
      status: 'check',
      sourceUsed,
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
    console.log(`\nCHECK ${r.locations}${r.sourceUsed && r.sourceUsed !== r.url ? ` (via fallback)` : ''}`);
    if (r.storedNotOnPage.length) console.log(`  stored but not on page: ${r.storedNotOnPage.join(', ')}`);
    if (r.onPageNotStoredCount) console.log(`  on page but not stored (${r.onPageNotStoredCount}): ${r.onPageNotStored.join(', ')}`);
  } else if (r.status === 'skipped') {
    console.log(`\nSKIPPED ${r.locations} - ${r.reason}`);
  }
}
console.log('\nFull report: docs/audit/changes-latest.json');
console.log('Nothing was changed in the app data. Verify flagged pages yourself before editing hours.');
