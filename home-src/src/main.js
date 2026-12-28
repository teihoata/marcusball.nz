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
// ball: clay | phone | ledger | yuzu | mirror | platter | pearl | sable | fuelstride | hanasu | popfold | skylore | hummlings | groundwork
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
  { id: 'skylore', ball: 'skylore', name: 'Skylore', url: 'https://skylore.marcusball.nz',
    blurb: 'Draw your own constellations on the night that matters.', material: 'The night-sky glass one, with a gold constellation',
    health: 'https://skylore.marcusball.nz/health', draft: true },
  { id: 'hummlings', ball: 'hummlings', name: 'Hummlings', url: 'https://hummlings.marcusball.nz',
    blurb: 'Hum a tune, hatch a creature.', material: 'The speckled egg one',
    draft: true },
  { id: 'groundwork', ball: 'groundwork', name: 'Groundwork', url: 'https://groundwork.marcusball.nz/tour',
    blurb: 'See it stop a scam, a leak and a nosy AI.', material: 'The brushed-steel one, with a lock inlay',
    health: 'https://groundwork.marcusball.nz/health', draft: true },
];

// The racks of balls on the table, in rail order. A project can sit in more than one rack and
// still has one ball. Add a project by adding its entry above, its ball in balls.js, and its id
// to the rack(s) here. `id` is also the address (#break, #make, #rack-play, #work, #life);
// #play is kept for the table game.
export const RACKS = [
  { id: 'break', name: 'Break', projects: ['squiggle', 'capybara', 'mosaic', 'popfold', 'transom', 'hanasu'] },
  { id: 'make', name: 'Make', projects: ['squiggle', 'mosaic', 'popfold', 'skylore'] },
  { id: 'rack-play', name: 'Play', projects: ['capybara', 'hanasu', 'hummlings'] },
  { id: 'work', name: 'Work', projects: ['transom', 'dropagent', 'groundwork'] },
  { id: 'life', name: 'Life', projects: ['fuelstride', 'synoget', 'madefortheday', 'sable'] },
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
  skylore: { scale: 0.98, m: 1.25, e: 0.58, ez: 0.36, roll: 110, drag: 0.35 },
  hummlings: { scale: 0.92, m: 0.95, e: 0.52, ez: 0.4, roll: 170, drag: 0.5 },
  groundwork: { scale: 1.0, m: 2.0, e: 0.5, ez: 0.3, roll: 100, drag: 0.32 },
};

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const pause = (ms = 20) => new Promise((r) => setTimeout(r, ms));
const root = document.documentElement;
const TAG_GAP = 7;       // the chalk label sits this far under its ball
const CUSHION_TOP = 6;   // px from the rail's top to the top of its wooden cushion
const SLIDE_SEC = 0.42;  // gentle move when only the browser bar changes the height

// DOM measurements are in page pixels even while the page is scrolled, so the fixed table's
// coordinates mean the same thing wherever the page happens to be. One helper for every read.
const measureRect = (el) => {
  const r = el.getBoundingClientRect();
  const sx = window.scrollX || 0, sy = window.scrollY || 0;
  return { left: r.left + sx, top: r.top + sy, right: r.right + sx, bottom: r.bottom + sy, width: r.width, height: r.height };
};
const pagePoint = (x, y) => [x + (window.scrollX || 0), y + (window.scrollY || 0)];

if (typeof document !== 'undefined') {
  try { boot(); } catch (err) { console.error(err); root.className = ''; }
  // The status note can change the footer height once; new dots can resize open cards.
  let statusNoteMeasured = false;
  showStatus('status.json', () => {
    const t = window.__table;
    if (!t) return;
    const note = document.querySelector('[data-status-note]');
    const shown = !!(note && !note.hidden);
    if (shown && !statusNoteMeasured) {
      statusNoteMeasured = true;
      if (t.loaded) t.layout(false); else t.refreshTags();
    } else {
      t.refreshTags();
    }
  });
}

