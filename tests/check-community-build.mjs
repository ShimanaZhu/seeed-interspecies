// Run after building each mode, including builds with a non-root base.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { THEMES } from '../src/data/themes.js';
import { communityApiOrigin } from '../src/lib/community-origin.js';

const [mode, dist = 'dist', prefix = ''] = process.argv.slice(2);
assert.ok(['members', 'static'].includes(mode), 'Usage: node tests/check-community-build.mjs static|members [dist] [base path]');
const enabled = mode === 'members';
const base = prefix.replace(/\/+$/, '');
const html = page => readFileSync(join(dist,page,'index.html'),'utf8');
const hasLink = (page,path) => assert.ok(html(page).includes('href="' + base + path.replaceAll('&','&amp;') + '"'), page + ' → ' + path);

for (const page of ['', 'projects', 'news']) hasLink(page, enabled ? '/network/submit/' : '/join/?type=project');
hasLink('join','/network/write/');
for (const page of ['network','network/works']) hasLink(page,enabled ? '/network/submit/' : '/network/write/');
for (const route of ['login','submit','account','member','project','review']) {
  const page = 'network/' + route;
  const content = html(page);
  assert.equal(content.includes('data-workspace="' + route + '"'),enabled,page);
  const fallback = content.match(/<section[^>]+id="member-fallback"[^>]*>/)?.[0];
  assert.ok(fallback,page);
  assert.equal(/\shidden\b/.test(fallback),enabled,page);
  hasLink(page,'/join/?type=project');
  hasLink(page,'/network/write/');
}
for (const {id,scenes} of THEMES) {
  const path = enabled ? '/network/submit/' : '/network/write/';
  hasLink('network/topics/'+id,path+'?theme='+id);
  for (const scene of scenes) hasLink('network/topics/'+id+'/'+scene,path+'?theme='+id+'&scene='+scene);
}
assert.equal(/<[^>]+ data-community-matches\b/.test(html('network')),enabled);
assert.equal(html('network/blog').includes('id="published-projects"'),enabled);
if (enabled) {
  hasLink('','/network/login/');
  const api = communityApiOrigin(process.env.PUBLIC_COMMUNITY_ORIGIN, process.env.PAGES_ORIGIN);
  if (api) {
    const assets = join(dist, '_astro');
    assert.ok(readdirSync(assets).some(name => name.endsWith('.js') &&
      readFileSync(join(assets, name), 'utf8').includes(api)), 'Missing configured API origin in the member build');
  }
} else {
  for (const name of readdirSync(dist,{recursive:true}).filter(n=>n.endsWith('.html'))) {
    const content = readFileSync(join(dist,name),'utf8');
    assert.doesNotMatch(content, /<a\b[^>]+href="[^"]*\/network\/(login|account|member|project|review|submit)\//, name);
    assert.doesNotMatch(content, /<[^>]+ (?:data-account\b|id="published-projects")/, name);
  }
}
console.log('Verified community routes for ' + mode + ' at ' + (base || '/'));
