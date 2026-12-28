import assert from 'node:assert/strict';
import { test } from 'node:test';
import { once } from 'node:events';
import { DatabaseSync } from 'node:sqlite';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openStore } from '../server/database.mjs';
import { createApi } from '../server/api.mjs';
import { deployment, storagePolicy } from '../server/policy.mjs';
import { listProjects } from '../server/projects.mjs';

const sharp = createRequire(import.meta.resolve('astro'))('sharp');
const frontend = 'http://127.0.0.1:4332';
const picture = await sharp({ create: { width: 90, height: 30, channels: 3, background: '#274732' } })
  .withExif({ IFD0: { Artist: 'private field notes' } }).jpeg().toBuffer();

async function fixture(t, options = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'odl-test-'));
  const members = new Map();
  const github = { id:'test', secret:'test-only' };
  async function request(url, init) {
    if (url.endsWith('/access_token')) return Response.json({ access_token: init.body.get('code') });
    const login = init.headers.Authorization.slice('Bearer '.length);
    if (!members.has(login)) members.set(login, members.size + 1);
    return Response.json({ id:members.get(login), login });
  }
  let store, api, base;
  async function start() {
    store = openStore(dir);
    api = createApi(store, { frontend, github, request, ...options });
    api.listen(0, '127.0.0.1');
    await once(api, 'listening');
    base = 'http://127.0.0.1:' + api.address().port;
  }
  async function stop() {
    api.close();
    await once(api, 'close');
    store.db.close();
  }
  t.after(async () => {
    if (api?.listening) await stop();
    rmSync(dir, { recursive: true, force: true });
  });
  await start();

  async function call(path, status = 200, { method = 'GET', cookie, body, headers = {} } = {}) {
    const binary = Buffer.isBuffer(body);
    const response = await fetch(base + '/api' + path, {
      method, redirect: 'manual',
      headers: { Origin: frontend, ...(cookie ? { Cookie: cookie } : {}),
        ...(body ? { 'Content-Type': binary ? 'image/jpeg' : 'application/json' } : {}), ...headers },
      body: binary ? body : JSON.stringify(body),
    });
    const type = response.headers.get('content-type');
    const data = ['image/webp','application/zip'].includes(type) ? Buffer.from(await response.arrayBuffer()) :
      type?.includes('json') ? await response.json() : null;
    assert.equal(response.status, status, method + ' ' + path + ' ' + (data?.error || ''));
    assert.equal(response.headers.get('cache-control'), 'private, no-store');
    return { data, headers: response.headers, cookie: response.headers.get('set-cookie')?.split(';')[0] };
  }
  async function login(name) {
    const flow = await call('/auth/github', 302);
    const state = new URL(flow.headers.get('location')).searchParams.get('state');
    const cb = await call('/auth/github/callback?code=' + name + '&state=' + state, 302, { cookie:flow.cookie });
    const session = cb.headers.getSetCookie().find(c => c.startsWith('odl_sid='));
    return session.split(';')[0];
  }
  function role(action, id) {
    execFileSync(process.execPath, ['server/admin.mjs', action, id], { env: { ...process.env, ODL_DATA_DIR: dir } });
  }
  return { call, login, role, restart: async () => { await stop(); await start(); } };
}

test('GitHub is the sole login path even for direct API calls', async t => {
  const { call } = await fixture(t, { github:null });
  assert.deepEqual((await call('/session')).data, { user:null, github:false });
  assert.deepEqual((await call('/health')).data, { ok:true, github:false });
  for (const path of ['/auth/register','/auth/login','/auth/email/code','/auth/email/verify']) {
    const res = await call(path,404,{ method:'POST', body:{} });
    assert.equal(res.cookie, undefined);
  }
  await call('/auth/github',503);
  await call('/me',401);
  await call('/projects',401,{method:'POST',body:{}});
});

test('legacy local identities and projects survive, but old sessions cannot sign in', t => {
  const dir = mkdtempSync(join(tmpdir(), 'odl-legacy-'));
  t.after(() => rmSync(dir, { recursive:true, force:true }));
  const old = new DatabaseSync(join(dir,'community.sqlite'));
  old.exec(`
    CREATE TABLE users (id TEXT PRIMARY KEY, github_id TEXT, email TEXT);
    CREATE TABLE sessions (user_id TEXT);
    CREATE TABLE projects (owner_id TEXT);
    INSERT INTO users VALUES ('legacy', NULL, 'legacy@example.test'), ('linked', '17', NULL);
    INSERT INTO projects VALUES ('legacy');
    INSERT INTO sessions VALUES ('legacy'), ('linked');
    PRAGMA user_version=2;
  `);
  old.close();
  const { db } = openStore(dir);
  try {
    assert.equal(db.prepare('SELECT count(*) AS n FROM users').get().n,2);
    assert.equal(db.prepare('SELECT owner_id FROM projects').get().owner_id,'legacy');
    assert.deepEqual(db.prepare('SELECT user_id FROM sessions').all().map(s => s.user_id),['linked']);
  } finally { db.close(); }
});

