import { statSync } from 'node:fs';
import { pipeline } from 'node:stream/promises';
import { imagePath, readImage } from './images.mjs';
import { check, MAX_ASSETS, MAX_FILE, MAX_STORED } from './media.mjs';
import { packageZip } from './package-zip.mjs';
import { destinationLabels } from '../src/lib/project-destination.js';

// A sliding minute of accepted starts, bounded by the global limit. Keep
// active users separately: a slow job continues to own its slot past 60 s.
function limitJobs(perUser, total, now) {
  const active = new Set();
  const starts = [];
  return async (id, job) => {
    const time = now();
    while (starts.length && starts[0].time <= time - 60000) starts.shift();
    check(!active.has(id) && active.size < 2 && starts.length < total &&
      starts.filter(start => start.id === id).length < perUser, 429, 'try-later');
    active.add(id);
    starts.push({id,time});
    try { return await job(); }
    finally { active.delete(id); }
  };
}

export function createSubmissionLimits(now = Date.now) {
  return { download:limitJobs(10,60,now), submit:limitJobs(6,30,now) };
}

// Use only approved content fields and locally processed images. Do not include
// session information, review notes, local paths, GitHub account IDs or raw uploads.
function contents(item, image) {
  const files = new Map();
  const images = new Map();
  function photo(id) {
    if (!images.has(id)) {
      const file = images.size ? 'photo-' + images.size + '.webp' : 'cover.webp';
      files.set(file, image(id));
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

// The private GitHub API requires file bytes. Local downloads use the
// same manifest, while only opening one authorized image at a time.
export function submissionFiles(store, user, item) {
  return contents(item, id => readImage(store,user,id));
}

export async function streamPackage(res, store, user, item) {
  let bytes = 0;
  const files = contents(item, id => {
    const path = imagePath(store,user,id);
    const info = statSync(path, {throwIfNoEntry:false});
    check(info?.isFile() && info.size > 0 && info.size <= MAX_FILE,503,'package-unavailable');
    bytes += info.size;
    return path;
  });
  check(files.size <= MAX_ASSETS + 2 && bytes <= MAX_STORED,413,'project-images-too-large');
  res.writeHead(200,{
    'Content-Type':'application/zip',
    'Content-Disposition':'attachment; filename="project-' + item.id + '-v' + item.version + '.zip"',
  });
  await pipeline(({signal}) => packageZip(files,signal), res, {signal:AbortSignal.timeout(120000)});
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
