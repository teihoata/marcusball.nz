import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { frontMatter, inline, render } from '../build/markdown.js';
import { buildWork, checkStudy } from '../build/work.js';

const BODY = `## The problem
Words.
## Who it is for
Words.
## What was built
Words.
## Decisions
### One
Why.

**Trade-off:** cost.
### Two
Why.

**Trade-off:** cost.
## Where it stands
Words.
`;

test('inline text is escaped, and Markdown inside code is left alone', () => {
  assert.equal(inline('a < b & **c** *d*'), 'a &lt; b &amp; <strong>c</strong> <em>d</em>');
  assert.equal(inline('`**x** <y>`'), '<code>**x** &lt;y&gt;</code>');
  assert.equal(inline('[a](https://x.nz)'), '<a href="https://x.nz">a</a>');
  assert.equal(inline('[a](javascript:alert)'), '[a](javascript:alert)');
});

test('blocks: lists, code, tables and wrapped paragraphs', () => {
  assert.equal(render('one\ntwo\n\n- a\n  more\n- b'), '<p>one two</p>\n<ul><li>a more</li><li>b</li></ul>');
  assert.equal(render('```\n## not a heading <b>\n```'), '<pre tabindex="0"><code>## not a heading &lt;b&gt;</code></pre>');
  assert.match(render('| A | B |\n|---|---|\n| 1 | 2 |'), /class="scroll".*<th scope="col">A<\/th>.*<td>2<\/td>/);
  assert.throws(() => render('```\nnever closed'), /never closed/);
});

test('front matter needs key: value lines', () => {
  assert.deepEqual(frontMatter('---\nsummary: a: b\n---\nbody').data, { summary: 'a: b' });
  assert.throws(() => frontMatter('no front matter'));
});

test('a study must have every section and a trade-off for each decision', () => {
  assert.deepEqual(checkStudy(BODY, { draft: false }), []);
  assert.match(checkStudy(BODY.replace('## Where it stands\n', ''), { draft: false })[0], /sections are/);
  assert.match(checkStudy(BODY.replace('**Trade-off:** cost.', ''), { draft: false })[0], /"One" has no/);
});

test('an open TODO(owner) note only builds as a draft', () => {
  const open = BODY + '\nTODO(owner): a number.\n';
  assert.equal(checkStudy(open, { draft: true }).length, 0);
  assert.match(checkStudy(open, { draft: false })[0], /stay a draft/);
});

test('a project with no case study gets no page and no link, but a published one must have it', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'studies-'));
  t.after(() => fs.rmSync(dir, { recursive: true }));
  fs.writeFileSync(path.join(dir, 'live.md'), `---\nsummary: About live.\n---\n${BODY}`);
  const project = (id, extra) => ({ id, ball: 'clay', name: id, url: `https://${id}.example`, ...extra });
  const build = (projects) => buildWork({ dir, profile: { name: 'Someone' }, assets: () => '', projects });
  const files = build([project('live', { draft: false }), project('unmarked'), project('draftonly', { draft: true })]);
  assert.ok(files['work/live/index.html']);
  for (const id of ['unmarked', 'draftonly']) {
    assert.equal(files[`work/${id}/index.html`], undefined);
    for (const f of ['work/index.html', 'sitemap.xml']) assert.ok(!files[f].includes(id), `${f} mentions ${id}`);
  }
  assert.throws(() => build([project('gone', { draft: false })]), /No case study for gone/);
});

test('drafts are built, but only published studies are linked or in the sitemap', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'studies-'));
  t.after(() => fs.rmSync(dir, { recursive: true }));
  for (const id of ['live', 'unready', 'unmarked']) fs.writeFileSync(path.join(dir, `${id}.md`), `---\nsummary: About ${id}.\n---\n${BODY}`);
  const project = (id, extra) => ({ id, ball: 'clay', name: id, url: `https://${id}.example`, ...extra });
  const files = buildWork({
    dir, profile: { name: 'Someone' }, assets: () => '',
    projects: [project('live', { draft: false }), project('unready', { draft: true, repo: 'https://github.com/a/b' }), project('unmarked')],
  });
  for (const id of ['unready', 'unmarked']) {
    assert.match(files[`work/${id}/index.html`], /noindex/);
    for (const f of ['work/index.html', 'work/live/index.html', 'sitemap.xml']) assert.ok(!files[f].includes(id), `${f} mentions ${id}`);
  }
  assert.ok(!files['work/live/index.html'].includes('github.com'), 'no repo, no repo link');
  assert.match(files['work/unready/index.html'], /github\.com\/a\/b/);
  assert.match(files['sitemap.xml'], /\/work\/live\//);
});