test('browser OAuth returns to the trusted login page and HTTPS sessions require Secure cookies', async t => {
  const { call } = await fixture(t, {
    publicOrigin: 'https://api.example.test', frontend:'https://www.example.test',
    github:{ id:'test',secret:'test-only' }, redirectLogin:true,
    request: async url => Response.json(url.endsWith('/user') ? { id:42, login:'member' } : { access_token:'test' }),
  });
  const headers = { Origin:'https://www.example.test', 'X-Real-IP':'192.0.2.12' };
  const flow = await call('/auth/github',302,{ headers });
  const dest = new URL(flow.headers.get('location'));
  assert.equal(dest.searchParams.get('redirect_uri'), 'https://api.example.test/api/auth/github/callback');
  const callback = '/auth/github/callback?code=example&state=' + dest.searchParams.get('state');
  const denied = await call(callback,302,{ headers });
  assert.equal(denied.headers.get('location'),'https://www.example.test/network/login/?oauth=failed&reason=invalid-oauth-state');
  const ok = await call(callback,302,{ headers,cookie:flow.cookie });
  assert.equal(ok.headers.get('location'),'https://www.example.test/network/login/?oauth=ok');
  assert.ok(ok.headers.getSetCookie().every(cookie => cookie.includes('Secure')));
});

test('GitHub failures expose only a known reason and never issue a session', async t => {
  let respond;
  const { call } = await fixture(t, { redirectLogin:true, request: url => respond(url) });
  const failed = frontend + '/network/login/?oauth=failed';
  async function attempt(reason, query = 'code=private-code') {
    const flow = await call('/auth/github',302);
    const state = new URL(flow.headers.get('location')).searchParams.get('state');
    const path = '/auth/github/callback?state=' + state + '&' + query;
    const result = await call(path,302,{cookie:flow.cookie});
    assert.equal(result.headers.get('location'), failed + (reason ? '&reason=' + reason : ''));
    assert.ok(result.headers.getSetCookie().every(cookie => !cookie.startsWith('odl_sid=')));
    const replay = await call(path,302,{cookie:flow.cookie});
    assert.equal(replay.headers.get('location'), failed + '&reason=invalid-oauth-state');
  }
  for (const [error,reason] of [
    ['incorrect_client_credentials','github-credentials'], ['redirect_uri_mismatch','github-redirect'],
    ['bad_verification_code','github-code'], ['unverified_user_email','github-email'], ['private-error',''],
  ]) {
    respond = () => Response.json({error,error_description:'private provider information'});
    await attempt(reason);
  }
  await attempt('github-cancelled','error=access_denied&error_description=private');
  await attempt('','error=unexpected%26secret%3Dprivate');
  respond = () => { throw new Error('private network error'); };
  await attempt('github-unavailable');
  respond = url => url.endsWith('/user')
    ? Response.json({message:'private'}, {status:403,headers:{'x-ratelimit-remaining':'0'}})
    : Response.json({access_token:'private'});
  await attempt('github-rate-limit');
});

test('GitHub login preserves profile and projects and rejects account reassignment', async t => {
  let now = 1000;
  const { call,login,restart } = await fixture(t, { now:() => now });
  const cookie = await login('author');
  const me = (await call('/session',200,{cookie})).data.user;
  assert.equal(me.github, 'https://github.com/author');
  assert.equal(me.role, 'member');
  assert.equal('email' in me, false);
  for (const body of [{role:'admin'}, {github:'https://github.com/another'}, {github_id:'2'}]) {
    await call('/me',400,{method:'PATCH',cookie,body});
  }
  await call('/projects',401,{cookie,method:'POST',headers:{'X-ODL-Member':'previous-account'},body:{}});
  await call('/projects',201,{cookie,method:'POST',headers:{'X-ODL-Member':me.id},body:{}});
  await call('/auth/logout',200,{cookie,method:'POST'});
  await call('/me',401,{cookie});
  await restart();
  const again = await login('author');
  assert.equal((await call('/me',200,{cookie:again})).data.id,me.id);
  assert.equal((await call('/me/projects',200,{cookie:again})).data.projects.length,1);
  now += 8 * 86400000;
  await call('/me',401,{cookie:again});
});

test('a cancelled or expired GitHub flow cannot be reused', async t => {
  let now = 1000;
  const { call } = await fixture(t,{now:() => now});
  const flow = await call('/auth/github',302);
  const state = new URL(flow.headers.get('location')).searchParams.get('state');
  const path = '/auth/github/callback?state=' + state;
  await call(path+'&error=access_denied',401,{cookie:flow.cookie});
  await call(path+'&code=retry',401,{cookie:flow.cookie});
  const another = await call('/auth/github',302);
  now += 601000;
  await call('/auth/github/callback?code=expired&state='+new URL(another.headers.get('location')).searchParams.get('state'),401,{cookie:another.cookie});
});

