import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TOPICS, CATEGORIES } from '../src/data/community.js';
import { PROJECTS } from '../src/data/projects.js';
import { COMMUNITY_EVENTS } from '../src/data/community-events.js';
import { TEAM_CREATORS } from '../src/data/creators.js';
import {
  filterKind, FORUM_REPO, FORUM_URL, loadThreads, normalizeThreads, prepareContribution, preparePost,
} from '../src/lib/forum.js';

test('each project and event has a unique forum destination', () => {
  const ids = new Set(TOPICS.map(t => t.id));
  assert.equal(ids.size, TOPICS.length);
  for (const topic of TOPICS) assert.ok(Object.hasOwn(CATEGORIES, topic.kind));
  for (const project of PROJECTS) assert.ok(ids.has(project.id), project.id);
  for (const event of COMMUNITY_EVENTS) assert.ok(ids.has(event.topic), event.id);
});

test('teams receive one entry per contribution and ties share a place', () => {
  for (const team of TEAM_CREATORS) {
    assert.equal(team.count, team.groups.flatMap(group => group.items).length);
    assert.equal(team.rank, 1 + TEAM_CREATORS.filter(other => other.count > team.count).length);
  }
});

const draft = { title: '熊蜂 & 风声', body: '观察笔记\n#1 <test> & 100%', theme: 'insects', kind: 'field', topic: 'buzzcam' };
const discussion = (overrides = {}) => ({
  number: 7, author: { login: 'observer' }, title: draft.title,
  body: '<!-- odl:v2:field:insects:buzzcam -->\n\n' + draft.body,
  createdAt: '2026-12-18T00:00:00Z', updatedAt: '2026-12-18T08:30:00+08:00',
  comments: { totalCount: 0, nodes: [] },
  ...overrides,
});

test('a Unicode post survives the Discussions handoff with its theme and topic intact', () => {
  const post = preparePost(draft);
  const url = new URL(post.url);
  assert.equal(FORUM_URL, `https://github.com/${FORUM_REPO}/discussions`);
  assert.equal(url.origin + url.pathname, FORUM_URL + '/new');
  assert.equal(url.searchParams.get('category'), 'general');
  assert.equal(url.searchParams.get('title'), draft.title);
  assert.equal(url.searchParams.get('body'), post.body);
  const [item] = normalizeThreads([discussion({ body: url.searchParams.get('body') })]);
  for (const [key, value] of Object.entries(draft)) assert.equal(item[key], value);
  assert.equal(item.url, FORUM_URL + '/7');
  assert.equal(item.updated, '2026-12-18T00:30:00.000Z');
});

test('scene and blog contributions round-trip across both languages and link to their public discussions', () => {
  const fields = {
    title: '夜间的嗡鸣', theme: 'insects', author: '夜行者', summary: '听见了什么？',
    equipment: 'Recorder & headphones', method: 'First take\n\n### Notes\nRepeat', results: '待确认',
    link: 'https://example.org/audio?a=1&b=2',
  };
  for (const lang of ['zh', 'en']) {
    for (const [type, scene, category] of [['scene', '', 'ideas'], ['blog', 'buzzcam', 'show-and-tell'], ['blog', 'scene-81', 'show-and-tell']]) {
      const entry = { ...fields, type, scene };
      const post = prepareContribution(entry, lang);
      const url = new URL(post.url);
      assert.equal(url.searchParams.get('category'), category);
      const [thread] = normalizeThreads([discussion({
        title: url.searchParams.get('title'), body: url.searchParams.get('body'),
      })]);
      assert.equal(thread.kind, 'build');
      assert.equal(thread.topic, type === 'scene' ? 'scene-7' : scene);
      assert.equal(thread.body, fields.summary);
      assert.deepEqual(thread.article, {
        ...entry, id: type + '-7', url: FORUM_URL + '/7', publishedAt: '2026-12-18T00:00:00.000Z',
      });
    }
  }
});

test('a scene or thread URL ignores a category hidden by that view', () => {
  assert.equal(filterKind(new URLSearchParams('?topic=buzzcam&kind=help')), 'all');
  assert.equal(filterKind(new URLSearchParams('?thread=7&kind=help')), 'all');
  assert.equal(filterKind(new URLSearchParams('?kind=help')), 'help');
  assert.equal(filterKind(new URLSearchParams('?kind=constructor')), 'all');
});

