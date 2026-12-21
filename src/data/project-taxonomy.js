// A species filter groups research subjects, including habitat beneficiaries.
// It does not imply that a live feed exists or directly detects those species.
export const SPECIES = {
  birds: { en: 'Birds', zh: '鸟类' },
  insects: { en: 'Insects', zh: '昆虫' },
  crustaceans: { en: 'Crustaceans', zh: '甲壳类' },
  'horseshoe-crabs': { en: 'Horseshoe crabs', zh: '鲎（马蹄蟹）' },
  mammals: { en: 'Mammals', zh: '哺乳动物' },
  multispecies: { en: 'Multiple species', zh: '多物种' },
};

export const REGIONS = {
  asia: { en: 'Asia', zh: '亚洲' },
  'north-america': { en: 'North America', zh: '北美洲' },
  'central-america': { en: 'Central America', zh: '中美洲' },
  'south-america': { en: 'South America', zh: '南美洲' },
};

// Keep the original filter IDs in shared links, including the STT audio filter.
export const TECH_LABELS = {
  CV: { en: 'Computer vision', zh: '计算机视觉' },
  STT: { en: 'Acoustic monitoring', zh: '声学监测' },
  VLM: { en: 'Vision-language models', zh: '视觉语言模型' },
  Tracker: { en: 'Tracking', zh: '定位追踪' },
  Environmental: { en: 'Environmental sensing', zh: '环境感知' },
};

