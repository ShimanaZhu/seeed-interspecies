/**
 * Values derived from the registries. Nothing here is hand-written data:
 * every count and list is computed from projects / organizations / content / docs.
 */
import { PROJECTS, TONE_LABELS } from './projects.js';
import { ORGANIZATIONS } from './organizations.js';
import { INTERVIEWS, OUR_VIDEOS, EVENT_RECAPS, UPCOMING_EVENTS } from './content.js';
import { DOC_CHAPTERS } from './docs.js';
import { DOMAINS } from './domains.js';
import { AVAILABLE_NOW, COMING_NEXT } from './hardware.js';

// A project counts as "running in the field" only when its own status says so.
// (tone 'active' also covers Bhutan, whose status is "Framework Building".)
const RUNNING_STATUSES = ['Deployed', 'Phase 1 Running'];
export const isRunning = (p) => RUNNING_STATUSES.includes(p.status);

export const RUNNING_PROJECTS = PROJECTS.filter(isRunning);

/**
 * Display tone derived from `status`, so the badge colour, map pin, legend and
 * status filter agree with the running count. Keys index TONE_LABELS:
 *   active  — status is Deployed / Phase 1 Running
 *   planned — open to collaborate (tone 'planned')
 *   review  — attempt concluded and written up (tone 'review')
 *   open    — everything else (In Progress, Framework Building)
 */
export const statusTone = (p) => (isRunning(p) ? 'active' : ['planned', 'review'].includes(p.tone) ? p.tone : 'open');
export const statusBadge = (p) => {
  const tone = statusTone(p);
  const t = TONE_LABELS[tone];
  return { en: p.status, zh: p.statusZh, tone, color: t.color, bg: t.bg };
};
export const OPEN_PROJECTS = PROJECTS.filter(p => p.tone === 'planned');

export const COUNTS = {
  projects: PROJECTS.length,
  running: RUNNING_PROJECTS.length,
  openToCollaborate: OPEN_PROJECTS.length,
  orgs: ORGANIZATIONS.length,
  interviews: INTERVIEWS.length,
  videos: OUR_VIDEOS.length,
  recaps: EVENT_RECAPS.length,
  upcoming: UPCOMING_EVENTS.length,
  docChapters: DOC_CHAPTERS.length,
  domains: DOMAINS.length,
  availableNow: AVAILABLE_NOW.length,
  comingNext: COMING_NEXT.length,
  projectsWithDocs: PROJECTS.filter(p => (p.docSlugs || []).length > 0).length,
};

export const NEWS_KINDS = {
  upcoming: { en: 'Upcoming', zh: '即将举行' },
  interview: { en: 'Interview', zh: '访谈' },
  video: { en: 'Video', zh: '视频' },
  recap: { en: 'Event Recap', zh: '活动回顾' },
};

/**
 * Unified, reverse-chronological news feed (interviews + videos + recaps).
 * Paths are site-relative (no base); pages prefix them with their href() helper.
 */
export const NEWS_FEED = [
  ...INTERVIEWS.map(iv => ({
    kind: 'interview',
    id: iv.id,
    date: iv.date,
    path: `/news/interviews/${iv.slug}/`,
    imgKey: iv.coverImgKey,
    title: iv.title,
    titleZh: iv.titleZh,
    summary: iv.summary,
    summaryZh: iv.summaryZh,
    orgId: iv.orgId,
  })),
  ...OUR_VIDEOS.map(v => ({
    kind: 'video',
    id: v.id,
    date: v.date,
    path: v.relatedProjectId ? `/projects/${v.relatedProjectId}/` : (v.path || '/hardware/#mission-pack'),
    imgKey: v.coverImgKey,
    title: v.title,
    titleZh: v.titleZh,
    summary: v.desc,
    summaryZh: v.descZh,
    orientation: v.orientation,
    duration: v.duration,
    category: v.category,
    categoryZh: v.categoryZh,
    projectId: v.relatedProjectId,
  })),
  ...EVENT_RECAPS.map(r => ({
    kind: 'recap',
    id: r.id,
    date: r.date,
    path: `/news/recaps/${r.id}/`,
    imgKey: r.photos[0]?.imgKey,
    title: r.title,
    titleZh: r.titleZh,
    summary: r.summary,
    summaryZh: r.summaryZh,
    location: r.location,
    locationZh: r.locationZh,
  })),
].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
