/**
 * 内容名单 (Content Registry)
 * Unified source for:
 * 0. TECHSMITH_KEYNOTE — Maker Faire Shenzhen guest talk, shown on Home & Events
 * 1. UPCOMING_EVENTS   — Ongoing / upcoming forums, workshops, field events
 * 2. INTERVIEWS        — Partner interviews (blog), each combining article + landscape video + vertical short video
 * 3. OUR_VIDEOS        — Self-produced product / field / event videos (marked landscape or vertical)
 * 4. EVENT_RECAPS      — Past event recaps (reverse chronological, text + photo set + recap video)
 */

export const TECHSMITH_KEYNOTE = {
  id: 'makerfaire-techsmith-keynote',
  badge: 'Maker Faire Shenzhen talk',
  badgeZh: 'Maker Faire Shenzhen 演讲',
  speaker: 'Danilo Olivaz',
  speakerZh: 'Danilo Olivaz',
  eventLabel: 'Maker Faire Shenzhen',
  eventLabelZh: 'Maker Faire Shenzhen',
  title: 'What is Interspecies? A talk by Danilo Olivaz',
  titleZh: 'Danilo Olivaz 谈跨物种沟通',
  summary: 'How do different species communicate? Danilo Olivaz explores how bioacoustic design helps us listen to the natural world.',
  summaryZh: '不同物种如何交流？Danilo Olivaz 从生物声学设计出发，分享如何用技术聆听自然。',
  duration: 'Full Talk · 16:9',
  durationZh: '现场完整视频 · 横屏 16:9',
  // Drop your MP4 into public/videos/techsmith-makerfaire.mp4 (works automatically with zero code edits!)
  videoPath: '/videos/techsmith-makerfaire.mp4',
  // Hosted YouTube iframe embed URL:
  embedUrl: 'https://www.youtube.com/embed/u7w2LGbjAVI?rel=0',
  watchUrl: 'https://youtu.be/u7w2LGbjAVI',
  // Original cover from the talk linked below (YouTube u7w2LGbjAVI).
  posterImgKey: 'maker-faire-danilo',
};

export const UPCOMING_EVENTS = [];

