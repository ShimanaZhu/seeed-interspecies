/**
 * Open Datalogger hardware facts (Home + Hardware page).
 * Source: internal plan "跨物种 Open Datalogger 方案" v28 (2026-12-18). Public copy is qualitative only:
 * performance figures in that plan are design values not yet measured on prototypes, so none are shown here.
 * DEMO_IDEAS    — four design points (header callouts on the forest-trail render; home step 01)
 * FAMILY        — the devices that make up a deployment
 * CHOOSE        — which device to use where
 * SENSING       — four sensing dimensions
 * POD_CONFIGS   — S2110 expansion pod configurations, left to right on the render
 * SCENES        — four deployment scenes; markers are % positions on the 1:1 renders
 * LINKS / ROLES / STEPS — transmission, network roles, install-to-data steps
 * LINEAGE       — open-source projects we learn from and data standards we follow
 * AVAILABLE_NOW — modules and kits being worked on now (shown as "Working On Now")
 * COMING_NEXT   — work in progress
 */
export const DEMO_IDEAS = [
  {
    tag: 'Idea 1',
    part: { en: 'Low power', zh: '低功耗' },
    title: 'Microamp-level sleep with three-stage wake-up: a physical trigger, an on-device AI check, then capture and report, so false triggers do not drain the battery',
    titleZh: '微安级休眠，三级唤醒：物理触发 → 端侧 AI 复核 → 确认后抓拍上报，减少误触发耗电',
  },
  {
    tag: 'Idea 2',
    part: { en: 'On-device screening', zh: '端侧筛选' },
    title: 'The built-in NPU filters background noise and the pod’s WE2 chip screens out wind-triggered empty frames, so only valid events are stored and sent',
    titleZh: '底座内置 NPU 过滤环境杂音，扩展舱的 WE2 芯片筛掉风吹草动造成的空拍，只存只传有效事件',
  },
  {
    tag: 'Idea 3',
    part: { en: 'Long range + fast close range', zh: '远近双速' },
    title: 'One LR2021 radio covers both range and speed: LoRa carries alerts across valleys, a direct satellite link backs up sites without a base station, and 2.4 GHz pulls full images and audio when a person or drone comes close',
    titleZh: '一颗 LR2021 兼顾远近：跨山谷用 LoRa 传告警，无基站时直连卫星；人或无人机靠近时切到 2.4 GHz 高速取回原图与录音',
  },
  {
    tag: 'Idea 4',
    part: { en: 'Easy field upkeep', zh: '易运维' },
    title: 'Upkeep without opening the case: wake by NFC, push sampling plans and models over Bluetooth, collect by hand or drone, and export in formats research databases accept',
    titleZh: '不开盖运维：手机 NFC 唤醒、蓝牙下发采样计划与模型，手持或无人机近距收数，导出格式对齐科研数据库',
  },
];

