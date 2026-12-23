/**
 * Interspecies i18n — language switcher driven by the list in ./langs.js
 * Swaps [data-<code>] text (including <title>) and [data-<attr>-<code>] attributes (aria-label, alt, title,
 * placeholder, content), falling back to FALLBACK_LANG.
 * Persists preference in localStorage across all multi-page routes.
 */
import { LANGS, DEFAULT_LANG, FALLBACK_LANG } from './langs.js';
import { detectLang, STORAGE_KEY } from './detect.js';

const CODES = LANGS.map(l => l.code);
// Attributes that follow the language: write data-<attr>-en and data-<attr>-zh next to them.
const SWAPPED_ATTRS = ['aria-label', 'alt', 'title', 'placeholder', 'content'];
let currentLang = DEFAULT_LANG;

// The <head> script in BaseLayout already decided (window.__odlLang); decide again only if it did not run.
function detectInitialLang() {
  if (window.__odlLang && CODES.includes(window.__odlLang.lang)) return window.__odlLang;
  let saved = null;
  try { saved = localStorage.getItem(STORAGE_KEY); } catch (e) {}
  return detectLang({ search: location.search, saved, languages: navigator.languages || [navigator.language], codes: CODES, fallback: DEFAULT_LANG });
}

function save(lang) {
  try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) {}
}

function applyLang(lang) {
  currentLang = CODES.includes(lang) ? lang : DEFAULT_LANG;
  document.documentElement.lang = LANGS.find(l => l.code === currentLang).htmlLang;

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

  document.documentElement.classList.remove('i18n-pending');
  document.dispatchEvent(new CustomEvent('lang-change', { detail: { lang: currentLang } }));
}

// Only an explicit choice (?lang= or the switcher) is stored; a browser-language guess is not.
function initLang() {
  const { lang, explicit } = detectInitialLang();
  if (explicit) save(lang);
  applyLang(lang);
}

function toggleLang(lang) {
  if (lang && CODES.includes(lang)) save(lang);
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
