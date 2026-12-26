/* ==== CONFIG:START  (edit me: all personal copy and the project list live here) ==== */
// Keep this block to plain literals: the build also reads it to bake the same
// text into the static HTML, so the page still says the right things with no
// JavaScript. Empty strings / empty arrays are fine; those bits just don't render.
export const PROFILE = {
  name: 'Marcus Ball',
  tagline: 'Yes, that is the real surname',
  bio: 'I build small, useful things and run them from home, on a Synology NAS behind a Cloudflare Tunnel. If you can read this, the NAS is still on.',
  location: 'New Zealand',
  roles: [], // e.g. ['Engineer', 'Tinkerer']: shown as a short line under the bio
  links: [
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/teihoata' },
  ],
};

// A project can have a case study in work/<id>.md, built to /work/<id>/. Without one it gets no page
// and no link. While its `draft` is true the page is built but nothing links to it. The build refuses
// a published one (draft: false) that has no file or still has an open note in it. `repo` is for
// public source only.
// The status dots ask each `url` whether it is up. Set `health` to ask a different address instead: a
// project whose `url` is on GitHub gets no dot without one.
// ball: clay | phone | ledger | yuzu | mirror | platter | pearl | sable | fuelstride | hanasu | popfold
export const PROJECTS = [
  { id: 'squiggle', ball: 'clay', name: 'Squiggle3D', url: 'https://squiggle.marcusball.nz',
    blurb: 'Turn a picture or a doodle into a 3D-printable model.', material: 'The plasticine one',
    draft: false },
  { id: 'transom', ball: 'phone', name: 'Transom', url: 'https://transom.marcusball.nz',
    blurb: 'An AI phone, text and email assistant for NZ property managers.', material: 'The Bakelite one. It rings.',
    draft: false },
  { id: 'dropagent', ball: 'ledger', name: 'DropAgent', url: 'https://dropagent.marcusball.nz',
    blurb: 'Drop in invoices and timesheets; get verified registers back.', material: 'The ledger-paper one',
    draft: true },
  { id: 'capybara', ball: 'yuzu', name: 'Capybara Sensei', url: 'https://capybara.marcusball.nz',
    blurb: 'A learning game for Kiwi kids. Sensei balances a yuzu on his head; this is the yuzu.', material: 'The yuzu',
    extra: { label: 'Play it in the browser', url: 'https://capybara.marcusball.nz/play/' },
    draft: false },
  { id: 'sable', ball: 'sable', name: 'Sable', url: 'https://sable.marcusball.nz',
    blurb: 'A verified, safety-first directory and check-in tool for independent companionship in Aotearoa.', material: 'The lacquered one, with a pink stripe',
    draft: true },
  { id: 'mosaic', ball: 'mirror', name: 'Photomosaic', url: 'https://mosaic.marcusball.nz',
    blurb: 'Print-ready mosaics, built from your own photo library.', material: 'The mirror-tile one',
    repo: 'https://github.com/teihoata/photomosaic', draft: false },
  { id: 'synoget', ball: 'platter', name: 'SynoGet', url: 'https://synoget.marcusball.nz',
    blurb: 'Run a Synology NAS\u2019s Download Station and files from your phone. iOS and Android.', material: 'The drive-platter one',
    draft: false },
  { id: 'madefortheday', ball: 'pearl', name: 'Made for the Day', url: 'https://madefortheday.marcusball.nz',
    blurb: 'A luxury wedding-planning studio and curated vendor marketplace. A work in progress.', material: 'The pearl, with a ring on',
    draft: true },
  { id: 'fuelstride', ball: 'fuelstride', name: 'Fuelstride', url: 'https://github.com/teihoata/fuelstride',
    blurb: 'Training, meals and grocery shopping for New Zealand, on iOS and Android.', material: 'The ink-black one, with a scalloped badge',
    health: 'https://fuelstride.marcusball.nz/healthz', repo: 'https://github.com/teihoata/fuelstride', draft: false },
  { id: 'hanasu', ball: 'hanasu', name: 'Hanasu', url: 'https://hanasu.marcusball.nz',
    blurb: 'Speak Japanese out loud, one real-life scene at a time.', material: 'The indigo noren one, with a vermilion band',
    health: 'https://hanasu.marcusball.nz/health', repo: 'https://github.com/teihoata/hanasu', draft: true },
  { id: 'popfold', ball: 'popfold', name: 'Popfold', url: 'https://popfold.marcusball.nz',
    blurb: 'Pick an occasion, type a name and watch your pop-up card open in 3D.', material: 'The card-paper one, with a red seal',
    health: 'https://popfold.marcusball.nz/health', draft: true },
];
/* ==== CONFIG:END ==== */

import * as THREE from 'three';
import { GLYPHS, A_COUNTER } from './glyphs.js';
import { World } from './physics.js';
import { buildBall, mirrorFacets, blobTexture, spotTexture, tickTexture } from './balls.js';
import { makeAudio } from './audio.js';
import { showStatus } from './status.js';
import { mountPlay } from './game/entry.js';

const KINDS = {
  clay:    { scale: 1.0,  m: 1.7, e: 0.22, ez: 0.1,  roll: 520, drag: 1.5 },
  phone:   { scale: 0.98, m: 1.3, e: 0.62, ez: 0.4,  roll: 150, drag: 0.45 },
  ledger:  { scale: 0.92, m: 0.9, e: 0.55, ez: 0.38, roll: 170, drag: 0.5 },
  yuzu:    { scale: 0.84, m: 0.6, e: 0.72, ez: 0.56, roll: 130, drag: 0.5 },
  mirror:  { scale: 1.12, m: 2.2, e: 0.5,  ez: 0.3,  roll: 95,  drag: 0.32 },
  platter: { scale: 0.9,  m: 1.9, e: 0.58, ez: 0.34, roll: 80,  drag: 0.28 },
  pearl:   { scale: 0.76, m: 0.8, e: 0.66, ez: 0.5,  roll: 105, drag: 0.36 },
  sable:   { scale: 1.0,  m: 1.5, e: 0.52, ez: 0.34, roll: 120, drag: 0.4 },
  fuelstride: { scale: 0.98, m: 1.4, e: 0.5, ez: 0.36, roll: 130, drag: 0.4 },
  hanasu:  { scale: 0.95, m: 1.15, e: 0.46, ez: 0.33, roll: 145, drag: 0.52 },
  popfold: { scale: 0.94, m: 0.9,  e: 0.58, ez: 0.42, roll: 160, drag: 0.46 },
};

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const pause = (ms = 20) => new Promise((r) => setTimeout(r, ms));
const root = document.documentElement;