// kind: 'od' = Open Datalogger hardware in design; 'seeed' = existing Seeed device it works with.
export const FAMILY = [
  {
    id: 'base', kind: 'od', imgKey: 'od-base',
    name: { en: 'Open Datalogger Base', zh: 'Open Datalogger 基础版' },
    desc: { en: 'Single-point collection. Hosts expansion pods. With a directional antenna it becomes a handheld or drone-mounted data collector.', zh: '单点采集；挂扩展舱的主机；换定向天线后手持或挂无人机收数。' },
    caption: { en: 'Structural design draft', zh: '结构设计示意' },
  },
  {
    id: 'pro', kind: 'od', imgKey: 'od-pro-tree',
    name: { en: 'Open Datalogger Pro', zh: 'Open Datalogger Pro 版' },
    desc: { en: 'The same core with built-in solar power, battery and GPS: a standalone station that needs no external power supply.', zh: '同一核心，自带太阳能、电池和 GPS，不外接电源的一体站。' },
    caption: { en: 'Mounted high on a trunk (1:1 render)', zh: '树干高处布设示意（1:1 渲染）' },
  },
  {
    id: 'pod', kind: 'od', imgKey: 'od-s2110',
    name: { en: 'S2110 expansion pod', zh: 'S2110 扩展舱' },
    desc: { en: 'One waterproof enclosure in four configurations: vision, acoustic, hydroacoustic and power. Plug it into the base and it reports its identity and calibration automatically.', zh: '同一防水外壳支持视觉、声学、水声、电源四种配置；插上底座即自动识别身份并同步校准参数。' },
  },
  {
    id: 'p1pro', kind: 'seeed', imgKey: 'od-p1pro',
    name: { en: 'SenseCAP P1-Pro ridge radio relay', zh: 'SenseCAP P1-Pro 山脊无线中继' },
    desc: { en: 'Off-the-shelf solar node with relay firmware. Placed on a ridge, it listens all day and forwards LoRa signals.', zh: '现货太阳能节点，只刷固件。放在山脊，全天监听并转发 LoRa 信号。' },
  },
  {
    id: 's2100', kind: 'seeed', imgKey: 'od-s2100',
    name: { en: 'SenseCAP S2100 data logger', zh: 'SenseCAP S2100 数据记录器' },
    desc: { en: 'Runs on a primary battery and connects industrial probes. For sites with no sunlight or extreme cold.', zh: '一次性电池供电，接工业探头。用于无光照和极寒点位。' },
  },
  {
    id: 'recamera', kind: 'seeed', imgKey: 'od-recamera',
    name: { en: 'reCamera', zh: 'reCamera' },
    desc: { en: 'Round-the-clock video AI where mains power or a large solar supply is available.', zh: '有市电或大太阳能处，做 24 小时视频 AI。' },
  },
  {
    id: 'rk3576', kind: 'seeed', imgKey: 'od-rk3576',
    name: { en: 'reComputer RK3576 edge base station', zh: 'reComputer RK3576 边缘汇聚基站' },
    desc: { en: 'Aggregates all data, re-checks events with open-source models, and connects to external platforms.', zh: '汇聚数据，运行开源模型复核，对接外部平台。' },
  },
];

export const CHOOSE = [
  { site: { en: 'No sunlight, extreme cold, industrial probes', zh: '无光照、极寒、工业探头' }, pick: { en: 'S2100', zh: 'S2100' } },
  { site: { en: 'Lightweight single point, or mobile data collection', zh: '轻量单点采集，或移动收数' }, pick: { en: 'Open Datalogger Base', zh: '基础版' } },
  { site: { en: 'Sunny ridge, signal relay only', zh: '向阳山脊，只做信号接力' }, pick: { en: 'P1-Pro relay', zh: 'P1-Pro 中继' } },
  { site: { en: 'Sunny site: recognition, image transfer, intermittent capture', zh: '向阳站点，识别、传图、间歇抓拍' }, pick: { en: 'Open Datalogger Pro', zh: 'Pro 版' } },
  { site: { en: 'Continuous all-day collection, or 12/24 V industrial probes', zh: '全天连续采集，或 12/24 V 工业重探头' }, pick: { en: 'Base or Pro + S2110 power configuration + external 12/24 V solar box', zh: '基础版或 Pro 版 + S2110 电源配置 + 外置 12/24 V 太阳能箱' } },
];

