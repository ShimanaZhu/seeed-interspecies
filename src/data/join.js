import { community } from '../lib/community-mode.js';
import { UPCOMING_EVENTS } from './content.js';
import { SOURCES } from './network.js';
import { PROJECTS } from './projects.js';

export const JOIN_EMAIL = 'sustainability@seeed.cc';

// Only these three catalogue fields can be preselected by a link.
const projects = PROJECTS.map(p => ({ id: p.id, zh: p.nameZh, en: p.name }));
const sources = SOURCES.map(s => ({ id: s.id, zh: s.nameZh, en: s.name }));
const events = UPCOMING_EVENTS.map(e => ({
  id: e.id, zh: e.titleZh, en: e.title, endDate: e.date.slice(-10),
}));

export const JOIN_PATHS = [
  { step: '01', zh: '搭建观测节点', en: 'Build a node', types: ['early', 'sensor'] },
  { step: '02', zh: '发起或参与项目', en: 'Work on a project', types: ['project', 'contribute'] },
  { step: '03', zh: '连接数据网络', en: 'Connect to the network', types: ['node', 'access'] },
  { step: '04', zh: '开发应用', en: 'Create an application', types: ['application'] },
  { zh: '社区活动', en: 'Community events', types: ['event'] },
];

const subject = { zh: '研究对象与场景', en: 'Species or habitat and setting', half: true };
const region = { zh: '地区（仅城市或大区）', en: 'City or broad region only', half: true, optional: true };
const goal = { zh: '想解决什么问题？', en: 'What problem would you like to solve?', multiline: true };
const observations = { zh: '计划采集哪些数据？', en: 'What data will you collect?' };
const hardware = { zh: '需要的硬件或传感器', en: 'Hardware or sensors needed', optional: true };
const resource = { zh: '可分享的项目、文档或数据集链接', en: 'Shareable project, documentation or dataset link', type: 'url', optional: true };
const project = { zh: '相关项目', en: 'Related project', options: projects, param: 'project' };
const source = { zh: '数据源', en: 'Data source', options: sources, param: 'source' };
const sharing = {
  zh: '数据共享意向', en: 'Data sharing preference', optional: true,
  options: [
    { zh: '暂不共享', en: 'Keep private' },
    { zh: '仅与获准的合作者共享', en: 'Approved collaborators only' },
    { zh: '愿意讨论公开分享', en: 'Open to discussing public access' },
  ],
};