function boot() {
  const canvas = document.getElementById('gl');
  const reduceQuery = matchMedia('(prefers-reduced-motion: reduce)');
  let reduce = reduceQuery.matches;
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
  let area = { top: 0, floor: 0 };

  /* ---------- racks, address and rail DOM ---------- */
  const rackHash = (h) => {
    let raw;
    try { raw = decodeURIComponent((h || '').replace(/^#/, '')).toLowerCase(); } catch (e) { return -1; }
    if (!raw || raw === 'play') return -1;
    const aliases = {
      'rack-break': 'break', 'rack-make': 'make', 'rack-play': 'rack-play',
      'rack-work': 'work', 'rack-life': 'life', 'play-rack': 'rack-play',
    };
    const id = aliases[raw] || raw;
    return RACKS.findIndex((r) => r.id === id);
  };
  let rackIndex = rackHash(location.hash);
  if (rackIndex < 0) rackIndex = 0;
  // Landing back on a list entry from another page (or reloading it) shows the table at the top.
  if (history.state && history.state.all) {
    try { history.replaceState({ ...(history.state || {}), table: true, rack: rackIndex, all: false }, '', location.href); } catch (e) { /* ignore */ }
    try { window.scrollTo(0, 0); } catch (e) { /* ignore */ }
  }
  // A plain visit keeps its clean address; the hash appears only when the rack is changed.
  function writeRackHash(index, mode) {
    const h = '#' + RACKS[index].id;
    if (location.hash === h) return;
    try {
      const st = { table: true, rack: index, all: allIsOpen() };
      if (mode === 'push') history.pushState(st, '', location.pathname + location.search + h);
      else history.replaceState(st, '', location.pathname + location.search + h);
    } catch (e) { /* sandboxed viewer may not allow changing the address */ }
  }

  const railEl = document.getElementById('rail');
  const railButtons = document.getElementById('railButtons');
  const rackLive = document.getElementById('rackLive');
  const rackBtns = [];
  RACKS.forEach((rack, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'rackbtn';
    b.dataset.rack = rack.id;
    b.setAttribute('aria-pressed', 'false');
    b.setAttribute('aria-label', rack.name + ' rack');
    b.innerHTML = '<span class="diamond" aria-hidden="true"></span><span class="rackname"></span>';
    b.querySelector('.rackname').textContent = rack.name;
    b.addEventListener('click', () => goRack(i));
    railButtons.appendChild(b);
    rackBtns.push(b);
  });

  const allBtn = document.getElementById('allBtn');
  const allList = document.getElementById('allList');
  const allClose = document.getElementById('allClose');
  if (allBtn) allBtn.hidden = false;
  const allIsOpen = () => !!(allList && allList.classList.contains('is-open'));
  let allScrollUserUntil = 0, allRackChanged = false, allRackHold = -1;
  let skipHashUntil = 0;
  function noteScrollGesture() { allScrollUserUntil = performance.now() + 1400; }
  function atListTop() {
    if (!allList) return false;
    const top = measureRect(allList).top;
    return (window.scrollY || 0) <= Math.max(0, top - 12) + 4;
  }

  // The list is a step in history of its own: Back closes it at the table top on the same rack,
  // and Close or a second tap pops that step rather than leaving a dead one behind.
  function setAllOpen(open, opts = {}) {
    if (!allList) return;
    const was = allIsOpen();
    if (open === was) return;
    if (open) {
      clearTimeout(closeTimer); closeTimer = 0; clearTimeout(switchTimer); switchTimer = 0; switchTo = null;
      hovered = null; selected = null; focused = null;
      if (loaded) refreshTags();
      allList.classList.add('is-open');
      if (allBtn) allBtn.setAttribute('aria-expanded', 'true');
      allRackChanged = false; allRackHold = -1;
      if (!opts.fromHistory) {
        try { history.pushState({ ...(history.state || {}), table: true, rack: rackIndex, all: true }, '', location.href); } catch (e) { /* sandboxed viewer */ }
      }
      if (!opts.fromHistory) {
        try { allList.scrollIntoView({ block: 'start' }); } catch (e) { /* older browsers */ }
      }
      if (allClose) allClose.focus({ preventScroll: true });
    } else {
      if (allRackChanged) allRackHold = rackIndex;
      allList.classList.remove('is-open');
      if (allBtn) allBtn.setAttribute('aria-expanded', 'false');
      if (opts.scrollTop) { try { window.scrollTo(0, 0); } catch (e) { /* ignore */ } }
      const allEntry = !!(history.state && history.state.all);
      if (!opts.fromHistory && allEntry) {
        try { history.back(); } catch (e) { /* ignore */ }
      }
      allRackChanged = false;
      if (allBtn && opts.focus !== false) allBtn.focus({ preventScroll: true });
    }
    refreshReachability();
  }
  function onListHistory() {
    const stateAll = !!(history.state && history.state.all);
    if (stateAll) {
      if (!allIsOpen()) setAllOpen(true, { fromHistory: true });
      return;
    }
    if (allIsOpen()) {
      if (allRackChanged) allRackHold = rackIndex;
      setAllOpen(false, { fromHistory: true, scrollTop: true, focus: false });
    }
    if (allRackHold >= 0) {
      const keep = allRackHold; allRackHold = -1; allRackChanged = false;
      const h = keep === 0 ? '' : '#' + RACKS[keep].id;
      try { history.replaceState({ ...(history.state || {}), table: true, rack: keep, all: false }, '', location.pathname + location.search + h); } catch (e) { /* ignore */ }
      skipHashUntil = performance.now() + 120;
    }
  }
  window.addEventListener('popstate', onListHistory);
  if (allBtn) allBtn.addEventListener('click', () => setAllOpen(!allIsOpen()));
  if (allClose) allClose.addEventListener('click', () => setAllOpen(false));
  window.addEventListener('wheel', (e) => {
    noteScrollGesture();
    if (allIsOpen() && e.deltaY < 0 && atListTop()) setAllOpen(false, { scrollTop: true });
  }, { passive: true });
  let touchDownY = null;
  window.addEventListener('touchstart', (e) => {
    const t = e.touches && e.touches[0];
    touchDownY = t ? t.clientY : null;
  }, { passive: true });
  window.addEventListener('touchmove', (e) => {
    noteScrollGesture();
    const t = e.touches && e.touches[0];
    if (touchDownY == null || !t) return;
    const dy = t.clientY - touchDownY;
    touchDownY = t.clientY;
    if (allIsOpen() && dy > 1 && atListTop()) setAllOpen(false, { scrollTop: true });
  }, { passive: true });
  window.addEventListener('touchend', () => { touchDownY = null; }, { passive: true });
  const onPageScroll = () => {
    refreshReachability();
    if (allIsOpen() && (window.scrollY || 0) <= 0 && performance.now() < allScrollUserUntil) setAllOpen(false, { scrollTop: true });
  };
  window.addEventListener('scroll', onPageScroll, { passive: true });
  document.addEventListener('scroll', onPageScroll, { passive: true, capture: true });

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
  let cueVis = null;
  const cue = { x: 0, vx: 0, target: 0, y: 0, screenR: 14, dragging: false, pointerId: null, moved: false, pending: -1, lastX: 0 };
  let markers = [];

  /* ---------- world ---------- */
  const world = new World();
  const audio = makeAudio();
  const blobTex = blobTexture();

  const initialIds = RACKS[rackIndex].projects;
  const balls = PROJECTS.map((p, i) => {
    const k = KINDS[p.ball] || KINDS.ledger;
    // a stand-in until load() (or idle time) has painted the real thing
    const vis = { group: new THREE.Group(), squash: new THREE.Group(), core: new THREE.Object3D(), mat: {} };
    const blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, color: 0x250300, transparent: true, depthWrite: false, opacity: 0.5 }));
    blob.renderOrder = -4;
    blob.visible = false;
    scene.add(blob);
    const li = document.querySelector(`.proj[data-id="${p.id}"]`);
    const isInitial = initialIds.includes(p.id);
    if (li) {
      li.hidden = !isInitial;
      li.inert = true;
      if (isInitial) li.classList.add('is-in');
    }
    return {
      i, id: p.id, kind: p.ball, project: p, k, vis, blob, li, tag: li && li.querySelector('.tag'), mark: li && li.querySelector('.mark'),
      built: false, active: isInitial, state: 'hidden', fade: 1, faded: false, mats: null, q0: null,
      slotX: 0, slotY: 0, rackR: k.scale * 30,
      x: 0, y: 0, vx: 0, vy: 0, z: 0, vz: 0, r: 30, m: k.m, e: k.e, ez: k.ez, roll: k.roll, drag: k.drag,
      immune: 0, air: false, delay: 0, landed: false, gone: false, exitDir: -1, enterT: 0,
      q: vis.core.quaternion.clone(), px: 0, py: 0,
      sq: 0, sqv: 0, sqa: 0, sz: 0, szv: 0, lift: 0, spin: 0, rest: 0,
      tw: 0, th: 0, open: false, tx: 0, ty: 0, lx: -1, ly: -1, anchored: false, dragging: false,
      wantInert: true, offscreen: false, slideX: 0, slideY: 0, slideT: 0,
    };
  });
  const byId = Object.fromEntries(balls.map((b) => [b.id, b]));
  const mirror = balls.find((b) => b.kind === 'mirror');
  const phone = balls.find((b) => b.kind === 'phone');
  const rackBalls = (index = rackIndex) => RACKS[index].projects.map((id) => byId[id]);
  const rackIds = (index = rackIndex) => RACKS[index].projects;
  const inRack = (id, index = rackIndex) => rackIds(index).includes(id);
  const PHYS = new Set(['free', 'held', 'leaving', 'incoming', 'sinking']);
  function syncWorld() {
    world.balls = balls.filter((b) => PHYS.has(b.state));
  }

  /* ---------- ball building, lazily after the first rack ---------- */
  function buildOne(b) {
    if (b.built) return;
    const vis = buildBall(b.kind);
    vis.group.visible = false;
    scene.add(vis.group);
    b.vis = vis;
    b.built = true;
    b.q0 = vis.core.quaternion.clone();
    b.q.copy(b.q0);
    b.faded = false; b.mats = null; b.fade = 1;
    if (b.li) b.li.classList.add('is-racked');
  }
  function ensureBuilt(ids) {
    for (const id of ids) { const b = byId[id]; if (b && !b.built) buildOne(b); }
  }
  function ensureAllBalls() {
    for (const b of balls) if (!b.built) buildOne(b);
  }
  let idleBuildStarted = false;
  function scheduleIdleBuilds() {
    if (idleBuildStarted) return;
    idleBuildStarted = true;
    const order = [];
    for (const rack of RACKS) for (const id of rack.projects) {
      const b = byId[id];
      if (b && !b.built && !order.includes(b)) order.push(b);
    }
    for (const b of balls) if (!b.built && !order.includes(b)) order.push(b);
    const idle = window.requestIdleCallback || ((fn) => setTimeout(() => fn({ timeRemaining: () => 20 }), 20));
    let i = 0;
    const step = () => {
      if (dead) return;
      while (i < order.length && order[i].built) i++;
      if (i >= order.length) return;
      buildOne(order[i++]);
      idle(step, { timeout: 40 });
    };
    idle(step, { timeout: 40 });
  }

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
  function measurePlayArea() {
    let bottom = 0;
    document.querySelectorAll('.glyph, .stop').forEach((el) => {
      const rc = measureRect(el);
      bottom = Math.max(bottom, rc.bottom);
    });
    const railRect = measureRect(railEl);
    const floorY = railRect.top + CUSHION_TOP;
    area = { top: bottom + Math.max(10, baseR * 0.32), floor: floorY };
    return { glyphBottom: bottom, floorY, railRect };
  }

  // Work out the slots and the shared ball radius for a rack. Measures the real DOM tags
  // (with their --cols and --tag-scale) so labels never overlap at rest.
  function computeRackLayout(index) {
    const def = RACKS[index];
    const list = def.projects.map((id) => byId[id]);
    const n = list.length;
    const TAG_BOTTOM_GAP = 20; // clear felt between a resting tag and the cushion (and the cue ball)
    const avail = Math.max(90, area.floor - TAG_BOTTOM_GAP - area.top);
    const sidePad = W < 500 ? 8 : W >= 1100 ? Math.max(16, W * 0.035) : 16;
    const scale = n >= 6 ? 1.06 : n >= 4 ? 1.16 : 1.26;
    root.style.setProperty('--tag-scale', String(scale));
    for (const b of list) {
      if (!b.li) continue;
      b.li.hidden = false;
      b.li.classList.remove('is-open', 'is-going');
      b.open = false;
    }
    const pref = baseR * (n <= 3 ? 1.55 : n === 4 ? 1.42 : 1.18);
    const maxR = W >= 700 ? 66 : 46;
    let candidates;
    if (W >= 700) candidates = [[n]];
    else if (n >= 6) candidates = [[3, 3], [4, 2], [6], [2, 2, 2]];
    else if (n === 5) candidates = [[3, 2], [5]];
    else if (n === 4) candidates = [[4], [2, 2]];
    else candidates = [[n]];
    const Dv = D || 1.12 * Math.max(W, H);
    const measure = (cols) => {
      for (const b of list) if (b.li) b.li.style.setProperty('--cols', String(cols));
      for (const b of list) {
        if (!b.li) { b.tw = 0; b.th = 0; continue; }
        b.tw = b.li.offsetWidth; b.th = b.li.offsetHeight;
      }
    };
    const fit = (rows) => {
      const maxCols = Math.max(...rows);
      const slotW = (W - sidePad * 2) / maxCols;
      const rowTagH = [];
      let idx = 0;
      for (const cnt of rows) {
        let mh = 0;
        for (let j = 0; j < cnt; j++) mh = Math.max(mh, list[idx + j] ? list[idx + j].th : 0);
        rowTagH.push(mh);
        idx += cnt;
      }
      const rMax = Math.min(pref, maxR, (slotW - 10) / 2);
      const gapFor = (Rproj) => clamp(Rproj * 0.32, 7, 20);
      const totalFor = (r) => {
        const k = Dv / (Dv - r), Rp = r * k;
        let total = 0;
        for (let i = 0; i < rows.length; i++) total += 2 * Rp + TAG_GAP + rowTagH[i];
        return total + gapFor(Rp) * (rows.length - 1);
      };
      let r;
      if (totalFor(rMax) <= avail) r = rMax;
      else {
        let lo = 6, hi = rMax;
        for (let it = 0; it < 24; it++) {
          const mid = (lo + hi) / 2;
          if (totalFor(mid) <= avail) lo = mid; else hi = mid;
        }
        r = Math.max(6, lo);
      }
      const k = Dv / (Dv - r), Rp = r * k, gap = gapFor(Rp);
      let total = 0;
      for (let i = 0; i < rows.length; i++) total += 2 * Rp + TAG_GAP + rowTagH[i];
      total += gap * (rows.length - 1);
      return { rows, r, k, Rp, rowTagH, gap, total, slotW, maxCols };
    };
    let best = null;
    for (const rows of candidates) {
      measure(Math.max(...rows));
      const lay = fit(rows);
      if (!best || lay.r > best.r + 0.15) best = lay;
    }
    // Final measure at the chosen column count, then fit once more.
    measure(best.maxCols);
    best = fit(best.rows);

    const slots = {};
    const topProj = area.top + Math.max(0, (avail - best.total) / 2);
    let idx = 0, cursor = topProj;
    best.rows.forEach((cnt, ri) => {
      const centerProj = cursor + best.Rp;
      const yTable = H / 2 + (centerProj - H / 2) / best.k;
      const rowW = cnt * best.slotW;
      const x0 = (W - rowW) / 2;
      for (let c = 0; c < cnt; c++) {
        const b = list[idx++];
        const sxScreen = x0 + best.slotW * (c + 0.5);
        const xTable = W / 2 + (sxScreen - W / 2) / best.k;
        slots[b.id] = { x: xTable, y: yTable };
        b.slotX = xTable; b.slotY = yTable; b.rackR = best.r; b.r = best.r;
      }
      cursor += 2 * best.Rp + TAG_GAP + best.rowTagH[ri] + best.gap;
    });
    const markSize = (best.Rp * 2).toFixed(1) + 'px';
    for (const b of list) {
      if (b.mark) { b.mark.style.width = markSize; b.mark.style.height = markSize; }
    }
    return { slots, r: best.r };
  }

  function playAreaChanged() {
    const m = measurePlayArea();
    world.W = W; world.H = m.floorY;
    ground.scale.set(W * 1.5, H * 1.5, 1);
    return m;
  }

  function layout(first) {
    const oW = W || 1, oH = H || 1;
    W = window.innerWidth; H = window.innerHeight;
    baseR = clamp(0.04 * Math.min(W, H) + 13, 27, 44); // the lettering keeps its old size
    letterH = baseR * 1.02;
    const holeR = baseR * 1.42;
    root.style.setProperty('--hole', (holeR * 2).toFixed(1) + 'px');

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(W, H, false);
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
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

    // letters
    for (const m of letters.children) m.geometry.dispose();
    letters.clear();
    const polys = [];
    const bev = Math.max(2, letterH * 0.1);
    document.querySelectorAll('.glyph').forEach((el) => {
      const g = GLYPHS[el.dataset.g];
      const rc = measureRect(el);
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
    playAreaChanged();

    const st = measureRect(document.querySelector('.stop'));
    world.hole = { x: st.left + st.width / 2, y: st.top + st.height / 2, r: st.width / 2 };
    lid.position.set(world.hole.x - W / 2, H / 2 - world.hole.y, 0.2);
    lid.scale.setScalar(world.hole.r * 1.01);

    const inRoll = !!(trans && !trans.reduced);
    const inFade = balls.some((b) => b.state === 'fadeIn' || b.state === 'fadeOut');
    const quietPage = loaded && !first && !reduce && !inRoll && !inFade && !allIsOpen() &&
      Math.abs(window.scrollY || 0) < 1 && Math.abs(window.scrollX || 0) < 1;
    const heightOnly = quietPage && oW === W && oH !== H;
    const keepSliding = quietPage && oW === W && oH === H && balls.some((b) => b.state === 'sliding');
    if (first || !loaded) {
      computeRackLayout(rackIndex);
      placeInitial();
    } else if (inRoll) {
      computeRackLayout(rackIndex);
      for (const b of rackBalls(rackIndex)) {
        if (b.state === 'sliding') b.state = 'free';
        if (b.state === 'incoming') { /* the spring retargets to the new slot */ }
        if (b.state === 'standby') { b.x = b.slotX; b.y = b.slotY; }
      }
    } else if (inFade) {
      computeRackLayout(rackIndex);
      for (const b of balls) {
        if (b.state === 'sliding') b.state = 'free';
        if (b.state === 'fadeIn') { b.x = b.slotX; b.y = b.slotY; b.px = b.x; b.py = b.y; }
      }
    } else {
      computeRackLayout(rackIndex);
      const list = rackBalls(rackIndex);
      const busyBall = list.some((b) => b.dragging || b.state === 'held' || b.state === 'sinking' || b.state === 'sunk');
      if (!busyBall) {
        // Width or rotation changes seat the rack straight on its new slots; a pure browser-bar
        // height change glides the resting balls there instead of snapping them.
        for (const b of list) {
          const canGlide = (heightOnly || keepSliding) && !trans && !grab && !world.sinking &&
            (b.state === 'sliding' || (b.state === 'free' && b.landed && !b.air && b.z <= 0.001 && Math.abs(b.vz) <= 1 && !b.open));
          if (canGlide) {
            b.slideX = b.x; b.slideY = b.y; b.slideT = 0;
            b.state = 'sliding';
            b.vx = 0; b.vy = 0; b.z = 0; b.vz = 0; b.air = false; b.landed = true;
            b.px = b.x; b.py = b.y;
            continue;
          }
          if (b.state === 'sliding') b.state = 'free';
          b.x = b.slotX; b.y = b.slotY; b.px = b.x; b.py = b.y;
          b.vx = 0; b.vy = 0;
          if (b.state === 'wait') continue;
          if (b.z > 0.001) { b.landed = false; } else { b.z = 0; b.vz = 0; b.air = false; }
        }
        syncWorld();
      } else {
        syncWorld();
        for (const b of list) {
          if (b.state === 'sliding') b.state = 'free';
          if (b.state === 'sunk' || b.state === 'sinking') { b.x = world.hole.x; b.y = world.hole.y; continue; }
          if (b.state === 'wait') { b.x = b.slotX; b.y = b.slotY; b.px = b.x; b.py = b.y; continue; }
          if (!b.built || !PHYS.has(b.state)) continue;
          b.x *= W / oW; b.y *= H / oH;
          b.x = clamp(b.x, b.r + 2, W - b.r - 2);
          b.y = clamp(b.y, b.r + 2, Math.max(b.r + 2, world.H - b.r - 2));
          [b.x, b.y] = world.findFree(b.x, b.y, b.r, b);
          b.px = b.x; b.py = b.y;
        }
      }
    }
    for (const b of balls) b.anchored = false;
    refreshMarkers();
    clampCue();
    if (!cue.dragging) {
      cue.target = markers[rackIndex] ? markers[rackIndex].x : 0;
      cue.x = cue.target; cue.vx = 0; cue.lastX = cue.x;
    }
    cue.y = markers[0] ? markers[0].y : 0;
    positionCueBall();
    updateTags();
    refreshReachability();
    wake();
  }

  function placeInitial() {
    for (const b of balls) {
      const inRackNow = inRack(b.id);
      b.active = inRackNow;
      if (!inRackNow) { hideBall(b); continue; }
      b.state = 'wait'; b.delay = Infinity;
      b.x = b.slotX; b.y = b.slotY; b.px = b.x; b.py = b.y;
      b.vx = 0; b.vy = 0; b.z = 0; b.vz = 0; b.air = false; b.landed = false;
      b.sq = b.sqv = b.sz = b.szv = b.rest = 0; b.lift = 0;
      if (b.built) { b.vis.group.visible = false; b.blob.visible = false; }
    }
  }

  function measureTags() {
    for (const b of balls) if (b.li && !b.li.hidden && b.active) { b.tw = b.li.offsetWidth; b.th = b.li.offsetHeight; }
  }

  /* ---------- selection, tags ---------- */
  let selected = null, hovered = null, focused = null;
  function refreshTags() {
    for (const b of balls) {
      if (!b.li) continue;
      const live = b.active && !b.li.hidden && (b.state === 'free' || b.state === 'held');
      const open = live && (selected === b || hovered === b || focused === b);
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

  // A ball's tag is only reachable while the ball is on screen; hidden racks and balls scrolled
  // out of view drop out of the tab order too.
  function setBallInert(b, inert) {
    b.wantInert = inert;
    if (b.li) b.li.inert = !!(inert || b.offscreen);
  }
  function refreshReachability() {
    if (!W || !H) return;
    const sx = window.scrollX || 0, sy = window.scrollY || 0;
    for (const b of balls) {
      if (!b.li) continue;
      let off = false;
      if (b.active && b.built) {
        const [px, py, pr] = project(b);
        const top = py - sy - pr, bottom = py - sy + pr;
        const left = px - sx - pr, right = px - sx + pr;
        off = bottom < -2 || top > H + 2 || right < -2 || left > W + 2;
      }
      if (off !== b.offscreen) {
        b.offscreen = off;
        b.li.inert = !!(b.wantInert || b.offscreen);
      }
    }
    if (railEl) {
      const r = railEl.getBoundingClientRect();
      const off = r.bottom < -2 || r.top > H + 2;
      if (railEl.inert !== off) railEl.inert = off;
    }
  }

  function updateTags() {
    const floorLimit = Math.max(40, area.floor - 6);
    const live = [];
    for (const b of balls) {
      if (!b.li) continue;
      const shown = b.active && !b.li.hidden;
      const gone = b.state === 'sinking' || b.state === 'sunk';
      if (gone !== !!b.gone) { b.gone = gone; b.li.classList.toggle('is-gone', gone); }
      if (!shown) continue;
      if (!(b.state === 'free' || b.state === 'held' || b.state === 'wait' || b.state === 'sinking' || b.state === 'sunk' || b.state === 'fadeIn' || b.state === 'sliding')) continue;
      if (b.open && b.anchored) {
        live.push({ b, x: b.lx, y: b.ly, w: b.tw, h: b.th, movable: false });
        continue;
      }
      if (b.open) b.anchored = true;
      const [sx, sy, sr] = project(b);
      let x = clamp(sx - b.tw / 2, 4, Math.max(4, W - b.tw - 4));
      let y = sy + sr + TAG_GAP;
      if (y + b.th > floorLimit) {
        // While a ball is still falling in, keep its label under it instead of flipping over the hole;
        // once a ball is at rest near the cushion, a label may sit above it to stay on the felt.
        y = !b.landed ? floorLimit - b.th : sy - sr - TAG_GAP - b.th;
      }
      y = clamp(y, 4, Math.max(4, floorLimit - b.th));
      b.nl_x = x; b.nl_y = y;
      live.push({ b, x, y, w: b.tw, h: b.th, movable: true });
    }
    // resolve overlaps with a light relaxation, keeping open anchored cards fixed
    const pad = 6;
    const clampRect = (r) => {
      r.x = clamp(r.x, 4, Math.max(4, W - r.w - 4));
      r.y = clamp(r.y, 4, Math.max(4, floorLimit - r.h));
    };
    for (let pass = 0; pass < 8; pass++) {
      let moved = false;
      for (let i = 0; i < live.length; i++) {
        for (let j = i + 1; j < live.length; j++) {
          const A = live[i], B = live[j];
          const ox = Math.min(A.x + A.w, B.x + B.w) - Math.max(A.x, B.x);
          const oy = Math.min(A.y + A.h, B.y + B.h) - Math.max(A.y, B.y);
          if (ox <= -pad || oy <= -pad) continue;
          if (!A.movable && !B.movable) continue;
          const needX = ox + pad, needY = oy + pad;
          let dx = 0, dy = 0;
          if (needX < needY) dx = needX; else dy = needY;
          if (A.movable && B.movable) { dx /= 2; dy /= 2; A.x -= dx; A.y -= dy; B.x += dx; B.y += dy; }
          else if (A.movable) { A.x -= dx; A.y -= dy; }
          else { B.x += dx; B.y += dy; }
          clampRect(A); clampRect(B);
          moved = true;
        }
      }
      if (!moved) break;
    }
    for (const r of live) {
      if (!r.movable) continue;
      const b = r.b;
      const x = Math.round(r.x * 2) / 2, y = Math.round(r.y * 2) / 2;
      if (x !== b.lx || y !== b.ly) { b.lx = x; b.ly = y; b.li.style.transform = `translate3d(${x}px,${y}px,0)`; }
    }
  }

  /* ---------- visible ball helpers and fades ---------- */
  function applyFade(b, a) {
    b.fade = a;
    if (!b.vis || !b.vis.group) return;
    if (a >= 0.999) {
      if (b.faded) {
        for (const m of b.mats || []) {
          m.transparent = m.userData.__t; m.opacity = m.userData.__o; m.depthWrite = m.userData.__d; m.needsUpdate = true;
        }
        b.faded = false; b.mats = null;
      }
      if (b.built) b.vis.group.visible = true;
      return;
    }
    if (!b.built) return;
    if (a <= 0.001) { b.vis.group.visible = false; return; }
    if (!b.faded) {
      const mats = [];
      b.vis.group.traverse((o) => {
        if (!o.isMesh) return;
        const arr = Array.isArray(o.material) ? o.material : [o.material];
        for (const m of arr) {
          if (!mats.includes(m)) {
            if (m.userData.__t === undefined) { m.userData.__t = m.transparent; m.userData.__o = m.opacity; m.userData.__d = m.depthWrite; }
            mats.push(m);
          }
        }
      });
      for (const m of mats) { m.transparent = true; m.depthWrite = false; m.needsUpdate = true; }
      b.mats = mats; b.faded = true;
    }
    for (const m of b.mats) m.opacity = (m.userData.__o ?? 1) * a;
    b.vis.group.visible = true;
  }
  function hideBall(b) {
    b.state = 'hidden';
    b.active = false;
    b.vx = b.vy = 0; b.z = 0; b.vz = 0; b.air = false; b.dragging = false; b.open = false; b.anchored = false;
    b.landed = false; b.gone = false;
    b.px = b.x; b.py = b.y;
    if (b.built) {
      applyFade(b, 1);
      b.vis.group.visible = false;
      b.blob.visible = false;
    }
    if (b.li) { b.li.classList.remove('is-open', 'is-in', 'is-gone'); setBallInert(b, true); }
  }
  function showAtSlot(b) {
    b.x = b.slotX; b.y = b.slotY; b.px = b.x; b.py = b.y;
    b.vx = 0; b.vy = 0; b.z = 0; b.vz = 0; b.air = false; b.dragging = false; b.open = false; b.anchored = false;
    b.rest = 0; b.sq = b.sqv = b.sz = b.szv = 0; b.lift = 0; b.enterT = 0;
    b.fade = 1; applyFade(b, 1);
    if (b.built) { b.vis.group.visible = true; b.blob.visible = true; }
    b.state = 'free'; b.landed = true;
    if (b.li) { b.li.classList.add('is-in'); b.li.classList.remove('is-gone'); setBallInert(b, false); }
  }

  /* ---------- rail markers and the 3D cue ball ---------- */
  function refreshMarkers() {
    if (!railEl) { markers = []; return; }
    markers = rackBtns.map((btn) => {
      const d = measureRect(btn.querySelector('.diamond'));
      return { x: d.left + d.width / 2, y: d.top + d.height / 2 };
    });
  }
  function nearestMarker(x) {
    let best = 0, bd = Infinity;
    for (let i = 0; i < markers.length; i++) {
      const d = Math.abs(x - markers[i].x);
      if (d < bd) { bd = d; best = i; }
    }
    return best;
  }
  function clampCue() {
    if (!markers.length) return;
    const lo = Math.min(...markers.map((m) => m.x)) - 10;
    const hi = Math.max(...markers.map((m) => m.x)) + 10;
    cue.x = clamp(cue.x, lo, hi);
  }
  function positionCueBall() {
    if (!cueVis || !W || !D) return;
    const R = cue.screenR;
    const s = (R * D) / (D + R);
    const k = D / (D - s);
    cueVis.group.position.set((cue.x - W / 2) / k, (H / 2 - cue.y) / k, s);
    cueVis.group.scale.setScalar(s);
    const dx = cue.x - cue.lastX;
    cue.lastX = cue.x;
    if (Math.abs(dx) > 0.001) {
      const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), dx / Math.max(4, R));
      cueVis.core.quaternion.premultiply(q);
    }
  }
  function stepCue(dt) {
    if (cue.dragging) return;
    if (reduce) { cue.x = cue.target; cue.vx = 0; cue.lastX = cue.x; return; }
    const k = 200, c = 21;
    const ax = (cue.target - cue.x) * k - cue.vx * c;
    cue.vx += ax * dt;
    cue.x += cue.vx * dt;
    if (Math.abs(cue.target - cue.x) < 0.25 && Math.abs(cue.vx) < 2.5) { cue.x = cue.target; cue.vx = 0; }
  }
  function updateRailUI() {
    rackBtns.forEach((b, i) => {
      const on = i === rackIndex;
      b.setAttribute('aria-pressed', String(on));
      if (on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
      b.classList.toggle('is-pending', i === cue.pending);
    });
  }
  function announceRack() {
    if (!rackLive) return;
    const names = rackIds().map((id) => byId[id].project.name).join(', ');
    rackLive.textContent = `Rack: ${RACKS[rackIndex].name}. ${names}.`;
  }

  railEl.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    const step = e.key === 'ArrowLeft' ? -1 : 1;
    const target = clamp(rackIndex + step, 0, RACKS.length - 1);
    if (target === rackIndex) return;
    const wasBtn = document.activeElement && document.activeElement.classList.contains('rackbtn');
    goRack(target);
    if (wasBtn && rackBtns[target]) rackBtns[target].focus({ preventScroll: true });
  });

  /* ---------- what each ball does when poked ---------- */
  let ringT = 0, phoneTimer = 0;
  // A click never moves a ball. Each one just acknowledges it in its own way.
  function poke(b) {
    wake();
    if (b.kind === 'clay') { b.szv = 0; b.sz = 0.2; audio.hit('clay', 0.6); }
    else if (b.kind === 'phone') { if (ringT > 0) { ringT = 0; phone.jx = 0; } emitArc(b.x, b.y, b.r * 1.1); }
    else if (b.kind === 'ledger') stamp(b.x + b.r * 0.9, b.y + b.r * 0.9);
    else if (b.kind === 'mirror') b.spin = 5;
    else if (b.kind === 'platter') b.spin = 40;
    else if (b.kind === 'hummlings') { b.szv = 0; b.sz = 0.13; audio.hit('hummlings', 0.6); }
    else if (b.kind === 'groundwork') { audio.hit('groundwork', 0.6); emitArc(b.x, b.y, b.r * 1.1); }
    else if (b.kind === 'skylore') { b.spin = 7; audio.hit('skylore', 0.5); emitArc(b.x, b.y, b.r * 1.1); }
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
      const amt = t.kind === 'clay' ? Math.min(0.34, s / 2400) : t.kind === 'yuzu' ? Math.min(0.13, s / 6000) : t.kind === 'hummlings' ? Math.min(0.16, s / 5000) : Math.min(0.035, s / 20000);
      if (amt > Math.abs(t.sq)) { t.sq = amt; t.sqv = 0; t.sqa = ang; }
      if (t.kind === 'ledger' && s > 260) stamp(px + (t === b ? nx : -nx) * t.r * 0.25, py + (t === b ? ny : -ny) * t.r * 0.25);
      if (t.kind === 'mirror') t.spin += (Math.random() - 0.5) * 1.5;
    }
  };
  world.onLand = (b, impact) => {
    wake();
    audio.hit(b.kind, impact / 2600);
    const a = b.kind === 'clay' ? 0.3 : b.kind === 'yuzu' ? 0.12 : b.kind === 'hummlings' ? 0.11 : 0.04;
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
    if (b.built) { b.vis.group.visible = true; b.blob.visible = true; }
    syncWorld();
    wake();
  }
  document.getElementById('toastStay').addEventListener('click', cancelSink);
  window.addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    // Coming back from another page (a project opened from the list): show the table at the top.
    if (allIsOpen()) setAllOpen(false, { fromHistory: true, scrollTop: true, focus: false });
    if (history.state && history.state.all) {
      try { history.replaceState({ ...(history.state || {}), table: true, rack: rackIndex, all: false }, '', location.href); } catch (err) { /* ignore */ }
    }
    try { window.scrollTo(0, 0); } catch (err) { /* ignore */ }
    cancelSink();
    if (loaded && !dead) layout(false);
    wake();
  });
  function go(url) {
    if (window.__noNav) { window.__went = url; return; }
    window.location.assign(url);
  }

  /* ---------- rack changes ---------- */
  let trans = null; // normal roll transition: { target, dir, phase: 'out' | 'in', timer }
  let swipe = null;

  function clearInteraction() {
    if (grab) {
      if (grab.b) { grab.b.dragging = false; if (grab.b.state === 'held') grab.b.state = 'free'; }
      grab = null;
    }
    swipe = null;
    cue.dragging = false; cue.pointerId = null; cue.pending = -1; cue.vx = 0;
    root.style.cursor = '';
    if (world.sinking) cancelSink();
    clearTimeout(closeTimer); closeTimer = 0; clearTimeout(switchTimer); switchTimer = 0; switchTo = null;
    if (selected) selected = null;
    if (hovered) hovered = null;
    if (focused) focused = null;
    if (document.activeElement instanceof HTMLElement && document.activeElement.closest && document.activeElement.closest('.proj')) document.activeElement.blur();
    for (const b of balls) {
      if (b.open) { b.open = false; b.anchored = false; b.li && b.li.classList.remove('is-open'); }
    }
  }

  function goRack(index, opts = {}) {
    if (index < 0 || index >= RACKS.length) { snapCueToRack(); return; }
    if (!loaded || dead) return;
    if (index === rackIndex) { snapCueToRack(); return; }
    const prev = rackIndex;
    const dir = index > prev ? 1 : -1;
    clearInteraction();
    const nextIds = rackIds(index);
    ensureBuilt(nextIds);
    rackIndex = index;
    if (!opts.fromHistory) {
      if (allIsOpen()) { allRackChanged = true; writeRackHash(index, 'replace'); }
      else writeRackHash(index, 'push');
    }

    // Work out the new rack before touching the old one.
    const lay = computeRackLayout(index);
    for (const b of balls) {
      const keep = nextIds.includes(b.id);
      if (b.li) {
        if (keep) {
          b.li.hidden = false;
          b.li.classList.remove('is-in', 'is-open', 'is-gone');
          setBallInert(b, true);
        } else {
          b.li.hidden = true;
          b.li.classList.remove('is-in', 'is-open', 'is-gone');
          setBallInert(b, true);
        }
      }
      if (keep) {
        b.active = true;
        b.r = lay.r; b.rackR = lay.r;
        b.vx = 0; b.vy = 0; b.z = 0; b.vz = 0; b.air = false; b.dragging = false;
        b.landed = false; b.open = false; b.anchored = false;
        b.rest = 0; b.sq = b.sqv = b.sz = b.szv = 0; b.lift = 0; b.enterT = 0;
        b.fade = 1;
        if (reduce) {
          b.x = b.slotX; b.y = b.slotY; b.px = b.x; b.py = b.y;
          b.state = 'fadeIn'; b.fade = 0;
          if (b.built) { b.blob.visible = true; applyFade(b, 0); b.q.copy(b.q0 || b.q); b.vis.core.quaternion.copy(b.q); }
          if (b.li) { b.li.classList.add('is-in'); setBallInert(b, false); }
        } else {
          b.state = 'standby';
          b.x = b.slotX; b.y = b.slotY; b.px = b.x; b.py = b.y;
          if (b.built) { applyFade(b, 1); b.vis.group.visible = false; b.blob.visible = false; }
        }
      } else {
        b.active = false;
        const wasVisible = b.built && b.vis && b.vis.group.visible && !['hidden', 'standby', 'wait'].includes(b.state);
        if (reduce) {
          if (wasVisible) {
            b.state = 'fadeOut'; b.vx = 0; b.vy = 0; b.z = 0; b.vz = 0; b.air = false; b.dragging = false;
            b.fade = b.fade == null ? 1 : b.fade;
            applyFade(b, b.fade); b.blob.visible = true;
          } else hideBall(b);
        } else if (wasVisible) {
          b.state = 'leaving';
          b.exitDir = -dir; b.leavingDir = -dir;
          b.vx = -dir * (1800 + Math.random() * 260);
          b.vy = (Math.random() - 0.5) * 180;
          b.z = 0; b.vz = 0; b.air = false; b.dragging = false;
          applyFade(b, 1); b.vis.group.visible = true; b.blob.visible = true;
        } else {
          hideBall(b);
        }
      }
    }
    updateRailUI();
    announceRack();
    refreshMarkers();
    cue.target = markers[rackIndex] ? markers[rackIndex].x : cue.target;
    cue.y = markers[0] ? markers[0].y : cue.y;
    clampCue();
    if (reduce) cue.x = cue.target;
    if (reduce) {
      trans = null;
      updateTags();
      refreshReachability();
      wake();
      positionCueBall();
      return;
    }
    const anyLeaving = balls.some((b) => b.state === 'leaving');
    trans = { target: index, dir, phase: 'out', timer: 0 };
    if (!anyLeaving) spawnIncoming();
    syncWorld();
    updateTags();
    wake();
  }

  function snapCueToRack() {
    cue.target = markers[rackIndex] ? markers[rackIndex].x : cue.target;
    if (reduce) cue.x = cue.target;
    updateRailUI();
    wake();
  }

  function spawnIncoming() {
    if (!trans) return;
    const ids = rackIds(trans.target);
    ensureBuilt(ids);
    const list = ids.map((id) => byId[id]);
    const minSlotX = Math.min(...list.map((b) => b.slotX));
    const maxR = Math.max(...list.map((b) => b.r));
    const shift = W - minSlotX + maxR + 60;
    const yAxis = new THREE.Vector3(0, 1, 0);
    for (const b of list) {
      b.active = true; b.state = 'incoming'; b.enterT = 0;
      b.x = b.slotX + trans.dir * shift; b.y = b.slotY;
      b.px = b.x; b.py = b.y;
      // Rolling in turns the ball by the distance it travels; choose the starting
      // orientation so its painted face rolls round to the front at its slot.
      if (b.built && b.q0) {
        const qTotal = new THREE.Quaternion().setFromAxisAngle(yAxis, (b.slotX - b.x) / b.r);
        b.q.copy(qTotal.invert()).multiply(b.q0);
        b.vis.core.quaternion.copy(b.q);
      }
      b.vx = -trans.dir * 280; b.vy = 0;
      b.z = 0; b.vz = 0; b.air = false; b.dragging = false; b.landed = false;
      b.fade = 1; applyFade(b, 1);
      b.vis.group.visible = true; b.blob.visible = true;
    }
    trans.phase = 'in'; trans.timer = 0;
    syncWorld();
    wake();
  }

  function updateTransition(dt) {
    if (!trans) return;
    trans.timer += dt;
    if (trans.phase === 'out') {
      let any = false;
      for (const b of balls) {
        if (b.state !== 'leaving') continue;
        if (b.x < -b.r - 60 || b.x > W + b.r + 60) hideBall(b);
        else any = true;
      }
      if (!any || trans.timer > 0.9) {
        for (const b of balls) if (b.state === 'leaving') hideBall(b);
        spawnIncoming();
      }
      return;
    }
    for (const b of rackBalls(trans.target)) {
      if (b.state !== 'incoming') continue;
      b.enterT += dt;
      const near = Math.hypot(b.x - b.slotX, b.y - b.slotY);
      const sp = Math.hypot(b.vx, b.vy);
      if ((b.enterT > 0.45 && near < 4 && sp < 45) || b.enterT > 0.95) {
        b.x = b.slotX; b.y = b.slotY; b.px = b.x; b.py = b.y;
        b.vx = 0; b.vy = 0; b.z = 0; b.vz = 0; b.air = false;
        b.state = 'free'; b.landed = true; b.enterT = 0;
        b.rest = 0; b.sq = b.sqv = b.sz = b.szv = 0; b.lift = 0;
        if (b.li) { b.li.classList.add('is-in'); setBallInert(b, false); }
      }
    }
    if (!balls.some((b) => b.active && b.state === 'incoming')) {
      trans = null;
      syncWorld();
      updateTags();
      refreshReachability();
      wake(0.4);
    }
  }

  function updateFades(dt) {
    let any = false;
    for (const b of balls) {
      if (b.state === 'fadeOut') {
        any = true;
        const a = Math.max(0, b.fade - dt / 0.2);
        applyFade(b, a);
        if (a <= 0) hideBall(b);
      } else if (b.state === 'fadeIn') {
        any = true;
        const a = Math.min(1, b.fade + dt / 0.2);
        applyFade(b, a);
        if (a >= 1) {
          b.x = b.slotX; b.y = b.slotY; b.px = b.x; b.py = b.y;
          b.state = 'free'; b.landed = true; b.fade = 1;
          if (b.li) { b.li.classList.add('is-in'); setBallInert(b, false); }
        }
      }
    }
    if (any) syncWorld();
    if (!any) refreshReachability();
    return any;
  }

  /* ---------- input ---------- */
  let grab = null, lastGesture = -1e9;
  function pick(px, py) {
    let best = null, bd = Infinity;
    const slop = coarse ? 8 : 2;
    for (const b of balls) {
      if (!b.active || !b.built) continue;
      if (b.state !== 'free') continue;
      const [sx, sy, sr] = project(b);
      const d = Math.hypot(px - sx, py - sy);
      if (d < sr + slop && d < bd) { bd = d; best = b; }
    }
    if (best) return best;
    if (marble && Math.hypot(px - marblePos.x, py - marblePos.y) < marblePos.r + 8) return 'marble';
    if (cueVis && Math.hypot(px - cue.x, py - cue.y) < Math.max(cue.screenR + 8, 22)) return 'cue';
    return null;
  }
  const toTable = (b, px, py) => {
    const k = D / (D - (b.r + b.lift + b.z));
    return [W / 2 + (px - W / 2) / k, H / 2 + (py - H / 2) / k];
  };

  window.addEventListener('pointerdown', (e) => {
    if (e.button || dead || playing()) return;
    refreshReachability();
    const el = e.target instanceof Element ? e.target : null;
    if (el && el.closest('.all, .foot, .toast')) return;
    wake();
    const onCard = el && el.closest('.proj.is-open');
    const [px, py] = pagePoint(e.clientX, e.clientY);
    let hit = null;
    if (!onCard) {
      // The cue ball sits over the rail's diamond; a name is still a name.
      if (!(el && el.closest('.rackname'))) hit = pick(px, py);
    }
    if (hit === 'cue') {
      if (grab) return;
      e.preventDefault();
      lastGesture = performance.now();
      grab = { cue: true, id: e.pointerId, sx: e.clientX, sy: e.clientY, t: lastGesture, moved: false };
      cue.dragging = true; cue.pointerId = e.pointerId; cue.moved = false; cue.vx = 0;
      refreshMarkers();
      cue.y = markers[0] ? markers[0].y : cue.y;
      clampCue();
      updateRailUI();
      return;
    }
    if (!hit) {
      if (el && el.closest('.proj, .toast, .rail, button, a')) {
        // a click on a label or control is theirs, and a fresh press there is not the ghost of a throw
        lastGesture = -1e9;
        if (!(el.closest('.proj'))) {
          clearTimeout(closeTimer); closeTimer = 0; hovered = null; selected = null; refreshTags();
        }
        return;
      }
      clearTimeout(closeTimer); closeTimer = 0; hovered = null; selected = null; refreshTags();
      if (!swipe) swipe = { id: e.pointerId, sx: e.clientX, sy: e.clientY, t: performance.now(), moved: false };
      return;
    }
    if (grab) return;
    e.preventDefault();
    lastGesture = performance.now();
    if (hit === 'marble') { grab = { marble: true, id: e.pointerId, sx: e.clientX, sy: e.clientY, t: lastGesture }; return; }
    const [tx, ty] = toTable(hit, px, py);
    grab = { b: hit, id: e.pointerId, sx: e.clientX, sy: e.clientY, t: lastGesture, moved: false, ox: hit.x - tx, oy: hit.y - ty };
    // Pressing only pins the ball where it is. It is not lifted, moved or thrown
    // until the pointer has actually travelled (see pointermove).
    hit.state = 'held'; hit.tx = hit.x; hit.ty = hit.y; hit.vx = 0; hit.vy = 0; hit.dragging = false;
    root.style.cursor = 'grabbing';
    syncWorld();
  }, { capture: true });
  // stop the browser starting a text selection / link drag underneath a ball
  window.addEventListener('mousedown', (e) => { if (grab) e.preventDefault(); }, { capture: true });
  window.addEventListener('dragstart', (e) => e.preventDefault());

  window.addEventListener('pointermove', (e) => {
    if (grab && e.pointerId === grab.id) {
      if (grab.marble) return;
      if (grab.cue) {
        const rect = measureRect(railEl);
        const [px] = pagePoint(e.clientX, e.clientY);
        const nx = clamp(px, rect.left + 16, rect.right - 16);
        if (Math.abs(nx - grab.sx) > 1 || Math.abs(e.clientY - grab.sy) > 1) grab.moved = true;
        cue.x = nx; cue.vx = 0; cue.moved = grab.moved;
        cue.y = markers[0] ? markers[0].y : cue.y;
        clampCue();
        positionCueBall();
        const near = nearestMarker(cue.x);
        if (near !== cue.pending) { cue.pending = near; updateRailUI(); }
        wake();
        return;
      }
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
        const [px, py] = pagePoint(e.clientX, e.clientY);
        const [tx, ty] = toTable(b, px, py);
        b.tx = clamp(tx + grab.ox, b.r, W - b.r); b.ty = clamp(ty + grab.oy, b.r, Math.max(b.r, world.H - b.r));
      }
      wake();
      return;
    }
    if (swipe && swipe.id === e.pointerId) {
      if (Math.hypot(e.clientX - swipe.sx, e.clientY - swipe.sy) > 8) swipe.moved = true;
      return;
    }
    if (e.pointerType === 'mouse' && !grab && !playing()) {
      const el = e.target instanceof Element ? e.target : null;
      if (el && el.closest('.all, .foot')) { root.style.cursor = ''; return; }
      const card = el && el.closest('.proj.is-open');
      if (card) { // reading the card: it stays
        root.style.cursor = '';
        clearTimeout(closeTimer); closeTimer = 0; clearTimeout(switchTimer); switchTimer = 0; switchTo = null;
        return;
      }
      const [px, py] = pagePoint(e.clientX, e.clientY);
      const hit = pick(px, py);
      const hb = hit && hit !== 'marble' && hit !== 'cue' ? hit : null;
      root.style.cursor = hit === 'cue' ? 'grab' : hit === 'marble' ? 'pointer' : hb ? 'grab' : '';
      hoverMove(hb, px, py);
      wake();
    }
  }, { passive: true });

  // Vertical panning is left to the page; only a grabbed ball/cue or a clear sideways swipe is ours.
  window.addEventListener('touchmove', (e) => {
    if (grab) { e.preventDefault(); return; }
    if (swipe && swipe.moved) {
      const t = e.touches && e.touches[0];
      if (!t) return;
      const dx = t.clientX - swipe.sx, dy = t.clientY - swipe.sy;
      if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.25) e.preventDefault();
    }
  }, { passive: false });

  function release(e, cancelled) {
    if (swipe && e.pointerId === swipe.id && !grab) {
      const sw = swipe;
      swipe = null;
      lastGesture = performance.now();
      if (cancelled) return;
      const dx = e.clientX - sw.sx, dy = e.clientY - sw.sy;
      if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.3) {
        const target = clamp(rackIndex + (dx < 0 ? 1 : -1), 0, RACKS.length - 1);
        if (target !== rackIndex) goRack(target);
      }
      return;
    }
    if (!grab || e.pointerId !== grab.id) return;
    const g = grab;
    grab = null;
    lastGesture = performance.now();
    root.style.cursor = '';
    if (g.cue) {
      cue.dragging = false; cue.pointerId = null;
      const near = nearestMarker(cue.x);
      cue.pending = -1;
      updateRailUI();
      if (!cancelled) {
        if (near !== rackIndex) goRack(near);
        else snapCueToRack();
      } else snapCueToRack();
      return;
    }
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
    wake();
  }
  document.addEventListener('mouseleave', () => { if (hovered && !closeTimer) closeTimer = setTimeout(() => setHover(null), HOVER_CLOSE_MS); });
  window.addEventListener('pointerup', (e) => release(e, false));
  window.addEventListener('pointercancel', (e) => release(e, true));
  // a tap on a ball must not also click whatever chalk lies beneath it (touch clicks have detail 0)
  window.addEventListener('click', (e) => {
    const touchClick = e.pointerType === 'touch' || e.pointerType === 'pen';
    if (performance.now() - lastGesture < 500 && (e.detail !== 0 || touchClick)) { e.preventDefault(); e.stopPropagation(); }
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
    if (allList && allList.classList.contains('is-open')) { setAllOpen(false); return; }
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
  function wake(sec = 0.5) { awakeUntil = Math.max(awakeUntil, performance.now() + sec * 1000); }

  function busy() {
    if (trans || grab || world.sinking) return true;
    for (const b of balls) {
      if (b.state === 'wait' || b.state === 'leaving' || b.state === 'incoming' || b.state === 'fadeIn' || b.state === 'fadeOut' || b.state === 'held' || b.state === 'sinking' || b.state === 'sliding') return true;
      if (b.state === 'free' && b.built) {
        if (b.air || b.z > 0.001 || Math.abs(b.vz) > 1 || Math.hypot(b.vx, b.vy) > 0.4) return true;
        if (Math.abs(b.sq) > 0.002 || Math.abs(b.sqv) > 0.6 || Math.abs(b.sz) > 0.002 || Math.abs(b.szv) > 0.6) return true;
        if (b.kind === 'mirror' && !reduce && Math.abs(b.spin - 0.22) > 0.3) return true;
        if (b.kind === 'platter' && Math.abs(b.spin) > 0.3) return true;
      }
      if (b.state === 'sinking') return true;
    }
    if (ringT > 0) return true;
    if (cue.dragging || Math.abs(cue.vx) > 1 || Math.abs(cue.target - cue.x) > 0.3) return true;
    for (const a of arcs) if (a.visible) return true;
    for (const t of ticks) if (t.visible) return true;
    return false;
  }

  const _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _n = new THREE.Vector3(), _r = new THREE.Vector3();
  const _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _s = new THREE.Vector3(), _c = new THREE.Color();
  const ZAX = new THREE.Vector3(0, 0, 1), YAX = new THREE.Vector3(0, 1, 0);

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    if (playing() || (!busy() && now > awakeUntil)) return; // everything is still: draw nothing
    clock += dt;

    // intro drops
    for (const b of balls) {
      if (b.state !== 'wait' || !b.active || !b.built) continue;
      b.delay -= dt;
      if (b.delay <= 0) {
        b.state = 'free'; b.z = D * 0.42; b.vz = -500; b.air = true;
        b.vis.group.visible = true; b.blob.visible = true;
        syncWorld();
      }
    }

    acc += dt;
    let n = 0;
    syncWorld();
    while (acc >= STEP && n < 8) { world.step(STEP); acc -= STEP; n++; }
    if (n === 8) acc = 0;

    // reduced motion fades and the rolling rack change
    updateFades(dt);
    updateTransition(dt);

    // a small height-only change glides resting balls to their new slots
    let slid = false;
    for (const b of balls) {
      if (b.state !== 'sliding') continue;
      b.slideT += dt;
      const u = Math.min(1, b.slideT / SLIDE_SEC);
      const e = u * u * (3 - 2 * u);
      b.x = b.slideX + (b.slotX - b.slideX) * e;
      b.y = b.slideY + (b.slotY - b.slideY) * e;
      if (u >= 1) {
        b.x = b.slotX; b.y = b.slotY;
        b.state = 'free'; b.landed = true; b.z = 0; b.vz = 0; b.air = false;
        syncWorld();
        slid = true;
      }
    }
    if (slid) refreshReachability();

    // the phone rings now and then (a timer schedules each ring, see startPhoneRings)
    if (phone && ringT > 0) {
      const before = ringT;
      ringT -= dt;
      const ph = 1.5 - ringT; // 0..1.5 : brr-brr
      const burst = (ph > 0 && ph < 0.42) || (ph > 0.62 && ph < 1.04);
      phone.jx = burst ? Math.sin(clock * 95) * 1.7 : 0;
      if (phone.active) {
        if ((before > 1.5 - 0.02 && ringT <= 1.5 - 0.02) || (before > 0.88 && ringT <= 0.88)) {
          emitArc(phone.x, phone.y, phone.r * 1.15); emitArc(phone.x, phone.y, phone.r * 1.15, 0.12);
        }
      }
      if (ringT <= 0) { phone.jx = 0; ringT = 0; }
    }

    // cue ball along the rail
    stepCue(dt);
    positionCueBall();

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
      if (!b.built) continue;
      if (!['free', 'held', 'leaving', 'incoming', 'sinking', 'fadeIn', 'fadeOut', 'sliding'].includes(b.state)) continue;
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
        wake(0.5);
      }
      if (b.kind === 'platter' && b.vis.mat) b.vis.mat.emissiveIntensity = reduce ? 1.2 : (Math.sin(clock * 9) > 0.2 || Math.abs(b.spin) > 2 ? 2.2 : 0.25);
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
      const fade = b.fade == null ? 1 : b.fade;
      b.blob.material.opacity = b.state === 'sinking' ? 0 : (0.62 / (1 + hgt * 0.02)) * fade;
      if (fade > 0.001) b.blob.visible = b.state !== 'sinking';
    }

    // selection ring
    const ringOn = selected && selected.active && (selected.state === 'free' || selected.state === 'held');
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
    const mirrorOn = mirror && mirror.active && (mirror.state === 'free' || mirror.state === 'held' || mirror.state === 'sinking');
    if (mirrorOn && mirror.z < mirror.r * 3) {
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

  /* ---------- loading: make the first rack's balls, one honest step at a time ---------- */
  const loader = document.getElementById('loader');
  const loaderTxt = document.getElementById('loaderTxt');
  const loaderBall = document.getElementById('loaderBall');
  const howto = document.getElementById('howto');
  function progress(done, total, racked, count) {
    const f = done / total;
    loader.style.setProperty('--p', f.toFixed(3));
    loaderBall.style.transform = `translateX(${(f * 100).toFixed(1)}%)`;
    loaderTxt.textContent = racked < count ? `Racking the balls: ${racked} of ${count}` : 'Chalking up\u2026';
  }
  function fail(err) {
    if (err) console.error(err);
    if (dead) return;
    dead = true; stop();
    for (const b of balls) if (b.li) { b.li.style.transform = ''; b.li.className = b.li.className.replace(/\bis-\w+/g, '').trim(); b.li.hidden = false; b.li.inert = false; }
    balls.length = 0; marble = null;
    try { renderer.dispose(); } catch (e) { /* nothing to do */ }
    root.className = ''; // the static page is a complete page
  }
  async function load() {
    const first = rackBalls(rackIndex);
    const total = first.length + 4;
    let done = 0, racked = 0;
    loader.hidden = false;
    progress(0, total, 0, first.length);
    await pause(30);
    buildEnv();
    progress(++done, total, racked, first.length);
    for (const b of first) {
      await pause();
      if (dead) return;
      buildOne(b);
      progress(++done, total, ++racked, first.length);
    }
    await pause();
    marble = buildBall('marble');
    scene.add(marble.group);
    progress(++done, total, racked, first.length);
    cueVis = buildBall('cue');
    cueVis.group.visible = false;
    scene.add(cueVis.group);
    progress(++done, total, racked, first.length);
    layout(false);
    await pause();
    // warm the shaders so the first drop does not stutter
    for (const b of first) { b.vis.group.visible = true; b.blob.visible = true; }
    if (cueVis) cueVis.group.visible = true;
    try {
      await Promise.race([renderer.compileAsync(scene, camera), pause(4000)]);
    } catch (e) { /* compile on first draw instead */ }
    renderer.render(scene, camera);
    for (const b of first) { b.vis.group.visible = false; b.blob.visible = false; }
    if (cueVis) cueVis.group.visible = false;
    renderer.clear();
    progress(++done, total, racked, first.length);
    await pause(reduce ? 0 : 260);
  }
  function schedulePhoneRing(delay) {
    clearTimeout(phoneTimer);
    if (reduce || dead) return;
    phoneTimer = setTimeout(() => {
      if (dead || reduce) return;
      if (phone && phone.built && phone.active && phone.state === 'free' && !phone.air && !document.hidden && !playing()) {
        ringT = 1.5; audio.ring(); wake();
      }
      schedulePhoneRing(13000 + Math.random() * 8000);
    }, delay);
  }
  function finish() {
    if (dead) return;
    clearTimeout(bail);
    loaded = true;
    loader.hidden = true;
    howto.hidden = false;
    root.classList.remove('loading');
    // Showing the how-to changes the footer height, which moves the rail; measure it before the rack lands.
    layout(false);
    const first = rackBalls(rackIndex);
    first.forEach((b, i) => {
      if (reduce) {
        b.state = 'free'; b.landed = true;
        b.q.copy(b.q0 || b.q); b.vis.core.quaternion.copy(b.q);
        b.vis.group.visible = true; b.blob.visible = true;
        if (b.li) { b.li.classList.add('is-landed', 'is-in'); setBallInert(b, false); }
      } else {
        b.state = 'wait'; b.delay = 0.05 + [0, 3, 1, 5, 2, 6, 4][i % 7] * 0.12;
        if (b.li) { b.li.classList.add('is-in'); setBallInert(b, false); }
      }
    });
    syncWorld();
    updateRailUI();
    refreshMarkers();
    cue.target = markers[rackIndex] ? markers[rackIndex].x : 0;
    cue.x = cue.target; cue.vx = 0; cue.lastX = cue.x;
    cue.y = markers[0] ? markers[0].y : 0;
    cue.screenR = clamp(baseR * 0.34, 11, 15);
    if (cueVis) cueVis.group.visible = true;
    positionCueBall();
    wake(0.2);
    renderer.render(scene, camera); // letters appear in the same frame their SVG stand-ins become shadows
    if (!document.hidden) start();
    schedulePhoneRing(14000 + Math.random() * 5000);
    scheduleIdleBuilds();
    mountPlay({
      audio, projects: PROJECTS, reduce,
      ball: (id) => byId[id].vis.group,
      ensureAllBalls,
    });
    refreshReachability();
    requestAnimationFrame(() => { if (!dead) layout(false); });
  }
  // never leave anyone watching a loader: if it has not finished, show the plain page
  const bail = setTimeout(() => { if (!loaded) fail(new Error('loading took too long')); }, 20000);

  layout(true);
  load().then(finish, fail);
  // the web font can arrive after the first layout and move the lettering
  document.fonts?.addEventListener('loadingdone', () => { if (!dead) layout(false); });
  window.addEventListener('load', () => setTimeout(() => { if (!dead) layout(false); }, 60));

  function onHashNav() {
    if (performance.now() < skipHashUntil) return;
    if (playing() || location.hash === '#play') return; // '#play' belongs to the game (game/entry.js opens it)
    const i = rackHash(location.hash);
    if (i >= 0) {
      if (i !== rackIndex) goRack(i, { fromHistory: true });
      return;
    }
    // A clean address, an unknown rack name or an address that cannot be decoded falls back to Break.
    if (rackIndex !== 0) goRack(0, { fromHistory: true });
  }
  window.addEventListener('popstate', onHashNav);
  window.addEventListener('hashchange', onHashNav);
  if (reduceQuery.addEventListener) reduceQuery.addEventListener('change', (e) => { reduce = e.matches; });
  else if (reduceQuery.addListener) reduceQuery.addListener((e) => { reduce = e.matches; });

  window.__table = {
    world, balls, byId, layout, wake, cancelSink, select, refreshTags: () => { for (const b of balls) b.anchored = false; refreshTags(); },
    racks: RACKS, projects: PROJECTS, goRack, markers: () => markers, cue,
    get loaded() { return loaded; },
    get rack() { return rackIndex; },
    get rackId() { return RACKS[rackIndex].id; },
    get transitioning() { return !!trans; },
    get slots() { return RACKS[rackIndex].projects.map((id) => byId[id]).map((b) => ({ id: b.id, x: b.slotX, y: b.slotY, r: b.r })); },
    get allBuilt() { return balls.every((b) => b.built); },
    get busy() { return busy(); },
  };
}
