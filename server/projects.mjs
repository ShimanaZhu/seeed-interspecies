import { randomUUID } from 'node:crypto';
import { transaction } from './database.mjs';
import { MAX_ASSETS, MAX_STORED, check, cleanLink } from './media.mjs';
import { field, link } from './profiles.mjs';
import { imageUrl } from './images.mjs';
import { GENERAL, validDestination } from '../src/lib/project-destination.js';

const defaults = { title: '', summary: '', coverId: null, blocks: [], species: [], hardware: '', location: '', github: '', theme: '', scene: '' };

function validate(db, owner, data, submitting = false) {
  const { coverId, blocks, species, theme = '', scene = '' } = data;
  check((theme === '' && scene === '') || validDestination(theme,scene),400,'invalid-destination');
  const ids = new Set();
  if (coverId !== null) ids.add(coverId);
  check(Array.isArray(blocks) && blocks.length <= 120, 400, 'invalid-blocks');
  check(Array.isArray(species) && species.length <= 20, 400, 'invalid-species');
  const content = {
    title: field(data.title, 100), summary: field(data.summary, 400), coverId, theme, scene,
    blocks: blocks.map(block => {
      if (block?.type === 'text') return { type: 'text', text: field(block.text, 10000, true) };
      if (block?.type === 'video') {
        const url = cleanLink(field(block.url, 2048, true));
        check(url, 400, 'invalid-video');
        return { type:'video', url, caption:field(block.caption ?? '', 240) };
      }
      check(block?.type === 'image', 400, 'invalid-block');
      ids.add(block.imageId);
      return { type: 'image', imageId: block.imageId, caption: field(block.caption ?? '', 240) };
    }),
    species: [...new Set(species.map(value => field(value, 60, true)))],
    hardware: field(data.hardware, 240), location: field(data.location, 120), github: link(data.github, true),
  };
  if (submitting) {
    check(content.title && content.summary && coverId && content.blocks.some(b => b.type === 'text'),
      422, 'incomplete-project');
    check(theme,422,'missing-destination');
  }
  check(ids.size <= MAX_ASSETS && Buffer.byteLength(JSON.stringify(content)) <= 128 * 1024, 413, 'project-too-large');
  const find = db.prepare("SELECT bytes FROM images WHERE id=? AND owner_id=? AND purpose='project'");
  let size = 0;
  for (const id of ids) {
    const image = typeof id === 'string' && find.get(id, owner);
    check(image, 400, 'invalid-project-image');
    size += image.bytes;
  }
  check(size <= MAX_STORED, 413, 'project-images-too-large');
  return { content, ids };
}

const select = (extra = '') => `SELECT p.*,u.handle,u.name,u.avatar_id,u.disabled${extra}
  FROM projects p JOIN users u ON p.owner_id=u.id`;

function summary(row, privateView) {
  const { title, summary, coverId, species, theme, scene } = JSON.parse(row.content);
  // Existing publications predate the selector and stay in the general gallery.
  const fallback = ['pending','published'].includes(row.status) ? GENERAL : '';
  // Keep published work visible. Only reviewers need attribution for disabled accounts.
  const author = row.disabled && !privateView ? null : {
    handle: row.handle, name: row.name, avatarUrl: row.disabled ? null : imageUrl(row.avatar_id),
    ...(row.disabled ? { disabled: true } : {}),
  };
  return { id: row.id, title, summary, species, theme:theme ?? fallback, scene:scene ?? '',
    coverUrl: imageUrl(coverId), publishedAt: row.published_at, author,
    ...(privateView ? { version: row.version, status: row.status, updatedAt: row.updated_at } : {}),
    ...(privateView && row.feedback ? { feedback: row.feedback } : {}) };
}

export function pagination(query) {
  const limit = Number(query.get('limit') ?? 20), offset = Number(query.get('offset') ?? 0);
  check(Number.isInteger(limit) && limit >= 1 && limit <= 50 &&
    Number.isSafeInteger(offset) && offset >= 0, 400, 'invalid-page');
  return { limit, offset };
}

