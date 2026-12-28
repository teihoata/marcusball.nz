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
const here = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(here, '../../sites/home');
const out = process.argv[2] || '.';
const only = (process.argv.find((a) => a.startsWith('--only=')) || '').slice(7).split(',').filter(Boolean);
const want = (part) => !only.length || only.includes(part);
const slow = Number(process.env.VERIFY_SLOW) || 1;

// The racks and projects come from the same CONFIG block the build reads.
const mainSrc = fs.readFileSync(path.join(here, '../src/main.js'), 'utf8');
const cfg = (() => {
  const m = mainSrc.match(/CONFIG:START[^\n]*\n([\s\S]*?)\/\* ==== CONFIG:END/);
  const code = m[1].replace(/export\s+const/g, 'const');
  return new Function(code + '\nreturn { PROFILE, PROJECTS, RACKS };')();
})();
const { PROJECTS, RACKS } = cfg;
const projById = Object.fromEntries(PROJECTS.map((p) => [p.id, p]));
const projectUrl = (p) => p.url;
const sameUrl = (a, b) => { try { return new URL(a).href === new URL(b).href; } catch { return false; } };

// The live site serves /status.json, so serve a fresh sample here too: every project has a dot.
const sampleStatus = () => JSON.stringify({
  checked: new Date().toISOString(),
  projects: Object.fromEntries(PROJECTS.map((p, i) => [p.id, { up: i % 4 !== 1, checked: new Date().toISOString() }])),
});
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const server = http.createServer((req, res) => {
  const raw = decodeURIComponent(req.url.split('?')[0]);
  if (raw === '/status.json') {
    res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' });
    res.end(sampleStatus());
    return;
  }
  let p = raw; if (p.endsWith('/')) p += 'index.html';
  const file = path.join(rootDir, p);
  if (!file.startsWith(rootDir) || !fs.existsSync(file)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const results = [];
const ok = (name, pass, extra = '') => { results.push([name, pass]); console.log(pass ? 'PASS' : 'FAIL', name, extra); };
const SETTLE_TIMEOUT = 150000 * slow;

const settled = (page) => page.waitForFunction(() => {
  const t = window.__table;
  if (!t || t.transitioning) return false;
  return t.racks[t.rack].projects.every((id) => {
    const b = t.byId[id];
    return b.state === 'free' && b.landed && b.z === 0 && Math.abs(b.vz) < 1 && Math.hypot(b.vx, b.vy) < 0.6;
  });
}, null, { timeout: SETTLE_TIMEOUT });

const tagsShown = (page) => page.waitForFunction(() => {
  const t = window.__table;
  const ids = t.racks[t.rack].projects;
  return ids.every((id) => {
    const l = t.byId[id].li;
    return l && !l.hidden && !l.inert && Number(getComputedStyle(l).opacity) > 0.98;
  });
}, null, { timeout: 15000 * slow });

async function primePage(page, allowNav = false) {
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text())) console.log('[console.error]', m.text()); });
  // software WebGL on a busy machine can take longer than the page's 20 s patience with its loader
  await page.addInitScript(() => {
    const timeout = window.setTimeout;
    window.setTimeout = (fn, ms, ...rest) => timeout(fn, ms === 20000 ? 600000 : ms, ...rest);
  });
  if (!allowNav) await page.addInitScript(() => {
    window.__noNav = true;
    // record (and stop) real link navigations; clicks the page itself suppresses never get here
    document.addEventListener('click', (e) => { const a = e.target.closest && e.target.closest('a'); if (a) { window.__clicked = a.href; e.preventDefault(); } });
  });
}
async function open(opts = {}, at = '') {
  const { allowNav = false, ...ctxOpts } = opts;
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...ctxOpts });
  const page = await ctx.newPage();
  await primePage(page, allowNav);
  await page.goto(url + at);
  await page.waitForFunction(() => window.__table && window.__table.loaded, null, { timeout: SETTLE_TIMEOUT });
  await settled(page);
  await tagsShown(page).catch(() => {});
  await page.waitForTimeout(450);
  return { ctx, page };
}
const pos = (page, id) => page.evaluate((id) => { const b = window.__table.byId[id]; return { x: b.x, y: b.y, r: b.r, state: b.state }; }, id);

async function goRack(page, index) {
  await page.evaluate((i) => document.querySelectorAll('.rackbtn')[i].click(), index);
  await settled(page);
  await tagsShown(page).catch(() => {});
  await page.waitForTimeout(450);
}
async function barePoint(page) {
  return page.evaluate(() => {
    const t = window.__table;
    const D = 1.12 * Math.max(innerWidth, innerHeight);
    for (let y = 40; y < innerHeight - 40; y += 8) for (let x = 40; x < innerWidth - 40; x += 8) {
      const el = document.elementFromPoint(x, y);
      if (!el || el.closest('button, a, .proj, .rail, .foot, .all, .toast, .glyph, .stop, .mast')) continue;
      const near = [...t.world.balls].some((b) => {
        const zc = b.vis.group.position.z, k = D / (D - zc);
        const sx = innerWidth / 2 + (b.x - innerWidth / 2) * k, sy = innerHeight / 2 + (b.y - innerHeight / 2) * k;
        return Math.hypot(x - sx, y - sy) < b.r * k + 12;
      });
      if (!near) return { x, y };
    }
    return { x: innerWidth / 2, y: innerHeight / 2 };
  });
}
async function goRackId(page, id) {
  const i = RACKS.findIndex((r) => r.id === id);
  await goRack(page, i);
}

