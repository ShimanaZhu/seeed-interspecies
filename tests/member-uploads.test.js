import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { communityApiOrigin } from '../src/lib/community-origin.js';

const code = readFileSync('src/scripts/members/client.js','utf8')
  .replace(/^import \{ communityApiOrigin \} from .*;$/m, '')
  .replaceAll('import.meta.env', 'env').replaceAll('export ', '');

test('production sessions, sign-in and media use the community API and keep the login page on the site', async () => {
  const api = 'https://community-api.opendatalogger.tech';
  for (const [site, configured, expected] of [
    ['https://opendatalogger.tech', undefined, api],
    ['https://opendatalogger.tech', 'https://api.opendatalogger.tech/', api],
    ['https://opendatalogger.tech', api + '/', api],
    ['https://example.test', undefined, 'https://example.test'],
    ['https://example.test', 'https://api.example.test', 'https://api.example.test'],
  ]) {
    const calls = [];
    const client = runInNewContext(code + '\n;({session,media,page,api})', {
      communityApiOrigin,
      env:{BASE_URL:'/',PUBLIC_COMMUNITY_ORIGIN:configured}, location:new URL(site), AbortSignal,
      fetch(url,options) { calls.push({url,...options}); return Response.json({user:null}); },
    });
    await client.session;
    await client.api('/projects');
    assert.deepEqual(calls.map(c=>c.url), [expected + '/api/session', expected + '/api/projects']);
    assert.ok(calls.every(c=>c.credentials === 'include'));
    assert.equal(client.media('/api/auth/github'),expected + '/api/auth/github');
    assert.equal(client.media('/api/images/fixture'),expected + '/api/images/fixture');
    assert.equal(client.page('login'),'/network/login/');
  }
});

test('files from another window keep their bytes and MIME type while drafts stay JSON', async () => {
  const calls = [];
  const client = runInNewContext(code + '\n;({api,uploadImage,session})', {
    communityApiOrigin,
    env:{ BASE_URL:'/' }, location:new URL('http://127.0.0.1:4332'), AbortSignal,
    // The page and the window providing the files have distinct File constructors.
    File: class WindowFile {},
    fetch(url, options) {
      calls.push({url,...options});
      return Response.json({user:{id:'fixture'}});
    },
  });
  await client.session;
  for (const type of ['image/jpeg','image/png','image/webp']) {
    const file = new File([new Uint8Array([1,2,3])],'photo',{type});
    await client.uploadImage('project', file);
    const request = calls.at(-1);
    assert.equal(request.body,file);
    assert.equal(request.headers['Content-Type'],type);
    assert.equal(request.headers['X-ODL-Member'],'fixture');
    assert.equal(request.url,'http://127.0.0.1:4333/api/images?purpose=project');
  }
  await client.api('/projects','POST',{title:'Test'});
  assert.equal(calls.at(-1).headers['Content-Type'],'application/json');
  assert.equal(calls.at(-1).body,'{"title":"Test"}');
});
