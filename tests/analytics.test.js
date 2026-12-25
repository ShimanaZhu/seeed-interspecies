import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { JOIN_REQUESTS } from '../src/data/join.js';

const layout = readFileSync('src/layouts/BaseLayout.astro', 'utf8');
const bootstrap = layout.match(/<script is:inline define:vars=[^>]+>([\s\S]*?)<\/script>/)[1];
const analytics = readFileSync('src/scripts/analytics.js', 'utf8')
  .replace('import.meta.env.BASE_URL', "'/'")
  .replace('export function track', 'function track');
const siteHost = 'opendatalogger.tech';

function page(path, contentGroup = 'home', host = siteHost) {
  const listeners = {};
  const scripts = [];
  const location = new URL(path, 'https://' + host);
  const window = { __odlLang: { lang: 'zh' }, addEventListener() {} };
  const document = {
    referrer: 'https://example.org/path?q=private#private',
    title: 'English',
    head: { appendChild: script => scripts.push(script) },
    createElement: () => ({}),
    querySelector: () => ({ dataset: { zh: '中文', en: 'English' } }),
    querySelectorAll: () => [],
    getElementById: id => id === 'main',
    addEventListener: (type, handle) => { listeners[type] = handle; },
  };
  class Element {}
  class HTMLAnchorElement extends Element {}
  const context = { window, location, document, contentGroup, siteHost, URL, URLSearchParams, Element, HTMLAnchorElement, requestAnimationFrame() {} };
  runInNewContext('(() => {' + bootstrap + '})();\n' + analytics, context);
  const events = name => window.dataLayer.filter(row => row[0] === 'event' && row[1] === name).map(row => row[2]);
  const click = (href, selector) => {
    const link = Object.assign(new URL(href, location), { dataset: {}, closest: () => null, matches: value => selector === value });
    context.trackLink(link);
  };
  function clickButton(selector, dataset, pressed = false) {
    const target = Object.assign(new Element(), {
      dataset, closest: () => target,
      matches: value => value === selector || (pressed && value === '[aria-pressed="true"]'),
    });
    listeners.click({ target });
  }
  return { scripts, events, click, clickButton, listeners, queue: window.dataLayer };
}

test('Astro inline scope leaves one localized page view and only loads the production tag on site', () => {
  const { scripts, events, listeners, queue } = page('/hardware/?utm_source=partner&q=private#private', 'hardware');
  assert.equal(scripts.length, 1);
  const config = queue.find(row => row[0] === 'config');
  assert.equal(new URL(scripts[0].src).searchParams.get('id'), config[1]);
  assert.equal(config[2].send_page_view, false);
  assert.equal(config[2].page_location, 'https://' + siteHost + '/hardware/?utm_source=partner');
  assert.equal(config[2].page_referrer, 'https://example.org/path');
  assert.equal(page('/', 'home', 'localhost').scripts.length, 0);
  listeners['lang-change']({ detail: { lang: 'zh' } });
  listeners['lang-change']({ detail: { lang: 'en' } });
  assert.equal(events('language_switch').length, 1);
  assert.equal(events('language_switch')[0].ui_language, 'en');
  assert.equal(events('page_view').length, 1);
  assert.deepEqual({ ...events('page_view')[0] }, {
    page_title: '中文', content_group: 'hardware', tracking_version: 'odl_v2', ui_language: 'zh',
  });
  assert.ok(!JSON.stringify(queue).includes('private'));
});

test('join entries allow the defined types and exclude local skip links and mail contents', () => {
  const { click, events, queue } = page('/join/', 'join');
  click('#main');
  click('mailto:private@example.org?subject=private');
  assert.equal(events('join_click').length, 0);
  for (const type of Object.keys(JOIN_REQUESTS)) {
    click('/join/?type=' + type);
    assert.equal(events('join_click').at(-1).join_type, type);
  }
  click('/join/?type=private');
  assert.equal(events('join_click').at(-1).join_type, 'general');
  assert.ok(!JSON.stringify(queue).includes('private'));
});

test('project arrivals, organizations and contributed resources stay separate', () => {
  const { click, events, queue } = page('/projects/', 'projects');
  click('/projects/orgs/');
  click('/projects/private/', '[data-link]');
  click('https://example.org/private?body=private');
  click('/projects/tnc/');
  assert.equal(events('project_click').length, 1);
  assert.equal(events('project_click')[0].case_id, 'tnc');
  assert.equal(events('cta_click')[0].cta_id, 'community_resource');
  assert.equal(events('outbound_click')[0].link_domain, 'example.org');
  assert.ok(!JSON.stringify(queue).includes('private'));
  assert.equal(page('/projects/tnc/', 'project_detail').events('project_view')[0].case_id, 'tnc');
  assert.equal(page('/projects/orgs/', 'orgs').events('project_view').length, 0);
});

test('research library reports distinct topic and species tags, never search text or repeated selections', () => {
  const { clickButton, events, queue } = page('/docs/literature/?q=private', 'docs');
  clickButton('#library [data-filter]', { filter: 'vision' });
  clickButton('#library [data-paper-species]', { paperSpecies: 'cats-dogs' });
  clickButton('#library [data-paper-species]', { paperSpecies: 'cats-dogs' }, true);
  clickButton('#library [data-paper-species]', { paperSpecies: '' });
  clickButton('#library [data-filter]', { filter: '' });
  assert.deepEqual(Array.from(events('paper_filter'), e => e.filter_tag), ['vision', 'species:cats-dogs', 'species:all', 'all']);
  assert.ok(!JSON.stringify(queue).includes('private'));
  const library = readFileSync('src/scripts/literature.js', 'utf8');
  assert.ok(!/track\(|odlTrack|gtag/.test(library), 'literature search must not send events');
  const detail = readFileSync('src/pages/docs/literature/[slug].astro', 'utf8');
  assert.match(detail, /cta: 'docs_paper_source'/);
  assert.match(detail, /data-odl-cta="docs_paper_cite"/);
  const dims = readFileSync('DIMENSIONS.md', 'utf8');
  for (const id of ['paper_filter', 'species:all', 'home_docs', 'home_quick_start', 'docs_literature', 'docs_paper_source', 'docs_paper_cite', '/docs/literature/']) assert.ok(dims.includes(id), id);
});
