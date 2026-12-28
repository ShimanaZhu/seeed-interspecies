import { check, cleanLink } from './media.mjs';
import { imageUrl } from './images.mjs';
import { profileHandle } from '../src/lib/profile-handle.js';

export function field(value, max, required = false) {
  check(typeof value === 'string' && value.length <= max && !value.includes('\0'), 400, 'invalid-text');
  const text = value.trim();
  check(!required || text.length > 0, 400, 'missing-text');
  return text;
}

export function link(value, github = false) {
  const url = field(value, 500);
  if (!url) return '';
  const safe = cleanLink(url);
  check(safe && (!github || new URL(safe).origin === 'https://github.com'), 400, 'invalid-url');
  return safe;
}

export function profile(user, privateView = false) {
  check(user && !user.disabled, 404, 'not-found');
  const { handle, name, organization, bio, website, github } = user;
  return { handle, name, organization, bio, website, github, avatarUrl: imageUrl(user.avatar_id),
    ...(privateView ? { id: user.id, role: user.role, avatarId: user.avatar_id } : {}) };
}

export function updateProfile(db, user, input) {
  const allowed = ['handle','name','organization','bio','website','avatarId'];
  check(Object.keys(input).every(k => allowed.includes(k)), 400, 'invalid-profile-field');
  const data = { ...profile(user, true), ...input };
  const handle = profileHandle(data.handle);
  check(handle, 400, 'invalid-handle');
  check(!db.prepare('SELECT 1 FROM users WHERE handle=? AND id<>?').get(handle, user.id), 409, 'handle-taken');
  if (data.avatarId !== null) {
    check(typeof data.avatarId === 'string' && db.prepare(
      "SELECT 1 FROM images WHERE owner_id=? AND purpose='avatar' AND id=?"
    ).get(user.id, data.avatarId), 400, 'invalid-avatar');
  }
  const row = db.prepare(`UPDATE users SET handle=?,name=?,organization=?,bio=?,website=?,avatar_id=?
    WHERE id=? RETURNING *`).get(handle, field(data.name,60,true), field(data.organization,120),
      field(data.bio,500), link(data.website), data.avatarId, user.id);
  return profile(row, true);
}
