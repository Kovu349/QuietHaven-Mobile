// Refreshes the App Store screenshots from the current app.
//
// What it does, in order:
//   1. exports the web build
//   2. captures the real screens at 390x844 (2x) in headless Chrome
//   3. updates the "N places" headline from the location data
//   4. re-exports the five promotional images and the overview preview
//
// Run with: node scripts/refresh-store-screens.mjs
// Needs Chrome (set CHROME_PATH if it lives somewhere unusual).

import { spawn } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { createServer } from 'node:http';
import { createServer as createNetServer } from 'node:net';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { locations } from '../data/locations.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const tempDir = join(process.env.TEMP ?? '/tmp', 'quiethaven-store-screens');
const chromePath =
  process.env.CHROME_PATH ??
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

// Both ports are picked at run time so a leftover Chrome from an earlier
// run can't block this one.
let serverPort = 0;
let debugPort = 0;

function freePort() {
  return new Promise((resolve) => {
    const probe = createNetServer();
    probe.listen(0, () => {
      const { port } = probe.address();
      probe.close(() => resolve(port));
    });
  });
}

const visibleCount = locations.filter(
  (location) => !location.parentSlug
).length;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function run(command, args, useShell = false) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: 'inherit', shell: useShell });
    child.on('exit', (code) =>
      code === 0
        ? resolve()
        : reject(new Error(`${command} exited with ${code}`))
    );
  });
}

// --- tiny static file server -------------------------------------------

const mimeTypes = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ttf': 'font/ttf',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
};

function startServer(directory) {
  const server = createServer((request, response) => {
    const path = decodeURIComponent(
      new URL(request.url, 'http://localhost').pathname
    );
    let file = join(directory, path);
    if (path.endsWith('/')) file = join(file, 'index.html');

    if (!existsSync(file)) {
      response.writeHead(404);
      response.end('not found');
      return;
    }

    response.writeHead(200, {
      'content-type': mimeTypes[extname(file)] ?? 'application/octet-stream',
    });
    response.end(readFileSync(file));
  });

  return new Promise((resolve) =>
    server.listen(serverPort, () => resolve(server))
  );
}

// --- Chrome DevTools Protocol ------------------------------------------

async function connectChrome() {
  let targets = [];

  for (let attempt = 0; attempt < 20 && targets.length === 0; attempt++) {
    await sleep(500);
    for (const endpoint of ['/json/list', '/json']) {
      try {
        const res = await fetch(`http://localhost:${debugPort}${endpoint}`);
        if (!res.ok) continue;
        const json = await res.json();
        if (Array.isArray(json)) targets = json;
        if (targets.length) break;
      } catch {
        // Chrome isn't ready yet.
      }
    }
  }

  const page = targets.find((target) => target.type === 'page');
  if (!page) throw new Error('Chrome did not start');

  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve) =>
    ws.addEventListener('open', resolve, { once: true })
  );

  let id = 0;
  const send = (method, params = {}) =>
    new Promise((resolve) => {
      const messageId = ++id;
      const onMessage = (event) => {
        const message = JSON.parse(event.data);
        if (message.id === messageId) {
          ws.removeEventListener('message', onMessage);
          resolve(message.result);
        }
      };
      ws.addEventListener('message', onMessage);
      ws.send(JSON.stringify({ id: messageId, method, params }));
    });

  return { ws, send };
}

// --- steps -------------------------------------------------------------