// Requests choose a public feed, the signed-in author's list, or the review queue.
// A query parameter never turns a public request into a private one.
export function listProjects(db, query, { owner, scope = 'public' } = {}) {
  const { limit, offset } = pagination(query);
  const status = query.get('status') || '';
  let where, params;
  if (scope === 'public') {
    where = owner ? "p.owner_id=? AND p.status='published'" : "p.status='published'";
    params = owner ? [owner] : [];
  } else if (scope === 'mine') {
    check(owner,401,'login-required');
    check(!status || ['draft','pending','returned','published'].includes(status),400,'invalid-status');
    where = status ? 'p.owner_id=? AND p.status=?' : 'p.owner_id=?';
    params = status ? [owner,status] : [owner];
  } else {
    check(scope === 'admin' && (!status || ['pending','published'].includes(status)),403,'forbidden');
    where = 'p.status=?';
    params = [status || 'pending'];
  }
  const fields = scope === 'mine' ? select(`,
    (SELECT note FROM reviews WHERE project_id=p.id ORDER BY id DESC LIMIT 1) AS feedback`) : select();
  const search = scope === 'public' ? field(query.get('q') ?? '', 120) : '';
  const theme = query.get('theme') || '', scene = query.get('scene') || '';
  check((!theme && !scene) || validDestination(theme,scene),400,'invalid-destination');
  const destination = (theme ? ` AND coalesce(json_extract(p.content,'$.theme'),
    CASE WHEN p.status IN ('pending','published') THEN ? ELSE '' END)=?` : '') +
    (scene ? " AND json_extract(p.content,'$.scene')=?" : '');
  const term = search ? ` AND instr(lower(json_extract(p.content,'$.title') || ' ' ||
    json_extract(p.content,'$.summary') || ' ' || json_extract(p.content,'$.species') || ' ' ||
    CASE WHEN u.disabled=0 THEN u.name || ' ' || u.handle ELSE '' END), lower(?)) > 0` : '';
  const condition = ' WHERE ' + where + destination + term;
  if (theme) params.push(GENERAL,theme);
  if (scene) params.push(scene);
  if (search) params.push(search);
  // The existing DESC indexes use ascending rowid to break same-millisecond ties.
  // A separate indexed count keeps pagination out of a windowed sort.
  const rows = db.prepare(fields + condition + ' ORDER BY p.updated_at DESC,p.rowid ASC LIMIT ? OFFSET ?')
    .all(...params,limit + 1,offset);
  const count = scope === 'mine'
    ? db.prepare('SELECT count(*) AS total FROM projects p' + condition).get(...params)
    : {};
  return { projects: rows.slice(0,limit).map(row => summary(row,scope !== 'public')),
    ...count,
    nextOffset: rows.length > limit ? offset + limit : null };
}

function getRow(db, id) {
  const row = db.prepare(select() + ' WHERE p.id=?').get(id);
  check(row, 404, 'not-found');
  return row;
}

export function project(db, id, viewer = null) {
  const row = getRow(db, id);
  const author = viewer?.id === row.owner_id;
  const reviewer = viewer?.role === 'admin' && ['published','pending'].includes(row.status);
  check(author || reviewer || row.status === 'published', 404, 'not-found');
  const privateView = author || reviewer;
  const content = JSON.parse(row.content);
  const result = { ...content, ...summary(row, privateView),
    blocks: content.blocks.map(b => b.type === 'image' ? { ...b, url: imageUrl(b.imageId) } : b) };
  if (privateView) {
    result.reviews = db.prepare('SELECT action,note,version,created_at AS createdAt FROM reviews WHERE project_id=? ORDER BY id')
      .all(id);
    if (viewer.role === 'admin') {
      result.reviewUrl = db.prepare('SELECT review_url FROM submission_receipts WHERE project_id=?').get(id)?.review_url;
    }
  }
  return result;
}

