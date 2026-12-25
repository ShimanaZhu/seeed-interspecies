import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PRIMARY_LINKS, SITE_LINKS } from '../src/data/navigation.js';
import { DOC_CHAPTERS, DOC_REDIRECTS, LEARNING_PATH } from '../src/data/docs.js';
import { PROJECTS } from '../src/data/projects.js';
import { TOPICS, SPOTLIGHTS } from '../src/data/community.js';
import { COMMUNITY_EVENTS } from '../src/data/community-events.js';
import { HIGHLIGHTS } from '../src/data/event-guide.js';
import { LIBRARY_GROUPS, LIBRARY_SECTIONS, PAPER_SEARCH, PAPER_SPECIES, READING_BASIS, paperPath } from '../src/data/literature.js';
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

test('retired chapters redirect without appearing in the catalog or project references', () => {
  const redirects = Object.fromEntries(DOC_REDIRECTS.map(item => [item.slug, item.redirect]));
  assert.deepEqual(redirects, {
    hardware: '/hardware/', sensors: '/hardware/sensors/', firmware: '/docs/', networking: '/docs/',
    'train-model': '/docs/', 'data-platform': '/docs/', faq: '/docs/', changelog: '/docs/',
  });
  const published = new Set(DOC_CHAPTERS.map(chapter => chapter.slug));
  assert.ok(published.has('quick-start'));
  for (const chapter of DOC_CHAPTERS) {
    assert.ok(!Object.hasOwn(redirects, chapter.slug));
    assert.ok(chapter.steps?.length, chapter.slug);
  }
  for (const project of PROJECTS) {
    for (const slug of project.docSlugs) assert.ok(published.has(slug), project.id + ' / ' + slug);
  }
});

test('cats and dogs are the first named species filter in both languages', () => {
  const [first] = Object.keys(PAPER_SPECIES);
  assert.equal(first, 'cats-dogs');
  assert.deepEqual(PAPER_SPECIES[first], { zh: '猫狗', en: 'Cats and dogs' });
  const matches = PAPERS.filter(p => p.species.includes(first));
  assert.deepEqual(matches.map(p => p.slug), ['animal-kingdom', 'deepfaune']);
  assert.ok(matches.every(p => p.species.includes('mammals')));
  assert.ok(!matches.some(p => p.slug === 'lote-animal'), 'panda names containing 猫 do not qualify');
});

test('every paper uses known species filters searchable in both languages', () => {
  assert.deepEqual(new Set(PAPERS.flatMap(p => p.species)), new Set(Object.keys(PAPER_SPECIES)));
  for (const paper of PAPERS) {
    assert.ok(paper.species.length, paper.slug);
    assert.equal(new Set(paper.species).size, paper.species.length, paper.slug);
    if (paper.species.includes('general')) assert.deepEqual(paper.species, ['general']);
    const hit = PAPER_SEARCH.find(item => item.slug === 'literature/' + paper.slug);
    for (const lang of ['zh', 'en']) {
      for (const id of paper.species) assert.ok(hit.keywords.includes(PAPER_SPECIES[id][lang]), paper.slug);
      if (paper.speciesExamples) assert.ok(hit.keywords.includes(paper.speciesExamples[lang]));
    }
  }
});

test('mixed studies appear in each relevant species group without duplicating papers', () => {
  const papers = (species, topic) => PAPERS
    .filter(p => p.species.includes(species) && (!topic || p.topic === topic))
    .map(p => p.slug);
  assert.deepEqual(papers('birds'), ['solar-bird-calls', 'animal-kingdom', 'ecological-inference', 'deepfaune']);
  assert.deepEqual(papers('birds', 'datasets'), ['animal-kingdom']);
  assert.deepEqual(papers('fish', 'datasets'), ['animal-kingdom']);
  assert.deepEqual(papers('primates'), ['animal-kingdom', 'lote-animal', 'ecological-inference']);
  assert.deepEqual(papers('deer', 'vision'), ['zero-shot-behaviour']);
  assert.deepEqual(papers('deer', 'datasets'), ['animal-kingdom', 'lote-animal', 'swift-maroon', 'infrared-wildlife']);
  assert.deepEqual(papers('deer', 'validation'), ['deepfaune']);
  assert.deepEqual(papers('deer', 'acoustics'), []);
  assert.ok(papers('deer').every(slug => papers('mammals').includes(slug)));
  assert.ok(PAPER_SEARCH.some(item => item.keywords.includes('藏酋猴') && item.keywords.includes('Tibetan macaque')));
});

test('reading notes distinguish selected sections from abstracts and full texts in both languages', () => {
  for (const lang of ['zh', 'en']) {
    const labels = ['abstract', 'partial', 'full'].map(key => READING_BASIS[key][lang]);
    assert.equal(new Set(labels).size, 3);
  }
  for (const slug of ['swift-maroon', 'wildclip', 'animal-kingdom', 'lote-animal', 'ecological-inference', 'deepfaune', 'megadetector', 'siglip']) {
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
