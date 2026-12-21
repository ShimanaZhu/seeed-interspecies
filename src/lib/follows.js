import { THEMES } from '../data/themes.js';

export const FOLLOWS_KEY = 'odl-community-follows-v1';
export const FOLLOW_CHANGE = 'odl:follows-change';

export function followKey(theme, scene) {
  return scene ? theme + '/' + scene : theme;
}

function isValidKey(key) {
  if (typeof key !== 'string') return false;
  const [id, scene, extra] = key.split('/');
  const theme = THEMES.find(t => t.id === id);
  return !!theme && extra === undefined && (scene === undefined ||
    theme.scenes.includes(scene) || /^scene-[1-9]\d{0,15}$/.test(scene));
}

// Store only IDs. Names, authors, coordinates and draft content never enter
// this preference. A failed write must not make a button look selected.
export function readFollows(storage) {
  try {
    const saved = JSON.parse((storage ?? window.localStorage).getItem(FOLLOWS_KEY));
    return new Set(Array.isArray(saved) ? saved.filter(isValidKey) : []);
  } catch {
    return new Set();
  }
}

export function toggleFollow(key, storage) {
  if (!isValidKey(key)) throw new Error('Unknown theme or scene');
  const current = readFollows(storage);
  if (current.has(key)) current.delete(key);
  else current.add(key);
  (storage ?? window.localStorage).setItem(FOLLOWS_KEY, JSON.stringify([...current]));
  return current;
}

// A followed theme includes its scenes. An individual scene also includes
// associated blogs, without following its siblings or writing extra keys.
export function matchesFollow(keys, item) {
  const scene = item.type === 'scene' ? item.id : item.scene || item.topic;
  return keys.has(item.theme) || (!!scene && keys.has(followKey(item.theme, scene)));
}
