import { createServer } from 'node:http';
import { createAuth } from './auth.mjs';
import { check, MAX_FILE } from './media.mjs';
import { deleteImage, listImages, readImage, upload } from './images.mjs';
import { profile, updateProfile } from './profiles.mjs';
import { profileHandle } from '../src/lib/profile-handle.js';
import { deleteDraft, listProjects, pagination, project, review, saveDraft, submit } from './projects.mjs';
import { ensureSpace, storagePolicy } from './policy.mjs';
import { proxyClientIp } from './proxy.mjs';
import { submissionFiles, streamPackage, createSubmissionLimits } from './submissions.mjs';

function reply(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

async function read(req, limit) {
  check(Number(req.headers['content-length'] || 0) <= limit, 413, 'too-large');
  const chunks = [];
  let length = 0;
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    length += chunk.length;
    check(length <= limit, 413, 'too-large');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

async function json(req) {
  check(req.headers['content-type']?.split(';')[0].trim() === 'application/json', 415, 'expected-json');
  const bytes = await read(req, 160 * 1024);
  let value;
  try { value = JSON.parse(bytes.toString()); }
  catch { check(false, 400, 'invalid-json'); }
  check(value && typeof value === 'object' && !Array.isArray(value), 400, 'invalid-json');
  return value;
}

function redirect(res, url) {
  res.writeHead(302, { Location: url });
  res.end();
}

const loginFailures = new Set([
  'invalid-oauth-state', 'github-credentials', 'github-redirect', 'github-cancelled',
  'github-email', 'github-code', 'github-rate-limit', 'github-unavailable',
  'github-not-allowed', 'account-disabled',
]);

export function createApi(store, options = {}) {
  const { db } = store;
  const auth = createAuth(db, options);
  const jobs = createSubmissionLimits();
  const limits = options.limits ?? storagePolicy();
  let uploads = 0;
  const sending = new Set();
  const clients = new Map();
  let nextProxyWarning = 0;
  const { publicOrigin, frontend, loginPath = '/network/login/' } = options;
  function throttle(req, authRoute) {
    const key = publicOrigin ? proxyClientIp(req) : 'local';
    const now = Date.now();
    if (!key && now >= nextProxyWarning) {
      nextProxyWarning = now + 60_000;
      console.error('Community proxy misconfigured. The loopback proxy must overwrite X-Real-IP with one client address.');
    }
    check(key, 503, 'invalid-proxy');
    if (req.method === 'GET' && !authRoute) return key;
    if (clients.size > 1000) {
      for (const [id, value] of clients) if (value.reset <= now) clients.delete(id);
      check(clients.size < 10000 || clients.has(key), 429, 'try-later');
    }
    if (!clients.has(key) || clients.get(key).reset <= now) {
      clients.set(key, { reset: now + 60000, logins: 0, writes: 0 });
    }
    const client = clients.get(key);
    if (req.method !== 'GET') check(++client.writes <= 180, 429, 'try-later');
    if (authRoute) check(++client.logins <= 40, 429, 'try-later');
    return key;
  }

  async function handle(req, res) {
    const host = '127.0.0.1:' + req.socket.localPort;
    const base = publicOrigin || 'http://' + host;
    const { method, headers } = req;
    check((headers.host === host || headers.host === new URL(base).host) && req.url.startsWith('/api/'), 403, 'invalid-host');
    const url = new URL(req.url, base);
    const path = url.pathname;
    const query = url.searchParams;
    const origin = headers.origin;
    if (origin || method !== 'GET') {
      check(origin && (origin === base || origin === options.frontend), 403, 'invalid-origin');
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Vary', 'Origin');
    }
    if (method === 'OPTIONS') {
      res.writeHead(204, { 'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE',
        'Access-Control-Allow-Headers': 'Content-Type, X-ODL-Member' });
      return res.end();
    }
    const authRoute = path.startsWith('/api/auth/');
    const ip = method !== 'GET' || authRoute || path === '/api/health' || path === '/api/session'
      ? throttle(req, authRoute) : undefined;
    const route = method + ' ' + path;
    const callback = base + '/api/auth/github/callback';
    if (route === 'GET /api/health') {
      db.prepare('SELECT 1').get();
      return reply(res, 200, { ok: true, github: Boolean(options.github),
        ...(publicOrigin ? { proxy: 'validated', publicOrigin, frontend, loginPath } : {}) });
    }
    if (route === 'GET /api/session') {
      const member = auth.current(req);
      return reply(res, 200, { user: member ? profile(member, true) : null,
        ...(member && options.inbox ? { githubReview:true } : {}),
        github: Boolean(options.github) });
    }
    if (route === 'GET /api/auth/github') return redirect(res, auth.startGitHub(res, callback, ip));
    if (route === 'GET /api/auth/github/callback') {
      try {
        await auth.finishGitHub(req, res, query, callback);
      } catch (error) {
        if (!options.redirectLogin || !error.status) throw error;
        const reason = loginFailures.has(error.message) ? '&reason=' + error.message : '';
        return redirect(res, frontend + loginPath + '?oauth=failed' + reason);
      }
      return redirect(res, options.redirectLogin ? frontend + loginPath + '?oauth=ok' : '/api/me');
    }
    if (route === 'POST /api/auth/logout') {
      auth.logout(req, res);
      return reply(res, 200, { authenticated: false });
    }

    if (path.startsWith('/api/auth/')) return reply(res, 404, { error: 'not-found' });

    const user = auth.current(req);
    if (headers['x-odl-member']) check(headers['x-odl-member'] === user?.id, 401, 'session-changed');
    if (route === 'GET /api/projects') return reply(res, 200, listProjects(db, query));
    const author = path.match(/^\/api\/users\/([^/]+)$/);
    if (method === 'GET' && author) {
      let handle;
      try { handle = profileHandle(decodeURIComponent(author[1])); }
      catch { check(false, 400, 'invalid-handle'); }
      check(handle, 404, 'not-found');
      const record = db.prepare('SELECT * FROM users WHERE handle=?').get(handle);
      return reply(res, 200, { profile: profile(record), ...listProjects(db, query, { owner: record.id }) });
    }
    const image = path.match(/^\/api\/images\/([a-f0-9-]+)$/);
    if (method === 'GET' && image) {
      const data = readImage(store, user, image[1]);
      res.writeHead(200, { 'Content-Type': 'image/webp', 'Content-Length': data.length });
      return res.end(data);
    }
    const item = path.match(/^\/api\/projects\/([a-f0-9-]+)(\/submit)?$/);
    if (method === 'GET' && item && !item[2]) return reply(res, 200, project(db, item[1], user));

    check(user, 401, 'login-required');
    if (route === 'GET /api/me') return reply(res, 200, profile(user, true));
    if (route === 'PATCH /api/me') {
      const body = await json(req);
      const current = auth.current(req);
      check(current?.id === user.id, 401, 'login-required');
      return reply(res, 200, updateProfile(db, current, body));
    }
    if (route === 'GET /api/me/projects') {
      return reply(res, 200, listProjects(db, query, { owner: user.id, scope: 'mine' }));
    }
    if (route === 'GET /api/me/images') return reply(res, 200, { images: listImages(db, user) });
    if (route === 'POST /api/images') {
      check(uploads < 4, 429, 'try-later');
      uploads++;
      try {
        const data = await read(req, MAX_FILE);
        check(auth.current(req)?.id === user.id, 401, 'login-required');
        const result = await upload(store, user, query.get('purpose') ?? 'project', headers['content-type'], data, limits);
        return reply(res, 201, result);
      } finally { uploads--; }
    }
    if (method === 'DELETE' && image) {
      deleteImage(store, user, image[1]);
      return reply(res, 200, { deleted: true });
    }
    if (route === 'POST /api/projects') {
      const body = await json(req);
      check(auth.current(req)?.id === user.id, 401, 'login-required');
      ensureSpace(store, limits);
      return reply(res, 201, saveDraft(db, user, body, null, limits.maxProjects));
    }
    const download = path.match(/^\/api\/projects\/([a-f0-9-]+)\/package$/);
    if (method === 'GET' && download) {
      const data = project(db,download[1],user);
      check(['pending','published'].includes(data.status),404,'not-found');
      return jobs.download(user.id, () => streamPackage(res, store, user, data));
    }
    if ((method === 'PATCH' || method === 'DELETE') && item && !item[2]) {
      const body = await json(req);
      check(auth.current(req)?.id === user.id, 401, 'login-required');
      check(!sending.has(item[1]),409,'project-locked');
      if (method === 'DELETE') return reply(res, 200, deleteDraft(db, user, item[1], body.version));
      ensureSpace(store, limits);
      return reply(res, 200, saveDraft(db, user, body, item[1]));
    }
    if (method === 'POST' && item?.[2]) {
      const body = await json(req);
      const id = item[1];
      check(auth.current(req)?.id === user.id, 401, 'login-required');
      check(!sending.has(id),409,'project-locked');
      ensureSpace(store, limits);
      const deliver = options.inbox && (async data => {
        try { return await options.inbox(data, submissionFiles(store,user,data)); }
        catch { check(false,503,'review-delivery-failed'); }
      });
      sending.add(id);
      try { return reply(res,200,await jobs.submit(user.id, () => submit(db,user,id,body,deliver))); }
      finally { sending.delete(id); }
    }
    if (path.startsWith('/api/admin/')) {
      check(user.role === 'admin', 403, 'forbidden');
      if (route === 'GET /api/admin/users') {
        const { limit, offset } = pagination(query);
        const users = db.prepare('SELECT id,name,handle,role,disabled,created_at AS createdAt FROM users ORDER BY created_at DESC LIMIT ? OFFSET ?')
          .all(limit, offset);
        return reply(res, 200, { users });
      }
      if (route === 'GET /api/admin/projects') return reply(res, 200, listProjects(db, query, { scope: 'admin' }));
      const decision = path.match(/^\/api\/admin\/projects\/([a-f0-9-]+)\/review$/);
      if (method === 'POST' && decision) {
        const body = await json(req);
        const reviewer = auth.current(req);
        check(reviewer?.id === user.id, 401, 'login-required');
        return reply(res, 200, review(db, reviewer, decision[1], body));
      }
    }
    check(false, 404, 'not-found');
  }

  return createServer({ requestTimeout: 30000, headersTimeout: 10000 }, (req, res) => {
    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'");
    handle(req, res).catch(error => {
      req.resume();
      if (res.headersSent) return res.destroy();
      if (Number.isInteger(error.status) && error.status >= 400 && error.status < 600) {
        return reply(res, error.status, { error: error.message });
      }
      console.error('Community API error', error.code || error.name);
      reply(res, 500, { error: 'internal-error' });
    });
  });
}
