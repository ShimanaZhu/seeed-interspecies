// Scene IDs are the stable discussion destinations in community.js.
export const THEMES = [
  {
    id: 'insects', zh: '昆虫与传粉', en: 'Insects & pollination',
    descriptionZh: '听一段熊蜂振翅声，放大一张夜蛾照片。看看 BuzzCam 和 Mothbox 怎样辨认这些小访客。',
    description: 'Listen for a bee’s wingbeat or zoom in on moth wings. Explore the field methods behind BuzzCam and Mothbox.',
    image: 'case-buzzcam',
    scenes: ['mothbox-panama', 'buzzcam', 'mothbox-peru', 'mothbox-yellowstone'],
  },
  {
    id: 'wetlands', zh: '湿地与水生', en: 'Wetlands & aquatic life',
    descriptionZh: '从后海湾的潮汐池塘到天津的养殖实验池，用水质曲线和水下动物的活动记录认识一片水域。',
    description: 'Read the water through tidal pond measurements in Deep Bay and crayfish behaviour in Tianjin’s research tanks.',
    image: 'case-tnc',
    scenes: ['crayfish', 'tnc'],
  },
  {
    id: 'tracking', zh: '动物行为与追踪', en: 'Behaviour & tracking',
    descriptionZh: '不丹山谷里的信号怎样传出来？看看研究团队如何把位置、气味和行为线索放到同一条时间线上。',
    description: 'How can a signal travel out of a mountain valley in Bhutan? Compare approaches to recording movement, scent and social behaviour.',
    image: 'case-bhutan',
    scenes: ['collarid', 'bhutan', 'olfactory', 'lifescience'],
  },
  {
    id: 'field', zh: '野外实践', en: 'Field practice',
    descriptionZh: '从窗边 15 分钟的观鸟工作坊开始。练习记录、辨认和计数，带着新问题参加下一场工作坊。',
    description: 'Start with a 15-minute bird workshop at your window. Practise identifying and recording sightings, then bring a question to a workshop.',
    image: 'card-4-acoustic',
    scenes: ['bird', 'events', 'challenge'],
  },
];

export function themeForScene(id) {
  return THEMES.find(theme => theme.scenes.includes(id));
}
