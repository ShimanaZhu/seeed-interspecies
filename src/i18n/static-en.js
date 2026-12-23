/**
 * Build-time English for static HTML (used by src/middleware.js), so crawlers, link previews and visitors
 * without JavaScript get English. It applies what i18n.js does for 'en' at runtime:
 *  - an element with data-en gets that value as its content (HTML when it contains "<" or "&", as in i18n.js);
 *  - an attribute with data-<attr>-en (aria-label, alt, title, placeholder, content) gets the English value.
 * Content inside an element that is itself replaced is dropped, as it is at runtime.
 */
const SWAPPED_ATTRS = ['aria-label', 'alt', 'title', 'placeholder', 'content'];
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const RAW = new Set(['script', 'style', 'textarea', 'title']);

const decode = (s) => s
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
  .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const escapeText = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escapeAttr = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const asContent = (raw) => { const v = decode(raw); return v.includes('<') || v.includes('&') ? v : escapeText(v); };

// Parse attributes of an opening tag body (between "<name" and ">"), honouring quotes.
function attrs(body) {
  const out = new Map();
  const re = /([^\s"'=<>\/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let m;
  while ((m = re.exec(body))) out.set(m[1].toLowerCase(), m[2] ?? m[3] ?? m[4] ?? '');
  return out;
}

// Find the end of a tag starting at i ("<"), skipping ">" inside quoted attribute values.
function tagEnd(html, i) {
  let quote = null;
  for (let j = i + 1; j < html.length; j++) {
    const c = html[j];
    if (quote) { if (c === quote) quote = null; }
    else if (c === '"' || c === "'") quote = c;
    else if (c === '>') return j;
  }
  return html.length - 1;
}

function rewriteTag(tag, a) {
  let out = tag;
  for (const attr of SWAPPED_ATTRS) {
    if (!a.has(`data-${attr}-en`)) continue;
    const value = escapeAttr(decode(a.get(`data-${attr}-en`)));
    const re = new RegExp(`(\\s${attr}=)("[^"]*"|'[^']*')`);
    out = re.test(out) ? out.replace(re, `$1"${value}"`) : out.replace(/^<([\w-]+)/, `<$1 ${attr}="${value}"`);
  }
  return out;
}

export function staticEnglish(html) {
  const edits = []; // { start, end, text }
  const stack = [];
  let i = 0;
  while ((i = html.indexOf('<', i)) >= 0) {
    if (html.startsWith('<!--', i)) { const e = html.indexOf('-->', i + 4); i = e < 0 ? html.length : e + 3; continue; }
    if (html[i + 1] === '!' || html[i + 1] === '?') { i = tagEnd(html, i) + 1; continue; }
    if (html[i + 1] === '/') {
      const end = html.indexOf('>', i);
      const name = html.slice(i + 2, end).trim().toLowerCase();
      const k = stack.map(s => s.name).lastIndexOf(name);
      if (k >= 0) {
        const el = stack[k];
        stack.length = k;
        if (el.en !== undefined) edits.push({ start: el.contentStart, end: i, text: asContent(el.en) });
      }
      i = end + 1;
      continue;
    }
    const nameMatch = /^<([a-zA-Z][\w-]*)/.exec(html.slice(i, i + 64));
    if (!nameMatch) { i++; continue; }
    const name = nameMatch[1].toLowerCase();
    const end = tagEnd(html, i);
    const tag = html.slice(i, end + 1);
    const a = attrs(tag.slice(nameMatch[0].length, -1));
    if (SWAPPED_ATTRS.some(attr => a.has(`data-${attr}-en`))) {
      const next = rewriteTag(tag, a);
      if (next !== tag) edits.push({ start: i, end: end + 1, text: next });
    }
    const selfClosing = VOID.has(name) || tag.endsWith('/>');
    if (RAW.has(name)) {
      const close = html.toLowerCase().indexOf(`</${name}`, end + 1);
      const stop = close < 0 ? html.length : close;
      if (a.has('data-en')) edits.push({ start: end + 1, end: stop, text: name === 'title' ? escapeText(decode(a.get('data-en'))) : asContent(a.get('data-en')) });
      i = stop;
      continue;
    }
    if (!selfClosing) stack.push({ name, contentStart: end + 1, en: a.has('data-en') ? a.get('data-en') : undefined });
    i = end + 1;
  }
  // Apply outermost edits only: an edit inside replaced content is dropped.
  edits.sort((x, y) => x.start - y.start || y.end - x.end);
  let out = '', pos = 0;
  for (const e of edits) {
    if (e.start < pos) continue;
    out += html.slice(pos, e.start) + e.text;
    pos = e.end;
  }
  return out + html.slice(pos);
}
