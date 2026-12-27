import { session, page, media } from './client.js';

session.then(({ user }) => {
  if (!user) return;
  for (const link of document.querySelectorAll('[data-account]')) {
    link.href = page('account');
    link.title = user.name;
    link.classList.add('is-member');
    const avatar = document.createElement(user.avatarUrl ? 'img' : 'span');
    if (user.avatarUrl) {
      avatar.src = media(user.avatarUrl);
      avatar.alt = user.name;
    } else avatar.textContent = Array.from(user.name)[0].toUpperCase();
    link.replaceChildren(avatar);
    link.dataset.ariaLabelEn = 'My profile';
    link.dataset.ariaLabelZh = '我的主页';
    link.setAttribute('aria-label', document.documentElement.lang.startsWith('zh') ? '我的主页' : 'My profile');
  }
});
// A restored private screen may belong to a previous browser session.
window.addEventListener('pageshow', event => {
  if (event.persisted) location.reload();
});
