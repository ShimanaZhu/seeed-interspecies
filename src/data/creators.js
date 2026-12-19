import { PROJECTS, PROJECT_BY_ID } from './projects.js';
import { ORGANIZATIONS } from './organizations.js';
import { INTERVIEWS } from './content.js';
import { SOURCES } from './network.js';

// Competition ranking. Include every tie at the podium cutoff (1, 1, 3, 3).
function rank(creators) {
  const sorted = creators
    .map(creator => ({ ...creator, count: creator.groups.reduce((n, g) => n + g.items.length, 0) }))
    .filter(creator => creator.count)
    .sort((a, b) => b.count - a.count);
  return sorted.map(creator => ({
    ...creator,
    rank: sorted.findIndex(c => c.count === creator.count) + 1,
  }));
}

const shortNames = {
  'tnc-hong-kong': { zh: 'TNC 香港', en: 'TNC Hong Kong' },
  'dina-lab': { zh: 'Dina Lab', en: 'Dina Lab' },
};

// Credit the interviewee's organisation, which can differ from the project's.
// A documented source is one catalogue entry regardless of access or liveness.
export const TEAM_CREATORS = rank(ORGANIZATIONS.map(org => {
  const projects = PROJECTS.filter(p => p.orgId === org.id);
  const interviews = INTERVIEWS.filter(i => i.orgId === org.id);
  const sources = SOURCES.filter(s => PROJECT_BY_ID[s.projectId]?.orgId === org.id);
  return {
    id: org.id,
    name: shortNames[org.id] || { zh: org.nameZh, en: org.name },
    photo: projects[0]?.imgKey || interviews[0]?.coverImgKey,
    href: `/projects/orgs/${org.id}/`,
    groups: [
      { zh: '项目', en: 'Projects', items: projects.map(p => ({
        zh: p.nameZh, en: p.name, href: `/projects/${p.id}/`,
      })) },
      { zh: '访谈', en: 'Interviews', items: interviews.map(i => ({
        zh: i.titleZh, en: i.title, href: `/news/interviews/${i.slug}/`,
      })) },
      { zh: '数据源', en: 'Sources', items: sources.map(s => ({
        zh: s.nameZh, en: s.name, href: `/network/data/?source=${s.id}#directory`,
      })) },
    ].filter(group => group.items.length),
  };
}));

const repo = 'Seeed-Solution/Open-Datalogger-For-Interspecies';
export const HARDWARE_REPO = `https://github.com/${repo}`;
export const CONTRIBUTORS_API = `https://api.github.com/repos/${repo}/contributors?per_page=100`;
export const SNAPSHOT_DATE = '2026-12-18';

// Static public snapshot, retrieved at 00:06 UTC+8. To refresh, cross-check
// /contributors (type User, exclude bots) against /commits on the default
// branch of the same GitHub repository. Retain merge commits and update the date.
// Only public handles, commit IDs and descriptions are needed. No runtime API.
const commits = {
  Allenkzl: [
    ['76135f7b2f965438501305088ff4350c95abb560', '合并项目模板链接补充', 'Merge the project template link update'],
    ['68e2f565e702d80f0f4682dd3b58360749a351f9', '更新演示合并后的项目进度', 'Record the demo merge in the project status'],
    ['c9ab2207f762fc499d9af624b2136468a308ce29', '将开发分支合入主分支', 'Merge the development branch into main'],
    ['c67bb139d218d47d851f7a8bfce17cc3bb6af4bd', '更新首页演示图片', 'Refresh the demo image on the homepage'],
    ['e5a4b33d7c2c4246019f22ca373cd7eecf82fe83', '在首页介绍试点演示', 'Feature the pilot demo on the homepage'],
    ['ae7241265f3aacfbf4e8882a9d73e0c0611d8c09', '为 reCamera 与 Meshtastic 参考资料配图', 'Illustrate the reCamera and Meshtastic reference'],
    ['785e2fcb2229e3a7382a46331d9d4eaa415d6b41', '扩充 reCamera 与 Meshtastic 演示指南', 'Expand the reCamera and Meshtastic guide'],
    ['a4bbe0e2cc14f50d6415e6327fb3ce8007d10dc0', '搭建 reCamera 与 Meshtastic 演示框架', 'Set up the reCamera and Meshtastic demo'],
    ['17b979017885ca7b4d9d8bdbaf3c52923a7398bb', '更新 Open Datalogger 项目名称', 'Rename the Open Datalogger project'],
    ['399f65671db186c4a8099073695dc33f7a4e5040', '记录初始框架的合并状态', 'Document the initial framework merge'],
    ['63f83fc55b45850058767cb035a05a9f1beb7599', '忽略 macOS 元数据文件', 'Exclude macOS metadata files'],
    ['3396ee361edf3223427b5f94c673fde4d045bed7', '建立开放研究框架', 'Set up the open research framework'],
  ],
  jinger26: [
    ['0d2fb55538a6170db9dd32bffba71417999729ae', '在贡献指南中加入项目模板链接', 'Link the project template in the contribution guide'],
  ],
};

export const INDIVIDUAL_CREATORS = rank(Object.entries(commits).map(([login, records]) => ({
  id: login,
  name: { zh: login, en: login },
  href: `https://github.com/${login}`,
  groups: [{
    zh: '提交记录', en: 'Commits',
    items: records.map(([sha, zh, en]) => ({ sha: sha.slice(0, 7), zh, en, href: `${HARDWARE_REPO}/commit/${sha}` })),
  }],
})));
