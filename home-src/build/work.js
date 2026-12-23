// Builds the case studies: work/<id>.md in, /work/<id>/index.html and the /work/ index out,
// plus the sitemap. Called from vite.config.js.
import fs from 'node:fs';
import path from 'node:path';
import { statusTargets } from './targets.js';
import { esc, frontMatter, render, OPEN_MARKER } from './markdown.js';

const ORIGIN = 'https://marcusball.nz';
const SECTIONS = ['The problem', 'Who it is for', 'What was built', 'Decisions', 'Where it stands'];

// Every study answers the same questions, so a missing one is a build error and not a gap on the page.
export function checkStudy(body, { draft }) {
  const problems = [];
  const text = body.replace(/^```[\s\S]*?^```$/gm, '');
  const found = [...text.matchAll(/^## (.+)$/gm)].map((m) => m[1]);
  if (found.join('|') !== SECTIONS.join('|')) problems.push(`sections are "${found.join(', ')}", expected "${SECTIONS.join(', ')}"`);
  const decisions = (text.split(/^## Decisions$/m)[1] || '').split(/^## /m)[0].split(/^### /m).slice(1);
  if (decisions.length < 2 || decisions.length > 3) problems.push(`has ${decisions.length} decisions, expected 2 or 3`);
  for (const d of decisions) if (!/^\*\*Trade-off:\*\* \S/m.test(d)) problems.push(`decision "${d.split('\n')[0]}" has no **Trade-off:** paragraph`);
  if (!draft && OPEN_MARKER.test(body)) problems.push('still has a TODO(owner) note, so it has to stay a draft');
  return problems;
}

export function loadStudies(dir, projects) {
  return projects.flatMap((p) => {
    const file = path.join(dir, `${p.id}.md`);
    if (!fs.existsSync(file)) {
      // No case study: no page and no link. Only one marked as published has to have one,
      // or the build would quietly drop a study the project list says is live.
      if (p.draft === false) throw new Error(`No case study for ${p.id}: expected ${file}`);
      return [];
    }
    let parsed;
    try { parsed = frontMatter(fs.readFileSync(file, 'utf8')); } catch (e) { throw new Error(`work/${p.id}.md: ${e.message}`); }
    const { data, body } = parsed;
    const draft = p.draft !== false; // forgetting the flag must not publish anything
    const problems = checkStudy(data.summary + '\n' + body, { draft });
    if (!data.summary) problems.push('has no summary');
    if (problems.length) throw new Error(`work/${p.id}.md:\n  ${problems.join('\n  ')}`);
    return [{ project: p, draft, summary: data.summary, html: render(body) }];
  });
}

// Empty and hidden until the page script has a real answer for it.
export const statusSpot = (id) => `<span class="status" data-status="${esc(id)}" hidden></span>`;
const statusNote = '<p class="note" data-status-note hidden>The up and down marks come from a checker on the same NAS as the sites. It cannot report its own outage: if the NAS is off, so is this page.</p>';

const isGitHub = (url) => /^https:\/\/github\.com\//.test(url);
function links(p) {
  const out = [];
  if (!isGitHub(p.url)) out.push([`Visit ${p.name}`, p.url]);
  if (p.extra) out.push([p.extra.label, p.extra.url]);
  const repo = p.repo || (isGitHub(p.url) ? p.url : '');
  if (repo) out.push(['Read the source on GitHub', repo]);
  return out;
}

const ICON = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%23a8341a'/%3E%3Cellipse cx='36' cy='39' rx='19' ry='18' fill='%235e1608'/%3E%3Ccircle cx='31' cy='31' r='19' fill='%23fbf1dc'/%3E%3Ccircle cx='24' cy='24' r='5' fill='%23fff'/%3E%3C/svg%3E`;

// `up` is the way back to the site root, so the pages work wherever the folder is served from.
function page({ title, desc, where, up, noindex, profile, assets, body }) {
  return `<!doctype html>
<html lang="en-NZ">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)} · ${esc(profile.name)}</title>
<meta name="description" content="${esc(desc)}">
${noindex ? '<meta name="robots" content="noindex">\n' : ''}<meta name="theme-color" content="#a8341a">
<meta name="color-scheme" content="only light">
<link rel="canonical" href="${ORIGIN}${where}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="${esc(profile.name)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${ORIGIN}${where}">
<meta property="og:locale" content="en_NZ">
<meta property="og:image" content="${ORIGIN}/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${ICON}">
${assets(up)}
</head>
<body data-up="${up}">
<a class="skip" href="#main">Skip to the content</a>
${body}
</body>
</html>
`;
}

function studyPage(study, next, ctx) {
  const p = study.project;
  const up = '../../';
  const body = `<header class="top">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="${up}">${esc(ctx.profile.name)}</a> <span aria-hidden="true">/</span> <a href="../">Case studies</a></nav>
  <div class="title">
    <span class="ball ball--${esc(p.ball)}" aria-hidden="true"></span>
    <div>
      <h1>${esc(p.name)}</h1>
      <p class="lead">${esc(study.summary)}</p>
      ${ctx.targets[p.id] ? statusSpot(p.id) : ''}
    </div>
  </div>
</header>
<main id="main" tabindex="-1">
${study.draft ? '<p class="draft">Draft. Nothing links here yet, and the marked notes are still to be answered.</p>\n' : ''}<article class="sheet">
${study.html}
<h2 id="links">Links</h2>
<ul class="links">${links(p).map(([label, url]) => `<li><a href="${esc(url)}">${esc(label)}</a></li>`).join('')}</ul>
</article>
${ctx.targets[p.id] ? statusNote : ''}
</main>
<footer class="end">
  ${next ? `<a href="../${esc(next.project.id)}/">Next: ${esc(next.project.name)} &rarr;</a>` : ''}
  <a href="../">All case studies</a>
</footer>`;
  return page({ ...ctx, title: `${p.name}: a case study`, desc: study.summary, where: `/work/${p.id}/`, up, noindex: study.draft, body });
}

function indexPage(live, ctx) {
  const up = '../';
  const title = 'Case studies';
  const desc = 'What each project is for, the decisions behind it, and what was given up to make them.';
  const body = `<header class="top">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="${up}">${esc(ctx.profile.name)}</a></nav>
  <h1>${title}</h1>
  <p class="lead">${desc}</p>
</header>
<main id="main" tabindex="-1">
<ol class="studies">
${live.map(({ project: p, summary }) => `<li>
  <span class="ball ball--${esc(p.ball)}" aria-hidden="true"></span>
  <div>
    <h2><a href="${esc(p.id)}/">${esc(p.name)}</a></h2>
    <p>${esc(summary)}</p>
    ${ctx.targets[p.id] ? statusSpot(p.id) : ''}
  </div>
</li>`).join('\n')}
</ol>
${statusNote}
</main>
<footer class="end"><a href="${up}">Back to the table</a></footer>`;
  return page({ ...ctx, title, desc, where: '/work/', up, body }).replace('content="article"', 'content="website"');
}

// Returns { 'work/index.html': html, ... }. `assets(up)` gives the <link> and <script> tags.
export function buildWork({ dir, profile, projects, assets }) {
  const studies = loadStudies(dir, projects);
  const live = studies.filter((s) => !s.draft);
  const ctx = { profile, assets, targets: statusTargets(projects) };
  const files = { 'work/index.html': indexPage(live, ctx) };
  for (const s of studies) {
    const at = live.indexOf(s);
    const next = live.length > 1 || at < 0 ? live[(at + 1) % live.length] : null;
    files[`work/${s.project.id}/index.html`] = studyPage(s, next, ctx);
  }
  const urls = ['/', '/work/', ...live.map((s) => `/work/${s.project.id}/`)];
  files['sitemap.xml'] = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map((u) => `  <url><loc>${ORIGIN}${u}</loc></url>\n`).join('') + '</urlset>\n';
  return files;
}