export const INTERVIEWS = [
  {
    id: 'mit-buzzcam-patagonia',
    slug: 'mit-buzzcam-patagonia',
    orgId: 'mit-media-lab',
    projectId: 'buzzcam',
    eventId: 'recap-interspecies-symposium',
    date: '2026-09-24',
    title: 'Listening to Patagonia’s Giant Bumblebee with Open Acoustics',
    titleZh: '用开源声学硬件倾听巴塔哥尼亚巨型熊蜂',
    interviewee: 'BuzzCam Research Team · MIT Media Lab',
    intervieweeZh: 'BuzzCam 研究团队 · MIT Media Lab',
    coverImgKey: 'case-buzzcam',
    formats: ['article', 'landscape-video', 'short-video'],
    summary: 'How stereo microphones paired with SenseCAP environmental sensors captured endangered Bombus dahlbomii wingbeats in Puerto Blest — and turned them into an open acoustic dataset.',
    summaryZh: 'MIT Media Lab 团队讲述如何在阿根廷布莱斯特港森林用立体声麦克风和 SenseCAP 环境传感器捕捉巨型熊蜂振翅声，并开源数据集支持端侧声学分类。',
    landscapeVideo: {
      duration: '11:40',
      title: 'Full Interview: Designing BuzzCam for Temperate Rainforest Acoustics',
      titleZh: '完整横屏访谈（11:40）：面向温带雨林声学监测的 BuzzCam 设计',
      chapters: [
        { time: '00:00', en: 'Tracking Bombus dahlbomii by wingbeat sound', zh: '通过振翅频率追踪濒危巨型熊蜂' },
        { time: '05:05', en: 'Pairing audio with temperature & wind telemetry', zh: '为什么要同步采集气象与声学数据' },
        { time: '08:30', en: 'Open-sourcing the acoustic dataset for edge models', zh: '开源声学数据集如何反哺端侧模型' },
      ],
    },
    shortVideo: {
      duration: '00:48',
      title: 'Vertical Clip: What a Giant Patagonian Bumblebee Sounds Like on Stereo Mic',
      titleZh: '竖屏精选（48秒）：立体声麦克风里的巴塔哥尼亚巨型熊蜂',
      caption: 'Excerpt from the Puerto Blest acoustic field playback.',
      captionZh: '节选自上方完整采访的布莱斯特港实地声学回放片段。',
    },
    quotes: [
      {
        en: '“Sound travels where cameras are blind — and when you pair it with temperature and wind, you finally understand why pollinators appear or vanish.”',
        zh: '“声音能到达镜头看不见的林冠深处；而当你把音频与温度、风速同步记录，才能真正解释传粉昆虫何时出现、为何消失。”',
      },
    ],
    body: [
      {
        en: 'In the temperate forests of Puerto Blest, Argentina, the native giant bumblebee (Bombus dahlbomii) is facing steep population decline. Visually counting fast-flying pollinators along forest trails only samples a tiny fraction of daily activity.',
        zh: '在阿根廷布莱斯特港温带雨林中，原生巨型熊蜂（Bombus dahlbomii）种群正急剧萎缩。依靠人工沿林间小道目视计数，只能捕捉到其全天活动的极小片段。',
      },
      {
        en: 'MIT Media Lab researchers built BuzzCam to combine stereo microphones with SenseCAP environmental sensors. Every audio clip is anchored to real-time microclimate readings, making it possible to separate weather artifacts from genuine shifts in pollinator presence and train lightweight on-device classifiers.',
        zh: 'MIT Media Lab 研究团队打造的 BuzzCam 将立体声麦克风与 SenseCAP 环境传感器结合，让每一段音频都带有实时微气候标注，从而有效区分天气噪声与真实的传粉昆虫活动变化，并沉淀出面向端侧推理的开放声学数据集。',
      },
    ],
  },
  {
    id: 'tnc-deep-bay-wetland',
    slug: 'tnc-deep-bay-wetland',
    orgId: 'tnc-hong-kong',
    projectId: 'tnc',
    date: '2026-09-05',
    title: 'Turning Environmental Monitoring into Conservation Evidence in Deep Bay',
    titleZh: '在后海湾把连续环境监测转化为生态修复证据',
    interviewee: 'Conservation Science Team · TNC Hong Kong',
    intervieweeZh: '生态保护科学团队 · 大自然保护协会（TNC）香港',
    coverImgKey: 'case-tnc',
    formats: ['article', 'landscape-video'],
    summary: 'Between bi-weekly water samples, tidal wetlands change every few hours. Here is how TNC Hong Kong deployed corrosion-resistant 4G sensor arrays to watch restoration happen in real time.',
    summaryZh: '两次人工水样检测之间，潮汐湿地每小时都在剧烈波动。TNC 香港团队分享如何部署抗腐蚀 4G 传感器阵列，让生态修复从“盲管”变为可验证的连续证据。',
    landscapeVideo: {
      duration: '09:15',
      title: 'Field Story: 24/7 Telemetry Across Deep Bay Gei Wai Ponds',
      titleZh: '完整横屏纪录（09:15）：香港后海湾基围湿地的 24/7 连续监测',
      chapters: [
        { time: '00:00', en: 'Why tidal wetlands break periodic sampling', zh: '为什么潮汐湿地无法靠周期性采样评估' },
        { time: '03:50', en: 'Selecting saltwater-proof probes & SenseCAP 4G', zh: '抗盐雾探头选型与 SenseCAP 4G 集成' },
        { time: '06:45', en: 'Spotting dissolved-oxygen drops before crisis', zh: '如何提前发现溶解氧骤降并及时干预' },
      ],
    },
    shortVideo: null,
    quotes: [
      {
        en: '“Two water samples taken two weeks apart miss the storm, the tide exchange, and the exact night dissolved oxygen dropped.”',
        zh: '“间隔两周的两次手工水样，会错过暴雨冲击、潮汐换水，也会错过溶解氧骤降的那个夜晚。”',
      },
    ],
    body: [
      {
        en: 'Traditional gei wai shrimp ponds in Hong Kong’s Deep Bay are critical stopovers for migratory waterbirds and nurseries for horseshoe crabs. Because ponds exchange water with the bay roughly ten times a month, salinity and dissolved oxygen swing dramatically after every tide and rainstorm.',
        zh: '香港后海湾的传统基围虾塘是候鸟迁徙的关键驿站，也是马蹄蟹的重要栖息地。由于池塘每月与海湾换水约十次，每次潮汐与暴雨都会迅速改变盐度与溶解氧。',
      },
      {
        en: 'By pairing SenseCAP 4G Data Loggers with an S700-C 7-in-1 weather station and corrosion-resistant water-quality probes, TNC Hong Kong now sees how weather drives water chemistry in real time — and is preparing Phase 2 with reCamera to correlate habitat quality with automated bird diversity counts.',
        zh: '通过整合 SenseCAP 4G Data Logger、S700-C 七合一气象站与抗腐蚀水质传感器阵列，TNC 香港团队得以实时看清气象事件如何影响水体指标，并正准备在二期接入 reCamera，把水质改善与候鸟多样性变化直接关联起来。',
      },
    ],
  },
  {
    id: 'bhutan-fablab-tiger',
    slug: 'bhutan-fablab-tiger',
    orgId: 'fab-lab-network',
    projectId: 'bhutan',
    eventId: 'recap-interspecies-symposium',
    date: '2026-08-18',
    title: 'Engineering a Nationwide Mountain Mesh for Tiger Monitoring in Bhutan',
    titleZh: '在不丹山地搭建全国尺度的老虎监测低功耗通信网络',
    interviewee: 'RiKAnet & Bhutan FabLab Engineering Lead',
    intervieweeZh: 'RiKAnet 与不丹 FabLab 工程负责人',
    coverImgKey: 'case-bhutan',
    formats: ['article', 'short-video'],
    summary: 'No cellular towers, steep valleys, and high-altitude trails: why Bhutan FabLab is combining GPS trackers, LoRa/Mesh relays, and reCamera stripe re-ID.',
    summaryZh: '没有蜂窝基站、峡谷纵横、海拔落差巨大：不丹 FabLab 分享如何用 GPS 追踪、LoRa/Mesh 骨干网与 reCamera 条纹重识别搭建全国老虎监测框架。',
    landscapeVideo: null,
    shortVideo: {
      duration: '01:02',
      title: 'Field Dispatch: Testing LoRa Relays Across Himalayan Ridges',
      titleZh: '竖屏现场（62秒）：在喜马拉雅山脊测试 LoRa 中继信号',
      caption: 'Recorded during ridge-line propagation testing with Bhutan FabLab.',
      captionZh: '拍摄于不丹 FabLab 山脊信号传播测试现场。',
    },
    quotes: [
      {
        en: '“Open LoRa relays let local rangers own and maintain their own wildlife network instead of paying recurring satellite fees.”',
        zh: '“开源 LoRa 中继让本地护林员能够自主拥有和维护监测网络，而不必长期支付高昂的卫星通讯年费。”',
      },
    ],
    body: [
      {
        en: 'Monitoring tigers across Bhutan means spanning forested valleys where cellular reception simply does not exist. Bhutan FabLab and RiKAnet are co-developing a dual-ID architecture: GPS trackers backed by a low-power LoRa/Mesh ridge network, paired with reCamera nodes that verify individual stripe patterns at trail bottlenecks.',
        zh: '在不丹开展全国尺度的老虎监测，必须跨越大量完全没有蜂窝信号的森林峡谷。不丹 FabLab 与 RiKAnet 正在联合推进“定位 + 视觉”双重 ID 架构：由山脊低功耗 LoRa/Mesh 中继回传 GPS 位置，并在关键兽道口部署 reCamera 做老虎个体条纹重识别。',
      },
    ],
  },
  {
    id: 'interspecies-internet-protocol',
    slug: 'interspecies-internet-protocol',
    orgId: 'interspecies-internet',
    projectId: 'collarid',
    eventId: 'recap-interspecies-symposium',
    date: '2026-07-29',
    title: 'Why the Interspecies Data Logger Must Be Open & Modular',
    titleZh: '为什么跨物种 Data Logger 必须是开放且模块化的',
    interviewee: 'Data Logger Working Group · Interspecies Internet',
    intervieweeZh: 'Data Logger 工作组 · Interspecies Internet',
    coverImgKey: 'case-collarid',
    formats: ['article', 'landscape-video', 'short-video'],
    summary: 'Every animal research team used to reinvent sensors, enclosures, and data formats from scratch. Here is how a shared open hardware middleware changes the pace of discovery.',
    summaryZh: '过去每个动物研究团队都要从零重造传感器、外壳与数据格式。Interspecies Internet 工作组阐释共享开源硬件中间件如何改变跨物种研究节奏。',
    landscapeVideo: {
      duration: '18:05',
      title: 'Panel Talk: Standardizing Open Wildlife Hardware Across Continents',
      titleZh: '完整横屏对谈（18:05）：跨越洲际的开源野生动物硬件标准化',
      chapters: [
        { time: '00:00', en: 'The cost of bespoke lab hardware', zh: '定制化实验室硬件的隐性成本' },
        { time: '07:20', en: 'CollarID & multi-species telemetry schemas', zh: 'CollarID 与多物种遥测数据规范' },
        { time: '13:10', en: 'Ethical handling of endangered species coordinates', zh: '濒危物种敏感坐标的伦理治理' },
      ],
    },
    shortVideo: {
      duration: '00:45',
      title: '45-Sec Highlight: One Open Middleware, Many Species',
      titleZh: '竖屏精选（45秒）：一套开源中间件，服务多物种研究',
      caption: 'Key takeaway clipped from minute 07:20 of the panel talk.',
      captionZh: '剪辑自上方完整对谈 07:20 处核心观点。',
    },
    quotes: [
      {
        en: '“We don’t need ten thousand incompatible camera traps. We need one open nervous system that any researcher can adapt.”',
        zh: '“我们不需要一万种互不兼容的相机陷阱，我们需要一套任何研究者都能按需扩展的开源神经末梢。”',
      },
    ],
    body: [
      {
        en: 'Across marine bioacoustics, terrestrial tracking, and cognitive ethology, labs repeatedly solve the same plumbing problems: weatherproofing, solar power budgets, wireless backhaul, and time-synchronized storage.',
        zh: '无论是海洋声学、陆生追踪还是认知行为学，全球实验室都在反复解决相同的底层工程问题：防水防盐雾、太阳能低功耗预算、野外无线回传与时间同步存储。',
      },
      {
        en: 'The Interspecies Internet Data Logger Project establishes a shared open-source reference layer — pairing open specifications with Seeed’s modular hardware and manufacturing ecosystem so prototypes like CollarID can move smoothly from a single lab bench to global small-batch deployment.',
        zh: 'Interspecies Internet 的 Data Logger Project 旨在建立共享的开源参考层，结合 Seeed 的模块化硬件与制造生态，让像 CollarID 这样的科研原型顺利跨越从实验台到全球小批量部署的鸿沟。',
      },
    ],
  },
];

