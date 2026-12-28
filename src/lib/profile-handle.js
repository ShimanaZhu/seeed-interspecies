// Keep the editor preview, stored handle and public profile lookup in sync.
// SQLite's NOCASE index handles ASCII case collisions while preserving spelling.
export function profileHandle(value) {
  if (typeof value !== 'string') return null;
  const handle = value.normalize('NFKC').trim().replace(/^@/, '');
  return /^[A-Za-z0-9\p{Unified_Ideograph}][A-Za-z0-9\p{Unified_Ideograph}_.-]{0,39}$/u.test(handle)
    ? handle : null;
}
