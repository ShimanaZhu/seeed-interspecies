/**
 * Interspecies i18n — EN/ZH language switcher
 * Swaps [data-en]/[data-zh] text & [data-placeholder-en]/[data-placeholder-zh] placeholders.
 * Persists preference in localStorage across all multi-page routes.
 */
const STORAGE_KEY = 'interspecies-lang';
let currentLang = 'zh';

function detectInitialLang() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'en' || saved === 'zh') return saved;
  } catch (e) {}
  return 'zh';
}

function applyLang(lang) {
  currentLang = lang === 'en' ? 'en' : 'zh';
  document.documentElement.lang = currentLang === 'zh' ? 'zh-CN' : 'en';
  try {
    localStorage.setItem(STORAGE_KEY, currentLang);
  } catch (e) {}

  document.querySelectorAll('[data-en]').forEach(el => {
    const text = el.getAttribute('data-' + currentLang);
    if (text !== null) {
      if (text.includes('<') || text.includes('&')) {
        el.innerHTML = text;
      } else {
        el.textContent = text;
      }
    }
  });

  document.querySelectorAll('[data-placeholder-en]').forEach(el => {
    const ph = el.getAttribute('data-placeholder-' + currentLang);
    if (ph !== null) el.setAttribute('placeholder', ph);
  });

  document.querySelectorAll('.lang-toggle-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.lang === currentLang);
  });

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

document.addEventListener('click', function (e) {
  const btn = e.target.closest('.lang-toggle-btn');
  if (btn) {
    e.preventDefault();
    toggleLang(btn.dataset.lang);
  }
});
