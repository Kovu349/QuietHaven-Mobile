// Guard against the Times New Roman incident: Cloudflare Pages skips
// any folder named "node_modules", so if fonts end up referenced from
// dist/assets/node_modules the live site silently falls back to serif.
// This runs after fix-pages-assets.mjs in `npm run deploy` and fails
// the deploy (exit 1) if anything still points at the skipped folder.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';

const textTypes = new Set(['.html', '.js', '.json', '.css', '.txt', '.map']);
const problems = [];

if (!existsSync('dist')) {
  console.error('No dist folder found. Run `npx expo export -p web` first.');
  process.exit(1);
}

// The skipped folder must be gone (fix-pages-assets renames it).
if (existsSync(join('dist', 'assets', 'node_modules'))) {
  problems.push(
    'dist/assets/node_modules still exists - Pages would skip it. ' +
      'Run scripts/fix-pages-assets.mjs (or just use `npm run deploy`).',
  );
}

// The fonts must have landed in the renamed folder.
const fontDir = join('dist', 'assets', 'vendor', '@expo-google-fonts', 'inter');
if (!existsSync(fontDir) || readdirSync(fontDir).length === 0) {
  problems.push(
    'Inter fonts not found in dist/assets/vendor - the site would ' +
      'fall back to a plain serif font.',
  );
}

function allFiles(dir) {
  const found = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) found.push(...allFiles(path));
    else found.push(path);
  }
  return found;
}

// No built file may still reference the skipped folder.
for (const file of allFiles('dist')) {
  if (!textTypes.has(extname(file))) continue;
  if (readFileSync(file, 'utf8').includes('assets/node_modules')) {
    problems.push(`${file} still references assets/node_modules`);
  }
}

if (problems.length > 0) {
  console.error('Deploy assets check FAILED:');
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}

console.log(
  'Deploy assets check passed: fonts in assets/vendor, no node_modules references.',
);
