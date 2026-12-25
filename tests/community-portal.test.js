import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SUBJECTS, AREAS, matchesStudy, orderedSubjects, sceneProposal } from '../src/data/exploration.js';
import { PROJECTS } from '../src/data/projects.js';
import { PROJECT_TAXONOMY } from '../src/data/project-taxonomy.js';
import { THEMES } from '../src/data/themes.js';
import { TOPICS } from '../src/data/community.js';

test('subjects with projects appear before proposal-only subjects, including projects seeking collaborators', () => {
  const studies = PROJECTS.map(p => PROJECT_TAXONOMY[p.id]);
  const order = orderedSubjects(studies).map(([id]) => id);
  const represented = new Set(studies.flatMap(study => study.species));
  assert.deepEqual(new Set(order.slice(0, represented.size)), represented);
  assert.deepEqual(new Set(order), new Set(Object.keys(SUBJECTS)));
  assert.equal(orderedSubjects([{ species: ['cats'] }])[0][0], 'cats');
});

test('all ten studies resolve to real regional and subject filters, topics and scenes', () => {
  for (const {id} of PROJECTS) {
    const study = PROJECT_TAXONOMY[id];
    assert.ok(AREAS[study.region]);
    assert.ok(study.species.every(s=>SUBJECTS[s]));
    assert.ok(TOPICS.some(t=>t.id===id));
    assert.ok(THEMES.some(t=>t.scenes.includes(id)));
  }
  const find=(animal,area)=>PROJECTS.filter(p=>matchesStudy(PROJECT_TAXONOMY[p.id],animal,area)).map(p=>p.id);
  assert.deepEqual(find('birds','asia'),['tnc']);
  assert.deepEqual(find('insects','south-america'),['buzzcam','mothbox-peru']);
  for (const id of ['dogs','cats','primates','cetaceans']) {
    assert.equal(find(id,'').length,0);
    const idea=sceneProposal(id,'asia',false);
    assert.ok(idea.title.includes(SUBJECTS[id].zh) && idea.title.includes('亚洲'));
    assert.ok(THEMES.some(t=>t.id===idea.theme));
  }
  assert.equal(sceneProposal('constructor','__proto__',false).title,'');
});
