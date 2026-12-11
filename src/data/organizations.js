/**
 * 机构名单 (Organizations Registry)
 * Central source of truth for NGOs, research labs, Fab Labs, and partners.
 * Linked by Projects (`orgId`) and Content (`orgId`).
 */
export const ORGANIZATIONS = [
  {
    id: 'mit-media-lab',
    name: 'MIT Media Lab',
    nameZh: 'MIT Media Lab',
    isPartner: true,
    logoType: 'public',
    logoPath: '/partner-logos/mit-media-lab.svg',
    region: 'Boston, USA',
    regionZh: '美国 · 波士顿',
    shortDesc: 'Pioneering the Fab Lab network and Interspecies Internet initiative.',
    shortDescZh: '开创 Fab Lab 网络与跨物种互联网倡议。',
    focus: 'Acoustic biodiversity sensing, multi-species open tracking hardware, and cross-species communication protocols.',
    focusZh: '声学生物多样性感知、多物种开源追踪硬件，以及跨物种交流协议研究。',
    howTheyUse: {
      devices: [
        'BuzzCam stereo acoustic node + SenseCAP environmental sensors',
        'CollarID open GPS + Meshtastic + reCamera CV concept',
        'Seeed Fusion small-batch hardware prototyping'
      ],
      devicesZh: [
        'BuzzCam 立体声声学节点 + SenseCAP 环境传感器',
        'CollarID 开源 GPS + Meshtastic + reCamera 视觉重识别方案',
        'Seeed Fusion 小批量开源硬件制造支持'
      ],
      deployment: 'Puerto Blest forest (Patagonia, Argentina) and lab-to-field prototyping in Boston.',
      deploymentZh: '部署于阿根廷巴塔哥尼亚布莱斯特港森林，并在波士顿持续进行从实验室到野外的原型迭代。',
      dataCollected: 'Synchronized stereo bee acoustics, microclimate telemetry, and open multi-species localization datasets.',
      dataCollectedZh: '同步立体声熊蜂声学录音、微气候环境遥测数据，以及开放的多物种定位与识别数据集。'
    },
    status: 'active',
    statusLabel: 'In Progress',
    statusLabelZh: '正在进行',
    website: 'https://www.media.mit.edu/',
  },
  {
    id: 'interspecies-internet',
    name: 'Interspecies Internet',
    nameZh: 'Interspecies Internet',
    isPartner: true,
    logoType: 'asset',
    logoKey: 'interspecies-internet',
    region: 'Global Network',
    regionZh: '全球研究网络',
    shortDesc: 'The global hub for interspecies communication — bridging science, ethics, and culture.',
    shortDescZh: '跨物种交流的全球枢纽——连接科学、伦理与文化。',
    focus: 'Coordinating the Data Logger Project: shared open-source standards for wildlife sensing, animal communication research, and ethical data stewardship.',
    focusZh: '统筹 Data Logger Project：推动野生动物数据采集、动物交流研究与伦理数据治理的共享开源标准。',
    howTheyUse: {
      devices: [
        'Open Datalogger reference middleware & modular hardware stack',
        'Cross-species acoustic & interactive reButton prototypes',
        'Shared JSON/telemetry schemas across field teams'
      ],
      devicesZh: [
        'Open Datalogger 开源参考中间件与模块化硬件栈',
        '面向跨物种交互的声学与 reButton 原型',
        '跨田野团队共享的数据格式与遥测规范'
      ],
      deployment: 'Global working groups connecting marine biologists, primatologists, bioacousticians, and conservation technologists.',
      deploymentZh: '连接全球海洋生物学家、灵长类学者、生物声学研究者与保护技术工作者的联合工作组。',
      dataCollected: 'Multi-modal animal vocalizations, behavioral annotations, and reproducible field deployment playbooks.',
      dataCollectedZh: '多模态动物发声记录、行为标注与可复现的野外部署手册。'
    },
    status: 'open',
    statusLabel: 'Open to Collaborate',
    statusLabelZh: '欢迎一起做',
    website: 'https://www.interspecies.io/',
  },
  {
    id: 'fab-lab-network',
    name: 'Fab Lab Network',
    nameZh: 'Fab Lab Network',
    isPartner: true,
    logoType: 'public',
    logoPath: '/partner-logos/fab-lab-network.svg',
    region: 'Global · 2,500+ Labs',
    regionZh: '全球 · 2,500+ 实验室',
    shortDesc: 'Global network of digital fabrication laboratories.',
    shortDescZh: '全球数字制造实验室网络。',
    focus: 'Local fabrication, replication, and regional adaptation of open wildlife hardware across Bhutan, Panama, Peru, Seattle, and beyond.',
    focusZh: '在不丹、巴拿马、秘鲁、西雅图等地本地制造、复制并因地制宜改造开源野生动物监测硬件。',
    howTheyUse: {
      devices: [
        'reCamera edge-AI vision cameras & LoRa/Meshtastic relays',
        'GPS Wildlife Trackers & custom 3D-printed field enclosures',
        'Seeed Fusion PCB fabrication for lab-to-field scaling'
      ],
      devicesZh: [
        'reCamera 边缘 AI 视觉相机与 LoRa/Meshtastic 中继节点',
        'GPS 野生动物追踪器与本地 3D 打印野外防护外壳',
        '依托 Seeed Fusion 的实验室原型到小批量 PCB 制造'
      ],
      deployment: 'Mountain corridors in Bhutan, tropical canopies in Panama & Peru, and urban-wild interfaces in Seattle.',
      deploymentZh: '覆盖不丹山地虎道、巴拿马与秘鲁热带林区，以及西雅图城市-野外边缘带。',
      dataCollected: 'Insect biodiversity counts, long-range telemetry coverage maps, and mammalian olfactory sensor readings.',
      dataCollectedZh: '昆虫生物多样性计数、超远距通信覆盖数据以及哺乳动物嗅觉传感读数。'
    },
    status: 'open',
    statusLabel: 'Open to Collaborate',
    statusLabelZh: '欢迎一起做',
    website: 'https://fabfoundation.org/',
  },
  {
    id: 'dina-lab',
    name: 'Dina Lab',
    nameZh: 'Dina Lab',
    isPartner: true,
    logoType: 'asset',
    logoKey: 'dina-lab',
    region: 'Panama City, Panama',
    regionZh: '巴拿马 · 巴拿马城',
    shortDesc: 'Creator of the Mothbox open-source insect trap cam.',
    shortDescZh: 'Mothbox 开源昆虫诱捕摄像头创建者。',
    focus: 'Low-cost, open-source biodiversity hardware for nocturnal insect monitoring and modular Open Datalogger field replication.',
    focusZh: '面向夜行昆虫生物多样性监测的低成本开源硬件，以及模块化 Open Datalogger 野外复制套件。',
    howTheyUse: {
      devices: [
        'Mothbox open-source trap camera + reCamera edge AI',
        'LoRa low-power wireless return modules',
        'Solar + weatherproof field enclosures'
      ],
      devicesZh: [
        'Mothbox 开源昆虫诱捕相机 + reCamera 边缘 AI 模块',
        'LoRa 低功耗无线数据回传模块',
        '太阳能供电与防雨防潮野外外壳'
      ],
      deployment: 'Tropical forests of Panama, with replication kits expanding to Peru FabLab and Yellowstone.',
      deploymentZh: '部署于巴拿马热带森林，并正在通过复制包扩展至秘鲁 FabLab 与美国黄石公园。',
      dataCollected: 'Automated nightly moth & insect photography, on-device species counts, and biodiversity indices.',
      dataCollectedZh: '夜间自动蛾类与昆虫高清图像、端侧物种识别计数与生物多样性变化指标。'
    },
    status: 'active',
    statusLabel: 'In Progress',
    statusLabelZh: '正在进行',
    website: 'https://mothbox.org/',
  },
  {
    id: 'tnc-hong-kong',
    name: 'The Nature Conservancy (TNC) Hong Kong',
    nameZh: '大自然保护协会（TNC）香港',
    isPartner: false,
    logoType: 'initials',
    initials: 'TNC',
    region: 'Hong Kong, China',
    regionZh: '中国 · 香港',
    shortDesc: 'Coastal wetland restoration and continuous ecological evidence monitoring in Deep Bay.',
    shortDescZh: '香港后海湾潮汐湿地生态修复与连续环境证据监测。',
    focus: 'Turning dynamic tidal gei wai shrimp-pond restoration into continuous, measurable ecological evidence for migratory birds and horseshoe crabs.',
    focusZh: '将后海湾传统基围潮汐湿地的修复过程转化为连续可追踪的生态证据，服务候鸟与马蹄蟹栖息地恢复。',
    howTheyUse: {
      devices: [
        'SenseCAP 4G Data Logger (cellular telemetry hub)',
        'SenseCAP S700-C 7-in-1 Weather Station',
        'Corrosion-resistant water-quality sensor array (salinity, DO, turbidity, pH, temp)'
      ],
      devicesZh: [
        'SenseCAP 4G Data Logger 数据采集与蜂窝回传枢纽',
        'SenseCAP S700-C 七合一气象传感器',
        '抗腐蚀水质传感器阵列（盐度、溶解氧、浊度、pH、水温）'
      ],
      deployment: 'Tidal gei wai wetland ponds across Deep Bay, Hong Kong (Phase 1 running 24/7; Phase 2 adding reCamera avian monitoring).',
      deploymentZh: '部署于香港后海湾潮汐基围湿地（一期 24/7 连续运行中；二期规划引入 reCamera 自动鸟类观测）。',
      dataCollected: 'Continuous tidal water-quality time series paired with hyper-local weather context.',
      dataCollectedZh: '连续潮汐水质时间序列数据与同步微气象环境背景数据。'
    },
    status: 'active',
    statusLabel: 'In Progress',
    statusLabelZh: '正在进行',
    website: 'https://www.tnc.org.hk/',
  },
  {
    id: 'tianjin-agricultural-university',
    name: 'Tianjin Agricultural University',
    nameZh: '天津农学院水产学院',
    isPartner: false,
    logoType: 'initials',
    initials: 'TJAU',
    region: 'Tianjin, China',
    regionZh: '中国 · 天津',
    shortDesc: 'Edge-AI computer vision for aquatic animal behavior and welfare research.',
    shortDescZh: '基于边缘 AI 计算机视觉的水生动物行为与福利研究。',
    focus: 'Non-invasive automated detection of aggressive behavior in redclaw crayfish using on-device YOLO inference.',
    focusZh: '利用端侧 YOLO 推理无侵入自动监测红螯螯虾的攻击与互动行为，探索水产行为学智能分析。',
    howTheyUse: {
      devices: [
        'reCamera open-source Linux edge-AI camera',
        'Custom underwater/overhead tank rig + on-device YOLO model'
      ],
      devicesZh: [
        'reCamera 开源 Linux 边缘 AI 摄像头',
        '定制养殖池观测支架与端侧 YOLO 行为识别模型'
      ],
      deployment: 'Controlled aquaculture research tanks at College of Fisheries, Tianjin Agricultural University.',
      deploymentZh: '部署于天津农学院水产学院受控水产行为研究实验池。',
      dataCollected: '2,000+ labeled crayfish behavior frames and continuous interaction event logs.',
      dataCollectedZh: '已采集 2,000+ 张标注行为图像及连续攻击/互动事件日志。'
    },
    status: 'completed',
    statusLabel: 'Completed Phase 1',
    statusLabelZh: '已完成一期',
    website: 'https://www.seeedstudio.com/blog/2026/09/02/when-ai-meets-aquaculture-teaching-a-camera-to-read-crayfish-behavior/',
  },
  {
    id: 'lifescience-zoo-india',
    name: 'LifeScience Zoo Initiative',
    nameZh: 'LifeScience 动物园试点团队',
    isPartner: false,
    logoType: 'initials',
    initials: 'LSZ',
    region: 'India',
    regionZh: '印度',
    shortDesc: 'Multi-species zoo monitoring combined with an on-site Fab Lab for iterative hardware building.',
    shortDescZh: '融合园内 Fab Lab 的多物种动物园智能监测与共创试点。',
    focus: 'Empowering zoo biologists and keepers to build, customize, and iterate their own multi-modal animal welfare monitoring tools.',
    focusZh: '赋能动物园研究者与饲养员自行搭建和迭代多模态动物福利监测设备，探索从保护区到动物园的复制路径。',
    howTheyUse: {
      devices: [
        'reCamera vision nodes & acoustic sensor modules',
        'GPS/indoor movement trackers',
        'SenseCAP Weather Station + in-zoo Fab Lab kit'
      ],
      devicesZh: [
        'reCamera 视觉节点与声学传感模块',
        '活动追踪模块',
        'SenseCAP 气象站与园内 Fab Lab 制造套件'
      ],
      deployment: 'Planned multi-enclosure zoo pilot in India.',
      deploymentZh: '计划于印度开展的多展区动物园联合试点。',
      dataCollected: 'Enclosure microclimate, vocal activity, and non-invasive behavioral welfare indicators.',
      dataCollectedZh: '展区微气候、声学活动特征与无侵入行为福利指标。'
    },
    status: 'open',
    statusLabel: 'Open to Collaborate',
    statusLabelZh: '欢迎一起做',
    website: '',
  }
];

export const ORG_BY_ID = Object.fromEntries(ORGANIZATIONS.map(o => [o.id, o]));

export const ORG_STATUS_BADGES = {
  // tone: the shared status colour (green = done/deployed, amber = in progress, grey = open to collaborate)
  completed: { en: 'Completed', zh: '已完成', tone: 'active', color: '#00936d', bg: '#e6f5ef' },
  active:    { en: 'In Progress', zh: '正在进行', tone: 'open', color: '#5c8a0e', bg: '#f1f8e4' },
  open:      { en: 'Open to Collaborate', zh: '欢迎一起做', tone: 'planned', color: '#b4690e', bg: '#fef5e7' },
};
