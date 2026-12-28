// Dev helper: plays the table game on the built page in headless Chromium.
// usage: node scripts/verify-game.mjs <outDir>
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { makeLayout, routes, dayKey } from '../src/game/rules.js';
import { makeGame } from '../src/game/sim.js';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || '/home/marcus/dev/voipai/node_modules/playwright');
const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../sites/home');
const out = process.argv[2] || '.';
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const file = path.join(rootDir, p);
  if (!file.startsWith(rootDir) || !fs.existsSync(file)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let failed = 0;
const ok = (name, pass, extra = '') => { if (!pass) failed++; console.log(pass ? 'PASS' : 'FAIL', name, extra); };

const IDS = [...fs.readFileSync(new URL('../src/main.js', import.meta.url), 'utf8').matchAll(/\{ id: '(\w+)', ball:/g)].map((m) => m[1]);
// a shot for each ball of today's table, found with the same physics the page runs
function plan() {
  const layout = makeLayout(`daily:${dayKey()}`, IDS), game = makeGame(layout), shots = [];
  const copy = () => { const g = makeGame(layout); for (const s of shots) { g.strike(...s.slice(0, 3)); g.settle(); } return g; };
  while (!game.result().over) {
    let found = null;
    const live = copy();
    search: for (const ball of live.world.balls.filter((b) => b.state === 'free')) {
      for (let a = 0; a < 360; a += 1) for (let p = 0.2; p <= 1; p += 0.08) {
        const sinks = (da, dp) => { const g = copy(); g.strike(ball.id, ((a + da) * Math.PI) / 180, p + dp); g.settle(); return g.shots.at(-1).sunk.length; };
        // a shot with some slack, so that rounding a drag to the pixel does not change what it does
        if ([[0, 0], [0.7, 0], [-0.7, 0], [0, 0.015], [0, -0.015]].every(([da, dp]) => sinks(da, dp))) { found = [ball.id, (a * Math.PI) / 180, p]; break search; }
      }
    }
    if (!found) break;
    const at = game.byId(found[0]);
    shots.push([...found, at.x, at.y]); game.strike(...found); game.settle();
  }
  return { layout, shots, result: game.result() };
}
const today = plan();
ok('today\u2019s table can be cleared', today.result.cleared, `${today.result.shots} shots, ${today.result.score} points`);

async function open(opts, hash = '') {
  const ctx = await browser.newContext(opts);
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: url.slice(0, -1) });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => ok('no page errors', false, e.message));
  // status.json is written on the NAS, so it is not there to be found here
  page.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text())) ok('no console errors', false, m.text()); });
  await page.addInitScript(() => {
    window.__noNav = true;
    // software WebGL on a busy machine can take longer than the page's 20 s patience with its loader
    const timeout = window.setTimeout;
    window.setTimeout = (fn, ms, ...rest) => timeout(fn, ms === 20000 ? 600000 : ms, ...rest);
  });
  await page.goto(url + hash);
  await page.waitForSelector('#play', { timeout: 400000 });
  return { ctx, page };
}
const overflow = (page) => page.evaluate(() => [...document.querySelectorAll('.game, .game *')].filter((n) => { const r = n.getBoundingClientRect(); return r.width && !n.closest('.game__marks, .game__end') && (r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || r.left < -1); }).map((n) => n.getAttribute('class')));
const stats = (page) => page.locator('.game__stats').textContent();
const settled = (page) => page.waitForFunction(() => !/Rolling/.test(document.querySelector('.game__say').textContent), null, { timeout: 120000 });

