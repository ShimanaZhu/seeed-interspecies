import { THEMES } from '../data/themes.js';
import { TOPICS } from '../data/community.js';
import { FORUM_URL } from '../lib/forum.js';

export const base = import.meta.env.BASE_URL.replace(/\/+$/, '');
export const translate = (zh, en) => document.documentElement.lang.startsWith('en') ? en : zh;
export const nameOf = item => item.title ?? translate(item.zh, item.en);
export const heading = (type, field) => {
  if (field === 'method') return type === 'blog' ? translate('试用过程', 'Test procedure') : translate('场景方案', 'Proposed approach');
  return type === 'blog' ? translate('试用结果', 'Results') : translate('需要的贡献', 'How others can help');
};

export function scenesFor(themeId, published) {
  const theme = THEMES.find(t => t.id === themeId);
  if (!theme) return [];
  return [
    ...TOPICS.filter(t => theme.scenes.includes(t.id)),
    ...published.filter(t => t.type === 'scene' && t.theme === themeId),
  ];
}

export function resourceURL(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : '';
  } catch {
    return '';
  }
}

export function errorMessage(error) {
  switch (error.message) {
    case 'invalid': return translate('请检查必填内容、篇幅、关联场景和资料链接。', 'Check required fields, length limits, scene and resource link.');
    case 'offline': return translate('社区内容暂未接通，请稍后再试。', 'Community content is offline. Please try again later.');
    case 'rate-limit': return translate('请求过于频繁，请稍后再试。', 'Too many requests. Please try again later.');
    default: return translate('社区服务暂时不可用，请稍后再试。', 'The community service is unavailable. Please try again later.');
  }
}

export function showDate(node, value) {
  if (!Number.isFinite(Date.parse(value))) {
    node.removeAttribute('datetime');
    node.textContent = translate('日期待确认', 'Date to be confirmed');
    return;
  }
  node.dateTime = value;
  node.textContent = new Date(value).toLocaleDateString(translate('zh-CN', 'en-US'), { dateStyle: 'medium' });
}

// Keep contributor text out of translated attributes and HTML parsing.
export function renderArticle(root, entry, published) {
  const theme = THEMES.find(t => t.id === entry.theme);
  const scene = scenesFor(entry.theme, published).find(s => s.id === entry.scene);
  const themeLink = root.querySelector('[data-theme-name]');
  themeLink.textContent = nameOf(theme);
  if (themeLink instanceof HTMLAnchorElement) themeLink.href = base + '/network/topics/' + theme.id + '/';
  root.querySelector('[data-scene-name]').textContent = scene ? nameOf(scene) : '';
  for (const node of root.querySelectorAll('[data-text]')) node.textContent = entry[node.dataset.text];
  for (const node of root.querySelectorAll('[data-label]')) node.textContent = heading(entry.type, node.dataset.label);
  const date = root.querySelector('[data-date]');
  if (date) {
    showDate(date, entry.publishedAt);
    const source = root.querySelector('[data-source]');
    const number = /^blog-([1-9]\d*)$/.exec(entry.id)?.[1];
    source.hidden = !number;
    if (number) source.href = FORUM_URL + '/' + number;
    const discuss = root.querySelector('[data-discuss]');
    discuss.hidden = !scene;
    if (scene) discuss.href = base + '/network/forum/?topic=' + encodeURIComponent(scene.id);
  }
  const link = root.querySelector('[data-link]');
  const url = resourceURL(entry.link);
  root.querySelector('[data-resources]').hidden = !url;
  link.textContent = url ? entry.link : '';
  if (url && link instanceof HTMLAnchorElement) link.href = url;
}