export const INTERVIEW_BY_SLUG = Object.fromEntries(INTERVIEWS.map(i => [i.slug, i]));

export const OUR_VIDEOS = [
  {
    id: 'vid-mission-pack-vision-ai',
    orientation: 'landscape',
    category: 'Mission Pack · EP01',
    categoryZh: 'Mission Pack · EP01',
    duration: '01:08',
    date: '2026-12-01',
    title: 'Vision AI Closed Loop: Handheld Survey to Field Redeploy',
    titleZh: '视觉 AI 闭环：从手持初访到野外批量更新',
    desc: 'rePhone handheld targeting, solar reCamera Pro + Open Data Logger tree kit, drone LoRa Mesh retrieval within 100 m, SenseCraft AI auto-labeling & retraining, and Mission Pack batch USB/wireless push.',
    descZh: 'rePhone 手持点选与体长体重估算、太阳能 reCamera Pro + Open Data Logger 树干长期值守、无人机 100 米内 LoRa Mesh 高速取数、SenseCraft AI 自动标注训练，以及 Mission Pack 有线/无线批量下发。',
    videoUrl: 'https://files.seeedstudio.com/Solution/landpage_asset/interspecies-mission-pack/ep01-vision-ai-en-720p-e0f33d26.mp4',
    posterUrl: 'https://files.seeedstudio.com/Solution/landpage_asset/interspecies-mission-pack/ep01-vision-ai-poster-291ac019.jpg',
    coverImgKey: 'od-scene-forest',
    path: '/hardware/#link',
    hardwareEn: 'rePhone · reCamera Pro · Open Data Logger · SenseCraft AI · Mission Pack',
    hardwareZh: 'rePhone · reCamera Pro · Open Data Logger · SenseCraft AI · Mission Pack',
  },
  {
    id: 'vid-mission-pack-acoustic-alert',
    orientation: 'landscape',
    category: 'Mission Pack · EP02',
    categoryZh: 'Mission Pack · EP02',
    duration: '00:36',
    date: '2026-12-01',
    title: 'Acoustic Edge Alert: Millisecond Detection Over LoRa Mesh',
    titleZh: '声学边缘告警：无网山谷毫秒级识别与 LoRa Mesh 回传',
    desc: 'Open Data Logger + S2110 Sensor Builder (stereo acoustic configuration) + Grove Vision AI running on-device classification in dense forest with zero cellular coverage, relaying coordinates and alert radius across ridge Mesh nodes to rangers.',
    descZh: 'Open Data Logger 搭配 S2110 Sensor Builder 扩展舱（立体声学配置）与 Grove Vision AI，在无蜂窝信号的密林中端侧毫秒级识别目标声纹，经山脊 LoRa Mesh 多跳传出山谷，将坐标与预警半径实时送达巡护终端。',
    videoUrl: 'https://files.seeedstudio.com/Solution/landpage_asset/interspecies-mission-pack/ep02-acoustic-alert-en-720p-6ae4aeb2.mp4',
    posterUrl: 'https://files.seeedstudio.com/Solution/landpage_asset/interspecies-mission-pack/ep02-acoustic-alert-poster-04161454.jpg',
    coverImgKey: 'case-bhutan',
    path: '/hardware/#link',
    hardwareEn: 'Open Data Logger · S2110 Sensor Builder (stereo acoustic) · Grove Vision AI · LoRa Mesh',
    hardwareZh: 'Open Data Logger · S2110 Sensor Builder 扩展舱（立体声学）· Grove Vision AI · LoRa Mesh',
  },
  {
    id: 'vid-open-datalogger-intro',
    orientation: 'landscape',
    category: 'Product',
    categoryZh: '产品讲解',
    duration: '03:20',
    date: '2026-10-20',
    title: 'Open Datalogger in 3 Minutes: Sense, Detect, Transmit, Analyze',
    titleZh: '3 分钟看懂 Open Datalogger：采集、识别、回传与云端分析',
    desc: 'A complete walkthrough of how reCamera, SenseCAP sensors, and LoRa/4G backhaul work together in the wild.',
    descZh: '完整拆解 reCamera、SenseCAP 传感器与 LoRa/4G 回传如何在无网无电的野外协同工作。',
    coverImgKey: 'honeyguide-hero',
    relatedProjectId: 'tnc',
  },
  {
    id: 'vid-90s-keyframe-demo',
    orientation: 'vertical',
    category: 'Field Clip',
    categoryZh: '野外实拍',
    duration: '00:58',
    date: '2026-10-08',
    title: '90-Second Keyframe Alert vs. Weeks Waiting for an SD Card',
    titleZh: '90 秒关键帧告警 vs 数周后才能取回 SD 卡',
    desc: 'Vertical field test showing on-device YOLO triggering a compressed keyframe alert over low-bandwidth wireless.',
    descZh: '竖屏野外实测：端侧 YOLO 触发事件后，仅回传压缩关键帧，90 秒内送达远端看板。',
    coverImgKey: 'case-bhutan',
    relatedProjectId: 'bhutan',
  },
  {
    id: 'vid-wetland-behind-scenes',
    orientation: 'landscape',
    category: 'Field Documentary',
    categoryZh: '野外实拍',
    duration: '05:14',
    date: '2026-09-16',
    title: 'Saltwater, Mud & Typhoons: Stress-Testing Hardware in Deep Bay',
    titleZh: '盐雾、滩涂与台风：后海湾湿地硬件极限压力测试实录',
    desc: 'Honest field engineering notes — what corroded, what survived, and how we upgraded the enclosure seals.',
    descZh: '诚实的田野工程实录——哪些部件受盐雾腐蚀、哪些通过了台风考验，以及外壳密封的改进细节。',
    coverImgKey: 'case-tnc',
    relatedProjectId: 'tnc',
  },
  {
    id: 'vid-crayfish-yolo-short',
    orientation: 'vertical',
    category: 'Demo Short',
    categoryZh: '活动与实测',
    duration: '00:42',
    date: '2026-09-02',
    title: 'Teaching reCamera to Spot Crayfish Aggression On-Device',
    titleZh: '42 秒看 reCamera 端侧实时识别红螯螯虾攻击行为',
    desc: 'Live bounding-box inference running locally at 15 FPS on an open-source Linux camera.',
    descZh: '开源 Linux 边缘相机本地 15 FPS 实时推理画面实拍。',
    coverImgKey: 'case-crayfish',
    relatedProjectId: 'crayfish',
  },
];

