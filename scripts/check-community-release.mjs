import { checkOrigins } from '../server/policy.mjs';
import { communityApiOrigin } from '../src/lib/community-origin.js';

// Run only for the selected Pages release. PR checks never contact a real API.
export async function checkRelease(env, request = fetch) {
  const { PUBLIC_COMMUNITY_ENABLED: enabled, PUBLIC_COMMUNITY_ORIGIN: configured,
    PAGES_ORIGIN: site, PAGES_BASE_PATH: path = '' } = env;
  if (!enabled || enabled === 'false') return 'static';
  if (enabled !== 'true') throw Error('PUBLIC_COMMUNITY_ENABLED must be true or false');
  const api = communityApiOrigin(configured, site);
  if (!api) throw Error('Set PUBLIC_COMMUNITY_ORIGIN before enabling community on Pages');
  checkOrigins(site, api);
  const health = await request(api + '/api/health', {
    redirect: 'error', signal: AbortSignal.timeout(10000), cache: 'no-store',
    // If the proxy passes through the marker instead of overwriting it with
    // the client's address, the API will reject the health check.
    headers: { Origin: site, Accept: 'application/json', 'X-Real-IP': 'check-proxy-overwrite' },
  });
  if (health.status !== 200 || !health.headers.get('content-type')?.startsWith('application/json')) {
    throw Error('Community health check failed. Check /api/health through the HTTPS proxy.');
  }
  if (health.headers.get('access-control-allow-origin') !== site ||
      health.headers.get('access-control-allow-credentials') !== 'true') {
    throw Error('The API must allow credentialed requests from the Pages origin');
  }
  const data = await health.json();
  if (data?.ok !== true || data.github !== true || data.proxy !== 'validated') {
    throw Error('Check API readiness, GitHub OAuth configuration and X-Real-IP forwarding');
  }
  if (data.frontend !== site || data.publicOrigin !== api ||
      data.loginPath !== path.replace(/\/$/, '') + '/network/login/') {
    throw Error('API and Pages origins or login paths disagree. Check ODL_FRONTEND_BASE_PATH.');
  }
  return 'members';
}

if (import.meta.main) {
  const mode = await checkRelease(process.env);
  console.log('Pages release check passed (' + mode + ')');
}
