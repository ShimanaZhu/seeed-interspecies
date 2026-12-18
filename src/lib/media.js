/**
 * Data-driven video switch (build time only — imports node:fs).
 * An entry is rendered as a player only when one of these is filled in; otherwise pages show
 * the text "视频即将上线 / Video coming soon" and no player UI.
 *
 *   embedUrl  — iframe embed URL (YouTube / Bilibili / Vimeo …)          → <iframe>
 *   videoUrl  — direct MP4 URL (absolute, or a path under public/)       → <video controls>
 *   videoPath — path under public/ that counts only once the file exists (TECHSMITH_KEYNOTE)
 *
 * Where to fill them:
 *   Keynote:            TECHSMITH_KEYNOTE.embedUrl, or put the file at public/videos/techsmith-makerfaire.mp4
 *   Our videos:         OUR_VIDEOS[i].embedUrl | OUR_VIDEOS[i].videoUrl
 *   Interview videos:   INTERVIEWS[i].landscapeVideo.embedUrl | .videoUrl, INTERVIEWS[i].shortVideo.embedUrl | .videoUrl
 *   Recap videos:       EVENT_RECAPS[i].embedUrl | EVENT_RECAPS[i].videoUrl
 *   Project field video: PROJECTS[i].embedUrl | PROJECTS[i].videoUrl
 */
import { existsSync } from 'node:fs';
import { join } from 'node:path';

export function videoSource(item) {
  if (!item) return null;
  if (item.embedUrl) return { kind: 'embed', src: item.embedUrl };
  if (item.videoUrl) return { kind: 'file', src: item.videoUrl, ...(item.posterUrl ? { poster: item.posterUrl } : {}) };
  if (item.videoPath && existsSync(join(process.cwd(), 'public', item.videoPath))) {
    return { kind: 'file', src: `${import.meta.env.BASE_URL.replace(/\/+$/, '')}${item.videoPath}`, ...(item.posterUrl ? { poster: item.posterUrl } : {}) };
  }
  return null;
}