export const SENSING = [
  {
    id: 'land-acoustic',
    title: { en: 'Terrestrial acoustics', zh: '陆地声学' },
    what: { en: 'Calls of birds, frogs and bats, including bat ultrasound', zh: '鸟、蛙、蝙蝠的叫声，包括蝙蝠超声' },
    screen: { en: 'The base’s NPU recognises target calls, keeps only valid clips and sends species events', zh: '底座 NPU 识别目标叫声，只存有效片段，只发物种事件' },
    hw: { en: 'Base or Pro on its own; add the S2110 acoustic configuration (24-bit ADC + windscreen) for high fidelity and ultrasound', zh: '基础版或 Pro 版单机；高保真与超声加 S2110 声学配置（24-bit 模数转换 + 防风麦克风罩）' },
  },
  {
    id: 'hydroacoustic',
    title: { en: 'Underwater acoustics and ultrasound', zh: '水下声学与超声' },
    what: { en: 'Orca and dolphin calls, whistles and echolocation', zh: '虎鲸、海豚的叫声、哨音和回声定位' },
    screen: { en: 'The signal is digitised in a waterproof pod next to the hydrophone; the pod’s WE2 chip recognises cetacean events', zh: '信号在水听器旁的防水舱内数字化，扩展舱的 WE2 芯片识别鲸豚事件' },
    hw: { en: 'Commercial piezo hydrophone + S2110 hydroacoustic configuration + Base, with an external solar box', zh: '商用压电水听器 + S2110 水声配置 + 基础版，配外置太阳能箱' },
  },
  {
    id: 'vision',
    title: { en: 'Camera capture', zh: '视觉抓拍' },
    what: { en: 'Mammals and poachers, with infrared fill light for night shots', zh: '哺乳动物、盗猎人员，红外补光夜拍' },
    screen: { en: 'Infrared trigger → WE2 recognition → capture, so frames triggered by wind and moving grass are filtered out', zh: '红外感应 → WE2 识别 → 抓拍，过滤风吹草动造成的空拍' },
    hw: { en: 'In the field: S2110 vision configuration + Pro, mounted separately. With mains power: reCamera', zh: '野外：S2110 视觉配置 + Pro 版，分体安装。有市电：reCamera' },
  },
  {
    id: 'weather-water',
    title: { en: 'Weather and water quality', zh: '气象与水质' },
    what: { en: 'Weather, soil and water quality (dissolved oxygen, pH, salinity) on a schedule', zh: '气象、土壤、水质（溶解氧、pH、盐度），定时采集' },
    screen: { en: 'No AI needed; readings are reported directly', zh: '无需 AI，直接上报' },
    hw: { en: 'Standard probes: S2100 + SenseCAP weather station and soil probes. Non-standard research probes connect through the S2110 power configuration, with no change to the base firmware', zh: '标准探头：S2100 + SenseCAP 气象站、土壤探头。非标科研探头经 S2110 电源配置转换后接底座，底座固件不改' },
  },
];

export const POD_CONFIGS = [
  { en: 'Power', zh: '电源配置' },
  { en: 'Vision', zh: '视觉配置' },
  { en: 'Acoustic', zh: '声学配置' },
  { en: 'Hydroacoustic', zh: '水声配置' },
];

// Marker positions: anchor pixels from the Blender render metadata (1500 × 860) as percentages.
const at = (x, y) => ({ x: +(x / 15).toFixed(1), y: +(y / 8.6).toFixed(1) });