test('GitHub uses browser-bound single-use state, PKCE and immutable provider ID', async t => {
  let calls = 0, login = 'forest';
  const request = async (url, init) => {
    calls++;
    if (url.endsWith('/access_token')) {
      assert.ok(init.body.get('code_verifier'));
      return Response.json({ access_token: 'test-only' });
    }
    assert.equal(init.headers.Authorization, 'Bearer test-only');
    return Response.json({ id: 17, login });
  };
  const { call } = await fixture(t, { request, github: { id: 'test', secret: 'local-placeholder' } });
  async function authenticate() {
    const flow = await call('/auth/github', 302);
    const url = new URL(flow.headers.get('location'));
    assert.equal(url.hostname, 'github.com');
    assert.equal(url.searchParams.has('scope'), false);
    assert.equal(url.searchParams.has('client_secret'), false);
    assert.equal(url.searchParams.get('code_challenge_method'), 'S256');
    const finish = '/auth/github/callback?code=example&state=' + url.searchParams.get('state');
    await call(finish, 401);
    const result = await call(finish, 302, { cookie: flow.cookie });
    await call(finish, 401, { cookie: flow.cookie });
    const session = result.headers.getSetCookie().find(c => c.startsWith('odl_sid='));
    assert.match(session, /HttpOnly/);
    const { data } = await call('/me', 200, { cookie: session.split(';')[0] });
    assert.equal(data.github, 'https://github.com/' + login);
    assert.ok(!JSON.stringify(data).includes('test-only'));
    return data.id;
  }
  const first = await authenticate();
  login = 'renamed';
  assert.equal(await authenticate(), first);
  assert.equal(calls, 4);
});

test('profile handle edits survive sign-in, change the public address and preserve ownership', async t => {
  const { call, login, restart } = await fixture(t);
  const cookie = await login('shoreline');
  const other = await login('other');
  const original = (await call('/me',200,{cookie})).data;
  const { data:draft } = await call('/projects',201,{method:'POST',cookie,body:{title:'观测'}});
  const change = (handle, status = 200, as = cookie) =>
    call('/me',status,{method:'PATCH',cookie:as,body:{handle}});
  assert.equal((await change('x')).data.handle,'x');
  await call('/users/' + original.handle,404);
  assert.equal((await change('  ＠后海湾.Lab_2  ')).data.handle,'后海湾.Lab_2');
  await call('/users/x',404);
  await change('@后海湾.lab_2',409,other);
  for (const handle of ['@', 'abc/xyz', 'a b', '-bad', 'a'.repeat(41), null]) await change(handle,400);
  await call('/users/%GG',400);
  await call('/users/abc%2Fxyz',404);
  await restart();
  const { data } = await call('/users/' + encodeURIComponent('后海湾.lab_2'));
  assert.equal(data.profile.handle,'后海湾.Lab_2');
  assert.deepEqual(data.projects,[]);
  const again = await login('shoreline');
  const me = (await call('/me',200,{cookie:again})).data;
  assert.equal(me.id,original.id);
  assert.equal(me.handle,'后海湾.Lab_2');
  assert.equal(me.github,original.github);
  assert.equal((await call('/projects/' + draft.id,200,{cookie:again})).data.author.handle,me.handle);
});

test('profiles, ownership, upload isolation, format checks and stripped metadata', async t => {
  const { call, login } = await fixture(t);
  const cookie = await login('one'), other = await login('two');
  const upload = { cookie, method: 'POST', body: picture };
  const avatar = (await call('/images?purpose=avatar', 201, upload)).data;
  const cover = (await call('/images', 201, upload)).data;
  await call('/images', 415, { ...upload, headers: { 'Content-Type': 'image/png' } });
  await call('/images', 415, { ...upload, body: Buffer.concat([picture.subarray(0, 10), Buffer.from('test')]) });
  await call('/images', 415, { ...upload, body: Buffer.from('<svg></svg>'), headers: { 'Content-Type': 'image/svg+xml' } });
  await call('/images/' + avatar.id, 404);
  const edit = { method: 'PATCH', cookie, body: { handle: 'BirdLab', name: '鸟类小组', avatarId: avatar.id } };
  await call('/me', 400, { ...edit, cookie: other });
  await call('/me', 400, { ...edit, body: { avatarId: cover.id } });
  await call('/me', 400, { ...edit, body: { website: 'javascript:invalid' } });
  await call('/me', 200, edit);
  await call('/me', 409, { ...edit, cookie: other, body: { handle: 'birdlab' } });
  const { profile } = (await call('/users/birdlab')).data;
  assert.equal(profile.name, '鸟类小组');
  assert.equal(profile.avatarUrl, avatar.url);
  assert.ok(!('email' in profile || 'role' in profile || 'id' in profile));
  const bytes = (await call('/images/' + avatar.id)).data;
  const metadata = await sharp(bytes).metadata();
  assert.equal(metadata.format, 'webp');
  assert.equal(metadata.exif, undefined);
  await call('/images/' + avatar.id, 409, { method: 'DELETE', cookie });
  await call('/images/' + cover.id, 404, { cookie: other });
  await call('/projects', 400, { method: 'POST', cookie: other, body: { coverId: cover.id } });
  await call('/projects', 400, { method: 'POST', cookie, body: { coverId: avatar.id } });
  await call('/images/' + cover.id, 404, { method: 'DELETE', cookie: other });
  await call('/images/' + cover.id, 200, { method: 'DELETE', cookie });
  assert.equal((await call('/me/images', 200, { cookie })).data.images.length, 1);
});

