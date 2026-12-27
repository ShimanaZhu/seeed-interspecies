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

function invitations(raw) {
  // Only local development without an inbox may omit the list (enforced at startup).
  if (raw === undefined) return null;
  const names = new Set(typeof raw === 'string' ? raw.split(',').map(name => name.trim().toLowerCase()) : []);
  if (!names.size || names.size > 20 || [...names].some(name => !/^[a-z0-9](?:[a-z0-9]|-(?=[a-z0-9])){0,38}$/.test(name))) {
    throw Error('ODL_ALLOWED_GITHUB_LOGINS must contain 1–20 comma-separated GitHub logins');
  }
  return names;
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

export function createAuth(db, { github, request = fetch, now = Date.now, publicOrigin, allowedGithubLogins }) {
  const cookie = (name, value, seconds) => makeCookie(name, value, seconds) + (publicOrigin ? '; Secure' : '');
  const flows = new Map();
  const starts = new Map();
  const allowed = invitations(allowedGithubLogins);
  const invitation = db.prepare('SELECT user_id FROM github_invitations WHERE login=?');
  const bind = db.prepare('INSERT OR IGNORE INTO github_invitations(login,user_id) VALUES(?,?)');

  function admitted(user) {
    if (!user || user.disabled) return false;
    if (!allowed) return true;
    const login = /^https:\/\/github\.com\/([a-z0-9-]+)$/i.exec(user.github)?.[1].toLowerCase();
    return allowed.has(login) && invitation.get(login)?.user_id === user.id;
  }

  if (allowed) transaction(db, () => {
    // Existing GitHub profiles predate invitations. Only bind a verified, unambiguous
    // provider URL. A display name or editable profile handle cannot confer access.
    const linked = db.prepare('SELECT id FROM users WHERE github_id IS NOT NULL AND github=? COLLATE NOCASE');
    for (const login of allowed) {
      const owners = linked.all('https://github.com/' + login);
      if (owners.length === 1) bind.run(login, owners[0].id);
    }
    // Removing a member from the list and later adding them back requires a fresh login.
    const remove = db.prepare('DELETE FROM sessions WHERE user_id=?');
    for (const user of db.prepare('SELECT id,github,disabled FROM users WHERE id IN (SELECT user_id FROM sessions)').all()) {
      if (!admitted(user)) remove.run(user.id);
    }
  });

  function reserveFlow(ip) {
    const time = now();
    let pending = 0;
    for (const [state, flow] of flows) {
      if (flow.expires <= time) flows.delete(state);
      else if (flow.ip === ip) pending++;
    }
    for (const [key, entry] of starts) if (entry.reset <= time) starts.delete(key);
    check(flows.size < 500 && pending < 8, 429, 'try-later');
    const entry = starts.get(ip) || { count: 0, reset: time + 60000 };
    check(entry.count < 12 && (starts.has(ip) || starts.size < 1000), 429, 'try-later');
    entry.count++;
    starts.set(ip, entry);
  }

  function login(identity, req, res) {
    const token = randomToken();
    const failure = transaction(db, () => {
      const user = db.prepare('SELECT id,disabled FROM users WHERE github_id=?').get(identity.githubId);
      const name = identity.login.toLowerCase();
      const owner = allowed && invitation.get(name);
      if (user?.disabled || (allowed && !allowed.has(name)) || (owner && owner.user_id !== user?.id)) {
        // Commit revocation even when a previously invited user has renamed their account.
        if (user) db.prepare('DELETE FROM sessions WHERE user_id=?').run(user.id);
        return user?.disabled ? 'account-disabled' : 'github-not-allowed';
      }
      const id = account(db, identity);
      if (allowed) bind.run(name, id);
      db.prepare('DELETE FROM sessions WHERE expires_at<=? OR digest=?').run(now(), digest(readCookie(req, 'odl_sid')));
      db.prepare('INSERT INTO sessions(digest,user_id,expires_at) VALUES(?,?,?)')
        .run(digest(token), id, now() + sessionLife * 1000);
    });
    if (failure) check(false, 403, failure);
    res.appendHeader('Set-Cookie', cookie('odl_sid', token, sessionLife));
  }

  return {
    current(req) {
      const token = readCookie(req, 'odl_sid');
      if (!token) return null;
      const user = db.prepare('SELECT u.* FROM sessions s JOIN users u ON u.id=s.user_id WHERE u.github_id IS NOT NULL AND s.digest=? AND s.expires_at>?')
        .get(digest(token), now());
      return admitted(user) ? user : null;
    },
    logout(req, res) {
      db.prepare('DELETE FROM sessions WHERE digest=?').run(digest(readCookie(req, 'odl_sid')));
      res.appendHeader('Set-Cookie', cookie('odl_sid', '', 0));
    },
    startGitHub(res, callback, ip = 'local') {
      check(github, 503, 'github-not-configured');
      reserveFlow(ip);
      const state = randomToken(), nonce = randomToken(), verifier = randomToken();
      flows.set(state, { nonce, verifier, ip, expires: now() + 600000 });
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
