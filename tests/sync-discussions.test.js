import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  chmodSync, mkdtempSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FORUM_REPO, SYNC_LIMITS, normalizeThreads } from '../src/lib/forum.js';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const SYNC_SCRIPT = join(ROOT, 'scripts', 'sync-discussions.mjs');

const SENTINEL_SNAPSHOT = JSON.stringify({
  repo: FORUM_REPO,
  nodes: [{
    number: 999,
    title: 'Existing sentinel snapshot',
    body: '<!-- odl:v2:field:insects:buzzcam -->\n\nKeep me intact byte-for-byte.',
    createdAt: '2026-12-01T00:00:00Z',
    updatedAt: '2026-12-01T00:00:00Z',
    locked: false,
    author: { login: 'sentinel' },
    comments: { totalCount: 0, nodes: [] },
  }],
}) + '\n';

function makeReply(overrides = {}) {
  return {
    isMinimized: false,
    body: 'Visible nested reply',
    createdAt: '2026-12-18T02:00:00Z',
    author: { login: 'replier' },
    ...overrides,
  };
}

function makeComment(overrides = {}) {
  return {
    isMinimized: false,
    body: 'Visible top-level comment',
    createdAt: '2026-12-18T01:00:00Z',
    author: { login: 'commenter' },
    replies: { nodes: [] },
    ...overrides,
  };
}

function makeDiscussion(overrides = {}) {
  return {
    number: 7,
    title: 'Bumblebee audio check',
    body: '<!-- odl:v2:field:insects:buzzcam -->\n\nField log body',
    createdAt: '2026-12-18T00:00:00Z',
    updatedAt: '2026-12-18T08:30:00Z',
    locked: false,
    category: { slug: 'general' },
    author: { login: 'observer' },
    comments: { totalCount: 0, nodes: [] },
    ...overrides,
  };
}

function makeGraphqlResponse(nodes, repoOverrides = {}, topOverrides = {}) {
  return {
    data: {
      repository: {
        isPrivate: false,
        hasDiscussionsEnabled: true,
        discussions: { nodes },
        ...repoOverrides,
      },
    },
    ...topOverrides,
  };
}