// where a table point is on screen, however the table has been turned
async function geometry(page) {
  return page.locator('.game__board').evaluate((b) => { const r = b.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height, side: r.width > r.height }; });
}
const screen = (g, x, y) => { const s = g.side ? g.w / 1400 : g.w / 900; return g.side ? [g.x + (1400 - y) * s, g.y + x * s] : [g.x + x * s, g.y + y * s]; };
async function flick(page, [id, angle, power, bx, by], touch) {
  const g = await geometry(page);
  const [x, y] = screen(g, bx, by);
  const len = 16 + power * Math.min(g.w, g.h) * 0.42;
  let dx = Math.cos(angle), dy = Math.sin(angle);
  if (g.side) [dx, dy] = [-dy, dx];
  const to = [x - dx * len, y - dy * len];
  if (touch) {
    const cdp = await page.context().newCDPSession(page);
    const send = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p[0], y: p[1] }] : [] });
    await send('touchStart', [x, y]); await send('touchMove', [(x + to[0]) / 2, (y + to[1]) / 2]); await send('touchMove', to); await send('touchEnd');
  } else {
    await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(...to, { steps: 4 }); await page.mouse.up();
  }
}

for (const [name, opts] of [
  ['desktop', { viewport: { width: 1280, height: 800 } }],
  ['phone', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }],
]) {
  const { ctx, page } = await open(opts);
  ok(`${name}: free play is the default`, await page.locator('.game').count() === 0);
  await page.screenshot({ path: path.join(out, `g-${name}-home.png`) });
  await page.click('#play');
  await page.waitForSelector('.game__board');
  await page.waitForTimeout(800);
  ok(`${name}: the game fits the screen`, !(await overflow(page)).length, String(await overflow(page)));
  ok(`${name}: the page behind is inert`, await page.evaluate(() => document.getElementById('stage').inert));
  await page.screenshot({ path: path.join(out, `g-${name}-start.png`) });
  // part of a drag, to see the aim line
  const g = await geometry(page), b = today.layout.balls[0], [x, y] = screen(g, b.x, b.y);
  await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + 30, y + 110, { steps: 4 });
  const label = await page.locator('.game__label.is-chosen').textContent();
  ok(`${name}: the aimed ball is named`, /^1 [A-Z].+ · \d+%$/.test(label), label);
  await page.screenshot({ path: path.join(out, `g-${name}-aim.png`) });
  await page.mouse.move(x + 4, y + 4); await page.mouse.up();
  ok(`${name}: letting go on the ball costs no shot`, /8 shots left/.test(await stats(page)), await stats(page));
  for (const [i, shot] of today.shots.entries()) {
    await flick(page, shot, name === 'phone');
    await settled(page);
    if (i === 1) await page.screenshot({ path: path.join(out, `g-${name}-mid.png`) });
  }
  // if a drag went differently, use up the shots left with gentle ones so the game still ends
  for (let i = 0; i < 8 && !(await page.locator('.game__card').isVisible()); i++) {
    await page.locator('.game__board').focus(); await page.keyboard.press('n'); await page.keyboard.press('Enter'); await settled(page);
  }
  await page.waitForSelector('.game__card', { timeout: 30000 });
  const share = await page.inputValue('.game__share');
  ok(`${name}: ${name === 'phone' ? 'touch' : 'mouse'} drags clear the table as worked out`, share.includes(`5/5 sunk in ${today.result.shots} shots · ${today.result.score} points`), JSON.stringify(share));
  await page.screenshot({ path: path.join(out, `g-${name}-end.png`) });
  await page.click('text=Copy result');
  await page.waitForSelector('text=Copied.');
  ok(`${name}: copy puts the result on the clipboard`, await page.evaluate(() => navigator.clipboard.readText()) === share);
  const saved = await page.evaluate(() => localStorage.getItem('marcusball-table-v1'));
  ok(`${name}: the result is kept on the device`, JSON.parse(saved).result.marks.length > 0, saved);
  await page.reload(); await page.waitForSelector('#play', { timeout: 400000 }); await page.click('#play');
  await page.waitForSelector('text=You have played today');
  ok(`${name}: after a reload today's result is still there`, await page.inputValue('.game__share') === share);
  await page.click('.game__card >> text=Practice table');
  ok(`${name}: practice starts a fresh table`, /Practice table/.test(await page.locator('.game__title').textContent()) && /8 shots left/.test(await stats(page)));
  await page.screenshot({ path: path.join(out, `g-${name}-practice.png`) });
  await page.click('.game >> text=Back to the site');
  ok(`${name}: exit returns to the home table`, await page.evaluate(() => !document.querySelector('.game') && !document.getElementById('stage').inert && !document.documentElement.classList.contains('playing')));
  await ctx.close();
}
// the smallest phone, and a phone on its side
for (const viewport of [{ width: 320, height: 568 }, { width: 844, height: 390 }]) {
  const { ctx, page } = await open({ viewport, hasTouch: true, isMobile: true });
  await page.click('#play'); await page.waitForSelector('.game__board'); await page.waitForTimeout(800);
  const size = `${viewport.width}x${viewport.height}`;
  const g = await geometry(page);
  ok(`${size}: the whole table and its controls fit`, !(await overflow(page)).length && g.w > 200 && g.h > 200, `${Math.round(g.w)}x${Math.round(g.h)} ${await overflow(page)}`);
  await page.screenshot({ path: path.join(out, `g-${size}.png`) });
  await page.locator('.game__board').focus();
  for (let i = 0; i < 12 && !(await page.locator('.game__card').isVisible()); i++) { await page.keyboard.press('n'); await page.keyboard.press('Enter'); await settled(page); }
  await page.locator('.game__links a').last().scrollIntoViewIfNeeded();
  ok(`${size}: the end card scrolls to its last link`, await page.locator('.game__links a').last().isVisible() && await page.locator('.game__end').evaluate((e) => e.scrollWidth <= e.clientWidth));
  await page.screenshot({ path: path.join(out, `g-${size}-end.png`) });
  await ctx.close();
}
// keyboard only, reduced motion, arriving by the shared link
{
  const { ctx, page } = await open({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' }, '#play');
  await page.waitForSelector('.game__board:focus', { timeout: 30000 });
  ok('#play opens the game with the table focused', true);
  await page.keyboard.press('2');
  await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowUp');
  const spoken = await page.locator('.game [role=status].sr').textContent();
  ok('keyboard aim is announced', /Ball 2, .+Power 55 percent, (the hole is \d+ degrees|aimed)/.test(spoken), spoken);
  await page.screenshot({ path: path.join(out, 'g-keyboard.png') });
  await page.keyboard.press('Enter');
  ok('reduced motion: the shot is over at once, with its path drawn', /7 shots left/.test(await stats(page)) && await page.locator('.game__trail').count() > 0);
  await page.screenshot({ path: path.join(out, 'g-reduced.png') });
  for (let i = 0; i < 12 && !(await page.locator('.game__card').isVisible()); i++) {
    await page.keyboard.press('n'); await page.keyboard.press('Enter');
  }
  ok('keyboard alone reaches the end screen', await page.locator('.game__card').isVisible());
  await page.keyboard.press('Escape');
  ok('Escape leaves the game and returns to Play', await page.evaluate(() => !document.querySelector('.game') && document.activeElement.id === 'play' && !location.hash));
  await ctx.close();
}
// the game follows the page's sound switch
{
  const { ctx, page } = await open({ viewport: { width: 390, height: 844 } });
  await page.click('#sound'); await page.click('#play');
  await page.waitForSelector('.game__board');
  ok('sound stays on in the game', await page.locator('.game >> text=Sound: on').count() === 1);
  await page.click('.game >> text=Sound: on');
  await page.click('.game >> text=Back to the site');
  ok('muting in the game mutes the page', await page.locator('#sound').textContent() === 'Sound: off');
  await ctx.close();
}
// no JavaScript: no Play, the plain grouped list of every project
{
  const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.goto(url);
  const info = await page.evaluate(() => ({
    play: document.querySelectorAll('#play').length,
    groups: [...document.querySelectorAll('.all__group h3')].map((h) => h.textContent),
    links: [...document.querySelectorAll('.all__link')].map((a) => a.getAttribute('href')),
  }));
  const projectHrefs = [...new Set(info.links)];
  ok('no JS: no Play control, five racks with fourteen linked projects', info.play === 0 && info.groups.join(',') === 'Break,Make,Play,Work,Life' && projectHrefs.length === 14, `${info.groups.join(',')} ${projectHrefs.length}`);
  await ctx.close();
}
await browser.close(); server.close();
console.log(failed ? `${failed} FAILED` : 'ALL PASS');
process.exit(failed ? 1 : 0);
