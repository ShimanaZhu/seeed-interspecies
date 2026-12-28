import { statfsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { check } from './media.mjs';

const MiB = 1024 ** 2;
function positive(value, fallback, key) {
  if (value === undefined) return fallback;
  if (!/^[1-9][0-9]*$/.test(value) || !Number.isSafeInteger(Number(value) * MiB)) {
    throw Error(key + ' must be a positive integer');
  }
  return Number(value);
}

export function storagePolicy(env = {}) {
  return {
    maxProjects: positive(env.ODL_PROJECTS_PER_USER, 50, 'ODL_PROJECTS_PER_USER'),
    maxBytes: positive(env.ODL_STORAGE_LIMIT_MIB, 2048, 'ODL_STORAGE_LIMIT_MIB') * MiB,
    reserveBytes: positive(env.ODL_FREE_SPACE_MIB, 512, 'ODL_FREE_SPACE_MIB') * MiB,
  };
}

// Check the space available to this process, not privileged filesystem blocks.
// A small write allowance covers SQLite pages and the write-ahead log. Deletion
// stays available even after a threshold has been reached.
export function ensureSpace(store, limits, incoming = 0) {
  const { bavail, bsize } = statfsSync(store.dir);
  const needed = incoming + 256 * 1024;
  check(bavail * bsize >= limits.reserveBytes + needed, 507, 'storage-full');
  let used = store.db.prepare('SELECT coalesce(sum(bytes),0) AS used FROM images').get().used;
  for (const name of ['community.sqlite','community.sqlite-wal','community.sqlite-shm']) {
    used += statSync(join(store.dir, name), {throwIfNoEntry:false})?.size ?? 0;
  }
  check(used + needed <= limits.maxBytes, 507, 'storage-full');
}

// Use the same rules for the server and the Pages release check.
export function checkOrigins(frontend, publicOrigin) {
  for (const origin of [publicOrigin, frontend]) {
    if (!origin?.startsWith('https://') || !URL.canParse(origin) || new URL(origin).origin !== origin) {
      throw Error('Set HTTPS origins for ODL_PUBLIC_ORIGIN and ODL_FRONTEND');
    }
  }
  const site = new URL(frontend).hostname;
  const api = new URL(publicOrigin).hostname;
  if (/(^|\.)github\.io\.?$/.test(site) || ![site, 'api.' + site, 'community-api.' + site].includes(api)) {
    throw Error('Use a custom site domain with a same-host API or its api or community-api subdomain');
  }
}

export function deployment(env, production) {
  const frontend = env.ODL_FRONTEND || 'http://127.0.0.1:4332';
  const publicOrigin = production ? env.ODL_PUBLIC_ORIGIN : undefined;
  const base = env.ODL_FRONTEND_BASE_PATH || '/';
  if (!/^\/(?:[a-z0-9_-]+\/)*$/i.test(base)) throw Error('Use a path such as / or /seeed-interspecies/ for ODL_FRONTEND_BASE_PATH');
  if (production) {
    checkOrigins(frontend, publicOrigin);
    if (!env.ODL_DATA_DIR || env.ODL_DATA_DIR.includes('community-dev')) throw Error('Use a dedicated production ODL_DATA_DIR');
  } else if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(frontend) || new URL(frontend).origin !== frontend) {
    throw Error('ODL_FRONTEND must be a single local origin such as http://127.0.0.1:4332');
  }
  const allowedGithubLogins = env.ODL_ALLOWED_GITHUB_LOGINS;
  if ((production || env.ODL_REVIEW_REPOSITORY || env.ODL_REVIEW_TOKEN) && !allowedGithubLogins?.trim()) {
    throw Error('ODL_ALLOWED_GITHUB_LOGINS is required in production and for GitHub review');
  }
  return {frontend, publicOrigin, loginPath:base + 'network/login/', allowedGithubLogins, limits:storagePolicy(env)};
}
