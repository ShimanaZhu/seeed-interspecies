// Native details keep every note readable without JavaScript.
const toolbar = document.getElementById('browse');
const search = toolbar.querySelector('input');
const filters = [...toolbar.querySelectorAll('[data-filter]')];
const clear = document.getElementById('clear-notes');
const groups = [...document.querySelectorAll('[data-group]')];
const notes = groups.flatMap(group => [...group.querySelectorAll('details')].map(row => ({
  row, group, topic: group.dataset.group,
  // Index both translations once, even when the reader switches languages.
  text: [row.textContent, ...[...row.querySelectorAll('[data-en]')].flatMap(el => [el.dataset.zh, el.dataset.en])]
    .join(' ').toLowerCase(),
})));

const params = new URLSearchParams(location.search);
let filter = filters.find(b => b.dataset.filter === params.get('topic'))?.dataset.filter || '';
toolbar.hidden = false;

function render() {
  const query = search.value.trim().toLowerCase();
  const active = new Set();
  let count = 0;
  for (const { row, group, topic, text } of notes) {
    const matches = !filter || filter === topic;
    row.hidden = !matches || !text.includes(query);
    if (!row.hidden) {
      active.add(group);
      count++;
    }
  }
  for (const group of groups) group.hidden = !active.has(group);
  for (const btn of filters) btn.setAttribute('aria-pressed', String(btn.dataset.filter === filter));
  document.getElementById('found').textContent = document.documentElement.lang === 'en'
    ? count + (count === 1 ? ' result' : ' results')
    : count + ' 条手记';
  clear.hidden = !filter && !query;
}

function update(next) {
  filter = next;
  render();
  const url = new URL(location.href);
  if (filter) url.searchParams.set('topic', filter);
  else url.searchParams.delete('topic');
  url.hash = 'browse';
  history.replaceState(history.state, '', url);
}

function revealLinkedNote() {
  const note = notes.find(n => n.row.id === location.hash.slice(1));
  if (!note) return;
  if (note.row.hidden) {
    filter = '';
    search.value = '';
    render();
  }
  note.row.open = true;
  note.row.scrollIntoView({ block: 'start' });
}

for (const btn of filters) btn.addEventListener('click', () => update(btn.dataset.filter));
search.addEventListener('input', () => update(filter));
clear.addEventListener('click', () => {
  search.value = '';
  update('');
  search.focus();
});
window.addEventListener('hashchange', revealLinkedNote);
document.addEventListener('lang-change', render);
render();
revealLinkedNote();
