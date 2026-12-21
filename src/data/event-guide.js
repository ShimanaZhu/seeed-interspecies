// The calendar and banners share the same dates, modes and IDs as registration.
import { UPCOMING_EVENTS, EVENT_RECAPS, TECHSMITH_KEYNOTE } from './content.js';
import { videoSource } from '../lib/media.js';

export const EVENT_TYPES = [
  { id: 'workshop', zh: '田野工作坊', en: 'Field workshop' },
  { id: 'forum', zh: '国际论坛', en: 'Global forum' },
  { id: 'forest', zh: '森林黑客松', en: 'Forest hackathon' },
];

const guide = {
  'forest-hackathon-2027': {
    type: 'forest',
    zh: '48 小时森林黑客松', en: '48-hour forest hackathon',
  },
  'fab26-interspecies-track': {
    type: 'forum', cover: 'od-scene-forest',
    zh: '全球 Fab Lab 开源硬件论坛', en: 'Global Fab Lab hardware forum',
    placeZh: '全球线上', place: 'Online worldwide',
    lineZh: '跟 10 家 Fab Lab 一起拆解 Mothbox，看看怎样在当地搭建昆虫观测站。',
    line: 'Join ten Fab Labs to explore Mothbox and build a local insect monitoring station.',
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
    series: TECHSMITH_KEYNOTE.eventLabel, seriesZh: TECHSMITH_KEYNOTE.eventLabelZh,
    zh: TECHSMITH_KEYNOTE.badgeZh, en: TECHSMITH_KEYNOTE.badge,
    labelZh: '现场录播', label: 'Recording',
    lineZh: TECHSMITH_KEYNOTE.summaryZh, line: TECHSMITH_KEYNOTE.summary,
    period: TECHSMITH_KEYNOTE.speaker, periodZh: TECHSMITH_KEYNOTE.speakerZh,
    placeZh: '中国深圳', place: 'Shenzhen, China',
    recording: videoSource(TECHSMITH_KEYNOTE), path: TECHSMITH_KEYNOTE.watchUrl,
    action: 'Watch the talk', actionZh: '观看完整演讲',
  },
  ...SESSIONS.filter(session => session.cover).reverse().map(session => ({
    ...session, path: '#' + session.id, labelZh: session.modeLabelZh, label: session.modeLabel,
    period: session.date, periodZh: session.dateZh, action: 'Event details', actionZh: '查看活动',
  })),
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
