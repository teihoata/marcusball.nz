// Shared by the checks: which host serves which folder under sites/, read from the map in nginx.conf.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const sitesDir = path.join(root, 'sites');

// host -> folder name, e.g. 'squiggle.marcusball.nz' -> 'squiggle'
export const hosts = new Map(
  [...fs.readFileSync(path.join(root, 'nginx.conf'), 'utf8').matchAll(/^\s*([\w.-]+\.nz)\s+\/srv\/([\w-]+);/gm)]
    .map((m) => [m[1], m[2]]),
);
if (!hosts.size) throw new Error('No hosts found in the map in nginx.conf');

export const siteNames = fs.readdirSync(sitesDir, { withFileTypes: true })
  .filter((d) => d.isDirectory()).map((d) => d.name).sort();

// The folder's own host: the first one listed for it (so marcusball.nz, not www).
export const hostOf = (site) => [...hosts].find(([, dir]) => dir === site)?.[0];

// The game build is git-ignored and copied in by hand, so it may not be here.
export const gameBuild = path.join(sitesDir, 'capybara', 'play');

// Every .html file a site serves, as paths inside its folder: 'index.html', 'work/sable/index.html'.
export const pagesOf = (site) => fs.readdirSync(path.join(sitesDir, site), { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile() && f.name.endsWith('.html') && !(f.parentPath + path.sep).startsWith(gameBuild + path.sep))
  .map((f) => path.relative(path.join(sitesDir, site), path.join(f.parentPath, f.name)).split(path.sep).join('/')).sort();

const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", '#39': "'" };
const decode = (s) => s.replace(/&(amp|lt|gt|quot|apos|#39);/g, (_, e) => entities[e]);

// Every tag in the page as { name, attrs }, ignoring comments and the text inside <script> and <style>.
export function tags(html) {
  const markup = html.replace(/<!--[\s\S]*?-->/g, '').replace(/(<(script|style)\b[^>]*>)[\s\S]*?<\/\2>/gi, '$1');
  return [...markup.matchAll(/<([a-z][\w-]*)((?:\s+[^\s=>"']+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>"']+))?)*)\s*\/?>/gi)].map((m) => ({
    name: m[1].toLowerCase(),
    attrs: Object.fromEntries([...m[2].matchAll(/([^\s=>"']+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>"']+)))?/g)]
      .map((a) => [a[1].toLowerCase(), decode(a[2] ?? a[3] ?? a[4] ?? '')])),
  }));
}
