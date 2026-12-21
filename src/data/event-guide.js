// The calendar and banners share the same dates, modes and IDs as registration.
import { UPCOMING_EVENTS, EVENT_RECAPS, TECHSMITH_KEYNOTE, MAKER_FAIRE_SHENZHEN } from './content.js';
import { videoSource } from '../lib/media.js';

export const EVENT_TYPES = [
  { id: 'workshop', zh: '田野工作坊', en: 'Field workshop' },
  { id: 'forum', zh: '国际论坛', en: 'Global forum' },
  { id: 'makerfaire', zh: '创客节', en: 'Maker Faire' },
];

const guide = {
  [MAKER_FAIRE_SHENZHEN.id]: {
    type: 'makerfaire', mode: 'offline', zh: '深圳创客节', en: 'Maker Faire Shenzhen',
  },
  'field-workshop-shenzhen-2026': {
    type: 'workshop', zh: '湿地部署工作坊', en: 'Wetland workshop',
  },
  'recap-deep-bay-deployment': {
    type: 'workshop', zh: '后海湾湿地复盘', en: 'Deep Bay field review',
  },
  'recap-interspecies-symposium': {
    type: 'forum', zh: '开源硬件圆桌会', en: 'Hardware roundtable',
  },
};

export const SESSIONS = [
  ...UPCOMING_EVENTS,
  ...EVENT_RECAPS.map(event => ({ ...event, recap: true, mode: 'hybrid', imgKey: event.photos[0].imgKey })),
].map(event => ({
  ...event, start: event.date.slice(0, 10), end: event.date.slice(-10),
  ...guide[event.id],
})).sort((a, b) => a.start.localeCompare(b.start));

export const HIGHLIGHTS = [
  {
    id: 'keynote', cover: TECHSMITH_KEYNOTE.posterImgKey,
    series: MAKER_FAIRE_SHENZHEN.date, seriesZh: MAKER_FAIRE_SHENZHEN.dateZh,
    zh: TECHSMITH_KEYNOTE.badgeZh, en: TECHSMITH_KEYNOTE.badge,
    labelZh: '现场录播', label: 'Recording',
    lineZh: TECHSMITH_KEYNOTE.summaryZh, line: TECHSMITH_KEYNOTE.summary,
    period: TECHSMITH_KEYNOTE.speaker, periodZh: TECHSMITH_KEYNOTE.speakerZh,
    placeZh: MAKER_FAIRE_SHENZHEN.locationZh, place: MAKER_FAIRE_SHENZHEN.location,
    recording: videoSource(TECHSMITH_KEYNOTE), path: TECHSMITH_KEYNOTE.watchUrl,
    action: 'Watch the talk', actionZh: '观看完整演讲',
  },
  {
    id: 'bird-workshop', cover: 'case-tnc', path: '/docs/workshop/',
    zh: '从窗边开始观鸟', en: 'Count birds from your window',
    labelZh: '自学工作坊', label: 'Self-guided workshop',
    lineZh: '选一扇窗，花五分钟观察飞过的鸟，整理出自己的第一份观测表。',
    line: 'Watch the birds passing your window for five minutes and save your first field observations.',
    placeZh: '家中或公园', place: 'At home or in a park',
    periodZh: '随时参加 · 约 15 分钟', period: 'Anytime · 15 min',
    action: 'Start the workshop', actionZh: '开始观鸟练习',
  },
];
