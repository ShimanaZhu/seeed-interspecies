import { loadThreads } from '../lib/forum.js';
import { track } from './analytics.js';

const root = document.getElementById('forum');
const { topic, network } = root.dataset;
const panels = [...root.querySelectorAll('[data-panel]')];
const links = [...root.querySelectorAll('[data-panel-link]')];
const lang = (zh, en) => document.documentElement.lang === 'en' ? en : zh;
const checks = [...root.querySelectorAll('[data-check]')];
const key = 'odl:checklist:v1:' + topic;

function showSection() {
  const active = panels.find(p => p.id === location.hash.slice(1)) || panels[0];
  panels.forEach(panel => { panel.hidden = panel !== active; });
  links.forEach(link => {
    if (link.dataset.panelLink === active.id) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
}

for (const link of root.querySelectorAll('a[href^="#"]')) {
  if (!panels.some(panel => link.hash === '#' + panel.id)) continue;
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    showSection();
    if (!link.dataset.panelLink) links[0].parentElement.scrollIntoView({ block: 'start' });
  });
}
window.addEventListener('hashchange', showSection);
showSection();

function updateProgress() {
  const count = checks.filter(item => item.checked).length;
  document.getElementById('done-count').textContent = count + ' / ' + checks.length;
  document.getElementById('completed').value = count;
}
function restore() {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(saved)) checks.forEach((item, index) => { item.checked = saved[index] === true; });
  } catch { /* Self-checking also works without persistence. */ }
  updateProgress();
}
for (const input of checks) {
  input.addEventListener('change', () => {
    updateProgress();
    if (checks.every(item => item.checked)) track('checklist_complete', { content_id: topic });
    try { localStorage.setItem(key, JSON.stringify(checks.map(item => item.checked))); }
    catch {
      const note = document.getElementById('local-progress');
      note.dataset.zh = '浏览器无法存储，进度仅本页有效。';
      note.dataset.en = 'Storage unavailable. Progress lasts for this page only.';
      note.textContent = lang(note.dataset.zh,note.dataset.en);
    }
  });
}
window.addEventListener('pageshow',restore);
restore();

let posts;
function renderPosts() {
  for (const [target,works] of [['scene-threads',false],['scene-entries',true]]) {
    const container = document.getElementById(target);
    container.replaceChildren();
    const matching = posts?.filter(post => post.topic === topic && (!works || post.article?.type === 'blog'));
    const note = document.createElement('p');
    note.className = 'text-sm text-muted';
    note.textContent = !posts ? lang('暂时读不到社区记录，请直接查看 Discussions。','Community records are unavailable. Visit Discussions directly.') :
      !matching.length ? lang('最近同步的至多 100 条公开讨论中，还没有对应内容。','No matches among the last 100 synced public discussions.') :
      lang('以下为最近同步的至多 100 条公开讨论中的匹配结果。','Matches from up to 100 recently synced public discussions.');
    container.append(note);
    for (const post of matching || []) {
      const item = document.createElement('a');
      item.className = 'block hover-title border-t border-line mt-4 pt-4 font-semibold';
      item.href = network + (works ? 'blog/?id=' + post.article.id : 'forum/?thread=' + post.number);
      item.textContent = post.title;
      const meta = document.createElement('p');
      meta.className = 'text-sm text-muted';
      meta.textContent = '@' + post.author + ' · ' + lang(post.replies+' 条回复','Replies · '+post.replies);
      container.append(item,meta);
    }
  }
}
loadThreads().then(data => { posts=data; renderPosts(); }).catch(renderPosts);
document.addEventListener('lang-change',renderPosts);
