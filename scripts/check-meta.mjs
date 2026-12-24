// Fails when any page a site serves would share as a bare link: a missing tag, a wrong URL,
// or a share picture that is missing or not 1200x630.
// usage: node scripts/check-meta.mjs
import fs from 'node:fs';
import path from 'node:path';
import { sitesDir, siteNames, hostOf, tags, pagesOf } from './sites.mjs';

const WIDTH = 1200;
const HEIGHT = 630;
// Pages nobody shares a link to, so they need no card. Paths inside a site's folder.
const SKIP = new Set([
  '404.html', // the "not found" page, only ever served in place of a missing address
]);

// Width and height from a PNG or JPEG header.
function imageSize(file) {
  const b = fs.readFileSync(file);
  if (b.length > 24 && b.toString('latin1', 1, 4) === 'PNG') return [b.readUInt32BE(16), b.readUInt32BE(20)];
  if (b[0] === 0xff && b[1] === 0xd8) {
    for (let i = 2; i + 9 < b.length; i += 2 + b.readUInt16BE(i + 2)) {
      while (b[i + 1] === 0xff) i++; // padding before a marker
      const marker = b[i + 1];
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
    }
  }
  return null;
}

function check(site, page) {
  const host = hostOf(site);
  if (!host) return ['has no host in nginx.conf'];
  const file = path.join(sitesDir, site, page);
  if (!fs.existsSync(file)) return ['has no index.html'];
  const html = fs.readFileSync(file, 'utf8');
  const all = tags(html);
  const meta = (key) => all.find((t) => t.name === 'meta' && (t.attrs.property ?? t.attrs.name) === key)?.attrs.content?.trim();
  const link = (rel) => all.find((t) => t.name === 'link' && t.attrs.rel?.split(/\s+/).includes(rel))?.attrs.href?.trim();
  const problems = [];
  const need = (label, value, expected) => {
    if (!value) problems.push(`missing ${label}`);
    else if (expected && value !== expected) problems.push(`${label} is ${value}, expected ${expected}`);
  };

  const home = `https://${host}/`;
  const own = home + page.replace(/index\.html$/, '');
  need('<title>', html.match(/<title>([^<]*)<\/title>/)?.[1].trim());
  for (const key of ['description', 'og:title', 'og:description', 'og:type']) need(key, meta(key));
  need('og:url', meta('og:url'), own);
  need('canonical', link('canonical'), own);
  need('twitter:card', meta('twitter:card'), 'summary_large_image');
  need('icon', link('icon'));

  const image = meta('og:image');
  need('og:image', image);
  if (image) {
    if (!image.startsWith(home)) problems.push(`og:image is ${image}, expected it under ${home}`);
    else {
      const name = decodeURIComponent(new URL(image).pathname.slice(1));
      const file = path.join(sitesDir, site, name);
      const size = fs.existsSync(file) ? imageSize(file) : undefined;
      if (size === undefined) problems.push(`og:image file sites/${site}/${name} does not exist`);
      else if (!size) problems.push(`og:image file sites/${site}/${name} is not a PNG or JPEG`);
      else if (size[0] !== WIDTH || size[1] !== HEIGHT) problems.push(`og:image file sites/${site}/${name} is ${size.join('x')}, expected ${WIDTH}x${HEIGHT}`);
    }
  }
  return problems;
}

let failed = 0, checked = 0;
for (const site of siteNames) {
  for (const page of new Set(['index.html', ...pagesOf(site)])) { // every site must have a front page
    if (SKIP.has(page)) continue;
    const problems = check(site, page);
    checked++;
    if (problems.length) failed++;
    console.log(`${problems.length ? 'FAIL' : 'ok  '} ${site}${page === 'index.html' ? '' : '/' + page.replace(/index\.html$/, '')}`);
    for (const p of problems) console.log(`       ${p}`);
  }
}
console.log(failed ? `\n${failed} of ${checked} pages have problems` : `\nAll ${checked} pages have a full share card`);
process.exit(failed ? 1 : 0);