function checkVersion(row, version) {
  check(row.version === version, 409, 'stale-version');
}

export function deleteDraft(db, user, id, version) {
  return transaction(db, () => {
    const row = getRow(db, id);
    check(row.owner_id === user.id,404,'not-found');
    checkVersion(row,version);
    check(row.status === 'draft',409,'project-locked');
    db.prepare('DELETE FROM projects WHERE id=?').run(id);
    return { deleted:true };
  });
}

export function saveDraft(db, user, input, id, maxProjects) {
  return transaction(db, () => {
    const { version, ...patch } = input;
    check(Object.keys(patch).every(key => Object.hasOwn(defaults, key)), 400, 'invalid-project-field');
    let base = defaults;
    if (id) {
      const row = getRow(db, id);
      check(row.owner_id === user.id, 404, 'not-found');
      checkVersion(row, version);
      check(['draft','returned'].includes(row.status), 409, 'project-locked');
      base = JSON.parse(row.content);
    } else {
      check(db.prepare('SELECT count(*) AS n FROM projects WHERE owner_id=?').get(user.id).n < maxProjects,
        409,'project-quota');
    }
    const { content, ids } = validate(db, user.id, { ...base, ...patch });
    const now = Date.now();
    if (id) {
      db.prepare("UPDATE projects SET content=?,version=version+1,updated_at=? WHERE id=?")
        .run(JSON.stringify(content), now, id);
      db.prepare('DELETE FROM project_images WHERE project_id=?').run(id);
    } else {
      id = randomUUID();
      db.prepare("INSERT INTO projects(id,owner_id,content,status,created_at,updated_at) VALUES(?,?,?,'draft',?,?)")
        .run(id, user.id, JSON.stringify(content), now, now);
    }
    const attach = db.prepare('INSERT INTO project_images(project_id,image_id) VALUES(?,?)');
    for (const image of ids) attach.run(id, image);
    return project(db, id, user);
  });
}

export async function submit(db, user, id, input, deliver) {
  function validateSubmission() {
    const row = getRow(db, id);
    check(row.owner_id === user.id, 404, 'not-found');
    checkVersion(row, input.version);
    check(['draft','returned'].includes(row.status), 409, 'project-locked');
    validate(db, user.id, JSON.parse(row.content), true);
  }
  // A remote failure must leave the draft editable. Never hold a SQLite write
  // transaction open while waiting for GitHub.
  validateSubmission();
  const receipt = deliver && await deliver(project(db,id,user));
  return transaction(db, () => {
    validateSubmission();
    db.prepare('DELETE FROM submission_receipts WHERE project_id=?').run(id);
    if (receipt) db.prepare('INSERT INTO submission_receipts(project_id, review_url) VALUES (?,?)').run(id, receipt);
    db.prepare("UPDATE projects SET status='pending',updated_at=?,version=version+1 WHERE id=?").run(Date.now(), id);
    return project(db, id, user);
  });
}

export function review(db, user, id, input) {
  check(user.role === 'admin', 403, 'forbidden');
  const { action, version } = input;
  check(['approve','return','unpublish'].includes(action), 400, 'invalid-action');
  const note = field(input.note ?? '', 1000, action !== 'approve');
  return transaction(db, () => {
    const row = getRow(db, id);
    check(row.owner_id !== user.id, 403, 'self-review');
    checkVersion(row, version);
    check(row.status === (action === 'unpublish' ? 'published' : 'pending'), 409, 'wrong-status');
    const now = Date.now(), status = action === 'approve' ? 'published' : 'returned';
    db.prepare('UPDATE projects SET status=?,version=version+1,updated_at=?,published_at=? WHERE id=?')
      .run(status, now, status === 'published' ? now : null, id);
    db.prepare('INSERT INTO reviews(project_id,reviewer_id,action,version,note,created_at) VALUES(?,?,?,?,?,?)')
      .run(id, user.id, action, version, note, now);
    return { id, status, version: version + 1 };
  });
}
