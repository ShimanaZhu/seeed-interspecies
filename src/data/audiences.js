import { community } from '../lib/community-mode.js';
export const AUDIENCES = [
  {
    id: 'nature', zh: '自然爱好者', en: 'Nature enthusiasts', image: 'case-buzzcam',
    goal: { zh: '探索感兴趣的物种，参与观测', en: 'Find a species and join an observation' },
    prompt: { zh: '风声里，怎么听出一只熊蜂？', en: 'Can you hear a bumblebee through the wind?' },
    intro: { zh: '从你自己的一段录音开始，标出疑似振翅的几秒钟，和其他观察者交流判断依据。', en: 'Start with your own recording. Mark a possible wingbeat and compare notes with other observers.' },
    primary: { zh: '按物种和地域探索', en: 'Explore species and regions', path: '/network/#explore' },
    secondary: { zh: '参与熊蜂观测', en: 'Join BuzzCam', path: '/network/topics/insects/buzzcam/' },
  },
  {
    id: 'maker', zh: 'Maker / 开发者', en: 'Makers and developers', image: 'od-pod-configs',
    goal: { zh: '申请硬件试用，搭建自己的观测设备', en: 'Apply for hardware and build a field device' },
    prompt: { zh: '你的第一台记录仪要采集什么？', en: 'What will your first logger record?' },
    intro: { zh: '从声音、影像或环境读数中选一个目标，搭配传感器，试着采集第一组样本。', en: 'Select a sensor for sound, images or habitat readings, then collect your first sample.' },
    primary: { zh: '申请硬件试用', en: 'Apply for hardware', path: '/join/?type=early' },
    secondary: { zh: '选观测设备', en: 'Explore hardware', path: '/hardware/' },
  },
  {
    id: 'research', zh: '科研人员', en: 'Researchers', image: 'case-tnc',
    goal: { zh: '发起研究项目，寻找数据和合作伙伴', en: 'Start a study, find data and meet collaborators' },
    prompt: { zh: '谁也在研究同一片湿地？', en: 'Who else studies this wetland?' },
    intro: { zh: '对照已有团队的研究方法和数据来源，找到合作伙伴，或提出自己的研究计划。', en: 'Compare methods and data sources across teams, find collaborators or propose a study.' },
    primary: { zh: '发起研究项目', en: 'Propose a study', path: community.projectPath },
    secondary: { zh: '寻找研究团队', en: 'Find research teams', path: '/projects/orgs/' },
  },
  {
    id: 'apps', zh: '应用开发者', en: 'Application developers', image: 'card-6-habitat',
    goal: { zh: '利用已有的观测数据开发应用', en: 'Build applications with field data' },
    prompt: { zh: '哪些地方常有鸟类活动？', en: 'Where do birds visit most often?' },
    intro: { zh: '确认观测记录的使用权限，按地点和观测时长整理数据，试着绘制一张鸟类活动地图。', en: 'Check the terms of use, then map bird sightings per hour of observation across sites.' },
    primary: { zh: '探索应用案例', en: 'Explore applications', path: '/applications/#city' },
    secondary: { zh: '查找数据源', en: 'Find data sources', path: '/network/data/#directory' },
  },
];
