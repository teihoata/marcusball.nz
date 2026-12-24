// One game on the table: the home page's own physics (World), run in table units at a fixed step, so a
// shot goes the same way on every screen. No DOM here.
import { World } from '../physics.js';
import { BALL_R, BOUNCE, SHOTS, TABLE, scoreGame } from './rules.js';

export const STEP = 1 / 120;
export const SPEED_MIN = 320;
export const SPEED_MAX = 2300;
export const speedFor = (power) => SPEED_MIN + (SPEED_MAX - SPEED_MIN) * Math.min(1, Math.max(0, power));

export function makeGame(layout) {
  const world = new World();
  world.W = TABLE.w; world.H = TABLE.h;
  world.hole = { ...layout.hole };
  world.setPolys(layout.letters.map((l) => l.poly));
  world.balls = layout.balls.map((b) => ({
    id: b.id, x: b.x, y: b.y, vx: 0, vy: 0, z: 0, vz: 0, r: BALL_R, m: 1, e: BOUNCE, ez: 0, roll: 150, drag: 0.45,
    state: 'free', immune: 0, air: false, banked: false,
  }));

  const game = { world, layout, shots: [], shot: null, time: 0, onHit: () => {}, onSink: () => {} };
  world.onHit = (b, s, nx, ny, px, py, other) => {
    if (!other && s > 60) b.banked = true; // a cushion or a letter
    game.onHit(b, s, other);
  };
  world.onSink = (b) => {
    world.sinking = null; // the home table holds one ball to open its site; here the game carries on
    b.state = 'sunk'; b.vx = b.vy = 0;
    if (game.shot) game.shot.sunk.push({ id: b.id, banked: b.banked });
    game.onSink(b);
  };
  game.byId = (id) => world.balls.find((b) => b.id === id);
  game.result = () => scoreGame(game.shots, layout.balls.length, SHOTS);

  // angle in radians, y down the table; power 0..1
  game.strike = (id, angle, power) => {
    const b = game.byId(id);
    if (game.shot || !b || b.state !== 'free' || game.result().over) return false;
    for (const o of world.balls) o.banked = false;
    game.shot = { ball: id, from: Math.hypot(b.x - world.hole.x, b.y - world.hole.y), sunk: [] };
    game.time = 0;
    b.vx = Math.cos(angle) * speedFor(power);
    b.vy = Math.sin(angle) * speedFor(power);
    return true;
  };
  // One physics step. Returns true on the step that finishes a shot.
  game.step = () => {
    if (!game.shot) return false;
    world.step(STEP);
    game.time += STEP;
    if (game.time < 14 && world.balls.some((b) => b.state === 'free' && (b.vx || b.vy))) return false;
    for (const b of world.balls) b.vx = b.vy = 0;
    game.shots.push(game.shot);
    game.shot = null;
    return true;
  };
  game.settle = () => { while (game.shot) game.step(); };
  return game;
}
