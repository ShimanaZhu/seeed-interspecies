import { session, page, media } from './client.js';
import { el, link, button, row, message, report, notice, back } from './ui.js';
import { account, profile, detail, reviews } from './views.js';
import { editor } from './editor.js';
import { destinationFromQuery, destinationQuery } from '../../lib/project-destination.js';

const root = document.querySelector('#member-area');
const view = root.dataset.workspace;
const query = new URLSearchParams(location.search);
const id = query.get('id') || '';
const dest = query.get('next');
// Old links and stored OAuth attempts may carry next=submit. New projects
// are always started explicitly from the signed-in profile.
const targets = ['review', 'account', 'project'];
const loginErrors = new Map([
  ['github-not-allowed', ['当前 GitHub 账号不在内测名单中，请使用受邀账号登录。', 'This GitHub account is not on the pilot list. Please sign in with an invited account.']],
  ['account-disabled', ['账号已停用，请联系管理员。', 'This account has been disabled. Contact the administrator.']],
  ['try-later', ['登录尝试次数过多，请稍后再试。','Too many sign-in attempts. Please try again later.']],
  ['github-credentials', ['GitHub 未接受本站的应用凭据。请联系站点管理员核对 Client ID 和 Client Secret。', 'GitHub rejected the site’s credentials. Ask the site administrator to check the Client ID and Client Secret.']],
  ['github-redirect', ['本站的 GitHub 回调地址配置有误，请联系站点管理员。', 'The GitHub callback URL is misconfigured. Please contact the site administrator.']],
  ['invalid-oauth-state', ['登录请求已过期或浏览器未保留 Cookie。请允许 Cookie，在同一浏览器中重新登录。', 'The sign-in request expired or its cookie was lost. Allow cookies and sign in again in the same browser.']],
  ['github-cancelled', ['你已取消 GitHub 授权。想继续投稿时，可以重新登录。', 'You cancelled GitHub authorization. Sign in again when you’re ready to submit.']],
  ['github-code', ['本次 GitHub 授权码无效或已过期，请重新登录。', 'The GitHub authorization code is invalid or expired. Please sign in again.']],
  ['github-email', ['请先在 GitHub 验证主邮箱，再回来登录。', 'Verify your primary email address on GitHub, then sign in again.']],
  ['github-rate-limit', ['GitHub 暂时限制了请求次数，请稍后再登录。', 'GitHub’s request limit has been reached. Please try again later.']],
  ['github-unavailable', ['暂时无法连接 GitHub，请稍后再登录。', 'We could not reach GitHub. Please try again later.']],
]);

function destination(next) {
  const target = targets.includes(next.name) ? next.name : 'account';
  if (target === 'account') return page(target,destinationQuery(next));
  return page(target, next.id && target === 'project' ? '?id=' + encodeURIComponent(next.id) : '');
}
function goToLogin() {
  const next = new URLSearchParams({ next: view === 'submit' ? 'account' : view });
  const lang = query.get('lang');
  if (lang === 'zh' || lang === 'en') next.set('lang',lang);
  if (id && view === 'project') next.set('id', id);
  if (view === 'submit' && !id) {
    const {theme,scene} = destinationFromQuery(query);
    if (theme) next.set('theme',theme);
    if (scene) next.set('scene',scene);
  }
  location.replace(page('login', '?' + next));
}

function login(info) {
  const callback = query.get('oauth');
  let next = { name:targets.includes(dest) ? dest : 'account', id, ...destinationFromQuery(query) };
  if (callback) {
    try {
      const saved = JSON.parse(sessionStorage.getItem('odl-next'));
      if (saved && targets.includes(saved.name)) next = saved;
      if (info.user) sessionStorage.removeItem('odl-next');
    } catch {}
  }
  if (info.user) {
    location.replace(destination(next));
    return;
  }
  const panel = root.querySelector('#login-panel');
  panel.hidden = false;
  const status = panel.querySelector('#login-status');
  const options = panel.querySelector('#login-options');
  const github = panel.querySelector('#github-login');
  const mark = document.querySelector('[data-odl-cta="nav_github"] svg');
  if (mark) github.prepend(mark.cloneNode(true));
  if (!info.github) {
    notice(status,['GitHub 登录尚未启用，仍可浏览社区作品。','GitHub sign-in is not enabled yet. You can still explore the community.']);
    options.append(button(['重试','Retry'], () => location.reload(), 'link-go'));
  } else {
    github.disabled = false;
    github.onclick = () => {
      try { sessionStorage.setItem('odl-next', JSON.stringify(next)); } catch {}
      location.assign(media('/api/auth/github'));
    };
    if (callback === 'failed') {
      notice(status, loginErrors.get(query.get('reason')) ??
        ['GitHub 授权未完成，请重试。','GitHub authorization was not completed. Please try again.']);
    }
    if (callback === 'ok') notice(status,['浏览器未保留登录状态，请允许 Cookie 后重试。','Please allow cookies and sign in again.']);
  }
  options.append(link(['浏览社区作品','Explore community projects'], page('blog'),'link-go go'));
}

async function start() {
  const info = await session;
  root.querySelector('#member-loading').remove();
  if (info.offline) {
    root.hidden = true;
    const fallback = document.getElementById('member-fallback');
    fallback.hidden = false;
    fallback.querySelector('div').append(button(['重新连接','Retry'],() => location.reload(),'link-go'));
    return;
  }
  if (view === 'login') return login(info);
  if (view === 'member') return profile(root,query.get('u'));
  if (view === 'project') return detail(root,id,info.user);
  if (!info.user) return goToLogin();
  if (view === 'account') return account(root,info.user);
  if (view === 'submit') return editor(root,id,info.user,info.githubReview);
  if (view === 'review') return reviews(root,info.user);
}
start().catch(err => {
  root.replaceChildren();
  back(root);
  const status = message();
  root.append(status, row(button(['重新加载','Reload'], () => location.reload()), link(['我的项目','My projects'],page('account'))));
  report(status,err);
});
