import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PRIMARY_LINKS, SITE_LINKS } from '../src/data/navigation.js';
import { DOC_CHAPTERS, LEARNING_PATH } from '../src/data/docs.js';
import { TOPICS, SPOTLIGHTS } from '../src/data/community.js';
import { COMMUNITY_EVENTS } from '../src/data/community-events.js';
import { HIGHLIGHTS } from '../src/data/event-guide.js';
import { LIBRARY_GROUPS, LIBRARY_SECTIONS, PAPER_SEARCH, READING_BASIS, paperPath } from '../src/data/literature.js';
import { PAPERS } from '../src/data/papers.js';

test('all eight primary destinations use the same sequence in the mobile menu', () => {
  assert.deepEqual(PRIMARY_LINKS.map(item => item.num), ['00','01','02','03','04','05','06','07']);
  assert.deepEqual(PRIMARY_LINKS.map(item => item.id), ['home','hardware','projects','network','applications','news','docs','join']);
  assert.deepEqual(SITE_LINKS.filter(item => item.num), PRIMARY_LINKS);
});

test('community and event links omit the retired self-guided workshop', () => {
  assert.ok(!TOPICS.some(t => t.id === 'bird'));
  assert.ok(!COMMUNITY_EVENTS.some(e => e.id === 'bird'));
  assert.ok(!HIGHLIGHTS.some(h => h.id === 'bird-workshop'));
  for (const item of [...TOPICS, ...SPOTLIGHTS, ...COMMUNITY_EVENTS, ...HIGHLIGHTS]) {
    assert.ok(!['/network/workshop/', '/docs/workshop/', '/network/topics/field/bird/'].includes(item.path));
  }
});

test('Docs links to literature and omits self-guided workshops', () => {
  assert.ok(!DOC_CHAPTERS.some(c => c.slug === 'workshop'));
  assert.ok(!LEARNING_PATH.some(s => s.link.includes('workshop')));
  assert.ok(LEARNING_PATH.some(s => s.link === '/docs/literature/'));
});

test('reading notes distinguish selected sections from abstracts and full texts in both languages', () => {
  for (const lang of ['zh', 'en']) {
    const labels = ['abstract', 'partial', 'full'].map(key => READING_BASIS[key][lang]);
    assert.equal(new Set(labels).size, 3);
  }
  for (const slug of ['swift-maroon', 'wildclip', 'animal-kingdom', 'lote-animal', 'ecological-inference', 'megadetector', 'siglip']) {
    assert.equal(PAPERS.find(p => p.slug === slug)?.basis, 'partial', slug);
  }
});

test('each paper has one topic, one stable detail path and a searchable source', () => {
  assert.equal(PAPERS.length, 22);
  assert.equal(new Set(PAPERS.map(p => p.url)).size, PAPERS.length);
  assert.equal(new Set(PAPERS.map(paperPath)).size, PAPERS.length);
  assert.deepEqual(LIBRARY_GROUPS.flatMap(g => g.papers), PAPERS);
  for (const p of PAPERS) {
    assert.match(p.slug, /^[a-z0-9-]+$/);
    assert.match(p.url, /^https:\/\/(doi\.org\/10\.|arxiv\.org\/abs\/)/);
    assert.ok(p.authors.length && p.venue && Date.parse(p.date));
    const hit = PAPER_SEARCH.find(s => '/docs/' + s.slug + '/' === paperPath(p));
    for (const keyword of [p.title, p.authors[0], p.url, p.name.zh]) assert.ok(hit.keywords.includes(keyword));
    assert.ok(READING_BASIS[p.basis]?.zh && READING_BASIS[p.basis]?.en, p.slug);
    for (const key of ['name', 'summary', ...LIBRARY_SECTIONS.map(s => s.key)]) {
      assert.match(p[key].zh, /[\u4e00-\u9fff]/);
      assert.doesNotMatch(p[key].zh, /待读全文|待补充/);
      assert.match(p[key].en, /[a-z]/i);
    }
  }
});
