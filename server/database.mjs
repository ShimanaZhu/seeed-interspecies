import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readFileSync, realpathSync } from 'node:fs';
import { isAbsolute, join, relative, sep } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';

const root = realpathSync(fileURLToPath(new URL('../', import.meta.url)));

export function openStore(directory = process.env.ODL_DATA_DIR ||
  join(homedir(), '.local', 'share', 'open-datalogger', 'community-dev')) {
  // Keep files outside the Astro/Vite root even during local development.
  const outside = path => relative(root, path).startsWith('..' + sep);
  if (!isAbsolute(directory) || !outside(directory)) throw Error('Choose an absolute ODL_DATA_DIR outside the repository');
  mkdirSync(directory, { recursive: true, mode: 0o700 });
  const dir = realpathSync(directory);
  if (!outside(dir)) throw Error('ODL_DATA_DIR points into the repository');
  const images = join(dir, 'images');
  mkdirSync(images, { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(join(dir, 'community.sqlite'));
  try {
    db.exec('PRAGMA foreign_keys=ON; PRAGMA busy_timeout=3000; PRAGMA journal_mode=WAL;');
    const version = db.prepare('PRAGMA user_version').get().user_version;
    if (version === 0) db.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));
    // Keep legacy profiles and their contributions intact. Never merge by name or email.
    else if (version === 1 || version === 2) db.exec(`
      BEGIN IMMEDIATE;
      DELETE FROM sessions WHERE user_id IN (SELECT id FROM users WHERE github_id IS NULL);
      PRAGMA user_version=3;
      COMMIT;
    `);
    else if (version !== 3) throw Error('Unsupported database version ' + version);
    db.exec(`CREATE TABLE IF NOT EXISTS submission_receipts (
      project_id TEXT PRIMARY KEY REFERENCES projects(id) ON DELETE CASCADE,
      review_url TEXT NOT NULL
    ) STRICT`);
    return { db, images, dir };
  } catch (err) {
    db.close();
    throw err;
  }
}

// Only synchronous database operations belong in this critical section.
export function transaction(db, fn) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = fn();
    db.exec('COMMIT');
    return result;
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}