// Checks the layout, overlap, caption, link and size rules for the rack that is showing.
async function checkRackLayout(page, label, vp) {
  await tagsShown(page).catch(() => {});
  await page.waitForTimeout(120);
  const info = await page.evaluate(() => {
    const t = window.__table;
    const ids = t.racks[t.rack].projects;
    const D = 1.12 * Math.max(innerWidth, innerHeight);
    const balls = ids.map((id) => {
      const b = t.byId[id];
      const zc = b.vis.group.position.z;
      const k = D / (D - zc);
      const sx = innerWidth / 2 + (b.x - innerWidth / 2) * k;
      const sy = innerHeight / 2 + (b.y - innerHeight / 2) * k;
      const sr = b.r * k;
      return { id, x: b.x, y: b.y, r: b.r, sx, sy, sr, state: b.state, visible: b.vis.group.visible, blob: b.blob.visible, world: t.world.balls.includes(b) };
    });
    const tags = [...document.querySelectorAll('.proj')].filter((l) => !l.hidden).map((l) => {
      const r = l.getBoundingClientRect();
      return { id: l.dataset.id, left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height, inert: l.inert, href: l.querySelector('a.tag')?.getAttribute('href'), opacity: Number(getComputedStyle(l).opacity) };
    });
    const allLi = [...document.querySelectorAll('.proj')];
    const others = allLi.filter((l) => l.hidden).map((l) => ({ id: l.dataset.id, inert: l.inert, focusable: l.querySelector('a.tag')?.tabIndex }));
    const rail = document.getElementById('rail').getBoundingClientRect().toJSON();
    const howto = document.getElementById('howto');
    const hr = howto && !howto.hidden && getComputedStyle(howto).display !== 'none' ? howto.getBoundingClientRect().toJSON() : null;
    const foot = document.querySelector('.foot').getBoundingClientRect().toJSON();
    const glyphBottom = Math.max(...[...document.querySelectorAll('.glyph, .stop')].map((e) => e.getBoundingClientRect().bottom));
    const world = { ids: t.world.balls.map((b) => b.id), H: t.world.H, W: t.world.W };
    const cue = { x: t.cue.x, y: t.cue.y, r: t.cue.screenR };
    return { rack: t.rackId, ids, balls, tags, others, rail, hr, foot, glyphBottom, world, cue, hash: location.hash, innerW: innerWidth, innerH: innerHeight };
  });
  const id = RACKS.find((r) => r.id === info.rack);
  ok(`${label}: one rack shown (${id.name}, ${info.ids.length} balls)`, JSON.stringify(info.tags.map((x) => x.id).sort()) === JSON.stringify([...info.ids].sort()) && JSON.stringify([...info.world.ids].sort()) === JSON.stringify([...info.ids].sort()), `${info.tags.length}/${info.ids.length} tags, ${info.world.ids.length} in physics`);
  ok(`${label}: every shown ball is in view, on the felt above the rail`, info.balls.every((b) => b.state === 'free' && b.visible && b.blob && b.world &&
    b.sx - b.sr > -2 && b.sx + b.sr < info.innerW + 2 && b.sy - b.sr > info.glyphBottom - 1 && b.sy + b.sr <= info.rail.top + 8), JSON.stringify(info.balls.map((b) => [b.id, Math.round(b.sx - b.sr), Math.round(b.sx + b.sr), Math.round(b.sy - b.sr), Math.round(b.sy + b.sr), Math.round(info.rail.top)])));
  // all the inactive projects are hidden, inert and out of the tab order
  ok(`${label}: other racks are hidden, out of physics and out of tab order`, info.others.every((o) => o.inert) && info.others.length === PROJECTS.length - info.ids.length, `${info.others.length} hidden`);
  // real links are on screen with the expected hrefs
  const wantLinks = id.projects.map((pid) => projectUrl(projById[pid]));
  ok(`${label}: real project links match the rack`, info.tags.length === id.projects.length && info.tags.every((t) => { const p = projById[t.id]; return t.href === p.url && /^https:\/\/(\w+\.marcusball\.nz|github\.com\/teihoata\/fuelstride)(\/.*)?$/.test(t.href); }) && info.tags.every((t) => !t.inert && t.opacity > 0.85), JSON.stringify(info.tags.map((t) => [t.id, t.href, Math.round(t.opacity), t.inert])));
  ok(`${label}: links match expected set (${wantLinks.length})`, JSON.stringify(info.tags.map((t) => t.href).sort()) === JSON.stringify([...wantLinks].sort()));
  // tags are fully on screen, sit under their ball, and leave clear felt above the cushion and cue ball
  const ballOf = Object.fromEntries(info.balls.map((b) => [b.id, b]));
  const under = info.tags.every((t) => { const b = ballOf[t.id]; return b && t.top >= b.sy + b.sr + 1; });
  const cushionTop = info.rail.top + 6;
  const railGap = info.tags.every((t) => t.bottom <= cushionTop - 6);
  const cueTop = info.cue.y - info.cue.r;
  const cueGap = info.tags.every((t) => t.bottom <= cueTop - 4);
  ok(`${label}: tags on screen, clear of the rail`, info.tags.every((t) => t.left >= -0.5 && t.right <= info.innerW + 0.5 && t.top >= 0 && t.bottom <= info.innerH + 0.5), JSON.stringify(info.tags.map((t) => [t.id, Math.round(t.left), Math.round(t.top), Math.round(t.right), Math.round(t.bottom)])));
  ok(`${label}: every tag rests under its ball`, under, JSON.stringify(info.tags.map((t) => { const b = ballOf[t.id]; return [t.id, Math.round(t.top), b ? Math.round(b.sy + b.sr) : null]; })));
  ok(`${label}: tags leave a clear gap to the cushion and cue ball`, railGap && cueGap, JSON.stringify({ railGap: Math.min(...info.tags.map((t) => +(cushionTop - t.bottom).toFixed(1))), cueGap: Math.min(...info.tags.map((t) => +(cueTop - t.bottom).toFixed(1))) }));
  // no tag overlaps another tag (bounding boxes; a small tolerance for the 1px rounding)
  let minGap = Infinity;
  for (let i = 0; i < info.tags.length; i++) for (let j = i + 1; j < info.tags.length; j++) {
    const A = info.tags[i], B = info.tags[j];
    const ox = Math.min(A.right, B.right) - Math.max(A.left, B.left);
    const oy = Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top);
    if (ox > 1 && oy > 1) minGap = -1;
  }
  ok(`${label}: tags do not overlap at rest`, minGap !== -1);
  // no ball overlaps another ball
  let overlapBall = false;
  for (let i = 0; i < info.balls.length; i++) for (let j = i + 1; j < info.balls.length; j++) {
    const A = info.balls[i], B = info.balls[j];
    if (Math.hypot(A.x - B.x, A.y - B.y) < A.r + B.r - 1) overlapBall = true;
  }
  ok(`${label}: balls do not overlap at rest`, !overlapBall);
  // caption clear of the resting balls and tags
  if (info.hr) {
    const clear = [...info.balls.map((b) => ({ left: b.sx - b.sr, right: b.sx + b.sr, top: b.sy - b.sr, bottom: b.sy + b.sr })), ...info.tags].every((r) => !(r.right > info.hr.left && r.left < info.hr.right && r.bottom > info.hr.top && r.top < info.hr.bottom));
    ok(`${label}: caption clear of resting balls and tags`, clear);
  }
  // bigger balls than the old eleven-ball table
  const oldBase = Math.min(44, Math.max(27, 0.04 * Math.min(info.innerW, info.innerH) + 13));
  ok(`${label}: balls are bigger than today (r ${info.balls[0]?.r.toFixed(1)} vs ${oldBase.toFixed(1)})`, info.balls.every((b) => b.r >= oldBase - 0.01));
}

