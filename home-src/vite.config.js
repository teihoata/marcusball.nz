import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { glyphSVG } from './src/glyphs.js';
import { esc } from './build/markdown.js';
import { statusTargets } from './build/targets.js';
import { buildWork, statusSpot } from './build/work.js';

const here = path.dirname(fileURLToPath(import.meta.url));

// Reads the CONFIG block at the top of src/main.js so the same copy is baked
// into the static HTML (which is what shows with no JS / no WebGL).
function loadConfig() {
  const src = fs.readFileSync(path.join(here, 'src/main.js'), 'utf8');
  const m = src.match(/CONFIG:START[^\n]*\n([\s\S]*?)\/\* ==== CONFIG:END/);
  if (!m) throw new Error('CONFIG block not found in src/main.js');
  const code = m[1].replace(/export\s+const/g, 'const');
  return new Function(code + '\nreturn { PROFILE, PROJECTS, RACKS };')();
}

function staticContent() {
  return {
    name: 'static-content',
    transformIndexHtml(html) {
      const { PROFILE, PROJECTS, RACKS } = loadConfig();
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
      const targets = statusTargets(PROJECTS);
      const indexOf = Object.fromEntries(PROJECTS.map((p, i) => [p.id, i]));
      const projects = PROJECTS.map((p, i) =>
        `<li class="proj proj--${esc(p.ball)}" data-id="${esc(p.id)}" data-ball="${esc(p.ball)}">` +
        `<span class="mark" aria-hidden="true"></span>` +
        `<a class="tag" href="${esc(p.url)}">` +
        `<span class="tag__no">No.${i + 1}</span> <span class="tag__name">${esc(p.name)}</span>` +
        (targets[p.id] ? statusSpot(p.id) : '') +
        `<span class="tag__desc">${esc(p.blurb)}</span>` +
        `<span class="tag__kind">${esc(p.material)}</span>` +
        `<span class="tag__go" aria-hidden="true">Visit &rarr;</span></a>` +
        (p.extra ? `<a class="tag__extra" href="${esc(p.extra.url)}">${esc(p.extra.label)} &rarr;</a>` : '') +
        (p.draft === false ? `<a class="tag__extra tag__study" href="work/${esc(p.id)}/">Read the case study<span class="sr"> on ${esc(p.name)}</span> &rarr;</a>` : '') +
        `</li>`).join('\n      ');
      // The plain list: grouped by rack, shown with no JavaScript and opened from "All projects".
      const byId = Object.fromEntries(PROJECTS.map((p) => [p.id, p]));
      const allProjects = RACKS.map((rack) =>
        `<div class="all__group" data-rack="${esc(rack.id)}">` +
        `<h3>${esc(rack.name)}</h3><ul>` +
        rack.projects.map((id) => {
          const p = byId[id];
          if (!p) return '';
          const n = indexOf[id] + 1;
          return `<li class="all__item proj--${esc(p.ball)}" data-id="${esc(p.id)}">` +
            `<span class="all__dot ball ball--${esc(p.ball)}" aria-hidden="true"></span>` +
            `<div class="all__body"><a class="all__link" href="${esc(p.url)}"><span class="all__no">No.${n}</span> <span class="all__name">${esc(p.name)}</span></a>` +
            (targets[p.id] ? statusSpot(p.id) : '') +
            `<span class="all__desc">${esc(p.blurb)}</span>` +
            `<span class="all__kind">${esc(p.material)}</span>` +
            (p.extra ? `<a class="tag__extra" href="${esc(p.extra.url)}">${esc(p.extra.label)} &rarr;</a>` : '') +
            (p.draft === false ? `<a class="tag__extra tag__study" href="work/${esc(p.id)}/">Read the case study<span class="sr"> on ${esc(p.name)}</span> &rarr;</a>` : '') +
            `</div></li>`;
        }).join('') +
        `</ul></div>`).join('\n      ');
      const desc = `${PROFILE.name}${PROFILE.location ? ', ' + PROFILE.location : ''}. ${PROFILE.bio || PROFILE.tagline || ''} ` +
        `Projects: ${PROJECTS.map((p) => p.name).join(', ')}.`;
      const map = {
        NAME: esc(PROFILE.name), FIRST: esc(first), LAST: esc(last), LOCATION: esc(PROFILE.location || ''),
        DESC: esc(desc.replace(/\s+/g, ' ').trim()), GLYPHS: glyphs, ABOUT: about, PROJECTS: projects, ALL_PROJECTS: allProjects,
      };
      return html.replace(/\{\{(\w+)\}\}/g, (all, k) => (k in map ? map[k] : all));
    },
  };
}

// The case studies: plain pages rendered from work/*.md, sharing one hashed stylesheet.
function caseStudies() {
  const build = (assets) => {
    const { PROFILE, PROJECTS } = loadConfig();
    return buildWork({ dir: path.join(here, 'work'), profile: PROFILE, projects: PROJECTS, assets });
  };
  return {
    name: 'case-studies',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = req.url.split('?')[0];
        if (!/^\/(work\/|sitemap\.xml$)/.test(url)) return next();
        try {
          const html = build(() => '<link rel="stylesheet" href="/src/work.css">\n<script type="module" src="/src/work.js"></script>')[url.slice(1).replace(/\/$/, '/index.html')];
          if (!html) return next();
          res.setHeader('content-type', url.endsWith('.xml') ? 'application/xml' : 'text/html');
          res.end(html);
        } catch (e) { next(e); }
      });
    },
    generateBundle(_, bundle) {
      const css = Object.values(bundle).find((f) => f.type === 'asset' && /^assets\/work-[^/]*\.css$/.test(f.fileName));
      const js = Object.values(bundle).find((f) => f.type === 'chunk' && f.isEntry && f.facadeModuleId === path.join(here, 'src/work.js'));
      if (!css || !js) this.error('The case studies stylesheet or script is missing from the bundle');
      const files = build((up) => `<link rel="stylesheet" href="${up}${css.fileName}">\n<script type="module" src="${up}${js.fileName}"></script>`);
      for (const [fileName, source] of Object.entries(files)) this.emitFile({ type: 'asset', fileName, source });
    },
    // The status checker runs in its own container with no build step, so it gets a plain list.
    writeBundle() {
      fs.writeFileSync(path.join(here, '../checker/targets.json'), JSON.stringify(statusTargets(loadConfig().PROJECTS), null, 2) + '\n');
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [staticContent(), caseStudies()],
  build: {
    rollupOptions: { input: { index: path.join(here, 'index.html'), work: path.join(here, 'src/work.css'), 'work-status': path.join(here, 'src/work.js') } },
    outDir: '../sites/home',
    emptyOutDir: false, // sites/home/desktop.html must survive; scripts/clean.mjs clears assets/ and work/ only
    assetsDir: 'assets',
    target: 'es2019',
    chunkSizeWarningLimit: 900,
  },
});
