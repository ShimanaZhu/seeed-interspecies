import { openStore } from './database.mjs';
import { createApi } from './api.mjs';
import { deployment } from './policy.mjs';
import { githubInbox } from './submissions.mjs';

const production = process.argv.includes('--production') || process.env.NODE_ENV === 'production';
const options = deployment(process.env, production);
const port = Number(process.env.ODL_PORT || 4333);
if (!Number.isInteger(port) || port < 1024 || port > 65535) throw Error('Invalid ODL_PORT');
const { ODL_GITHUB_CLIENT_ID: id, ODL_GITHUB_CLIENT_SECRET: secret } = process.env;
if (Boolean(id) !== Boolean(secret)) throw Error('Both GitHub OAuth settings are required');

if (production && !id) throw Error('Configure the GitHub OAuth App before starting production');

process.umask(0o077);
const store = openStore();
const api = createApi(store, {
  ...options, redirectLogin: true,
  inbox: githubInbox(process.env.ODL_REVIEW_REPOSITORY, process.env.ODL_REVIEW_TOKEN),
  github: id && { id, secret },
});
api.listen(port, '127.0.0.1', () => {
  console.log('Community API  http://127.0.0.1:' + port + '/api/health');
  if (production) console.log('Check ' + options.publicOrigin + '/api/health through the local proxy. It must overwrite X-Real-IP with one client address.');
  console.log('Private storage', store.dir);
  console.log(id ? 'GitHub sign-in enabled.' : 'GitHub sign-in unavailable. Set the OAuth credentials in server/.env.');
});
for (const signal of ['SIGINT','SIGTERM']) {
  process.once(signal, () => api.close(() => store.db.close()));
}
