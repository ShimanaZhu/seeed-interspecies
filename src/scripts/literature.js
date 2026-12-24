const root = document.getElementById('library');
const query = root.querySelector('#paper-query');
const choices = [...root.querySelectorAll('[data-filter]')];
const subjects = [...root.querySelectorAll('[data-paper-species]')];
const clear = root.querySelector('[data-clear]');
const normalize = value => value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[‐‑–]/g, '-');
const groups = [...root.querySelectorAll('[data-group]')].map(section => ({
  section, rows: [...section.querySelectorAll('[data-paper]')].map(row => ({
    row, keywords: normalize(row.dataset.paper), speciesIds: row.dataset.species.split(' '),
  })),
}));
const params = new URLSearchParams(location.search);
let topic = choices.find(c => c.dataset.filter === params.get('topic'))?.dataset.filter || '';
let species = subjects.find(c => c.dataset.paperSpecies === params.get('species'))?.dataset.paperSpecies || '';
query.value = (params.get('q') || '').slice(0, query.maxLength);

function render() {
  const words = normalize(query.value).split(/\s+/).filter(Boolean);
  for (const choice of choices) choice.setAttribute('aria-pressed', String(choice.dataset.filter === topic));
  for (const subject of subjects) subject.setAttribute('aria-pressed', String(subject.dataset.paperSpecies === species));
  clear.hidden = !topic && !species && !query.value;
  let count = 0;
  for (const {section, rows} of groups) {
    let matches = 0;
    for (const {row, keywords, speciesIds} of rows) {
      row.hidden = (!!species && !speciesIds.includes(species)) || !words.every(word => keywords.includes(word));
      if (!row.hidden) matches++;
    }
    section.hidden = !matches || !!topic && topic !== section.dataset.group;
    if (!section.hidden) count += matches;
  }
  const zh = document.documentElement.lang.startsWith('zh');
  root.querySelector('#paper-count').textContent = zh ? count + ' 篇' : count + (count === 1 ? ' paper' : ' papers');
  root.querySelector('#paper-empty').hidden = count !== 0;
}

function change() {
  render();
  const url = new URL(location.href);
  for (const [key, value] of [['topic', topic], ['species', species], ['q', query.value.trim()]]) {
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  }
  history.replaceState(history.state, '', url);
}

query.addEventListener('input', change);
for (const choice of choices) choice.addEventListener('click', () => {
  topic = choice.dataset.filter;
  change();
});
for (const subject of subjects) subject.addEventListener('click', () => {
  species = subject.dataset.paperSpecies;
  change();
});
clear.addEventListener('click', () => {
  query.value = topic = species = '';
  change();
  query.focus();
});
document.addEventListener('lang-change', render);
render();
root.querySelector('#paper-filter').hidden = false;