test('malformed rows, unrelated posts and broken contribution markers do not hide valid records', () => {
  const threads = normalizeThreads([
    null, [], 0, discussion({ number: -1 }), discussion({ number: 1.5 }),
    discussion({ title: '  ' }), discussion({ body: {} }), discussion({ body: 'Unrelated' }),
    discussion({ body: '<!-- odl:v2:help:wetlands:buzzcam -->' }),
    discussion({ body: '<!-- odl:v2:blog:insects:buzzcam -->\nMissing fields' }),
    discussion(), discussion({ number: 8, locked: true, author: null }),
  ]);
  assert.deepEqual(threads.map(t => t.number), [7, 8]);
  assert.equal(threads[1].author, 'ghost');
  assert.equal(threads[1].locked, true);
  for (const invalid of [null, {}, 'not an array', undefined]) {
    assert.throws(() => normalizeThreads(invalid), /unavailable/);
  }
});

test('only the first 100 synced discussions are considered, including non-matches', () => {
  const snapshot = Array.from({ length: 101 }, (_, i) => discussion({ number: i + 1 }));
  snapshot[0].body = 'Unrelated';
  const threads = normalizeThreads(snapshot);
  assert.equal(threads.length, 99);
  assert.equal(threads.at(-1).number, 100);
});

test('malformed timestamps and comment collections leave safe values for the forum and creator board', () => {
  const [thread] = normalizeThreads([discussion({
    updatedAt: 'unknown', createdAt: {}, author: { login: 123 },
    comments: { nodes: { bad: 'shape' } },
  })]);
  assert.equal(thread.created, '');
  assert.equal(thread.updated, '');
  assert.equal(thread.author, 'ghost');
  assert.deepEqual(thread.responses, []);
  assert.equal(thread.replies, 0);
  assert.equal(normalizeThreads([discussion({ comments: null })])[0].replies, 0);
});

test('missing or invalid counts fall back to visible replies, including nested comments', () => {
  const nodes = [
    null, { body: 42 }, { body: 'Hidden', isMinimized: true },
    { body: 'Reply', author: { login: 'listener' }, createdAt: 'invalid', replies: { nodes: [
      { body: 'Follow-up', createdAt: '2026-12-18T01:00:00Z' }, { body: 'Hidden reply', isMinimized: true },
    ] } },
  ];
  for (const totalCount of [undefined, null, -1, 1.5, NaN, '7', Number.MAX_SAFE_INTEGER + 1, 12]) {
    const [thread] = normalizeThreads([discussion({ comments: { nodes, totalCount } })]);
    assert.equal(thread.replies, totalCount === 12 ? 12 : 2);
    assert.deepEqual(thread.responses, [
      { body: 'Reply', author: 'listener', date: '', nested: false },
      { body: 'Follow-up', author: 'ghost', date: '2026-12-18T01:00:00.000Z', nested: true },
    ]);
  }
});

test('load the matching public snapshot anonymously and distinguish empty data from a broken sync', async t => {
  let snapshot = { repo: FORUM_REPO, nodes: [discussion()] };
  const fetchMock = t.mock.method(globalThis, 'fetch', async (path, options) => {
    assert.equal(path, '/community/discussions.json');
    assert.equal(options.method ?? 'GET', 'GET');
    assert.equal(options.credentials, 'omit');
    assert.equal(options.referrerPolicy, 'no-referrer');
    return Response.json(snapshot);
  });
  const first = await loadThreads(true);
  assert.equal(first.length, 1);
  assert.deepEqual(await loadThreads(), first);
  assert.equal(fetchMock.mock.callCount(), 1);
  snapshot = { repo: FORUM_REPO, nodes: [] };
  assert.deepEqual(await loadThreads(true), []);
  snapshot = { repo: 'other/repository', nodes: [discussion()] };
  await assert.rejects(loadThreads(true), /unavailable/);
  snapshot = { repo: FORUM_REPO, nodes: {} };
  await assert.rejects(loadThreads(), /unavailable/);
});

test('403 retry hints and 429 report rate limits, while other 403 responses stay unavailable', async t => {
  const now = Date.parse('2026-12-18T12:00:00Z');
  t.mock.method(Date, 'now', () => now);
  let response;
  t.mock.method(globalThis, 'fetch', async () => response);
  for (const [status, headers, retryAfter] of [
    [403, { 'Retry-After': '45' }, 45],
    [403, { 'Retry-After': new Date(now + 90000).toUTCString() }, 90],
    [403, { 'x-ratelimit-remaining': '0' }, null],
    [429, {}, null],
  ]) {
    response = new Response(null, { status, headers });
    await assert.rejects(loadThreads(true), { message: 'rate-limit', retryAfter });
  }
  response = new Response(null, { status: 403 });
  await assert.rejects(loadThreads(true), /unavailable/);
});
