#!/usr/bin/env bash
set -euo pipefail

# Run from the repository root. Keep local overrides, databases, uploads,
# dependencies and the Pages build out of the server artifact.
bundle=${1:?Pass a destination for community-api.tar.gz}
COPYFILE_DISABLE=1 tar -czf "$bundle" \
  package.json package-lock.json server/{admin,api,auth,database,images,index,media,package-zip,policy,profiles,projects,proxy,submissions}.mjs \
  server/schema.sql server/.env.example server/README.md docs/community-review.md \
  server/deploy/{odl-community.service,nginx-api.conf} scripts/check-community-release.mjs \
  src/lib/{community-origin,profile-handle,project-destination}.js src/data/{themes,community}.js

# Check the actual archive, with the same locked dependencies as the CI job.
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
mkdir "$work/service"
tar -xzf "$bundle" -C "$work/service"
ln -s "$PWD/node_modules" "$work/service/node_modules"
cd "$work/service"
node --input-type=module <<'JS'
import { once } from 'node:events';
import { resolve } from 'node:path';
import { createApi } from './server/api.mjs';
import { openStore } from './server/database.mjs';
import { deployment } from './server/policy.mjs';
import { checkRelease } from './scripts/check-community-release.mjs';

const env = {
  ODL_FRONTEND: 'https://example.test',
  ODL_PUBLIC_ORIGIN: 'https://community-api.example.test',
  ODL_ALLOWED_GITHUB_LOGINS: 'test-editor',
  ODL_DATA_DIR: resolve('../test-data'),
};
const store = openStore(env.ODL_DATA_DIR);
const api = createApi(store, { ...deployment(env, true), github: { id: 'fixture', secret: 'fixture' } });
try {
  api.listen(0, '127.0.0.1');
  await once(api, 'listening');
  await checkRelease({
    PUBLIC_COMMUNITY_ENABLED: 'true', PUBLIC_COMMUNITY_ORIGIN: env.ODL_PUBLIC_ORIGIN, PAGES_ORIGIN: env.ODL_FRONTEND,
  }, (url, init) => fetch('http://127.0.0.1:' + api.address().port + new URL(url).pathname, {
    ...init, headers: { ...init.headers, 'X-Real-IP': '192.0.2.1' },
  }));
  console.log('Bundled community API passed the release check on loopback.');
} finally {
  await new Promise(resolve => api.close(resolve));
  store.db.close();
}
JS
