// Adds search-engine titles and descriptions to the exported pages.
// Google ranks pages by <title> and shows the meta description in
// results, so the homepage and every place page get their own.
// Run after `expo export -p web` (part of `npm run deploy`).
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { locations } from '../data/locations.ts';

const BASE = 'https://quiethaven.pages.dev';

function escapeAttr(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;');
}

function escapeTitle(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
}

// Insert or replace the <title> and meta/OG tags in one HTML file.
function applySeo(html, { title, description, url }) {
  const tags = [
    `<meta name="description" content="${escapeAttr(description)}">`,
    `<meta property="og:title" content="${escapeAttr(title)}">`,
    `<meta property="og:description" content="${escapeAttr(description)}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:url" content="${escapeAttr(url)}">`,
  ];

  let out = html;
  if (/<title>.*?<\/title>/i.test(out)) {
    out = out.replace(/<title>.*?<\/title>/i, `<title>${escapeTitle(title)}</title>`);
  } else if (out.includes('</head>')) {
    out = out.replace('</head>', `<title>${escapeTitle(title)}</title>\n</head>`);
  }
  for (const tag of tags) {
    const attrMatch = tag.match(/(?:name|property)="([^"]+)"/);
    const attr = attrMatch[1];
    const existing = new RegExp(`<meta[^>]*(?:name|property)="${attr}"[^>]*>`, 'i');
    if (existing.test(out)) {
      out = out.replace(existing, tag);
    } else if (out.includes('</head>')) {
      out = out.replace('</head>', `${tag}\n</head>`);
    }
  }
  return out;
}

if (!existsSync('dist/index.html')) {
  console.error('No dist/index.html found. Run `npx expo export -p web` first.');
  process.exit(1);
}

const homeTitle = 'QuietHaven — Find a quiet place to study in DFW';
const homeDescription =
  'Free directory of verified study spaces across Dallas–Fort Worth — libraries, campuses and cafés with real hours, Wi-Fi, outlets, seating and visitor rules.';
let homeHtml = readFileSync('dist/index.html', 'utf8');
homeHtml = applySeo(homeHtml, {
  title: homeTitle,
  description: homeDescription,
  url: `${BASE}/`,
});
writeFileSync('dist/index.html', homeHtml);

let updated = 0;
let missing = 0;
for (const location of locations) {
  const file = `dist/location/${location.id}.html`;
  if (!existsSync(file)) {
    missing += 1;
    continue;
  }
  const title = `${location.name} — QuietHaven`;
  const description =
    `${location.name} (${location.category}) at ${location.address}. ` +
    'See verified hours, amenities, visitor rules and recent community reports on QuietHaven.';
  const html = readFileSync(file, 'utf8');
  writeFileSync(
    file,
    applySeo(html, {
      title,
      description,
      url: `${BASE}/location/${location.id}`,
    }),
  );
  updated += 1;
}

console.log(`SEO tags added to homepage and ${updated} place pages${missing ? ` (${missing} missing, skipped)` : ''}.`);
