import { PAPERS } from './papers.js';

export const TOPICS = [
  { id: 'acoustics', zh: '野外声学', en: 'Field acoustics', photo: 'honeyguide-hero' },
  { id: 'vision', zh: '图像与行为识别', en: 'Species and behaviour', photo: 'case-collarid' },
  { id: 'datasets', zh: '数据集与训练', en: 'Datasets and training', photo: 'case-bhutan' },
  { id: 'validation', zh: '生态分析与验证', en: 'Ecological validation', photo: 'case-tnc' },
  { id: 'models', zh: '基础模型与综述', en: 'Models and reviews', photo: 'case-mothbox-panama' },
];

export const LIBRARY = {
  slug: 'literature', title: 'Research library', titleZh: '学术文献',
  summary: 'Explore ' + PAPERS.length + ' papers on field sensors, wildlife recognition and ecological methods.',
  summaryZh: '从野外传感器到生态分析，按研究方向查阅 ' + PAPERS.length + ' 篇论文的方法、结果与局限。',
};

export const READING_BASIS = {
  abstract: {
    zh: '导读依据论文摘要及公开出版资料整理。',
    en: 'This reading note draws on the abstract and public publication record.',
  },
  partial: {
    zh: '导读依据论文摘要及正文部分章节整理。',
    en: 'This reading note draws on the abstract and selected sections of the paper.',
  },
  full: {
    zh: '导读依据论文全文整理。',
    en: 'This reading note draws on the full paper.',
  },
};

export const LIBRARY_SECTIONS = [
  { key: 'method', zh: '研究方法', en: 'Methods' },
  { key: 'findings', zh: '主要结果', en: 'Findings' },
  { key: 'limits', zh: '适用边界', en: 'Limitations' },
  { key: 'application', zh: '在 Open Datalogger 中如何试验', en: 'A trial with Open Datalogger' },
];

export const LIBRARY_GROUPS = TOPICS.map(topic => ({
  ...topic, papers: PAPERS.filter(p => p.topic === topic.id),
}));

export function authorLine({ authors }) {
  return authors.length > 2 ? authors[0] + ' et al.' : authors.join(' & ');
}

export const paperPath = paper => '/docs/literature/' + paper.slug + '/';

export function paperKeywords(paper) {
  const topic = TOPICS.find(t => t.id === paper.topic);
  return [paper.title, ...paper.authors, paper.venue, paper.date, paper.url, topic.zh, topic.en,
    paper.name.zh, paper.name.en, paper.summary.zh, paper.summary.en].join(' ');
}

export const PAPER_SEARCH = PAPERS.map(p => ({
  slug: 'literature/' + p.slug, title: p.name.en, titleZh: p.name.zh,
  summary: p.summary.en, summaryZh: p.summary.zh, keywords: paperKeywords(p), num: p.date.slice(0, 4),
}));
