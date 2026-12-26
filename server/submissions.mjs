import { execFile } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { readImage } from './images.mjs';
import { check, MAX_STORED } from './media.mjs';
import { destinationLabels } from '../src/lib/project-destination.js';

const execute = promisify(execFile);

// Use only approved content fields and locally processed images. Do not include
// session information, review notes, local paths, GitHub account IDs or raw uploads.
export function submissionFiles(store, user, item) {
  const files = new Map();
  const images = new Map();
  function photo(id) {
    if (!images.has(id)) {
      const file = images.size ? 'photo-' + images.size + '.webp' : 'cover.webp';
      files.set(file, readImage(store, user, id));
      images.set(id, file);
    }
    return images.get(id);
  }
  const { title, summary, species, hardware, location, github, theme, scene } = item;
  const author = { name:item.author.name, handle:item.author.handle };
  const cover = photo(item.coverId);
  const blocks = item.blocks.map(block => block.type === 'image'
    ? { type:'image', file:photo(block.imageId), caption:block.caption }
    : block.type === 'video' ? { type:'video', url:block.url, caption:block.caption }
    : { type:'text', text:block.text });
  const record = { title, summary, author, theme, scene, species, hardware, location, github, cover, blocks };
  files.set('project.json', Buffer.from(JSON.stringify(record, null, 2) + '\n'));
  // Author text must not turn into remote images or HTML in GitHub's preview.
  const plain = text => text.replace(/[&<>]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;'})[c])
    .replace(/[\\[\]!*_#|`~]/g, '\\$&');
  const lines = ['# ' + plain(title), plain(author.name) + ' · ' + plain(author.handle),
    ...destinationLabels(item).map(plain), '![Cover](cover.webp)', plain(summary),
    ...[species.join(', '), hardware, location, github].filter(Boolean).map(plain)];
  for (const block of blocks) {
    if (block.type === 'text') lines.push(plain(block.text));
    else if (block.type === 'image') lines.push('![Photo](' + block.file + ')',plain(block.caption));
    else lines.push(plain(block.caption),plain(block.url));
  }
  files.set('README.md',Buffer.from(lines.filter(Boolean).join('\n\n') + '\n'));
  return files;
}

export async function zipSubmission(files) {
  const cwd = await mkdtemp(join(tmpdir(),'odl-review-'));
  try {
    for (const [name, data] of files) await writeFile(join(cwd,name),data,{mode:0o600});
    const { stdout } = await execute('zip',['-q','-X','-',...files.keys()], {
      cwd, encoding:'buffer', timeout:30000, maxBuffer:MAX_STORED + 2 * 1024 * 1024,
      env:{ PATH:process.env.PATH },
    });
    return stdout;
  } catch {
    check(false,503,'package-unavailable');
  } finally {
    await rm(cwd,{recursive:true,force:true});
  }
}

// Optional server identity restricted to one private repository. The user's
// OAuth token is never requested for repository access.
export function githubInbox(repository, token, request = fetch) {
  if (!repository && !token) return null;
  if (!token || !/^[\w-]+\/[\w.-]+$/.test(repository || '')) throw Error('Configure the private submission repository and its token together');
  const [owner,name] = repository.split('/');
  async function graph(query,variables) {
    const response = await request('https://api.github.com/graphql',{
      method:'POST', redirect:'error', signal:AbortSignal.timeout(30000),
      headers:{Authorization:'Bearer '+token,'Content-Type':'application/json','User-Agent':'OpenDatalogger-Review'},
      body: JSON.stringify({query,variables}),
    });
    const result = await response.json();
    if (!response.ok || result.errors?.length || !result.data) throw Error('repository-unavailable');
    return result.data;
  }
  return async (item, files) => {
    const branch = 'submissions/' + item.id;
    const { repository: repo } = await graph(`query($owner:String!,$name:String!,$branch:String!,$ref:String!) {
      repository(owner:$owner,name:$name) {
        id nameWithOwner visibility isFork isArchived
        defaultBranchRef { name target { oid } }
        ref(qualifiedName:$ref) { id target { oid } }
        pullRequests(headRefName:$branch,states:OPEN,first:1) { nodes { number } }
      }
    }`, {owner,name,branch,ref:'refs/heads/'+branch});
    if (repo?.visibility !== 'PRIVATE' || repo.isFork || repo.isArchived ||
      repo.nameWithOwner.toLowerCase() !== repository.toLowerCase() ||
      !repo.defaultBranchRef || repo.defaultBranchRef.name === branch) throw Error('invalid-inbox');
    const base = repo.defaultBranchRef;
    const ref = repo.ref || (await graph(`mutation($input:CreateRefInput!){
      createRef(input:$input) { ref { id target { oid } } }
    }`,{input:{repositoryId:repo.id,name:'refs/heads/'+branch,oid:base.target.oid}})).createRef.ref;
    const version = item.version + 1;
    const additions = [...files].map(([file,bytes])=>({
      path:branch+'/v'+version+'/'+file,contents:bytes.toString('base64'),
    }));
    await graph(`mutation($input:CreateCommitOnBranchInput!){
      createCommitOnBranch(input:$input){commit{oid}}
    }`,{input:{branch:{id:ref.id},expectedHeadOid:ref.target.oid,
      message:{headline:'Review project '+item.id+' v'+version},fileChanges:{additions}}});
    const number = repo.pullRequests.nodes[0]?.number || (await graph(`mutation($input:CreatePullRequestInput!){
      createPullRequest(input:$input){pullRequest{number}}
    }`,{input:{repositoryId:repo.id,baseRefName:base.name,headRefName:branch,
      title:'Community project · '+item.id.slice(0,8),
      body:'Review the latest project folder. Record feedback and the publication decision in the community review queue.'}})).createPullRequest.pullRequest.number;
    if (!Number.isSafeInteger(number) || number < 1) throw Error('invalid-pr');
    return 'https://github.com/'+repository+'/pull/'+number;
  };
}
