// The table game's rules: pure functions only (no DOM, no three.js), so they can be tested in Node.
// Everything lives in "table units": the table is TABLE.w x TABLE.h whatever the screen is, so a day's
// layout and the physics are the same on every device.
import { GLYPHS } from '../glyphs.js';

export const TABLE = { w: 900, h: 1400 };
export const BALL_R = 46;
export const HOLE_R = 68;
export const BALLS = 5;
export const SHOTS = 8;
export const LETTER_H = 230; // cap height of an obstacle letter

/* ---------- seeds and dates ---------- */
export function hashSeed(text) { // FNV-1a
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  return h >>> 0;
}
export function rng(seed) { // mulberry32
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// The daily table turns over at midnight in New Zealand, for everyone, so "today's table" is one table.
export function dayKey(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Pacific/Auckland', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now);
  const get = (t) => parts.find((p) => p.type === t).value;
  return `${get('year')}-${get('month')}-${get('day')}`;
}
export const niceDay = (key) => key.split('-').reverse().join('/');
const dayNumber = (key) => { const [y, m, d] = key.split('-').map(Number); return Date.UTC(y, m - 1, d) / 86400000; };

/* ---------- geometry ---------- */
// An obstacle letter's outline, turned by quarter turns and put with its top-left corner at (x, y).
export function letterShape(ch, turn, x, y) {
  const g = GLYPHS[ch], s = LETTER_H / 100, w = g.w, h = 100;
  const spin = [(p) => p, (p) => [h - p[1], p[0]], (p) => [w - p[0], h - p[1]], (p) => [p[1], w - p[0]]][turn];
  const place = (p) => { const q = spin(p); return [x + q[0] * s, y + q[1] * s]; };
  return { ch, turn, x, y, w: (turn % 2 ? h : w) * s, h: (turn % 2 ? w : h) * s, poly: g.outer.map(place), holes: g.holes.map((r) => r.map(place)) };
}
function pointSeg(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
  let t = l2 ? ((px - ax) * dx + (py - ay) * dy) / l2 : 0;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  const ex = px - ax - dx * t, ey = py - ay - dy * t;
  return Math.sqrt(ex * ex + ey * ey);
}
function segsCross(ax, ay, bx, by, cx, cy, dx, dy) {
  const s = (px, py, qx, qy, rx, ry) => (qx - px) * (ry - py) - (qy - py) * (rx - px);
  return s(cx, cy, dx, dy, ax, ay) * s(cx, cy, dx, dy, bx, by) < 0 && s(ax, ay, bx, by, cx, cy) * s(ax, ay, bx, by, dx, dy) < 0;
}
export function insidePoly(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
// How close a path a->b comes to a polygon (0 when it crosses or starts inside).
export function pathGap(a, b, poly) {
  if (insidePoly(a[0], a[1], poly) || insidePoly(b[0], b[1], poly)) return 0;
  let best = Infinity;
  for (let i = 0; i < poly.length; i++) {
    const c = poly[i], d = poly[(i + 1) % poly.length];
    if (segsCross(a[0], a[1], b[0], b[1], c[0], c[1], d[0], d[1])) return 0;
    best = Math.min(best,
      pointSeg(a[0], a[1], c[0], c[1], d[0], d[1]), pointSeg(b[0], b[1], c[0], c[1], d[0], d[1]),
      pointSeg(c[0], c[1], a[0], a[1], b[0], b[1]), pointSeg(d[0], d[1], a[0], a[1], b[0], b[1]));
  }
  return best;
}
// Cushions keep this much of the speed they are hit with (every ball the same, so banks can be learnt).
export const BOUNCE = 0.82;
// The point on a cushion to aim at so a ball at `from` comes off it towards `to`. side: 0 left, 1 right, 2 top, 3 bottom.
export function bankPoint(from, to, side) {
  const axis = side < 2 ? 0 : 1, other = 1 - axis;
  const wall = side === 0 || side === 2 ? BALL_R : (axis ? TABLE.h : TABLE.w) - BALL_R;
  const inn = Math.abs(from[axis] - wall), out = Math.abs(to[axis] - wall) / BOUNCE;
  if (inn + out < 1) return null;
  const q = [0, 0];
  q[axis] = wall;
  q[other] = from[other] + ((to[other] - from[other]) * inn) / (inn + out);
  return q;
}
// The routes from a ball to the hole that nothing is in the way of: straight ones and one-cushion banks.
export function routes(layout, ball) {
  const from = [ball.x, ball.y], hole = [layout.hole.x, layout.hole.y];
  const others = layout.balls.filter((b) => b !== ball);
  const clear = (a, b) => layout.letters.every((l) => pathGap(a, b, l.poly) >= BALL_R + 4)
    && others.every((o) => pointSeg(o.x, o.y, a[0], a[1], b[0], b[1]) >= BALL_R * 2 + 2);
  const found = [];
  if (clear(from, hole)) found.push({ bank: false, aim: hole });
  for (let side = 0; side < 4; side++) {
    const q = bankPoint(from, hole, side);
    if (q && clear(from, q) && clear(q, hole)) found.push({ bank: true, aim: q });
  }
  return found;
}

/* ---------- layouts ---------- */
const apart = (a, b, gap) => a.x + a.w + gap <= b.x || b.x + b.w + gap <= a.x || a.y + a.h + gap <= b.y || b.y + b.h + gap <= a.y;
const rectGap = (l, x, y) => Math.hypot(Math.max(l.x - x, 0, x - l.x - l.w), Math.max(l.y - y, 0, y - l.y - l.h));

function attempt(rand, ids) {
  const between = (a, b) => Math.round(a + (b - a) * rand());
  const hole = { x: between(170, TABLE.w - 170), y: between(170, 430), r: HOLE_R };

  const chars = ['B', 'A', 'L'];
  chars.splice(Math.floor(rand() * 3), 1);
  const letters = [];
  const edge = BALL_R * 2 + 20; // room for a ball to get between a letter and a cushion
  for (const ch of chars) {
    for (let t = 0; t < 40; t++) {
      const turn = Math.floor(rand() * 4);
      const size = letterShape(ch, turn, 0, 0);
      const x = between(edge, TABLE.w - edge - size.w), y = between(380, 1000);
      const l = letterShape(ch, turn, x, y);
      if (rectGap(l, hole.x, hole.y) < HOLE_R + BALL_R * 2.5 || !letters.every((o) => apart(o, l, edge))) continue;
      letters.push(l);
      break;
    }
  }
  if (letters.length < 2) return null;

  const pool = ids.slice();
  const balls = [];
  while (balls.length < BALLS && pool.length) {
    const id = pool.splice(Math.floor(rand() * pool.length), 1)[0];
    for (let t = 0; t < 60; t++) {
      const x = between(BALL_R + 24, TABLE.w - BALL_R - 24), y = between(460, TABLE.h - BALL_R - 24);
      if (Math.hypot(x - hole.x, y - hole.y) < 390) continue;
      if (letters.some((l) => rectGap(l, x, y) < BALL_R + 18)) continue;
      if (balls.some((b) => Math.hypot(x - b.x, y - b.y) < BALL_R * 2 + 46)) continue;
      const ball = { id, x, y };
      balls.push(ball);
      // keep it only if it, and every ball already down, still has an open route
      if (balls.every((b) => routes({ hole, letters, balls }, b).length)) break;
      balls.pop();
    }
  }
  return balls.length === Math.min(BALLS, ids.length) ? { hole, letters, balls } : null;
}

// The placement rules: nothing overlaps, every ball has an open route to the hole from where it
// starts, and at least one ball cannot simply be shot straight at it.
export function makeLayout(seedText, ids) {
  const rand = rng(hashSeed(seedText));
  for (let n = 0; n < 600; n++) {
    const layout = attempt(rand, ids);
    if (!layout) continue;
    if (n < 300 && !layout.balls.some((b) => routes(layout, b).every((route) => route.bank))) continue;
    return layout;
  }
  // Never seen in testing, but a game must always have a table: an open one.
  return {
    hole: { x: 450, y: 260, r: HOLE_R }, letters: [],
    balls: ids.slice(0, BALLS).map((id, i) => ({ id, x: 140 + i * 155, y: 1000 + (i % 2) * 160 })),
  };
}

/* ---------- scoring ---------- */
export const POINTS = { sink: 100, bank: 60, combo: 80, double: 120, long: 40, spare: 70 };
export const TRICK_NAMES = { bank: 'bank', combo: 'combo', double: 'double', long: 'long shot' };
export const LONG_SHOT = 850; // table units from where it was struck to the hole

// shot: { ball: id struck, from: distance to the hole when struck, sunk: [{ id, banked }] }
export function scoreShot(shot) {
  const tricks = [];
  for (const s of shot.sunk) {
    if (s.banked) tricks.push('bank');
    if (s.id !== shot.ball) tricks.push('combo');
    else if (shot.from >= LONG_SHOT) tricks.push('long');
  }
  if (shot.sunk.length > 1) tricks.push('double');
  return { tricks, points: shot.sunk.length * POINTS.sink + tricks.reduce((n, t) => n + POINTS[t], 0) };
}
export function scoreGame(shots, total = BALLS, limit = SHOTS) {
  const each = shots.map(scoreShot);
  const sunk = shots.reduce((n, s) => n + s.sunk.length, 0);
  const cleared = sunk >= total;
  const spare = cleared ? Math.max(0, limit - shots.length) * POINTS.spare : 0;
  const tricks = {};
  for (const e of each) for (const t of e.tricks) tricks[t] = (tricks[t] || 0) + 1;
  return {
    sunk, total, cleared, shots: shots.length, tricks, spare,
    score: each.reduce((n, e) => n + e.points, 0) + spare,
    marks: each.map((e) => (e.tricks.length ? 'trick' : e.points ? 'sink' : 'miss')),
    over: cleared || shots.length >= limit,
  };
}
export const trickLine = (tricks) => Object.entries(tricks).map(([t, n]) => (n > 1 ? `${TRICK_NAMES[t]} x${n}` : TRICK_NAMES[t])).join(', ');

export function shareText(result, { day = null, url = 'https://marcusball.nz/#play' } = {}) {
  const squares = result.marks.map((m) => ({ trick: '🟨', sink: '🟩', miss: '⬜' }[m])).join('');
  return [
    `Marcus Ball's table · ${day ? niceDay(day) : 'practice'}`,
    `${result.sunk}/${result.total} sunk in ${result.shots} ${result.shots === 1 ? 'shot' : 'shots'} · ${result.score} points`,
    squares,
    ...(Object.keys(result.tricks).length ? [`Tricks: ${trickLine(result.tricks)}`] : []),
    url,
  ].join('\n');
}

/* ---------- what is kept on this device ---------- */
export const emptyRecord = () => ({ day: null, result: null, streak: 0, bestStreak: 0, lastCleared: null, bestDaily: 0, bestPractice: 0 });
export function readRecord(text) {
  const rec = emptyRecord();
  try {
    const saved = JSON.parse(text);
    for (const k of ['streak', 'bestStreak', 'bestDaily', 'bestPractice']) if (Number.isFinite(saved[k]) && saved[k] >= 0) rec[k] = saved[k];
    for (const k of ['day', 'lastCleared']) if (/^\d{4}-\d\d-\d\d$/.test(saved[k])) rec[k] = saved[k];
    if (saved.result && Array.isArray(saved.result.marks) && Number.isFinite(saved.result.score)) rec.result = saved.result;
  } catch { /* nothing kept, or not ours: start afresh */ }
  return rec;
}
// The streak counts days in a row on which the daily table was cleared. It lapses once a day is missed.
export function currentStreak(rec, today) {
  return rec.lastCleared && dayNumber(today) - dayNumber(rec.lastCleared) <= 1 ? rec.streak : 0;
}
// A finished game, added to the record. Only the first finish of a day's table counts for that day.
export function recordGame(rec, result, day) {
  const next = { ...rec };
  if (!day) { next.bestPractice = Math.max(rec.bestPractice, result.score); return { rec: next, counted: true }; }
  if (rec.day && dayNumber(day) <= dayNumber(rec.day)) return { rec: next, counted: false };
  next.day = day;
  next.result = result;
  next.bestDaily = Math.max(rec.bestDaily, result.score);
  if (result.cleared) {
    next.streak = currentStreak(rec, day) + 1;
    next.lastCleared = day;
    next.bestStreak = Math.max(rec.bestStreak, next.streak);
  } else next.streak = 0;
  return { rec: next, counted: true };
}
