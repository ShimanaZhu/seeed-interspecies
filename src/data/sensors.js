// A configuration belongs to one specific project. Keep its status and image in projects.js.
export const SENSOR_TYPES = [
  { id: 'vision', en: 'Vision', zh: '视觉' },
  { id: 'audio', en: 'Acoustics', zh: '声学' },
  { id: 'environment', en: 'Weather & water', zh: '气象与水质' },
  { id: 'tracking', en: 'Location', zh: '定位' },
  { id: 'gas', en: 'Gas', zh: '气体' },
];

export const SENSOR_CONFIGS = [
  {
    project: 'tnc', types: ['environment'],
    title: 'What changes in a tidal pond after a storm?',
    titleZh: '暴雨后，潮汐虾塘的水质怎么变？',
    kit: 'SenseCAP 4G Data Logger + S700-C weather station + water probes',
    kitZh: 'SenseCAP 4G 记录仪 + S700-C 气象站 + 水质探头',
    note: 'Match weather records with salinity, dissolved oxygen, turbidity, pH and water temperature by time. Check probe readings against a reference before comparing ponds.',
    noteZh: '按时间对齐气象记录和盐度、溶解氧、浊度、pH、水温读数。比较不同池塘前，先用参考值核对各探头的读数。',
  },
  {
    project: 'buzzcam', types: ['audio', 'environment'],
    title: 'When can you hear bumblebee wingbeats?',
    titleZh: '什么时候能听见熊蜂振翅？',
    kit: 'BuzzCam stereo microphones + SenseCAP temperature, humidity and light sensors',
    kitZh: 'BuzzCam 立体声麦克风阵列 + SenseCAP 温湿度与光照传感器',
    note: 'Synchronize the recorder and the environmental sensors. Save a short background clip to help reviewers separate wind noise from possible wingbeats.',
    noteZh: '先校准录音设备和环境传感器的时钟。保留一段现场背景音，方便复听时区分风声和疑似振翅声。',
  },
  {
    project: 'crayfish', types: ['vision'],
    title: 'Which frames show an aggressive posture?',
    titleZh: '哪些画面拍到了小龙虾的攻击姿态？',
    kit: 'reCamera + overhead mount + steady lighting',
    kitZh: 'reCamera + 顶部观测支架 + 稳定补光',
    note: 'Keep the camera angle fixed and label a small set of frames by hand. Compare the model’s detections with your labels, including frames with reflections.',
    noteZh: '固定相机角度，手动标注一小批画面，再与模型识别结果逐帧核对。记得加入带有水面反光的样本。',
  },
  {
    project: 'mothbox-panama', types: ['vision'],
    title: 'Can this camera resolve a moth’s wing markings?',
    titleZh: '相机能拍清飞蛾的翅纹吗？',
    kit: 'Mothbox trial with reCamera Pro and LED lighting',
    kitZh: 'Mothbox 试验配置 · reCamera Pro + LED 灯带',
    note: 'The 8 MP prototype detected moths but missed the detail needed for analysis. Compare sample images at the intended working distance before choosing a camera.',
    noteZh: '8MP 原型能检测到飞蛾，画面细节却达不到研究要求。选型前，先在预计拍摄距离下比较样片的清晰度。',
  },
  {
    project: 'collarid', types: ['tracking'],
    title: 'Can a mobile tracker report to a fixed station?',
    titleZh: '移动设备的位置能传回固定站点吗？',
    kit: 'Proposed CollarID GPS board + Meshtastic radio + reCamera station',
    kitZh: '拟用 CollarID GPS 主板 + Meshtastic 通信模块 + reCamera 站点',
    note: 'Test with a person carrying the device on a known route. Compare timestamps and gaps in the logs. Keep exact coordinates private.',
    noteZh: '先由人携带设备走一段已知路线，对比两端的时间戳，标记漏报的时段。精确坐标仅在本地核对。',
  },
  {
    project: 'olfactory', types: ['gas'],
    title: 'Can a sensor record repeatable changes in odor?',
    titleZh: '传感器能稳定记录气味变化吗？',
    kit: 'Custom VOC module + Open Datalogger over I2C or UART',
    kitZh: '定制挥发性有机物（VOC）模块 + Open Datalogger 的 I2C 或 UART 接口',
    note: 'The module is under evaluation. Record background readings alongside each trial to check drift before interpreting changes in the signal.',
    noteZh: '模块仍在评估中。每次试验都保留一组背景读数，先检查传感器漂移，再分析信号变化。',
  },
];

