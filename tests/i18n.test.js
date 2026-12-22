// Guards for the zh/en switch (src/i18n/i18n.js): no Chinese attribute or page title without an English counterpart.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const ZH = /[\u4e00-\u9fff]/;
const SWAPPED = ['aria-label', 'alt', 'title', 'placeholder', 'content'];
const LAYOUTS = ['BaseLayout', 'DocsLayout'];

const files = (dir) => readdirSync(dir).flatMap(name => {
  const path = join(dir, name);
  return statSync(path).isDirectory() ? files(path) : path.endsWith('.astro') ? [path] : [];
});
const SOURCES = files('src').map(path => ({ path, text: readFileSync(path, 'utf8') }));

// The whole opening tag around index i: from its "<name" to the ">" outside quotes and {} expressions.
function tagAround(text, i) {
  let start = i;
  while (start > 0 && !(text[start] === '<' && /[A-Za-z]/.test(text[start + 1] || ''))) start--;
  let depth = 0, quote = null;
  for (let j = start + 1; j < text.length; j++) {
    const c = text[j];
    if (quote) { if (c === quote && text[j - 1] !== '\\') quote = null; continue; }
    if (c === '"' || c === "'" || c === '`') quote = c;
    else if (c === '{') depth++;
    else if (c === '}') depth--;
    else if (c === '>' && depth === 0) return { name: text.slice(start + 1).match(/^[\w.-]+/)[0], body: text.slice(start, j + 1) };
  }
  return { name: '', body: text.slice(start) };
}

const line = (text, i) => text.slice(0, i).split('\n').length;

test('Chinese attribute text always has an English counterpart', () => {
  const missing = [];
  for (const { path, text } of SOURCES) {
    for (const m of text.matchAll(/\s(aria-label|alt|title|placeholder|content)="([^"]*)"/g)) {
      const [, attr, value] = m;
      if (!ZH.test(value)) continue;
      const tag = tagAround(text, m.index);
      if (LAYOUTS.includes(tag.name) && attr === 'title') continue; // checked in the next test
      if (/^[A-Z]/.test(tag.name)) continue; // component props, not DOM attributes
      if (!SWAPPED.includes(attr) || !tag.body.includes(`data-${attr}-en=`)) missing.push(`${path}:${line(text, m.index)} ${attr}="${value}"`);
      else if (value.includes(' / ')) missing.push(`${path}:${line(text, m.index)} ${attr}="${value}" mixes both languages`);
    }
  }
  assert.deepEqual(missing, []);
});

test('page titles and descriptions passed to layouts carry both languages', () => {
  const bad = [];
  for (const { path, text } of SOURCES) {
    for (const m of text.matchAll(/<(BaseLayout|DocsLayout)\b/g)) {
      const tag = tagAround(text, m.index + 1).body;
      for (const attr of ['title', 'description']) {
        const value = tag.match(new RegExp(`\\s${attr}=("[^"]*"|\\{\`[^\`]*\`\\})`));
        if (value && ZH.test(value[1])) bad.push(`${path}:${line(text, m.index)} ${attr}=${value[1]}`);
      }
    }
  }
  assert.deepEqual(bad, []);
});

test('BaseLayout rejects a Chinese string title and renders a switchable <title>', () => {
  const layout = readFileSync('src/layouts/BaseLayout.astro', 'utf8');
  assert.match(layout, /throw new Error\(`BaseLayout \$\{name\} needs \{ en, zh \}/);
  assert.match(layout, /<title data-en=\{t\.en\} data-zh=\{t\.zh\}>/);
  const i18n = readFileSync('src/i18n/i18n.js', 'utf8');
  for (const attr of SWAPPED) assert.ok(i18n.includes(`'${attr}'`), `i18n.js swaps ${attr}`);
});
