import { EVENT_RECAPS, OUR_VIDEOS } from './content.js';
import { NEWS_FEED } from './derived.js';
import { videoSource } from '../lib/media.js';

// Skip unavailable videos before reserving a thumbnail for a homepage slot.
export function selectHomeNews(leadImage) {
  const used = new Set([leadImage]);
  const rows = [];
  for (const item of NEWS_FEED) {
    if (item.kind === 'video' && !videoSource(OUR_VIDEOS.find(v => v.id === item.id))) continue;
    const candidates = item.kind === 'recap'
      ? EVENT_RECAPS.find(r => r.id === item.id).photos.map(photo => photo.imgKey)
      : [item.imgKey];
    const thumb = candidates.find(key => key && !used.has(key));
    if (!thumb) continue;
    used.add(thumb);
    rows.push({ ...item, thumb });
    if (rows.length === 3) break;
  }
  return rows;
}