export const SCENES = [
  {
    id: 'forest-trail', imgKey: 'od-scene-forest',
    title: { en: 'Forest wildlife trail', zh: '深山兽道' },
    setup: { en: 'Open Datalogger Pro', zh: 'Pro 版' },
    markers: [
      { ...at(953, 350), en: 'Pro unit high on the trunk, solar panel facing the sky', zh: 'Pro 版主机抱在树干高处，太阳能板朝天' },
      { ...at(883, 501), en: 'S2110 vision configuration, cabled down to trail height', zh: 'S2110 视觉配置，用线缆放到兽道高度' },
      { ...at(1038, 580), en: 'S2110 acoustic configuration (optional)', zh: 'S2110 声学配置（可选）' },
      { ...at(400, 304), en: 'P1-Pro relay on the ridge', zh: '山脊上的 P1-Pro 中继' },
      { ...at(586, 514), en: 'Drone collecting images at close range', zh: '无人机近距收走原图' },
    ],
    notes: [
      { en: 'Built-in solar and battery keep the Pro running with no external power box.', zh: 'Pro 版自带太阳能与电池即可自持，不用外拉电源箱。' },
      { en: 'Alerts hop through the ridge relay to the base station; a drone collects the full-resolution images up close.', zh: '告警经山脊中继送回基站，完整原图由无人机近距收走。' },
    ],
  },
  {
    id: 'coastal-hydro', imgKey: 'od-scene-coast',
    title: { en: 'Coastal whale and dolphin acoustics', zh: '海岸鲸豚水声' },
    setup: { en: 'Open Datalogger Base + external solar box', zh: '基础版 + 外置太阳能箱' },
    markers: [
      { ...at(491, 209), en: 'External 24 V solar box', zh: '外置 24 V 太阳能箱' },
      { ...at(669, 407), en: 'S2110 power configuration', zh: 'S2110 电源配置' },
      { ...at(840, 362), en: 'Open Datalogger Base', zh: 'Open Datalogger 基础版' },
      { ...at(1026, 435), en: 'S2110 hydroacoustic configuration', zh: 'S2110 水声配置' },
      { ...at(959, 698), en: 'Hydrophone', zh: '水听器' },
    ],
    notes: [
      { en: 'Continuous underwater recording needs more power than the Pro’s built-in solar provides, so an external 24 V solar box feeds it through the S2110 power configuration, which steps the voltage down; 24 V never enters the base.', zh: '连续水声监测功耗较高，改由外置 24 V 太阳能箱经 S2110 电源配置降压供电，24 V 不进底座。' },
      { en: 'If external power fails, the base’s small battery sends a power-loss alert.', zh: '外电中断时，底座小电池发断电告警。' },
      { en: 'Cetacean events go out over LoRa or satellite; a patrol boat collects the raw recordings when it comes close.', zh: '鲸豚事件经 LoRa 或卫星发出；巡逻船靠近时收走原始录音。' },
    ],
  },
  {
    id: 'wetland', imgKey: 'od-scene-wetland',
    title: { en: 'Wetlands, aquaculture and zoos', zh: '湿地、水产、动物园' },
    setup: { en: 'Existing Seeed devices', zh: '现有产品组合' },
    markers: [
      { ...at(485, 209), en: 'Solar power', zh: '太阳能电源' },
      { ...at(700, 405), en: 'reCamera, continuous video', zh: 'reCamera 连续视频' },
      { ...at(839, 399), en: 'reComputer RK3576 base station', zh: 'reComputer RK3576 基站' },
      { ...at(1037, 439), en: 'SenseCAP S2100', zh: 'SenseCAP S2100' },
      { ...at(1023, 697), en: 'Dissolved-oxygen probe', zh: '溶解氧探头' },
    ],
    notes: [
      { en: 'Where mains or large solar power is available, the existing reCamera runs continuous video analysis and an S2100 reads the dissolved-oxygen probe; no new base is needed.', zh: '有市电或大太阳能时，直接用现有 reCamera 做全天视频分析，S2100 采集溶解氧，不需要新底座。' },
      { en: 'reCamera connects over Ethernet or Wi-Fi and S2100 over LoRa; both feed the RK3576 base station, then EarthRanger or an operations dashboard.', zh: 'reCamera 走网线或 Wi-Fi，S2100 走 LoRa，汇聚到 RK3576 基站，进 EarthRanger 或业务看板。' },
    ],
  },
  {
    id: 'cold-forest', imgKey: 'od-scene-cold',
    title: { en: 'Cold forests and university field stations', zh: '极寒林下与高校科研站' },
    setup: { en: 'S2100 + Open Datalogger Base', zh: 'S2100 + 基础版' },
    markers: [
      { ...at(416, 520), en: 'SenseCAP S2100 on a primary battery', zh: 'SenseCAP S2100，一次性电池' },
      { ...at(577, 686), en: 'Soil probe', zh: '土壤探头' },
      { ...at(628, 302), en: 'P1-Pro relay on the ridge', zh: '山脊上的 P1-Pro 中继' },
      { ...at(988, 235), en: 'External 12/24 V solar box', zh: '外置 12/24 V 太阳能箱' },
      { ...at(859, 470), en: 'S2110 power configuration (protocol conversion)', zh: 'S2110 电源配置（协议转换）' },
      { ...at(714, 544), en: 'Open Datalogger Base', zh: 'Open Datalogger 基础版' },
      { ...at(1077, 572), en: 'Non-standard research probe', zh: '非标科研探头' },
    ],
    notes: [
      { en: 'Shaded, sub-zero sites use primary-battery S2100 nodes.', zh: '背阴和严寒点位用一次性电池供电的 S2100。' },
      { en: 'Non-standard research probes connect to the Base, powered by an external solar box, through the S2110 power configuration, which converts the protocol; the base firmware stays unchanged.', zh: '非标科研探头接基础版，由外置太阳能箱供电，经 S2110 电源配置完成协议转换，底座固件不用改。' },
      { en: 'Everything reports to the ridge relay, which holds downlink settings for the S2100.', zh: '都上报到山脊的 P1-Pro 中继，中继替 S2100 暂存下行参数。' },
    ],
  },
];