test('disabling a member hides the profile, avatar and public attribution without withdrawing their work', async t => {
  const { call, login, role, restart } = await fixture(t);
  const cookie = await login('writer');
  const admin = await login('editor');
  role('grant', (await call('/me', 200, { cookie: admin })).data.id);
  const upload = { cookie, method: 'POST', body: picture };
  const avatar = (await call('/images?purpose=avatar', 201, upload)).data;
  const cover = (await call('/images', 201, upload)).data;
  const { data: owner } = await call('/me', 200, {
    cookie, method: 'PATCH', body: { handle: 'lakewatch', name: 'ForestLab', avatarId: avatar.id },
  });
  const { data: draft } = await call('/projects', 201, { cookie, method: 'POST', body: {
    title: 'Wetlands', summary: 'Field notes', coverId: cover.id, theme: 'general',
    blocks: [{ type: 'text', text: 'Survey' }],
  } });
  const path = '/projects/' + draft.id;
  await call(path + '/submit', 200, { cookie, method: 'POST', body: { version: 1 } });
  await call('/admin' + path + '/review', 200, {
    cookie: admin, method: 'POST', body: { version: 2, action: 'approve' },
  });
  const profile = '/users/' + owner.handle;
  const photo = '/images/' + avatar.id;
  const search = async q => (await call('/projects?q=' + q)).data.projects;
  const before = (await call(profile)).data;
  assert.equal(before.profile.avatarUrl, avatar.url);
  await call(photo);
  assert.equal((await search(owner.handle)).length, 1);

  role('disable', owner.id);
  for (const browser of [{}, { cookie }, { cookie: admin }]) {
    assert.equal((await call(profile, 404, browser)).data.error, 'not-found');
    await call(photo, 404, browser);
  }
  await restart();
  await call(profile, 404);
  await call(photo, 404);
  for (const q of [owner.name, owner.handle]) assert.deepEqual(await search(q), []);
  const [project] = await search('Wetlands');
  assert.equal(project.id, draft.id);
  assert.equal(project.author, null);
  assert.equal((await call(path)).data.author, null);
  await call('/images/' + cover.id);
  const reviewerView = (await call(path, 200, { cookie: admin })).data;
  assert.deepEqual(reviewerView.author, { handle: owner.handle, name: owner.name, avatarUrl: null, disabled: true });
  await call(path + '/package', 200, { cookie: admin });

  role('enable', owner.id);
  await call('/me', 401, { cookie });
  assert.deepEqual((await call(profile)).data, before);
  assert.equal((await search(owner.name))[0].author.avatarUrl, avatar.url);
  await call(photo);
});

test('only pending and published legacy projects default to the general gallery', t => {
  const dir = mkdtempSync(join(tmpdir(),'odl-legacy-projects-'));
  const {db} = openStore(dir);
  t.after(() => { db.close(); rmSync(dir,{recursive:true,force:true}); });
  db.exec("INSERT INTO users(id,github_id,handle,name,created_at) VALUES('owner','1','author','Author',1)");
  const insert = db.prepare(`INSERT INTO projects(id,owner_id,content,status,created_at,updated_at,published_at)
    VALUES(?,'owner','{"title":"Legacy","blocks":[]}',?,1,1,?)`);
  for (const status of ['draft','returned','pending','published']) {
    insert.run(status,status,status === 'published' ? 1 : null);
  }
  const list = (filters,scope) => listProjects(db,new URLSearchParams(filters),{scope,owner:scope === 'mine' ? 'owner' : undefined}).projects;
  assert.deepEqual(list('theme=general','mine').map(p=>p.status).sort(),['pending','published']);
  assert.equal(list('theme=general','admin')[0].theme,'general');
  assert.equal(list('theme=general','public')[0].id,'published');
  assert.equal(list('theme=wetlands','public').length,0);
  assert.equal(list('status=draft','mine')[0].theme,'');
});

test('draft destinations are optional, submissions require an explicit valid destination', async t => {
  const { login, call } = await fixture(t);
  const cookie = await login('author');
  const { data:cover } = await call('/images',201,{cookie,method:'POST',body:picture});
  const body = {title:'项目',summary:'观察',coverId:cover.id,blocks:[{type:'text',text:'内容'}]};
  const {data:draft} = await call('/projects',201,{cookie,method:'POST',body});
  const path = '/projects/'+draft.id;
  assert.equal(draft.theme,'');
  const blocked = await call(path+'/submit',422,{cookie,method:'POST',body:{version:1}});
  assert.equal(blocked.data.error,'missing-destination');
  for (const fields of [{theme:'unknown'}, {scene:'tnc'}, {theme:'insects',scene:'tnc'},
    {theme:'general',scene:'buzzcam'}, {theme:'wetlands',scene:['tnc']}, {theme:null}]) {
    const result = await call(path,400,{cookie,method:'PATCH',body:{version:1,...fields}});
    assert.equal(result.data.error,'invalid-destination');
  }
  const {data:edited} = await call(path,200,{cookie,method:'PATCH',body:{version:1,theme:'general'}});
  assert.equal(edited.theme,'general');
  assert.equal(edited.scene,'');
});