// Event days per shenzhenmakerfaire.com (Dec 12–13, 2026). The recording has no separate talk date.
export const MAKER_FAIRE_SHENZHEN = {
  id: 'maker-faire-shenzhen-2026',
  date: '2026-12-12 — 2026-12-13',
  dateZh: '2026年12月12日 – 12月13日',
  location: 'Shenzhen, China',
  locationZh: '中国深圳',
  title: TECHSMITH_KEYNOTE.eventLabel,
  titleZh: TECHSMITH_KEYNOTE.eventLabelZh,
  summary: 'How can open hardware help us listen to other species? Watch Danilo Olivaz’s Maker Faire Shenzhen talk on bioacoustic design.',
  summaryZh: '怎样用开源硬件聆听其他物种？回看 Danilo Olivaz 在 Maker Faire Shenzhen 分享的生物声学设计思路。',
  photos: [
    { imgKey: TECHSMITH_KEYNOTE.posterImgKey, caption: 'Danilo Olivaz at Maker Faire Shenzhen', captionZh: 'Danilo Olivaz 在 Maker Faire Shenzhen 演讲' },
  ],
  videoTitle: TECHSMITH_KEYNOTE.title,
  videoTitleZh: TECHSMITH_KEYNOTE.titleZh,
  embedUrl: TECHSMITH_KEYNOTE.embedUrl,
  videoPath: TECHSMITH_KEYNOTE.videoPath,
};