function withSandbox(fn) {
  const dir = mkdtempSync(join(tmpdir(), 'sync-discussions-test-'));
  try {
    return fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function createFakeGh(dir, { stdout = '', stderr = '', exitCode = 0, captureArgsFile = null } = {}) {
  const payloadFile = join(dir, 'gh-stdout.txt');
  const stderrFile = join(dir, 'gh-stderr.txt');
  const ghPath = join(dir, 'fake-gh.mjs');
  writeFileSync(payloadFile, stdout, 'utf8');
  writeFileSync(stderrFile, stderr, 'utf8');
  const script = `#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
${captureArgsFile ? `writeFileSync(${JSON.stringify(captureArgsFile)}, JSON.stringify(process.argv.slice(2)), 'utf8');` : ''}
const out = readFileSync(${JSON.stringify(payloadFile)}, 'utf8');
const err = readFileSync(${JSON.stringify(stderrFile)}, 'utf8');
if (out) process.stdout.write(out);
if (err) process.stderr.write(err);
process.exit(${Number(exitCode)});
`;
  writeFileSync(ghPath, script, 'utf8');
  chmodSync(ghPath, 0o755);
  return ghPath;
}

function runSync(ghPath, outputPath) {
  return spawnSync(process.execPath, [SYNC_SCRIPT, outputPath], {
    cwd: ROOT,
    env: { ...process.env, GH_BIN: ghPath },
    encoding: 'utf8',
    timeout: 15000,
  });
}

function assertNoTempFiles(dir) {
  const leftovers = readdirSync(dir).filter(name => name.endsWith('.tmp'));
  assert.deepEqual(leftovers, [], `Unexpected leftover temp files: ${leftovers.join(', ')}`);
}

test('valid empty repository with Discussions enabled writes empty snapshot and exits 0', () => {
  withSandbox(dir => {
    const argsFile = join(dir, 'args.json');
    const outPath = join(dir, 'discussions.json');
    const ghPath = createFakeGh(dir, {
      stdout: JSON.stringify(makeGraphqlResponse([])),
      captureArgsFile: argsFile,
    });

    const result = runSync(ghPath, outPath);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /Synced 0 public community posts/);
    assertNoTempFiles(dir);

    const raw = readFileSync(outPath, 'utf8');
    const parsed = JSON.parse(raw);
    assert.deepEqual(parsed, { repo: FORUM_REPO, nodes: [] });
    assert.deepEqual(normalizeThreads(parsed.nodes), []);

    const args = JSON.parse(readFileSync(argsFile, 'utf8'));
    assert.equal(args[0], 'api');
    assert.equal(args[1], 'graphql');
    assert.ok(args.some(arg => arg.startsWith('query=') && arg.includes('hasDiscussionsEnabled') && arg.includes('category { slug }')));
    assert.ok(args.includes(`owner=${FORUM_REPO.split('/')[0]}`));
    assert.ok(args.includes(`name=${FORUM_REPO.split('/')[1]}`));
  });
});

test('valid discussions without site markers produce an empty snapshot and exit 0', () => {
  withSandbox(dir => {
    const outPath = join(dir, 'discussions.json');
    writeFileSync(outPath, SENTINEL_SNAPSHOT, 'utf8');
    const ghPath = createFakeGh(dir, {
      stdout: JSON.stringify(makeGraphqlResponse([
        makeDiscussion({ number: 1, title: 'General chat', body: 'No site marker here', category: { slug: 'announcements' } }),
        makeDiscussion({ number: 2, title: 'Empty body post', body: '' }),
      ])),
    });

    const result = runSync(ghPath, outPath);
    assert.equal(result.status, 0, result.stderr);
    assertNoTempFiles(dir);
    assert.deepEqual(JSON.parse(readFileSync(outPath, 'utf8')), { repo: FORUM_REPO, nodes: [] });
  });
});

test('projects only whitelisted public fields, strips untagged posts, minimized comments/replies, extra fields, and caps counts/depth', () => {
  withSandbox(dir => {
    const outPath = join(dir, 'discussions.json');

    const visibleCommentWithReplies = makeComment({
      body: 'Keep this comment',
      createdAt: '2026-12-18T09:00:00+08:00',
      author: { login: 'alice', email: 'alice-private@example.com', databaseId: 42 },
      extraCommentField: 'EXTRA_COMMENT_LEAK',
      replies: {
        nodes: [
          makeReply({
            body: 'Keep reply 1',
            createdAt: '2026-12-18T10:00:00.125+08:00',
            author: { login: 'bob', secretToken: 'BOB_SECRET' },
            extraReplyField: 'EXTRA_REPLY_LEAK',
            replies: { nodes: [makeReply({ body: 'DEPTH_3_LEAK' })] },
          }),
          makeReply({ isMinimized: true, body: 'MINIMIZED_REPLY_SECRET' }),
          makeReply({ body: 'Keep reply 2', author: null }),
          makeReply({ body: 'Keep reply 3' }),
          makeReply({ body: 'Keep reply 4' }),
          makeReply({ body: 'Keep reply 5' }),
          makeReply({ body: 'REPLY_OVER_LIMIT_6' }),
        ],
      },
    });

    const extraVisibleComments = Array.from({ length: 11 }, (_, idx) =>
      makeComment({ body: `Extra visible comment ${idx + 2}` }));

    const taggedPost = makeDiscussion({
      number: 11,
      title: 'Tagged observation',
      body: '<!-- odl:v2:field:insects:buzzcam -->\n\nObserved pollinators',
      createdAt: '2026-12-18T00:00:00Z',
      updatedAt: '2026-12-18T16:30:00+08:00',
      author: { login: 'fieldlead', privateEmail: 'lead@internal.test' },
      category: { slug: 'general', id: 'DIC_SECRET_CATEGORY_ID' },
      viewerDidAuthor: true,
      secretInternalNote: 'EXTRA_POST_LEAK',
      comments: {
        totalCount: 20,
        extraCommentsField: 'EXTRA_COMMENTS_LEAK',
        nodes: [
          makeComment({
            isMinimized: true,
            body: 'MINIMIZED_COMMENT_SECRET',
            minimizedReason: 'SPAM',
            replies: { nodes: [makeReply({ body: 'CHILD_OF_MINIMIZED_SECRET' })] },
          }),
          visibleCommentWithReplies,
          ...extraVisibleComments,
        ],
      },
    });

    const untaggedPost = makeDiscussion({
      number: 12,
      title: 'UNTAGGED_POST_TITLE_SECRET',
      body: 'UNTAGGED_POST_BODY_SECRET',
    });

    const hiddenTaggedPost = makeDiscussion({
      number: 13,
      title: 'HIDDEN_TAGGED_POST_SECRET',
      body: '<!-- odl:v2:field:insects:buzzcam -->\n\nShould not publish',
      isMinimized: true,
    });

    const ghostAuthorPost = makeDiscussion({
      number: 14,
      title: 'Ghost author post',
      body: '<!-- odl:v2:help:insects:buzzcam -->\n\nNeed calibration tips',
      createdAt: '2024-02-29T00:00:00Z',
      updatedAt: '2024-02-29T08:15:30+08:00',
      author: null,
      locked: true,
    });

    const ghPath = createFakeGh(dir, {
      stdout: JSON.stringify(makeGraphqlResponse([taggedPost, untaggedPost, hiddenTaggedPost, ghostAuthorPost])),
    });

    const result = runSync(ghPath, outPath);
    assert.equal(result.status, 0, result.stderr);
    assertNoTempFiles(dir);

    const rawBytes = readFileSync(outPath, 'utf8');
    for (const forbidden of [
      'UNTAGGED_POST_TITLE_SECRET',
      'UNTAGGED_POST_BODY_SECRET',
      'HIDDEN_TAGGED_POST_SECRET',
      'MINIMIZED_COMMENT_SECRET',
      'CHILD_OF_MINIMIZED_SECRET',
      'MINIMIZED_REPLY_SECRET',
      'REPLY_OVER_LIMIT_6',
      'DEPTH_3_LEAK',
      'EXTRA_POST_LEAK',
      'EXTRA_COMMENTS_LEAK',
      'EXTRA_COMMENT_LEAK',
      'EXTRA_REPLY_LEAK',
      'alice-private@example.com',
      'lead@internal.test',
      'BOB_SECRET',
      'DIC_SECRET_CATEGORY_ID',
      'viewerDidAuthor',
      'minimizedReason',
      'category',
      'Extra visible comment 11',
    ]) {
      assert.equal(rawBytes.includes(forbidden), false, `Output must not contain "${forbidden}"`);
    }

    const snapshot = JSON.parse(rawBytes);
    assert.equal(snapshot.repo, FORUM_REPO);
    assert.deepEqual(snapshot.nodes.map(n => n.number), [11, 14]);

    const first = snapshot.nodes[0];
    assert.deepEqual(
      Object.keys(first).sort(),
      ['author', 'body', 'comments', 'createdAt', 'locked', 'number', 'title', 'updatedAt'],
    );
    assert.equal(first.createdAt, '2026-12-18T00:00:00Z');
    assert.equal(first.updatedAt, '2026-12-18T16:30:00+08:00');
    assert.deepEqual(first.author, { login: 'fieldlead' });
    assert.deepEqual(Object.keys(first.comments).sort(), ['nodes', 'totalCount']);
    assert.equal(first.comments.totalCount, 20);
    assert.equal(first.comments.nodes.length, SYNC_LIMITS.comments);

    const firstComment = first.comments.nodes[0];
    assert.deepEqual(
      Object.keys(firstComment).sort(),
      ['author', 'body', 'createdAt', 'isMinimized', 'replies'],
    );
    assert.equal(firstComment.isMinimized, false);
    assert.equal(firstComment.createdAt, '2026-12-18T09:00:00+08:00');
    assert.deepEqual(firstComment.author, { login: 'alice' });
    assert.equal(firstComment.replies.nodes.length, SYNC_LIMITS.replies);
    assert.deepEqual(
      Object.keys(firstComment.replies.nodes[0]).sort(),
      ['author', 'body', 'createdAt', 'isMinimized'],
    );
    assert.equal(firstComment.replies.nodes[0].isMinimized, false);
    assert.equal(firstComment.replies.nodes[0].createdAt, '2026-12-18T10:00:00.125+08:00');
    assert.deepEqual(firstComment.replies.nodes[0].author, { login: 'bob' });
    assert.equal(firstComment.replies.nodes[1].author, null);

    // Output must round-trip cleanly through src/lib/forum.js (both Z and +08:00, including leap day)
    const threads = normalizeThreads(snapshot.nodes);
    assert.equal(threads.length, 2);
    assert.equal(threads[0].number, 11);
    assert.equal(threads[0].created, '2026-12-18T00:00:00.000Z');
    assert.equal(threads[0].updated, '2026-12-18T08:30:00.000Z');
    assert.equal(threads[0].author, 'fieldlead');
    assert.equal(threads[0].replies, 20);
    assert.equal(threads[0].responses.filter(r => !r.nested).length, SYNC_LIMITS.comments);
    assert.equal(threads[0].responses.filter(r => r.nested).length, SYNC_LIMITS.replies);
    assert.equal(threads[1].number, 14);
    assert.equal(threads[1].created, '2024-02-29T00:00:00.000Z');
    assert.equal(threads[1].updated, '2024-02-29T00:15:30.000Z');
    assert.equal(threads[1].author, 'ghost');
    assert.equal(threads[1].locked, true);
  });
});

test('missing or non-boolean isMinimized on comments and replies fails closed with field path', () => {
  const makeMissingFlagComment = () => {
    const c = makeComment();
    delete c.isMinimized;
    return c;
  };
  const makeMissingFlagReply = () => {
    const r = makeReply();
    delete r.isMinimized;
    return r;
  };

  const cases = [
    {
      name: 'comment missing isMinimized',
      expectedPath: 'discussion #7.comments[0]',
      discussion: makeDiscussion({ comments: { totalCount: 1, nodes: [makeMissingFlagComment()] } }),
    },
    {
      name: 'comment isMinimized null',
      expectedPath: 'discussion #7.comments[0]',
      discussion: makeDiscussion({ comments: { totalCount: 1, nodes: [makeComment({ isMinimized: null })] } }),
    },
    {
      name: 'comment isMinimized string "false"',
      expectedPath: 'discussion #7.comments[0]',
      discussion: makeDiscussion({ comments: { totalCount: 1, nodes: [makeComment({ isMinimized: 'false' })] } }),
    },
    {
      name: 'comment isMinimized number 0',
      expectedPath: 'discussion #7.comments[0]',
      discussion: makeDiscussion({ comments: { totalCount: 1, nodes: [makeComment({ isMinimized: 0 })] } }),
    },
    {
      name: 'reply missing isMinimized',
      expectedPath: 'discussion #7.comments[0].replies[0]',
      discussion: makeDiscussion({
        comments: { totalCount: 1, nodes: [makeComment({ replies: { nodes: [makeMissingFlagReply()] } })] },
      }),
    },
    {
      name: 'reply isMinimized null',
      expectedPath: 'discussion #7.comments[0].replies[0]',
      discussion: makeDiscussion({
        comments: { totalCount: 1, nodes: [makeComment({ replies: { nodes: [makeReply({ isMinimized: null })] } })] },
      }),
    },
    {
      name: 'reply isMinimized string "false"',
      expectedPath: 'discussion #7.comments[0].replies[0]',
      discussion: makeDiscussion({
        comments: { totalCount: 1, nodes: [makeComment({ replies: { nodes: [makeReply({ isMinimized: 'false' })] } })] },
      }),
    },
    {
      name: 'reply isMinimized number 0',
      expectedPath: 'discussion #7.comments[0].replies[0]',
      discussion: makeDiscussion({
        comments: { totalCount: 1, nodes: [makeComment({ replies: { nodes: [makeReply({ isMinimized: 0 })] } })] },
      }),
    },
  ];

  for (const tc of cases) {
    withSandbox(dir => {
      const outPath = join(dir, 'discussions.json');
      writeFileSync(outPath, SENTINEL_SNAPSHOT, 'utf8');
      const ghPath = createFakeGh(dir, {
        stdout: JSON.stringify(makeGraphqlResponse([tc.discussion])),
      });

      const result = runSync(ghPath, outPath);
      assert.notEqual(result.status, 0, `Case "${tc.name}" must exit non-zero`);
      assert.match(result.stderr, /isMinimized/, `Case "${tc.name}" stderr must mention isMinimized`);
      assert.ok(
        result.stderr.includes(tc.expectedPath),
        `Case "${tc.name}" stderr must include "${tc.expectedPath}", got: ${result.stderr}`,
      );
      assert.equal(readFileSync(outPath, 'utf8'), SENTINEL_SNAPSHOT, `Case "${tc.name}" must preserve snapshot byte-for-byte`);
      assertNoTempFiles(dir);
    });
  }
});

test('non-ISO-8601 or invalid calendar timestamps fail closed across discussions, comments, and replies', () => {
  const cases = [
    {
      name: 'discussion createdAt "0"',
      expectedPath: 'discussion #7',
      expectedField: 'createdAt',
      discussion: makeDiscussion({ createdAt: '0' }),
    },
    {
      name: 'discussion updatedAt invalid calendar "2026-02-30T00:00:00Z"',
      expectedPath: 'discussion #7',
      expectedField: 'updatedAt',
      discussion: makeDiscussion({ updatedAt: '2026-02-30T00:00:00Z' }),
    },
    {
      name: 'discussion createdAt missing timezone "2026-12-18T00:00:00"',
      expectedPath: 'discussion #7',
      expectedField: 'createdAt',
      discussion: makeDiscussion({ createdAt: '2026-12-18T00:00:00' }),
    },
    {
      name: 'discussion updatedAt invalid timezone offset "+24:00"',
      expectedPath: 'discussion #7',
      expectedField: 'updatedAt',
      discussion: makeDiscussion({ updatedAt: '2026-12-18T00:00:00+24:00' }),
    },
    {
      name: 'comment createdAt "0"',
      expectedPath: 'discussion #7.comments[0]',
      expectedField: 'createdAt',
      discussion: makeDiscussion({
        comments: { totalCount: 1, nodes: [makeComment({ createdAt: '0' })] },
      }),
    },
    {
      name: 'reply createdAt non-leap day "2025-02-29T00:00:00Z"',
      expectedPath: 'discussion #7.comments[0].replies[0]',
      expectedField: 'createdAt',
      discussion: makeDiscussion({
        comments: {
          totalCount: 1,
          nodes: [makeComment({ replies: { nodes: [makeReply({ createdAt: '2025-02-29T00:00:00Z' })] } })],
        },
      }),
    },
  ];

  for (const tc of cases) {
    withSandbox(dir => {
      const outPath = join(dir, 'discussions.json');
      writeFileSync(outPath, SENTINEL_SNAPSHOT, 'utf8');
      const ghPath = createFakeGh(dir, {
        stdout: JSON.stringify(makeGraphqlResponse([tc.discussion])),
      });

      const result = runSync(ghPath, outPath);
      assert.notEqual(result.status, 0, `Case "${tc.name}" must exit non-zero`);
      assert.ok(
        result.stderr.includes(tc.expectedPath) && result.stderr.includes(tc.expectedField),
        `Case "${tc.name}" stderr must include "${tc.expectedPath}" and "${tc.expectedField}", got: ${result.stderr}`,
      );
      assert.equal(readFileSync(outPath, 'utf8'), SENTINEL_SNAPSHOT, `Case "${tc.name}" must preserve snapshot byte-for-byte`);
      assertNoTempFiles(dir);
    });
  }
});

test('duplicate discussion number (tagged + untagged) fails closed without modifying existing snapshot', () => {
  for (const order of ['tagged-first', 'untagged-first']) {
    withSandbox(dir => {
      const outPath = join(dir, 'discussions.json');
      writeFileSync(outPath, SENTINEL_SNAPSHOT, 'utf8');
      const tagged = makeDiscussion({ number: 42 });
      const untagged = makeDiscussion({ number: 42, title: 'Untagged duplicate', body: 'No marker' });
      const rows = order === 'tagged-first' ? [tagged, untagged] : [untagged, tagged];
      const ghPath = createFakeGh(dir, {
        stdout: JSON.stringify(makeGraphqlResponse(rows)),
      });

      const result = runSync(ghPath, outPath);
      assert.notEqual(result.status, 0, `Expected non-zero exit for ${order}`);
      assert.match(result.stderr, /Duplicate discussion number 42/);
      assert.equal(readFileSync(outPath, 'utf8'), SENTINEL_SNAPSHOT);
      assertNoTempFiles(dir);
    });
  }
});

test('anomalous GraphQL responses and gh failures all fail closed and preserve existing snapshot byte-for-byte', () => {
  const badFieldDiscussion = field => {
    const row = makeDiscussion();
    delete row[field];
    return row;
  };

  const cases = [
    { name: 'nodes contains null', stdout: JSON.stringify(makeGraphqlResponse([null])) },
    { name: 'nodes contains primitive', stdout: JSON.stringify(makeGraphqlResponse(['bad'])) },
    { name: 'nodes is not an array', stdout: JSON.stringify(makeGraphqlResponse({ bad: true })) },
    { name: 'missing number', stdout: JSON.stringify(makeGraphqlResponse([badFieldDiscussion('number')])) },
    { name: 'missing title', stdout: JSON.stringify(makeGraphqlResponse([badFieldDiscussion('title')])) },
    { name: 'missing body', stdout: JSON.stringify(makeGraphqlResponse([badFieldDiscussion('body')])) },
    { name: 'missing createdAt', stdout: JSON.stringify(makeGraphqlResponse([badFieldDiscussion('createdAt')])) },
    { name: 'missing updatedAt', stdout: JSON.stringify(makeGraphqlResponse([badFieldDiscussion('updatedAt')])) },
    { name: 'missing locked', stdout: JSON.stringify(makeGraphqlResponse([badFieldDiscussion('locked')])) },
    { name: 'missing category', stdout: JSON.stringify(makeGraphqlResponse([badFieldDiscussion('category')])) },
    { name: 'category with blank slug', stdout: JSON.stringify(makeGraphqlResponse([makeDiscussion({ category: { slug: '  ' } })])) },
    { name: 'invalid author object', stdout: JSON.stringify(makeGraphqlResponse([makeDiscussion({ author: {} })])) },
    { name: 'malformed comments (null)', stdout: JSON.stringify(makeGraphqlResponse([makeDiscussion({ comments: null })])) },
    { name: 'malformed comments.totalCount', stdout: JSON.stringify(makeGraphqlResponse([makeDiscussion({ comments: { totalCount: -1, nodes: [] } })])) },
    { name: 'malformed comments.nodes', stdout: JSON.stringify(makeGraphqlResponse([makeDiscussion({ comments: { totalCount: 1, nodes: [null] } })])) },
    { name: 'malformed comment replies (null)', stdout: JSON.stringify(makeGraphqlResponse([makeDiscussion({ comments: { totalCount: 1, nodes: [makeComment({ replies: null })] } })])) },
    { name: 'malformed reply item (null)', stdout: JSON.stringify(makeGraphqlResponse([makeDiscussion({ comments: { totalCount: 1, nodes: [makeComment({ replies: { nodes: [null] } })] } })])) },
    { name: 'hasDiscussionsEnabled is false', stdout: JSON.stringify(makeGraphqlResponse([], { hasDiscussionsEnabled: false })) },
    { name: 'hasDiscussionsEnabled missing', stdout: JSON.stringify(makeGraphqlResponse([], { hasDiscussionsEnabled: undefined })) },
    { name: 'repository isPrivate true', stdout: JSON.stringify(makeGraphqlResponse([], { isPrivate: true })) },
    { name: 'GraphQL errors array non-empty', stdout: JSON.stringify(makeGraphqlResponse([], {}, { errors: [{ message: 'rate limited' }] })) },
    { name: 'invalid JSON stdout', stdout: '{not valid json' },
    { name: 'empty stdout', stdout: '' },
    { name: 'gh exits non-zero', stdout: '', stderr: 'HTTP 502 Bad Gateway', exitCode: 1 },
  ];

  for (const tc of cases) {
    withSandbox(dir => {
      const outPath = join(dir, 'discussions.json');
      writeFileSync(outPath, SENTINEL_SNAPSHOT, 'utf8');
      const ghPath = createFakeGh(dir, {
        stdout: tc.stdout,
        stderr: tc.stderr || '',
        exitCode: tc.exitCode ?? 0,
      });

      const result = runSync(ghPath, outPath);
      assert.notEqual(result.status, 0, `Case "${tc.name}" must exit non-zero`);
      assert.ok(result.stderr.trim().length > 0, `Case "${tc.name}" must write diagnostic to stderr`);
      assert.equal(readFileSync(outPath, 'utf8'), SENTINEL_SNAPSHOT, `Case "${tc.name}" must not modify existing snapshot`);
      assertNoTempFiles(dir);
    });
  }
});

test('atomic write cleans up temporary file when rename fails', () => {
  withSandbox(dir => {
    const targetDir = join(dir, 'discussions.json');
    mkdirSync(targetDir);
    const ghPath = createFakeGh(dir, {
      stdout: JSON.stringify(makeGraphqlResponse([])),
    });

    const result = runSync(ghPath, targetDir);
    assert.notEqual(result.status, 0);
    assert.ok(result.stderr.trim().length > 0);
    assertNoTempFiles(dir);
  });
});