export const LINKS = [
  { link: { en: 'Long-range LoRa', zh: '远距 LoRa' }, reach: { en: 'Across valleys', zh: '跨山谷' }, carries: { en: 'Alerts, recognition results, sensor readings', zh: '告警、识别结果、传感器数值' } },
  { link: { en: 'Close-range high speed (2.4 GHz FLRC)', zh: '近距高速（2.4 GHz FLRC）' }, reach: { en: 'When a person or drone comes close', zh: '人或无人机靠近时' }, carries: { en: 'Full-resolution images, recordings, firmware and AI models', zh: '原图、录音、固件和 AI 模型' } },
  { link: { en: 'Direct to satellite', zh: '卫星直连' }, reach: { en: 'No ground base station needed', zh: '无需地面基站' }, carries: { en: 'Heartbeats and critical alerts', zh: '生存心跳与关键告警' } },
];

export const ROLES = [
  { name: { en: 'P1-Pro relay', zh: 'P1-Pro 中继' }, desc: { en: 'On a sunny ridge or tower top; listens all day, forwards traffic and holds downlink settings for S2100 nodes.', zh: '向阳山脊或塔顶，全天监听并转发；替 S2100 暂存下行参数。' } },
  { name: { en: 'S2100 sleeping node', zh: 'S2100 休眠节点' }, desc: { en: 'Wakes on schedule to report and opens a short receive window to pick up settings. Does not relay.', zh: '定时醒来上报，开短接收窗取走参数。不做转发。' } },
  { name: { en: 'Handheld or drone collection', zh: '手持或无人机收数' }, desc: { en: 'A Base with a 2.4 GHz directional antenna collects images and recordings when it comes close to a node.', zh: '基础版换 2.4 GHz 定向天线，靠近节点时收走原图和录音。' } },
  { name: { en: 'RK3576 base station', zh: 'RK3576 基站' }, desc: { en: 'Aggregates all data, re-checks with open-source models and outputs to external platforms.', zh: '汇聚全部数据，运行开源模型复核，输出到外部平台。' } },
];

export const STEPS = [
  { title: { en: 'Configure', zh: '配置' }, desc: { en: 'Plug a pod into the base and it reports its identity and calibration. Wake it with a phone over NFC and send the sampling plan and model over Bluetooth, without opening the case.', zh: '扩展舱插上底座后自报身份和校准参数；手机 NFC 唤醒，蓝牙下发采样计划和模型，不开盖。' } },
  { title: { en: 'Deploy', zh: '布设' }, desc: { en: 'P1-Pro relay up high, the base and pods at monitoring points, S2100 where there is no sunlight or extreme cold.', zh: '高处放 P1-Pro 中继，监测点放底座和扩展舱，无光照或极寒处放 S2100。' } },
  { title: { en: 'Run', zh: '运行' }, desc: { en: 'Sleeps until an event occurs. As the battery runs low it captures less often, then switches off high-power peripherals and sends only heartbeats.', zh: '休眠，有事件才唤醒；电量降低时减少抓拍，再低时关闭大功率外设、只发心跳。' } },
  { title: { en: 'Send back', zh: '回传' }, desc: { en: 'Alerts travel over LoRa; images and recordings are collected at close range by hand or drone.', zh: '告警走 LoRa；原图和录音由手持或无人机近距收走。' } },
  { title: { en: 'Archive', zh: '入库' }, desc: { en: 'A unified event format, exported as Darwin Core and connected to EarthRanger / SMART.', zh: '统一事件格式，导出 Darwin Core，对接 EarthRanger / SMART。' } },
];

export const LINEAGE = [
  { name: 'AudioMoth / HydroMoth', learned: { en: 'Acoustically transparent waterproof membrane and underwater acoustic housing; low-noise analog front end; trigger filtering logic', zh: '透声防水膜与防水声学壳；低噪模拟前端；触发滤波逻辑' } },
  { name: 'FieldKit', learned: { en: 'Modules identify themselves and keep their own calibration; offline data collection by phone at close range', zh: '模块自报身份、校准值随模块保存；手机近距离离线收数' } },
  { name: 'Mothbox', learned: { en: 'Hardware timer that cuts power completely between runs', zh: '硬件定时彻底断电' } },
  { name: 'Microsoft SPARROW · MegaDetector', learned: { en: 'Offline edge-AI animal detection, run on the RK3576 base station', zh: '离线边缘 AI 动物检测，部署在 RK3576 基站' } },
  { name: 'OpenSoundscape · BirdNET · Perch', learned: { en: 'Bioacoustic preprocessing and model distillation workflow', zh: '生物声学数据预处理与模型蒸馏流程' } },
  { name: 'MeshCore', learned: { en: 'Role-separated mesh protocol; upstream already supports LR2021', zh: '角色分离的组网协议，上游已支持 LR2021' } },
];

