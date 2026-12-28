import assert from 'node:assert/strict';
import { test } from 'node:test';
import { communityMode } from '../src/lib/community-mode.js';
import { AUDIENCES } from '../src/data/audiences.js';
import { JOIN_REQUESTS } from '../src/data/join.js';

test('an unconfigured Pages build preserves proposal and GitHub Discussions routes', () => {
  const mode = communityMode();
  assert.deepEqual(mode, {enabled:false, projectPath:'/join/?type=project', sharePath:'/network/write/'});
  assert.equal(AUDIENCES.find(a=>a.zh==='科研人员').primary.path,mode.projectPath);
  assert.equal(JOIN_REQUESTS.project.zh,'提交新项目');
});

test('the API is opt-in and explicit disable wins over a configured origin', () => {
  const origin = { PUBLIC_COMMUNITY_ORIGIN:'https://api.example.test' };
  for (const env of [origin, {PUBLIC_COMMUNITY_ENABLED:'true'}]) {
    const mode = communityMode(env);
    assert.equal(mode.enabled,true);
    assert.equal(mode.projectPath,'/network/submit/');
    assert.equal(mode.sharePath,'/network/submit/');
  }
  for (const env of [
    { PUBLIC_COMMUNITY_ORIGIN:' ' },
    { ...origin, PUBLIC_COMMUNITY_ENABLED:'false' },
    { ...origin, PUBLIC_COMMUNITY_ENABLED:'typo' },
  ]) assert.equal(communityMode(env).enabled,false);
});