test('draft → review → return → revise → publish → unpublish, across a restart', async t => {
  const { call, login, role, restart } = await fixture(t);
  const cookie = await login('author');
  const admin = await login('editor');
  const other = await login('other');
  const me = (await call('/me', 200, { cookie })).data;
  const reviewer = (await call('/me', 200, { cookie: admin })).data;
  await call('/admin/users', 403, { cookie: admin });
  role('grant', reviewer.id);
  assert.equal((await call('/admin/users', 200, { cookie: admin })).data.users.length, 3);
  const image = async () => (await call('/images', 201, { cookie, method: 'POST', body: picture })).data.id;
  const coverId = await image(), imageId = await image();
  const { data: draft } = await call('/projects', 201, { cookie, method: 'POST', body: { title: '观鸟' } });
  const path = '/projects/' + draft.id;
  const send = (version, status = 200) => call(path + '/submit', status, { method: 'POST', cookie, body: { version } });
  const decide = (version, action, note, status = 200, as = admin) =>
    call('/admin' + path + '/review', status, { method: 'POST', cookie: as, body: { version, action, note } });
  await send(1, 422);
  await call(path, 404, { cookie: admin });
  await call(path, 404, { method: 'PATCH', cookie: other, body: { version: 1, title: 'wrong' } });
  const body = { version: 1, coverId, summary: '迁徙记录', theme:'tracking', blocks: [
    { type: 'text', text: '清晨' }, { type: 'image', imageId, caption: '湖边' }, { type: 'text', text: '傍晚' },
  ], species: ['鸟类','大雁'] };
  await call(path, 200, { cookie, method: 'PATCH', body });
  await call(path, 409, { cookie, method: 'PATCH', body });
  await call('/images/' + coverId, 409, { cookie, method: 'DELETE' });
  await send(2);
  await send(2, 409);
  await call(path, 409, { cookie, method: 'PATCH', body: { version: 3, title: '锁定' } });
  await call(path, 404, { cookie: other });
  await call('/images/' + coverId, 404);
  await call('/images/' + imageId, 404, { cookie: other });
  await call('/images/' + imageId, 200, { cookie: admin });
  assert.equal((await call('/projects?status=pending')).data.projects.length, 0);
  assert.equal((await call('/projects?theme=tracking')).data.projects.length, 0);
  assert.equal((await call('/admin/projects?theme=tracking',200,{cookie:admin})).data.projects[0].id,draft.id);
  assert.equal((await call('/admin/projects?theme=wetlands',200,{cookie:admin})).data.projects.length,0);
  assert.equal((await call('/admin/projects', 200, { cookie: admin })).data.projects[0].status, 'pending');
  await decide(3, 'approve', '', 403, other);
  role('grant', me.id);
  await decide(3, 'approve', '', 403, cookie);
  role('revoke', me.id);
  await decide(3, 'return', '', 400);
  await decide(3, 'return', '请补充设备型号');
  assert.equal((await call(path, 200, { cookie })).data.reviews[0].note, '请补充设备型号');
  await call('/images/' + imageId, 404, { cookie: admin });
  await call(path, 200, { cookie, method: 'PATCH', body: { version: 4, hardware: 'Open Datalogger', theme:'wetlands', scene:'tnc' } });
  await send(5);
  assert.equal((await call('/admin/projects?theme=wetlands&scene=tnc',200,{cookie:admin})).data.projects[0].scene,'tnc');
  assert.equal((await call('/admin/projects?theme=wetlands&scene=crayfish',200,{cookie:admin})).data.projects.length,0);
  await decide(3, 'approve', '', 409);
  await decide(6, 'approve', '已确认');
  await restart();
  const published = (await call(path)).data;
  assert.equal(published.theme,'wetlands');
  assert.equal(published.scene,'tnc');
  for (const query of ['theme=wetlands','theme=wetlands&scene=tnc']) {
    assert.equal((await call('/projects?'+query)).data.projects[0].id,draft.id);
  }
  for (const query of ['theme=tracking','theme=general','theme=wetlands&scene=crayfish']) {
    assert.equal((await call('/projects?'+query)).data.projects.length,0);
  }
  await call('/projects?theme=insects&scene=tnc',400);
  await call('/projects?scene=tnc',400);
  assert.ok(!('reviews' in published || 'version' in published));
  assert.equal(published.blocks[1].url, '/api/images/' + imageId);
  await call('/images/' + imageId);
  const feed = (await call('/users/' + me.handle)).data.projects;
  assert.equal(feed[0].coverUrl, '/api/images/' + coverId);
  assert.equal(feed[0].title, '观鸟');
  assert.equal((await call('/projects')).data.projects.length, 1);
  await decide(7, 'unpublish', '需纠正');
  assert.equal((await call('/projects?theme=wetlands&scene=tnc')).data.projects.length,0);
  await call(path, 404);
  await call('/images/' + imageId, 404);
  assert.equal((await call('/me/projects', 200, { cookie })).data.projects[0].status, 'returned');
  assert.equal((await call('/users/' + me.handle)).data.projects.length, 0);
  role('revoke', reviewer.id);
  await call('/admin/projects', 403, { cookie: admin });
});

