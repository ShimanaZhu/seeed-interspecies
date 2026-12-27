import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { once } from 'node:events';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import { createApi } from '../server/api.mjs';
import { createAuth } from '../server/auth.mjs';
import { openStore } from '../server/database.mjs';

function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'odl-access-'));
  const store = openStore(dir);
  const { db } = store;
  t.after(() => { db.close(); rmSync(dir, { recursive:true, force:true }); });
  const manage = (action, id) => execFileSync(process.execPath, ['server/admin.mjs',action,id], {
    env: { ...process.env, ODL_DATA_DIR:dir },
  });
  let now = 0, identity;
  function auth(allowedGithubLogins) {
    return createAuth(db, {
      allowedGithubLogins, now: () => now,
      github: { id:'test', secret:'fixture' },
      request: async url => Response.json(url.endsWith('/user') ? identity : { access_token:'fixture' }),
    });
  }
  function start(service, ip) {
    const headers = new Headers();
    const output = { appendHeader:(name,value) => headers.append(name,value) };
    const callback = 'https://api.example.test/api/auth/github/callback';
    const redirect = new URL(service.startGitHub(output,callback,ip));
    const params = new URLSearchParams({ state:redirect.searchParams.get('state'), code:'test' });
    return async (login, id = 42) => {
      identity = { id,login };
      const cookie = headers.get('set-cookie').split(';')[0];
      await service.finishGitHub({ headers:{cookie} },output,params,callback);
      const session = headers.getSetCookie().find(c => c.startsWith('odl_sid='));
      return { headers:{ cookie:session.split(';')[0] } };
    };
  }
  return { db, store, manage, auth, start, advance:ms => { now += ms; } };
}

test('only verified GitHub logins can claim the 20 beta seats, independent of casing', async t => {
  const { db, auth, start } = fixture(t);
  const twenty = Array.from({length:20}, (_,i) => 'observer-' + i);
  for (const invalid of ['', '  ', 'user,,other', 'user@example', '*', '-user', 'user-', 'a--b', 'a'.repeat(40),
    [...twenty,'overflow'].join(',')]) {
    assert.throws(() => auth(invalid), /ODL_ALLOWED_GITHUB_LOGINS/);
  }
  const service = auth([...twenty,' OBSERVER-1 '].join(', '));
  await assert.rejects(start(service)('stranger'), {status:403,message:'github-not-allowed'});
  assert.equal(db.prepare('SELECT count(*) n FROM users').get().n,0);
  const session = await start(service)('Observer-1');
  assert.equal(service.current(session).github_id,'42');
  await assert.rejects(start(service)('observer-1',99), {status:403,message:'github-not-allowed'});
  assert.equal(db.prepare('SELECT count(*) n FROM users').get().n,1);
});

test('rename and invitation changes revoke stale sessions without transferring ownership', async t => {
  const { db, auth, start } = fixture(t);
  const old = auth();
  const session = await start(old)('Forest');
  const stranger = await start(old)('Other',43);
  const invited = auth('forest');
  const id = invited.current(session).id;
  assert.equal(invited.current(stranger),null);
  assert.equal(old.current(stranger),null);
  await assert.rejects(start(invited)('NewForest'), {message:'github-not-allowed'});
  assert.equal(invited.current(session),null);
  const renamed = auth('Forest,NewForest');
  const fresh = await start(renamed)('NewForest');
  assert.equal(renamed.current(fresh).id,id);
  assert.equal(renamed.current(fresh).github,'https://github.com/NewForest');
  await assert.rejects(start(renamed)('Forest',45), {message:'github-not-allowed'});
  auth('other');
  assert.equal(auth('NewForest').current(fresh),null);
  assert.equal(db.prepare('SELECT count(*) n FROM sessions').get().n,0);
});

