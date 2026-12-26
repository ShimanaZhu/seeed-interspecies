import { explain, media, tr, page } from './client.js';
import { destinationFromQuery, destinationQuery } from '../../lib/project-destination.js';

// Only static bilingual copy uses translation attributes. Author content stays in text nodes.
export function el(tag, classes = '', value) {
  const node = document.createElement(tag);
  node.className = classes;
  if (Array.isArray(value)) {
    [node.dataset.zh, node.dataset.en] = value;
    node.textContent = tr(...value);
  } else if (value != null) node.textContent = value;
  return node;
}
export function row(...children) {
  const box = el('div', 'member-row');
  box.append(...children);
  return box;
}
export function link(label, href, classes = 'link-go') {
  return Object.assign(el('a', classes, label), { href });
}
export function button(label, click, classes = 'btn btn--secondary') {
  const btn = el('button', classes, label);
  btn.type = 'button';
  btn.addEventListener('click', click);
  return btn;
}
export function image(path, alt = '') {
  return Object.assign(el('img'), { src: media(path), alt });
}
export function control(label, name, value, maxLength, rows, type = 'text') {
  const wrap = el('label', 'member-field');
  const input = el(rows ? 'textarea' : 'input', 'field');
  if (rows) input.rows = rows;
  else input.type = type;
  Object.assign(input, { name, value: value || '', maxLength });
  wrap.append(el('span', '', label), input);
  return { wrap, input };
}
export function message() {
  const node = el('p', 'member-notice');
  node.setAttribute('role', 'status');
  return node;
}
export function report(node, err) {
  node.classList.add('is-error');
  node.replaceChildren(explain(err));
  if (err.status === 401) {
    const login = link(['重新登录','Sign in'], page('login'));
    login.target = '_blank';
    login.rel = 'noopener';
    node.append(' ', login);
  }
  node.scrollIntoView({ block: 'nearest' });
}
export function notice(node, copy = '') {
  node.classList.remove('is-error');
  node.replaceChildren(el('span','',copy));
  if (!copy) node.replaceChildren();
}
export const states = {
  published: ['已发布','Published'], pending: ['内容审批中','In review'],
  returned: ['待修改','Changes requested'], draft: ['草稿','Drafts'],
};
export function badge(status) {
  return el('span', 'member-badge ' + status, states[status]);
}
export const primary = 'btn btn--primary';
export const secondary = 'btn btn--secondary';
export const submitLink = () => link(['投稿','Submit project'],
  page('submit',destinationQuery(destinationFromQuery(new URLSearchParams(location.search)))), primary + ' go');
export const projectPage = id => page('project','?id=' + encodeURIComponent(id));
export const profilePage = handle => page('member','?u=' + encodeURIComponent(handle));
export const editPage = id => page('submit','?id=' + encodeURIComponent(id));
export function avatar(user) {
  const node = el('span', 'member-avatar', Array.from(user.name)[0].toUpperCase());
  if (user.avatarUrl) node.replaceChildren(image(user.avatarUrl));
  return node;
}
export function back(root, label = ['跨物种社区','Community'], href = page('blog')) {
  const a = link(label, href, 'link-go member-back');
  root.append(a);
}
