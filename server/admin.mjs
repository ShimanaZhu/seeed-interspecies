import { openStore } from './database.mjs';

const [, , action, id] = process.argv;
if (!['grant','revoke'].includes(action) || !id) {
  console.error('Usage: npm run api:admin -- grant|revoke USER_ID');
  process.exitCode = 1;
} else {
  process.umask(0o077);
  const { db } = openStore();
  try {
    const role = action === 'grant' ? 'admin' : 'member';
    const result = db.prepare('UPDATE users SET role=? WHERE id=? RETURNING handle,role').get(role, id);
    if (!result) throw Error('Unknown user ID');
    console.log(result.handle, result.role);
  } finally {
    db.close();
  }
}
