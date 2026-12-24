// The table game's screen: its own canvas over the home page, drawing the same balls and letters in a
// fixed table that is only scaled (and turned on its side on wide screens) to fit.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  TABLE, BALL_R, BOUNCE, HOLE_R, BALLS, SHOTS, makeLayout, dayKey, niceDay, insidePoly, pathGap,
  readRecord, recordGame, currentStreak, shareText, trickLine, LETTER_H, scoreShot, TRICK_NAMES,
} from './rules.js';
import { makeGame, STEP } from './sim.js';
import './game.css';

const KEY = 'marcusball-table-v1';
const SVG = 'http://www.w3.org/2000/svg';
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const el = (tag, attrs = {}, ...kids) => {
  const node = tag === 'svg' || attrs.svg ? document.createElementNS(SVG, tag) : document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'svg') continue;
    if (k === 'text') node.textContent = v;
    else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
    else node.setAttribute(k, v);
  }
  node.append(...kids);
  return node;
};
const button = (text, onclick, extra = '') => el('button', { type: 'button', class: `ctl ${extra}`.trim(), text, onclick });

export function createGame({ audio, projects, reduce, ball }) {
  const byId = Object.fromEntries(projects.map((p) => [p.id, p]));
  const ids = projects.map((p) => p.id);

  /* ---------- what is kept on this device ---------- */
  let storage = true;
  const load = () => { try { return readRecord(localStorage.getItem(KEY)); } catch { storage = false; return readRecord(null); } };
  let memory = null; // used when the browser will not keep anything
  const record = () => (storage ? load() : memory || readRecord(null));
  const keep = (rec) => { memory = rec; try { localStorage.setItem(KEY, JSON.stringify(rec)); } catch { storage = false; } };
  memory = load();

  /* ---------- the screen ---------- */
  const title = el('h2', { class: 'game__title', id: 'gameTitle' });
  const stats = el('p', { class: 'game__stats' });
  const modeBtn = button('Practice', () => start(session.day ? 'practice' : 'daily'));
  const soundBtn = button('', () => { document.getElementById('sound').click(); paintSound(); });
  const exitBtn = button('Back to the site', () => close());
  const holeDom = el('div', { class: 'game__hole', 'aria-hidden': 'true' });
  const canvas = el('canvas', { class: 'game__gl', 'aria-hidden': 'true' });
  const marks = el('svg', { class: 'game__marks', 'aria-hidden': 'true' });
  const board = el('div', {
    class: 'game__board', tabindex: '0', role: 'application',
    'aria-label': 'The table. Number keys 1 to 5 choose a ball, left and right arrows aim, up and down set the power, Enter shoots.',
  }, holeDom, canvas, marks);
  const felt = el('div', { class: 'game__felt' }, board);
  const say = el('p', { class: 'game__say' });
  const spoken = el('p', { class: 'sr', role: 'status' });
  const end = el('div', { class: 'game__end' });
  end.hidden = true;
  const root = el('div', { class: 'game', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'gameTitle' },
    el('div', { class: 'game__bar' }, el('div', {}, title, stats), el('div', { class: 'game__ctl' }, modeBtn, soundBtn, exitBtn)),
    felt, say, spoken, end);

  function paintSound() {
    soundBtn.textContent = audio.on ? 'Sound: on' : 'Sound: off';
    soundBtn.setAttribute('aria-pressed', String(audio.on));
  }

  /* ---------- three ---------- */
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  scene.environmentIntensity = 0.7;
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 4000);
  camera.position.set(0, 0, 2000);
  scene.add(new THREE.HemisphereLight(0xfff0dc, 0xa8341a, 0.6));
  const sun = new THREE.DirectionalLight(0xfff3e2, 2.2);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.8;
  scene.add(sun, sun.target);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShadowMaterial({ color: 0x2a0500, opacity: 0.42 }));
  ground.receiveShadow = true;
  scene.add(ground);
  const faceMat = new THREE.MeshPhysicalMaterial({ color: 0xf6ecd6, roughness: 0.34, clearcoat: 0.7, clearcoatRoughness: 0.22 });
  const sideMat = new THREE.MeshStandardMaterial({ color: 0xc89b45, metalness: 1, roughness: 0.3 });
  const letters = new THREE.Group();
  scene.add(letters);
  const meshes = {}; // ball id -> its mesh, made once

  /* ---------- the game in play ---------- */
  const sessions = {}; // a game left half-way is still there on coming back
  let session = null; // { day, game, sel, angle, power, view: {id: {...}}, trails, done }
  let lay = { s: 1, w: 1, h: 1, side: false };
  const toScreen = (x, y) => (lay.side ? [(TABLE.h - y) * lay.s, x * lay.s] : [x * lay.s, y * lay.s]);
  const toTableVector = (dx, dy) => (lay.side ? [dy, -dx] : [dx, dy]);

  function newSession(mode) {
    const day = mode === 'daily' ? dayKey() : null;
    const layout = makeLayout(day ? `daily:${day}` : `practice:${Math.random().toString(36).slice(2)}`, ids);
    const game = makeGame(layout);
    const s = { day, layout, game, sel: null, angle: -Math.PI / 2, power: 0.5, view: {}, trails: [], done: false };
    for (const b of game.world.balls) s.view[b.id] = { px: b.x, py: b.y, sink: -1 };
    game.onHit = (b, speed, other) => { if (speed < 45) return; audio.hit(byId[b.id].ball, speed / 1100); if (other) audio.hit(byId[other.id].ball, speed / 1400); };
    game.onSink = (b) => { s.view[b.id].sink = reduce ? 1 : 0; s.view[b.id].from = [b.x, b.y]; audio.plop(); if (s.sel === b.id) s.sel = null; };
    return s;
  }
  function start(mode, replay = false) {
    if (session && session.game.shot) session.game.settle();
    cancelDrag();
    const today = dayKey();
    let s = sessions[mode];
    const stale = s && (s.day !== (mode === 'daily' ? today : null) || replay || (mode === 'practice' && s.done));
    if (!s || stale) { s = sessions[mode] = newSession(mode); s.replay = replay; }
    session = s;
    scatter();
    end.hidden = true;
    board.removeAttribute('inert');
    layout();
    paint();
    const rec = record();
    // today's table already finished (perhaps before a reload): show how it went
    if (mode === 'daily' && !s.replay && !s.done && rec.day === today && rec.result) showEnd(rec.result, rec, false, true);
    else if (s.done) showEnd(s.game.result(), rec, s.counted);
    else {
      tell(s.day ? `Sink all ${BALLS} in ${SHOTS} shots. Drag back from a ball and let go.` : 'Practice: a random table, as often as you like. Drag back from a ball and let go.');
      board.focus({ preventScroll: true });
    }
  }

  // put the session's letters and balls into the scene
  function scatter() {
    for (const m of letters.children) m.geometry.dispose();
    letters.clear();
    for (const m of Object.values(meshes)) m.group.visible = false;
    for (const b of session.game.world.balls) {
      if (!meshes[b.id]) { // a copy of the home table's ball: same shape and paint, already made
        const group = ball(b.id).clone(true);
        const squash = group.children[0];
        squash.matrixAutoUpdate = true;
        squash.matrix.identity();
        meshes[b.id] = { group, core: squash.children[0] };
        scene.add(group);
      }
      meshes[b.id].group.visible = true;
      session.view[b.id].q ||= meshes[b.id].core.quaternion.clone();
    }
  }

  function layout() {
    if (!root.isConnected || !session) return;
    const rw = felt.clientWidth, rh = felt.clientHeight;
    const side = rw > rh;
    const tw = side ? TABLE.h : TABLE.w, th = side ? TABLE.w : TABLE.h;
    const s = Math.max(0.05, Math.min((rw - 8) / tw, (rh - 8) / th));
    lay = { s, side, w: tw * s, h: th * s };
    board.style.width = `${lay.w}px`;
    board.style.height = `${lay.h}px`;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(lay.w, lay.h, false);
    marks.setAttribute('viewBox', `0 0 ${lay.w} ${lay.h}`);
    Object.assign(camera, { left: -lay.w / 2, right: lay.w / 2, top: lay.h / 2, bottom: -lay.h / 2 });
    camera.updateProjectionMatrix();
    ground.scale.set(lay.w, lay.h, 1);
    const big = Math.max(lay.w, lay.h);
    sun.position.set(-0.52, 0.62, 1).normalize().multiplyScalar(1200);
    Object.assign(sun.shadow.camera, { left: -big, right: big, top: big, bottom: -big, near: 100, far: 2600 });
    sun.shadow.camera.updateProjectionMatrix();

    const [hx, hy] = toScreen(session.layout.hole.x, session.layout.hole.y);
    holeDom.style.cssText = `left:${hx - HOLE_R * s}px;top:${hy - HOLE_R * s}px;width:${HOLE_R * 2 * s}px;height:${HOLE_R * 2 * s}px`;

    for (const m of letters.children) m.geometry.dispose();
    letters.clear();
    const depth = LETTER_H * s * 0.24, bevel = depth * 0.2;
    const point = (p) => { const [x, y] = toScreen(p[0], p[1]); return new THREE.Vector2(x - lay.w / 2, lay.h / 2 - y); };
    for (const l of session.layout.letters) {
      const shape = new THREE.Shape(l.poly.map(point));
      for (const hole of l.holes) shape.holes.push(new THREE.Path(hole.map(point)));
      const geo = new THREE.ExtrudeGeometry(shape, { depth: depth - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 3 });
      const mesh = new THREE.Mesh(geo, [faceMat, sideMat]);
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.position.z = bevel;
      letters.add(mesh);
    }
    draw(0);
  }

  /* ---------- drawing ---------- */
  const axis = new THREE.Vector3(), turn = new THREE.Quaternion();
  function draw(dt) {
    const s = session;
    let moving = false;
    for (const b of s.game.world.balls) {
      const v = s.view[b.id], mesh = meshes[b.id];
      let x = b.x, y = b.y, size = BALL_R * lay.s;
      if (b.state === 'sunk') {
        if (v.sink < 1) { v.sink = Math.min(1, v.sink + dt / 0.35); moving = true; }
        x = v.from[0] + (s.layout.hole.x - v.from[0]) * v.sink;
        y = v.from[1] + (s.layout.hole.y - v.from[1]) * v.sink;
        size *= 1 - v.sink * 0.55;
      }
      const [sx, sy] = toScreen(x, y);
      const [ox, oy] = toScreen(v.px, v.py);
      const dist = Math.hypot(sx - ox, sy - oy);
      if (dist > 1e-3) v.q.premultiply(turn.setFromAxisAngle(axis.set(sy - oy, sx - ox, 0).normalize(), dist / size)).normalize();
      v.px = x; v.py = y;
      mesh.core.quaternion.copy(v.q);
      mesh.group.visible = !(b.state === 'sunk' && v.sink >= 1);
      mesh.group.position.set(sx - lay.w / 2, lay.h / 2 - sy, size);
      mesh.group.scale.setScalar(size);
    }
    renderer.render(scene, camera);
    drawMarks();
    return moving;
  }

  // Where the struck ball would go: up to the first letter, off one cushion, and only as far as the power reaches.
  function aimPath(b) {
    let x = b.x, y = b.y, dx = Math.cos(session.angle), dy = Math.sin(session.angle), bounced = false;
    const points = [[x, y]];
    for (let left = 220 + session.power * 900; left > 0; left -= 6) {
      let nx = x + dx * 6, ny = y + dy * 6;
      if (session.layout.letters.some((l) => insidePoly(nx, ny, l.poly) || pathGap([nx, ny], [nx, ny], l.poly) < BALL_R)) break;
      const wallX = nx < BALL_R || nx > TABLE.w - BALL_R, wallY = ny < BALL_R || ny > TABLE.h - BALL_R;
      if (wallX || wallY) {
        if (bounced) break;
        bounced = true;
        if (wallX) dx *= -BOUNCE; else dy *= -BOUNCE;
        const n = Math.hypot(dx, dy); dx /= n; dy /= n;
        points.push([x, y]);
        left = Math.min(left, 260);
        continue;
      }
      x = nx; y = ny;
      if (session.game.world.balls.some((o) => o !== b && o.state === 'free' && Math.hypot(x - o.x, y - o.y) < BALL_R * 2)) break;
    }
    points.push([x, y]);
    return points;
  }
  const line = (points, cls) => el('polyline', { svg: 1, class: cls, points: points.map((p) => toScreen(p[0], p[1]).join(',')).join(' ') });
  function drawMarks() {
    marks.replaceChildren();
    const s = session, r = BALL_R * lay.s;
    for (const t of s.trails) marks.append(line(t, 'game__trail'));
    if (s.game.shot || s.done) return;
    s.layout.balls.forEach((lb, i) => {
      const b = s.game.byId(lb.id);
      if (b.state !== 'free') return;
      const [x, y] = toScreen(b.x, b.y);
      const chosen = s.sel === b.id;
      if (chosen) {
        const path = aimPath(b);
        const [ex, ey] = toScreen(...path[path.length - 1]);
        marks.append(line(path, 'game__aim'), el('circle', { svg: 1, class: 'game__ghost', cx: ex, cy: ey, r }),
          el('circle', { svg: 1, class: 'game__ring', cx: x, cy: y, r: r * 1.3 }));
      }
      // the number sits at the ball's shoulder; the chosen ball's name goes above it, or below near the top
      const up = y - r * 1.55 > 14;
      const at = chosen
        ? { x, y: up ? y - r * 1.45 : y + r * 1.45 + 10, text: `${i + 1} ${byId[b.id].name} · ${Math.round(s.power * 100)}%` }
        : { x: clamp(x + r * 1.05, 8, lay.w - 8), y: clamp(y - r * 0.6, 12, lay.h - 4), text: String(i + 1) };
      const label = el('text', { svg: 1, class: `game__label${chosen ? ' is-chosen' : ''}`, ...at });
      marks.append(label);
      if (chosen) { // names vary in length: keep the whole of this one on the table
        const half = label.getComputedTextLength() / 2 + 6;
        label.setAttribute('x', clamp(x, half, Math.max(half, lay.w - half)));
      }
    });
  }

  let raf = 0, last = 0, acc = 0;
  function animate() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    const g = session.game;
    let finished = false;
    if (g.shot) {
      acc += dt;
      while (acc >= STEP && !finished) { finished = g.step(); acc -= STEP; }
    }
    const sinking = draw(dt);
    if (finished) after();
    if (session.game.shot || sinking) animate();
  }

  /* ---------- playing ---------- */
  function tell(text, aloud = text) { say.textContent = text; spoken.textContent = aloud; }
  function paint() {
    const s = session, r = s.game.result();
    title.textContent = s.day ? `Today's table · ${niceDay(s.day)}` : 'Practice table';
    modeBtn.textContent = s.day ? 'Practice' : "Today's table";
    const left = SHOTS - s.game.shots.length - (s.game.shot ? 1 : 0);
    stats.textContent = `${left} ${left === 1 ? 'shot' : 'shots'} left · ${r.sunk}/${r.total} sunk · ${r.score} points`;
    paintSound();
  }
  function select(id) {
    const s = session;
    if (s.sel !== id) { s.sel = id; s.angle = -Math.PI / 2; s.power = 0.5; }
    announceAim();
    draw(0);
  }
  function announceAim() {
    const s = session, b = s.game.byId(s.sel);
    if (!b) return;
    const to = Math.atan2(s.layout.hole.y - b.y, s.layout.hole.x - b.x);
    const off = Math.round((Math.atan2(Math.sin(to - s.angle), Math.cos(to - s.angle)) * 180) / Math.PI);
    const where = Math.abs(off) < 2 ? 'aimed at the hole' : `the hole is ${Math.abs(off)} degrees ${off > 0 ? 'clockwise' : 'anticlockwise'} of your aim`;
    const n = s.layout.balls.findIndex((x) => x.id === b.id) + 1;
    tell(`${n}: ${byId[b.id].name}, power ${Math.round(s.power * 100)}%.`, `Ball ${n}, ${byId[b.id].name}. Power ${Math.round(s.power * 100)} percent, ${where}.`);
  }
  function shoot() {
    const s = session;
    if (!s.sel || !s.game.strike(s.sel, s.angle, s.power)) return;
    s.trails = [];
    acc = 0;
    audio.hit(byId[s.sel].ball, 0.3 + s.power * 0.7);
    tell('Rolling…');
    paint();
    if (reduce) { // no rolling to watch: show where everything went, and the lines they took
      const trails = s.game.world.balls.map((b) => [[b.x, b.y]]);
      let done = false, n = 0;
      while (!done) {
        done = s.game.step();
        if (++n % 4 === 0 || done) s.game.world.balls.forEach((b, i) => { if (b.state === 'free') trails[i].push([b.x, b.y]); else if (trails[i].length > 1 && !trails[i].ended) { trails[i].push([s.layout.hole.x, s.layout.hole.y]); trails[i].ended = true; } });
      }
      s.trails = trails.filter((t) => t.some((p) => Math.hypot(p[0] - t[0][0], p[1] - t[0][1]) > 4));
      draw(0);
      after();
      return;
    }
    animate();
  }
  function after() {
    const s = session, result = s.game.result();
    const shot = s.game.shots[s.game.shots.length - 1];
    paint();
    if (result.over) return finish(result);
    s.sel = null;
    const names = shot.sunk.map((x) => byId[x.id].name).join(' and ');
    const flair = [...new Set(scoreShot(shot).tricks)].map((t) => TRICK_NAMES[t]).join(', ');
    tell(names ? `${names} sunk.${flair ? ` Trick: ${flair}.` : ''}` : 'Nothing in. Try another line, or a cushion.');
    draw(0);
  }
  function finish(result) {
    const s = session;
    s.done = true;
    const { rec, counted } = recordGame(record(), result, s.day);
    keep(rec);
    s.counted = counted;
    draw(0);
    showEnd(result, rec, counted);
  }

  function showEnd(result, rec, counted, earlier = false) {
    const s = session;
    board.setAttribute('inert', '');
    const text = shareText(result, { day: s.day });
    const box = el('textarea', { class: 'game__share', readonly: '', rows: String(text.split('\n').length), 'aria-label': 'Your result, ready to copy', spellcheck: 'false' });
    box.value = text;
    const copied = el('span', { class: 'game__copied', role: 'status' });
    const copy = button('Copy result', async () => {
      try { await navigator.clipboard.writeText(text); copied.textContent = 'Copied.'; } catch {
        box.focus(); box.select();
        copied.textContent = document.execCommand('copy') ? 'Copied.' : 'Select the text above and copy it.';
      }
    }, 'game__primary');
    const heading = el('h3', { tabindex: '-1', text: earlier ? "You have played today's table" : result.cleared ? 'Table cleared' : 'Out of shots' });
    const kept = s.day
      ? `Streak ${currentStreak(rec, s.day)} ${currentStreak(rec, s.day) === 1 ? 'day' : 'days'} · best ${rec.bestStreak} · best daily score ${rec.bestDaily}`
      : `Best practice score ${rec.bestPractice}`;
    const notes = [];
    if (!counted && !earlier && s.day) notes.push("A replay: your first go at today's table is the one that counts.");
    if (!storage) notes.push('This browser is not letting the page save, so scores and streaks will be forgotten.');
    const tricks = Object.keys(result.tricks).length ? `Tricks: ${trickLine(result.tricks)}` : 'No trick shots this time';
    end.replaceChildren(el('div', { class: 'game__card' },
      heading,
      el('p', { class: 'game__score', text: `${result.score}` }),
      el('p', { text: `${result.sunk} of ${result.total} sunk in ${result.shots} ${result.shots === 1 ? 'shot' : 'shots'}${result.spare ? `, ${result.spare} points for shots to spare` : ''}. ${tricks}.` }),
      el('p', { class: 'game__kept', text: kept }),
      ...notes.map((n) => el('p', { class: 'game__note', text: n })),
      box,
      el('p', { class: 'game__row' }, copy, copied),
      el('p', { class: 'game__row' },
        button(s.day ? 'Practice table' : 'Another practice table', () => { delete sessions.practice; start('practice'); }),
        s.day ? button("Replay today's table", () => start('daily', true)) : button("Today's table", () => start('daily')),
        button('Back to the site', () => close())),
      el('p', { class: 'game__meet', text: 'The balls on this table are things I built:' }),
      el('ul', { class: 'game__links' }, ...s.layout.balls.map((b) => el('li', {}, el('a', { href: byId[b.id].url, text: byId[b.id].name })))),
    ));
    end.hidden = false;
    spoken.textContent = `${heading.textContent}. ${result.score} points.`;
    say.textContent = '';
    stats.textContent = earlier ? '' : stats.textContent;
    heading.focus({ preventScroll: true });
  }

  /* ---------- input ---------- */
  let drag = null;
  const ready = () => session && !session.done && !session.game.shot && end.hidden;
  function ballAt(x, y) {
    let best = null, bd = BALL_R * lay.s + 14;
    for (const b of session.game.world.balls) {
      if (b.state !== 'free') continue;
      const [sx, sy] = toScreen(b.x, b.y);
      const d = Math.hypot(x - sx, y - sy);
      if (d < bd) { bd = d; best = b.id; }
    }
    return best;
  }
  function cancelDrag() { drag = null; board.classList.remove('is-aiming'); }
  board.addEventListener('pointerdown', (e) => {
    if (e.button || !ready() || drag) return;
    e.preventDefault();
    board.focus({ preventScroll: true });
    const rect = board.getBoundingClientRect();
    const hit = ballAt(e.clientX - rect.left, e.clientY - rect.top);
    if (hit) select(hit);
    if (!session.sel) return tell('Start on one of the balls.');
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, live: false };
    board.setPointerCapture(e.pointerId);
    board.classList.add('is-aiming');
  });
  board.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = drag.x - e.clientX, dy = drag.y - e.clientY, len = Math.hypot(dx, dy);
    drag.live = len > 16;
    if (!drag.live) return tell('Let go here to think again.');
    const [tx, ty] = toTableVector(dx, dy);
    session.angle = Math.atan2(ty, tx);
    session.power = clamp((len - 16) / (Math.min(lay.w, lay.h) * 0.42), 0.02, 1);
    tell(`Power ${Math.round(session.power * 100)}%. Let go to shoot.`, '');
    draw(0);
  });
  board.addEventListener('pointerup', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const live = drag.live;
    cancelDrag();
    if (live) shoot();
  });
  board.addEventListener('pointercancel', cancelDrag);

  root.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      if (drag) { cancelDrag(); tell('Shot called off.'); } else close();
      return;
    }
    if (e.target !== board || !ready() || e.ctrlKey || e.metaKey || e.altKey) return;
    const free = session.layout.balls.map((b) => b.id).filter((id) => session.game.byId(id).state === 'free');
    const number = Number(e.key);
    if (number >= 1 && number <= BALLS) {
      const id = session.layout.balls[number - 1].id;
      if (free.includes(id)) select(id); else tell(`Ball ${number} is already sunk.`);
    } else if (e.key === 'n') select(free[(free.indexOf(session.sel) + 1) % free.length]);
    else if (e.key.startsWith('Arrow')) {
      if (!session.sel) return select(free[0]);
      const fine = e.shiftKey ? 0.2 : 1;
      if (e.key === 'ArrowLeft') session.angle -= 0.05 * fine;
      if (e.key === 'ArrowRight') session.angle += 0.05 * fine;
      if (e.key === 'ArrowUp') session.power = clamp(session.power + 0.05 * fine, 0.02, 1);
      if (e.key === 'ArrowDown') session.power = clamp(session.power - 0.05 * fine, 0.02, 1);
      announceAim();
      draw(0);
    } else if (e.key === 'Enter' || e.key === ' ') {
      if (session.sel) shoot(); else select(free[0]);
    } else return;
    e.preventDefault();
  });

  /* ---------- open and close ---------- */
  let opener = null, inerted = [];
  const resize = new ResizeObserver(() => layout());
  function open(from) {
    if (root.isConnected) return;
    opener = from;
    inerted = [...document.body.children].filter((n) => n.tagName !== 'SCRIPT' && !n.inert);
    for (const n of inerted) n.inert = true;
    document.body.append(root);
    document.documentElement.classList.add('playing');
    resize.observe(felt);
    start('daily');
  }
  function close() {
    if (!root.isConnected) return;
    cancelDrag();
    if (session.game.shot) { session.game.settle(); if (session.game.result().over) finish(session.game.result()); }
    cancelAnimationFrame(raf); raf = 0;
    resize.disconnect();
    root.remove();
    for (const n of inerted) n.inert = false;
    document.documentElement.classList.remove('playing');
    if (location.hash === '#play') history.replaceState(null, '', location.pathname + location.search);
    opener?.focus({ preventScroll: true });
  }

  return { open, close, get session() { return session; }, toScreen, shoot, select };
}
