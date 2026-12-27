// Dev helper: drives the built page in headless Chromium and checks the interactions.
// usage: node scripts/verify.mjs <outDir> [--only=0,1b,3]
// On a busy or slow machine set VERIFY_SLOW=3 to wait three times as long before giving up.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || '/home/marcus/dev/voipai/node_modules/playwright');
const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../sites/home');
const out = process.argv[2] || '.';
const only = (process.argv.find((a) => a.startsWith('--only=')) || '').slice(7).split(',').filter(Boolean);
const want = (part) => !only.length || only.includes(part);
const slow = Number(process.env.VERIFY_SLOW) || 1;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const file = path.join(rootDir, p);
  if (!file.startsWith(rootDir) || !fs.existsSync(file)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const results = [];
const ok = (name, pass, extra = '') => { results.push([name, pass]); console.log(pass ? 'PASS' : 'FAIL', name, extra); };

async function open(opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...opts });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));
  page.on('console', (m) => { if (m.type() === 'error') console.log('[console.error]', m.text()); });
  await page.addInitScript(() => {
    window.__noNav = true;
    // record (and stop) real link navigations; clicks the page itself suppresses never get here
    document.addEventListener('click', (e) => { const a = e.target.closest && e.target.closest('a'); if (a) { window.__clicked = a.href; e.preventDefault(); } });
  });
  await page.goto(url);
  await page.waitForFunction(() => window.__table && window.__table.balls.every((b) => b.landed && Math.hypot(b.vx, b.vy) < 1 && b.z === 0), null, { timeout: 30000 * slow });
  await page.waitForTimeout(500);
  return { ctx, page };
}
const pos = (page, id) => page.evaluate((id) => { const b = window.__table.byId[id]; return { x: b.x, y: b.y, r: b.r, state: b.state }; }, id);

