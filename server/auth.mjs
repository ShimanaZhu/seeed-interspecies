import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { check } from './media.mjs';
import { transaction } from './database.mjs';

const randomToken = () => randomBytes(32).toString('base64url');
const digest = value => createHash('sha256').update(value).digest('base64url');
const sessionLife = 7 * 24 * 3600;
const makeCookie = (name, value, seconds) =>
  name + '=' + value + '; HttpOnly; Path=/api; SameSite=Lax; Max-Age=' + seconds;

function readCookie(req, name) {
  const value = (req.headers.cookie || '').split(';').map(s => s.trim()).find(s => s.startsWith(name + '='));
  return value?.slice(name.length + 1) || '';
}

// The immutable, authenticated provider ID is the only account key.
// A rename updates the verified URL but preserves the member's own profile and projects.
function account(db, { githubId, login }) {
  const url = 'https://github.com/' + login;
  const existing = db.prepare('UPDATE users SET github=? WHERE github_id=? RETURNING id').get(url, githubId);
  if (existing) return existing.id;
  const id = randomUUID();
  db.prepare('INSERT INTO users(id,github_id,handle,name,github,created_at) VALUES(?,?,?,?,?,?)')
    .run(id, githubId, 'field-' + id.slice(0, 12), login, url, Date.now());
  return id;
}

// Only use known error categories. Never propagate provider text, codes or tokens.
function rejectGitHub(reason) {
  switch (reason) {
    case 'incorrect_client_credentials': return check(false, 502, 'github-credentials');
    case 'redirect_uri_mismatch': return check(false, 502, 'github-redirect');
    case 'bad_verification_code': return check(false, 401, 'github-code');
    case 'unverified_user_email': return check(false, 401, 'github-email');
    case 'access_denied': return check(false, 401, 'github-cancelled');
    default: return check(false, 401, 'github-denied');
  }
}

async function githubJson(request, url, init) {
  let response, data;
  try {
    response = await request(url, { ...init, redirect: 'error', signal: AbortSignal.timeout(10000) });
    data = await response.json();
  } catch {
    check(false, 502, 'github-unavailable');
  }
  check(response.status !== 429 && !(response.status === 403 && response.headers.get('x-ratelimit-remaining') === '0'),
    429, 'github-rate-limit');
  // GitHub can return HTTP 200 with an OAuth error instead of an access token.
  if (data?.error) rejectGitHub(data.error);
  check(response.ok && data, 502, 'github-unavailable');
  return data;
}

async function exchangeGitHub(github, code, verifier, redirectUri, request) {
  const { access_token } = await githubJson(request, 'https://github.com/login/oauth/access_token', {
    method: 'POST', headers: { Accept: 'application/json' },
    body: new URLSearchParams({ client_id: github.id, client_secret: github.secret, code,
      redirect_uri: redirectUri, code_verifier: verifier }),
  });
  check(typeof access_token === 'string' && access_token, 401, 'github-denied');
  // Only fetch the authenticated profile. The OAuth token never enters SQLite or the client.
  const user = await githubJson(request, 'https://api.github.com/user', {
    headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + access_token },
  });
  check(Number.isSafeInteger(user.id) && user.id > 0 && typeof user.login === 'string'
    && /^[a-z0-9-]{1,39}$/i.test(user.login), 502, 'github-unavailable');
  return { githubId: String(user.id), login: user.login };
}

export function createAuth(db, { github, request = fetch, now = Date.now, publicOrigin }) {
  const cookie = (name, value, seconds) => makeCookie(name, value, seconds) + (publicOrigin ? '; Secure' : '');
  const flows = new Map();

  function prune(map) {
    for (const [key, entry] of map) if (entry.expires <= now()) map.delete(key);
    check(map.size < 500, 429, 'try-later');
  }

  function login(identity, req, res) {
    const token = randomToken();
    transaction(db, () => {
      const id = account(db, identity);
      db.prepare('DELETE FROM sessions WHERE expires_at<=? OR digest=?').run(now(), digest(readCookie(req, 'odl_sid')));
      db.prepare('INSERT INTO sessions(digest,user_id,expires_at) VALUES(?,?,?)')
        .run(digest(token), id, now() + sessionLife * 1000);
    });
    res.appendHeader('Set-Cookie', cookie('odl_sid', token, sessionLife));
  }

  return {
    current(req) {
      const token = readCookie(req, 'odl_sid');
      if (!token) return null;
      return db.prepare('SELECT u.* FROM sessions s JOIN users u ON u.id=s.user_id WHERE u.github_id IS NOT NULL AND s.digest=? AND s.expires_at>?')
        .get(digest(token), now()) || null;
    },
    logout(req, res) {
      db.prepare('DELETE FROM sessions WHERE digest=?').run(digest(readCookie(req, 'odl_sid')));
      res.appendHeader('Set-Cookie', cookie('odl_sid', '', 0));
    },
    startGitHub(res, callback) {
      check(github, 503, 'github-not-configured');
      prune(flows);
      const state = randomToken(), nonce = randomToken(), verifier = randomToken();
      flows.set(state, { nonce, verifier, expires: now() + 600000 });
      res.appendHeader('Set-Cookie', cookie('odl_flow', nonce, 600));
      const url = new URL('https://github.com/login/oauth/authorize');
      url.search = new URLSearchParams({ client_id: github.id, redirect_uri: callback, state,
        code_challenge: digest(verifier), code_challenge_method: 'S256' });
      return url.href;
    },
    async finishGitHub(req, res, params, callback) {
      check(github, 503, 'github-not-configured');
      const state = params.get('state'), code = params.get('code');
      const flow = flows.get(state);
      check(flow && flow.expires > now() && flow.nonce === readCookie(req, 'odl_flow'), 401, 'invalid-oauth-state');
      flows.delete(state);
      res.appendHeader('Set-Cookie', cookie('odl_flow', '', 0));
      if (params.has('error')) rejectGitHub(params.get('error'));
      check(code, 401, 'github-denied');
      login(await exchangeGitHub(github, code, flow.verifier, callback, request), req, res);
    },
  };
}
