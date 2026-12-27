import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Writable } from 'node:stream';
import { crc32, inflateRawSync } from 'node:zlib';
import { openStore } from '../server/database.mjs';
import { createSubmissionLimits, streamPackage, submissionFiles } from '../server/submissions.mjs';

const busy = { status:429, message:'try-later' };

for (const [action,perUser,total] of [['download',10,60],['submit',6,30]]) {
  test(action + ' limits simultaneous jobs across projects, releasing on failure', async () => {
    let time = 0;
    const run = createSubmissionLimits(() => time)[action];
    const gate = Promise.withResolvers();
    const a = run('a', () => gate.promise);
    await assert.rejects(run('a',assert.fail),busy);
    const b = run('b', () => gate.promise);
    time += 60001;
    await assert.rejects(run('c',assert.fail),busy);
    gate.resolve();
    await Promise.all([a,b]);
    await assert.rejects(run('a',async () => { throw Error('failed'); }),/failed/);
    assert.equal(await run('a', () => 'ok'),'ok');
  });

  test(action + ' uses rolling per-member and server-wide quotas', async () => {
    let time = 0;
    const run = createSubmissionLimits(() => time)[action];
    for (let i=0;i<perUser;i++) await run('a',() => {});
    time = 59999;
    await assert.rejects(run('a',assert.fail),busy);
    for (let i=perUser;i<total;i++) await run('other-'+i,() => {});
    await assert.rejects(run('b',assert.fail),busy);
    time = 60000;
    await run('a',() => {});
    await run('b',() => {});
  });
}

function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(),'odl-archive-'));
  const store = openStore(dir);
  const {db} = store;
  t.after(() => { db.close(); rmSync(dir,{recursive:true,force:true}); });
  const user = { id:'author' };
  const data = Buffer.alloc(512 * 1024,7);
  db.exec("INSERT INTO users(id,github_id,handle,name,created_at) VALUES ('author','1','author','Author',1)");
  db.prepare("INSERT INTO images(id,owner_id,purpose,bytes,width,height,created_at) VALUES ('a1','author','project',?,10,5,1)").run(data.length);
  const path = join(store.images,'a1.webp');
  writeFileSync(path,data);
  const item = {id:'f1',version:3,author:{name:'Author',handle:'author'},title:'Wetlands',summary:'模拟项目',
    coverId:'a1',species:[],theme:'wetlands',scene:'tnc',blocks:[{type:'image',imageId:'a1',caption:'图注'}]};
  return {store,user,item,path};
}

function sink(write) {
  const output = new Writable({highWaterMark:1,write});
  output.writeHead = (status,headers) => {
    assert.equal(status,200);
    assert.equal(headers['Content-Type'],'application/zip');
    assert.match(headers['Content-Disposition'],/project-f1-v3\.zip/);
  };
  return output;
}

test('ZIP stream entries, checksums and offsets match the private repository handoff', async t => {
  const {store,user,item} = fixture(t);
  const parts = [];
  await streamPackage(sink((chunk,_,next) => { parts.push(chunk); next(); }),store,user,item);
  assert.ok(parts.every(chunk => chunk.length <= 65536));
  const archive = Buffer.concat(parts);
  const end = archive.length - 22;
  assert.equal(archive.readUInt32LE(end),0x06054b50);
  let index = archive.readUInt32LE(end+16);
  assert.equal(index+archive.readUInt32LE(end+12),end);
  const expected = submissionFiles(store,user,item);
  assert.equal(archive.readUInt16LE(end+10),expected.size);
  for (const [name,data] of expected) {
    assert.equal(archive.readUInt32LE(index),0x02014b50);
    const length = archive.readUInt16LE(index+28);
    assert.equal(archive.toString('ascii',index+46,index+46+length),name);
    const header = archive.readUInt32LE(index+42);
    assert.equal(archive.readUInt32LE(header),0x04034b50);
    const body = header+30+length;
    const packedEnd = body+archive.readUInt32LE(index+20);
    assert.equal(archive.readUInt32LE(packedEnd),0x08074b50);
    assert.deepEqual(inflateRawSync(archive.subarray(body,packedEnd)),data);
    assert.equal(archive.readUInt32LE(index+16),crc32(data));
    assert.equal(archive.readUInt32LE(index+24),data.length);
    index += 46+length;
  }
  assert.equal(index,end);
});

test('unauthorized or missing assets fail before sending headers, client abort frees the slot', async t => {
  const {store,user,item,path} = fixture(t);
  const {download} = createSubmissionLimits();
  const noHeaders = {writeHead:assert.fail};
  await assert.rejects(streamPackage(noHeaders,store,{id:'other'},item),{status:404});
  const out = sink(function (chunk,_,next) {
    if (chunk.length > 1024) this.destroy(Error('client disconnected'));
    next();
  });
  await assert.rejects(download(user.id,()=>streamPackage(out,store,user,item)),/client disconnected/);
  await download(user.id,()=>streamPackage(sink((chunk,_,next)=>next()),store,user,item));
  rmSync(path);
  await assert.rejects(streamPackage(noHeaders,store,user,item),{status:503});
});
