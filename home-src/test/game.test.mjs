import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  TABLE, BALL_R, BALLS, SHOTS, POINTS, makeLayout, routes, dayKey, niceDay, pathGap,
  scoreShot, scoreGame, shareText, emptyRecord, readRecord, recordGame, currentStreak,
} from '../src/game/rules.js';
import { makeGame } from '../src/game/sim.js';

const IDS = ['squiggle', 'transom', 'dropagent', 'capybara', 'sable', 'mosaic', 'synoget', 'madefortheday', 'fuelstride', 'hanasu', 'popfold', 'skylore', 'hummlings', 'groundwork'];
const SEEDS = Array.from({ length: 400 }, (_, i) => `daily:${new Date(Date.UTC(2026, 11, 24) + i * 86400000).toISOString().slice(0, 10)}`);

test('the same seed gives the same layout, different seeds differ', () => {
  assert.deepEqual(makeLayout('daily:2026-12-24', IDS), makeLayout('daily:2026-12-24', IDS));
  assert.equal(new Set(SEEDS.map((s) => JSON.stringify(makeLayout(s, IDS)))).size, SEEDS.length);
});

test('every layout keeps the placement rules', () => {
  let banks = 0;
  for (const seed of SEEDS) {
    const l = makeLayout(seed, IDS);
    assert.equal(l.balls.length, BALLS, seed);
    assert.equal(l.letters.length, 2, `${seed} fell back to the open table`);
    assert.equal(new Set(l.balls.map((b) => b.id)).size, BALLS, seed);
    for (const [i, b] of l.balls.entries()) {
      assert.ok(b.x >= BALL_R && b.x <= TABLE.w - BALL_R && b.y >= BALL_R && b.y <= TABLE.h - BALL_R, seed);
      assert.ok(Math.hypot(b.x - l.hole.x, b.y - l.hole.y) > l.hole.r + BALL_R, seed);
      for (const o of l.balls.slice(i + 1)) assert.ok(Math.hypot(b.x - o.x, b.y - o.y) >= BALL_R * 2, seed);
      for (const letter of l.letters) assert.ok(pathGap([b.x, b.y], [b.x, b.y], letter.poly) >= BALL_R, seed);
      const r = routes(l, b);
      assert.ok(r.length, `${seed}: ${b.id} has no route`);
    }
    if (l.balls.some((b) => routes(l, b).every((r) => r.bank))) banks++;
  }
  assert.ok(banks > SEEDS.length * 0.9, `only ${banks} tables need a bank`);
});

// Plays the real physics: from the start, is there a single shot that sinks this ball?
function solve(layout, id) {
  const ball = layout.balls.find((b) => b.id === id);
  for (const route of routes(layout, ball)) {
    const aim = Math.atan2(route.aim[1] - ball.y, route.aim[0] - ball.x);
    for (let k = 0; k <= 40; k++) {
      const angle = aim + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.008;
      for (let power = 0.2; power <= 1; power += 0.05) {
        const game = makeGame(layout);
        game.strike(id, angle, power);
        game.settle();
        if (game.shots[0].sunk.some((s) => s.id === id)) return { angle, power };
      }
    }
  }
  return null;
}

test('every ball on a month of daily tables can be sunk from where it starts', () => {
  for (const seed of SEEDS.slice(0, 31)) {
    const l = makeLayout(seed, IDS);
    for (const b of l.balls) assert.ok(solve(l, b.id), `${seed}: ${b.id}`);
  }
});

test('a shot plays out the same way twice, and counts against the limit', () => {
  const l = makeLayout('daily:2026-12-24', IDS);
  const play = () => { const g = makeGame(l); g.strike(l.balls[0].id, -1.2, 0.7); g.settle(); return g.world.balls.map((b) => [b.x, b.y, b.state]); };
  assert.deepEqual(play(), play());
  const g = makeGame(l);
  for (let i = 0; i < SHOTS; i++) { assert.ok(g.strike(l.balls[0].id, Math.PI / 2, 0)); g.settle(); }
  assert.equal(g.result().over, true);
  assert.equal(g.strike(l.balls[0].id, 0, 1), false);
});