export const JOIN_REQUESTS = {
  early: {
    zh: '早期试用与硬件赞助', en: 'Early access & sponsorship',
    lead: {
      zh: '还没选好型号？先说说你想观察什么。个人也可以申请，团队会根据计划评估能提供的支持。',
      en: 'Unsure which device to use? Start with what you want to observe. Individuals are welcome. The team will review your plan and available support.',
    },
    fields: [
      { zh: '希望获得的支持', en: 'Support requested', options: [
        { zh: '早期试用', en: 'Early access' },
        { zh: '硬件赞助', en: 'Hardware sponsorship' },
        { zh: '试用与赞助', en: 'Both' },
      ] },
      subject, region, goal, observations, hardware,
      { zh: '计划怎么做？预计何时部署？', en: 'How and when would you deploy?', multiline: true },
      { zh: '预期成果与愿意分享的经验', en: 'Expected results and what you might share', multiline: true, optional: true },
      sharing,
    ],
  },
  sensor: {
    zh: '提出传感器需求', en: 'Request a sensor',
    lead: {
      zh: '第三方设备和暂未支持的传感器都可以提。请说明目前的设备做不到什么。',
      en: 'Third-party and unsupported sensors are welcome. Tell us where your current setup falls short.',
    },
    fields: [
      subject, region, observations, hardware,
      { zh: '采集要求或接入困难', en: 'Sampling requirements or integration challenges', multiline: true },
      resource,
    ],
  },
  project: {
    zh: community.enabled ? '咨询项目合作' : '提交新项目',
    en: community.enabled ? 'Discuss a proposal' : 'Submit a project',
    lead: {
      zh: '可以从一个研究问题开始。已有实验记录的话，请写下方法、结果和没能解决的问题。',
      en: 'A research question is enough to start. If you have run an experiment, share your methods, results and limitations.',
    },
    fields: [
      { zh: '项目名称', en: 'Project title' },
      { zh: '当前阶段', en: 'Current stage', options: [
        { zh: '想法', en: 'Idea' },
        { zh: '实验', en: 'Experiment' },
        { zh: '野外部署', en: 'Field deployment' },
        { zh: '持续观测', en: 'Ongoing observation' },
        { zh: '复盘', en: 'Retrospective' },
      ] },
      subject, region, goal,
      { zh: '硬件、方法、结果与局限', en: 'Hardware, methods, results and limitations', multiline: true, optional: true },
      { zh: '下一步计划与需要的帮助', en: 'Next steps and help needed', multiline: true, optional: true },
      resource, sharing,
    ],
  },
  contribute: {
    zh: '参与已有项目', en: 'Join a project',
    lead: {
      zh: '可以向团队提问、申请协作或分享一次实验。没有代码仓库也可以参与。',
      en: 'Ask a question, offer to collaborate or share an experiment. You can take part without a code repository.',
    },
    fields: [
      project,
      { zh: '想怎样参与？', en: 'How would you like to help?', options: [
        { zh: '提问或讨论', en: 'Ask a question' },
        { zh: '合作实验或部署', en: 'Collaborate on an experiment or deployment' },
        { zh: '复现或改装', en: 'Replicate or adapt a setup' },
        { zh: '分享实验经验或失败复盘', en: 'Share findings or lessons from a failed test' },
        { zh: '贡献数据集或技术文档', en: 'Contribute a dataset or documentation' },
      ] },
      { zh: '问题或贡献内容', en: 'Question or contribution', multiline: true },
      resource,
    ],
  },
  node: {
    zh: '登记数据源', en: 'Register a data source',
    lead: {
      zh: '请介绍观测点和更新频率。团队会先核实数据是否持续更新，再和你确认访问权限及展示范围。',
      en: 'Describe your observation site and update schedule. The team will verify activity and confirm access and visibility with you.',
    },
    fields: [
      { zh: '数据源名称', en: 'Data source name' },
      { ...project, optional: true }, subject, region,
      { zh: '节点类型', en: 'Node type', options: [
        { zh: '固定', en: 'Stationary' }, { zh: '移动', en: 'Mobile' },
      ] },
      { zh: '数据类型与更新频率', en: 'Data types and update frequency' },
      { zh: '运行状态与最近更新时间', en: 'Operating status and last update' },
      { ...sharing, optional: false },
      { zh: '可分享的数据说明链接', en: 'Shareable link to the data description', type: 'url', optional: true },
    ],
  },
  access: {
    zh: '申请访问或订阅', en: 'Request access or updates',
    lead: {
      zh: '团队会向数据提供方确认可用性和授权范围。发送申请后，订阅不会自动生效。',
      en: 'The team will check availability and permissions with the data owner. A subscription needs their confirmation.',
    },
    fields: [
      source,
      { zh: '申请内容', en: 'Request', options: [
        { zh: '访问数据', en: 'Access data' },
        { zh: '订阅更新', en: 'Subscribe to updates' },
        { zh: '连接另一个项目或节点', en: 'Connect another project or node' },
      ] },
      { zh: '用途、所需时间范围或更新频率', en: 'Intended use, time range or update frequency', multiline: true },
      { ...project, optional: true },
    ],
  },
  application: {
    zh: '提出应用方案', en: 'Propose an application',
    lead: {
      zh: '告诉我们谁会使用这款应用，以及他们会根据数据做出什么决定。',
      en: 'Who would use this application? What decision would the data help them make?',
    },
    fields: [
      goal, { ...source, optional: true },
      { zh: '需要组合的数据与预期用途', en: 'Data to combine and what the application would do', multiline: true },
      { zh: '当前进展与合作需求', en: 'Progress and collaboration needs', multiline: true, optional: true },
      resource,
    ],
  },
  event: {
    zh: '报名或主办活动', en: 'Attend or host an event',
    lead: {
      zh: '报名请注明线上或现场参与。想主办本地工作坊或黑客松？请介绍所在城市、时间和场地。以团队邮件确认为准。',
      en: 'For registration, specify online or in person. To host a workshop or hackathon, include your city, dates and venue. The team will confirm by email.',
    },
    fields: [
      { zh: '活动', en: 'Event', param: 'event', options: [
        ...events,
        { id: 'host', zh: '申请主办本地活动', en: 'Host a local event' },
        { id: 'other', zh: '其他活动或成果分享', en: 'Another event or a follow-up' },
      ] },
      { zh: '参与方式或主办计划', en: 'Attendance preference or hosting plan', multiline: true },
      resource,
    ],
  },
};

export const JOIN_CONTACT = [
  { zh: '姓名', en: 'Name', autocomplete: 'name', half: true },
  { zh: '联系邮箱', en: 'Email', type: 'email', autocomplete: 'email', half: true },
  { zh: '所属机构或团队', en: 'Organization or team', autocomplete: 'organization', optional: true },
];
