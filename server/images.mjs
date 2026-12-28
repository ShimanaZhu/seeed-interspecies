import { createRequire } from 'node:module';
import { randomUUID } from 'node:crypto';
import { join } from 'node:path';
import { readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { check, inspectFile, MAX_FILE } from './media.mjs';
import { ensureSpace } from './policy.mjs';

// Use the image codec that is already installed with the locked Astro toolchain.
const sharp = createRequire(import.meta.resolve('astro'))('sharp');
const formats = { 'image/jpeg': 'jpeg', 'image/png': 'png', 'image/webp': 'webp' };
const accountQuota = 250 * 1024 * 1024;
export const imageUrl = id => id ? '/api/images/' + id : null;
const file = (store, id) => join(store.images, id + '.webp');

export async function upload(store, user, purpose, mime, data, limits) {
  check(['avatar', 'project'].includes(purpose), 400, 'invalid-purpose');
  check(Object.hasOwn(formats, mime) && inspectFile('image', data).mime === mime, 415, 'unsupported-image');
  const max = purpose === 'avatar' ? 512 : 2400;
  let output;
  try {
    const decoder = sharp(data, { limitInputPixels: 32000000, failOn: 'warning' });
    const info = await decoder.metadata();
    if (info.format !== formats[mime] || info.pages > 1) throw Error('Only still images');
    // Normalize orientation and discard EXIF, including camera GPS coordinates.
    output = await decoder.rotate().resize(max, max, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 85 }).toBuffer({ resolveWithObject: true });
  } catch {
    check(false, 415, 'invalid-image');
  }
  const { width, height, size } = output.info;
  const used = store.db.prepare('SELECT coalesce(sum(bytes),0) total,count(*) n FROM images WHERE owner_id=?').get(user.id);
  check(size <= MAX_FILE && used.total + size <= accountQuota && used.n < 500, 413, 'image-quota');
  // Recheck after decoding, immediately before the synchronous write.
  check(store.db.prepare('SELECT 1 FROM users WHERE id=? AND disabled=0').get(user.id),403,'account-disabled');
  ensureSpace(store,limits,size);
  const id = randomUUID();
  try {
    writeFileSync(file(store, id), output.data, { flag: 'wx', mode: 0o600 });
    store.db.prepare('INSERT INTO images(id,owner_id,purpose,bytes,width,height,created_at) VALUES(?,?,?,?,?,?,?)')
      .run(id, user.id, purpose, size, width, height, Date.now());
  } catch (error) {
    if (error.code !== 'EEXIST') {
      try { unlinkSync(file(store,id)); } catch (e) { if (e.code !== 'ENOENT') throw e; }
    }
    check(!['ENOSPC','EDQUOT'].includes(error.code),507,'storage-full');
    throw error;
  }
  return { id, url: imageUrl(id), purpose, width, height, bytes: size };
}

export function imagePath(store, user, id) {
  const row = store.db.prepare(`
    SELECT i.id FROM images i WHERE i.id=? AND (
      i.owner_id=? OR EXISTS (SELECT 1 FROM users WHERE id=i.owner_id AND avatar_id=i.id AND disabled=0)
      OR EXISTS (SELECT 1 FROM project_images pi JOIN projects p ON pi.project_id=p.id
        WHERE pi.image_id=i.id AND (p.status='published' OR (?='admin' AND p.status='pending')))
    )`).get(id, user?.id || null, user?.role || null);
  check(row, 404, 'not-found');
  return file(store, row.id);
}

export function readImage(store, user, id) {
  return readFileSync(imagePath(store, user, id));
}

export function listImages(db, user) {
  return db.prepare('SELECT id,purpose,bytes,width,height FROM images WHERE owner_id=? ORDER BY created_at DESC')
    .all(user.id).map(item => ({ ...item, url: imageUrl(item.id) }));
}

export function deleteImage(store, user, id) {
  const { db } = store;
  check(db.prepare('SELECT id FROM images WHERE id=? AND owner_id=?').get(id, user.id), 404, 'not-found');
  check(!db.prepare('SELECT 1 FROM project_images WHERE image_id=? UNION ALL SELECT 1 FROM users WHERE avatar_id=?')
    .get(id, id), 409, 'image-in-use');
  db.prepare('DELETE FROM images WHERE id=? AND owner_id=?').run(id, user.id);
  unlinkSync(file(store, id));
}
