import { calendarCells, calendarRange, matchesMode, matchesPeriod, moveCalendarDate, shiftPeriod } from '../lib/calendar.js';

const root = document.querySelector('#calendar');
const get = selector => root.querySelector(selector);
const list = get('#schedule');
const rows = Array.from(list.children);
const checks = [...root.querySelectorAll('input[type=checkbox]')];
const mode = get('#event-mode');
const views = [...root.querySelectorAll('[data-view]')];
const steps = [...root.querySelectorAll('[data-step]')];
const grid = get('#date-grid');
const planner = get('.planner');
const localDate = () => new Intl.DateTimeFormat('sv-SE').format(new Date());
const en = () => document.documentElement.lang.startsWith('en');
const t = (zh, english) => en() ? english : zh;
const fmt = options => new Intl.DateTimeFormat(t('zh-CN', 'en-US'), { ...options, timeZone:'UTC' });
const asDate = iso => new Date(iso + 'T00:00:00Z');
const label = row => en() ? row.dataset.labelEn : row.dataset.labelZh;
const inPeriod = (row, range) => matchesPeriod(row.dataset, range);
const sessionByHash = () => rows.find(row => '#' + row.id === location.hash);
const closest = (items, now) => items.find(row => row.dataset.end >= now) || items.at(-1);
const startOfSession = (row, now) => inPeriod(row, [now,now]) ? now : row.dataset.start;
const weekdays = get('#day-names');
const element = (tag, text) => {
  const el = document.createElement(tag);
  el.textContent = text;
  return el;
};

let view, date, selected;
function restore() {
  const params = new URLSearchParams(location.search);
  const requested = moveCalendarDate(params.get('date'));
  const now = localDate();
  const event = sessionByHash();
  const nearest = rows.find(row => !row.dataset.recap && row.dataset.end >= now);
  view = views.find(b => b.dataset.view === params.get('view'))?.dataset.view || 'month';
  date = now;
  selected = false;
  if (event) {
    date = startOfSession(event, now);
    selected = true;
    resetFilters();
  } else if (requested) {
    selected = requested.length === 10;
    date = selected ? requested : requested + '-01';
  } else if (nearest && (params.get('type') === 'upcoming' || !rows.some(row => row.dataset.end >= now && inPeriod(row,calendarRange(now, 'month'))))) {
    date = startOfSession(nearest, now);
  }
  render();
}

function resetFilters() {
  checks.forEach(input => { input.checked = true; });
  mode.value = '';
}

function update() {
  const url = new URL(location.href);
  url.hash = 'calendar';
  url.searchParams.set('date', selected || view !== 'month' ? date : date.slice(0, 7));
  if (view === 'month') url.searchParams.delete('view');
  else url.searchParams.set('view', view);
  history.replaceState(history.state, '', url);
  render();
}

function showSession(row) {
  date = startOfSession(row, localDate());
  selected = true;
  update();
  reveal(row);
}

function reveal(row) {
  row.tabIndex = -1;
  row.focus({ preventScroll:true });
  row.scrollIntoView({block:'nearest'});
}

function renderGrid(filtered, today) {
  const fragment = document.createDocumentFragment();
  const fullDate = fmt({dateStyle:'full'});
  for (const day of calendarCells(date,view)) {
    if (!day) {
      fragment.append(element('span', ''));
      continue;
    }
    const matches = filtered.filter(row => inPeriod(row, [day, day]));
    const cell = document.createElement('button');
    cell.type = 'button';
    cell.dataset.day = day;
    cell.tabIndex = day === date ? 0 : -1;
    cell.classList.toggle('other', view === 'month' && !day.startsWith(date.slice(0,7)));
    cell.setAttribute('aria-pressed', String(day === date && (selected || view === 'day')));
    if (day === today) cell.setAttribute('aria-current','date');
    const titles = matches.map(label).join(' · ');
    cell.setAttribute('aria-label', fullDate.format(asDate(day)) + (titles ? ' · ' + titles : ''));
    cell.title = titles;
    cell.append(element('span', String(Number(day.slice(-2)))));
    for (const event of matches) {
      const band = element('span', label(event));
      band.dataset.series = event.dataset.series;
      band.className = 'band';
      cell.append(band);
    }
    fragment.append(cell);
  }
  grid.replaceChildren(fragment);
}

