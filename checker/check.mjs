// Asks each project's public address whether it is up, every few minutes, and writes the answers to
// status.json for nginx to serve. It runs on the same NAS as the sites, so it cannot report that the
// NAS itself is off: the page treats an old file as "unknown" for that reason.
// usage: node check.mjs [--once]
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const TIMEOUT_MS = 10_000;

// One request, never retried and never redirected. A redirect that stays on the project's own host
// still means the project answered; one that leaves it (to a login page, say) does not.
export async function checkOne(url, { timeout = TIMEOUT_MS } = {}) {
  const started = performance.now();
  const took = () => Math.round(performance.now() - started);
  try {
    const res = await fetch(url, {
      redirect: 'manual',
      signal: AbortSignal.timeout(timeout),
      headers: { 'user-agent': 'marcusball.nz status check', 'cache-control': 'no-cache' },
    });
    const ms = took();
    await res.body?.cancel(); // only the answer matters, not the page
    let up = res.ok;
    if (res.status >= 300 && res.status < 400) {
      const to = res.headers.get('location');
      up = !!to && new URL(to, url).host === new URL(url).host;
    }
    return { up, ms, code: res.status };
  } catch (e) {
    return { up: false, ms: took(), error: e.name === 'TimeoutError' ? 'timeout' : 'unreachable' };
  }
}

// targets: { id: url }
export async function checkAll(targets, options) {
  const checked = new Date().toISOString();
  const results = await Promise.all(Object.entries(targets).map(async ([id, url]) => [id, { ...(await checkOne(url, options)), checked }]));
  return { checked, projects: Object.fromEntries(results) };
}

// Written beside the real file and moved into place, so nobody is ever served half of one.
export async function writeStatus(file, status) {
  const part = `${file}.part`;
  await fs.writeFile(part, JSON.stringify(status, null, 1) + '\n');
  await fs.rename(part, file);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const file = process.env.STATUS_FILE || '/status/status.json';
  const every = Math.max(60, Number(process.env.EVERY_SECONDS) || 300);
  const targets = JSON.parse(await fs.readFile(process.env.TARGETS_FILE || path.join(here, 'targets.json'), 'utf8'));
  for (;;) {
    try {
      const status = await checkAll(targets);
      await writeStatus(file, status);
      const down = Object.entries(status.projects).filter(([, p]) => !p.up).map(([id, p]) => `${id} (${p.code || p.error})`);
      console.log(`${status.checked} ${Object.keys(targets).length} checked, down: ${down.join(', ') || 'none'}`);
    } catch (e) {
      console.error('Could not write the status file:', e.message);
      if (process.argv.includes('--once')) process.exit(1);
    }
    if (process.argv.includes('--once')) break;
    await new Promise((r) => setTimeout(r, every * 1000));
  }
}