test('profile banners are newest first, paginated and restricted to the requested author', async t => {
  const { call, login, role } = await fixture(t);
  const cookie = await login('maker');
  const admin = await login('review');
  const owner = (await call('/me', 200, { cookie })).data;
  const editor = (await call('/me', 200, { cookie: admin })).data;
  role('grant', editor.id);
  const cover = (await call('/images', 201, { cookie, method: 'POST', body: picture })).data;
  const ids = [];
  for (const title of ['猫咪监测','鸟类声学','昆虫观测','未送审']) {
    const { data } = await call('/projects', 201, { cookie, method: 'POST', body: {
      title, theme:'general', summary: '野外记录', coverId: cover.id, blocks: [{ type: 'text', text: '记录' }],
    } });
    if (title === '未送审') break;
    ids.push(data.id);
    await call('/projects/' + data.id + '/submit', 200, { cookie, method: 'POST', body: { version: 1 } });
    await call('/admin/projects/' + data.id + '/review', 200,
      { cookie: admin, method: 'POST', body: { action: 'approve', version: 2 } });
  }
  const path = '/users/' + owner.handle;
  assert.equal((await call('/projects?theme=general')).data.projects.length,3);
  const page = (await call(path + '?limit=2')).data;
  assert.deepEqual(page.projects.map(p => p.title), ['昆虫观测','鸟类声学']);
  assert.ok(page.projects.every(p => p.coverUrl === cover.url));
  const next = (await call(path + '?offset=' + page.nextOffset)).data;
  assert.deepEqual(next.projects.map(p => p.title), ['猫咪监测']);
  assert.equal(next.nextOffset, null);
  assert.equal((await call('/users/' + editor.handle)).data.projects.length, 0);
  await call(path + '?limit=10000', 400);
  await call('/admin/projects/' + ids[0] + '/review', 200,
    { cookie: admin, method: 'POST', body: { action: 'unpublish', version: 3, note: '退回' } });
  // The same image still belongs to two published projects.
  await call('/images/' + cover.id);
});

test('review inbox, private downloads, videos, status sections and public discovery', async t => {
  let fail = true;
  const receipts = [];
  const inbox = async (item, files) => {
    receipts.push({ version:item.version, files });
    if (fail) throw Error('not sent');
    return 'https://github.com/example/private/pull/7';
  };
  const { login, call, role } = await fixture(t, { inbox });
  const author = await login('writer');
  const editor = await login('reviewer');
  const stranger = await login('stranger');
  role('grant',(await call('/me',200,{cookie:editor})).data.id);
  const coverId = (await call('/images',201,{cookie:author,method:'POST',body:picture})).data.id;
  const photoId = (await call('/images',201,{cookie:author,method:'POST',body:picture})).data.id;
  const blocks = [{type:'text',text:'小鸟与湿地 ![remote](https://example.org/tracker.png)'},
    {type:'image',imageId:photoId,caption:'图注'}, {type:'video',url:'https://example.org/watch?v=1',caption:'观测视频'}];
  const body = {title:'Coastal Birds',summary:'潮汐观察',species:['鹭鸟'],coverId,blocks,theme:'wetlands',scene:'tnc'};
  const create = (body,status) => call('/projects',status,{cookie:author,method:'POST',body});
  for (const url of ['javascript:alert(1)', 'http://example.org/','https://name:secret@example.org']) {
    await create({...body,blocks:[...blocks,{type:'video',url}]},400);
  }
  const {data:draft} = await create(body,201);
  const path = '/projects/' + draft.id;
  const mine = async status => (await call('/me/projects?status='+status,200,{cookie:author})).data;
  const send = (version,status=200) => call(path+'/submit',status,{cookie:author,method:'POST',body:{version}});
  const review = (action,version,note) => call('/admin'+path+'/review',200,{cookie:editor,method:'POST',body:{action,version,note}});
  await call(path+'/package',404,{cookie:author});
  await send(1,503);
  assert.equal((await mine('draft')).total,1);
  assert.equal((await mine('pending')).total,0);
  fail=false;
  await send(1);
  await send(1,409);
  assert.equal(receipts.length,2);
  assert.equal((await mine('pending')).total,1);
  assert.equal((await call(path,200,{cookie:author})).data.reviewUrl,undefined);
  assert.match((await call(path,200,{cookie:editor})).data.reviewUrl,/pull\/7$/);
  assert.equal((await call('/projects?q=coastal')).data.projects.length,0);
  await call(path+'/package',401);
  await call(path+'/package',404,{cookie:stranger});
  const archive=await call(path+'/package',200,{cookie:editor});
  assert.equal(archive.headers.get('content-type'),'application/zip');
  assert.equal(archive.data.subarray(0,2).toString(),'PK');
  assert.deepEqual([...receipts[1].files.keys()],['cover.webp','photo-1.webp','project.json','README.md']);
  const record=JSON.parse(receipts[1].files.get('project.json').toString());
  assert.equal(record.theme,'wetlands');
  assert.equal(record.scene,'tnc');
  assert.match(receipts[1].files.get('README.md').toString(),/湿地与水生.*暴雨过后/);
  assert.equal(record.blocks[1].file,'photo-1.webp');
  assert.equal(record.blocks[2].url,blocks[2].url);
  assert.doesNotMatch(receipts[1].files.get('README.md').toString(),/!\[remote\]/);
  await review('return',2,'内部修改意见');
  const returned=await mine('returned');
  assert.equal(returned.projects[0].feedback,'内部修改意见');
  await call(path,200,{cookie:author,method:'PATCH',body:{version:3,hardware:'Logger'}});
  assert.equal((await mine('returned')).total,1);
  await send(4);
  assert.doesNotMatch(receipts[2].files.get('project.json').toString(),/内部修改意见|reviewUrl|github_id|coverId/);
  await review('approve',5,'可以发布');
  assert.equal((await mine('published')).total,1);
  assert.equal((await mine('pending')).total,0);
  const pub=(await call(path)).data;
  assert.ok(!('feedback' in pub || 'reviews' in pub || 'reviewUrl' in pub));
  await call(path+'/package',404,{cookie:stranger});
  for (const term of ['COASTAL','鹭鸟','writer','潮汐']) {
    assert.equal((await call('/projects?q='+encodeURIComponent(term))).data.projects[0].id,draft.id);
  }
  assert.equal((await call('/projects?q=unknown')).data.projects.length,0);
  await review('unpublish',6,'下架');
  assert.equal((await call('/projects?q=coastal')).data.projects.length,0);
});

