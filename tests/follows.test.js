import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TOPICS } from '../src/data/community.js';
import { THEMES, themeForScene } from '../src/data/themes.js';
import { FOLLOWS_KEY, followKey, matchesFollow, readFollows, toggleFollow } from '../src/lib/follows.js';

function browserStore() {
  const items = new Map();
  return { getItem: key => items.get(key) ?? null, setItem: (key, value) => items.set(key, value) };
}

test('every existing scene belongs to exactly one theme', () => {
  assert.equal(new Set(THEMES.map(t => t.id)).size, 4);
  assert.deepEqual(THEMES.flatMap(theme => theme.scenes).sort(), TOPICS.map(topic => topic.id).sort());
  for (const topic of TOPICS) assert.ok(themeForScene(topic.id).scenes.includes(topic.id));
  assert.equal(themeForScene('unknown'), undefined);
});

test('theme and single-scene follows are persistent and independent', () => {
  const storage = browserStore();
  const scene = followKey('insects', 'buzzcam');
  const theme = followKey('insects');
  toggleFollow(scene, storage);
  toggleFollow(theme, storage);
  assert.deepEqual(readFollows(storage), new Set([scene, theme]));
  toggleFollow(theme, storage);
  const keys = readFollows(storage);
  assert.ok(matchesFollow(keys, { type: 'blog', theme, scene: 'buzzcam' }));
  assert.ok(!matchesFollow(keys, { type: 'blog', theme, scene: 'mothbox-panama' }));
  assert.ok(!matchesFollow(keys, { type: 'blog', theme: 'wetlands', scene: 'buzzcam' }));
  toggleFollow(scene, storage);
  assert.equal(readFollows(storage).size, 0);
});

test('published scenes and their blog posts are visible for either kind of follow', () => {
  const storage = browserStore();
  const item = { theme: 'field', type: 'scene', id: 'scene-71', title: 'Not stored' };
  for (const key of [followKey('field'), followKey('field', item.id)]) {
    const follows = toggleFollow(key, storage);
    assert.ok(matchesFollow(follows, item));
    assert.ok(matchesFollow(follows, { type: 'blog', theme: 'field', scene: item.id }));
    assert.ok(matchesFollow(follows, { theme: 'field', topic: item.id }));
    assert.ok(!storage.getItem(FOLLOWS_KEY).includes(item.title));
    toggleFollow(key, storage);
  }
});

test('recover from invalid local preferences and surface blocked writes', () => {
  const storage = browserStore();
  storage.setItem(FOLLOWS_KEY, '[bad');
  assert.equal(readFollows(storage).size, 0);
  storage.setItem(FOLLOWS_KEY, JSON.stringify(['unknown', 'field/tnc', 'field', 'field', 123, 'field/a/b']));
  assert.deepEqual([...readFollows(storage)], ['field']);
  assert.throws(() => toggleFollow('field/tnc', storage));
  assert.throws(() => toggleFollow('field/scene-0', storage));
  storage.setItem = () => { throw new Error('Blocked'); };
  assert.throws(() => toggleFollow('wetlands', storage), /Blocked/);
  assert.ok(!readFollows(storage).has('wetlands'));
});
