import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const src = fs.readFileSync(path.join(here, '../src/main.js'), 'utf8');
const config = (() => {
  const m = src.match(/CONFIG:START[^\n]*\n([\s\S]*?)\/\* ==== CONFIG:END/);
  assert.ok(m, 'CONFIG block in main.js');
  const code = m[1].replace(/export\s+const/g, 'const');
  return new Function(code + '\nreturn { PROFILE, PROJECTS, RACKS };')();
})();
const { PROJECTS, RACKS } = config;
const byId = Object.fromEntries(PROJECTS.map((p) => [p.id, p]));

test('racks: the five named racks from the brief, each valid and at most six balls', () => {
  assert.deepEqual(RACKS.map((r) => r.name), ['Break', 'Make', 'Play', 'Work', 'Life']);
  assert.deepEqual(RACKS[0].projects, ['squiggle', 'capybara', 'mosaic', 'popfold', 'transom', 'hanasu']);
  assert.deepEqual(RACKS[1].projects, ['squiggle', 'mosaic', 'popfold', 'skylore']);
  assert.deepEqual(RACKS[2].projects, ['capybara', 'hanasu', 'hummlings']);
  assert.deepEqual(RACKS[3].projects, ['transom', 'dropagent', 'groundwork']);
  assert.deepEqual(RACKS[4].projects, ['fuelstride', 'synoget', 'madefortheday', 'sable']);
  const hashes = new Set();
  for (const r of RACKS) {
    assert.ok(r.projects.length >= 1 && r.projects.length <= 6, r.name);
    assert.equal(new Set(r.projects).size, r.projects.length, `${r.name} repeats a ball`);
    for (const id of r.projects) assert.ok(byId[id], `${r.name} names unknown project ${id}`);
    assert.match(r.id, /^[a-z][a-z-]*$/);
    assert.notEqual(r.id, 'play', 'the #play address belongs to the daily game');
    assert.ok(!hashes.has(r.id), `repeated rack address ${r.id}`);
    hashes.add(r.id);
  }
  assert.deepEqual([...hashes], ['break', 'make', 'rack-play', 'work', 'life']);
});

test('racks: every project is on at least one rack and shared projects share one id', () => {
  const listed = new Set(RACKS.flatMap((r) => r.projects));
  for (const p of PROJECTS) assert.ok(listed.has(p.id), `${p.id} is in no rack`);
  for (const id of ['squiggle', 'mosaic', 'popfold', 'capybara', 'hanasu', 'transom']) {
    assert.ok(RACKS.filter((r) => r.projects.includes(id)).length >= 2, `${id} should sit in two racks`);
  }
});

test('the three new projects have facts, health addresses and no repo link', () => {
  for (const id of ['skylore', 'hummlings', 'groundwork']) {
    const p = byId[id];
    assert.ok(p, id);
    assert.ok(p.name && p.blurb && p.material && p.url && p.ball, id);
    assert.ok(!p.repo, `${id} must not have a repo link`);
    assert.ok(!/[£$]\d|price|NZ\$/i.test(p.blurb + p.material), `${id} copy mentions a price`);
  }
  assert.equal(byId.skylore.url, 'https://skylore.marcusball.nz');
  assert.equal(byId.skylore.health, 'https://skylore.marcusball.nz/health');
  assert.equal(byId.hummlings.url, 'https://hummlings.marcusball.nz');
  assert.equal(byId.groundwork.url, 'https://groundwork.marcusball.nz/tour');
  assert.equal(byId.groundwork.health, 'https://groundwork.marcusball.nz/health');
  assert.ok(!byId.popfold.repo);
});

test('every ball has a build, kind, voice and static fallback', () => {
  const balls = fs.readFileSync(path.join(here, '../src/balls.js'), 'utf8');
  const audio = fs.readFileSync(path.join(here, '../src/audio.js'), 'utf8');
  const css = fs.readFileSync(path.join(here, '../src/shared.css'), 'utf8');
  for (const p of PROJECTS) {
    assert.match(balls, new RegExp(`kind === '${p.ball}'`), `buildBall case for ${p.ball}`);
    assert.match(src, new RegExp(`\\b${p.ball}:\\s*\\{`), `KINDS entry for ${p.ball}`);
    assert.match(audio, new RegExp(`\\b${p.ball}:\\s*\\{`), `audio voice for ${p.ball}`);
    assert.match(css, new RegExp(`\\.proj--${p.ball}::before`), `static fallback for ${p.ball}`);
  }
});
