// Prompts and explanations refer to the project write-ups. Illustrations are project covers.
export const FIELD_QUESTIONS = [
  {
    project: 'buzzcam',
    name: { zh: '熊蜂的振翅声', en: 'BuzzCam' },
    place: { zh: '阿根廷 · 布莱斯特港', en: 'Puerto Blest, Argentina' },
    alt: { zh: '木栏杆上的橘色长毛昆虫', en: 'A shaggy orange insect on a wooden railing' },
    question: {
      zh: '这只橘色毛球一头钻进树丛。看不见它了，还能靠什么认出它？',
      en: 'This orange fuzzball disappears into the trees. What gives it away?',
    },
    hint: {
      zh: '闭上眼，想象它从你耳边飞过。',
      en: 'Close your eyes. Imagine it flying past your ear.',
    },
    choices: [
      { zh: '树叶摆动的幅度', en: 'How far the leaves move' },
      { zh: '翅膀振动的嗡嗡声', en: 'The buzz of its wings', correct: true },
      { zh: '树荫下的亮度变化', en: 'Changes in light under the trees' },
    ],
    answer: {
      zh: '它是巴塔哥尼亚巨型熊蜂。BuzzCam 用立体声麦克风录下振翅声，还同步记录温湿度和光照，让研究员能回头查一查它在什么环境里出现。',
      en: 'Meet the giant Patagonian bumblebee. BuzzCam records wingbeats in stereo alongside temperature, humidity and light, so researchers can check the conditions when a bee was heard.',
    },
  },
  {
    project: 'tnc',
    name: { zh: '后海湾湿地修复', en: 'Deep Bay wetlands' },
    place: { zh: '中国香港 · 后海湾', en: 'Deep Bay, Hong Kong' },
    alt: { zh: '成群飞鸟掠过湿地，两侧堤岸上立着监测设备', en: 'Birds flying over tidal ponds with instruments on the banks' },
    question: {
      zh: '看得见鸟群，猜得到两岸的仪器在测什么吗？后海湾一期先记录了哪组数据？',
      en: 'Birds fill the sky. What did the team measure first at the ponds below?',
    },
    hint: {
      zh: '一场暴雨，能让池塘里的溶解氧突然改变。',
      en: 'Think of how a storm might change oxygen levels in the water.',
    },
    choices: [
      { zh: '池塘水质和当地天气', en: 'Pond water quality and weather', correct: true },
      { zh: '候鸟数量和飞行高度', en: 'Bird counts and flight altitude' },
      { zh: '鸟鸣声和昆虫振翅声', en: 'Birdsong and insect wingbeats' },
    ],
    answer: {
      zh: '水下探头和岸上的气象站一起值班。把两组时间线对齐，团队就能看出暴雨或换水时，虾塘的溶解氧有没有骤降。',
      en: 'Underwater probes and a weather station work in tandem. Lining up their records lets the team spot drops in dissolved oxygen during storms or water exchanges.',
    },
  },
  {
    project: 'mothbox-panama',
    name: { zh: 'Mothbox 试验复盘', en: 'Mothbox trial notes' },
    place: { zh: 'Dina Lab · 夜间试验', en: 'Dina Lab · Night trial' },
    alt: { zh: '夜间灯光吸引飞蛾，画面上有多个识别框', en: 'Moths gather around a light at night, with detection boxes around several insects' },
    question: {
      zh: '灯亮了，飞蛾来了，AI 也能框出它。为什么这次相机试验还是失败了？',
      en: 'The light worked and the AI spotted a moth. Why did the camera trial still fail?',
    },
    hint: {
      zh: '把画面放大，想想能不能看清翅膀上的细纹。',
      en: 'Imagine zooming in to study the fine markings on a wing.',
    },
    choices: [
      { zh: '灯带无法在夜间点亮', en: 'The light failed after dark' },
      { zh: '相机无法在本地运行模型', en: 'The camera couldn’t run the model' },
      { zh: '照片留不住足够的细节', en: 'The images lacked detail', correct: true },
    ],
    answer: {
      zh: '框出飞蛾只是第一步。reCamera Pro 的 800 万像素能用于检测，却没达到这次研究需要的清晰度。团队把下一轮试验的重点放在高分辨率静态照片上。',
      en: 'Finding a moth was just the first step. The 8 MP reCamera Pro could detect one, but the study needed finer detail. The team shifted its focus to high-resolution still images.',
    },
  },
];

export const FIELD_CHALLENGE_KEY = 'odl:field-challenge:v1';

export function readChallenge() {
  try {
    const record = JSON.parse(localStorage.getItem(FIELD_CHALLENGE_KEY));
    if (record && Number.isInteger(record.best) && Number.isInteger(record.last) &&
      Number.isSafeInteger(record.rounds) && record.rounds > 0 &&
      record.last >= 0 && record.last <= record.best && record.best <= FIELD_QUESTIONS.length) {
      return record;
    }
  } catch {
    // This exercise works without storage, including in private browsing.
  }
  return null;
}
