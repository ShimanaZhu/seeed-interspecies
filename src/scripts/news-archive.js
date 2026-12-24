import { track } from './analytics.js';

const archive = document.getElementById('feed');
const get = selector => archive.querySelector(selector);
const items = [...archive.querySelectorAll('[data-archive-item]')];
const english = () => document.documentElement.lang === 'en';
const params = new URLSearchParams(location.search);
const state = { topic: 'all', type: 'all' };

function render() {
  for (const button of archive.querySelectorAll('[data-kind]')) {
    const group = button.closest('[data-group]').dataset.group;
    button.setAttribute('aria-pressed', String(state[group] === button.dataset.kind));
  }
  const byTopic = card => state.topic === 'all' || card.dataset.topics.split(' ').includes(state.topic);
  for (const card of items) {
    card.hidden = !byTopic(card) || (state.type !== 'all' && !card.dataset.format.split(' ').includes(state.type));
  }
  const n = items.filter(item => !item.hidden).length;
  get('[data-count]').textContent = english() ? n + (n === 1 ? ' resource' : ' resources') : '共 ' + n + ' 条资料';
  get('#news-empty').hidden = n > 0;
  get('[data-clear-archive]').hidden = state.topic === 'all' && state.type === 'all';
  const today = new Intl.DateTimeFormat('sv-SE').format(new Date());
  const past = [...archive.querySelectorAll('[data-past-end]')];
  past.forEach(item => { item.hidden = !byTopic(item) || item.dataset.pastEnd >= today; });
  get('[data-past]').hidden = state.type !== 'all' || !past.some(item => !item.hidden);
  const clips = [...archive.querySelectorAll('[data-clip]')];
  clips.forEach(clip => { clip.hidden = !byTopic(clip); });
  get('[data-clips]').hidden = state.type !== 'all' || !clips.some(item => !item.hidden);
}

function apply(topic, type) {
  state.topic = topic;
  state.type = type;
  const url = new URL(location.href);
  for (const [key, value] of Object.entries(state)) {
    if (value === 'all') url.searchParams.delete(key);
    else url.searchParams.set(key, value);
  }
  url.hash = 'feed';
  history.replaceState(history.state, '', url);
  render();
}

for (const button of archive.querySelectorAll('[data-kind]')) {
  const group = button.closest('[data-group]').dataset.group;
  if (button.dataset.kind === params.get(group)) state[group] = button.dataset.kind;
  button.addEventListener('click', () => {
    state[group] = button.dataset.kind;
    apply(state.topic, state.type);
  });
}
get('[data-clear-archive]').addEventListener('click', () => apply('all','all'));
get('[data-clear-format]').addEventListener('click', () => apply(state.topic,'all'));

// Keep direct links to the Maker Faire keynote and original news stories usable.
function revealAnchor() {
  const card = items.find(item => '#' + item.id === location.hash);
  if (card?.hidden) {
    state.topic = state.type = 'all';
    render();
    card.scrollIntoView({block:'start'});
  }
}
render();
revealAnchor();
window.addEventListener('hashchange', revealAnchor);
document.addEventListener('visibilitychange', () => { if (!document.hidden) render(); });
document.addEventListener('lang-change', render);

const player = get('#news-player');
const body = get('[data-player-body]');
for (const button of document.querySelectorAll('[data-play], [data-show-recording]')) {
  button.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const card = button.dataset.showRecording ? document.getElementById(button.dataset.showRecording) : button.closest('article');
    if (!card?.querySelector('template') || !player.showModal) return;
    event.preventDefault();
    get('#player-title').textContent = card.querySelector('h3').textContent;
    const media = card.querySelector('template').content.cloneNode(true);
    const frame = media.querySelector('iframe');
    if (frame) {
      const url = new URL(frame.src);
      url.searchParams.set('autoplay','1');
      frame.src = url.href;
    }
    body.replaceChildren(media);
    for (const field of body.querySelectorAll('[data-en]')) {
      field.textContent = english() ? field.dataset.en : field.dataset.zh;
    }
    player.showModal();
    track('recording_open', { content_id: card.id });
    // A browser may block playback. Keep the native controls and direct link available.
    body.querySelector('video')?.play().catch(() => {});
  });
}
get('[data-close]').addEventListener('click', () => player.close());
player.addEventListener('click', event => {
  const rect = player.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) player.close();
});
player.addEventListener('close', () => body.replaceChildren());
