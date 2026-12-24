import { THEMES } from '../data/themes.js';
import { sceneProposal } from '../data/exploration.js';
import { loadPublished } from '../lib/community-api.js';
import { prepareContribution } from '../lib/forum.js';
import { contentFields, limits, validScene, validateContribution } from '../lib/contributions.js';
import { translate as tr, nameOf, heading, scenesFor, resourceURL, renderArticle, errorMessage } from './blog.js';
import { track } from './analytics.js';

const $ = selector => document.querySelector(selector);
const editor = $('#editor');
const form = $('#writing');
const theme = $('#theme');
const scene = $('#scene');
const review = $('#review');
const consent = $('#consent');
const share = $('#open-discussions');
const fields = [...form.querySelectorAll('[data-field]')];
const params = new URLSearchParams(location.search);
const urlTheme = THEMES.find(t => t.id === params.get('theme'));
const sceneId = params.get('scene') || '';
const publicScene = id => /^scene-[1-9]\d*$/.test(id);
const key = type => 'odl:contribution:v1:' + type;
const drafts = {};
let mode = params.get('type') === 'scene' ? 'scene' : 'blog';
let published = [];
let loading = false;
let loadError;
let preview;
let requestedScene = '';

function readFields() {
  const data = { type: mode, theme: theme.value, scene: mode === 'blog' ? requestedScene : '' };
  for (const field of fields) data[field.dataset.field] = field.value;
  return data;
}

function readDraft() {
  const raw = localStorage.getItem(key(mode));
  if (raw === null) return null;
  const entry = JSON.parse(raw);
  const valid = entry?.type === mode && typeof entry.scene === 'string'
    && (!entry.scene || (mode === 'blog' && (validScene(entry.theme, entry.scene) || publicScene(entry.scene))))
    && (entry.theme === '' || THEMES.some(t => t.id === entry.theme))
    && Object.entries(limits).every(([name, max]) => typeof entry[name] === 'string' && entry[name].length <= max);
  if (!valid) throw new Error('bad-draft');
  return entry;
}

function draftState(restore = false) {
  const status = $('#draft-notice');
  const button = $('[data-restore]');
  button.hidden = true;
  status.textContent = '';
  $('#draft-status').textContent = '';
  try {
    const draft = readDraft();
    if (!draft) return;
    button.hidden = false;
    if (restore) {
      populate(draft);
      status.textContent = tr('已恢复本地草稿，请核对内容。', 'Draft restored. Check your entries.');
    }
  } catch (err) {
    status.textContent = err instanceof SyntaxError || err.message === 'bad-draft'
      ? tr('本地草稿损坏，无法恢复。你可以重新填写并保存。', 'The saved draft is damaged. You can write and save a new one.')
      : tr('此浏览器无法读取草稿。请在离开前自行备份。', 'Draft storage is unavailable. Keep a separate copy before leaving.');
  }
}

function updateScenes() {
  $('[data-scene-field]').hidden = mode !== 'blog';
  scene.replaceChildren(new Option(tr('不关联场景', 'No related scene'), ''));
  for (const item of scenesFor(theme.value, published)) scene.add(new Option(nameOf(item), item.id));
  const missing = requestedScene && !validScene(theme.value, requestedScene, published);
  if (missing) {
    const label = loading ? tr('正在查找场景…', 'Looking up scene…') : tr('关联场景不可用，请重新选择', 'Scene unavailable. Choose again.');
    scene.add(new Option(label, requestedScene));
  }
  scene.value = requestedScene;
  scene.disabled = !theme.value || mode !== 'blog';
  scene.setCustomValidity(missing ? tr('请重新选择场景，或选择不关联。', 'Choose a scene or select no related scene.') : '');
  $('[data-scene-notice]').hidden = !loadError;
  if (loadError) $('[data-scene-error]').textContent = tr('暂时只能选择内置场景。', 'Only built-in scenes are available right now.');
}

async function fetchScenes() {
  if (loading) return;
  loading = true;
  loadError = null;
  updateScenes();
  try {
    published = await loadPublished();
    if (!theme.value && requestedScene) {
      theme.value = published.find(item => item.id === requestedScene)?.theme || '';
    }
  } catch (error) {
    loadError = error;
  } finally {
    loading = false;
    updateScenes();
  }
}

function updateCount(field) {
  $(`[data-count="${field.dataset.field}"]`).textContent = field.value.length;
}

function updateLabels() {
  for (const button of form.querySelectorAll('[data-mode]')) {
    button.setAttribute('aria-pressed', String(mode === button.dataset.mode));
  }
  $('[data-intro]').textContent = mode === 'blog'
    ? tr('记录一次试用。介绍你想观察的对象、设备设置和实际结果。', 'Document a test. Describe what you observed, your setup and the results.')
    : tr('提出一个新的观察场景。说明研究问题和方法，以及希望社区一起解决的难题。', 'Propose a new observation scene. Describe your question, method and where you need help.');
  for (const name of ['method', 'results']) $(`[data-label="${name}"]`).textContent = heading(mode, name);
  updateScenes();
}

function populate(data) {
  theme.value = data.theme;
  requestedScene = mode === 'blog' ? data.scene : '';
  for (const field of fields) {
    field.value = data[field.dataset.field] ?? '';
    field.setCustomValidity('');
    updateCount(field);
  }
  updateLabels();
}