// Keys match projects.js. Methods reflect each project's current stage.
// Contributions are suggestions for visitors, not promised work or data access.
export const PROJECT_TAXONOMY = {
  tnc: {
    species: ['birds', 'horseshoe-crabs'], region: 'asia',
    method: {
      en: 'Compare water quality and weather across ponds during tidal exchanges and storms. The first phase measures habitat conditions for migratory birds and horseshoe crabs. Bird counts are part of the second phase.',
      zh: '对照不同池塘在换水和暴雨前后的水质与气象记录。一期关注候鸟和鲎的栖息环境，鸟类计数属于二期工作。',
    },
    contribution: {
      en: 'Share a wetland monitoring protocol. Include how often you sampled and how you recorded water exchanges so others can compare readings.',
      zh: '分享一份湿地监测记录，写明采样间隔和换水时间的记录方法，方便不同团队对照读数。',
    },
  },
  'mothbox-panama': {
    species: ['insects'], region: 'central-america',
    method: {
      en: 'Compare the detail visible on moth wings at the same scale. The original camera resolves 15 pixels per millimetre. The pilot tested whether an 8 MP camera could preserve that detail while running detection on the device.',
      zh: '以原版每毫米 15 像素的标本图为参照，检查 8MP 相机在端侧识别飞蛾时能保留多少翅纹细节。',
    },
    contribution: {
      en: 'Share full-resolution comparison images with the camera model, field of view and measured pixels per millimetre. Include any tests that missed the target.',
      zh: '分享原尺寸对照图，注明相机型号、拍摄范围和实测的每毫米像素数。未达到清晰度要求的测试也欢迎提交。',
    },
  },
  buzzcam: {
    species: ['insects'], region: 'south-america',
    method: {
      en: 'Match stereo audio with field observations of Patagonian bumblebees. Align the recordings with temperature, humidity and light readings to provide context for each wingbeat sample.',
      zh: '将巴塔哥尼亚巨型熊蜂的现场观察与立体声录音配对，再按时间对齐温湿度和光照读数，给每段振翅声补充环境信息。',
    },
    contribution: {
      en: 'Contribute a labelling guide or a short audio sample you can share. Note the time, background noise and whether you saw the bee.',
      zh: '提供标注方法，或一段获准分享的录音。注明录制时间、背景噪声，以及当时是否目视确认了熊蜂。',
    },
  },
  crayfish: {
    species: ['crustaceans'], region: 'asia',
    method: {
      en: 'Film redclaw crayfish from above under steady lighting. Annotate aggressive postures in the images, then run the trained detector on reCamera.',
      zh: '从实验池上方在稳定补光下拍摄红螯螯虾，标注图像中的攻击姿态，再用 reCamera 运行训练好的检测模型。',
    },
    contribution: {
      en: 'Describe how you distinguish contact from aggression. A pair of annotated frames and notes on lighting can help others reproduce the test.',
      zh: '说明如何区分普通接触与攻击动作。可以附一组带标注的对照图和补光条件，帮助其他人复现实验。',
    },
  },
  bhutan: {
    species: ['mammals'], region: 'asia',
    method: {
      en: 'The team is testing relay coverage in mountainous terrain. The proposed system combines GPS tracks with tiger stripe identification from camera images.',
      zh: '团队正在验证山地中继覆盖，计划将 GPS 轨迹与相机拍到的虎纹识别结果结合，用于追踪个体。',
    },
    contribution: {
      en: 'Share a mountain relay test with terrain type, distance and packet loss. Omit exact wildlife locations and tracks.',
      zh: '分享山地中继测试中的地形、距离和丢包率。请隐去野生动物的精确位置和活动轨迹。',
    },
  },
  olfactory: {
    species: ['mammals'], region: 'north-america',
    method: {
      en: 'The team is evaluating how to reproduce a laboratory scent sensor in small batches and connect the gas sensing module to a logger over I2C or UART.',
      zh: '团队正在评估小批量复现嗅觉传感原型的方案，研究如何通过 I2C 或 UART 把气体传感模块接入记录仪。',
    },
    contribution: {
      en: 'Suggest a test for consistency across several sensors. Include the calibration steps and how you record differences between units.',
      zh: '提出一套比较多台传感器读数一致性的测试方法，附上校准步骤和记录个体差异的方式。',
    },
  },
  'mothbox-peru': {
    species: ['insects'], region: 'south-america',
    method: {
      en: 'The Peru pilot would use a high-resolution still camera with timed sleep and solar power. Local teams could repeat moth surveys and repair the equipment on site.',
      zh: '秘鲁团队计划用高分辨率相机定时拍摄蛾类，结合定时休眠和太阳能供电，让当地团队能重复调查并就地维修。',
    },
    contribution: {
      en: 'Propose a local build. Identify parts available nearby, parts that are hard to source and how you would test the camera before deployment.',
      zh: '提出本地复现方案，列出当地易采购和难采购的部件，以及布设前验证相机的方法。',
    },
  },
  'mothbox-yellowstone': {
    species: ['insects'], region: 'north-america',
    method: {
      en: 'The proposed trial would check whether the camera can maintain a consistent sampling interval and image quality in cold weather for comparison with tropical moth surveys.',
      zh: '计划在低温下验证相机能否保持稳定的采样间隔和成像质量，方便与热带地区的蛾类调查对照。',
    },
    contribution: {
      en: 'Suggest a cold-weather test or share a power log with temperatures, wake intervals and the number of usable images.',
      zh: '提出低温测试方案，或分享记录了环境温度、唤醒间隔和可用照片数量的功耗日志。',
    },
  },
  collarid: {
    species: ['multispecies'], region: 'north-america',
    method: {
      en: 'The proposed collar would send GPS readings over Meshtastic. A camera station could independently record the same animal to help match sightings with tracks.',
      zh: '计划让项圈通过 Meshtastic 发送 GPS 记录，再用相机站的个体识别结果核对同一动物的观测记录和轨迹。',
    },
    contribution: {
      en: 'Propose a bench test for the first prototype. Describe how you would compare battery life at different reporting intervals.',
      zh: '为首批样机设计台架测试，说明如何比较不同上报间隔下的续航表现。',
    },
  },
  lifescience: {
    species: ['multispecies'], region: 'asia',
    method: {
      en: 'The proposed zoo pilot would pair camera and audio records with local weather. Each exhibit team could adapt the equipment in the on-site Fab Lab.',
      zh: '试点计划把展区影像、声音与本地气象记录配对。各展区团队可以在园内 Fab Lab 根据观察对象调整设备。',
    },
    contribution: {
      en: 'Describe one behaviour your team wants to observe, when it occurs and which signal you could record without disturbing the animals.',
      zh: '介绍团队想观察的一种行为、它通常发生的时段，以及在不打扰动物的情况下可以记录的信号。',
    },
  },
};

export const CONTRIBUTION_ACTIONS = {
  active: { en: 'Share field notes', zh: '分享实测记录' },
  open: { en: 'Propose a test', zh: '提出测试方案' },
  planned: { en: 'Propose a collaboration', zh: '发起合作' },
  review: { en: 'Share comparison results', zh: '分享对照结果' },
};