function render() {
  const today = localDate();
  const range = calendarRange(date, view);
  const allowed = checks.filter(box => box.checked).map(box => box.value);
  const filtered = rows.filter(row => allowed.includes(row.dataset.series) && matchesMode(row.dataset,mode.value));
  const hasFilter = allowed.length !== checks.length || mode.value !== '';
  mode.classList.toggle('is-set', !!mode.value);
  get('[data-reset]').hidden = !hasFilter;
  const monthYear = fmt({year:'numeric',month:'long'});
  const short = fmt({month:'short',day:'numeric'});
  const dayYear = fmt({year:'numeric',month:'short',day:'numeric'});
  const period = view === 'month' ? monthYear.format(asDate(date)) : dayYear.formatRange(...range.map(asDate));
  get('#month-name').textContent = period;
  planner.dataset.view = view;
  views.forEach(button => button.setAttribute('aria-pressed',String(button.dataset.view === view)));
  steps.forEach(button => {
    const step = Number(button.dataset.step);
    if (!step) return;
    button.disabled = !shiftPeriod(date,view,step);
    const zh = {month:'个月',week:'周',day:'天'}[view];
    button.setAttribute('aria-label',t((step < 0 ? '上一' : '下一') + zh,(step < 0 ? 'Previous ' : 'Next ') + view));
  });
  weekdays.replaceChildren(...t(['一','二','三','四','五','六','日'],['Mon','Tue','Wed','Thu','Fri','Sat','Sun'])
    .map(name => element('span',t('周','') + name)));
  renderGrid(filtered, today);

  const next = get('[data-next-events]');
  next.replaceChildren();
  for (const row of filtered.filter(row => row.dataset.end >= today && !row.dataset.recap).slice(0,3)) {
    const button = element('button','');
    button.type = 'button';
    button.className = 'link-go';
    button.dataset.series = row.dataset.series;
    button.append(element('span',short.formatRange(asDate(row.dataset.start),asDate(row.dataset.end))),element('b',label(row)));
    button.addEventListener('click', () => showSession(row));
    next.append(button);
  }
  if (!next.childElementCount) next.append(element('p', t('暂无近期安排','No upcoming sessions')));

  const focusDate = selected || view === 'day';
  const showing = filtered.filter(row => inPeriod(row, focusDate ? [date,date] : range));
  for (const row of rows) {
    row.hidden = !showing.includes(row);
    if (row.dataset.recap) continue;
    const ended = row.dataset.end < today;
    row.querySelector('[data-registration]').hidden = ended;
    row.querySelector('[data-ended]').hidden = !ended;
  }
  const scope = focusDate ? short.format(asDate(date)) : t(view === 'month' ? '本月活动' : '本周活动', view === 'month' ? 'Month schedule' : 'Week schedule');
  get('[data-list-title]').textContent = scope + ' · ' + t(showing.length + ' 场', showing.length + (showing.length === 1 ? ' event' : ' events'));
  const clear = get('[data-period]');
  clear.hidden = !selected || view === 'day';
  clear.textContent = view === 'month' ? t('查看整月','Show full month') : t('查看整周','Show full week');
  get('[data-empty]').hidden = showing.length > 0;
  const suggestion = closest(filtered, date);
  get('[data-message]').textContent = hasFilter ? t('当前日期范围内没有符合筛选条件的活动。','No events match these filters for the selected dates.') :
    t('这段时间没有安排活动。','No events scheduled for these dates.');
  const jump = get('[data-jump]');
  jump.hidden = !suggestion && !hasFilter;
  jump.textContent = suggestion ? short.format(asDate(suggestion.dataset.start)) + ' · ' + label(suggestion) : t('重置筛选','Reset filters');
  jump.onclick = () => {
    if (suggestion) showSession(suggestion);
    else { resetFilters(); render(); }
  };
}

function selectDay(day, keyboard) {
  const same = selected && day === date;
  date = day;
  selected = keyboard || !same;
  update();
  grid.querySelector('[tabindex="0"]').focus({preventScroll:true});
  if (!keyboard) get('.agenda').scrollIntoView({block:'nearest'});
}

grid.addEventListener('click', event => {
  const button = event.target.closest('[data-day]');
  if (button) selectDay(button.dataset.day, false);
});
grid.addEventListener('keydown', event => {
  const offset = { ArrowRight:1, ArrowLeft:-1, ArrowDown:7, ArrowUp:-7 }[event.key];
  if (!offset) return;
  event.preventDefault();
  const target = moveCalendarDate(date, offset);
  if (target) selectDay(target, true);
});
views.forEach(button => button.addEventListener('click', () => {
  view = button.dataset.view;
  selected = false;
  update();
}));
steps.forEach(button => button.addEventListener('click', () => {
  const step = Number(button.dataset.step);
  const value = step ? shiftPeriod(date,view,step) : localDate();
  if (!value) return;
  date = value;
  selected = !step;
  update();
}));
get('[data-period]').addEventListener('click', () => { selected = false; update(); });
for (const field of [...checks,mode]) field.addEventListener('change', render);
get('[data-reset]').addEventListener('click', () => { resetFilters(); render(); });
get('[data-agenda]').append(list);
list.addEventListener('click', event => {
  const link = event.target.closest('[data-registration] a');
  if (link && link.closest('[data-end]').dataset.end < localDate()) {
    event.preventDefault();
    render();
  }
});
planner.hidden = false;
get('.views').hidden = false;
function openLinkedEvent() {
  const event = sessionByHash();
  if (!event) return;
  restore();
  event.scrollIntoView({block:'center'});
}
restore();
if (sessionByHash()) requestAnimationFrame(openLinkedEvent);
window.addEventListener('hashchange',openLinkedEvent);
window.addEventListener('pageshow', () => render());
document.addEventListener('lang-change', render);
document.addEventListener('visibilitychange', () => { if (!document.hidden) render(); });
