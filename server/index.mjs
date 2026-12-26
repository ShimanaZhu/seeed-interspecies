import { openStore } from './database.mjs';
import { createApi } from './api.mjs';
import { githubInbox } from './submissions.mjs';

const production = process.argv.includes('--production') || process.env.NODE_ENV === 'production';
const publicOrigin = production ? process.env.ODL_PUBLIC_ORIGIN : undefined;
const port = Number(process.env.ODL_PORT || 4333);
const frontend = process.env.ODL_FRONTEND || 'http://127.0.0.1:4332';
if (!Number.isInteger(port) || port < 1024 || port > 65535) throw Error('Invalid ODL_PORT');
if (production) {
  for (const origin of [publicOrigin, frontend]) {
    if (!origin || new URL(origin).origin !== origin || !origin.startsWith('https://')) {
      throw Error('Set HTTPS origins for ODL_PUBLIC_ORIGIN and ODL_FRONTEND');
    }
  }
  if (!process.env.ODL_DATA_DIR || process.env.ODL_DATA_DIR.includes('community-dev')) {
    throw Error('Use a dedicated production ODL_DATA_DIR');
  }
} else if (new URL(frontend).origin !== frontend || !/^http:\/\/127\.0\.0\.1:\d+$/.test(frontend)) {
  throw Error('ODL_FRONTEND must be a single local origin such as http://127.0.0.1:4332');
}
const { ODL_GITHUB_CLIENT_ID: id, ODL_GITHUB_CLIENT_SECRET: secret } = process.env;
if (Boolean(id) !== Boolean(secret)) throw Error('Both GitHub OAuth settings are required');

if (production && !id) throw Error('Configure the GitHub OAuth App before starting production');

process.umask(0o077);
const store = openStore();
const api = createApi(store, {
  frontend, publicOrigin, redirectLogin: true,
  inbox: githubInbox(process.env.ODL_REVIEW_REPOSITORY, process.env.ODL_REVIEW_TOKEN),
  github: id && { id, secret },
});
api.listen(port, '127.0.0.1', () => {
  console.log('Community API  http://127.0.0.1:' + port + '/api/health');
  console.log('Private storage', store.dir);
  console.log(id ? 'GitHub sign-in enabled.' : 'GitHub sign-in unavailable. Set the OAuth credentials in server/.env.');
});
for (const signal of ['SIGINT','SIGTERM']) {
  process.once(signal, () => api.close(() => store.db.close()));
}