// Sensor library: four sensing dimensions, each shown with its S2110 pod configuration (pod = POD_CONFIGS id
// in hardware.js). Copy approved 2026-12; keep zh and en in step.
export const SENSOR_DIMENSIONS = [
  {
    id: 'terrestrial-acoustics', pod: 'acoustic',
    title: { en: 'Terrestrial acoustics', zh: '陆地声学' },
    observes: { en: 'Calls of birds, frogs and bats, including bat ultrasound', zh: '鸟、蛙、蝙蝠叫声，含蝙蝠超声' },
    config: { en: 'Acoustic configuration', zh: '声学配置' },
    host: { en: 'Base or Pro; the base NPU recognises target calls on site, keeps only valid clips and sends species events', zh: '基础版或 Pro 版；底座 NPU 现场识别目标叫声，只存有效片段，只发物种事件' },
    ecosystem: { en: 'SenseCAP P1-Pro ridge relay; reComputer RK3576 edge hub', zh: 'SenseCAP P1-Pro 山脊中继；reComputer RK3576 边缘汇聚基站' },
  },
  {
    id: 'underwater-acoustics', pod: 'hydro',
    title: { en: 'Underwater acoustics and ultrasound', zh: '水下声学与超声' },
    observes: { en: 'Orca and dolphin calls, whistles and echolocation', zh: '虎鲸、海豚的叫声、哨音和回声定位' },
    config: { en: 'Hydroacoustic configuration; the signal is digitised in a waterproof pod next to the hydrophone and the WE2 chip recognises cetacean events', zh: '水声配置；信号在水听器旁的防水舱内数字化，WE2 芯片识别鲸豚事件' },
    host: { en: 'Base, with external power through the S2110 power configuration', zh: '基础版，外部供电经 S2110 电源配置' },
    ecosystem: { en: 'SenseCAP P1-Pro; reComputer RK3576', zh: 'SenseCAP P1-Pro；reComputer RK3576' },
  },
  {
    id: 'camera-capture', pod: 'vision',
    title: { en: 'Camera capture', zh: '视觉抓拍' },
    observes: { en: 'Mammals and poachers, with infrared fill light for night shots', zh: '哺乳动物、盗猎人员，红外补光夜拍' },
    config: { en: 'Vision configuration; infrared trigger → WE2 recognition → capture; the Grove Vision AI V2 camera module also works', zh: '视觉配置；红外感应 → WE2 识别 → 抓拍；也可用 Grove Vision AI V2 摄像头模块' },
    host: { en: 'Pro in the field (built-in solar, battery and GPS)', zh: '野外用 Pro 版（自带太阳能、电池和 GPS）' },
    ecosystem: { en: 'reCamera (all-day video AI where mains or large solar is available); SenseCAP P1-Pro; reComputer RK3576', zh: 'reCamera（有市电或大太阳能处做全天视频 AI）；SenseCAP P1-Pro；reComputer RK3576' },
  },
  {
    id: 'weather-water', pod: 'power',
    title: { en: 'Weather and water quality', zh: '气象与水质' },
    observes: { en: 'Weather, soil and water quality (dissolved oxygen, pH, salinity) on a schedule; no AI needed, readings are reported directly', zh: '气象、土壤、水质（溶解氧、pH、盐度），定时采集，无需 AI，直接上报' },
    config: { en: 'Power configuration, for 12 V supply and RS485 probes; water-quality probes and weather stations usually need 12 V input', zh: '电源配置，接 12 V 供电和 RS485 探头；水质探头和气象站一般需 12 V 输入' },
    host: { en: 'Base or Pro', zh: '基础版或 Pro 版' },
    ecosystem: { en: 'SenseCAP S2100 data logger (primary battery, for shaded and very cold sites); SenseCAP P1-Pro; reComputer RK3576', zh: 'SenseCAP S2100 数据记录器（一次性电池，用于背阴和严寒点位）；SenseCAP P1-Pro；reComputer RK3576' },
  },
];

export const DIMENSION_FIELDS = [
  { key: 'observes', en: 'Observes', zh: '观测' },
  { key: 'config', en: 'Configuration', zh: '配置' },
  { key: 'host', en: 'Host', zh: '主机' },
  { key: 'ecosystem', en: 'Ecosystem devices (partial)', zh: '生态设备（部分）' },
];

export const CONNECT_STEPS = [
  {
    title: { en: 'Check interface and power', zh: '看接口和供电' },
    body: { en: 'I2C and USB sensors go to the base\'s waterproof USB-C and I2C; RS485 probes and anything that needs 12 V connect through the S2110 power configuration.', zh: 'I2C、USB 传感器接底座的防水 USB-C 和 I2C；RS485 探头和需要 12 V 的设备经 S2110 电源配置接入。' },
  },
  {
    title: { en: 'Pick a pod', zh: '选扩展舱' },
    body: { en: 'choose the vision, acoustic, hydroacoustic or power configuration for what you observe; it is recognised when plugged into the base.', zh: '按观测类型选视觉、声学、水声或电源配置，插上底座自动识别。' },
  },
  {
    title: { en: 'Complete the link', zh: '补全链路' },
    body: { en: 'add an S2100 at shaded or very cold sites, a P1-Pro relay to cross valleys, and a reComputer RK3576 to gather sites and connect external platforms.', zh: '背阴或严寒点位加 S2100，跨山谷加 P1-Pro 中继，多点汇聚和平台对接用 reComputer RK3576。' },
  },
  {
    title: { en: 'Export', zh: '导出' },
    body: { en: 'export to Darwin Core, with connectors for EarthRanger and SMART.', zh: '导出 Darwin Core，可对接 EarthRanger 和 SMART。' },
  },
];
