// Adds the Cloudflare Web Analytics beacon to every exported HTML file.
// Run after `expo export -p web` and before deploying.
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const TOKEN = 'f605e33b454c4df6b8189064c697aa27';
const beacon = `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token":"${TOKEN}"}'></script>`;

function htmlFiles(dir) {
  const found = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) found.push(...htmlFiles(path));
    else if (name.endsWith('.html')) found.push(path);
  }
  return found;
}

let changed = 0;

for (const file of htmlFiles('dist')) {
  const html = readFileSync(file, 'utf8');
  if (html.includes('cloudflareinsights.com')) continue;

  writeFileSync(file, html.replace('</head>', `${beacon}</head>`));
  changed += 1;
}

console.log(`Added the analytics beacon to ${changed} HTML files.`);