// 0. everything is there: layout, overlap, link and caption checks for every rack at three widths
if (want('0')) {
  for (const vp of [
    { name: '1280', width: 1280, height: 800 },
    { name: '768', width: 768, height: 1024 },
    { name: '390', width: 390, height: 844, hasTouch: true, isMobile: true },
  ]) {
    const { ctx, page } = await open(vp.hasTouch ? { viewport: { width: vp.width, height: vp.height }, hasTouch: true, isMobile: true } : { viewport: { width: vp.width, height: vp.height } });
    for (let i = 0; i < RACKS.length; i++) {
      if (i > 0) await goRack(page, i);
      await checkRackLayout(page, `${vp.name}:${RACKS[i].name}`, vp);
      if (i === 0) await page.screenshot({ path: path.join(out, `v-rack-${vp.width}-${RACKS[i].id}.png`) });
    }
    if (vp.width !== 768) {
      for (const rack of RACKS) {
        await page.goto(url + '#' + rack.id);
        await page.waitForFunction(() => window.__table && window.__table.loaded, null, { timeout: SETTLE_TIMEOUT });
        await settled(page);
        await tagsShown(page).catch(() => {});
        await page.waitForTimeout(450);
        await checkRackLayout(page, `${vp.name}:${rack.name} opened by address`, vp);
      }
    }
    await ctx.close();
  }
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
  const d = await pos(page, 'transom');
  await page.mouse.move(d.x, d.y); await page.mouse.down(); await page.waitForTimeout(700); await page.mouse.move(d.x + 2, d.y + 1); await page.mouse.up();
  await page.waitForTimeout(400);
  const d2 = await pos(page, 'transom');
  ok('slow press does not move the ball', Math.hypot(d2.x - d.x, d2.y - d.y) < 0.5, `d=${Math.hypot(d2.x - d.x, d2.y - d.y).toFixed(2)}`);
  // card stays anchored when its ball is knocked away
  await page.mouse.click(700, 150); await page.waitForTimeout(200);
  await page.mouse.move(d.x, d.y); await page.mouse.down(); await page.mouse.up(); await page.waitForTimeout(300);
  const card0 = await page.evaluate(() => { const r = document.querySelector('[data-id=transom]').getBoundingClientRect(); return [r.left, r.top]; });
  await page.evaluate(() => { const b = window.__table.byId.transom; b.vx = 500; b.vy = 300; window.__table.wake(); });
  await page.waitForTimeout(1200);
  const card1 = await page.evaluate(() => { const r = document.querySelector('[data-id=transom]').getBoundingClientRect(); return [r.left, r.top, document.querySelector('[data-id=transom]').classList.contains('is-open')]; });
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

// 1b. hover: ball -> gap -> card -> Visit, for every rack
if (want('1b')) {
  const { ctx, page } = await open();
  for (let ri = 0; ri < RACKS.length; ri++) {
    if (ri > 0) await goRack(page, ri);
    const rack = RACKS[ri];
    for (let bi = 0; bi < rack.projects.length; bi++) {
      const id = rack.projects[bi];
      const p = await pos(page, id);
      await page.mouse.move(700, 150); await page.waitForTimeout(650);
      await page.mouse.move(p.x, p.y, { steps: 6 });
      await page.waitForFunction((id) => document.querySelector(`[data-id=${id}]`).classList.contains('is-open'), id, { timeout: 5000 * slow }).catch(() => {});
      const opened = await page.evaluate((id) => document.querySelector(`[data-id=${id}]`).classList.contains('is-open'), id);
      const href = await page.evaluate((id) => document.querySelector(`[data-id=${id}] a.tag`)?.getAttribute('href'), id);
      ok(`hover ${rack.name}/${id}: card opens with its link`, opened && href === projectUrl(projById[id]), `${opened} ${href}`);
      if (bi === 0) {
        const r = await page.evaluate((id) => { const g = document.querySelector(`[data-id=${id}] .tag__go`).getBoundingClientRect(); const c = document.querySelector(`[data-id=${id}]`).getBoundingClientRect(); return { gx: g.left + g.width / 2, gy: g.top + g.height / 2, top: c.top, bottom: c.bottom }; }, id);
        const gapY = r.top > p.y ? (p.y + p.r + r.top) / 2 : (p.y - p.r + r.bottom) / 2;
        await page.mouse.move(p.x, gapY, { steps: 8 }); await page.waitForTimeout(330);
        await page.mouse.move(r.gx, r.gy, { steps: 25 }); await page.waitForTimeout(900);
        const still = await page.evaluate((id) => document.querySelector(`[data-id=${id}]`).classList.contains('is-open'), id);
        ok(`hover ${rack.name}: card survives the trip to Visit`, still);
        if (ri === 0) await page.screenshot({ path: path.join(out, 'v-hover.png') });
        await page.mouse.down(); await page.mouse.up(); await page.waitForTimeout(150);
        const went = await page.evaluate(() => { const c = window.__clicked; window.__clicked = null; return c; });
        ok(`hover ${rack.name}: Visit is clickable`, !!went && sameUrl(went, projectUrl(projById[id])), String(went));
      }
      await page.keyboard.press('Escape'); await page.waitForTimeout(350);
    }
  }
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
  await settled(page);
  await page.waitForTimeout(600);
  const inside = await page.evaluate(() => window.__table.racks[window.__table.rack].projects.filter((id) => window.__table.world.insidePoly(window.__table.byId[id].x, window.__table.byId[id].y)).length);
  ok('no ball inside a letter', inside === 0);
  // tags do not overlap after the throw settles
  const overlap = await page.evaluate(() => {
    const ls = [...document.querySelectorAll('.proj')].filter((l) => !l.hidden).map((l) => ({ id: l.dataset.id, r: l.getBoundingClientRect() }));
    const hit = [];
    for (let i = 0; i < ls.length; i++) for (let j = i + 1; j < ls.length; j++) {
      const A = ls[i].r, B = ls[j].r;
      if (Math.min(A.right, B.right) - Math.max(A.left, B.left) > 1 && Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top) > 1) hit.push([ls[i].id, ls[j].id]);
    }
    return hit;
  });
  ok('tags do not overlap after a throw settles', overlap.length === 0, JSON.stringify(overlap));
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
  await page.evaluate(() => { const t = window.__table, b = t.byId.capybara, h = t.world.hole; const side = h.x + h.r + b.r + 14 <= t.world.W - b.r ? 1 : -1; b.x = h.x + side * (h.r + b.r + 14); b.y = h.y; b.vx = -side * 260; b.vy = 0; b.z = 0; b.vz = 0; b.air = false; b.immune = 0; t.wake(); });
  await page.waitForFunction(() => window.__went, null, { timeout: 45000 * slow }).catch(() => {});
  ok('rolled-in ball navigates', (await page.evaluate(() => window.__went)) === 'https://capybara.marcusball.nz', await page.evaluate(() => String(window.__went)));
  await ctx.close();
}

// 4. keyboard: tab order only has the shown rack; rail focus/arrow keys/aria; ball tag arrows still shove
if (want('4')) {
  const { ctx, page } = await open();
  await page.keyboard.press('Tab');
  const skip = await page.evaluate(() => document.activeElement.className);
  await page.keyboard.press('Tab'); // LinkedIn
  const hrefs = [], ids = [];
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press('Tab');
    const a = await page.evaluate(() => ({ tag: document.activeElement.tagName, cls: document.activeElement.className, href: document.activeElement.getAttribute('href'), id: document.activeElement.id, rack: document.activeElement.dataset?.rack || null }));
    hrefs.push(a.href); ids.push(a);
  }
  ok('skip link first', skip === 'skip');
  const breakUrls = RACKS[0].projects.map((id) => projById[id].url);
  ok('tab order shows only the Break rack projects in order', breakUrls.every((u) => hrefs.includes(u)) && breakUrls.filter((u) => hrefs.includes(u)).length === breakUrls.length, hrefs.filter(Boolean).join(' '));
  const inactiveUrls = PROJECTS.filter((p) => !RACKS[0].projects.includes(p.id)).map((p) => p.url);
  ok('tab order skips projects of other racks', inactiveUrls.every((u) => !hrefs.includes(u)), inactiveUrls.filter((u) => hrefs.includes(u)).join(' '));
  const railSeq = ids.filter((x) => x.cls && x.cls.includes('rackbtn')).map((x) => x.rack);
  const railUnique = railSeq.filter((v, i, a) => a.indexOf(v) === i);
  ok('rail buttons are in tab order with the current one marked', JSON.stringify(railUnique) === JSON.stringify(RACKS.map((r) => r.id)), JSON.stringify(railSeq));
  const railInfo = await page.evaluate(() => [...document.querySelectorAll('.rackbtn')].map((b) => ({ id: b.dataset.rack, pressed: b.getAttribute('aria-pressed'), current: b.getAttribute('aria-current'), r: b.getBoundingClientRect().toJSON(), name: b.textContent.trim() })));
  ok('rail buttons are real 44px targets with the current marked for screen readers', railInfo.every((b) => b.r.width >= 44 && b.r.height >= 44 && (b.pressed === 'true') === (b.current === 'true')) && railInfo.filter((b) => b.current === 'true').length === 1 && railInfo.find((b) => b.current === 'true').id === RACKS[0].id, JSON.stringify(railInfo.map((b) => [b.name, Math.round(b.r.width), Math.round(b.r.height), b.pressed, b.current])));
  await page.focus('.rackbtn[data-rack=break]');
  const focusOutline = await page.evaluate(() => { const s = getComputedStyle(document.activeElement); return [s.outlineStyle, parseFloat(s.outlineWidth), s.outlineColor]; });
  ok('rail focus is visible', focusOutline[0] !== 'none' && focusOutline[1] >= 2, JSON.stringify(focusOutline));
  // arrow keys on the rail change rack and keep focus on the rail
  await page.keyboard.press('ArrowRight');
  await settled(page);
  ok('rail ArrowRight moves to Make and keeps focus', await page.evaluate(() => window.__table.rackId === 'make' && location.hash === '#make' && document.activeElement.dataset.rack === 'make'));
  await page.keyboard.press('ArrowLeft');
  await settled(page);
  ok('rail ArrowLeft moves back to Break', await page.evaluate(() => window.__table.rackId === 'break' && location.hash === '#break' && document.activeElement.dataset.rack === 'break'));
  // arrow keys on a focused ball tag still shove its ball, not change rack
  await page.focus('[data-id=capybara] .tag');
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(out, 'v-focus.png') });
  const before = await pos(page, 'capybara');
  await page.keyboard.press('ArrowUp'); await page.waitForTimeout(600);
  const after = await pos(page, 'capybara');
  ok('arrow key shoves focused ball', after.y < before.y - 20, `${(after.y - before.y).toFixed(0)}`);
  ok('ball tag arrow does not change rack', await page.evaluate(() => window.__table.rackId === 'break' && location.hash === '#break'));
  await page.focus('[data-id=capybara] .tag');
  await page.keyboard.press('ArrowLeft'); await page.waitForTimeout(300);
  ok('ball tag ArrowLeft shoves too, not the rail', await page.evaluate(() => window.__table.rackId === 'break' && !window.__table.transitioning));
  // only active rack links are focusable after changing rack
  await goRack(page, 1);
  const focusable = await page.evaluate(() => [...document.querySelectorAll('.proj a.tag')].filter((a) => !a.closest('.proj').hidden && !a.closest('.proj').inert).map((a) => a.getAttribute('href')).sort());
  ok('after a rack change only the new rack is focusable', JSON.stringify(focusable) === JSON.stringify(RACKS[1].projects.map((id) => projById[id].url).sort()), JSON.stringify(focusable));
  await ctx.close();
}

