import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { ago, describe, parseStatus, STALE_MS } from '../src/status.js';
import { statusTargets } from '../build/targets.js';
import { checkAll, checkOne, pauseAfter, writeStatus } from '../../checker/check.mjs';

const NOW = Date.parse('2026-12-23T00:00:00Z');
const at = (minutes, up = true) => ({ up, checked: NOW - minutes * 60000 });

test('a fresh answer says up or down and how old it is', () => {
  assert.deepEqual(describe(at(3), NOW), { state: 'up', text: 'Up, checked 3 min ago' });
  assert.deepEqual(describe(at(3, false), NOW), { state: 'down', text: 'Down, checked 3 min ago' });
  assert.equal(describe(at(0.5), NOW).text, 'Up, checked just now');
});

test('older than 15 minutes is unknown, whichever it was', () => {
  assert.equal(STALE_MS, 15 * 60000);
  assert.equal(describe(at(15), NOW).state, 'up');
  assert.equal(describe(at(15.1), NOW).state, 'unknown');
  assert.deepEqual(describe(at(40, false), NOW), { state: 'unknown', text: 'Unknown, last checked 40 min ago' });
});

test('a check from the future is not believed, but a small clock difference is fine', () => {
  assert.equal(describe(at(-1), NOW).text, 'Up, checked just now');
  assert.equal(describe(at(-10), NOW).state, 'unknown');
});

test('no entry means nothing is shown', () => assert.equal(describe(undefined, NOW), null));

test('ago', () => assert.deepEqual([59, 60, 150, 3000].map((m) => ago(m * 60000)), ['59 min ago', '1 hour ago', '2 hours ago', '2 days ago']));

test('parsing keeps good entries and drops anything unclear', () => {
  const checked = new Date(NOW).toISOString();
  assert.deepEqual(parseStatus({ projects: { a: { up: true, checked }, b: { up: 'yes', checked }, c: { up: true }, d: null, e: { up: false, checked: 'soon' } } }),
    { a: { up: true, checked: NOW } });
  for (const bad of [null, 'up', {}, { projects: null }, { projects: {} }, []]) assert.equal(parseStatus(bad), null);
});

test('targets: the health address if there is one, else the site, and never GitHub', () => {
  assert.deepEqual(statusTargets([
    { id: 'site', url: 'https://a.example' },
    { id: 'api', url: 'https://github.com/x/api', health: 'https://api.example/healthz' },
    { id: 'code', url: 'https://github.com/x/code' },
  ]), { site: 'https://a.example', api: 'https://api.example/healthz' });
});

test('the checker: a failure is asked twice, no redirect followed, no hang', async (t) => {
  const hits = {};
  const server = http.createServer((req, res) => {
    hits[req.url] = (hits[req.url] || 0) + 1;
    if (req.url === '/slow') return; // never answers
    if (req.url === '/away') res.writeHead(302, { location: 'http://elsewhere.invalid/' });
    else if (req.url === '/within') res.writeHead(301, { location: '/ok' });
    else res.writeHead({ '/ok': 200, '/missing': 404 }[req.url] ?? 503);
    res.end('page');
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  t.after(() => { server.closeAllConnections(); server.close(); });
  const base = `http://127.0.0.1:${server.address().port}`;
  const closed = http.createServer(); // a port with nothing behind it
  await new Promise((r) => closed.listen(0, '127.0.0.1', r));
  const dead = `http://127.0.0.1:${closed.address().port}/`;
  await new Promise((r) => closed.close(r));

  const status = await checkAll({ ok: `${base}/ok`, missing: `${base}/missing`, broken: `${base}/broken`, away: `${base}/away`, within: `${base}/within`, slow: `${base}/slow`, dead }, { timeout: 300, retryAfter: 20 });
  const up = Object.fromEntries(Object.entries(status.projects).map(([id, p]) => [id, p.up]));
  assert.deepEqual(up, { ok: true, missing: false, broken: false, away: false, within: true, slow: false, dead: false });
  assert.equal(status.projects.slow.error, 'timeout');
  assert.equal(status.projects.dead.error, 'unreachable');
  assert.ok(status.projects.slow.ms < 2000);
  assert.deepEqual(hits, { '/ok': 1, '/missing': 2, '/broken': 2, '/away': 2, '/within': 1, '/slow': 2 });

  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'status-'));
  t.after(() => fs.rmSync(dir, { recursive: true }));
  await writeStatus(path.join(dir, 'status.json'), status);
  assert.deepEqual(fs.readdirSync(dir), ['status.json']);
  assert.equal(parseStatus(JSON.parse(fs.readFileSync(path.join(dir, 'status.json'), 'utf8'))).ok.up, true);
});

// A server that answers 502 to the first `failures` requests, then 200.
async function flaky(t, failures) {
  let hits = 0;
  const server = http.createServer((req, res) => { res.writeHead(++hits > failures ? 200 : 502); res.end(); });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  t.after(() => { server.closeAllConnections(); server.close(); });
  return { url: `http://127.0.0.1:${server.address().port}/`, hits: () => hits };
}

test('the checker: one failure then an answer is up', async (t) => {
  const site = await flaky(t, 1);
  const started = performance.now();
  const { projects } = await checkAll({ site: site.url }, { retryAfter: 100 });
  assert.equal(projects.site.up, true);
  assert.equal(projects.site.code, 200);
  assert.equal(site.hits(), 2);
  assert.ok(performance.now() - started >= 90, 'paused before asking again');
});

test('the checker: two failures are down, with no third try', async (t) => {
  const site = await flaky(t, 2);
  const { projects } = await checkAll({ site: site.url }, { retryAfter: 20 });
  assert.equal(projects.site.up, false);
  assert.equal(projects.site.code, 502);
  assert.equal(site.hits(), 2);
});

test('the next round comes sooner while anything is down', () => {
  const round = (...ups) => ({ projects: Object.fromEntries(ups.map((up, i) => [i, { up }])) });
  assert.equal(pauseAfter(round(true, true), 300), 300);
  assert.equal(pauseAfter(round(true, false), 300), 60);
  assert.equal(pauseAfter(round(false), 30), 30);
});

test('an address that is not a URL is down, not a crash', async () => assert.equal((await checkOne('nonsense')).up, false));
