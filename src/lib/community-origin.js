// Pages checks and the browser must use the same endpoint during the domain migration.
export function communityApiOrigin(configured, site) {
  const api = configured?.trim().replace(/\/+$/, '');
  if (api === 'https://api.opendatalogger.tech' || (!api && site === 'https://opendatalogger.tech')) {
    return 'https://community-api.opendatalogger.tech';
  }
  return api;
}
