import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FORUM_URL, preparePost, validateDraft } from '../src/lib/forum.js';

const draft = { kind: 'help', theme: 'insects', topic: 'buzzcam', title: 'Wind', body: 'What is that sound?' };
const published = [
  { type: 'scene', id: 'scene-71', theme: 'insects' },
  { type: 'blog', id: 'blog-72', theme: 'insects' },
];

test('unusable draft records cannot be restored or handed off', () => {
  const malformed = [
    null, undefined, {}, [], 'text', { ...draft, title: null }, { ...draft, body: {} },
    { ...draft, kind: 'constructor' }, { ...draft, kind: '__proto__' }, { ...draft, kind: ['help'] },
    { ...draft, topic: undefined }, { ...draft, topic: ['buzzcam'] }, { ...draft, topic: 'missing' },
    { ...draft, theme: 'wetlands' }, { ...draft, theme: 'missing', topic: '' },
    { ...draft, title: 'a'.repeat(96) }, { ...draft, body: 'b'.repeat(1001) },
  ];
  for (const record of malformed) {
    assert.equal(validateDraft(record), false);
    assert.throws(() => preparePost(record), /invalid/);
  }
});

test('a local draft can be incomplete but a post needs nonblank title and message', () => {
  for (const record of [{ ...draft, title: '' }, { ...draft, body: ' \n\t' }]) {
    assert.equal(validateDraft(record), true);
    assert.equal(validateDraft(record, [], true), false);
    assert.throws(() => preparePost(record), /invalid/);
  }
  const { body } = preparePost({ ...draft, topic: '' });
  assert.equal(body, '<!-- odl:v2:help:insects: -->\n\n' + draft.body);
});

test('only a published scene in the chosen theme can be associated with a new post', () => {
  const record = { ...draft, topic: 'scene-71' };
  assert.equal(validateDraft(record, published), true);
  assert.equal(validateDraft(record, []), false);
  assert.equal(validateDraft({ ...record, theme: 'field' }, published), false);
  assert.equal(validateDraft({ ...record, topic: 'blog-72' }, published), false);
  assert.equal(validateDraft({ ...record, topic: 'scene-071' }, published), false);
  const post = preparePost(record, published);
  assert.equal(post.body, '<!-- odl:v2:help:insects:scene-71 -->\n\n' + draft.body);
  assert.throws(() => preparePost(record, []), /invalid/);
});

test('long multibyte messages remain available for manual paste into Discussions', () => {
  const record = { ...draft, body: '鸣'.repeat(1000) };
  const post = preparePost(record);
  const url = new URL(post.url);
  assert.equal(url.origin + url.pathname, FORUM_URL + '/new');
  assert.equal(url.searchParams.get('category'), 'q-a');
  assert.equal(url.searchParams.get('title'), record.title);
  assert.equal(url.searchParams.has('body'), false);
  assert.equal(post.body, '<!-- odl:v2:help:insects:buzzcam -->\n\n' + record.body);
});