async function captureScreens() {
  rmSync(tempDir, { recursive: true, force: true });
  cpSync(join(root, 'dist'), tempDir, { recursive: true });

  // The static export has no folder for these routes; the server needs one.
  for (const route of ['saved', 'more', 'location/1']) {
    mkdirSync(join(tempDir, route), { recursive: true });
    cpSync(
      join(tempDir, `${route}.html`),
      join(tempDir, route, 'index.html')
    );
  }

  const server = await startServer(tempDir);
  const chrome = spawn(chromePath, [
    '--headless=new',
    `--user-data-dir=${join(tempDir, 'chrome-profile')}`,
    `--remote-debugging-port=${debugPort}`,
    '--window-size=600,900',
    '--hide-scrollbars',
    'about:blank',
  ]);

  try {
    const { ws, send } = await connectChrome();
    await send('Page.enable');
    await send('Emulation.setDeviceMetricsOverride', {
      width: 390,
      height: 844,
      deviceScaleFactor: 2,
      mobile: true,
    });

    const screens = [
      ['discover', '/'],
      ['detail', '/location/1/'],
      ['settings', '/more/'],
    ];

    for (const [name, path] of screens) {
      await send('Page.navigate', { url: `http://localhost:${serverPort}${path}` });
      await sleep(3000);
      const shot = await send('Page.captureScreenshot', { format: 'png' });
      writeFileSync(
        join(root, 'store-assets', 'original-screenshots', `${name}.png`),
        Buffer.from(shot.data, 'base64')
      );
    }

    // Saved needs a few saved places, otherwise the screen is empty.
    await send('Page.navigate', { url: `http://localhost:${serverPort}/` });
    await sleep(2500);
    await send('Runtime.evaluate', {
      expression: `
        localStorage.setItem('quiethaven.savedLocations', JSON.stringify(['1', '4', '13', '16']));
        localStorage.setItem('quiethaven.savedVersions', JSON.stringify({}));
      `,
    });
    await send('Page.navigate', { url: `http://localhost:${serverPort}/saved/` });
    await sleep(3000);
    const saved = await send('Page.captureScreenshot', { format: 'png' });
    writeFileSync(
      join(root, 'store-assets', 'original-screenshots', 'saved.png'),
      Buffer.from(saved.data, 'base64')
    );

    ws.close();
  } finally {
    spawn('taskkill', ['/pid', String(chrome.pid), '/T', '/F'], {
      stdio: 'ignore',
    }).on('error', () => {});
    server.close();
  }
}

function updateHeadline() {
  const file = join(root, 'store-assets', 'designs', 'index.html');
  const html = readFileSync(file, 'utf8');
  const next = html.replace(
    /<h2>\d+ places,<br>one list\.<\/h2>/,
    `<h2>${visibleCount} places,<br>one list.</h2>`
  );
  writeFileSync(file, next);
}

async function exportPromotional() {
  const profile = join(tempDir, 'chrome-export');
  const designs = `file:///${join(root, 'store-assets', 'designs', 'index.html').replace(/\\/g, '/')}`;
  const preview = `file:///${join(root, 'store-assets', 'previews', 'index.html').replace(/\\/g, '/')}`;
  const out = join(root, 'store-assets', 'app-store');
  const names = [
    '01-find-your-quiet',
    '02-52-places',
    '03-real-hours',
    '04-keep-the-good-ones',
    '05-make-it-yours',
  ];

  for (let index = 0; index < names.length; index++) {
    await run(chromePath, [
      '--headless=new',
      `--user-data-dir=${profile}`,
      '--disable-gpu',
      '--hide-scrollbars',
      '--force-device-scale-factor=1',
      '--window-size=1290,2796',
      '--virtual-time-budget=9000',
      `--screenshot=${join(out, `${names[index]}.png`)}`,
      `${designs}#shot-${index + 1}`,
    ]);
  }

  await run(chromePath, [
    '--headless=new',
    `--user-data-dir=${profile}`,
    '--disable-gpu',
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
    '--window-size=1620,720',
    '--virtual-time-budget=9000',
    `--screenshot=${join(root, 'store-assets', 'previews', 'app-store-set.png')}`,
    preview,
  ]);
}

await run('npx', ['expo', 'export', '-p', 'web'], true);

serverPort = await freePort();
debugPort = await freePort();

await captureScreens();
updateHeadline();
await exportPromotional();

console.log(`Done - the screens now show ${visibleCount} places.`);

// Chrome can leave helper processes behind; don't let them hold the exit.
process.exit(0);
