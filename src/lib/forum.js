// Public, anonymous reads only. GitHub handles authentication, submission,
// moderation and account deletion. Untrusted content stays plain text.
export const FORUM_REPO = 'ShimanaZhu/seeed-interspecies';
export const FORUM_URL = `https://github.com/${FORUM_REPO}/issues`;
const endpoint = `https://api.github.com/repos/${FORUM_REPO}/issues`;
const marker = /^<!-- odl:(help|field|build|event):([a-z0-9-]*) -->\s*/;

async function fetchPublic(path, refresh = false) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8500);
  try {
    const response = await fetch(endpoint + path, {
      cache: refresh ? 'reload' : 'default',
      signal: controller.signal, credentials: 'omit', referrerPolicy: 'no-referrer',
      headers: { Accept: 'application/vnd.github+json' },
    });
    if (response.status === 429 || response.status === 403 && response.headers.get('x-ratelimit-remaining') === '0') {
      throw new Error('rate-limit');
    }
    if (!response.ok) throw new Error(`Forum returned ${response.status}`);
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

function thread(issue) {
  if (issue.pull_request || !Number.isSafeInteger(issue.number)) return null;
  const body = issue.body || '';
  const meta = body.match(marker);
  if (!meta) return null;
  return {
    number: issue.number, author: issue.user?.login || 'ghost', title: issue.title,
    replies: issue.comments, url: `${FORUM_URL}/${issue.number}`,
    updated: issue.updated_at, kind: meta[1], topic: meta[2], body: body.slice(meta[0].length),
    locked: !!issue.locked,
  };
}

export async function loadThreads(refresh = false) {
  const data = await fetchPublic('?state=all&per_page=100&sort=updated&direction=desc', refresh);
  return data.map(thread).filter(Boolean);
}

export async function loadThread(number, refresh = false) {
  return thread(await fetchPublic('/' + number, refresh));
}

export async function loadReplies(number, refresh = false) {
  const comments = await fetchPublic(`/${number}/comments?per_page=100`, refresh);
  return comments.map(comment=>({
    author: comment.user?.login || 'ghost', body: comment.body || '', date: comment.created_at,
  }));
}

export function preparePost({ title, body, kind, topic }) {
  const url = new URL(FORUM_URL + '/new');
  url.searchParams.set('title', title.trim());
  url.searchParams.set('body', `<!-- odl:${kind}:${topic} -->\n\n${body.trim()}`);
  return url.href;
}
