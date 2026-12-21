import { UPCOMING_EVENTS, EVENT_RECAPS } from './content.js';
import { BIRD_WORKSHOP } from './docs.js';

// All dates are inclusive calendar dates. A missing range means a self-guided
// activity, which stays available when no gatherings are scheduled.
export const COMMUNITY_EVENTS = [
  ...UPCOMING_EVENTS.map(ev => ({
    id: ev.id, topic: 'events', path: `/news/#${ev.id}`,
    start: ev.date.slice(0, 10), end: ev.date.slice(-10),
    title: ev.title, titleZh: ev.titleZh, imgKey: ev.imgKey,
    category: ev.category, categoryZh: ev.categoryZh,
    detail: ev.location, detailZh: ev.locationZh,
    action: 'Event details', actionZh: '查看活动',
  })),
  {
    id: 'challenge', topic: 'challenge', path: '/network/challenge/',
    title: 'Who’s in the frame?', titleZh: '谁在镜头里？', imgKey: 'case-bhutan',
    category: 'Field challenge', categoryZh: '野外观察挑战',
    detail: 'Look closely at the field images and try three questions.',
    detailZh: '仔细看野外影像，试试三道观察题。',
    action: 'Take the challenge', actionZh: '开始挑战',
  },
  {
    id: 'bird', topic: 'bird', path: '/docs/workshop/',
    title: BIRD_WORKSHOP.title, titleZh: BIRD_WORKSHOP.titleZh, imgKey: 'honeyguide-hero',
    category: 'Bird workshop', categoryZh: '观鸟工作坊',
    detail: 'Count birds for five minutes and save your observation as a CSV.',
    detailZh: '在窗边或公园数五分钟鸟，把观测记录存成 CSV。',
    action: 'Start counting', actionZh: '开始观鸟',
  },
  ...EVENT_RECAPS.map(recap => ({
    id: recap.id, topic: 'events', path: `/news/recaps/${recap.id}/`,
    start: recap.date.slice(0, 10), end: recap.date.slice(-10), recap: true,
    title: recap.title, titleZh: recap.titleZh, imgKey: recap.photos[0].imgKey,
    category: 'Event recap', categoryZh: '活动回顾',
    detail: recap.location, detailZh: recap.locationZh,
    action: 'Read recap', actionZh: '查看回顾',
  })),
];

export const EVENT_FILTERS = [
  { id: 'all', en: 'All', zh: '全部活动' },
  { id: 'upcoming', en: 'Upcoming', zh: '近期活动' },
  { id: 'anytime', en: 'Anytime', zh: '随时参加' },
  { id: 'past', en: 'Past', zh: '已结束' },
];
