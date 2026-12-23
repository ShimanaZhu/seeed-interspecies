/**
 * Language choice, shared by the early <head> script (BaseLayout, via toString) and i18n.js.
 * Order: ?lang= > saved choice > first supported browser language (zh-* → zh, en-* → en) > English.
 * `explicit` is true only for ?lang= and a saved choice; only explicit choices are stored.
 * Keep this function self-contained: BaseLayout inlines its source.
 */
export function detectLang({ search = '', saved = null, languages = [], codes = ['zh', 'en'], fallback = 'en' } = {}) {
  let query = null;
  try { query = new URLSearchParams(search).get('lang'); } catch (e) {}
  if (codes.indexOf(query) >= 0) return { lang: query, explicit: true };
  if (codes.indexOf(saved) >= 0) return { lang: saved, explicit: true };
  for (const tag of languages || []) {
    const base = String(tag || '').toLowerCase().split('-')[0];
    if (codes.indexOf(base) >= 0) return { lang: base, explicit: false };
  }
  return { lang: fallback, explicit: false };
}

// v2: the previous key ("interspecies-lang") stored zh for every visitor, so its values are ignored.
export const STORAGE_KEY = 'odl-lang-v2';
