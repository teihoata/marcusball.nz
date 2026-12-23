// The dots that say whether a project is up. The answers come from status.json, written every few
// minutes by checker/check.mjs. With no file, or one that makes no sense, nothing is shown at all.

export const STALE_MS = 15 * 60 * 1000;
const REFETCH_MS = 5 * 60 * 1000;
const AHEAD_MS = 2 * 60 * 1000; // allowed clock difference before a "future" check is distrusted

// Returns { id: { up, checked } } with checked in ms, or null when the file is not usable.
export function parseStatus(data) {
  if (!data || typeof data !== 'object' || !data.projects || typeof data.projects !== 'object') return null;
  const out = {};
  for (const [id, p] of Object.entries(data.projects)) {
    const checked = p && typeof p.checked === 'string' ? Date.parse(p.checked) : NaN;
    if (typeof (p && p.up) === 'boolean' && Number.isFinite(checked)) out[id] = { up: p.up, checked };
  }
  return Object.keys(out).length ? out : null;
}

export function ago(ms) {
  const min = Math.floor(ms / 60000);
  if (min < 1) return 'just now';
  if (min < 60) return `${min} min ago`;
  const h = Math.floor(min / 60);
  if (h < 48) return `${h} hour${h === 1 ? '' : 's'} ago`;
  return `${Math.floor(h / 24)} days ago`;
}

// An old answer is not an answer: past STALE_MS both up and down become unknown.
export function describe(entry, now) {
  if (!entry) return null;
  const age = now - entry.checked;
  if (age < -AHEAD_MS) return { state: 'unknown', text: 'Status unknown' };
  if (age > STALE_MS) return { state: 'unknown', text: `Unknown, last checked ${ago(age)}` };
  return { state: entry.up ? 'up' : 'down', text: `${entry.up ? 'Up' : 'Down'}, checked ${ago(Math.max(0, age))}` };
}

// Fills every <span data-status="id" hidden> on the page. `onChange` runs when a dot appears or changes.
export function showStatus(url, onChange = () => {}) {
  const spots = [...document.querySelectorAll('[data-status]')];
  if (!spots.length) return;
  let entries = null, clock = 0; // clock: how far the server's time is ahead of this device's
  function draw() {
    if (!entries) return;
    let changed = false;
    for (const el of spots) {
      const s = describe(entries[el.dataset.status], Date.now() + clock);
      if (!s) continue;
      if (!el.firstChild) el.innerHTML = '<i class="status__dot"></i><span class="status__txt"></span>';
      if (el.dataset.state !== s.state) { el.dataset.state = s.state; el.hidden = false; changed = true; }
      if (el.lastChild.textContent !== s.text) el.lastChild.textContent = s.text;
    }
    if (changed) {
      for (const n of document.querySelectorAll('[data-status-note]')) n.hidden = false;
      onChange();
    }
  }
  async function load() {
    try {
      const res = await fetch(url, { cache: 'no-cache' });
      if (!res.ok) return;
      const next = parseStatus(await res.json());
      if (!next) return;
      const served = Date.parse(res.headers.get('date') || '');
      clock = Number.isFinite(served) ? served - Date.now() : 0;
      entries = next;
    } catch (e) { /* no file: keep what is shown, which turns to unknown by itself */ }
    draw();
  }
  load();
  setInterval(draw, 30000);
  setInterval(() => { if (!document.hidden) load(); }, REFETCH_MS);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { draw(); load(); } });
}