test('GitHub inbox checks repository privacy before transmitting files and reuses a review PR', async () => {
  const {githubInbox} = await import('../server/submissions.mjs');
  const files = new Map([['project.json',Buffer.from('only for review')]]);
  const item = { id:'sample', version:1 };
  let visibility='PUBLIC', existing=false;
  const writes=[];
  const inbox = githubInbox('team/inbox','unit-test-only',async (url,init) => {
    assert.equal(url,'https://api.github.com/graphql');
    assert.equal(init.redirect,'error');
    const {query,variables}=JSON.parse(init.body);
    const ref={id:'branch',target:{oid:'head'}};
    if (query.includes('query(')) return Response.json({data:{repository:{
      id:'test',nameWithOwner:'team/inbox',visibility,defaultBranchRef:{name:'main',target:{oid:'base'}},
      ref:existing?ref:null,pullRequests:{nodes:existing?[{number:42}]:[]},
    }}});
    writes.push(variables.input);
    if (query.includes('createRef(')) return Response.json({data:{createRef:{ref}}});
    if (query.includes('createCommitOnBranch(')) return Response.json({data:{createCommitOnBranch:{commit:{oid:'next'}}}});
    return Response.json({data:{createPullRequest:{pullRequest:{number:42}}}});
  });
  await assert.rejects(inbox(item,files),/invalid-inbox/);
  assert.equal(writes.length,0);
  visibility='PRIVATE';
  assert.equal(await inbox(item,files),'https://github.com/team/inbox/pull/42');
  assert.equal(writes.length,3);
  assert.equal(writes[1].fileChanges.additions[0].path,'submissions/sample/v2/project.json');
  assert.equal(writes[1].expectedHeadOid,'head');
  existing=true;
  assert.equal(await inbox({...item,version:4},files),'https://github.com/team/inbox/pull/42');
  assert.equal(writes.length,4);
  assert.equal(writes[3].fileChanges.additions[0].path,'submissions/sample/v5/project.json');
  assert.throws(()=>githubInbox('team/inbox',''));
});

test('the project cap is per member, and only the creator can delete an unlocked draft', async t => {
  const {call,login} = await fixture(t,{limits:{...storagePolicy(),maxProjects:1}});
  const cookie = await login('author');
  const other = await login('guest');
  const create = (as,status,body={}) => call('/projects',status,{cookie:as,method:'POST',body});
  const coverId = (await call('/images',201,{cookie,method:'POST',body:picture})).data.id;
  const draft = (await create(cookie,201,{coverId})).data;
  const path = '/projects/'+draft.id;
  assert.equal((await create(cookie,409)).data.error,'project-quota');
  await create(other,201);
  await call(path,404,{cookie:other,method:'DELETE',body:{version:1}});
  await call(path,200,{cookie,method:'PATCH',body:{title:'Revised',version:1}});
  await call(path,409,{cookie,method:'DELETE',body:{version:1}});
  await call(path,200,{cookie,method:'DELETE',body:{version:2}});
  await call(path,404,{cookie});
  await call('/images/'+coverId,200,{cookie});
  const second = (await create(cookie,201,{coverId,theme:'general',title:'Test',summary:'Test',blocks:[{type:'text',text:'Test'}]})).data;
  await call('/projects/'+second.id+'/submit',200,{cookie,method:'POST',body:{version:1}});
  await call('/projects/'+second.id,409,{cookie,method:'DELETE',body:{version:2}});
  await create(cookie,409);
});

