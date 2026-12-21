// A prompt starts a conversation. Only posts fetched from the public forum
// have authors, timestamps or reply counts.
export const CATEGORIES = {
  help: { zh: '问答', en: 'Q&A', tone: 'blue' },
  field: { zh: '观察笔记', en: 'Field notes', tone: 'green' },
  build: { zh: '作品交流', en: 'Builds', tone: 'amber' },
  event: { zh: '活动讨论', en: 'Events', tone: 'plum' },
};

export const TOPICS = [
  {
    id: 'buzzcam', kind: 'help', zh: '风声里，怎么听出一只熊蜂？', en: 'Can you hear a bumblebee through the wind?',
    hintZh: 'BuzzCam 让录音和现场观察配对。没看见熊蜂，却听到一段嗡嗡声，你会怎样给这段录音做标记？',
    hint: 'BuzzCam pairs recordings with field observations. How would you label a buzz if you never saw the bee?',
  },
  {
    id: 'mothbox-panama', kind: 'build', zh: '800 万像素，为什么还看不清飞蛾的翅纹？', en: 'Why did an 8 MP camera miss the wing patterns?',
    hintZh: 'Mothbox 原版每毫米能拍到 15 个像素。试过改变拍摄距离或镜头吗？说说你用什么办法比较画面细节。',
    hint: 'The original Mothbox resolves 15 pixels per millimetre. How would you compare lenses or shooting distances?',
  },
  {
    id: 'bird', kind: 'field', zh: '同一只鸟飞回来，观鸟记录该怎么算？', en: 'A bird comes back. Would you count it twice?',
    hintZh: '试试 15 分钟的观鸟工作坊。分享你怎样记录停留、离开和折返，以及哪些地方拿不准。',
    hint: 'Try the 15-minute bird workshop. How do you record arrivals, departures and uncertain sightings?',
    image: 'honeyguide-hero', path: '/docs/workshop/',
  },
  {
    id: 'challenge', kind: 'event', zh: '哪条线索让你认出了镜头里的主角？', en: 'Which clue gave the animal away?',
    hintZh: '玩过三道观察题后，写下一处你一开始没注意到的细节。也欢迎提出下一道题。',
    hint: 'After the three questions, share a detail you initially missed or suggest a new question.',
    image: 'card-6-habitat', path: '/network/challenge/',
  },
  {
    id: 'tnc', kind: 'field', zh: '暴雨过后，先看池塘里的哪条曲线？', en: 'After a storm, which pond reading would you check first?',
    hintZh: '后海湾同时记录水质和天气。你会怎样分辨潮汐换水和降雨的影响？',
    hint: 'Deep Bay tracks water quality and weather. How would you separate tidal exchange from rain?',
  },
  {
    id: 'events', kind: 'event', zh: '下一场工作坊，你想带什么设备来试？', en: 'What would you bring to the next workshop?',
    hintZh: '从一个想观察的现象说起。介绍你的设备、卡住的步骤和希望一起解决问题的伙伴。',
    hint: 'Describe what you want to observe, your equipment and where you could use a hand.',
    image: 'card-4-acoustic', path: '/network/events/',
  },
  {
    id: 'crayfish', kind: 'help', zh: '两只螯虾碰到一起，怎样判断是不是打架？', en: 'Did the crayfish fight or just brush past?',
    hintZh: '看俯拍视频时，你会把哪些动作作为判断依据？', hint: 'Which movements would you label in overhead video?',
  },
  {
    id: 'bhutan', kind: 'build', zh: '山谷里没有手机信号，怎样传回监测记录？', en: 'How could a field recorder send data out of a valley?',
    hintZh: '聊聊山地中继的测试经验。请省略具体点位和动物行踪。', hint: 'Share lessons about testing radio relays. Omit locations and animal tracks.',
  },
  {
    id: 'olfactory', kind: 'build', zh: '嗅觉传感器走出实验室，第一关是什么？', en: 'How would you field-test a smell sensor?',
    hintZh: '从湿度、风向和校准中选一项，聊聊你的测试方法。', hint: 'Pick humidity, wind or calibration and describe your test.',
  },
  {
    id: 'mothbox-peru', kind: 'build', zh: '复制一台 Mothbox，你最需要哪张装配图？', en: 'Which diagram would help you replicate Mothbox?',
    hintZh: '分享你在本地采购、组装或调试时遇到的困难。', hint: 'Describe a sourcing, assembly or testing hurdle.',
  },
  {
    id: 'mothbox-yellowstone', kind: 'field', zh: '不同季节的夜蛾记录怎么比较？', en: 'How would you compare moth sightings across seasons?',
    hintZh: '记录温度、开灯时间和观察时长，看看还需要哪些信息。', hint: 'Beyond temperature, lamp timing and duration, what would you record?',
  },
  {
    id: 'collarid', kind: 'help', zh: '两台追踪设备的时钟差了几秒，怎么对齐？', en: 'How do you align recordings from two drifting clocks?',
    hintZh: '分享同步测试的步骤。请勿上传真实位置轨迹。', hint: 'Share your synchronisation test without posting location traces.',
  },
  {
    id: 'lifescience', kind: 'field', zh: '在动物园做观察，怎样记录个体之间的互动？', en: 'How do you record interactions at a zoo?',
    hintZh: '哪些动作最容易被两名观察员记成不同的行为？', hint: 'Which actions might two observers describe differently?',
  },
];

export const SPOTLIGHTS = [
  {
    image: 'card-6-habitat', path: '/network/challenge/', label: 'Field challenge', labelZh: '野外挑战',
    title: 'Who’s in the frame?', titleZh: '谁在镜头里？',
    text: 'Follow three clues and earn your Field Observer stamp.', textZh: '从一段嗡鸣、一池水、一道翅纹里，找出三位主角，收集你的自然观察员图章。',
    action: 'Play now', actionZh: '开始挑战',
  },
  {
    image: 'case-mothbox-panama', path: '/network/topics/insects/mothbox-panama/', label: 'Build notes', labelZh: '实验复盘',
    title: 'Look closer at moth wings', titleZh: '看清一只蛾，有多难？',
    text: 'Explore a camera trial with Dina Lab and suggest a better way to capture wing patterns.', textZh: 'Dina Lab 的相机拍到了飞蛾，翅纹却不够清晰。你会怎么改装？',
    action: 'Join the discussion', actionZh: '一起想办法',
  },
  {
    image: 'case-tnc', path: '/docs/workshop/', label: 'Bird count', labelZh: '观鸟工作坊',
    title: 'A 15-minute bird workshop', titleZh: '给窗外的鸟点个名',
    text: 'Pick one spot, do a five-minute bird count and take home a field log.', textZh: '选一个固定位置，用五分钟数数身边的鸟，带走一份自己的观测记录。',
    action: 'Start counting', actionZh: '开始观鸟',
  },
];
