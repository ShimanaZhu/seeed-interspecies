// Read-only, authenticated build step. Only explicitly tagged public discussions
// enter the static mirror. GitHub remains the full history and moderation source.
import { execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import {
  closeSync, fsyncSync, mkdirSync, openSync, realpathSync, renameSync, rmSync, writeFileSync,
} from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FORUM_REPO, SYNC_LIMITS, normalizeThread, normalizeThreads } from '../src/lib/forum.js';

const query = `query Forum($owner:String!, $name:String!) {
  repository(owner:$owner, name:$name) {
    isPrivate hasDiscussionsEnabled
    discussions(first:${SYNC_LIMITS.discussions}, orderBy:{field:UPDATED_AT,direction:DESC}) {
      nodes {
        number title body createdAt updatedAt locked
        category { slug }
        author { login }
        comments(first:${SYNC_LIMITS.comments}) {
          totalCount nodes {
            isMinimized body createdAt author { login }
            replies(first:${SYNC_LIMITS.replies}) { nodes { isMinimized body createdAt author { login } } }
          }
        }
      }
    }
  }
}`;

const ISO_TIMESTAMP_RE = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d{1,9})?(?:Z|([+-])(\d{2}):(\d{2}))$/;

const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const isNonBlankText = value => typeof value === 'string' && value.trim().length > 0;

function daysInMonth(year, month) {
  if (month === 2) {
    const isLeap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
    return isLeap ? 29 : 28;
  }
  if (month === 4 || month === 6 || month === 9 || month === 11) return 30;
  return 31;
}

function isValidDate(value) {
  if (typeof value !== 'string') return false;
  const match = ISO_TIMESTAMP_RE.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  const second = Number(match[6]);
  if (month < 1 || month > 12) return false;
  if (day < 1 || day > daysInMonth(year, month)) return false;
  if (hour > 23 || minute > 59 || second > 59) return false;
  if (match[7] !== undefined) {
    const offsetHour = Number(match[8]);
    const offsetMinute = Number(match[9]);
    if (offsetHour > 23 || offsetMinute > 59) return false;
  }
  return Number.isFinite(Date.parse(value));
}

function requireBoolean(value, label, field) {
  if (typeof value !== 'boolean') {
    throw new Error(`Invalid ${label}: ${field} must be a boolean.`);
  }
  return value;
}

function validateAuthor(author, label) {
  if (author === null) return null;
  if (!isRecord(author) || !isNonBlankText(author.login)) {
    throw new Error(`Invalid ${label}: author must be null or { login: non-empty string }.`);
  }
  return { login: author.login };
}

function validateAndProjectReplies(replies, label) {
  if (!isRecord(replies) || !Array.isArray(replies.nodes)) {
    throw new Error(`Invalid ${label}: replies.nodes must be an array.`);
  }
  const projected = [];
  for (let i = 0; i < replies.nodes.length; i++) {
    const reply = replies.nodes[i];
    const replyLabel = `${label}.replies[${i}]`;
    if (!isRecord(reply)) throw new Error(`Invalid ${replyLabel}: expected object.`);
    const isMinimized = requireBoolean(reply.isMinimized, replyLabel, 'isMinimized');
    if (typeof reply.body !== 'string') throw new Error(`Invalid ${replyLabel}: body must be a string.`);
    if (!isValidDate(reply.createdAt)) throw new Error(`Invalid ${replyLabel}: createdAt must be a valid timestamp.`);
    const author = validateAuthor(reply.author, replyLabel);
    if (!isMinimized && projected.length < SYNC_LIMITS.replies) {
      projected.push({
        isMinimized: false,
        body: reply.body,
        createdAt: reply.createdAt,
        author,
      });
    }
  }
  return projected;
}

function validateAndProjectComments(comments, number) {
  const label = `discussion #${number}.comments`;
  if (!isRecord(comments)) throw new Error(`Invalid ${label}: expected object.`);
  if (!Number.isSafeInteger(comments.totalCount) || comments.totalCount < 0) {
    throw new Error(`Invalid ${label}: totalCount must be a non-negative safe integer.`);
  }
  if (!Array.isArray(comments.nodes)) throw new Error(`Invalid ${label}: nodes must be an array.`);

  const projected = [];
  for (let i = 0; i < comments.nodes.length; i++) {
    const comment = comments.nodes[i];
    const commentLabel = `${label}[${i}]`;
    if (!isRecord(comment)) throw new Error(`Invalid ${commentLabel}: expected object.`);
    const isMinimized = requireBoolean(comment.isMinimized, commentLabel, 'isMinimized');
    if (typeof comment.body !== 'string') throw new Error(`Invalid ${commentLabel}: body must be a string.`);
    if (!isValidDate(comment.createdAt)) throw new Error(`Invalid ${commentLabel}: createdAt must be a valid timestamp.`);
    const author = validateAuthor(comment.author, commentLabel);
    const replies = validateAndProjectReplies(comment.replies, commentLabel);
    if (!isMinimized && projected.length < SYNC_LIMITS.comments) {
      projected.push({
        isMinimized: false,
        body: comment.body,
        createdAt: comment.createdAt,
        author,
        replies: { nodes: replies },
      });
    }
  }
  return { totalCount: comments.totalCount, nodes: projected };
}

