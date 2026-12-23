// A small Markdown subset for the case studies: front matter, ## and ### headings, paragraphs,
// - and 1. lists, fenced code, | tables |, `code`, **bold**, *italic* and [links](url).
// Anything else comes out as plain text. A TODO(owner) note becomes a <mark>.
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const OPEN_MARKER = /TODO\(owner\)/;

export function frontMatter(text) {
  const m = text.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error('no front matter');
  const data = {};
  for (const line of m[1].split('\n').filter((l) => l.trim())) {
    const at = line.indexOf(':');
    if (at < 1) throw new Error(`front matter line is not "key: value": ${line}`);
    data[line.slice(0, at).trim()] = line.slice(at + 1).trim();
  }
  return { data, body: m[2] };
}

export function inline(text) {
  // Code first, so nothing inside it is read as Markdown.
  return text.split(/(`[^`]+`)/).map((part) => {
    if (/^`[^`]+`$/.test(part)) return `<code>${esc(part.slice(1, -1))}</code>`;
    return esc(part)
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (all, label, url) => (/^(https?:\/\/|\/|\.|#)/.test(url) ? `<a href="${url}">${label}</a>` : all))
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*\s][^*]*)\*/g, '<em>$1</em>');
  }).join('');
}

export const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const cells = (row) => row.trim().replace(/^\||\|$/g, '').split('|').map((c) => inline(c.trim()));
const STARTS = /^(#{2,3} |```|- |\d+\. |\|)/;

export function render(body) {
  const lines = body.replace(/\r\n/g, '\n').split('\n');
  const out = [];
  let i = 0;
  const take = (test) => { const got = []; while (i < lines.length && test(lines[i])) got.push(lines[i++]); return got; };
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }
    const h = line.match(/^(#{2,3}) (.+)$/);
    if (h) {
      out.push(`<h${h[1].length} id="${slug(h[2])}">${inline(h[2])}</h${h[1].length}>`);
      i++;
    } else if (line.startsWith('```')) {
      i++;
      const code = take((l) => !l.startsWith('```'));
      if (i >= lines.length) throw new Error('a code block is never closed');
      i++;
      // Focusable, so the keyboard can scroll a long line.
      out.push(`<pre tabindex="0"><code>${esc(code.join('\n'))}</code></pre>`);
    } else if (line.startsWith('|')) {
      const [head, rule, ...rows] = take((l) => l.startsWith('|'));
      if (!rule || !/^[|\s:-]+$/.test(rule)) throw new Error(`a table needs a |---| line under its heading: ${head}`);
      out.push('<div class="scroll" role="region" aria-label="Table" tabindex="0"><table><thead><tr>' + cells(head).map((c) => `<th scope="col">${c}</th>`).join('') +
        '</tr></thead><tbody>' + rows.map((r) => `<tr>${cells(r).map((c) => `<td>${c}</td>`).join('')}</tr>`).join('') + '</tbody></table></div>');
    } else if (/^(- |\d+\. )/.test(line)) {
      const tag = line.startsWith('- ') ? 'ul' : 'ol';
      const mark = tag === 'ul' ? /^- / : /^\d+\. /;
      const items = [];
      while (i < lines.length && mark.test(lines[i])) {
        const first = lines[i++].replace(mark, '');
        items.push([first, ...take((l) => /^ {2,}\S/.test(l)).map((l) => l.trim())].join(' '));
      }
      out.push(`<${tag}>${items.map((t) => `<li>${inline(t)}</li>`).join('')}</${tag}>`);
    } else {
      i++;
      const text = [line, ...take((l) => l.trim() && !STARTS.test(l))].join(' ');
      out.push(OPEN_MARKER.test(text) ? `<p><mark>${inline(text)}</mark></p>` : `<p>${inline(text)}</p>`);
    }
  }
  return out.join('\n');
}