function switchMode(type) {
  const defaultTheme = urlTheme || THEMES.find(t => t.scenes.includes(sceneId));
  const fallback = defaultTheme?.id || theme.value;
  const belongs = validScene(fallback, sceneId) || publicScene(sceneId);
  mode = type;
  const title = type === 'scene'
    ? sceneProposal(params.get('animal'), params.get('area'), document.documentElement.lang === 'en').title
    : '';
  populate(drafts[type] || { theme: fallback, scene: belongs ? sceneId : '', title });
  draftState();
}

form.querySelectorAll('[data-mode]').forEach(button => {
  button.addEventListener('click', () => {
    if (button.dataset.mode === mode) return;
    drafts[mode] = readFields();
    switchMode(button.dataset.mode);
    const url = new URL(location.href);
    url.searchParams.set('type', mode);
    history.replaceState(history.state, '', url);
  });
});
theme.addEventListener('change', () => { requestedScene = ''; updateScenes(); });
scene.addEventListener('change', () => { requestedScene = scene.value; updateScenes(); });
$('[data-reload]').addEventListener('click', fetchScenes);
$('[data-restore]').addEventListener('click', () => draftState(true));
$('[data-save]').addEventListener('click', () => {
  try {
    localStorage.setItem(key(mode), JSON.stringify(readFields()));
    $('[data-restore]').hidden = false;
    $('#draft-notice').textContent = '';
    $('#draft-status').textContent = tr('草稿已保存在此浏览器中。', 'Draft saved in this browser.');
  } catch {
    $('#draft-status').textContent = tr('保存失败，请在离开前自行备份。', 'Could not save. Keep a separate copy before leaving.');
  }
});
form.addEventListener('input', event => {
  $('#draft-status').textContent = '';
  if (event.target.dataset.field) {
    event.target.setCustomValidity('');
    updateCount(event.target);
  }
});

function showReview(visible) {
  editor.hidden = visible;
  review.hidden = !visible;
  consent.checked = false;
  $('#copy-status').textContent = '';
  $('#share-status').textContent = '';
  $('#copy-fields').open = false;
  const focus = visible ? review.querySelector('h2') : $('#write-title');
  focus.focus({ preventScroll: true });
  (visible ? review : editor).scrollIntoView({ block: 'start' });
}

form.addEventListener('submit', event => {
  event.preventDefault();
  for (const field of fields) {
    const value = field.value.trim();
    if (field.required && !value) field.setCustomValidity(tr('请填写此项。', 'Please fill in this field.'));
    if (field.type === 'url' && value && !resourceURL(value)) {
      field.setCustomValidity(tr('请填写不含账号或密码的公开 HTTPS 链接。', 'Use a public HTTPS link without sign-in details.'));
    }
    if (!field.reportValidity()) return;
  }
  preview = contentFields(readFields());
  updatePreview();
  showReview(true);
  track('blog_preview');
});

review.querySelectorAll('[data-edit]').forEach(b => b.addEventListener('click', () => showReview(false)));

function formatted() {
  return prepareContribution(preview, tr('zh', 'en'));
}

function updatePreview() {
  renderArticle(review, preview, published);
  const { title, body, url } = formatted();
  $('#long-post').hidden = new URL(url).searchParams.has('body');
  $('#copy-title').value = title;
  $('#copy-body').value = body;
}

$('#export-md').addEventListener('click', () => {
  const { title, body } = formatted();
  const file = new Blob(['# ', title, '\n\n', body, '\n'], { type: 'text/markdown;charset=utf-8' });
  const link = document.createElement('a');
  link.download = 'open-datalogger-' + preview.type + '.md';
  link.href = URL.createObjectURL(file);
  link.click();
  track('blog_export');
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
});

for (const button of review.querySelectorAll('[data-copy]')) {
  button.addEventListener('click', async () => {
    const target = $('#copy-' + button.dataset.copy);
    try {
      await navigator.clipboard.writeText(target.value);
      $('#copy-status').textContent = button.dataset.copy === 'title' ? tr('标题已复制。', 'Title copied.') : tr('正文已复制。', 'Body copied.');
    } catch {
      $('#copy-fields').open = true;
      target.focus();
      target.select();
      $('#copy-status').textContent = tr('请手动复制下方选中的文字。', 'Copy the selected text below manually.');
    }
  });
}

// A user click is the only handoff. Do not put unpublished text in the DOM as
// an outbound link, where analytics or speculative navigation could pick it up.
share.addEventListener('click', () => {
  if (!preview || review.hidden || !consent.reportValidity()) return;
  const status = $('#share-status');
  if (!validateContribution({ ...preview, consent: consent.checked }, published)) {
    status.textContent = errorMessage(new Error('invalid'));
    return;
  }
  const { url } = formatted();
  window.open(url, '_blank', 'noopener,noreferrer');
  track('blog_share');
  status.textContent = $('#long-post').hidden
    ? tr('请在 GitHub 页面核对并确认发布。若未打开，请允许此站点打开新窗口。', 'Check and confirm on GitHub. If the page did not open, allow pop-ups for this site.')
    : tr('请将复制的正文粘贴到 GitHub 再确认发布。若未打开，请允许此站点打开新窗口。', 'Paste the copied body into GitHub before confirming. If the page did not open, allow pop-ups for this site.');
});

document.addEventListener('lang-change', () => {
  updateLabels();
  if (preview) updatePreview();
  $('#copy-status').textContent = '';
  $('#share-status').textContent = '';
});
switchMode(mode);
editor.hidden = false;
fetchScenes();
