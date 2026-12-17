import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TOPICS, CATEGORIES } from '../src/data/community.js';
import { PROJECTS } from '../src/data/projects.js';
import { COMMUNITY_EVENTS } from '../src/data/community-events.js';
import { TEAM_CREATORS } from '../src/data/creators.js';
import { loadThreads, loadThread, loadReplies, preparePost, FORUM_URL } from '../src/lib/forum.js';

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

test('a topic and Unicode draft survive GitHub handoff without importing unrelated issues or PRs', async t => {
  const draft = { title: '熊蜂 & 风声', body: '观察笔记\n#1 <test> & 100%', kind: 'field', topic: 'buzzcam' };
  const url = new URL(preparePost(draft));
  assert.equal(url.origin + url.pathname, FORUM_URL + '/new');
  assert.equal(url.searchParams.get('title'), draft.title);
  const issue = {
    number: 7, user: { login: 'test' }, title: draft.title,
    body: url.searchParams.get('body'), updated_at: '2026-12-18', comments: 1,
  };
  t.mock.method(globalThis, 'fetch', async (endpoint, options) => {
    assert.equal(options.credentials, 'omit');
    assert.equal(options.method ?? 'GET', 'GET');
    if (endpoint.includes('/7/comments')) return Response.json([{ body: 'Reply', created_at: '2026-12-18' }]);
    if (endpoint.endsWith('/7')) return Response.json(issue);
    return Response.json([issue, { ...issue, pull_request: {} }, { ...issue, body: 'Unrelated' }]);
  });
  const threads = await loadThreads();
  assert.equal(threads.length, 1);
  const post = await loadThread(7);
  assert.deepEqual(threads[0], post);
  for (const [key,value] of Object.entries(draft)) assert.equal(post[key], value);
  assert.equal(post.url, FORUM_URL + '/7');
  assert.equal((await loadReplies(7))[0].body, 'Reply');
});

test('distinguish rate limits from an empty board', async t => {
  t.mock.method(globalThis, 'fetch', async () => new Response(null, {
    status: 403, headers: { 'x-ratelimit-remaining': '0' },
  }));
  await assert.rejects(loadThreads(), /rate-limit/);
});