test('disabling a member invalidates every session and blocks an in-flight authorization', async t => {
  const { auth, start, manage } = fixture(t);
  const service = auth('editor');
  const first = await start(service)('editor');
  const other = await start(service)('editor');
  const id = service.current(first).id;
  manage('grant',id);
  const callback = start(service);
  manage('disable',id);
  assert.equal(service.current(first),null);
  assert.equal(service.current(other),null);
  await assert.rejects(callback('editor'), {status:403,message:'account-disabled'});
  await assert.rejects(start(service)('editor'), {message:'account-disabled'});
  manage('enable',id);
  assert.equal(service.current(first),null);
  const fresh = await start(service)('editor');
  assert.equal(service.current(fresh).id,id);
  assert.equal(service.current(fresh).role,'admin');
});

test('OAuth limits unfinished and completed flows independently per IP, then releases capacity', async t => {
  const { auth, start, advance } = fixture(t);
  const service = auth('member');
  for (let i=0;i<8;i++) start(service,'ip1');
  assert.throws(() => start(service,'ip1'), {status:429});
  for (let i=0;i<12;i++) await start(service,'ip2')('member');
  assert.throws(() => start(service,'ip2'), {status:429});
  advance(60000);
  assert.throws(() => start(service,'ip1'), {status:429});
  await start(service,'ip2')('member');
  advance(540000);
  await start(service,'ip1')('member');
});

test('the API isolates trusted proxy IPs and returns invitation errors to the configured login path', async t => {
  const { db,store } = fixture(t);
  const frontend = 'https://www.example.test';
  const loginPath = '/preview/network/login/';
  const server = createApi(store, {
    frontend, loginPath, redirectLogin:true, publicOrigin:'https://api.example.test',
    allowedGithubLogins:'observer', github:{id:'test',secret:'fixture'},
    request:async url => Response.json(url.endsWith('/user') ? {id:1,login:'outsider'} : {access_token:'fixture'}),
  });
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  try {
    const base = 'http://127.0.0.1:' + server.address().port + '/api/auth/github';
    const begin = ip => fetch(base,{redirect:'manual',headers:{'X-Real-IP':ip}});
    for (let i=0;i<8;i++) assert.equal((await begin('192.0.2.1')).status,302);
    assert.equal((await begin('192.0.2.1')).status,429);
    const flow = await begin('192.0.2.2');
    assert.equal(flow.status,302);
    const state = new URL(flow.headers.get('location')).searchParams.get('state');
    const result = await fetch(base+'/callback?code=test&state='+state, {
      redirect:'manual', headers:{'X-Real-IP':'192.0.2.2', Cookie:flow.headers.get('set-cookie').split(';')[0]},
    });
    assert.equal(result.headers.get('location'),frontend+loginPath+'?oauth=failed&reason=github-not-allowed');
    assert.equal(db.prepare('SELECT count(*) n FROM users').get().n,0);
  } finally {
    server.close();
    await once(server,'close');
  }
});

test('version 3 accounts and projects survive the access control migration and a restart', t => {
  const dir = mkdtempSync(join(tmpdir(), 'odl-access-legacy-'));
  t.after(() => rmSync(dir,{recursive:true,force:true}));
  const old = new DatabaseSync(join(dir,'community.sqlite'));
  old.exec(`
    CREATE TABLE users (id TEXT PRIMARY KEY, github_id TEXT, github TEXT);
    CREATE TABLE projects (id TEXT PRIMARY KEY, owner_id TEXT);
    INSERT INTO users VALUES ('legacy','17','https://github.com/member');
    INSERT INTO projects VALUES ('project','legacy');
    PRAGMA user_version=3;
  `);
  old.close();
  for (let i=0;i<2;i++) {
    const { db } = openStore(dir);
    try {
      assert.equal(db.prepare('PRAGMA user_version').get().user_version,4);
      assert.equal(db.prepare("SELECT disabled FROM users WHERE id='legacy'").get().disabled,0);
      assert.equal(db.prepare("SELECT owner_id FROM projects WHERE id='project'").get().owner_id,'legacy');
    } finally { db.close(); }
  }
});
