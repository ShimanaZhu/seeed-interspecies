import { THEMES } from '../data/themes.js';
import { TOPICS } from '../data/community.js';

// "general" is an explicit choice, distinct from an unfinished draft.
export const GENERAL = 'general';
export const destinations = [
  ...THEMES,
  { id: GENERAL, zh: '仅投社区作品', en: 'Community gallery only', scenes: [] },
];

export function validDestination(theme, scene) {
  const target = destinations.find(t => t.id === theme);
  return !!target && (scene === '' || target.scenes.includes(scene));
}

export function destinationFromQuery(query) {
  const theme = query.get('theme') || '';
  const scene = query.get('scene') || '';
  return validDestination(theme, scene) ? {theme,scene} : {theme:'',scene:''};
}

export function destinationQuery({theme,scene = ''}) {
  if (!validDestination(theme, scene)) return '';
  return '?' + new URLSearchParams(scene ? {theme,scene} : {theme});
}

export function destinationLabels({theme,scene}) {
  const topic = THEMES.find(t => t.id === theme);
  const entry = topic?.scenes.includes(scene) && TOPICS.find(t => t.id === scene);
  if (!theme) return ['尚未选择投稿去向','Destination not selected'];
  return ['zh','en'].map(lang => [
    lang === 'zh' ? '社区作品' : 'Community projects',
    topic?.[lang], entry && entry[lang],
  ].filter(Boolean).join('  /  '));
}
