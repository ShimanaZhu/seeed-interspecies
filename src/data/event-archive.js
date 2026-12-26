import { TECHSMITH_KEYNOTE, MAKER_FAIRE_SHENZHEN, OUR_VIDEOS, INTERVIEWS, EVENT_RECAPS } from './content.js';
import { PROJECT_BY_ID } from './projects.js';
import { EVENT_TYPES, SESSIONS } from './event-guide.js';
import { videoSource } from '../lib/media.js';

export const ARCHIVE_TOPICS = [
  { id: 'all', zh: '全部主题', en: 'All topics' },
  // Keep existing topic links for the field tutorials without listing a workshop.
  { id: 'workshop', zh: '野外部署', en: 'Field deployment' },
  ...EVENT_TYPES,
  { id: 'forest', zh: '森林监测', en: 'Forest monitoring' },
];

export const ARCHIVE_FORMATS = [
  { id: 'all', zh: '全部内容', en: 'All formats' },
  { id: 'recording', zh: '活动录播', en: 'Recordings', actionZh: '观看录播', action: 'Watch recording' },
  { id: 'video', zh: '视频教程', en: 'Video tutorials', actionZh: '观看教程', action: 'Watch tutorial' },
  { id: 'project', zh: '项目', en: 'Projects', actionZh: '查看项目', action: 'Explore project' },
  { id: 'interview', zh: '访谈', en: 'Interviews', actionZh: '阅读访谈', action: 'Read interview' },
  { id: 'recap', zh: '活动回顾', en: 'Recaps', actionZh: '查看回顾', action: 'Read recap' },
];

// Topic tags indicate relevance, not participation in an event or an award.
const projectTopics = {
  buzzcam: ['forest', 'forum'], bhutan: ['forest', 'forum'],
  tnc: ['workshop'], collarid: ['forum'], 'mothbox-panama': ['forest','forum'],
};
// One archive card links to both the talk and its event page.
const keynote = {
  ...TECHSMITH_KEYNOTE, id: 'keynote', kind: 'recording', topics: ['makerfaire'],
  imgKey: TECHSMITH_KEYNOTE.posterImgKey, source: videoSource(TECHSMITH_KEYNOTE),
  meta: TECHSMITH_KEYNOTE.eventLabel, metaZh: TECHSMITH_KEYNOTE.eventLabelZh,
  recapPath: '/news/recaps/' + MAKER_FAIRE_SHENZHEN.id + '/',
};

const tutorials = OUR_VIDEOS.filter(v => v.id.startsWith('vid-mission-pack-')).map(v => ({
  ...v, kind: 'video', topics: ['forest', 'workshop'],
  imgKey: v.id === 'vid-mission-pack-acoustic-alert' ? 'card-4-acoustic' : v.coverImgKey,
  source: videoSource(v), meta: v.category, metaZh: v.categoryZh,
  summary: v.desc, summaryZh: v.descZh,
}));

const projects = ['buzzcam', 'tnc', 'bhutan', 'mothbox-panama'].map(id => {
  const p = PROJECT_BY_ID[id];
  return {
    id: 'project-' + id, kind: 'project', topics: projectTopics[id],
    title: p.name, titleZh: p.nameZh, path: '/projects/' + id + '/',
    imgKey: id === 'bhutan' ? 'card-1-identification' : p.imgKey,
    summary: p.summary, summaryZh: p.summaryZh, meta: p.status, metaZh: p.statusZh,
  };
});

const interviews = [...INTERVIEWS].sort((a,b) => b.date.localeCompare(a.date)).map((iv, i) => ({
  ...iv, id: i === 0 ? 'lead' : iv.id, kind: 'interview', topics: projectTopics[iv.projectId] || [],
  imgKey: iv.coverImgKey, path: '/news/interviews/' + iv.slug + '/',
  meta: iv.date, metaZh: iv.date,
}));

const recaps = EVENT_RECAPS.filter(ev => ev.id !== MAKER_FAIRE_SHENZHEN.id).map(ev => ({
  ...ev, kind: 'recap', topics: [SESSIONS.find(s => s.id === ev.id).type],
  imgKey: ev.photos[1]?.imgKey || ev.photos[0].imgKey, path: '/news/recaps/' + ev.id + '/',
  meta: ev.date, metaZh: ev.date,
}));

// Lead with one example of each primary format. Keep the rest in their registry order.
export const ARCHIVE_ITEMS = [
  keynote, tutorials[0], projects[0], ...tutorials.slice(1), ...projects.slice(1), ...interviews, ...recaps,
].filter(Boolean);

// Field clips are distinct from tutorials. Do not put a play control on a missing video.
export const FIELD_CLIPS = OUR_VIDEOS.filter(v => !tutorials.some(tutorial => tutorial.id === v.id))
  .map(v => ({ ...v, source: videoSource(v), topics: projectTopics[v.relatedProjectId] || [] }));
