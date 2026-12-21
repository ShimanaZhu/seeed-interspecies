export const SOURCE_LINK_KEYS = ['site', 'source', 'project'];

// Built at render time so the old URL can redirect before the community UI loads.
export function mapBookmarks(base, sources) {
  return {
    path: base.replace(/\/+$/, '') + '/network/data/',
    hashes: ['#top', '#directory', ...sources.map(s => '#' + s.id)],
    keys: [...SOURCE_LINK_KEYS, 'region', 'species', 'kind'],
  };
}

// Unlisted, empty or ambiguous link-only filters must not hide the entire catalogue.
export function invalidSourceKeys(params, entries) {
  return SOURCE_LINK_KEYS.filter(key => {
    if (!params.has(key)) return false;
    const values = params.getAll(key);
    return values.length !== 1 || !values[0] || !entries.some(entry => entry[key] === values[0]);
  });
}

const bookmarkKey = 'odl:saved-projects:v1';

export function projectBookmarks(getStorage = () => localStorage) {
  let saved = new Set();
  const pending = new Map();

  function read() {
    try {
      const ids = JSON.parse(getStorage().getItem(bookmarkKey) || '[]');
      saved = new Set(Array.isArray(ids) ? ids : []);
      // A quota error can leave reads working. Preserve unsaved edits even
      // when another tab updates the stored list or the page is restored.
      for (const [id, marked] of pending) {
        if (marked) saved.add(id);
        else saved.delete(id);
      }
    } catch {
      // Keep the current page's selection when storage itself is unavailable.
    }
  }

  function toggle(id) {
    read();
    if (saved.has(id)) saved.delete(id);
    else saved.add(id);
    pending.set(id, saved.has(id));
    try {
      getStorage().setItem(bookmarkKey, JSON.stringify([...saved]));
      pending.clear();
      return true;
    } catch {
      return false;
    }
  }

  return { read, toggle, has: id => saved.has(id) };
}