if (typeof document !== 'undefined') {
  try { boot(); } catch (err) { console.error(err); root.className = ''; }
  // A new dot can change the size of an open card, so the table re-measures its labels.
  showStatus('status.json', () => window.__table && window.__table.refreshTags());
}

function boot() {
  const canvas = document.getElementById('gl');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = matchMedia('(pointer: coarse)').matches;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  } catch (e) {
    root.className = ''; // no WebGL: the static page is the page
    return;
  }
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  // The table is 'live' from here: lettering, copy and every project link are on
  // screen at once. 'loading' stays on while the balls are made (see load()).
  root.className = 'js live loading';
  let loaded = false, dead = false;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 10, 5000);
  let W = 0, H = 0, D = 1000, baseR = 40, letterH = 40;

  /* ---------- light ---------- */
  function buildEnv() {
    // A little room for reflections: red felt below, a softbox up and to the left.
    const env = new THREE.Scene();
    const basic = (r, g, b) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b), side: THREE.BackSide });
    env.add(new THREE.Mesh(new THREE.BoxGeometry(24, 24, 24), [
      basic(0.8, 0.62, 0.5), basic(0.62, 0.46, 0.38), basic(0.9, 0.72, 0.58), basic(0.5, 0.34, 0.27),
      basic(0.3, 0.25, 0.22), basic(0.62, 0.13, 0.05),
    ]));
    const panel = (x, y, z, sx, sy, r, g, b) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, 0.4), new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b) }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m);
    };
    panel(-6, 6.5, 8, 7, 7, 16, 14.5, 12);
    panel(8, -1, 5, 1.4, 9, 7, 7, 8);
    panel(1, -8, 6, 6, 1.2, 6, 4.6, 3.4);
    panel(0, 0, 11.5, 3, 3, 3, 2.8, 2.5);
    const pm = new THREE.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(env, 0.035).texture;
    pm.dispose();
  }
  scene.add(new THREE.HemisphereLight(0xfff0dc, 0xa8341a, 0.5));
  const key = new THREE.DirectionalLight(0xfff3e2, 2.4);
  key.castShadow = true;
  key.shadow.mapSize.set(coarse ? 1024 : 2048, coarse ? 1024 : 2048);
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.8;
  key.shadow.radius = 2.6;
  scene.add(key, key.target);
  const LDIR = new THREE.Vector3(-0.52, 0.62, 1).normalize();

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShadowMaterial({ color: 0x2a0500, opacity: 0.46 }));
  ground.receiveShadow = true;
  ground.renderOrder = -5;
  scene.add(ground);

  /* ---------- letters ---------- */
  const faceMat = new THREE.MeshPhysicalMaterial({ color: 0xf6ecd6, roughness: 0.34, clearcoat: 0.7, clearcoatRoughness: 0.22, envMapIntensity: 0.7 });
  const sideMat = new THREE.MeshStandardMaterial({ color: 0xc89b45, metalness: 1, roughness: 0.3, envMapIntensity: 1.25 });
  const letters = new THREE.Group();
  scene.add(letters);

  let marble = null; // made during load()
  const marblePos = { x: 0, y: 0, r: 8 };

  /* ---------- world ---------- */
  const world = new World();
  const audio = makeAudio();
  const blobTex = blobTexture();

  const balls = PROJECTS.map((p, i) => {
    const k = KINDS[p.ball] || KINDS.ledger;
    // a stand-in until load() has painted the real thing
    const vis = { group: new THREE.Group(), squash: new THREE.Group(), core: new THREE.Object3D(), mat: {} };
    const blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, color: 0x250300, transparent: true, depthWrite: false, opacity: 0.5 }));
    blob.renderOrder = -4;
    blob.visible = false;
    scene.add(blob);
    const li = document.querySelector(`.proj[data-id="${p.id}"]`);
    if (li) li.classList.add('is-in');
    return {
      i, id: p.id, kind: p.ball, project: p, k, vis, blob, li, tag: li && li.querySelector('.tag'), mark: li && li.querySelector('.mark'),
      x: 0, y: 0, vx: 0, vy: 0, z: 0, vz: 0, r: 30, m: k.m, e: k.e, ez: k.ez, roll: k.roll, drag: k.drag,
      state: 'wait', immune: 0, air: false, delay: 0, landed: false,
      q: vis.core.quaternion.clone(), px: 0, py: 0,
      sq: 0, sqv: 0, sqa: 0, sz: 0, szv: 0, lift: 0, spin: 0, rest: 0,
      tw: 0, th: 0, open: false, tx: 0, ty: 0, lx: -1, ly: -1, anchored: false, dragging: false,
    };
  });
  world.balls = balls;
  const byId = Object.fromEntries(balls.map((b) => [b.id, b]));
  const mirror = balls.find((b) => b.kind === 'mirror');
  const phone = balls.find((b) => b.kind === 'phone');

  /* ---------- effects ---------- */
  // dashed selection ring
  const ringGeo = (() => {
    const pos = [], idx = [];
    const N = 30, fill = 0.55, ri = 1.0, ro = 1.045, S = 4;
    for (let d = 0; d < N; d++) {
      const a0 = (d / N) * Math.PI * 2, a1 = a0 + (fill / N) * Math.PI * 2;
      const base = pos.length / 3;
      for (let s = 0; s <= S; s++) {
        const a = a0 + ((a1 - a0) * s) / S;
        pos.push(Math.cos(a) * ri, Math.sin(a) * ri, 0, Math.cos(a) * ro, Math.sin(a) * ro, 0);
        if (s < S) { const o = base + s * 2; idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    return g;
  })();
  const chalk = 0xfbf1dc;
  const selRing = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: chalk, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
  selRing.renderOrder = -2;
  scene.add(selRing);

  // phone ring arcs
  const arcGeo = new THREE.RingGeometry(0.965, 1, 64);
  const arcs = Array.from({ length: 6 }, () => {
    const m = new THREE.Mesh(arcGeo, new THREE.MeshBasicMaterial({ color: chalk, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
    m.visible = false; m.renderOrder = -2; m.userData.t = 1;
    scene.add(m);
    return m;
  });
  function emitArc(x, y, r0, delay = 0) {
    const m = arcs.find((a) => a.userData.t >= 1) || arcs[0];
    m.userData = { t: -delay, r0 };
    m.position.set(x - W / 2, H / 2 - y, 0.7);
    m.visible = true;
  }

  // chalk ticks left by the ledger ball
  const tickTex = tickTexture();
  const ticks = Array.from({ length: 16 }, () => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tickTex, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
    m.visible = false; m.renderOrder = -3; m.userData.t = 99;
    scene.add(m);
    return m;
  });
  let tickI = 0, lastTick = 0;
  function stamp(x, y) {
    const now = performance.now();
    if (now - lastTick < 90) return;
    lastTick = now;
    const m = ticks[tickI++ % ticks.length];
    const s = baseR * 0.95;
    m.position.set(clamp(x, s * 0.5, W - s * 0.5) - W / 2, H / 2 - clamp(y, s * 0.5, H - s * 0.5), 0.5);
    m.scale.set(s, s, 1);
    m.rotation.z = (Math.random() - 0.5) * 0.7;
    m.userData.t = 0; m.visible = true;
    audio.stamp();
  }

  // light thrown by the mirror ball
  const FACETS = mirrorFacets();
  const MAXSPOTS = 220;
  const spots = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({
      map: spotTexture(), transparent: true, depthWrite: false, toneMapped: false,
      // add light to the page beneath without making the canvas opaque
      blending: THREE.CustomBlending, blendEquation: THREE.AddEquation,
      blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    }),
    MAXSPOTS,
  );
  spots.frustumCulled = false;
  spots.renderOrder = -1;
  spots.count = 0;
  scene.add(spots);
  const SPOT_LIGHTS = [
    { d: new THREE.Vector3(0.74, -0.52, -0.42).normalize(), c: new THREE.Color(1.0, 0.9, 0.72) },
    { d: new THREE.Vector3(-0.8, -0.25, -0.5).normalize(), c: new THREE.Color(1.0, 0.78, 0.7) },
    { d: new THREE.Vector3(0.08, 0.86, -0.46).normalize(), c: new THREE.Color(1.0, 0.95, 0.85) },
  ];

  // the lid that closes over a sunk ball
  const lid = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshBasicMaterial({ color: 0x0b0201, transparent: true, opacity: 0, toneMapped: false }));
  lid.visible = false;
  scene.add(lid);

  /* ---------- layout: the DOM decides where everything is ---------- */
  function layout(first) {
    const oW = W || 1, oH = H || 1;
    W = window.innerWidth; H = window.innerHeight;
    baseR = clamp(0.04 * Math.min(W, H) + 13, 27, 44);
    letterH = baseR * 1.02;
    const holeR = baseR * 1.42;
    root.style.setProperty('--hole', (holeR * 2).toFixed(1) + 'px');

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, coarse ? 2 : 2));
    renderer.setSize(W, H, false);
    D = 1.12 * Math.max(W, H);
    camera.fov = (2 * Math.atan(H / 2 / D) * 180) / Math.PI;
    camera.aspect = W / H;
    camera.near = D * 0.04; camera.far = D * 1.3;
    camera.position.set(0, 0, D);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();

    const L = 1.4 * Math.max(W, H);
    key.position.copy(LDIR).multiplyScalar(L);
    key.target.position.set(0, 0, 0);
    const S = Math.hypot(W, H) * 0.56;
    const sc = key.shadow.camera;
    sc.left = -S; sc.right = S; sc.top = S; sc.bottom = -S; sc.near = L * 0.2; sc.far = L * 2.2;
    sc.updateProjectionMatrix();
    ground.scale.set(W * 1.5, H * 1.5, 1);

    // letters
    for (const m of letters.children) m.geometry.dispose();
    letters.clear();
    const polys = [];
    const bev = Math.max(2, letterH * 0.1);
    document.querySelectorAll('.glyph').forEach((el) => {
      const g = GLYPHS[el.dataset.g];
      const rc = el.getBoundingClientRect();
      const s = rc.height / 100;
      const shape = new THREE.Shape(g.outer.map((p) => new THREE.Vector2(p[0] * s, -p[1] * s)));
      for (const h of g.holes) shape.holes.push(new THREE.Path(h.map((p) => new THREE.Vector2(p[0] * s, -p[1] * s))));
      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: letterH - bev * 2, steps: 1, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelOffset: -bev, bevelSegments: 4,
      });
      const mesh = new THREE.Mesh(geo, [faceMat, sideMat]);
      mesh.castShadow = true; mesh.receiveShadow = true;
      mesh.position.set(rc.left - W / 2, H / 2 - rc.top, bev);
      letters.add(mesh);
      polys.push(g.outer.map((p) => [rc.left + p[0] * s, rc.top + p[1] * s]));
      if (el.dataset.g === 'A') {
        marblePos.x = rc.left + A_COUNTER[0] * s; marblePos.y = rc.top + A_COUNTER[1] * s; marblePos.r = Math.max(5, 5.4 * s);
        if (marble) {
          marble.group.position.set(marblePos.x - W / 2, H / 2 - marblePos.y, marblePos.r);
          marble.group.scale.setScalar(marblePos.r);
        }
      }
    });
    world.setPolys(polys);
    world.W = W; world.H = H;

    const st = document.querySelector('.stop').getBoundingClientRect();
    world.hole = { x: st.left + st.width / 2, y: st.top + st.height / 2, r: st.width / 2 };
    lid.position.set(world.hole.x - W / 2, H / 2 - world.hole.y, 0.2);
    lid.scale.setScalar(world.hole.r * 1.01);

    root.style.setProperty('--tag-scale', String(Math.min(1, 11 / balls.length)));
    const [topRow, botRow] = splitRows();
    balls.forEach((b, i) => { if (b.li) b.li.style.setProperty('--cols', String(topRow.includes(i) ? Math.max(1, topRow.length) : Math.max(1, botRow.length))); });
    for (const b of balls) {
      b.r = baseR * b.k.scale;
      if (b.mark) { b.mark.style.width = b.mark.style.height = (b.r * 2).toFixed(1) + 'px'; }
    }
    measureTags();
    if (first || !loaded) placeInitial();
    else {
      for (const b of balls) {
        if (b.state === 'sunk' || b.state === 'sinking') { b.x = world.hole.x; b.y = world.hole.y; continue; }
        b.x *= W / oW; b.y *= H / oH;
        [b.x, b.y] = world.findFree(b.x, b.y, b.r, b);
        b.px = b.x; b.py = b.y;
      }
    }
    for (const b of balls) b.anchored = false;
    updateTags();
    wake();
  }

  // portrait: short names share the fuller top row and long ones the bottom row
  function splitRows() {
    const half = Math.ceil(balls.length / 2);
    const byLen = balls.map((b, i) => i).sort((a, c) => balls[a].project.name.length - balls[c].project.name.length);
    return [byLen.slice(0, half).sort((a, c) => a - c), byLen.slice(half).sort((a, c) => a - c)];
  }

  function placeInitial() {
    // the open felt below the letters
    let bottom = 0;
    document.querySelectorAll('.glyph, .stop').forEach((el) => {
      const rc = el.getBoundingClientRect();
      bottom = Math.max(bottom, rc.bottom);
    });
    const foot = document.querySelector('.foot').getBoundingClientRect();
    const portrait = H > W;
    const measuredTagH = Math.max(0, ...balls.map((b) => b.th || 0));
    const tagH = portrait ? Math.max(34, measuredTagH) : Math.max(46, measuredTagH);
    const y0 = bottom + baseR * 1.35, y1 = Math.max(y0 + baseR, foot.top - baseR - tagH - 24);
    const n = balls.length;
    const [topRow, botRow] = splitRows();
    // landscape: each ball gets a slot as wide as its label, so no label covers a neighbour's
    const widths = balls.map((b) => Math.max(b.r * 2, b.li ? b.li.offsetWidth : 0));
    const gap = Math.min(40, (W - 48 - widths.reduce((a, w) => a + w, 0)) / Math.max(1, n - 1));
    let edge = (W - widths.reduce((a, w) => a + w, 0) - gap * (n - 1)) / 2;
    const slots = widths.map((w) => { const c = edge + w / 2; edge += w + gap; return c; });
    balls.forEach((b, i) => {
      let x, y;
      if (portrait) {
        // two tidy rows, each with room for its labels; short names share the fuller row
        const top = topRow.indexOf(i), bot = botRow.indexOf(i);
        const row = top < 0 ? 1 : 0, cnt = row ? botRow.length : topRow.length, col = row ? bot : top;
        const cw = (W - 12) / cnt;
        x = 6 + cw * (col + 0.5);
        const gap = Math.min(baseR * 2 + tagH + 16, y1 - y0);
        const slack = Math.max(0, y1 - y0 - gap) * 0.5;
        y = y0 + slack + (row ? gap : 0);
      } else {
        const fy = [0.25, 0.86, 0.5, 0.74, 0.22, 0.92, 0.2, 0.88, 0.5][i % 9];
        x = slots[i]; y = y0 + (y1 - y0) * fy;
      }
      [b.x, b.y] = world.findFree(clamp(x, b.r + 4, W - b.r - 4), clamp(y, b.r + 4, H - b.r - 4), b.r, b);
      b.px = b.x; b.py = b.y;
      b.state = 'wait'; b.delay = Infinity; // released by finish()
    });
  }

  function measureTags() {
    for (const b of balls) if (b.li) { b.tw = b.li.offsetWidth; b.th = b.li.offsetHeight; }
  }

  /* ---------- selection, tags ---------- */
  let selected = null, hovered = null, focused = null;
  function refreshTags() {
    for (const b of balls) {
      if (!b.li) continue;
      const open = b.state !== 'sunk' && b.state !== 'sinking' && (selected === b || hovered === b || focused === b);
      if (open !== b.open) { b.open = open; b.anchored = false; b.li.classList.toggle('is-open', open); }
    }
    measureTags();
    updateTags();
    wake();
  }
  function select(b) { if (selected !== b) { selected = b; refreshTags(); } }

  // Hover intent. A card opened by hovering stays open while the pointer is on the
  // ball, on the card, or crossing the gap between them, and for a beat afterwards.
  let closeTimer = 0, switchTimer = 0, switchTo = null;
  const HOVER_CLOSE_MS = 420, HOVER_SWITCH_MS = 140;
  function setHover(b) { clearTimeout(closeTimer); clearTimeout(switchTimer); closeTimer = switchTimer = 0; switchTo = null; if (hovered !== b) { hovered = b; refreshTags(); } }
  function nearCard(b, px, py) {
    const pad = 16;
    return b && b.open && px > b.lx - pad && px < b.lx + b.tw + pad && py > b.ly - pad && py < b.ly + b.th + pad;
  }
  function hoverMove(hb, px, py) {
    if (hb && hb === hovered) { clearTimeout(closeTimer); closeTimer = 0; clearTimeout(switchTimer); switchTimer = 0; switchTo = null; return; }
    if (!hovered) { if (hb) setHover(hb); return; }
    if (nearCard(hovered, px, py)) { clearTimeout(closeTimer); closeTimer = 0; clearTimeout(switchTimer); switchTimer = 0; switchTo = null; return; }
    if (hb) { // passing over another ball on the way somewhere: only switch if the pointer dwells
      if (switchTo !== hb) { clearTimeout(switchTimer); switchTo = hb; switchTimer = setTimeout(() => setHover(hb), HOVER_SWITCH_MS); }
      return;
    }
    clearTimeout(switchTimer); switchTimer = 0; switchTo = null;
    if (!closeTimer) closeTimer = setTimeout(() => setHover(null), HOVER_CLOSE_MS);
  }

  const project = (b) => {
    const zc = b.vis.group.position.z;
    const k = D / (D - zc);
    return [W / 2 + (b.x + (b.jx || 0) - W / 2) * k, H / 2 + (b.y - H / 2) * k, b.r * k];
  };

  function updateTags() {
    for (const b of balls) {
      if (!b.li) continue;
      const gone = b.state === 'sinking' || b.state === 'sunk';
      if (gone !== b.gone) { b.gone = gone; b.li.classList.toggle('is-gone', gone); }
      if (b.open && b.anchored) continue; // an open card stays where it opened
      if (b.open) b.anchored = true;
      const [sx, sy, sr] = project(b);
      let x = clamp(sx - b.tw / 2, 6, Math.max(6, W - b.tw - 6));
      let y = sy + sr + 9;
      if (y + b.th > H - 6) y = sy - sr - 9 - b.th;
      x = Math.round(x * 2) / 2; y = Math.round(y * 2) / 2;
      // (lx, ly) is the label's place on screen. Not to be confused with (tx, ty), the drag target.
      if (x !== b.lx || y !== b.ly) { b.lx = x; b.ly = y; b.li.style.transform = `translate3d(${x}px,${y}px,0)`; }
    }
  }

  /* ---------- what each ball does when poked ---------- */
  let ringT = 0, ringWait = reduce ? Infinity : 7;
  // A click never moves a ball. Each one just acknowledges it in its own way.
  function poke(b) {
    wake();
    if (b.kind === 'clay') { b.szv = 0; b.sz = 0.2; audio.hit('clay', 0.6); }
    else if (b.kind === 'phone') { if (ringT > 0) { ringT = 0; ringWait = 16; phone.jx = 0; } emitArc(b.x, b.y, b.r * 1.1); }
    else if (b.kind === 'ledger') stamp(b.x + b.r * 0.9, b.y + b.r * 0.9);
    else if (b.kind === 'mirror') b.spin = 5;
    else if (b.kind === 'platter') b.spin = 40;
    else emitArc(b.x, b.y, b.r * 1.1);
  }

  world.onHit = (b, s, nx, ny, px, py, other) => {
    wake();
    if (s < 45) return;
    const v = s / 1100;
    audio.hit(b.kind, v);
    if (other) audio.hit(other.kind, v * 0.8);
    const ang = Math.atan2(-ny, nx);
    for (const t of other ? [b, other] : [b]) {
      const amt = t.kind === 'clay' ? Math.min(0.34, s / 2400) : t.kind === 'yuzu' ? Math.min(0.13, s / 6000) : Math.min(0.035, s / 20000);
      if (amt > Math.abs(t.sq)) { t.sq = amt; t.sqv = 0; t.sqa = ang; }
      if (t.kind === 'ledger' && s > 260) stamp(px + (t === b ? nx : -nx) * t.r * 0.25, py + (t === b ? ny : -ny) * t.r * 0.25);
      if (t.kind === 'mirror') t.spin += (Math.random() - 0.5) * 1.5;
    }
  };
  world.onLand = (b, impact) => {
    wake();
    audio.hit(b.kind, impact / 2600);
    const a = b.kind === 'clay' ? 0.3 : b.kind === 'yuzu' ? 0.12 : 0.04;
    b.sz = Math.max(b.sz, a * Math.min(1, impact / 1800));
    if (!b.landed) { b.landed = true; b.li && b.li.classList.add('is-landed'); }
    if (b.kind === 'ledger' && impact > 900) stamp(b.x + b.r, b.y + b.r * 0.7);
  };

  /* ---------- sinking one in the full stop ---------- */
  const toast = document.getElementById('toast');
  const toastTxt = document.getElementById('toastTxt');
  const toastBar = document.getElementById('toastBar');
  const SINK_WAIT = 1.9;
  let sinkClock = 0, navigating = false;
  world.onSink = (b) => {
    wake();
    if (selected === b) selected = null;
    if (hovered === b) hovered = null;
    refreshTags();
    sinkClock = 0;
    toastTxt.innerHTML = 'Sunk. Off to <b></b>\u2026';
    toastTxt.querySelector('b').textContent = b.project.name;
    toast.hidden = false;
    audio.plop();
  };
  function cancelSink() {
    const b = world.sinking;
    if (!b) return;
    world.sinking = null;
    toast.hidden = true;
    lid.visible = false;
    navigating = false;
    b.state = 'free';
    b.x = world.hole.x; b.y = world.hole.y;
    b.z = 0; b.vz = 1500; b.immune = 1.5;
    const air = (2 * 1500) / 5200;
    let best = null;
    for (let i = 0; i < 16; i++) {
      const a = Math.PI * 0.5 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.39; // prefer "down the screen"
      const sp = 380;
      const lx = b.x + Math.cos(a) * sp * air, ly = b.y + Math.sin(a) * sp * air;
      if (world.isFree(lx, ly, b.r, b)) { best = [Math.cos(a) * sp, Math.sin(a) * sp]; break; }
    }
    if (!best) best = [0, 0];
    b.vx = best[0]; b.vy = best[1];
    b.vis.group.visible = true; b.blob.visible = true;
    wake();
  }
  document.getElementById('toastStay').addEventListener('click', cancelSink);
  window.addEventListener('pageshow', (e) => { if (e.persisted) { cancelSink(); wake(); } });
  function go(url) {
    if (window.__noNav) { window.__went = url; return; }
    window.location.assign(url);
  }

  /* ---------- input ---------- */
  let grab = null, lastGesture = -1e9;
  function pick(px, py) {
    let best = null, bd = Infinity;
    const slop = coarse ? 8 : 2;
    for (const b of balls) {
      if (b.state === 'wait' || b.state === 'sinking' || b.state === 'sunk') continue;
      const [sx, sy, sr] = project(b);
      const d = Math.hypot(px - sx, py - sy);
      if (d < sr + slop && d < bd) { bd = d; best = b; }
    }
    if (best) return best;
    if (marble && Math.hypot(px - marblePos.x, py - marblePos.y) < marblePos.r + 8) return 'marble';
    return null;
  }
  const toTable = (b, px, py) => {
    const k = D / (D - (b.r + b.lift + b.z));
    return [W / 2 + (px - W / 2) / k, H / 2 + (py - H / 2) / k];
  };

  window.addEventListener('pointerdown', (e) => {
    if (e.button || dead || playing()) return;
    wake();
    const onCard = e.target instanceof Element && e.target.closest('.proj.is-open, .toast');
    const hit = onCard ? null : pick(e.clientX, e.clientY);
    if (!hit) {
      if (!(e.target instanceof Element && e.target.closest('.proj, .toast'))) { // a click elsewhere closes any card
        clearTimeout(closeTimer); closeTimer = 0; hovered = null; selected = null; refreshTags();
      }
      return;
    }
    if (grab) return;
    e.preventDefault();
    lastGesture = performance.now();
    if (hit === 'marble') { grab = { marble: true, id: e.pointerId, sx: e.clientX, sy: e.clientY, t: lastGesture }; return; }
    const [tx, ty] = toTable(hit, e.clientX, e.clientY);
    grab = { b: hit, id: e.pointerId, sx: e.clientX, sy: e.clientY, t: lastGesture, moved: false, ox: hit.x - tx, oy: hit.y - ty };
    // Pressing only pins the ball where it is. It is not lifted, moved or thrown
    // until the pointer has actually travelled (see pointermove).
    hit.state = 'held'; hit.tx = hit.x; hit.ty = hit.y; hit.vx = 0; hit.vy = 0; hit.dragging = false;
    root.style.cursor = 'grabbing';
  }, { capture: true });
  // stop the browser starting a text selection / link drag underneath a ball
  window.addEventListener('mousedown', (e) => { if (grab) e.preventDefault(); }, { capture: true });
  window.addEventListener('dragstart', (e) => e.preventDefault());

  window.addEventListener('pointermove', (e) => {
    if (grab && e.pointerId === grab.id) {
      if (grab.marble) return;
      const b = grab.b;
      if (!grab.moved && Math.hypot(e.clientX - grab.sx, e.clientY - grab.sy) > (e.pointerType === 'mouse' ? 6 : 10)) {
        grab.moved = true; b.dragging = true; // now it is a drag: close its card and pick it up
        if (b.kind === 'clay') b.sz = Math.max(b.sz, 0.14);
        if (selected === b) selected = null;
        if (hovered === b) hovered = null;
        clearTimeout(closeTimer); closeTimer = 0;
        refreshTags();
      }
      if (grab.moved) {
        const [tx, ty] = toTable(b, e.clientX, e.clientY);
        b.tx = clamp(tx + grab.ox, b.r, W - b.r); b.ty = clamp(ty + grab.oy, b.r, H - b.r);
      }
      wake();
      return;
    }
    if (e.pointerType === 'mouse' && !grab && !playing()) {
      const card = e.target instanceof Element && e.target.closest('.proj.is-open');
      if (card) { // reading the card: it stays
        root.style.cursor = '';
        clearTimeout(closeTimer); closeTimer = 0; clearTimeout(switchTimer); switchTimer = 0; switchTo = null;
        return;
      }
      const hit = pick(e.clientX, e.clientY);
      const hb = hit && hit !== 'marble' ? hit : null;
      root.style.cursor = hit === 'marble' ? 'pointer' : hb ? 'grab' : '';
      hoverMove(hb, e.clientX, e.clientY);
      wake();
    }
  }, { passive: true });

  function release(e, cancelled) {
    if (!grab || e.pointerId !== grab.id) return;
    const g = grab;
    grab = null;
    lastGesture = performance.now();
    root.style.cursor = '';
    if (g.marble) {
      if (!cancelled && Math.hypot(e.clientX - g.sx, e.clientY - g.sy) < 10) go('desktop.html');
      return;
    }
    const b = g.b;
    b.dragging = false;
    if (b.state !== 'held') return;
    b.state = 'free';
    if (!g.moved) { // a click: the ball stays exactly where it is
      b.vx = 0; b.vy = 0;
      if (cancelled) return;
      if (selected === b && lastGesture - g.t < 600) { go(b.project.url); return; }
      if (e.pointerType === 'mouse') setHover(b);
      select(b);
      poke(b);
      return;
    }
    if (cancelled) return;
    if (world.hole && Math.hypot(b.x - world.hole.x, b.y - world.hole.y) < world.hole.r * 0.8) world.capture(b);
  }
  document.addEventListener('mouseleave', () => { if (hovered && !closeTimer) closeTimer = setTimeout(() => setHover(null), HOVER_CLOSE_MS); });
  window.addEventListener('pointerup', (e) => release(e, false));
  window.addEventListener('pointercancel', (e) => release(e, true));
  // a tap on a ball must not also click whatever chalk lies beneath it
  window.addEventListener('click', (e) => {
    if (e.detail !== 0 && performance.now() - lastGesture < 500) { e.preventDefault(); e.stopPropagation(); }
  }, { capture: true });
  window.addEventListener('contextmenu', (e) => { if (grab) e.preventDefault(); });

  // keyboard: Tab to a tag, Enter to go, arrows to give its ball a shove
  for (const b of balls) {
    if (!b.li) continue;
    b.li.addEventListener('focusin', () => { focused = b; selected = b; refreshTags(); });
    b.li.addEventListener('focusout', () => { if (focused === b) { focused = null; refreshTags(); } });
    b.li.addEventListener('keydown', (e) => {
      const dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!dir || b.state !== 'free') return;
      e.preventDefault();
      b.vx += dir[0] * 620; b.vy += dir[1] * 620;
      wake();
    });
  }
  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || playing()) return;
    if (world.sinking) { cancelSink(); return; }
    clearTimeout(closeTimer); closeTimer = 0;
    hovered = null; selected = null;
    if (focused && document.activeElement instanceof HTMLElement) document.activeElement.blur();
    focused = null;
    refreshTags();
  });

  // sound
  const soundBtn = document.getElementById('sound');
  soundBtn.hidden = false;
  soundBtn.addEventListener('click', () => {
    const on = audio.set(!audio.on);
    soundBtn.setAttribute('aria-pressed', String(on));
    soundBtn.textContent = on ? 'Sound: on' : 'Sound: off';
    if (on) audio.hit('mirror', 0.6);
  });

  // tilt (phones): lean the table
  const tiltBtn = document.getElementById('tilt');
  let tiltOn = false, tilt0 = null;
  function onTilt(e) {
    if (e.beta == null || e.gamma == null) return;
    const ang = (screen.orientation && screen.orientation.angle) || 0;
    let gx = e.gamma, gy = e.beta;
    if (ang === 90) { gx = e.beta; gy = -e.gamma; } else if (ang === 270 || ang === -90) { gx = -e.beta; gy = e.gamma; }
    if (!tilt0) tilt0 = [gx, gy];
    world.gx = clamp((gx - tilt0[0]) / 30, -1, 1) * 1700;
    world.gy = clamp((gy - tilt0[1]) / 30, -1, 1) * 1700;
    if (Math.abs(world.gx) + Math.abs(world.gy) > 200) wake();
  }
  if (coarse && 'DeviceOrientationEvent' in window) {
    tiltBtn.hidden = false;
    tiltBtn.addEventListener('click', async () => {
      if (!tiltOn) {
        try {
          if (typeof DeviceOrientationEvent.requestPermission === 'function') {
            if ((await DeviceOrientationEvent.requestPermission()) !== 'granted') return;
          }
        } catch (err) { return; }
        tilt0 = null; tiltOn = true;
        window.addEventListener('deviceorientation', onTilt);
      } else {
        tiltOn = false; world.gx = world.gy = 0;
        window.removeEventListener('deviceorientation', onTilt);
      }
      tiltBtn.setAttribute('aria-pressed', String(tiltOn));
      tiltBtn.textContent = tiltOn ? 'Tilt: on' : 'Tilt: off';
    });
  }

  /* ---------- frame ---------- */
  const STEP = 1 / 120;
  const playing = () => root.classList.contains('playing'); // the game in game/ is over the table
  let last = 0, acc = 0, raf = 0, awakeUntil = 0, clock = 0, running = false;
  function wake(sec = 22) { awakeUntil = Math.max(awakeUntil, performance.now() + sec * 1000); }

  const _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _n = new THREE.Vector3(), _r = new THREE.Vector3();
  const _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _s = new THREE.Vector3(), _c = new THREE.Color();
  const ZAX = new THREE.Vector3(0, 0, 1), YAX = new THREE.Vector3(0, 1, 0);

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    if (playing() || (now > awakeUntil && !world.sinking && !grab)) return; // everything is still: draw nothing
    clock += dt;

    // intro drops
    for (const b of balls) {
      if (b.state !== 'wait') continue;
      b.delay -= dt;
      if (b.delay <= 0) {
        b.state = 'free'; b.z = D * 0.42; b.vz = -500; b.air = true;
        b.vis.group.visible = true; b.blob.visible = true;
      }
    }

    acc += dt;
    let n = 0;
    while (acc >= STEP && n < 8) { world.step(STEP); acc -= STEP; n++; }
    if (n === 8) acc = 0;

    // the phone rings now and then
    if (phone && !reduce) {
      if (ringT > 0) {
        const before = ringT;
        ringT -= dt;
        const ph = 1.5 - ringT; // 0..1.5 : brr-brr
        const burst = (ph > 0 && ph < 0.42) || (ph > 0.62 && ph < 1.04);
        phone.jx = burst ? Math.sin(clock * 95) * 1.7 : 0;
        if ((before > 1.5 - 0.02 && ringT <= 1.5 - 0.02) || (before > 0.88 && ringT <= 0.88)) {
          emitArc(phone.x, phone.y, phone.r * 1.15); emitArc(phone.x, phone.y, phone.r * 1.15, 0.12);
        }
        if (ringT <= 0) { phone.jx = 0; ringWait = 13 + Math.random() * 6; }
        wake(2);
      } else if (phone.state === 'free' && !phone.air && phone.landed && Math.hypot(phone.vx, phone.vy) < 5 && document.hasFocus()) {
        ringWait -= dt;
        if (ringWait <= 0) { ringT = 1.5; audio.ring(); }
      }
    }

    // sinking
    const sb = world.sinking;
    if (sb) {
      sb.sinkT += dt;
      const p = Math.min(1, sb.sinkT / 0.5);
      const e = 1 - (1 - Math.min(1, p * 1.7)) ** 2;
      sb.x = sb.sx + (world.hole.x - sb.sx) * e; sb.y = sb.sy + (world.hole.y - sb.sy) * e;
      sb.z = -p * p * sb.r * 2.6;
      lid.visible = true; lid.material.opacity = clamp((p - 0.35) / 0.65, 0, 1);
      lid.position.z = 0.2;
      if (p >= 1 && sb.state === 'sinking') { sb.state = 'sunk'; sb.vis.group.visible = false; }
      sb.blob.visible = false;
      sinkClock += dt;
      toastBar.style.transform = `scaleX(${Math.min(1, sinkClock / SINK_WAIT)})`;
      if (sinkClock >= SINK_WAIT && !navigating) { navigating = true; go(sb.project.url); }
    }

    // meshes
    for (const b of balls) {
      if (b.state === 'wait' || b.state === 'sunk') continue;
      // never leave one stuck inside a letter
      if (b.state === 'free' && !b.air && world.insidePoly(b.x, b.y)) [b.x, b.y] = world.findFree(b.x, b.y, b.r, b);

      const dx = b.x - b.px, dy = b.y - b.py;
      b.px = b.x; b.py = b.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 1e-4 && b.z < b.r) {
        _v.set(dy, dx, 0).normalize();
        _q.setFromAxisAngle(_v, dist / b.r);
        b.q.premultiply(_q);
      }
      const speed = Math.hypot(b.vx, b.vy);
      b.rest = speed < 6 && b.state === 'free' && !b.air ? Math.min(1, b.rest + dt * 1.2) : Math.max(0, b.rest - dt * 6);

      if (b.kind === 'mirror') {
        const idle = reduce ? 0 : 0.22;
        b.spin += (idle - b.spin) * Math.min(1, dt * 0.9);
        b.q.premultiply(_q.setFromAxisAngle(ZAX, b.spin * dt));
      } else if (b.kind === 'platter' && Math.abs(b.spin) > 0.01) {
        b.spin *= Math.exp(-dt * 0.9);
        b.q.multiply(_q.setFromAxisAngle(YAX, b.spin * dt));
        wake(1);
      }
      if (b.kind === 'platter') b.vis.mat.emissiveIntensity = reduce ? 1.2 : (Math.sin(clock * 9) > 0.2 || Math.abs(b.spin) > 2 ? 2.2 : 0.25);
      b.q.normalize();
      b.vis.core.quaternion.copy(b.q);

      // squash and slump
      const clay = b.kind === 'clay';
      const kS = clay ? 150 : 900, cS = clay ? 24 : 26;
      const kZ = clay ? 90 : 700, cZ = clay ? 19 : 24;
      const szT = clay ? 0.075 * b.rest : 0;
      for (let left = dt; left > 1e-5; left -= 0.004) { // small steps keep the springs stable on slow frames
        const h = Math.min(0.004, left);
        b.sqv += (-kS * b.sq - cS * b.sqv) * h; b.sq += b.sqv * h;
        b.szv += (-kZ * (b.sz - szT) - cZ * b.szv) * h; b.sz += b.szv * h;
      }
      const sq = clamp(b.sq, -0.2, 0.4), sz = clamp(b.sz, -0.2, 0.5);
      _m.makeRotationZ(b.sqa);
      _m2.makeScale((1 - sq) * (1 + sz * 0.5), (1 + sq * 0.55) * (1 + sz * 0.5), (1 + sq * 0.3) * (1 - sz));
      _m.multiply(_m2).multiply(_m2.makeRotationZ(-b.sqa));
      b.vis.squash.matrixAutoUpdate = false;
      b.vis.squash.matrix.copy(_m);

      b.lift += ((b.state === 'held' && b.dragging ? b.r * 0.22 : 0) - b.lift) * Math.min(1, dt * 14);
      const zc = Math.max(-b.r * 4, b.z) + b.r * (1 - sz) + b.lift;
      const g = b.vis.group;
      g.position.set(b.x + (b.jx || 0) - W / 2, H / 2 - b.y, zc);
      g.scale.setScalar(b.r);

      // soft contact shadow
      const hgt = Math.max(0, b.z + b.lift);
      const bs = b.r * (2.5 + hgt * 0.012);
      b.blob.position.set(g.position.x + hgt * 0.5 + b.r * 0.1, g.position.y - hgt * 0.6 - b.r * 0.12, 0.3);
      b.blob.scale.set(bs, bs, 1);
      b.blob.material.opacity = b.state === 'sinking' ? 0 : 0.62 / (1 + hgt * 0.02);
    }

    // selection ring
    const ringOn = selected && selected.state !== 'sunk' && selected.state !== 'sinking';
    selRing.material.opacity += ((ringOn ? 0.95 : 0) - selRing.material.opacity) * Math.min(1, dt * 12);
    if (ringOn) {
      selRing.position.set(selected.x - W / 2, H / 2 - selected.y, 0.9);
      selRing.scale.setScalar(selected.r * 1.34);
      if (!reduce) selRing.rotation.z -= dt * 0.5;
    }
    selRing.visible = selRing.material.opacity > 0.01;

    for (const a of arcs) {
      if (!a.visible) continue;
      a.userData.t += dt / 0.8;
      const t = a.userData.t;
      if (t >= 1) { a.visible = false; continue; }
      const u = Math.max(0, t);
      a.scale.setScalar(a.userData.r0 * (1 + u * 1.5));
      a.material.opacity = t < 0 ? 0 : (1 - u) * 0.85;
    }
    for (const t of ticks) {
      if (!t.visible) continue;
      t.userData.t += dt;
      const life = t.userData.t;
      t.material.opacity = life < 0.08 ? life / 0.08 : clamp(1 - (life - 5) / 4, 0, 1) * 0.92;
      if (life > 9) t.visible = false; else wake(0.5);
    }

    // mirror-ball light
    let count = 0;
    if (mirror && mirror.state !== 'wait' && mirror.state !== 'sunk' && mirror.z < mirror.r * 3) {
      const R = mirror.r, cx = mirror.x - W / 2, cy = H / 2 - mirror.y, cz = Math.max(0, mirror.z) + R;
      const maxD = R * 8.5;
      const fade = mirror.state === 'sinking' ? clamp(1 + mirror.z / R, 0, 1) : 1;
      for (const L of SPOT_LIGHTS) {
        for (const f of FACETS) {
          _n.copy(f).applyQuaternion(mirror.q);
          const dn = L.d.dot(_n);
          if (dn > -0.12) continue;
          _r.copy(L.d).addScaledVector(_n, -2 * dn);
          if (_r.z > -0.1) continue;
          const t = (cz + _n.z * R) / -_r.z;
          const hx = _n.x * R + _r.x * t, hy = _n.y * R + _r.y * t;
          const d = Math.hypot(hx, hy);
          if (d > maxD || d < R * 1.05 || count >= MAXSPOTS) continue;
          const inten = Math.pow(1 - d / maxD, 1.4) * Math.min(1, -dn * 1.6) * 0.5 * fade;
          const size = R * (0.15 + (d / maxD) * 0.2);
          _s.set(size * Math.min(2.6, 1 / -_r.z), size, 1);
          _q.setFromAxisAngle(ZAX, Math.atan2(_r.y, _r.x));
          _v.set(cx + hx, cy + hy, 0.8);
          _m.compose(_v, _q, _s);
          spots.setMatrixAt(count, _m);
          spots.setColorAt(count, _c.copy(L.c).multiplyScalar(inten));
          count++;
        }
      }
    }
    spots.count = count;
    spots.instanceMatrix.needsUpdate = true;
    if (spots.instanceColor) spots.instanceColor.needsUpdate = true;

    updateTags();
    renderer.render(scene, camera);
  }

  function start() { if (!running && loaded && !dead) { running = true; last = performance.now(); raf = requestAnimationFrame(frame); } }
  function stop() { running = false; cancelAnimationFrame(raf); }
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else { wake(); start(); } });

  let rz = 0;
  window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => layout(false), 120); });
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); stop(); });
  canvas.addEventListener('webglcontextrestored', () => { wake(); start(); });

  /* ---------- loading: make the balls, one honest step at a time ---------- */
  const loader = document.getElementById('loader');
  const loaderTxt = document.getElementById('loaderTxt');
  const loaderBall = document.getElementById('loaderBall');
  const howto = document.getElementById('howto');
  function progress(done, total, racked) {
    const f = done / total;
    loader.style.setProperty('--p', f.toFixed(3));
    loaderBall.style.transform = `translateX(${(f * 100).toFixed(1)}%)`;
    loaderTxt.textContent = racked < balls.length ? `Racking the balls: ${racked} of ${balls.length}` : 'Chalking up\u2026';
  }
  function fail(err) {
    if (err) console.error(err);
    if (dead) return;
    dead = true; stop();
    for (const b of balls) if (b.li) { b.li.style.transform = ''; b.li.className = b.li.className.replace(/\bis-\w+/g, '').trim(); }
    balls.length = 0; marble = null;
    try { renderer.dispose(); } catch (e) { /* nothing to do */ }
    root.className = ''; // the static page is a complete page
  }
  async function load() {
    const total = balls.length + 3;
    let done = 0, racked = 0;
    loader.hidden = false;
    progress(0, total, 0);
    await pause(30);
    buildEnv();
    progress(++done, total, racked);
    for (const b of balls) {
      await pause();
      if (dead) return;
      const vis = buildBall(b.kind);
      vis.group.visible = false;
      scene.add(vis.group);
      b.vis = vis;
      b.q.copy(vis.core.quaternion);
      b.li && b.li.classList.add('is-racked');
      progress(++done, total, ++racked);
    }
    await pause();
    marble = buildBall('marble');
    scene.add(marble.group);
    progress(++done, total, racked);
    layout(false);
    await pause();
    // warm the shaders so the first drop does not stutter
    for (const b of balls) { b.vis.group.visible = true; b.blob.visible = true; }
    try {
      await Promise.race([renderer.compileAsync(scene, camera), pause(4000)]);
    } catch (e) { /* compile on first draw instead */ }
    renderer.render(scene, camera);
    for (const b of balls) { b.vis.group.visible = false; b.blob.visible = false; }
    renderer.clear();
    progress(++done, total, racked);
    await pause(reduce ? 0 : 260);
  }
  function finish() {
    if (dead) return;
    clearTimeout(bail);
    loaded = true;
    loader.hidden = true;
    howto.hidden = false;
    root.classList.remove('loading');
    balls.forEach((b, i) => {
      if (reduce) { b.state = 'free'; b.landed = true; b.vis.group.visible = true; b.blob.visible = true; b.li && b.li.classList.add('is-landed'); }
      else b.delay = 0.05 + [0, 3, 1, 5, 2, 6, 4][i % 7] * 0.12;
    });
    wake(30);
    renderer.render(scene, camera); // letters appear in the same frame their SVG stand-ins become shadows
    if (!document.hidden) start();
    mountPlay({ audio, projects: PROJECTS, reduce, ball: (id) => byId[id].vis.group });
  }
  // never leave anyone watching a loader: if it has not finished, show the plain page
  const bail = setTimeout(() => { if (!loaded) fail(new Error('loading took too long')); }, 20000);

  layout(true);
  load().then(finish, fail);
  // the web font can arrive after the first layout and move the lettering
  document.fonts?.addEventListener('loadingdone', () => { if (!dead) layout(false); });
  window.addEventListener('load', () => setTimeout(() => { if (!dead) layout(false); }, 60));

  window.__table = { world, balls, byId, layout, wake, cancelSink, select, refreshTags: () => { for (const b of balls) b.anchored = false; refreshTags(); }, get loaded() { return loaded; } };
}
