import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { glyphSVG } from './src/glyphs.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Reads the CONFIG block at the top of src/main.js so the same copy is baked
// into the static HTML (which is what shows with no JS / no WebGL).
function loadConfig() {
  const src = fs.readFileSync(path.join(here, 'src/main.js'), 'utf8');
  const m = src.match(/CONFIG:START[^\n]*\n([\s\S]*?)\/\* ==== CONFIG:END/);
  if (!m) throw new Error('CONFIG block not found in src/main.js');
  const code = m[1].replace(/export\s+const/g, 'const');
  return new Function(code + '\nreturn { PROFILE, PROJECTS };')();
}

function staticContent() {
  return {
    name: 'static-content',
    transformIndexHtml(html) {
      const { PROFILE, PROJECTS } = loadConfig();
      const parts = PROFILE.name.trim().split(/\s+/);
      const last = parts.pop();
      const first = parts.join(' ');
      const glyphs =
        glyphSVG('B') + glyphSVG('A') + '<span class="brk"></span>' + glyphSVG('L') + glyphSVG('L') +
        '<span class="stop"><span class="stop__note">sink one here</span></span>';
      const roles = (PROFILE.roles || []).filter(Boolean);
      const links = (PROFILE.links || []).filter((l) => l && l.url);
      const about =
        (PROFILE.tagline ? `<p class="about__tag">${esc(PROFILE.tagline)}</p>` : '') +
        (PROFILE.bio ? `<p class="about__bio">${esc(PROFILE.bio)}</p>` : '') +
        (roles.length ? `<ul class="about__roles">${roles.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>` : '') +
        (links.length
          ? `<ul class="about__links">${links.map((l) => `<li><a href="${esc(l.url)}" rel="me noopener">${esc(l.label)}</a></li>`).join('')}</ul>`
          : '');
      const projects = PROJECTS.map((p, i) =>
        `<li class="proj proj--${esc(p.ball)}" data-id="${esc(p.id)}" data-ball="${esc(p.ball)}">` +
        `<span class="mark" aria-hidden="true"></span>` +
        `<a class="tag" href="${esc(p.url)}">` +
        `<span class="tag__no">No.${i + 1}</span> <span class="tag__name">${esc(p.name)}</span>` +
        `<span class="tag__desc">${esc(p.blurb)}</span>` +
        `<span class="tag__kind">${esc(p.material)}</span>` +
        `<span class="tag__go" aria-hidden="true">Visit &rarr;</span></a>` +
        (p.extra ? `<a class="tag__extra" href="${esc(p.extra.url)}">${esc(p.extra.label)} &rarr;</a>` : '') +
        `</li>`).join('\n      ');
      const desc = `${PROFILE.name}${PROFILE.location ? ', ' + PROFILE.location : ''}. ${PROFILE.bio || PROFILE.tagline || ''} ` +
        `Projects: ${PROJECTS.map((p) => p.name).join(', ')}.`;
      const map = {
        NAME: esc(PROFILE.name), FIRST: esc(first), LAST: esc(last), LOCATION: esc(PROFILE.location || ''),
        DESC: esc(desc.replace(/\s+/g, ' ').trim()), GLYPHS: glyphs, ABOUT: about, PROJECTS: projects,
      };
      return html.replace(/\{\{(\w+)\}\}/g, (all, k) => (k in map ? map[k] : all));
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [staticContent()],
  build: {
    outDir: '../sites/home',
    emptyOutDir: false, // sites/home/desktop.html must survive; scripts/clean.mjs clears assets/ only
    assetsDir: 'assets',
    target: 'es2019',
    chunkSizeWarningLimit: 900,
  },
});
