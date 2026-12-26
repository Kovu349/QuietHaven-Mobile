// Writes dist/sitemap.xml from the live location data, so Google
// discovers the homepage, the privacy page, and every place page.
// Run after `expo export -p web` (part of `npm run deploy`).
import { existsSync, writeFileSync } from 'node:fs';
import { locations } from '../data/locations.ts';

const BASE = 'https://quiethaven.pages.dev';

if (!existsSync('dist')) {
  console.error('No dist folder found. Run `npx expo export -p web` first.');
  process.exit(1);
}

function escapeXml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

const urls = [
  { loc: `${BASE}/`, lastmod: null },
  { loc: `${BASE}/privacy`, lastmod: null },
  ...locations.map((location) => ({
    loc: `${BASE}/location/${location.id}`,
    lastmod: location.lastVerified,
  })),
];

const body = urls
  .map(
    ({ loc, lastmod }) =>
      `  <url>\n    <loc>${escapeXml(loc)}</loc>${
        lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ''
      }\n  </url>`,
  )
  .join('\n');

writeFileSync(
  'dist/sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`,
);

console.log(`Wrote dist/sitemap.xml with ${urls.length} URLs.`);
