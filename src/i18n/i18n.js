/**
 * Interspecies i18n — language switcher driven by the list in ./langs.js
 * Swaps [data-<code>] text (including <title>) and [data-<attr>-<code>] attributes (aria-label, alt, title,
 * placeholder, content), falling back to FALLBACK_LANG.
 * Persists preference in localStorage across all multi-page routes.
 */
import { LANGS, DEFAULT_LANG, FALLBACK_LANG } from './langs.js';

const STORAGE_KEY = 'interspecies-lang';
const CODES = LANGS.map(l => l.code);
// Attributes that follow the language: write data-<attr>-en and data-<attr>-zh next to them.
const SWAPPED_ATTRS = ['aria-label', 'alt', 'title', 'placeholder', 'content'];
let currentLang = DEFAULT_LANG;

function detectInitialLang() {
  // ?lang=<code> in the URL (e.g. /hardware/?lang=zh) overrides the saved choice, for shareable links.
  try {
    const q = new URLSearchParams(location.search).get('lang');
    if (CODES.includes(q)) return q;
  } catch (e) {}
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (CODES.includes(saved)) return saved;
  } catch (e) {}
  return DEFAULT_LANG;
}

function applyLang(lang) {
  currentLang = CODES.includes(lang) ? lang : DEFAULT_LANG;
  document.documentElement.lang = LANGS.find(l => l.code === currentLang).htmlLang;
  try {
    localStorage.setItem(STORAGE_KEY, currentLang);
  } catch (e) {}

  document.querySelectorAll('[data-en]').forEach(el => {
    const text = el.getAttribute('data-' + currentLang) ?? el.getAttribute('data-' + FALLBACK_LANG);
    if (text !== null) {
      if (text.includes('<') || text.includes('&')) {
        el.innerHTML = text;
      } else {
        el.textContent = text;
      }
    }
  });

  for (const attr of SWAPPED_ATTRS) {
    document.querySelectorAll(`[data-${attr}-en]`).forEach(el => {
      const value = el.getAttribute(`data-${attr}-${currentLang}`) ?? el.getAttribute(`data-${attr}-${FALLBACK_LANG}`);
      if (value !== null) el.setAttribute(attr, value);
    });
  }

  document.querySelectorAll('.lang-select').forEach(sel => { sel.value = currentLang; });

  document.dispatchEvent(new CustomEvent('lang-change', { detail: { lang: currentLang } }));
}

function initLang() {
  currentLang = detectInitialLang();
  applyLang(currentLang);
}

function toggleLang(lang) {
  if (lang && lang !== currentLang) {
    applyLang(lang);
  }
}

window.__i18n = {
  get lang() { return currentLang; },
  apply: applyLang,
  toggle: toggleLang,
  init: initLang,
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initLang);
} else {
  initLang();
}

document.addEventListener('change', function (e) {
  const sel = e.target.closest && e.target.closest('.lang-select');
  if (sel) toggleLang(sel.value);
});
