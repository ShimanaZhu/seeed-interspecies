import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { createApi } from '../server/api.mjs';
import { openStore } from '../server/database.mjs';
import { proxyClientIp } from '../server/proxy.mjs';

const frontend = 'https://example.test';
const publicOrigin = 'https://api.example.test';
async function serve(t, production = true) {
  const dir = mkdtempSync(join(tmpdir(), 'odl-proxy-'));
  const store = openStore(dir);
  const api = createApi(store, {
    frontend, publicOrigin: production ? publicOrigin : undefined,
    github: { id: 'test', secret: 'fixture' }, allowedGithubLogins: 'author',
  });
  t.after(async () => {
    await new Promise(resolve => api.close(resolve));
    store.db.close();
    rmSync(dir, { recursive: true, force: true });
  });
  api.listen(0, '127.0.0.1');
  await once(api, 'listening');
  return (path, ip, method = 'GET') => fetch('http://127.0.0.1:' + api.address().port + '/api/' + path, {
    method, redirect: 'manual',
    headers: { Origin: frontend, 'X-Forwarded-For': '192.0.2.2', ...(ip ? { 'X-Real-IP': ip } : {}) },
  });
}

test('only the local proxy can supply a single client address', () => {
  const read = (ip, peer = '127.0.0.1') => proxyClientIp({
    socket: { remoteAddress: peer }, headers: { 'x-real-ip': ip },
  });
  assert.equal(read('192.0.2.1', '192.0.2.2'), null);
  for (const ip of [undefined, '', 'proxy', '192.0.2.1:4333', '::', '::1', '127.0.0.2', '::ffff:7f00:1',
    '0.0.0.0', '192.0.2.1, 192.0.2.2', ['192.0.2.1'], 'fe80::1%en0', '[2001:db8::1]']) {
    assert.equal(read(ip), null);
  }
  assert.equal(read('2001:0DB8:0::1'), '2001:db8::1');
  assert.equal(read('::ffff:c000:201'), '192.0.2.1');
});

test('bad proxy settings fail health, login, session and writes before allocating OAuth state', async t => {
  const call = await serve(t);
  const warn = t.mock.method(console, 'error', () => {});
  for (const path of ['health', 'session', 'auth/github', 'auth/github/callback', 'projects']) {
    for (const ip of [undefined, 'private-value', '192.0.2.1, 192.0.2.2', '::1']) {
      const res = await call(path, ip, path === 'projects' ? 'POST' : 'GET');
      assert.equal(res.status, 503);
      assert.equal(res.headers.get('set-cookie'), null);
      assert.deepEqual(await res.json(), { error: 'invalid-proxy' });
    }
  }
  assert.equal(warn.mock.callCount(), 1);
  assert.match(warn.mock.calls[0].arguments[0], /X-Real-IP/);
  assert.doesNotMatch(warn.mock.calls[0].arguments[0], /private-value/);
  assert.equal((await call('projects')).status, 200);
  const health = await call('health', '192.0.2.1');
  assert.deepEqual(await health.json(), {
    ok: true, github: true, proxy: 'validated', publicOrigin, frontend, loginPath: '/network/login/',
  });
  assert.equal(health.headers.get('access-control-allow-origin'), frontend);
  assert.equal(health.headers.get('access-control-allow-credentials'), 'true');
});

test('OAuth groups aliases of one address and separates independent IPv6 clients', async t => {
  const call = await serve(t);
  for (const [first, alias] of [['2001:db8::1', '2001:0DB8:0::1'], ['192.0.2.1', '::ffff:192.0.2.1']]) {
    for (let i = 0; i < 8; i++) assert.equal((await call('auth/github', first)).status, 302);
    assert.equal((await call('auth/github', alias)).status, 429);
  }
  assert.equal((await call('auth/github', '2001:db8::2')).status, 302);
});

test('local development requires no proxy and ignores forwarded addresses', async t => {
  const call = await serve(t, false);
  assert.deepEqual(await (await call('health')).json(), { ok: true, github: true });
  for (let i = 0; i < 8; i++) assert.equal((await call('auth/github', '192.0.2.' + i)).status, 302);
  assert.equal((await call('auth/github', '2001:db8::1')).status, 429);
});