export const DATA_STANDARDS = {
  en: 'Exported fields follow Darwin Core for Biologging, so data can go into GBIF, OBIS and Movebank. Events connect directly to EarthRanger and SMART instead of a separate cloud.',
  zh: '导出字段对齐 Darwin Core for Biologging，数据可进 GBIF、OBIS、Movebank；事件直接接入 EarthRanger、SMART 平台，不自建云。',
};

export const AVAILABLE_NOW = [
  {
    en: 'reCamera Edge-AI Vision Node — runs custom YOLO models locally for species counting & behavior detection.',
    zh: 'reCamera 边缘 AI 视觉节点 — 支持端侧运行自定义 YOLO 模型，实现自动物种计数与行为识别。',
  },
  {
    en: 'SenseCAP 4G Data Logger & S700-C Weather Station — proven 24/7 in Deep Bay tidal wetlands.',
    zh: 'SenseCAP 4G Data Logger 与 S700-C 七合一气象站 — 已在香港后海湾潮汐湿地 24/7 稳定运行。',
  },
  {
    en: 'Moth 8-Class Detector App Package (4.9 MB) — RKNN edge-AI package for reCamera Pro (mAP50 ≈ 0.72), WebUI local import with auto-crop & dedup.',
    zh: 'Moth 8-Class Detector 应用包（4.9MB）— 面向 reCamera Pro 的 8 类飞蛾端侧 RKNN 检测包（mAP50 ≈ 0.72），支持 WebUI 本地导入、自动裁框与去重。',
  },
  {
    en: 'Open JSON Schemas & Step-by-Step Docs — 30-minute quick start from unboxing to first packet.',
    zh: '通用野外数据规范与分步文档 — 开箱到采集第一条数据半小时跑通。',
  },
];

export const COMING_NEXT = [
  {
    en: 'Long-range alerts + close-range high-speed retrieval — LoRa carries wildlife and anti-poaching alerts across valleys; images and recordings are collected at close range by hand or drone.',
    zh: '远距告警与近距高速收数 — LoRa 跨山谷传物种与异常事件告警，原图和录音由手持或无人机近距收走。',
  },
  {
    en: 'CollarID Small-Batch Pilot — MIT open multi-species GPS + Meshtastic collar via Seeed Fusion.',
    zh: 'CollarID 小批量试产 — 与 MIT 联合推进开源低成本多物种追踪项圈工程化。',
  },
  {
    en: 'Sub-$150 High-Res Insect Camera & Mothbox 2.0 — validating RTC deep-sleep wake + high-resolution still imaging + solar power for global Fab Labs.',
    zh: '低于 $150 专用高分昆虫相机与 Mothbox 2.0 — 验证低功耗深睡唤醒（RTC + 太阳能）与高分辨率静态图路线，面向全球 Fab Lab 推广。',
  },
  {
    en: 'On-Device Bioacoustic & VLM Pipelines — open stereo audio classification and behavioral summaries.',
    zh: '端侧声学分类与 VLM 行为摘要 — 覆盖更多濒危传粉昆虫与跨物种声学研究场景。',
  },
];

/**
 * Photos of hardware in use, for device lists on project pages.
 * Each entry: a device-name pattern, the photo that shows that device in the field, and the project it is from.
 */
export const HARDWARE_PHOTOS = [
  { match: /reCamera/i, imgKey: 'case-crayfish', projectId: 'crayfish' },
  { match: /SenseCAP 4G|S700/i, imgKey: 'case-tnc', projectId: 'tnc' },
  { match: /Mothbox/i, imgKey: 'case-mothbox-panama', projectId: 'mothbox-panama' },
];
export const hardwarePhoto = (device) => HARDWARE_PHOTOS.find(h => h.match.test(device)) || null;