test('scoring: sinks, tricks and spare shots', () => {
  assert.deepEqual(scoreShot({ ball: 'a', from: 500, sunk: [] }), { tricks: [], points: 0 });
  assert.deepEqual(scoreShot({ ball: 'a', from: 500, sunk: [{ id: 'a', banked: false }] }), { tricks: [], points: POINTS.sink });
  assert.deepEqual(scoreShot({ ball: 'a', from: 900, sunk: [{ id: 'a', banked: true }, { id: 'b', banked: false }] }), {
    tricks: ['bank', 'long', 'combo', 'double'], points: 2 * POINTS.sink + POINTS.bank + POINTS.long + POINTS.combo + POINTS.double,
  });
  const shot = (id) => ({ ball: id, from: 400, sunk: [{ id, banked: false }] });
  const all = scoreGame(['a', 'b', 'c', 'd', 'e'].map(shot));
  assert.equal(all.cleared, true);
  assert.equal(all.score, 5 * POINTS.sink + (SHOTS - 5) * POINTS.spare);
  const short = scoreGame([shot('a'), { ball: 'b', from: 1, sunk: [] }]);
  assert.deepEqual([short.cleared, short.over, short.spare, short.score], [false, false, 0, POINTS.sink]);
  assert.deepEqual(short.marks, ['sink', 'miss']);
});

test('share text has the score and the link, and nothing about the person', () => {
  const r = scoreGame([{ ball: 'a', from: 900, sunk: [{ id: 'a', banked: true }] }, { ball: 'b', from: 1, sunk: [] }]);
  assert.equal(shareText(r, { day: '2026-12-24' }), "Marcus Ball's table · 24/12/2026\n1/5 sunk in 2 shots · 200 points\n🟨⬜\nTricks: bank, long shot\nhttps://marcusball.nz/#play");
  assert.match(shareText(r), /· practice\n/);
});

test('the day turns over at midnight in New Zealand', () => {
  assert.equal(dayKey(new Date('2026-12-23T10:59:00Z')), '2026-12-23');
  assert.equal(dayKey(new Date('2026-12-23T11:01:00Z')), '2026-12-24');
  assert.equal(niceDay('2026-12-24'), '24/12/2026');
});

test('streak: cleared days in a row, first finish of a day only', () => {
  const win = { cleared: true, score: 700, marks: [] }, loss = { cleared: false, score: 200, marks: [] };
  let { rec } = recordGame(emptyRecord(), win, '2026-12-30');
  ({ rec } = recordGame(rec, win, '2026-12-31'));
  ({ rec } = recordGame(rec, win, '2027-01-01'));
  assert.deepEqual([rec.streak, rec.bestStreak, rec.bestDaily], [3, 3, 700]);
  const again = recordGame(rec, { ...win, score: 9999 }, '2027-01-01');
  assert.equal(again.counted, false);
  assert.equal(again.rec.bestDaily, 700);
  assert.equal(recordGame(rec, win, '2026-12-31').counted, false);
  assert.equal(currentStreak(rec, '2027-01-02'), 3);
  assert.equal(currentStreak(rec, '2027-01-03'), 0);
  assert.equal(recordGame(rec, win, '2027-01-03').rec.streak, 1);
  const lost = recordGame(rec, loss, '2027-01-02').rec;
  assert.deepEqual([lost.streak, lost.bestStreak], [0, 3]);
  assert.equal(recordGame(rec, { ...win, score: 50 }, null).rec.bestPractice, 50);
});

test('a broken or missing saved record starts afresh', () => {
  for (const text of [null, '', '{', 'null', '[]', '{"streak":"9","result":{}}']) assert.deepEqual(readRecord(text), emptyRecord());
  const { rec } = recordGame(emptyRecord(), { cleared: true, score: 5, marks: [] }, '2026-12-24');
  assert.deepEqual(readRecord(JSON.stringify(rec)), rec);
});