// 5. touch, 390x844
if (want('5')) {
  const { ctx, page } = await open({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  for (const id of ['transom', 'capybara']) {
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
  // change to Life with a touch swipe, then touch a ball there
  const cdp = await ctx.newCDPSession(page);
  const send = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts ? [{ x: pts[0], y: pts[1] }] : [] });
  await send('touchStart', [340, 250]);
  for (let i = 1; i <= 8; i++) await send('touchMove', [340 - (160 * i) / 8, 252]);
  await send('touchEnd');
  await settled(page);
  ok('touch swipe left changes rack to Make', await page.evaluate(() => window.__table.rackId === 'make' && location.hash === '#make'));
  await send('touchStart', [150, 250]);
  for (let i = 1; i <= 8; i++) await send('touchMove', [150 + (160 * i) / 8, 252]);
  await send('touchEnd');
  await settled(page);
  ok('touch swipe right changes back to Break', await page.evaluate(() => window.__table.rackId === 'break' && location.hash === '#break'));
  // vertical swipe on bare felt (with the list open so the page can scroll) scrolls without changing rack
  await page.click('#allBtn'); await page.waitForTimeout(300);
  await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(100);
  await send('touchStart', [300, 330]);
  for (let i = 1; i <= 8; i++) await send('touchMove', [300, 330 - i * 28]);
  await send('touchEnd');
  await page.waitForTimeout(400);
  const scrolled = await page.evaluate(() => ({ y: scrollY, rack: window.__table.rackId, sh: document.documentElement.scrollHeight, ih: innerHeight }));
  ok('vertical page scrolling scrolls and never changes racks', scrolled.y > 10 && scrolled.rack === 'break' && scrolled.sh > scrolled.ih, JSON.stringify(scrolled));
  await page.click('#allClose'); await page.waitForTimeout(200);
  await ctx.close();
}

// 6. case studies: the published ones are linked, the drafts are not; no-JS grouped list
if (want('6')) {
  const drafts = fs.readdirSync(path.join(rootDir, 'work'), { withFileTypes: true }).filter((d) => d.isDirectory())
    .map((d) => d.name).filter((d) => fs.readFileSync(path.join(rootDir, 'work', d, 'index.html'), 'utf8').includes('name="robots" content="noindex"'));
  const sitemap = fs.readFileSync(path.join(rootDir, 'sitemap.xml'), 'utf8');
  for (const width of [390, 1280]) {
    const ctx = await browser.newContext({ viewport: { width, height: 844 }, javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto(url);
    const info = await page.evaluate(() => {
      const groups = [...document.querySelectorAll('.all__group')].map((g) => ({ rack: g.dataset.rack, name: g.querySelector('h3')?.textContent, hrefs: [...g.querySelectorAll('a')].map((a) => a.getAttribute('href')) }));
      return {
        groups,
        allVisible: document.querySelector('.all').getBoundingClientRect().height > 0,
        workDisplay: getComputedStyle(document.querySelector('.work')).display,
        railDisplay: getComputedStyle(document.getElementById('rail')).display,
        closeDisplay: getComputedStyle(document.getElementById('allClose')).display,
        scrollW: document.documentElement.scrollWidth,
        innerW: innerWidth,
        links: [...document.querySelectorAll('a')].map((a) => a.href),
      };
    });
    ok(`${width}, no JS: grouped full list shows every project linked`, info.allVisible && info.workDisplay === 'none' && info.railDisplay === 'none' && info.closeDisplay === 'none' && JSON.stringify(info.groups.map((g) => g.name)) === JSON.stringify(RACKS.map((r) => r.name)) &&
      RACKS.every((r, i) => r.projects.every((pid) => info.groups[i].hrefs.includes(projById[pid].url))), JSON.stringify(info.groups.map((g) => [g.name, g.hrefs.length])));
    ok(`${width}, no JS: every one of the ${PROJECTS.length} projects is linked`, PROJECTS.every((p) => info.links.some((h) => sameUrl(h, p.url))));
    ok(`${width}, no JS: no sideways scroll`, info.scrollW <= info.innerW + 1, `${info.scrollW}/${info.innerW}`);
    const live = info.links.filter((h) => /\/work\/[\w-]+\/$/.test(h));
    const linksOn = async (at) => { await page.goto(url + at); return page.locator('a').evaluateAll((as) => as.map((a) => a.href)); };
    const index = await linksOn('work/');
    const liveIndex = index.filter((h) => /\/work\/[\w-]+\/$/.test(h));
    ok(`${width}, no JS: home links to every study in the index`, liveIndex.length > 0 && liveIndex.every((h) => live.includes(h)), `${liveIndex.length} studies`);
    ok(`${width}, no JS: drafts are not on the home page, the index or the sitemap`,
      drafts.every((d) => ![...live, ...index].some((h) => h.endsWith(`/work/${d}/`)) && !sitemap.includes(`/work/${d}/`)), drafts.join(' '));
    let wide = [];
    for (const h of [url + 'work/', ...liveIndex, ...drafts.map((d) => `${url}work/${d}/`)]) { await page.goto(h); if (!(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))) wide.push(h); }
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

// 8. changing racks: every way, both directions, address and Back, Play still opens the game
if (want('8')) {
  const { ctx, page } = await open();
  ok('first visit keeps a clean address', await page.evaluate(() => location.hash === '' && !location.href.includes('#')));
  await page.click('.rackbtn[data-rack=make]');
  await settled(page); await tagsShown(page).catch(() => {});
  ok('address appears only after changing rack', await page.evaluate(() => window.__table.rackId === 'make' && location.hash === '#make'));
  await page.goBack(); await page.waitForTimeout(300); await settled(page); await tagsShown(page).catch(() => {});
  ok('Back returns to Break at the clean address', await page.evaluate(() => window.__table.rackId === 'break' && location.hash === '' && !location.href.includes('#')), await page.evaluate(() => location.href));
  // rail name button right and left
  await page.click('.rackbtn[data-rack=make]');
  ok('clicking Make starts a tipped change', await page.evaluate(() => window.__table.transitioning));
  await settled(page);
  ok('button right: Break -> Make, hash updated', await page.evaluate(() => window.__table.rackId === 'make' && location.hash === '#make'));
  await page.click('.rackbtn[data-rack=break]');
  await settled(page);
  ok('button left: Make -> Break, hash updated', await page.evaluate(() => window.__table.rackId === 'break' && location.hash === '#break'));
  // drag the cue ball right and left, snapping to nearest marker
  const dragCue = async (toIndex) => {
    const info = await page.evaluate((i) => { const m = window.__table.markers(); return { from: { x: window.__table.cue.x, y: window.__table.cue.y }, to: m[i] }; }, toIndex);
    await page.mouse.move(info.from.x, info.from.y); await page.mouse.down();
    await page.mouse.move((info.from.x + info.to.x) / 2, info.from.y, { steps: 4 });
    await page.mouse.move(info.to.x, info.from.y, { steps: 6 });
    const pending = await page.evaluate(() => document.querySelector('.rackbtn.is-pending')?.dataset.rack);
    await page.mouse.up();
    await settled(page);
    return pending;
  };
  const pendingRight = await dragCue(1);
  ok('cue drag right snaps to Make', pendingRight === 'make' && await page.evaluate(() => window.__table.rackId === 'make' && location.hash === '#make'), String(pendingRight));
  const pendingLeft = await dragCue(0);
  ok('cue drag left snaps back to Break', pendingLeft === 'break' && await page.evaluate(() => window.__table.rackId === 'break' && location.hash === '#break'), String(pendingLeft));
  // swipe sideways on bare felt both ways
  const swipe = async (dx) => {
    const bp = await barePoint(page);
    await page.mouse.move(bp.x, bp.y); await page.mouse.down();
    await page.mouse.move(bp.x + dx, bp.y + (dx > 0 ? 2 : -2), { steps: 6 });
    await page.mouse.up(); await settled(page);
  };
  await swipe(-140);
  ok('swipe left moves to Make', await page.evaluate(() => window.__table.rackId === 'make' && location.hash === '#make'));
  await swipe(140);
  ok('swipe right moves back to Break', await page.evaluate(() => window.__table.rackId === 'break' && location.hash === '#break'));
  // vertical drag on bare felt changes nothing
  {
    const bp = await barePoint(page);
    await page.mouse.move(bp.x, bp.y); await page.mouse.down(); await page.mouse.move(bp.x + 2, bp.y + 120, { steps: 6 }); await page.mouse.up();
  }
  await page.waitForTimeout(300);
  ok('vertical drag on the felt does not change rack', await page.evaluate(() => window.__table.rackId === 'break' && !window.__table.transitioning));
  // a drag that starts on a ball throws it, not a rack change
  const cp = await pos(page, 'capybara');
  await page.mouse.move(cp.x, cp.y); await page.mouse.down();
  await page.mouse.move(cp.x - 160, cp.y, { steps: 6 }); await page.mouse.up();
  await page.waitForTimeout(250);
  const sq = await pos(page, 'capybara');
  ok('drag from a ball throws it and does not change rack', sq.x < cp.x - 80 && await page.evaluate(() => window.__table.rackId === 'break'), `${cp.x.toFixed(0)} -> ${sq.x.toFixed(0)}`);
  // address and Back through two rack changes
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.click('.rackbtn[data-rack=make]'); await settled(page);
  await page.click('.rackbtn[data-rack=work]'); await settled(page);
  ok('address tracks the rack', await page.evaluate(() => location.hash === '#work' && window.__table.rackId === 'work'));
  await page.goBack(); await page.waitForTimeout(300); await settled(page);
  ok('Back returns to Make', await page.evaluate(() => window.__table.rackId === 'make' && location.hash === '#make'), await page.evaluate(() => location.hash + ' ' + window.__table.rackId));
  await page.goBack(); await page.waitForTimeout(300); await settled(page);
  ok('Back returns to Break', await page.evaluate(() => window.__table.rackId === 'break' && location.hash === '#break'), await page.evaluate(() => location.hash + ' ' + window.__table.rackId));
  // a deep link opens its rack; #play still opens the daily game
  await ctx.close();
  {
    const c = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const p = await c.newPage();
    const errs = [];
    p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(url + '#%zz');
    await p.waitForFunction(() => window.__table && window.__table.loaded, null, { timeout: SETTLE_TIMEOUT });
    await settled(p);
    await tagsShown(p).catch(() => {});
    const state = await p.evaluate(() => ({ rack: window.__table.rackId, loaded: window.__table.loaded, shown: [...document.querySelectorAll('.proj')].filter((l) => !l.hidden).length, hash: location.hash }));
    ok('an address that cannot be decoded loads and falls back to Break', errs.length === 0 && state.rack === 'break' && state.loaded && state.shown === RACKS[0].projects.length, JSON.stringify({ errs, state }));
    await c.close();
  }
  {
    const { ctx: c2, page: p2 } = await open({}, '#work');
    ok('deep link #work opens Work', await p2.evaluate(() => window.__table.rackId === 'work' && location.hash === '#work'));
    await c2.close();
  }
  {
    const c3 = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const p3 = await c3.newPage();
    await p3.goto(url + '#play');
    await p3.waitForSelector('.game__board', { timeout: 180000 * slow });
    ok('#play still opens the daily game', await p3.evaluate(() => !!document.querySelector('.game') && document.documentElement.classList.contains('playing') && location.hash === '#play'));
    await c3.close();
  }
}

// 9. fast repeated changes, resize during a change, reduced motion
if (want('9')) {
  {
    const { ctx, page } = await open();
    // rapid button clicks while transitions are still running
    for (const i of [1, 2, 3, 4, 0, 2, 1, 4]) {
      await page.evaluate((i) => document.querySelectorAll('.rackbtn')[i].click(), i);
      await page.waitForTimeout(40);
    }
    await settled(page);
    await page.waitForTimeout(500);
    const info = await page.evaluate(() => {
      const t = window.__table;
      const ids = t.racks[t.rack].projects;
      const bs = ids.map((id) => t.byId[id]);
      const vis = [...document.querySelectorAll('.proj')].filter((l) => !l.hidden).map((l) => l.dataset.id).sort();
      const all = [...document.querySelectorAll('.proj')];
      const tags = all.filter((l) => !l.hidden).map((l) => ({ id: l.dataset.id, r: l.getBoundingClientRect() }));
      let overlap = false;
      for (let i = 0; i < tags.length; i++) for (let j = i + 1; j < tags.length; j++) {
        const A = tags[i].r, B = tags[j].r;
        if (Math.min(A.right, B.right) - Math.max(A.left, B.left) > 1 && Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top) > 1) overlap = true;
      }
      return {
        rack: t.rackId, hash: location.hash, ids, vis, allCount: all.length,
        states: bs.map((b) => [b.id, b.state, Math.abs(b.x - b.slotX), Math.abs(b.y - b.slotY), b.vis.group.visible]),
        world: t.world.balls.map((b) => b.id).sort(),
        ballOverlap: bs.some((a, i) => bs.some((b, j) => i < j && Math.hypot(a.x - b.x, a.y - b.y) < a.r + b.r - 1)),
        tagOverlap: overlap,
        hiddenVisible: all.filter((l) => l.hidden).some((l) => { const b = t.byId[l.dataset.id]; return b.vis.group.visible; }),
      };
    });
    ok('fast repeated changes end cleanly on Life', info.rack === 'life' && info.hash === '#life' && JSON.stringify(info.vis) === JSON.stringify([...info.ids].sort()) &&
      info.states.every((s) => s[1] === 'free' && s[2] < 1 && s[3] < 1 && s[4]) && JSON.stringify(info.world) === JSON.stringify([...info.ids].sort()) && !info.ballOverlap && !info.tagOverlap && !info.hiddenVisible && info.allCount === PROJECTS.length, JSON.stringify(info));

    // resize during a change: 1280 -> 390 and back
    await page.evaluate(() => document.querySelectorAll('.rackbtn')[0].click());
    await page.waitForTimeout(120);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(300);
    await settled(page);
    await page.waitForTimeout(450);
    await checkRackLayout(page, 'resized mid-change 0:Break', { width: 390, height: 844 });
    await page.evaluate(() => document.querySelectorAll('.rackbtn')[3].click());
    await page.waitForTimeout(120);
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.waitForTimeout(300);
    await settled(page);
    await page.waitForTimeout(450);
    await checkRackLayout(page, 'resized mid-change 1:Work', { width: 1280, height: 800 });
    // resize while settled too: 1280 -> 390 (one row becomes rows) and back
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(350);
    await tagsShown(page).catch(() => {});
    await page.waitForTimeout(200);
    await checkRackLayout(page, 'resized settled 390:Work', { width: 390, height: 844 });
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.waitForTimeout(350);
    await tagsShown(page).catch(() => {});
    await page.waitForTimeout(200);
    await checkRackLayout(page, 'resized settled 1280:Work', { width: 1280, height: 800 });
    await ctx.close();
  }
  {
    const { ctx, page } = await open({ reducedMotion: 'reduce' });
    await page.evaluate(() => document.querySelectorAll('.rackbtn')[1].click());
    const mid = await page.evaluate(() => {
      const t = window.__table;
      const ids = t.racks[t.rack].projects;
      return { rack: t.rackId, hash: location.hash, balls: ids.map((id) => { const b = t.byId[id]; return [b.state, b.x - b.slotX, b.y - b.slotY, b.fade]; }) };
    });
    ok('reduced motion: racks fade in place (no roll)', mid.rack === 'make' && mid.hash === '#make' && mid.balls.every((b) => ['fadeIn', 'free'].includes(b[0]) && Math.abs(b[1]) < 0.2 && Math.abs(b[2]) < 0.2), JSON.stringify(mid));
    await settled(page);
    await page.waitForTimeout(450);
    await checkRackLayout(page, 'reduced:Make', { width: 1440, height: 900 });
    await ctx.close();
  }
}

// 10. a rack change made more than 30 seconds after loading (the old 30s sleep fault)
if (want('10')) {
  const { ctx, page } = await open();
  await page.waitForTimeout(30500);
  await page.click('.rackbtn[data-rack=work]');
  const awake = await page.evaluate(() => ({ transitioning: window.__table.transitioning, states: window.__table.world.balls.map((b) => b.state) }));
  ok('change after 30s wakes the table and rolls', awake.transitioning && awake.states.some((s) => s === 'leaving' || s === 'incoming'), JSON.stringify(awake));
  // the balls actually move over the next frames
  const moved = await page.evaluate(() => new Promise((resolve) => {
    const t = window.__table; const start = Object.fromEntries(t.world.balls.map((b) => [b.id, [b.x, b.y]]));
    setTimeout(() => resolve(Object.entries(start).some(([id, xy]) => { const b = t.byId[id]; return b && b.state !== 'hidden' && Math.hypot(b.x - xy[0], b.y - xy[1]) > 10; })), 250);
  }));
  ok('balls really move after the 30s wait', moved);
  await settled(page);
  ok('change after 30s settles on Work', await page.evaluate(() => window.__table.rackId === 'work' && location.hash === '#work'));
  await ctx.close();
}


// ---------- helpers for the All projects / layout checks ----------
async function waitTable(page) {
  await page.waitForFunction(() => window.__table && window.__table.loaded, null, { timeout: SETTLE_TIMEOUT });
  await settled(page);
  await tagsShown(page).catch(() => {});
  await page.waitForTimeout(500);
}
const listIsOpen = (page) => page.evaluate(() => document.getElementById('allList').classList.contains('is-open'));
async function waitListClosed(page) {
  await page.waitForFunction(() => !document.getElementById('allList').classList.contains('is-open') && Math.abs(scrollY) < 1, null, { timeout: 15000 * slow });
  await waitTable(page);
}
async function checkListDots(page, label) {
  await page.waitForFunction(() => {
    const spots = [...document.querySelectorAll('#allList .all__item [data-status]')];
    return spots.length > 0 && spots.every((s) => !s.hidden && s.querySelector('.status__dot') && s.dataset.state);
  }, null, { timeout: 15000 * slow }).catch(() => {});
  const info = await page.evaluate(() => [...document.querySelectorAll('#allList .all__item')].map((item) => {
    const status = item.querySelector('[data-status]');
    const dot = status && status.querySelector('.status__dot');
    const name = item.querySelector('.all__link');
    const ir = item.getBoundingClientRect(), sr = status ? status.getBoundingClientRect() : null;
    const dr = dot ? dot.getBoundingClientRect() : null, nr = name ? name.getBoundingClientRect() : null;
    return { id: item.dataset.id, hidden: status ? status.hidden : true, state: status ? status.dataset.state : null,
      ir: ir.toJSON(), sr: sr && sr.toJSON(), dr: dr && dr.toJSON(), nr: nr && nr.toJSON() };
  }));
  const wantDot = (id) => { const p = projById[id]; return !!p && (!/^https:\/\/github\.com\//.test(p.url) || !!p.health); };
  const withDots = info.filter((x) => wantDot(x.id));
  const dotsInItem = withDots.length > 0 && withDots.every((x) => x.sr && x.dr && x.sr.width > 0 && x.dr.width > 0 && !x.hidden && ['up', 'down', 'unknown'].includes(x.state) &&
    x.dr.left >= x.ir.left - 1 && x.dr.right <= x.ir.right + 1 && x.dr.top >= x.ir.top - 1 && x.dr.bottom <= x.ir.bottom + 1);
  const besideName = withDots.every((x) => x.nr && x.dr && x.dr.left >= x.nr.left - 2 && x.dr.left <= x.nr.left + 18 && x.dr.top >= x.nr.top - 2 && x.dr.top <= x.nr.bottom + 28);
  const places = new Set(withDots.map((x) => `${Math.round(x.dr?.left)},${Math.round(x.dr?.top)}`));
  ok(`${label}: every list item has its own status dot beside its name`, dotsInItem && besideName && places.size === withDots.length,
    JSON.stringify(withDots.slice(0, 6).map((x) => [x.id, x.state, x.dr && Math.round(x.dr.left - x.nr.left), x.dr && Math.round(x.dr.top - x.nr.bottom)])));
}
async function expectTable(page, label) {
  await page.waitForFunction(() => window.__table && window.__table.loaded, null, { timeout: SETTLE_TIMEOUT });
  await settled(page);
  await page.waitForTimeout(450);
  const info = await page.evaluate(() => {
    const t = window.__table;
    const sx = scrollX, sy = scrollY;
    const ids = t.racks[t.rack].projects;
    const D = 1.12 * Math.max(innerWidth, innerHeight);
    const rectOf = (el) => { const r = el.getBoundingClientRect(); return { left: r.left + sx, right: r.right + sx, top: r.top + sy, bottom: r.bottom + sy, width: r.width, height: r.height }; };
    const glyphRects = [...document.querySelectorAll('.glyph')].map(rectOf);
    const stopRect = rectOf(document.querySelector('.stop'));
    const markersDom = [...document.querySelectorAll('.rackbtn .diamond')].map((el) => { const r = rectOf(el); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
    const tmarkers = t.markers();
    const balls = ids.map((id) => {
      const b = t.byId[id];
      const zc = b.vis.group.position.z, k = D / (D - zc);
      const psx = innerWidth / 2 + (b.x - innerWidth / 2) * k, psy = innerHeight / 2 + (b.y - innerHeight / 2) * k, psr = b.r * k;
      const tag = rectOf(b.li);
      return { id, x: b.x, y: b.y, slotX: b.slotX, slotY: b.slotY, r: b.r, state: b.state, landed: b.landed, z: b.z,
        psx, psy, psr, visible: b.vis.group.visible, blob: b.blob.visible, hidden: b.li.hidden, inert: b.li.inert, tag };
    });
    const polyBoxes = (t.world.polys || []).map((poly) => {
      let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity;
      for (const p of poly) { left = Math.min(left, p[0]); right = Math.max(right, p[0]); top = Math.min(top, p[1]); bottom = Math.max(bottom, p[1]); }
      return { left, right, top, bottom };
    });
    return {
      rack: t.rackId, hash: location.hash, sx, sy, listOpen: document.getElementById('allList').classList.contains('is-open'),
      innerW: innerWidth, innerH: innerHeight, glyphRects, stopRect, markersDom, tmarkers, balls, polyBoxes, hole: t.world.hole,
      cue: { x: t.cue.x, y: t.cue.y, r: t.cue.screenR }, rackIndex: t.rack,
    };
  });
  const slotsOk = info.balls.every((b) => b.state === 'free' && b.landed && b.z === 0 && Math.hypot(b.x - b.slotX, b.y - b.slotY) < 0.75);
  ok(`${label}: balls on their slots`, slotsOk, JSON.stringify(info.balls.map((b) => [b.id, b.state, b.landed, +b.z.toFixed(2), +Math.hypot(b.x - b.slotX, b.y - b.slotY).toFixed(2)])));
  const tagsOk = info.balls.every((b) => b.visible && b.blob && !b.hidden && !b.inert &&
    b.tag.top >= b.psy + b.psr - 1 && b.tag.top >= info.sy - 1 && b.tag.bottom <= info.sy + info.innerH + 1);
  ok(`${label}: tags visible under their balls`, tagsOk, JSON.stringify(info.balls.map((b) => [b.id, Math.round(b.tag.top), +(b.psy + b.psr).toFixed(1), b.inert])));
  const lettersOk = info.polyBoxes.length === info.glyphRects.length && info.glyphRects.every((g, i) => {
    const p = info.polyBoxes[i];
    return Math.abs(p.top - g.top) < 2.5 && Math.abs(p.bottom - g.bottom) < 2.5 && Math.abs(p.left - g.left) < 2.5 && Math.abs(p.right - g.right) < 2.5;
  });
  ok(`${label}: letters match their DOM boxes`, lettersOk, JSON.stringify(info.glyphRects.map((g, i) => [Math.round(g.left), Math.round(g.top), info.polyBoxes[i] && Math.round(info.polyBoxes[i].left), info.polyBoxes[i] && Math.round(info.polyBoxes[i].top)])));
  const holeOk = Math.abs(info.hole.x - (info.stopRect.left + info.stopRect.width / 2)) < 1 &&
    Math.abs(info.hole.y - (info.stopRect.top + info.stopRect.height / 2)) < 1 &&
    Math.abs(info.hole.r - info.stopRect.width / 2) < 1;
  ok(`${label}: hole matches the full stop`, holeOk, JSON.stringify({ hole: info.hole, stop: info.stopRect }));
  const markersOk = info.markersDom.length === info.tmarkers.length && info.tmarkers.every((m, i) => Math.hypot(m.x - info.markersDom[i].x, m.y - info.markersDom[i].y) < 1);
  ok(`${label}: rail markers match the DOM`, markersOk, JSON.stringify(info.tmarkers.map((m, i) => [Math.round(m.x), Math.round(m.y), Math.round(info.markersDom[i]?.x - m.x), Math.round(info.markersDom[i]?.y - m.y)])));
  const cueOk = info.tmarkers.length > 0 && Math.abs(info.cue.y - info.tmarkers[0].y) < 1 &&
    Math.abs(info.cue.x - info.tmarkers[info.rackIndex].x) < 2.5;
  ok(`${label}: cue ball sits on its rail marker`, cueOk, JSON.stringify({ cue: info.cue, marker: info.tmarkers[info.rackIndex], first: info.tmarkers[0] }));
  return info;
}
async function openAll(page) {
  await page.evaluate(() => document.getElementById('allBtn').click());
  await page.waitForFunction(() => document.getElementById('allList').classList.contains('is-open'), null, { timeout: 5000 * slow });
  await page.waitForTimeout(350);
}
async function scrollUpAway(page, vp) {
  if (vp.hasTouch) {
    const cdp = await page.context().newCDPSession(page);
    const send = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts ? [{ x: pts[0], y: pts[1] }] : [] });
    await send('touchStart', [200, 240]);
    for (let i = 1; i <= 8; i++) await send('touchMove', [200, 240 + i * 22]);
    await send('touchEnd');
  } else {
    await page.mouse.move(300, 400);
    await page.mouse.wheel(0, -600);
  }
  await page.waitForTimeout(500);
}
async function sampleResize(page, size) {
  await page.evaluate(() => {
    const t = window.__table;
    const ids = t.racks[t.rack].projects;
    window.__samples = [];
    window.__samplesDone = false;
    const start = performance.now();
    const loop = (now) => {
      window.__samples.push({ t: now, p: ids.map((id) => { const b = t.byId[id]; return [b.x, b.y, b.z, b.state, b.landed]; }) });
      if (now - start < 800 || window.__samples.length < 10) requestAnimationFrame(loop);
      else window.__samplesDone = true;
    };
    requestAnimationFrame(loop);
  });
  await page.setViewportSize(size);
  await page.waitForFunction(() => window.__samplesDone === true, null, { timeout: 60000 * slow });
  await page.waitForTimeout(100);
  return page.evaluate(() => window.__samples);
}
function maxStep(samples) {
  let max = 0, badState = null, maxZ = 0;
  for (let i = 1; i < samples.length; i++) {
    const a = samples[i - 1], b = samples[i];
    for (let j = 0; j < b.p.length; j++) {
      const A = a.p[j], B = b.p[j];
      max = Math.max(max, Math.hypot(B[0] - A[0], B[1] - A[1]));
      maxZ = Math.max(maxZ, Math.abs(B[2]));
      if (!['free', 'sliding'].includes(B[3]) || !B[4]) badState = B[3];
    }
  }
  return { max, maxZ, badState, count: samples.length };
}

// 11. All projects: scroll/resize layout, ways back and history, address-bar height, list dots, pointer while scrolled
if (want('11')) {
  const vps = [
    { name: '390', viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, shortH: 760, landscape: { width: 844, height: 390 } },
    { name: '1280', viewport: { width: 1280, height: 800 }, hasTouch: false, isMobile: false, shortH: 716, landscape: { width: 800, height: 1280 } },
  ];
  const vpOnly = process.env.VERIFY_VP ? process.env.VERIFY_VP.split(',') : null;
  for (const vp of vps.filter((v) => !vpOnly || vpOnly.includes(v.name))) {
    const ctxOpts = (extra = {}) => ({ viewport: vp.viewport, hasTouch: vp.hasTouch, isMobile: vp.isMobile, deviceScaleFactor: vp.deviceScaleFactor, ...extra });
    // resize while scrolled (both directions, and a rotation), with a rack chosen so "same rack" is meaningful
    {
      const { ctx, page } = await open(ctxOpts());
      await goRackId(page, 'make');
      await openAll(page);
      const opened = await page.evaluate(() => ({ y: scrollY, sh: document.documentElement.scrollHeight, ih: innerHeight }));
      ok(`${vp.name}: All projects opens and scrolls the page to the list`, opened.y > 100 && opened.sh > opened.ih, JSON.stringify(opened));
      await checkListDots(page, `${vp.name}: list`);
      await page.evaluate(() => scrollTo(0, 1200));
      await page.waitForTimeout(150);
      await page.setViewportSize({ width: vp.viewport.width, height: vp.shortH });
      await page.waitForTimeout(550);
      await page.evaluate(() => document.getElementById('allClose').click());
      await waitListClosed(page);
      const afterShort = await expectTable(page, `${vp.name}: after height down while scrolled, Close`);
      ok(`${vp.name}: Close returns to the table top on the same rack`, afterShort.rack === 'make' && afterShort.sy === 0 && !afterShort.listOpen, JSON.stringify({ rack: afterShort.rack, y: afterShort.sy, open: afterShort.listOpen }));

      await openAll(page);
      await page.evaluate(() => scrollTo(0, 1200));
      await page.waitForTimeout(150);
      await page.setViewportSize({ width: vp.viewport.width, height: vp.viewport.height });
      await page.waitForTimeout(550);
      await page.evaluate(() => { const l = document.getElementById('allList'); scrollTo(0, l.getBoundingClientRect().top + scrollY - 12); });
      await page.waitForTimeout(100);
      await scrollUpAway(page, vp);
      await waitListClosed(page);
      const afterUp = await expectTable(page, `${vp.name}: after height back while scrolled, scroll up`);
      ok(`${vp.name}: scrolling up closes the list and returns to the table top`, !afterUp.listOpen && afterUp.sy === 0 && afterUp.rack === 'make', JSON.stringify({ rack: afterUp.rack, y: afterUp.sy, open: afterUp.listOpen }));

      await openAll(page);
      await page.evaluate(() => scrollTo(0, 1200));
      await page.waitForTimeout(150);
      await page.setViewportSize(vp.landscape);
      await page.waitForTimeout(650);
      await page.evaluate(() => document.getElementById('allClose').click());
      await waitListClosed(page);
      const rotated = await expectTable(page, `${vp.name}: after rotation while scrolled, Close`);
      ok(`${vp.name}: rotation keeps the same rack and returns to the top`, rotated.rack === 'make' && rotated.sy === 0, JSON.stringify({ rack: rotated.rack, y: rotated.sy }));
      await ctx.close();
    }
    // height-only change alone (no re-drop, no jump), then ways back and history
    {
      const { ctx, page } = await open(ctxOpts());
      const down = await sampleResize(page, { width: vp.viewport.width, height: vp.shortH });
      const dstat = maxStep(down);
      ok(`${vp.name}: height change down does not re-drop or jump the balls`, dstat.count >= 10 && dstat.badState === null && dstat.maxZ < 0.05 && dstat.max < 45, JSON.stringify(dstat));
      await expectTable(page, `${vp.name}: after height down at top`);
      const up = await sampleResize(page, { width: vp.viewport.width, height: vp.viewport.height });
      const ustat = maxStep(up);
      ok(`${vp.name}: height change back up does not re-drop or jump the balls`, ustat.count >= 10 && ustat.badState === null && ustat.maxZ < 0.05 && ustat.max < 45, JSON.stringify(ustat));
      await expectTable(page, `${vp.name}: after height back up at top`);
      await openAll(page);
      await page.click('#allBtn'); // second tap closes (Playwright scrolls the footer button back into view)
      await waitListClosed(page);
      const second = await expectTable(page, `${vp.name}: after second tap on All projects`);
      ok(`${vp.name}: second tap closes the list and returns to the table top`, !second.listOpen && second.sy === 0);
      await openAll(page);
      await page.evaluate(() => history.back());
      await waitListClosed(page);
      const back = await expectTable(page, `${vp.name}: after Back from the list`);
      ok(`${vp.name}: Back closes the list at the table top`, !back.listOpen && back.sy === 0);
      await goRackId(page, 'work');
      await openAll(page);
      await page.evaluate(() => history.back());
      await waitListClosed(page);
      const backRack = await expectTable(page, `${vp.name}: after Back from the list on Work`);
      ok(`${vp.name}: Back closes the list on the same rack`, backRack.rack === 'work' && backRack.hash === '#work' && backRack.sy === 0 && !backRack.listOpen, JSON.stringify({ rack: backRack.rack, hash: backRack.hash, sy: backRack.sy }));
      await openAll(page);
      await scrollUpAway(page, vp);
      await waitListClosed(page);
      const upWay = await expectTable(page, `${vp.name}: after scrolling up from the list`);
      ok(`${vp.name}: scrolling up closes the list on the same rack`, upWay.rack === 'work' && upWay.sy === 0 && !upWay.listOpen);
      // pointer handling while the page is scrolled a little: throw, drag the cue, swipe, sink
      await goRackId(page, 'break');
      await openAll(page);
      await page.evaluate(() => scrollTo(0, 100));
      await page.waitForTimeout(350);
      const scrolled = await page.evaluate(() => scrollY);
      ok(`${vp.name}: table visible when scrolled a little`, scrolled === 100, String(scrolled));
      await expectTable(page, `${vp.name}: table while scrolled a little`);
      const p = await pos(page, 'capybara');
      const scrollY = await page.evaluate(() => scrollY);
      const cy = p.y - scrollY;
      if (vp.hasTouch) {
        const cdp = await ctx.newCDPSession(page);
        const send = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts ? [{ x: pts[0], y: pts[1] }] : [] });
        await send('touchStart', [p.x, cy]);
        for (let i = 1; i <= 8; i++) await send('touchMove', [p.x - i * 18, cy - i * 3]);
        await send('touchEnd');
      } else {
        await page.mouse.move(p.x, cy); await page.mouse.down();
        for (let i = 1; i <= 8; i++) await page.mouse.move(p.x - i * 18, cy - i * 3);
        await page.mouse.up();
      }
      await page.waitForTimeout(350);
      const q = await pos(page, 'capybara');
      ok(`${vp.name}: throw while scrolled moves the ball`, q.x < p.x - 70 && await page.evaluate(() => !window.__went), `${p.x.toFixed(0)} -> ${q.x.toFixed(0)}`);
      // drag cue ball while scrolled and snap back to its own marker
      const cueInfo = await page.evaluate(() => { const t = window.__table, m = t.markers(); return { x: t.cue.x, y: t.cue.y, mx: m[t.rack].x, my: m[0].y, rack: t.rackId }; });
      const cueCy = cueInfo.y - scrollY;
      await page.mouse.move(cueInfo.x, cueCy); await page.mouse.down();
      await page.mouse.move(cueInfo.x + 14, cueCy, { steps: 3 });
      const cueMoved = await page.evaluate(() => ({ x: window.__table.cue.x, y: window.__table.cue.y }));
      await page.mouse.move(cueInfo.mx, cueCy, { steps: 4 }); await page.mouse.up();
      await page.waitForTimeout(250);
      ok(`${vp.name}: cue drag follows the pointer in page coordinates`, Math.abs(cueMoved.x - (cueInfo.x + 14)) < 3 && Math.abs(cueMoved.y - cueInfo.my) < 1 && await page.evaluate((r) => window.__table.rackId === r, cueInfo.rack), JSON.stringify({ cueMoved, want: cueInfo.x + 14 }));
      // horizontal swipe changes rack while scrolled
      const bare = await barePoint(page);
      await page.mouse.move(bare.x, bare.y); await page.mouse.down();
      await page.mouse.move(bare.x - 140, bare.y + 2, { steps: 6 }); await page.mouse.up();
      await settled(page); await tagsShown(page).catch(() => {}); await page.waitForTimeout(350);
      ok(`${vp.name}: swipe while scrolled changes rack`, await page.evaluate(() => window.__table.rackId === 'make'), await page.evaluate(() => window.__table.rackId + ' ' + location.hash));
      // sink a ball while scrolled
      const sunk = await page.evaluate(() => {
        const t = window.__table, b = t.byId.mosaic, h = t.world.hole;
        if (!b || !b.active) return false;
        b.x = h.x; b.y = h.y + h.r + b.r + 6; b.vx = 0; b.vy = -180; b.z = 0; b.vz = 0; b.air = false; b.immune = 0;
        t.wake();
        return true;
      });
      await page.waitForFunction(() => window.__went, null, { timeout: 45000 * slow }).catch(() => {});
      ok(`${vp.name}: ball sunk while scrolled still leaves`, sunk && (await page.evaluate(() => window.__went)) === projById.mosaic.url, String(await page.evaluate(() => window.__went)));
      await ctx.close();
    }
    {
      // Close must not leave a dead Back step: from a page reached via another page, Back goes to that page.
      const ctx = await browser.newContext(ctxOpts());
      const page = await ctx.newPage();
      await primePage(page);
      await page.goto(url + 'work/');
      await page.goto(url);
      await waitTable(page);
      await openAll(page);
      await page.evaluate(() => document.getElementById('allClose').click());
      await waitListClosed(page);
      await page.waitForTimeout(250);
      await page.goBack().catch(() => {});
      await page.waitForURL('**/work/', { timeout: 15000 * slow }).catch(() => {});
      ok(`${vp.name}: Close does not leave a dead Back step`, await page.evaluate(() => location.pathname.endsWith('/work/')).catch(() => false), await page.evaluate(() => location.pathname).catch(() => '?'));
      await ctx.close();
    }
    {
      // returning from a project opened from the list shows a correct table
      const { ctx, page } = await open(ctxOpts({ allowNav: true }));
      await page.route('https://squiggle.marcusball.nz/**', (route) => route.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>project</title><p>project' }));
      await openAll(page);
      await page.evaluate(() => document.querySelector('#allList .all__link').click());
      await page.waitForURL('https://squiggle.marcusball.nz/**', { timeout: 30000 * slow });
      await page.goBack();
      await page.waitForFunction(() => window.__table && window.__table.loaded, null, { timeout: SETTLE_TIMEOUT });
      await waitListClosed(page);
      const returned = await expectTable(page, `${vp.name}: after returning from a project opened from the list`);
      ok(`${vp.name}: returning from a project shows the table at the top`, returned.sy === 0 && !returned.listOpen, JSON.stringify({ sy: returned.sy, open: returned.listOpen }));
      await ctx.close();
    }
  }
}

await browser.close(); server.close();
const failed = results.filter((r) => !r[1]);
console.log(failed.length ? `${failed.length} FAILED` : 'ALL PASS');
process.exit(failed.length ? 1 : 0);