// 0. everything is there
if (want('0')) for (const vp of [{ width: 1440, height: 900 }, { width: 390, height: 844, hasTouch: true, isMobile: true }]) {
  const { ctx, page } = await open(vp.hasTouch ? { viewport: { width: vp.width, height: vp.height }, hasTouch: true, isMobile: true } : { viewport: vp });
  const info = await page.evaluate(() => {
    const t = window.__table;
    return {
      n: t.balls.length,
      inView: t.balls.filter((b) => b.x > b.r - 1 && b.y > b.r - 1 && b.x < innerWidth - b.r + 1 && b.y < innerHeight - b.r + 1 && b.vis.group.visible).length,
      links: [...document.querySelectorAll('.proj')].map((li) => { const a = li.querySelector('a.tag'); return a && a.tagName === 'A' && a.getAttribute('href'); }),
      howto: (() => { const h = document.getElementById('howto'); if (!h || h.hidden || getComputedStyle(h).display === 'none') return null; const r = h.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; })(),
      over: null,
    };
  });
  ok(`${vp.width}: eleven balls, all in view`, info.n === 11 && info.inView === 11, JSON.stringify([info.n, info.inView]));
  ok(`${vp.width}: eleven real links`, info.links.length === 11 && info.links.every((h) => /^https:\/\/(\w+\.marcusball\.nz|github\.com\/teihoata\/fuelstride)$/.test(h)), info.links.join(' '));
  if (info.howto) {
    const clear = await page.evaluate((r) => window.__table.balls.every((b) => !(b.x + b.r > r[0] && b.x - b.r < r[2] && b.y + b.r > r[1] && b.y - b.r < r[3])), info.howto);
    ok(`${vp.width}: caption clear of resting balls`, clear);
  }
  await ctx.close();
}
// 1. click selects, opens the card, and does not move the ball; second click goes
if (want('1')) {
  const { ctx, page } = await open();
  const p = await pos(page, 'squiggle');
  await page.mouse.move(p.x, p.y); await page.waitForTimeout(100);
  await page.mouse.down(); await page.waitForTimeout(60); await page.mouse.up();
  let maxMove = 0, maxZ = 0;
  for (let i = 0; i < 12; i++) {
    await page.waitForTimeout(70);
    const q = await page.evaluate(() => { const b = window.__table.byId.squiggle; return { x: b.x, y: b.y, z: b.z, lift: b.lift }; });
    maxMove = Math.max(maxMove, Math.hypot(q.x - p.x, q.y - p.y)); maxZ = Math.max(maxZ, q.z, q.lift);
  }
  ok('click does not move or lift the ball', maxMove < 0.5 && maxZ < 0.5, `move=${maxMove.toFixed(2)} z=${maxZ.toFixed(2)}`);
  ok('click opens card', await page.evaluate(() => document.querySelector('[data-id=squiggle]').classList.contains('is-open')));
  ok('click does not navigate', await page.evaluate(() => !window.__went && !window.__clicked));
  await page.screenshot({ path: path.join(out, 'v-open.png') });
  // slow press (long click) still a click, still no movement
  const d = await pos(page, 'dropagent');
  await page.mouse.move(d.x, d.y); await page.mouse.down(); await page.waitForTimeout(700); await page.mouse.move(d.x + 2, d.y + 1); await page.mouse.up();
  await page.waitForTimeout(400);
  const d2 = await pos(page, 'dropagent');
  ok('slow press does not move the ball', Math.hypot(d2.x - d.x, d2.y - d.y) < 0.5, `d=${Math.hypot(d2.x - d.x, d2.y - d.y).toFixed(2)} ${JSON.stringify(d)} ${JSON.stringify(d2)}`);
  // card stays anchored when its ball is knocked away
  const card0 = await page.evaluate(() => { const r = document.querySelector('[data-id=dropagent]').getBoundingClientRect(); return [r.left, r.top]; });
  await page.evaluate(() => { const b = window.__table.byId.dropagent; b.vx = 500; b.vy = 300; window.__table.wake(); });
  await page.waitForTimeout(1200);
  const card1 = await page.evaluate(() => { const r = document.querySelector('[data-id=dropagent]').getBoundingClientRect(); return [r.left, r.top, document.querySelector('[data-id=dropagent]').classList.contains('is-open')]; });
  ok('open card stays put when ball rolls off', card1[2] && Math.abs(card1[0] - card0[0]) < 1 && Math.abs(card1[1] - card0[1]) < 1);
  // click elsewhere closes
  await page.mouse.click(700, 150);
  await page.waitForTimeout(300);
  ok('click elsewhere closes card', await page.evaluate(() => !document.querySelector('.proj.is-open')));
  const p2 = await pos(page, 'squiggle');
  await page.mouse.move(p2.x, p2.y); await page.mouse.down(); await page.mouse.up(); await page.waitForTimeout(300);
  await page.mouse.down(); await page.mouse.up(); await page.waitForTimeout(200);
  ok('second click on the ball goes', (await page.evaluate(() => window.__went)) === 'https://squiggle.marcusball.nz');
  await ctx.close();
}
// 1b. hover: ball -> gap -> card -> Visit
if (want('1b')) {
  const { ctx, page } = await open();
  for (const id of ['transom', 'mosaic', 'madefortheday']) {
    await page.mouse.move(700, 150); await page.waitForTimeout(700);
    const p = await pos(page, id);
    await page.mouse.move(p.x, p.y, { steps: 6 });
    await page.waitForFunction((id) => document.querySelector(`[data-id=${id}]`).classList.contains('is-open'), id, { timeout: 5000 * slow }).catch(() => {});
    const r = await page.evaluate((id) => { const g = document.querySelector(`[data-id=${id}] .tag__go`).getBoundingClientRect(); const c = document.querySelector(`[data-id=${id}]`).getBoundingClientRect(); return { gx: g.left + g.width / 2, gy: g.top + g.height / 2, top: c.top, bottom: c.bottom }; }, id);
    // dawdle: leave the ball, sit in the gap, then carry on to the link
    const gapY = r.top > p.y ? (p.y + p.r + r.top) / 2 : (p.y - p.r + r.bottom) / 2;
    await page.mouse.move(p.x, gapY, { steps: 8 }); await page.waitForTimeout(330);
    await page.mouse.move(r.gx, r.gy, { steps: 25 }); await page.waitForTimeout(900);
    const still = await page.evaluate((id) => document.querySelector(`[data-id=${id}]`).classList.contains('is-open'), id);
    ok(`hover ${id}: card survives the trip to Visit`, still);
    if (id === 'transom') await page.screenshot({ path: path.join(out, 'v-hover.png') });
    await page.mouse.down(); await page.mouse.up(); await page.waitForTimeout(150);
    const went = await page.evaluate(() => { const c = window.__clicked; window.__clicked = null; return c; });
    ok(`hover ${id}: Visit is clickable`, !!went && went.includes(id), String(went));
  }
  await page.keyboard.press('Escape');
  await page.mouse.move(700, 150, { steps: 5 }); await page.waitForTimeout(600);
  const p = await pos(page, 'synoget');
  await page.mouse.move(p.x, p.y, { steps: 5 }); await page.waitForTimeout(500);
  const wasOpen = await page.evaluate(() => document.querySelector('[data-id=synoget]').classList.contains('is-open'));
  await page.mouse.move(700, 150, { steps: 5 }); await page.waitForTimeout(1300);
  ok('hover card opens, then closes after leaving', wasOpen && await page.evaluate(() => !document.querySelector('.proj.is-open')));
  await page.mouse.move(p.x, p.y, { steps: 5 }); await page.waitForTimeout(500);
  await page.keyboard.press('Escape'); await page.waitForTimeout(200);
  ok('Escape closes hover card', await page.evaluate(() => !document.querySelector('.proj.is-open')));
  await ctx.close();
}
// 2. throw
if (want('2')) {
  const { ctx, page } = await open();
  const p = await pos(page, 'capybara');
  await page.mouse.move(p.x, p.y); await page.mouse.down();
  for (let i = 1; i <= 8; i++) { await page.mouse.move(p.x - i * 30, p.y - i * 4); await page.waitForTimeout(16); }
  await page.mouse.up();
  await page.waitForTimeout(350);
  await page.screenshot({ path: path.join(out, 'v-throw.png') });
  const q = await pos(page, 'capybara');
  ok('throw moves the ball on', q.x < p.x - 180, `dx=${(q.x - p.x).toFixed(0)}`);
  ok('throw does not navigate', await page.evaluate(() => !window.__went));
  await page.waitForTimeout(3000);
  const inside = await page.evaluate(() => window.__table.balls.filter((b) => window.__table.world.insidePoly(b.x, b.y)).length);
  ok('no ball inside a letter', inside === 0);
  await ctx.close();
}
// 3. sink in the full stop, cancel, then sink for real
if (want('3')) {
  const { ctx, page } = await open();
  const p = await pos(page, 'mosaic');
  const h = await page.evaluate(() => window.__table.world.hole);
  await page.mouse.move(p.x, p.y); await page.mouse.down();
  for (let i = 1; i <= 20; i++) { await page.mouse.move(p.x + ((h.x - p.x) * i) / 20, p.y + ((h.y - p.y) * i) / 20); await page.waitForTimeout(30); }
  await page.waitForFunction(() => { const t = window.__table, b = t.byId.mosaic, h = t.world.hole; return Math.hypot(b.x - h.x, b.y - h.y) < h.r * 0.5; }, null, { timeout: 20000 * slow }).catch(() => {});
  await page.mouse.up();
  await page.waitForFunction(() => window.__table.world.sinking && window.__table.world.sinking.state === 'sunk', null, { timeout: 20000 * slow }).catch(() => {});
  ok('drop in hole shows toast', await page.evaluate(() => !document.getElementById('toast').hidden));
  await page.screenshot({ path: path.join(out, 'v-sink.png') });
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => { const b = window.__table.byId.mosaic; return b.state === 'free' && b.z === 0 && Math.hypot(b.vx, b.vy) < 1; }, null, { timeout: 20000 * slow }).catch(() => {});
  ok('escape cancels', await page.evaluate(() => document.getElementById('toast').hidden && !window.__went && window.__table.byId.mosaic.state === 'free'));
  await page.screenshot({ path: path.join(out, 'v-cancel.png') });
  // roll one in
  await page.evaluate(() => { const t = window.__table, b = t.byId.capybara, h = t.world.hole; b.x = h.x + 150; b.y = h.y - 150; b.vx = -330; b.vy = 330; t.wake(); });
  await page.waitForFunction(() => window.__went, null, { timeout: 30000 * slow }).catch(() => {});
  ok('rolled-in ball navigates', (await page.evaluate(() => window.__went)) === 'https://capybara.marcusball.nz', await page.evaluate(() => String(window.__went)));
  await ctx.close();
}
// 4. keyboard
if (want('4')) {
  const { ctx, page } = await open();
  await page.keyboard.press('Tab');
  const skip = await page.evaluate(() => document.activeElement.className);
  await page.keyboard.press('Tab'); // LinkedIn
  const hrefs = [];
  const studies = await page.evaluate(() => [...document.querySelectorAll('.tag__study')].map((a) => a.getAttribute('href')));
  for (let i = 0; i < 12 + studies.length; i++) { await page.keyboard.press('Tab'); hrefs.push(await page.evaluate(() => document.activeElement.getAttribute('href'))); }
  ok('skip link first', skip === 'skip');
  ok('tab reaches all eleven projects + play link', hrefs.filter((h) => h && (h.includes('marcusball.nz') || h.includes('github.com/teihoata/fuelstride'))).length === 12, hrefs.join(' '));
  ok('tab reaches every case study', studies.length > 0 && studies.every((h) => hrefs.includes(h)), studies.join(' '));
  await page.focus('[data-id=capybara] .tag');
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(out, 'v-focus.png') });
  const before = await pos(page, 'capybara');
  await page.keyboard.press('ArrowUp'); await page.waitForTimeout(600);
  const after = await pos(page, 'capybara');
  ok('arrow key shoves focused ball', after.y < before.y - 20, `${(after.y - before.y).toFixed(0)}`);
  await ctx.close();
}
// 5. touch, 390x844
if (want('5')) {
  const { ctx, page } = await open({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  for (const id of ['transom', 'capybara', 'madefortheday']) {
    const p = await pos(page, id);
    await page.touchscreen.tap(p.x, p.y);
    await page.waitForTimeout(700);
    const q = await pos(page, id);
    ok(`touch ${id}: tap opens card, ball stays, no nav`, await page.evaluate((id) => document.querySelector(`[data-id=${id}]`).classList.contains('is-open') && !window.__went && !window.__clicked, id) && Math.hypot(q.x - p.x, q.y - p.y) < 0.5);
    if (id === 'capybara') await page.screenshot({ path: path.join(out, 'v-touch.png') });
    const r = await page.evaluate((id) => { const g = document.querySelector(`[data-id=${id}] .tag__desc`).getBoundingClientRect(); return { x: g.left + g.width / 2, y: g.top + g.height / 2, vis: g.top >= 0 && g.bottom <= innerHeight && g.left >= 0 && g.right <= innerWidth }; }, id);
    ok(`touch ${id}: card fully on screen`, r.vis);
    await page.touchscreen.tap(r.x, r.y);
    await page.waitForTimeout(700);
    const went = await page.evaluate(() => { const c = window.__clicked; window.__clicked = null; return c; });
    ok(`touch ${id}: tapping the card follows the link`, !!went && went.includes(id), String(went));
    await page.touchscreen.tap(380, 8); await page.waitForTimeout(400);
  }
  await ctx.close();
}
// 6. case studies: the published ones are linked, the drafts are not
if (want('6')) {
  const drafts = fs.readdirSync(path.join(rootDir, 'work'), { withFileTypes: true }).filter((d) => d.isDirectory())
    .map((d) => d.name).filter((d) => fs.readFileSync(path.join(rootDir, 'work', d, 'index.html'), 'utf8').includes('name="robots" content="noindex"'));
  const sitemap = fs.readFileSync(path.join(rootDir, 'sitemap.xml'), 'utf8');
  for (const width of [390, 1280]) {
    const ctx = await browser.newContext({ viewport: { width, height: 844 }, javaScriptEnabled: false });
    const page = await ctx.newPage();
    const linksOn = async (at) => { await page.goto(url + at); return page.locator('a').evaluateAll((as) => as.map((a) => a.href)); };
    const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
    const home = await linksOn(''), index = await linksOn('work/');
    const live = index.filter((h) => /\/work\/[\w-]+\/$/.test(h));
    ok(`${width}, no JS: home links to every study in the index`, live.length > 0 && live.every((h) => home.includes(h)), `${live.length} studies`);
    ok(`${width}, no JS: drafts are not on the home page, the index or the sitemap`,
      drafts.every((d) => ![...home, ...index].some((h) => h.endsWith(`/work/${d}/`)) && !sitemap.includes(`/work/${d}/`)), drafts.join(' '));
    let wide = [];
    for (const h of [url + 'work/', ...live, ...drafts.map((d) => `${url}work/${d}/`)]) { await page.goto(h); if (!(await fits())) wide.push(h); }
    ok(`${width}, no JS: no case-study page scrolls sideways`, !wide.length, wide.join(' '));
    await ctx.close();
  }
}
// 7. status: up, down and stale are told apart, and no file (or no JS) shows nothing
if (want('7')) {
  const file = (minutes) => {
    const checked = new Date(Date.now() - minutes * 60000).toISOString();
    return { status: 200, json: { checked, projects: { sable: { up: true, checked }, squiggle: { up: true, checked }, transom: { up: false, checked } } } };
  };
  const shown = async (at, reply, opts = {}) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, ...opts });
    const page = await ctx.newPage();
    await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null; }); // the plain list, no table
    await page.route('**/status.json', (r) => r.fulfill(reply));
    await page.goto(url + at); await page.waitForTimeout(500);
    const seen = await page.locator('[data-status]:visible, [data-status-note]:visible').evaluateAll((els) => els.map((e) => [e.dataset.status || 'note', e.dataset.state, e.textContent]));
    await ctx.close();
    return Object.fromEntries(seen.map(([id, state, text]) => [id, `${state}: ${text}`]));
  };
  for (const at of ['', 'work/']) {
    const name = at || 'home';
    const fresh = await shown(at, file(3)), stale = await shown(at, file(20));
    ok(`${name}: shows up and down`, fresh.squiggle === 'up: Up, checked 3 min ago' && fresh.transom === 'down: Down, checked 3 min ago' && !!fresh.note && !fresh.mosaic, JSON.stringify(fresh));
    ok(`${name}: an old file is unknown`, ['squiggle', 'transom'].every((id) => stale[id] === 'unknown: Unknown, last checked 20 min ago'), JSON.stringify(stale));
    for (const [why, reply, opts] of [['no file', { status: 404, body: '' }], ['a broken file', { status: 200, body: '{' }], ['no JS', file(3), { javaScriptEnabled: false }]]) {
      const none = await shown(at, reply, opts);
      ok(`${name}: ${why} shows no status`, !Object.keys(none).length, JSON.stringify(none));
    }
  }
}
await browser.close(); server.close();
const failed = results.filter((r) => !r[1]);
console.log(failed.length ? `${failed.length} FAILED` : 'ALL PASS');
process.exit(failed.length ? 1 : 0);
