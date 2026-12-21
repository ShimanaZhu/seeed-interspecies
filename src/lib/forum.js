import { CATEGORIES } from '../data/community.js';
import { THEMES, themeForScene } from '../data/themes.js';
import { validScene, validateContribution, contentFields } from './contributions.js';

// The mirror and all public handoffs use the same repository. No credentials in the site.
export const FORUM_REPO = 'rebeccah321/seeed-interspecies';
export const FORUM_URL = `https://github.com/${FORUM_REPO}/discussions`;
export const SYNC_LIMITS = { discussions: 100, comments: 10, replies: 5 };
const categories = { help:'q-a', field:'general', event:'general', build:'show-and-tell', scene:'ideas', blog:'show-and-tell' };
const marker = /^<!-- odl:v2:(help|field|event|build|scene|blog):([a-z-]+):([a-z0-9-]*) -->\s*/;
const isText = value => typeof value === 'string';
const date = value => isText(value) && Number.isFinite(Date.parse(value)) ? new Date(value).toISOString() : '';
const username = actor => isText(actor?.login) && actor.login.trim() ? actor.login : 'ghost';

export function validateDraft(value, published = [], complete = false) {
  return !!value && isText(value.kind) && Object.hasOwn(CATEGORIES, value.kind)
    && isText(value.topic) && validScene(value.theme, value.topic, published)
    && isText(value.title) && value.title.length <= 95
    && isText(value.body) && value.body.length <= 1000
    && (!complete || !!(value.title.trim() && value.body.trim()));
}

function handoff(title, message, kind, theme, topic) {
  const body = `<!-- odl:v2:${kind}:${theme}:${topic} -->\n\n${message}`;
  const url = new URL(FORUM_URL + '/new');
  url.searchParams.set('category', categories[kind]);
  url.searchParams.set('title', title);
  const shortURL = url.href;
  url.searchParams.set('body', body);
  return { title, body, url: url.href.length <= 7500 ? url.href : shortURL };
}

export function preparePost(draft, published = []) {
  if (!validateDraft(draft, published, true)) throw new Error('invalid');
  return handoff(draft.title.trim(), draft.body.trim(), draft.kind, draft.theme, draft.topic);
}

const fields = ['author', 'summary', 'equipment', 'method', 'results', 'link'];
export function prepareContribution(entry, lang = 'zh') {
  const headings = lang === 'en'
    ? ['Byline', 'Summary', 'Equipment', 'Method', entry.type === 'scene' ? 'Contributions wanted' : 'Results', 'References']
    : ['公开署名', '摘要', '设备与材料', '方法', entry.type === 'scene' ? '需要的贡献' : '试用结果', '参考资料'];
  const text = fields.map((key, i) =>
    `<!-- field:${key} -->\n### ${headings[i]}\n\n${entry[key] || ''}`).join('\n\n');
  return handoff(entry.title, text, entry.type, entry.theme, entry.scene);
}

function readArticle(post, type) {
  const parts = post.body.split(/<!-- field:(\w+) -->\r?\n### [^\n]*\n/);
  if (parts.length !== fields.length * 2 + 1) return null;
  const article = { type, theme: post.theme, scene: post.topic, title: post.title, consent: true };
  for (let i=0; i<fields.length; i++) {
    if (parts[2*i+1] !== fields[i]) return null;
    article[fields[i]] = parts[2*i+2].trim();
  }
  // A parent scene can be older than the most recent 100 discussions.
  const reference = [{ type:'scene', id:post.topic, theme:post.theme }];
  if (!validateContribution(article, reference)) return null;
  return { ...contentFields(article), id: type + '-' + post.number, url: post.url,
    publishedAt: post.created || post.updated };
}

function comments(nodes, nested = false) {
  if (!Array.isArray(nodes)) return [];
  const limit = nested ? SYNC_LIMITS.replies : SYNC_LIMITS.comments;
  const result = [];
  let count = 0;
  for (const comment of nodes) {
    if (!isText(comment?.body) || comment.isMinimized) continue;
    result.push({ author: username(comment.author), body: comment.body, date: date(comment.createdAt), nested });
    if (!nested) result.push(...comments(comment.replies?.nodes, true));
    if (++count >= limit) break;
  }
  return result;
}

export function normalizeThread(row) {
  if (!Number.isSafeInteger(row?.number) || row.number < 1 ||
      !isText(row.title) || !row.title.trim() || !isText(row.body)) return null;
  const meta = row.body.match(marker);
  if (!meta || !THEMES.some(t => t.id === meta[2])) return null;
  const [,kind,theme,topic] = meta;
  if (topic && themeForScene(topic)?.id !== theme && !/^scene-[1-9]\d*$/.test(topic)) return null;
  const responses = comments(row.comments?.nodes);
  const count = row.comments?.totalCount;
  const post = {
    number: row.number, author: username(row.author), title: row.title,
    url: `${FORUM_URL}/${row.number}`, created: date(row.createdAt), updated: date(row.updatedAt),
    locked: row.locked === true, theme, topic, kind, body: row.body.slice(meta[0].length),
    responses, replies: Number.isSafeInteger(count) && count >= 0 ? count : responses.length,
  };
  if (kind === 'scene' || kind === 'blog') {
    const article = readArticle(post, kind);
    if (!article) return null;
    post.article = article;
    post.kind = 'build';
    post.body = article.summary;
    if (kind === 'scene') post.topic = article.id;
  }
  return post;
}

export function normalizeThreads(nodes) {
  if (!Array.isArray(nodes)) throw new Error('unavailable');
  return nodes.slice(0, SYNC_LIMITS.discussions).flatMap(row => {
    const post = normalizeThread(row);
    return post ? [post] : [];
  });
}

export function retryDelay(headers) {
  const after = headers.get('retry-after');
  if (!after) return null;
  const seconds = /^\d+$/.test(after) ? Number(after) : (Date.parse(after) - Date.now())/1000;
  return Number.isFinite(seconds) ? Math.max(1,Math.ceil(seconds)) : null;
}

let pending;
export function loadThreads(refresh = false) {
  if (pending && !refresh) return pending;
  pending = readSnapshot(refresh).catch(error => { pending=undefined; throw error; });
  return pending;
}

async function readSnapshot(refresh) {
  const base = (import.meta.env?.BASE_URL || '/').replace(/\/+$/, '');
  const response = await fetch(base + '/community/discussions.json', {
    credentials:'omit', referrerPolicy:'no-referrer', signal:AbortSignal.timeout(10000),
    cache:refresh ? 'reload' : 'default',
  });
  if (!response.ok) {
    const delay = retryDelay(response.headers);
    if (response.status === 429 || (response.status === 403 &&
      (delay !== null || response.headers.get('x-ratelimit-remaining') === '0'))) {
      throw Object.assign(new Error('rate-limit'),{retryAfter:delay});
    }
    throw new Error('unavailable');
  }
  const snapshot = await response.json();
  if (snapshot?.repo !== FORUM_REPO) throw new Error('unavailable');
  return normalizeThreads(snapshot.nodes);
}

export function filterKind(params) {
  if (params.get('topic') || params.get('thread')) return 'all';
  const kind=params.get('kind');
  return Object.hasOwn(CATEGORIES,kind) ? kind : 'all';
}