export const EVENT_RECAPS = [
  MAKER_FAIRE_SHENZHEN,
  {
    id: 'recap-interspecies-symposium',
    date: '2026-07-25',
    dateZh: '2026年7月25日',
    location: 'Boston, USA & Online',
    locationZh: '美国波士顿 & 全球线上',
    title: 'Interspecies Internet × Fab Lab Hardware Roundtable',
    titleZh: 'Interspecies Internet × Fab Lab 开源硬件圆桌会',
    summary: 'Brought together MIT Media Lab, Interspecies Internet, and regional Fab Lab leads from Bhutan and Seattle to align on shared JSON schemas, sensitive wildlife location governance, and CollarID manufacturing milestones.',
    summaryZh: '汇聚 MIT Media Lab、Interspecies Internet 以及不丹、西雅图 Fab Lab 负责人，共同对齐野外通用数据 Schema、濒危物种敏感位置脱敏规范与 CollarID 试产里程碑。',
    photos: [
      { imgKey: 'case-collarid', caption: 'CollarID hardware architecture review', captionZh: 'CollarID 硬件架构评审' },
      { imgKey: 'case-bhutan', caption: 'Mountain LoRa relay planning', captionZh: '不丹山地中继方案讨论' },
      { imgKey: 'case-olfactory', caption: 'Olfactory PCB prototype inspection', captionZh: '嗅觉传感原型板评估' },
    ],
    videoDuration: '06:30',
    videoTitle: 'Recap Film: Highlights from the Interspecies Hardware Roundtable',
    videoTitleZh: '活动回顾视频（06:30）：跨物种开源硬件圆桌会精华回顾',
    linkedInterviewSlug: 'interspecies-internet-protocol',
  },
];
