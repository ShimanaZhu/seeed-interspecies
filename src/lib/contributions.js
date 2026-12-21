import { THEMES } from '../data/themes.js';

export const limits = { title: 100, author: 60, summary: 400, equipment: 240, method: 6000, results: 6000, link: 500 };

export function validScene(theme, scene, published = []) {
  const group = THEMES.find(item => item.id === theme);
  return !!group && (scene === '' || group.scenes.includes(scene) ||
    (/^scene-[1-9][0-9]*$/.test(scene) && published.some(item =>
      item?.type === 'scene' && item.id === scene && item.theme === theme)));
}

export function validateContribution(entry, published = []) {
  if (!entry || entry.consent !== true || !['blog', 'scene'].includes(entry.type)) return false;
  if (typeof entry.scene !== 'string' || (entry.type === 'scene' && entry.scene !== '')) return false;
  if (!validScene(entry.theme, entry.scene, published)) return false;
  for (const [name, max] of Object.entries(limits)) {
    const text = entry[name];
    if (typeof text !== 'string' || text.length > max || (name !== 'link' && !text.trim())) return false;
  }
  if (entry.link) {
    try {
      const url = new URL(entry.link);
      if (url.protocol !== 'https:' || url.username || url.password) return false;
    } catch { return false; }
  }
  return true;
}

// Keep private review metadata and arbitrary extra form fields out of public responses.
export function contentFields(entry) {
  const fields = { type: entry.type, theme: entry.theme, scene: entry.scene };
  for (const name of Object.keys(limits)) fields[name] = entry[name].trim();
  return fields;
}
