// The four stages retain their numbers on the home page.
export const STAGES = [
  {
    id: 'hardware', en: 'Hardware', zh: '硬件', num: '01',
    action: 'Choose a sensor', actionZh: '选择观测设备',
    icon: 'M6 6h12v12H6z M9 2v4m6-4v4m-6 12v4m6-4v4M2 9h4m-4 6h4M18 9h4m-4 6h4M10 10h4v4h-4z',
  },
  {
    id: 'projects', en: 'Projects', zh: '项目', num: '02',
    action: 'Join a field project', actionZh: '参与实地研究',
    icon: 'M4 5a2 2 0 0 1 2-2h12v18H6a2 2 0 0 1-2-2z M4 19a2 2 0 0 1 2-2h12M8 8h6m-6 4h4M20.5 6v8',
  },
  {
    id: 'network', en: 'Community', zh: '社区', num: '03',
    action: 'Share field notes', actionZh: '分享观测与数据',
    icon: 'M15 5a3 3 0 1 1-6 0 3 3 0 0 1 6 0M8 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0M22 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0M10.6 7.7l-4.2 7.6m7-7.6 4.2 7.6M8 18h8',
  },
  {
    id: 'applications', en: 'Applications', zh: '应用', num: '04',
    action: 'Use field data', actionZh: '用数据解决问题',
    icon: 'M3 3h7v7H3z M14 14h7v7h-7z M3 14h7v7H3z M17.5 3v7M14 6.5h7',
  },
];
export const PRIMARY_LINKS = [
  { id: 'home', path: '/', en: 'Home', zh: '首页' },
  ...STAGES.map(stage => ({ ...stage, path: `/${stage.id}/` })),
  { id: 'news', path: '/news/', en: 'Events', zh: '活动' },
  { id: 'docs', path: '/docs/', en: 'Docs', zh: '文档' },
  { id: 'join', path: '/join/', en: 'Get started', zh: '参与' },
].map((item, i) => ({ ...item, num: String(i).padStart(2, '0') }));
export const NAV_ITEMS = PRIMARY_LINKS.filter(item => item.id !== 'join');
export const JOIN_LINK = PRIMARY_LINKS.find(item => item.id === 'join');
// Full site link list: the footer "Platform" column and the mobile menu show the same links in this order.
export const SITE_LINKS = [
  ...PRIMARY_LINKS,
  { id: 'forum', path: '/network/forum/', en: 'Forum', zh: '讨论区' },
  { id: 'data', path: '/network/data/', en: 'Data network', zh: '数据网络' },
  { id: 'orgs', path: '/projects/orgs/', en: 'Organizations', zh: '合作机构' },
];
