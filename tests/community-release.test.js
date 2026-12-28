import assert from 'node:assert/strict';
import test from 'node:test';
import { checkRelease } from '../scripts/check-community-release.mjs';

const site = 'https://example.test';
const api = 'https://api.example.test';
const env = { PUBLIC_COMMUNITY_ENABLED: 'true', PUBLIC_COMMUNITY_ORIGIN: api, PAGES_ORIGIN: site };
const ready = { ok: true, github: true, proxy: 'validated', frontend: site, publicOrigin: api, loginPath: '/network/login/' };
const cors = { 'Access-Control-Allow-Origin': site, 'Access-Control-Allow-Credentials': 'true' };
const response = (data = {}, headers = {}) => Response.json({ ...ready, ...data }, { headers: { ...cors, ...headers } });

test('Pages is static unless explicitly enabled and never probes an untrusted origin', async () => {
  const offline = () => assert.fail('Unexpected network request');
  for (const settings of [{}, { PUBLIC_COMMUNITY_ORIGIN: api }, { ...env, PUBLIC_COMMUNITY_ENABLED: 'false' }]) {
    assert.equal(await checkRelease(settings, offline), 'static');
  }
  for (const changes of [{ PUBLIC_COMMUNITY_ENABLED: 'yes' }, { PUBLIC_COMMUNITY_ORIGIN: '' },
    { PUBLIC_COMMUNITY_ORIGIN: 'http://example.test' }, { PUBLIC_COMMUNITY_ORIGIN: api + '/path' },
    { PUBLIC_COMMUNITY_ORIGIN: 'https://community-api.example.test.evil.test' },
    { PUBLIC_COMMUNITY_ORIGIN: 'https://other-community-api.example.test' },
    { PUBLIC_COMMUNITY_ORIGIN: 'https://other.test' }, { PAGES_ORIGIN: 'https://site.github.io', PUBLIC_COMMUNITY_ORIGIN: 'https://site.github.io' }]) {
    await assert.rejects(checkRelease({ ...env, ...changes }, offline), /PUBLIC_COMMUNITY|HTTPS origins|custom site domain/);
  }
});

test('Pages probes the configured production API and checks the actual OAuth return path', async () => {
  assert.equal(await checkRelease(env, async (url, init) => {
    assert.equal(url, api + '/api/health');
    assert.equal(init.headers.Origin, site);
    assert.equal(init.headers['X-Real-IP'], 'check-proxy-overwrite');
    assert.equal(init.redirect, 'error');
    assert.ok(init.signal instanceof AbortSignal);
    return response();
  }), 'members');
  const communityApi = 'https://community-api.example.test';
  assert.equal(await checkRelease({ ...env, PUBLIC_COMMUNITY_ORIGIN: communityApi }, async url => {
    assert.equal(url, communityApi + '/api/health');
    return response({ publicOrigin: communityApi });
  }), 'members');
  const nested = { ...env, PAGES_BASE_PATH: '/preview', PUBLIC_COMMUNITY_ORIGIN: site };
  assert.equal(await checkRelease(nested, async () => response({
    publicOrigin: site, loginPath: '/preview/network/login/',
  })), 'members');
});

test('the official Pages release checks the new endpoint even with the old variable', async () => {
  const frontend = 'https://opendatalogger.tech';
  const publicOrigin = 'https://community-api.opendatalogger.tech';
  for (const configured of ['', 'https://api.opendatalogger.tech', publicOrigin]) {
    const settings = { ...env, PAGES_ORIGIN: frontend, PUBLIC_COMMUNITY_ORIGIN: configured };
    assert.equal(await checkRelease(settings, async (url, init) => {
      assert.equal(url, publicOrigin + '/api/health');
      assert.equal(init.headers.Origin, frontend);
      return response({ frontend, publicOrigin }, { 'Access-Control-Allow-Origin': frontend });
    }), 'members');
  }
});

test('a failed backend, unverified proxy, stale path, or wrong CORS stops a member release', async () => {
  for (const data of [{ ok: false }, { github: false }, { proxy: undefined }, { loginPath: '/old/network/login/' },
    { frontend: api }, { publicOrigin: site }]) {
    await assert.rejects(checkRelease(env, async () => response(data)), /readiness|disagree/);
  }
  for (const headers of [{ 'Access-Control-Allow-Origin': '*' }, { 'Access-Control-Allow-Credentials': 'false' }]) {
    await assert.rejects(checkRelease(env, async () => response({}, headers)), /credentialed/);
  }
  for (const res of [new Response('HTML'), Response.redirect(site), Response.json(ready, { status: 503 })]) {
    await assert.rejects(checkRelease(env, async () => res), /health check failed/);
  }
  await assert.rejects(checkRelease(env, async () => { throw Error('timeout'); }), /timeout/);
});
