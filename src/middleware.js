// Static pages are rendered in English (see src/i18n/static-en.js); i18n.js switches to Chinese in the browser.
import { staticEnglish } from './i18n/static-en.js';

export async function onRequest(context, next) {
  const response = await next();
  if (!(response.headers.get('content-type') || '').includes('text/html')) return response;
  const html = await response.text();
  return new Response(staticEnglish(html), { status: response.status, statusText: response.statusText, headers: response.headers });
}
