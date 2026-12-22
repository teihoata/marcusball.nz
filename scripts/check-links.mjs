// Fails when a page under sites/ links to something of ours that does not exist: a file, a
// #section, or one of our other sites (matched to its folder through the host map in nginx.conf).
// Pages elsewhere on the web are not fetched.
// usage: node scripts/check-links.mjs
import fs from 'node:fs';
import path from 'node:path';
import { sitesDir, siteNames, hosts, hostOf, tags } from './sites.mjs';

// The game build is git-ignored and copied in by hand, so it may not be here.
const SKIP = path.join(sitesDir, 'capybara', 'play');
// Served by their own apps through the tunnel, not from sites/.
const ELSEWHERE = new Set(['sable.marcusball.nz', 'madefortheday.marcusball.nz']);

const ids = new Map();
const idsIn = (file) => {
  if (!ids.has(file)) ids.set(file, new Set(tags(fs.readFileSync(file, 'utf8')).flatMap((t) => [t.attrs.id, t.attrs.name]).filter(Boolean)));
  return ids.get(file);
};

// Returns why the link is broken, 'skipped' when it isn't ours to check, or null when it is fine.
function check(value, pageUrl) {
  let url;
  try { url = new URL(value, pageUrl); } catch { return 'is not a valid URL'; }
  if (!/^https?:$/.test(url.protocol) || ELSEWHERE.has(url.hostname)) return 'skipped';
  const site = hosts.get(url.hostname);
  if (!site) return /(^|\.)marcusball\.nz$/.test(url.hostname) ? `no site is served at ${url.hostname}` : 'skipped';

  let file = path.join(sitesDir, site, decodeURIComponent(url.pathname));
  if (file === SKIP || file.startsWith(SKIP + path.sep)) return 'skipped';
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  const shown = path.relative(path.dirname(sitesDir), file);
  if (!fs.existsSync(file)) return `${shown} does not exist`;
  const id = decodeURIComponent(url.hash.slice(1));
  if (id && id !== 'top' && file.endsWith('.html') && !idsIn(file).has(id)) return `${shown} has no #${id}`;
  return null;
}

let checked = 0, skipped = 0, broken = 0;
for (const site of siteNames) {
  for (const page of fs.readdirSync(path.join(sitesDir, site)).filter((f) => f.endsWith('.html')).sort()) {
    const pageUrl = `https://${hostOf(site)}/${page}`;
    for (const { name, attrs } of tags(fs.readFileSync(path.join(sitesDir, site, page), 'utf8'))) {
      for (const attr of ['href', 'src']) {
        if (attrs[attr] === undefined) continue;
        const problem = check(attrs[attr], pageUrl);
        if (problem === 'skipped') { skipped++; continue; }
        checked++;
        if (!problem) continue;
        broken++;
        console.log(`FAIL sites/${site}/${page}: <${name} ${attr}="${attrs[attr]}"> ${problem}`);
      }
    }
  }
}
console.log(`${checked} links checked, ${broken} broken (${skipped} to other places or the game build not checked)`);
process.exit(broken ? 1 : 0);
