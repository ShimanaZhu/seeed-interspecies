import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SOURCES } from '../src/data/network.js';
import { invalidSourceKeys, mapBookmarks, projectBookmarks } from '../src/lib/network.js';

test('legacy map bookmarks cover the map, directory, individual sources and all old query keys', () => {
  const bookmarks = mapBookmarks('/', SOURCES);
  assert.equal(bookmarks.path, '/network/data/');
  assert.ok(bookmarks.hashes.includes('#top'));
  assert.ok(bookmarks.hashes.includes('#directory'));
  for (const source of SOURCES) assert.ok(bookmarks.hashes.includes('#' + source.id));
  assert.deepEqual(bookmarks.keys.sort(), ['kind', 'project', 'region', 'site', 'source', 'species']);
  assert.ok(!bookmarks.hashes.includes(''));
  assert.ok(!bookmarks.keys.includes('utm_source'));
  for (const base of ['/preview', '/preview/']) {
    assert.equal(mapBookmarks(base, SOURCES).path, '/preview/network/data/');
  }
});

const entries = SOURCES.map(s => ({ site: s.site, source: s.id, project: s.projectId }));

test('source links preserve all known sites, sources and projects', () => {
  for (const entry of entries) {
    assert.deepEqual(invalidSourceKeys(new URLSearchParams(entry), entries), []);
  }
});

test('stale link filters can be cleared independently of valid filters and tracking parameters', () => {
  for (const key of ['site', 'source', 'project']) {
    const params = new URLSearchParams({ ...entries[0], region: 'asia', utm_source: 'community' });
    params.set(key, 'retired-id');
    const invalid = invalidSourceKeys(params, entries);
    assert.deepEqual(invalid, [key]);
    invalid.forEach(k => params.delete(k));
    assert.equal(params.size, 4);
    assert.equal(params.get('region'), 'asia');
    assert.equal(params.get('utm_source'), 'community');
    assert.deepEqual(invalidSourceKeys(params, entries), []);
  }
  const malformed = new URLSearchParams('site=&project=unknown&source=deep-bay-water&source=other');
  assert.deepEqual(invalidSourceKeys(malformed, entries), ['site', 'source', 'project']);
});

test('failed bookmark writes preserve additions and removals across reads until storage recovers', () => {
  let ids = ['tnc'];
  let full = true;
  const saved = projectBookmarks(() => ({
    getItem: () => JSON.stringify(ids),
    setItem(_key, value) {
      if (full) throw new Error('Quota exceeded');
      ids = JSON.parse(value);
    },
  }));
  assert.equal(saved.toggle('buzzcam'), false);
  assert.equal(saved.toggle('tnc'), false);
  assert.equal(saved.toggle('crayfish'), false);
  ids.push('bhutan'); // A different tab added a bookmark.
  saved.read();
  assert.equal(saved.has('buzzcam'), true);
  assert.equal(saved.has('crayfish'), true);
  assert.equal(saved.has('tnc'), false);
  assert.equal(saved.has('bhutan'), true);
  full = false;
  assert.equal(saved.toggle('crayfish'), true);
  assert.deepEqual(ids.sort(), ['bhutan', 'buzzcam']);
  ids = [];
  saved.read();
  assert.equal(saved.has('buzzcam'), false);
});

test('bookmarks stay usable when access to localStorage itself is denied', () => {
  const saved = projectBookmarks(() => { throw new Error('Access denied'); });
  saved.toggle('buzzcam');
  saved.toggle('tnc');
  saved.read();
  assert.equal(saved.has('buzzcam'), true);
  assert.equal(saved.has('tnc'), true);
});