export function buildSnapshot(response) {
  if (!isRecord(response)) throw new Error('Invalid GraphQL response: expected JSON object.');
  if (response.errors !== undefined) {
    if (!Array.isArray(response.errors)) throw new Error('Invalid GraphQL response: errors must be an array.');
    if (response.errors.length > 0) throw new Error(`GitHub GraphQL returned ${response.errors.length} error(s).`);
  }
  if (!isRecord(response.data) || !isRecord(response.data.repository)) {
    throw new Error('Invalid GraphQL response: missing data.repository object.');
  }
  const repo = response.data.repository;
  if (repo.isPrivate !== false) {
    throw new Error('Cannot sync: repository is not explicitly public (isPrivate !== false).');
  }
  if (repo.hasDiscussionsEnabled !== true) {
    throw new Error('Cannot sync: repository does not have Discussions enabled (hasDiscussionsEnabled !== true).');
  }
  if (!isRecord(repo.discussions) || !Array.isArray(repo.discussions.nodes)) {
    throw new Error('Invalid GraphQL response: discussions.nodes must be an array.');
  }

  const seenNumbers = new Set();
  const nodes = [];

  for (let i = 0; i < repo.discussions.nodes.length; i++) {
    const row = repo.discussions.nodes[i];
    if (!isRecord(row)) throw new Error(`Invalid discussion at index ${i}: expected object.`);
    if (!Number.isSafeInteger(row.number) || row.number < 1) {
      throw new Error(`Invalid discussion at index ${i}: number must be a positive safe integer.`);
    }
    if (seenNumbers.has(row.number)) {
      throw new Error(`Duplicate discussion number ${row.number} in GraphQL response.`);
    }
    seenNumbers.add(row.number);

    if (!isNonBlankText(row.title)) {
      throw new Error(`Invalid discussion #${row.number}: title must be a non-empty string.`);
    }
    if (typeof row.body !== 'string') {
      throw new Error(`Invalid discussion #${row.number}: body must be a string.`);
    }
    if (!isValidDate(row.createdAt)) {
      throw new Error(`Invalid discussion #${row.number}: createdAt must be a valid timestamp.`);
    }
    if (!isValidDate(row.updatedAt)) {
      throw new Error(`Invalid discussion #${row.number}: updatedAt must be a valid timestamp.`);
    }
    if (typeof row.locked !== 'boolean') {
      throw new Error(`Invalid discussion #${row.number}: locked must be a boolean.`);
    }
    if (!isRecord(row.category) || !isNonBlankText(row.category.slug)) {
      throw new Error(`Invalid discussion #${row.number}: category.slug must be a non-empty string.`);
    }
    if (Object.hasOwn(row, 'isMinimized') && typeof row.isMinimized !== 'boolean') {
      throw new Error(`Invalid discussion #${row.number}: isMinimized must be a boolean when present.`);
    }
    if (Object.hasOwn(row, 'isHidden') && typeof row.isHidden !== 'boolean') {
      throw new Error(`Invalid discussion #${row.number}: isHidden must be a boolean when present.`);
    }

    const author = validateAuthor(row.author, `discussion #${row.number}`);
    const comments = validateAndProjectComments(row.comments, row.number);

    if (i >= SYNC_LIMITS.discussions) continue;
    if (row.isMinimized === true || row.isHidden === true) continue;

    const projected = {
      number: row.number,
      title: row.title,
      body: row.body,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      locked: row.locked,
      author,
      comments,
    };

    if (!normalizeThread(projected)) continue;
    nodes.push(projected);
  }

  const snapshot = { repo: FORUM_REPO, nodes };
  const serialized = JSON.stringify(snapshot) + '\n';
  const verified = JSON.parse(serialized);
  if (verified?.repo !== FORUM_REPO || !Array.isArray(verified.nodes) ||
      normalizeThreads(verified.nodes).length !== nodes.length) {
    throw new Error('Serialized snapshot failed self-verification.');
  }
  return { snapshot, serialized };
}

export function atomicWriteFile(outputPath, content) {
  const target = resolve(outputPath);
  const dir = dirname(target);
  const tempPath = join(dir, `.${basename(target)}.${process.pid}.${randomBytes(6).toString('hex')}.tmp`);
  let fd;
  let tempCreated = false;
  try {
    mkdirSync(dir, { recursive: true });
    fd = openSync(tempPath, 'wx', 0o644);
    tempCreated = true;
    writeFileSync(fd, content, 'utf8');
    fsyncSync(fd);
    closeSync(fd);
    fd = undefined;
    renameSync(tempPath, target);
    tempCreated = false;
  } finally {
    if (fd !== undefined) {
      try { closeSync(fd); } catch {}
    }
    if (tempCreated) {
      try { rmSync(tempPath, { force: true }); } catch {}
    }
  }
}

function fetchDiscussions(owner, name) {
  let raw;
  try {
    raw = execFileSync(process.env.GH_BIN || 'gh', [
      'api', 'graphql', '-f', 'query=' + query, '-f', 'owner=' + owner, '-f', 'name=' + name,
    ], { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024, timeout: 60000 });
  } catch (error) {
    const detail = typeof error?.stderr === 'string' && error.stderr.trim()
      ? error.stderr.trim()
      : (error?.message || 'unknown error');
    throw new Error(`gh api graphql failed: ${detail}`);
  }
  try {
    return JSON.parse(raw);
  } catch (error) {
    throw new Error(`Invalid JSON from GitHub GraphQL API: ${error.message}`);
  }
}

function main() {
  const [owner, name] = FORUM_REPO.split('/');
  const response = fetchDiscussions(owner, name);
  const { snapshot, serialized } = buildSnapshot(response);
  const outputPath = process.argv[2]
    ? resolve(process.argv[2])
    : fileURLToPath(new URL('../public/community/discussions.json', import.meta.url));
  atomicWriteFile(outputPath, serialized);
  console.log(`Synced ${snapshot.nodes.length} public community posts from ${FORUM_REPO}.`);
}

function isMainModule() {
  if (!process.argv[1]) return false;
  try {
    return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
}

if (isMainModule()) {
  try {
    main();
  } catch (error) {
    console.error(`Sync failed: ${error?.message || error}`);
    process.exitCode = 1;
  }
}
