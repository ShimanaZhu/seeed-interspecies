/**
 * Languages offered by the switcher. To add one: add an entry here, then provide
 * `data-<code>` attributes (and `data-placeholder-<code>`) alongside the existing ones.
 * Elements without a `data-<code>` attribute fall back to FALLBACK_LANG.
 */
export const LANGS = [
  { code: 'zh', label: '中文', htmlLang: 'zh-CN' },
  { code: 'en', label: 'English', htmlLang: 'en' },
];
export const DEFAULT_LANG = 'zh';
export const FALLBACK_LANG = 'en';
