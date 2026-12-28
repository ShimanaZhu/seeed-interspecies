// These values are resolved at build time. A static Pages deployment needs
// neither a member session nor an API, even when previewed on localhost.
export function communityMode(env = {}) {
  const flag = env.PUBLIC_COMMUNITY_ENABLED?.trim().toLowerCase();
  const enabled = flag ? flag === 'true' : !!env.PUBLIC_COMMUNITY_ORIGIN?.trim();
  return {
    enabled,
    projectPath: enabled ? '/network/submit/' : '/join/?type=project',
    sharePath: enabled ? '/network/submit/' : '/network/write/',
  };
}

export const community = communityMode(import.meta.env);
