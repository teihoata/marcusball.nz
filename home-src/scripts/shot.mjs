// Dev helper: serve ../sites/home on localhost and take screenshots with headless Chromium.
// usage: node scripts/shot.mjs <out.png> <w> <h> [waitMs] [--reduce] [--nojs] [--nogl] [--touch] [--eval "js"] [--page desktop.html]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const pwPath = process.env.PLAYWRIGHT_PATH || '/home/marcus/dev/voipai/node_modules/playwright';
const { chromium } = require(pwPath);
const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../sites/home');
const args = process.argv.slice(2);
const flag = (f) => args.includes(f);
const opt = (f) => (args.includes(f) ? args[args.indexOf(f) + 1] : null);
const [out, w, h, wait] = args;
const types = { '.jpg': 'image/jpeg', '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p.endsWith('/')) p += 'index.html';
  const file = path.join(rootDir, p);
  if (!file.startsWith(rootDir) || !fs.existsSync(file)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', ...(flag('--nogl') ? ['--disable-gpu', '--disable-3d-apis'] : [])] });
const ctx = await browser.newContext({
  viewport: { width: +w, height: +h }, deviceScaleFactor: +(opt('--dpr') || 1),
  reducedMotion: flag('--reduce') ? 'reduce' : 'no-preference', javaScriptEnabled: !flag('--nojs'),
  hasTouch: flag('--touch'), isMobile: flag('--touch'),
});
const page = await ctx.newPage();
const external = [];
page.on('request', (r) => { if (!r.url().startsWith(`http://127.0.0.1:${port}`) && !r.url().startsWith('data:') && !r.url().startsWith('blob:')) external.push(r.url()); });
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log('[console]', m.type(), m.text()); });
page.on('pageerror', (e) => console.log('[pageerror]', e.message));
await page.addInitScript(() => { window.__noNav = true; });
await page.goto(`http://127.0.0.1:${port}/${opt('--page') || ''}`);
await page.waitForTimeout(+(wait || 2500));
const js = opt('--eval');
if (js) { const r = await page.evaluate(js); if (r !== undefined) console.log('[eval]', JSON.stringify(r)); await page.waitForTimeout(+(opt('--after') || 600)); }
await page.screenshot(out.endsWith('.jpg') ? { path: out, type: 'jpeg', quality: 84 } : { path: out });
console.log('external requests:', external.length ? external : 'none');
await browser.close();
server.close();
