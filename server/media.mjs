import { extname } from 'node:path';

export const MAX_FILE = 10 * 1024 * 1024;
export const MAX_ASSETS = 12;
export const MAX_STORED = 30 * 1024 * 1024;

export function check(condition, status = 400, message = 'invalid') {
  if (!condition) throw Object.assign(new Error(message), { status });
}

export async function bounded(stream, max) {
  const chunks = [];
  let size = 0;
  for await (const chunk of stream) {
    size += chunk.length;
    check(size <= max, 413, 'too-large');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

export function inspectFile(name, data) {
  check(typeof name === 'string' && name.length > 0 && name.length <= 180 &&
    !/[\x00-\x1f/\\\u202a-\u202e\u2066-\u2069]/u.test(name));
  check(data.length > 0 && data.length <= MAX_FILE, 413, 'too-large');
  const ext = extname(name).toLowerCase();
  const starts = value => data.subarray(0, value.length).toString('latin1') === value;
  const mime =
    starts('\x89PNG\r\n\x1a\n') ? ['image/png','.png'] :
    starts('\xff\xd8\xff') ? ['image/jpeg','.jpg','.jpeg'] :
    starts('GIF87a') || starts('GIF89a') ? ['image/gif','.gif'] :
    starts('RIFF') && data.toString('latin1',8,12)==='WEBP' ? ['image/webp','.webp'] :
    starts('RIFF') && data.toString('latin1',8,12)==='WAVE' ? ['audio/wav','.wav'] :
    starts('ID3') || starts('\xff\xfb') ? ['audio/mpeg','.mp3'] :
    starts('%PDF-') ? ['application/pdf','.pdf'] :
    ['.txt','.csv'].includes(ext) && !data.includes(0) && !data.toString().includes('\ufffd') ?
      [ext === '.csv' ? 'text/csv' : 'text/plain',ext] : null;
  check(mime && (!ext || mime.slice(1).includes(ext)), 415, 'unsupported');
  return { name: ext ? name : name + mime[1], mime: mime[0], data };
}

export function cleanLink(value) {
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' && !url.username && !url.password && url.href.length <= 2048) return url.href;
  } catch { /* Invalid links are not turned into actions. */ }
  return null;
}

// Store references to video and external resources. Never fetch user-controlled hosts.
export function extractLinks(body) {
  const links = new Map();
  for (const m of body.matchAll(/https:\/\/[^\s<>"'\])，。；）]+/giu)) {
    const url = cleanLink(m[0]);
    if (!url || links.has(url)) continue;
    const path = new URL(url).pathname;
    const label = body.slice(Math.max(0,m.index-190),m.index).match(/\[([^\]\n]{1,160})\]\($/)?.[1];
    links.set(url, { url, name: label || path.split('/').pop()?.slice(0,160) || new URL(url).hostname });
    if (links.size >= MAX_ASSETS) break;
  }
  return [...links.values()];
}

function githubAsset(url, redirect) {
  if (url.protocol !== 'https:' || url.username || url.password || url.port) return false;
  if (url.hostname === 'github.com') return /^\/user-attachments\/(assets|files)\/[a-zA-Z0-9-]+(\/[^/]+)?$/.test(url.pathname);
  if (url.hostname === 'user-images.githubusercontent.com') return true;
  return redirect && ['github-production-user-asset-6210df.s3.amazonaws.com',
    'private-user-images.githubusercontent.com','objects.githubusercontent.com',
    'github-production-user-asset-6210df.s3.us-east-1.amazonaws.com'].includes(url.hostname);
}

export async function archiveLink(asset, request=fetch) {
  let current = new URL(asset.url);
  if (!githubAsset(current,false)) return asset;
  const signal = AbortSignal.timeout(12000);
  for (let hop=0; hop<3; hop++) {
    if (!githubAsset(current,hop>0)) break;
    const res = await request(current,{ signal, redirect:'manual', credentials:'omit', referrerPolicy:'no-referrer' });
    if (res.status >= 300 && res.status < 400 && res.headers.has('location')) {
      await res.body?.cancel();
      current = new URL(res.headers.get('location'), current);
      continue;
    }
    if (!res.ok || Number(res.headers.get('content-length')) > MAX_FILE) {
      await res.body?.cancel();
      break;
    }
    const data = await bounded(res.body,MAX_FILE);
    return { ...asset, ...inspectFile(asset.name,data) };
  }
  return asset;
}