test('global disk quota and free-space reserve apply to all accounts and allow cleanup', async t => {
  const limits = storagePolicy();
  const {call, login} = await fixture(t,{limits});
  const cookie = await login('writer');
  const another = await login('second');
  const draft = (await call('/projects',201,{cookie,method:'POST',body:{}})).data;
  const image = (await call('/images',201,{cookie,method:'POST',body:picture})).data;
  for (const exceeded of [{maxBytes:1},{reserveBytes:Number.MAX_SAFE_INTEGER}]) {
    Object.assign(limits,storagePolicy(),exceeded);
    for (const member of [cookie,another]) {
      const r = await call('/images',507,{cookie:member,method:'POST',body:picture});
      assert.equal(r.data.error,'storage-full');
      await call('/projects',507,{cookie:member,method:'POST',body:{}});
    }
    await call('/projects/'+draft.id,507,{cookie,method:'PATCH',body:{version:1}});
    assert.equal((await call('/me/images',200,{cookie})).data.images.length,1);
  }
  await call('/projects/'+draft.id,200,{cookie,method:'DELETE',body:{version:1}});
  await call('/images/'+image.id,200,{cookie,method:'DELETE'});
});

test('production requires an invited pilot, same-site origins and a safe callback path', () => {
  const env = {ODL_FRONTEND:'https://opendatalogger.tech',ODL_PUBLIC_ORIGIN:'https://api.opendatalogger.tech',
    ODL_DATA_DIR:'/var/lib/odl',ODL_ALLOWED_GITHUB_LOGINS:'test'};
  assert.equal(deployment({...env,ODL_FRONTEND_BASE_PATH:'/seeed-interspecies/'},true).loginPath,'/seeed-interspecies/network/login/');
  assert.equal(deployment({...env,ODL_PUBLIC_ORIGIN:env.ODL_FRONTEND},true).loginPath,'/network/login/');
  const communityApi = 'https://community-api.opendatalogger.tech';
  assert.equal(deployment({...env,ODL_PUBLIC_ORIGIN:communityApi},true).publicOrigin,communityApi);
  for(const changes of [{ODL_FRONTEND:'https://a.github.io',ODL_PUBLIC_ORIGIN:'https://a.github.io'},
    {ODL_PUBLIC_ORIGIN:communityApi+'.evil.test'}, {ODL_PUBLIC_ORIGIN:'https://other-community-api.opendatalogger.tech'},
    {ODL_PUBLIC_ORIGIN:'https://different.test'}, {ODL_ALLOWED_GITHUB_LOGINS:''}, {ODL_DATA_DIR:''},
    {ODL_FRONTEND_BASE_PATH:'//example.org/'}, {ODL_FRONTEND_BASE_PATH:'/../'}, {ODL_STORAGE_LIMIT_MIB:'-1'},
    {ODL_PROJECTS_PER_USER:'0'}, {ODL_FREE_SPACE_MIB:'1.1'}]){
    assert.throws(()=>deployment({...env,...changes},true));
  }
  assert.throws(()=>deployment({ODL_REVIEW_REPOSITORY:'team/review'},false),/ALLOWED_GITHUB/);
});

test('the project feeds use index lookups without a temporary sorting table', t => {
  const dir=mkdtempSync(join(tmpdir(),'odl-plans-'));
  const {db}=openStore(dir);
  t.after(()=>{db.close();rmSync(dir,{recursive:true,force:true});});
  const plans=[];
  const inspect={prepare(sql){
    const stmt=db.prepare(sql);
    if(!sql.includes('ORDER BY p.updated_at'))return stmt;
    return {all(...params){
      const details=db.prepare('EXPLAIN QUERY PLAN '+sql).all(...params).map(r=>r.detail).join('\n');
      plans.push(details);
      return stmt.all(...params);
    }};
  }};
  for(const [options,query] of [[{},''],[{owner:'a'},''],[{scope:'mine',owner:'a'},'status=draft'],
    [{scope:'mine',owner:'a'},''],[{scope:'admin'},'status=pending&theme=wetlands']]){
    listProjects(inspect,new URLSearchParams(query),options);
  }
  assert.equal(plans.length,5);
  for(const plan of plans){
    assert.match(plan,/SEARCH p USING INDEX/);
    assert.doesNotMatch(plan,/TEMP B-TREE|SCAN p\b/);
  }
});
