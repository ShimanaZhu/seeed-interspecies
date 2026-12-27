import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

test('files from another window keep their bytes and MIME type while drafts stay JSON', async () => {
  const code = readFileSync('src/scripts/members/client.js','utf8')
    .replaceAll('import.meta.env', 'env').replaceAll('export ', '');
  const calls = [];
  const client = runInNewContext(code + '\n;({api,uploadImage,session})', {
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
