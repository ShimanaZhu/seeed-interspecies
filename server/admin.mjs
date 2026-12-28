import { openStore, transaction } from './database.mjs';

const [, , action, id] = process.argv;
if (!['grant','revoke','disable','enable'].includes(action) || !id) {
  console.error('Usage: npm run api:admin -- grant|revoke|disable|enable USER_ID');
  process.exitCode = 1;
} else {
  process.umask(0o077);
  const { db } = openStore();
  try {
    const result = transaction(db, () => {
      if (action === 'disable' || action === 'enable') {
        // Restoring the account must never reactivate an earlier browser session.
        if (action === 'disable') db.prepare('DELETE FROM sessions WHERE user_id=?').run(id);
        return db.prepare('UPDATE users SET disabled=? WHERE id=? RETURNING handle,role,disabled')
          .get(Number(action === 'disable'), id);
      }
      return db.prepare('UPDATE users SET role=? WHERE id=? RETURNING handle,role,disabled')
        .get(action === 'grant' ? 'admin' : 'member', id);
    });
    if (!result) throw Error('Unknown user ID');
    console.log(result.handle, result.role, result.disabled ? 'disabled' : 'enabled');
  } finally {
    db.close();
  }
}
