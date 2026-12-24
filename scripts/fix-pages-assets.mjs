// Cloudflare Pages silently skips any folder named "node_modules", so the
// fonts and icons Expo exports to dist/assets/node_modules never get uploaded
// and the site falls back to a plain serif font. This renames that folder to
// dist/assets/vendor and updates every reference to it.
// Run after `expo export -p web` and before deploying.
import {
  existsSync,
  readdirSync,
  readFileSync,
  renameSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { extname, join } from 'node:path';

const OLD = 'assets/node_modules';
const NEW = 'assets/vendor';
const textTypes = new Set(['.html', '.js', '.json', '.css', '.txt', '.map']);

const oldFolder = join('dist', 'assets', 'node_modules');
if (existsSync(oldFolder)) {
  renameSync(oldFolder, join('dist', 'assets', 'vendor'));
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

let changed = 0;

for (const file of allFiles('dist')) {
  if (!textTypes.has(extname(file))) continue;

  const text = readFileSync(file, 'utf8');
  if (!text.includes(OLD)) continue;

  writeFileSync(file, text.replaceAll(OLD, NEW));
  changed += 1;
}

console.log(`Moved assets/node_modules to assets/vendor and updated ${changed} files.`);
