import { TOPICS } from '../../data/community.js';
import { GENERAL, destinationLabels, destinations, validDestination } from '../../lib/project-destination.js';
import { page } from './client.js';
import { button, el, link, message, notice, row } from './ui.js';

function option(value, label) {
  const node = el('option','',label);
  node.value = value;
  return node;
}

export function destinationLine(item, { published = false, label = true } = {}) {
  const line = el('div','project-destination');
  if (label) line.append(el('strong','',published ? ['发布位置','Published in'] : ['投稿去向','Destination']));
  const { theme, scene } = item;
  if (published && validDestination(theme,scene)) {
    const url = theme === GENERAL ? page('blog') : page('topics',theme + '/' + (scene ? scene + '/#entries' : '#published-projects'));
    line.append(link(destinationLabels(item),url,'link-go'));
  } else line.append(el('span','',destinationLabels(item)));
  return line;
}

// Both the editor and the review queue use exactly the same scene membership.
function sceneOptions(select, themeId, selected, allLabel) {
  const ids = destinations.find(t => t.id === themeId)?.scenes || [];
  select.replaceChildren(option('',allLabel));
  for (const id of ids) {
    const topic = TOPICS.find(t => t.id === id);
    select.append(option(id,[topic.zh,topic.en]));
  }
  select.value = ids.includes(selected) ? selected : '';
  select.disabled = !ids.length;
  select.classList.toggle('is-set',!!select.value);
}

export function chooseDestination(initial, changed) {
  let theme = validDestination(initial.theme,initial.scene) ? initial.theme : '';
  const box = el('section','member-card destination-picker');
  const heading = el('h2','t-h3',['投稿去向','Where to publish']);
  heading.id = 'destination-heading';
  box.setAttribute('aria-labelledby',heading.id);
  const required = el('span','destination-required',['必选','Required']);
  const choices = el('div','chip-group');
  choices.setAttribute('role','group');
  choices.setAttribute('aria-labelledby',heading.id);
  const sceneField = el('label','member-field');
  const scene = el('select','select');
  scene.name = 'scene';
  sceneField.append(el('span','',['关联场景（选填）','Related scene (optional)']),scene);
  const note = message();
  note.id = 'destination-error';
  choices.setAttribute('aria-describedby',note.id);
  const summary = el('div','destination-summary');
  summary.setAttribute('aria-live','polite');
  const read = () => ({theme,scene:scene.value});
  function updateSummary() {
    summary.replaceChildren();
    if (theme) summary.append(destinationLine(read(),{label:false}));
    summary.append(el('p','member-hint',theme === GENERAL ? [
      '社区审核员确认发布后，项目会出现在「社区作品」和你的公开主页，不归入具体主题或场景。',
      'After community review, your project appears in Community projects and on your public profile, without a theme or scene.',
    ] : [
      '社区审核员确认发布后，项目会出现在「社区作品」和你的公开主页，也会收录到所选主题和场景。',
      'After community review, your project appears in Community projects, on your public profile and in any selected theme and scene.',
    ]));
  }
  function selectTheme(selectedScene) {
    for (const chip of choices.children) chip.setAttribute('aria-pressed',String(chip.dataset.theme === theme));
    sceneOptions(scene,theme,selectedScene,['不关联具体场景','No specific scene']);
    sceneField.hidden = scene.disabled;
    updateSummary();
  }
  for (const entry of destinations) {
    const chip = button([entry.zh,entry.en],() => {
      if (theme === entry.id) return;
      theme = entry.id;
      notice(note);
      selectTheme('');
      changed();
    },'chip');
    chip.dataset.theme = entry.id;
    choices.append(chip);
  }
  scene.onchange = () => {
    scene.classList.toggle('is-set',!!scene.value);
    updateSummary();
    changed();
  };
  const other = row(el('span','member-hint',['想分享其他内容？','Sharing something else?']));
  for (const [href,label] of [
    [page('write'),['写 Demo 博客或新建场景','Write a demo blog or add a scene']],
    [page('forum','?compose=1'),['去讨论区发帖','Start a discussion']],
  ]) {
    const action = link(label,href,'link-go go');
    action.target = '_blank';
    action.rel = 'noopener';
    other.append(action);
  }
  box.append(row(heading,required),choices,note,sceneField,summary,other);
  selectTheme(initial.scene);
  function confirm() {
    if (theme) return true;
    notice(note,['请选一个主题，或选择「仅投社区作品」。','Choose a theme or select Community gallery only.']);
    note.classList.add('is-error');
    choices.firstElementChild.focus({preventScroll:true});
    box.scrollIntoView({block:'center'});
    return false;
  }
  return {box,read,confirm};
}

export function reviewFilters(onChange) {
  const theme = el('select','select');
  const scene = el('select','select');
  theme.name = 'theme';
  scene.name = 'scene';
  const fields = el('div','review-filters');
  for (const [input,label] of [[theme,['投稿去向','Destination']],[scene,['关联场景','Scene']]]) {
    const field = el('label','member-field');
    field.append(el('span','',label),input);
    fields.append(field);
  }
  theme.append(option('',['全部去向','All destinations']),...destinations.map(t=>option(t.id,[t.zh,t.en])));
  function resetScenes() {
    sceneOptions(scene,theme.value,'',['全部场景','All scenes']);
    scene.parentElement.hidden = scene.disabled;
  }
  resetScenes();
  theme.onchange = () => {
    theme.classList.toggle('is-set',!!theme.value);
    resetScenes();
    onChange();
  };
  scene.onchange = () => {
    scene.classList.toggle('is-set',!!scene.value);
    onChange();
  };
  return {fields,read:()=>({theme:theme.value,scene:scene.value})};
}
