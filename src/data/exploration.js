import { REGIONS, SPECIES } from './project-taxonomy.js';

// These are entry points for new observations as well as actual study subjects.
// A proposed subject never inherits every project in its broader taxonomic group.
export const SUBJECTS = {
  dogs: { zh:'狗', en:'Dogs', theme:'tracking', prompt:'散步时，狗会在哪些地方停下来闻气味？', question:'Where do dogs pause to sniff on a walk?' },
  cats: { zh:'猫', en:'Cats', theme:'tracking', prompt:'一天里，猫在什么时候最活跃？', question:'When are cats most active during the day?' },
  birds: { ...SPECIES.birds, zh:'鸟', theme:'field', prompt:'清晨和傍晚，鸟鸣有哪些变化？', question:'How does birdsong change between dawn and dusk?' },
  primates: { zh:'灵长类', en:'Primates', theme:'tracking', prompt:'怎样用观察笔记记录灵长类的相互梳理行为？', question:'How could observers record social grooming in primates?' },
  cetaceans: { zh:'海豚与鲸', en:'Dolphins and whales', theme:'wetlands', prompt:'如何在水下录音中区分鲸豚叫声和船只噪声？', question:'Can we distinguish cetacean calls from boat noise in hydrophone recordings?' },
  insects: { ...SPECIES.insects, theme:'insects' },
  crustaceans: { ...SPECIES.crustaceans, theme:'wetlands' },
  'horseshoe-crabs': { ...SPECIES['horseshoe-crabs'], theme:'wetlands' },
  mammals: { ...SPECIES.mammals, theme:'tracking' },
  multispecies: { ...SPECIES.multispecies, theme:'field' },
};

// Keep the order stable as visitors switch regions, including subjects open to new proposals.
export function orderedSubjects(studies) {
  const represented = new Set(studies.flatMap(study => study.species));
  return Object.entries(SUBJECTS).sort(([a], [b]) => Number(represented.has(b)) - Number(represented.has(a)));
}

// Positions label regional groups on the existing Natural Earth map, not individual animals.
export const AREAS = {
  asia: { ...REGIONS.asia, x:78, y:33 },
  'north-america': { ...REGIONS['north-america'], x:19, y:19 },
  'central-america': { ...REGIONS['central-america'], x:22, y:45 },
  'south-america': { ...REGIONS['south-america'], x:32, y:71 },
  europe: { zh:'欧洲', en:'Europe', x:52, y:18 },
  africa: { zh:'非洲', en:'Africa', x:55, y:52 },
  oceania: { zh:'大洋洲', en:'Oceania', x:85, y:68 },
};

export function sceneProposal(animal, area, en) {
  const subject = Object.hasOwn(SUBJECTS,animal) ? SUBJECTS[animal] : null;
  const region = Object.hasOwn(AREAS,area) ? AREAS[area] : null;
  const label = [region, subject].filter(Boolean).map(x=>en ? x.en : x.zh).join(' · ');
  const prompt = en ? subject?.question : subject?.prompt;
  return {
    theme: subject?.theme ?? 'field',
    title: [label, prompt].filter(Boolean).join(' · ').slice(0, 100),
    prompt: prompt || (en ? 'What would you like to observe here?' : '你想在这里观察什么现象？'),
  };
}

export function matchesStudy(study, animal, area) {
  return (!animal || study.species.includes(animal)) && (!area || study.region === area);
}
