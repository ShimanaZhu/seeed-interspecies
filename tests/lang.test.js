// Default language: ?lang= > saved choice > browser languages > English; static HTML is English.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { detectLang, STORAGE_KEY } from '../src/i18n/detect.js';
import { staticEnglish } from '../src/i18n/static-en.js';

const pick = (opts) => detectLang(opts);

test('browser languages pick the first supported language, else English', () => {
  assert.deepEqual(pick({ languages: ['zh-CN', 'en'] }), { lang: 'zh', explicit: false });
  assert.deepEqual(pick({ languages: ['zh-TW'] }), { lang: 'zh', explicit: false });
  assert.deepEqual(pick({ languages: ['en-US', 'zh-CN'] }), { lang: 'en', explicit: false });
  assert.deepEqual(pick({ languages: ['fr-FR'] }), { lang: 'en', explicit: false });
  assert.deepEqual(pick({ languages: ['fr-FR', 'zh-CN', 'en'] }), { lang: 'zh', explicit: false });
  assert.deepEqual(pick({ languages: [] }), { lang: 'en', explicit: false });
});

test('a saved choice beats the browser, and ?lang= beats both', () => {
  assert.deepEqual(pick({ saved: 'en', languages: ['zh-CN'] }), { lang: 'en', explicit: true });
  assert.deepEqual(pick({ saved: 'zh', languages: ['en-US'] }), { lang: 'zh', explicit: true });
  assert.deepEqual(pick({ search: '?lang=en', saved: 'zh', languages: ['zh-CN'] }), { lang: 'en', explicit: true });
  assert.deepEqual(pick({ search: '?lang=zh', languages: ['en-US'] }), { lang: 'zh', explicit: true });
  assert.deepEqual(pick({ search: '?lang=fr', languages: ['en-US'] }), { lang: 'en', explicit: false });
  assert.deepEqual(pick({ saved: 'fr', languages: ['zh-HK'] }), { lang: 'zh', explicit: false });
});

test('the old storage key is no longer read', () => {
  assert.notEqual(STORAGE_KEY, 'interspecies-lang');
  for (const path of ['src/i18n/i18n.js', 'src/layouts/BaseLayout.astro']) {
    assert.ok(!readFileSync(path, 'utf8').includes("'interspecies-lang'"), path);
  }
});

test('static HTML is English: content, nested markup, attributes, title and meta', () => {
  const html = '<html lang="en"><head><title data-en="Hardware" data-zh="硬件">硬件</title>'
    + '<meta property="og:title" content="硬件" data-content-en="Hardware" data-content-zh="硬件"></head><body>'
    + '<h1 data-en="Sensing nodes for the &lt;span class=&quot;x&quot;&gt;Internet&lt;/span&gt;" data-zh="节点">节点</h1>'
    + '<p data-en="Tom &amp; Jerry (<10s)" data-zh="猫和老鼠"><span data-en="inner" data-zh="内">内</span>猫</p>'
    + '<button aria-label="关闭" data-aria-label-en="Close" data-aria-label-zh="关闭">×</button>'
    + '<input placeholder="搜索" data-placeholder-en="Search" data-placeholder-zh="搜索">'
    + '<a href="/x" title="a > b">keep</a><img alt="鸟" data-alt-en="Bird" data-alt-zh="鸟"><br></body></html>';
  const out = staticEnglish(html);
  assert.ok(out.includes('<title data-en="Hardware" data-zh="硬件">Hardware</title>'));
  assert.ok(out.includes('content="Hardware" data-content-en="Hardware"'));
  assert.ok(out.includes('<span class="x">Internet</span></h1>'));
  assert.ok(out.includes('>Tom & Jerry (<10s)</p>'));
  assert.ok(out.includes('aria-label="Close"') && out.includes('placeholder="Search"') && out.includes('alt="Bird"'));
  assert.ok(out.includes('<a href="/x" title="a > b">keep</a>'));
  assert.ok(!/[\u4e00-\u9fff]/.test(out.replace(/data-[\w-]*zh="[^"]*"/g, '')), out);
});

test('BaseLayout ships English static markup and an early language script', () => {
  const layout = readFileSync('src/layouts/BaseLayout.astro', 'utf8');
  assert.match(layout, /<html lang="en">/);
  assert.match(layout, /<title data-en=\{t\.en\} data-zh=\{t\.zh\}>\{t\.en\}<\/title>/);
  assert.match(layout, /html\.i18n-pending body\{visibility:hidden\}/);
  assert.ok(layout.indexOf('set:html={earlyLang}') < layout.indexOf('<body'));
});
