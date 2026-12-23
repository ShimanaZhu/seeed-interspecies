/**
 * Open Datalogger hardware facts (Home + Hardware page).
 * Source: internal plan "跨物种 Open Datalogger 方案" v28 (2026-12-18). Public copy is qualitative only:
 * performance figures in that plan are design values not yet measured on prototypes, so none are shown here.
 * DEMO_IDEAS    — four design points (header callouts on the forest-trail render; home step 01)
 * TIERS         — the three node tiers Open Datalogger S / M / L (owner decisions 2026-12-22/23), six rows each
 * FAMILY        — ecosystem devices that work alongside the tiers
 * SENSING       — four sensing dimensions
 * POD_CONFIGS   — S2110 Sensor Builder configurations, left to right on the render
 * SCENES        — four deployment scenes; markers are % positions on the 1:1 renders
 * LINKS / STEPS — transmission links, install-to-data steps
 * OPEN_PROJECTS / DATA_TARGETS — open-source projects we draw on, data standards and platforms
 * AVAILABLE_NOW — modules and kits being worked on now (shown as "In progress", three cards)
 * COMING_NEXT   — work in progress; `icon` picks the roadmap icon on /hardware/ (relay, collar, waveform)
 */
// Three page-wide themes, in the order of the hero callouts: 1 Sensor Builder, 2 drone, 3 Open Datalogger L.
// `marker` is the index of the matching forest-trail scene marker.
export const DEMO_IDEAS = [
  {
    tag: 'Idea 1', marker: 1,
    part: { en: 'On-device AI', zh: '端侧 AI' },
    note: { en: 'AI runs on the Sensor Builder and filters out noise and empty frames on site.', zh: 'AI 在 Sensor Builder 上运行，现场滤掉杂音和空拍。' },
    title: 'On-device AI: AI runs on the Sensor Builder and filters out noise and empty frames on site, so only valid events are sent',
    titleZh: '端侧 AI：AI 在 Sensor Builder 上运行，现场滤掉杂音和空拍，只发送有效事件',
  },
  {
    tag: 'Idea 2', marker: 2,
    part: { en: 'Simple data transfer', zh: '传输省事' },
    note: { en: 'Events arrive over LoRa Mesh, with no cellular coverage needed at the site. Collect raw files on foot or by drone.', zh: '事件经 LoRa Mesh 回传，点位没有手机信号也能用；原始文件由人走近或无人机取回。' },
    title: 'Simple data transfer: events arrive over LoRa Mesh with no cellular coverage needed at the site; raw files are collected on foot or by drone',
    titleZh: '传输省事：事件经 LoRa Mesh 回传，点位没有手机信号也能用；原始文件由人走近或无人机取回',
  },
  {
    tag: 'Idea 3', marker: 0,
    part: { en: 'Reliable, low upkeep', zh: '可靠、好维护' },
    note: { en: 'IP66 enclosures on both the node and the Sensor Builder, solar and battery power, plug-in modules that swap in the field.', zh: '节点和 Sensor Builder 外壳均为 IP66；太阳能加电池供电，模块插接，现场就能换。' },
    title: 'Reliable, low upkeep: IP66 enclosures on both the node and the Sensor Builder, solar and battery power, and plug-in modules that swap in the field',
    titleZh: '可靠、好维护：节点和 Sensor Builder 外壳均为 IP66；太阳能加电池供电，模块插接，现场就能换',
  },
];

// Node tiers of the Interspecies Internet (owner decisions 2026-12-22). Tiers differ by energy, not by interface:
// all three connect sensors and devices through the expansion port (details on /hardware/sensors/#interfaces).
// Energy figures follow the architecture review "OpenDatalogger架构选型复盘", section 3 (power budget):
//   daily solar   = panel W × peak sun 2–4 h × system efficiency 0.6
//   usable energy = nominal Wh × depth of discharge 0.8 × conversion efficiency 0.85
//   3-day budget  = usable ÷ 3 (three days without sun)
//   S (T2000-C): 0.5 W → 0.6–1.2 Wh/day; 4000 mAh × 3.7 V = 14.8 Wh → 10.1 Wh usable → 3.35 Wh/day
//   L (Solar Node P2): ~10 W → 12–24 Wh/day; ≥ 20000 mAh × 3.7 V = 74 Wh (≤ 100 Wh) → 50.3 Wh usable → 16.8 Wh/day
//   M (Combo 5-in-1 4G, SKU 100035616; wiki sensecap_combo_introduction + product page p-6906): 1 W → 1.2–2.4 Wh/day;
//     5200 mAh × 3.7 V = 19.24 Wh → 13.1 Wh usable → 4.36 Wh/day; outputs 12 V / 0.35 A (≈ 4.2 W) and 5 V / 0.35 A (≈ 1.75 W).
// The bases named here (T2000-C, SenseCAP Combo 5-in-1 4G, SenseCAP Solar Node P2) are cited as spec sources only.
// Images are official Seeed product photos; the L card uses the official SenseCAP Solar Node P1-Pro photo.
// Protection ratings: S IP67 (SenseCAP T2000 series wiki), Sensor Builder IP66 (S2110 product page),
// M IPX5 (SenseCAP Combo 5-in-1 user guide), L IP66 (Solar Node P2 spec).
// Public tier name is "Open Datalogger S / M / L"; the bases above are development bases, not product names.
export const TIERS = [
  {
    id: 's', tier: 'S', imgKey: 'od-t2000c', inset: 'od-s2110',
    status: { en: 'In development', zh: '研发中' }, tone: 'active',
    line: { en: 'For remote listening points and camera traps: periodic sampling, triggered capture and always-on audio.', zh: '适合偏远的声学点位和触发抓拍：周期采样、触发拍摄、常开声学。' },
    rows: [
      { en: '0.5 W', zh: '0.5 W' },
      { en: '14.8 Wh (4000 mAh)', zh: '14.8 Wh（4000 mAh）' },
      { en: '3.35 Wh/day', zh: '3.35 Wh/天' },
      { en: 'Via Sensor Builder', zh: '经 Sensor Builder 外接' },
      { en: '12 V via Sensor Builder', zh: '经 Sensor Builder 输出 12 V' },
      { en: 'IP67', zh: 'IP67' },
      { en: 'LoRa; expandable to 4G', zh: 'LoRa，可扩展 4G' },
    ],
  },
  {
    id: 'm', tier: 'M', imgKey: 'od-combo',
    status: { en: 'Coming soon', zh: '敬请期待' }, tone: 'planned',
    line: { en: 'For habitat stations: temperature, humidity, pressure, light and CO₂ sensors are built in.', zh: '适合栖息地环境站：内置温湿度、气压、光照和 CO₂ 传感器。' },
    rows: [
      { en: '1 W', zh: '1 W' },
      { en: '19.2 Wh (5200 mAh)', zh: '19.2 Wh（5200 mAh）' },
      { en: '4.36 Wh/day', zh: '4.36 Wh/天' },
      { en: 'USB-C 5 V', zh: 'USB-C 5 V' },
      { en: '5 V, 12 V via Sensor Builder (12 V needs external power)', zh: '经 Sensor Builder 输出 5 V、12 V（12 V 需外接电源）' },
      { en: 'IPX5', zh: 'IPX5' },
      { en: '4G + LoRa', zh: '4G + LoRa' },
    ],
  },
  {
    id: 'l', tier: 'L', imgKey: 'od-p1pro',
    status: { en: 'Coming soon', zh: '敬请期待' }, tone: 'planned',
    line: { en: 'For continuous vision and 12 V probes: runs always-on vision and wakes a reCamera on demand.', zh: '适合持续视觉监测和 12 V 探头：带得动常开视觉，也能按需唤醒 reCamera。' },
    rows: [
      { en: 'About 10 W', zh: '约 10 W' },
      { en: '≥ 74 Wh (≥ 20,000 mAh)', zh: '≥ 74 Wh（≥ 20000 mAh）' },
      { en: '16.8 Wh/day', zh: '16.8 Wh/天' },
      { en: '12–24 V DC', zh: '12–24 V 直流' },
      { en: '5 V, 12 V switchable', zh: '5 V、12 V 可开关' },
      { en: 'IP66', zh: 'IP66' },
      { en: 'LoRa Mesh', zh: 'LoRa Mesh' },
    ],
  },
];
export const TIER_ROW_LABELS = [
  { en: 'Solar', zh: '太阳能' },
  { en: 'Battery', zh: '电池' },
  { en: 'Daily budget', zh: '日均预算' },
  { en: 'External power', zh: '外部供电' },
  { en: 'Sensor power', zh: '传感器供电' },
  { en: 'Protection', zh: '防护等级' },
  { en: 'Connectivity', zh: '通信' },
];
export const TIER_NOTE = {
  en: 'Daily budget assumes 3 days without sun and excludes the device’s own consumption.',
  zh: '日均预算按连续 3 天无日照估算，未计设备自身耗电。',
};
export const TIER_INTERFACE = {
  en: 'All three tiers connect sensors and devices through the expansion port: S and M connect external sensors through the S2110 Sensor Builder, L connects them directly. AI screening runs on the Sensor Builder.',
  zh: '三档都经扩展口接入各类传感器与设备：S、M 经 S2110 Sensor Builder 接外部传感器，L 可直接接入。AI 筛选在 Sensor Builder 上完成。',
};

// Ecosystem devices that work alongside the tiers.
export const FAMILY = [
  {
    id: 's2100', line: { en: 'Primary battery, for shaded and freezing sites.', zh: '一次性电池，用于背阴和严寒点位。' }, kind: 'seeed', imgKey: 'od-s2100',
    name: { en: 'SenseCAP S2100 data logger', zh: 'SenseCAP S2100 数据记录器' },
    desc: { en: 'Runs on a primary battery and connects industrial probes. For sites with no sunlight or extreme cold.', zh: '一次性电池供电，接工业探头。用于无光照和极寒点位。' },
  },
  {
    id: 'recamera', line: { en: 'Round-the-clock video AI where power is available.', zh: '有市电或大太阳能处做全天视频 AI。' }, kind: 'seeed', imgKey: 'od-recamera',
    name: { en: 'reCamera', zh: 'reCamera' },
    desc: { en: 'Round-the-clock video AI where mains power or a large solar supply is available.', zh: '有市电或大太阳能处，做 24 小时视频 AI。' },
  },
  {
    id: 'rk3576', line: { en: 'Aggregates data and connects external platforms.', zh: '汇聚数据，对接外部平台。' }, kind: 'seeed', imgKey: 'od-rk3576',
    name: { en: 'reComputer RK3576 edge base station', zh: 'reComputer RK3576 边缘汇聚基站' },
    desc: { en: 'Aggregates all data, re-checks events with open-source models, and connects to external platforms.', zh: '汇聚数据，运行开源模型复核，对接外部平台。' },
  },
];

export const SENSING = [
  {
    id: 'land-acoustic', pod: 'acoustic',
    title: { en: 'Terrestrial acoustics', zh: '陆地声学' },
    what: { en: 'Calls of birds, frogs and other animals', zh: '鸟、蛙等动物的叫声' },
    screen: { en: 'The WE2 board in the S2110 Sensor Builder (acoustic configuration) recognises target calls, keeps only valid clips and sends species events', zh: 'S2110 Sensor Builder 扩展舱（声学配置）内的 WE2 扩展板识别目标叫声，只存有效片段，只发物种事件' },
  },
  {
    id: 'hydroacoustic', pod: 'hydro',
    title: { en: 'Underwater acoustics', zh: '水下声学' },
    what: { en: 'Orca and dolphin calls and whistles', zh: '虎鲸、海豚的叫声和哨音' },
    screen: { en: 'The signal is digitised in the S2110 Sensor Builder (hydrophone configuration) next to the hydrophone; the Sensor Builder’s WE2 chip recognises cetacean events', zh: '信号在水听器旁的 S2110 Sensor Builder 扩展舱（水听器配置）内数字化，Sensor Builder 的 WE2 芯片识别鲸豚事件' },
  },
  {
    id: 'vision', pod: 'vision',
    title: { en: 'Camera capture', zh: '视觉抓拍' },
    what: { en: 'Mammals and poachers, with infrared fill light for night shots', zh: '哺乳动物、盗猎人员，红外补光夜拍' },
    screen: { en: 'Infrared trigger → WE2 recognition → capture, so frames triggered by wind and moving grass are filtered out', zh: '红外感应 → WE2 识别 → 抓拍，过滤风吹草动造成的空拍' },
    hw: { en: 'S tier with the S2110 Sensor Builder in its vision configuration; the Grove Vision AI V2 camera module also works; reCamera is an option where mains power is available', zh: 'S 档配 S2110 Sensor Builder 扩展舱（视觉配置），也可用 Grove Vision AI V2 摄像头模块；有市电时可选 reCamera' },
  },
  {
    id: 'weather-water', pod: 'power',
    title: { en: 'Weather and water quality', zh: '气象与水质' },
    what: { en: 'Weather, soil and water quality (dissolved oxygen, pH, salinity) on a schedule', zh: '气象、土壤、水质（溶解氧、pH、盐度），定时采集' },
    screen: { en: 'No AI needed; readings are reported directly', zh: '无需 AI，直接上报' },
    hw: { en: '12 V sensors connect through the S2110 Sensor Builder (12 V power configuration) on the S tier; M and L also power and read 12 V RS485 sensors', zh: 'S 档的 12 V 传感器经 S2110 Sensor Builder 扩展舱（12 V 供电配置）接入；M、L 档也可为 12 V RS485 传感器供电并读数' },
  },
];

// crop: left and right edges of each S2110 Sensor Builder configuration on the od-pod-configs image (1600 × 439),
// in % of its width; each sensing card shows its configuration by cropping this one image. Weather and water
// quality use the 12 V power configuration: 12 V sensors connect through the Sensor Builder.
export const POD_CONFIGS = [
  { id: 'power', en: 'Sensor Builder · 12 V power', zh: 'Sensor Builder · 12 V 供电配置', crop: [1.25, 25] },
  { id: 'vision', en: 'Sensor Builder · Vision', zh: 'Sensor Builder · 视觉配置', crop: [25, 48.75] },
  { id: 'acoustic', en: 'Sensor Builder · Acoustic', zh: 'Sensor Builder · 声学配置', crop: [48.75, 75.3] },
  { id: 'hydro', en: 'Sensor Builder · Hydrophone', zh: 'Sensor Builder · 水听器配置', crop: [75.3, 98.8] },
];

// Marker positions on the scene images (1664 × 936; forest v5, cold v4, the others v3), in percent of the image. (x, y) is the device
// centre from /tmp/od_scenes_v2/coords-v3.json, coords-v4.json and coords-v5.json; (mx, my) is where the numbered dot sits, in open space beside the device, joined to
// the device by a leader line so the dot never covers it.
const at = (x, y, mx = x, my = y) => ({ x, y, mx, my });

export const SCENES = [
  {
    id: 'forest-trail', imgKey: 'od-scene-forest',
    title: { en: 'Forest wildlife trail', zh: '深山兽道' },
    setup: { en: 'Open Datalogger L + S2110 Sensor Builder (vision)', zh: 'Open Datalogger L + S2110 Sensor Builder 扩展舱（视觉）' },
    markers: [
      { ...at(63.6, 25.3, 49, 34), en: 'Open Datalogger L on the trunk, powered by its ~10 W solar panel', zh: 'Open Datalogger L 绑在树干上，约 10 W 太阳能板供电' },
      { ...at(60.6, 63.6, 50, 71), en: 'S2110 Sensor Builder, vision configuration, at trail height', zh: 'S2110 Sensor Builder 扩展舱（视觉配置），位于兽道高度' },
      { ...at(48.3, 22.4, 40, 13), en: 'Drone collecting raw data at close range', zh: '无人机近距取回原始数据' },
    ],
    summary: { en: 'Open Datalogger L is strapped to the trunk and powered by its ~10 W solar panel; the Sensor Builder in the vision configuration watches the trail. Events and classifications go out over LoRa Mesh, and a drone collects the full images at close range.', zh: 'Open Datalogger L 绑在树干上，约 10 W 太阳能板供电；Sensor Builder 视觉配置守兽道。事件与分类结果经 LoRa Mesh 回传，无人机近距取回原图。' },
  },
  {
    id: 'coastal-hydro', imgKey: 'od-scene-coast',
    title: { en: 'Offshore orca acoustics', zh: '海上鲸豚水声' },
    setup: { en: 'Open Datalogger S + S2110 Sensor Builder (hydrophone), boat power', zh: 'Open Datalogger S + S2110 Sensor Builder 扩展舱（水听器），船载供电' },
    markers: [
      { ...at(53.4, 61.5, 50, 44), en: 'Open Datalogger S on the rail', zh: '栏杆上的 Open Datalogger S' },
      { ...at(75.2, 69.4, 86, 53), en: 'S2110 Sensor Builder, hydrophone configuration', zh: 'S2110 Sensor Builder 扩展舱（水听器配置）' },
      { ...at(75.2, 93.1, 64, 89), en: 'Hydrophone cable entering the water', zh: '水听器线缆入水' },
      { ...at(19.1, 34.0, 9, 17), en: 'Boat solar panel', zh: '船载太阳能板' },
    ],
    summary: { en: 'Powered by the boat’s solar panel and connected through the Sensor Builder; events go out over LoRa, and recordings stay on microSD and are collected on board.', zh: '由船载太阳能供电，经 Sensor Builder 接入；事件经 LoRa 回传，录音存 microSD，在船上取回。' },
  },

  {
    id: 'wetland', imgKey: 'od-scene-wetland',
    title: { en: 'Wetlands, aquaculture and zoos', zh: '湿地、水产、动物园' },
    setup: { en: 'Open Datalogger S + S2110 Sensor Builder + reCamera, external solar panel and battery box', zh: 'Open Datalogger S + S2110 Sensor Builder 扩展舱 + reCamera，外接太阳能板与电池箱' },
    markers: [
      { ...at(22.2, 66.5, 12, 57), en: 'Open Datalogger S, the data node', zh: 'Open Datalogger S（数据节点）' },
      { ...at(36.3, 68.1, 45, 79), en: 'S2110 Sensor Builder', zh: 'S2110 Sensor Builder 扩展舱' },
      // reCamera is small: the anchor sits on its top-right edge (small dot) so the camera stays visible
      { ...at(41.9, 53.6, 50, 45), small: true, en: 'reCamera, video AI on the device', zh: 'reCamera，本机视频 AI' },
      { ...at(30.4, 10.3, 57, 9), en: 'External solar panel, about 40 W', zh: '外接太阳能板，约 40 W' },
      { ...at(34.6, 41.2, 23, 35), en: 'Battery box', zh: '电池箱' },
    ],
    summary: { en: 'reCamera analyses video on the device, and Open Datalogger S is the data node. Round-the-clock video runs from an external solar panel of about 40 W or from mains; on the built-in power of an Open Datalogger L alone, it can run for about 6 hours a day.', zh: 'reCamera 在本机分析视频，Open Datalogger S 做数据节点。全天视频用约 40 W 外接太阳能板或市电；只用 Open Datalogger L 自带供电时，每天可检测约 6 小时。' },
    note: { en: 'Estimates; the node’s own consumption is not included.', zh: '估算值，未计节点自身耗电' },
  },
  {
    id: 'cold-forest', imgKey: 'od-scene-cold',
    title: { en: 'Underwater biodiversity study', zh: '水下生物多样性研究' },
    setup: { en: 'Open Datalogger L + two 12 V water-quality probes', zh: 'Open Datalogger L + 两支 12 V 水质探头' },
    markers: [
      { ...at(25.8, 17.9, 6, 7), en: 'Open Datalogger L (about 10 W solar panel)', zh: 'Open Datalogger L（约 10 W 太阳能板）' },
      { ...at(19.9, 79.5, 10, 66), en: 'Water-quality probe', zh: '水质探头' },
      { ...at(47.4, 79.5, 56, 68), en: 'Water-quality probe', zh: '水质探头' },
    ],
    summary: { en: 'Open Datalogger L powers two 12 V water-quality probes directly from its switched 12 V outputs and reads them over RS485; data goes out over LoRa mesh.', zh: 'Open Datalogger L 用可开关的 12 V 输出直接为两支 12 V 水质探头供电，经 RS485 读数，数据经 LoRa Mesh 回传。' },
  },
];

// Companion field tools on /hardware/ (#field-tools): renders from the Mission Pack v3 b34 model and the rePhone concept model,
// with screen UIs drawn in HTML (/tmp/od_kit/ui) and the rePhone in the concept's clear-shell colours.
export const FIELD_TOOLS = [
  {
    id: 'mission-pack', imgKey: 'kit-mission-pack', tone: 'active',
    name: { en: 'Mission Pack', zh: 'Mission Pack' },
    tag: { en: 'Field kit', zh: '野外套装' },
    line: { en: 'A portable case that brings nodes, sensors and data together, and opens into a small field workbench.', zh: '把节点、传感器和数据汇总在一只便携箱里，打开就是一个小型野外工作台。' },
    alt: { en: 'Mission Pack, open: the lid screen shows a node map and today’s counts, the case below is a small workbench with sensors, and a rePhone stands beside it', zh: '打开的 Mission Pack：箱盖屏幕显示节点地图和当日计数，下方箱体是放着传感器的小工作台，旁边立着一台 rePhone' },
    link: { href: '/hardware/#field-videos', en: 'Watch EP01 and EP02', zh: '观看 EP01、EP02' },
  },
  {
    id: 'rephone', imgKey: 'kit-rephone', tone: 'planned',
    name: { en: 'rePhone', zh: 'rePhone' },
    tag: { en: 'Concept', zh: '概念设计' },
    line: { en: 'A handheld for exploring communication between people and animals, starting with on-site scouting and recording.', zh: '探索人与动物沟通的手持设备，从现场初访和记录开始。' },
    alt: { en: 'rePhone concept handheld in a clear shell, its screen showing a sound recording and recent detections', zh: 'rePhone 概念手持设备，透明外壳，屏幕显示录音波形和最近的识别记录' },
    link: { href: '/hardware/#ep-vid-mission-pack-vision-ai', en: 'Watch EP01', zh: '观看 EP01' },
  },
];

export const LINKS = [
  { link: { en: '4G', zh: '4G' }, reach: { en: 'Wherever there is cellular coverage (M; S as an expansion)', zh: '有蜂窝信号的点位（M；S 档可扩展）' }, carries: { en: 'Species events, on-device detections, sensor readings', zh: '物种事件、端侧识别结果、传感器数值' } },
  { link: { en: 'LoRa mesh', zh: 'LoRa Mesh' }, reach: { en: 'Across valleys, forests and nearshore waters, hopping through L nodes (S, M, L)', zh: '跨山谷、林区与近海，经 L 档节点接力（S、M、L）' }, carries: { en: 'Alerts, detections and readings; compatible with Meshtastic and MeshCore', zh: '告警、识别结果与数值；兼容 Meshtastic 与 MeshCore' } },
  { link: { en: 'Short-range high-speed (2.4 GHz)', zh: '近距高速（2.4 GHz）' }, reach: { en: 'When a person walks up or a drone flies over', zh: '人走近或无人机飞过时' }, carries: { en: 'Full-resolution photos and raw recordings; new firmware and AI models pushed down', zh: '完整原图、原始录音；下发新固件和 AI 模型' } },
];

export const STEPS = [
  { title: { en: 'Set up', zh: '配置' }, desc: { en: 'The S2110 Sensor Builder is recognised when plugged in; tap a phone to wake the unit over NFC, then send the sampling plan and model over Bluetooth, without opening it.', zh: 'S2110 Sensor Builder 扩展舱插上即识别；手机 NFC 唤醒，蓝牙下发采样计划和模型，不开盖。' } },
  { title: { en: 'Deploy', zh: '布设' }, desc: { en: 'L nodes go high on ridges and shores as mesh relays; S nodes and their Sensor Builders stay at the monitoring point.', zh: 'L 档节点放山脊和岸边高处做 Mesh 中继，S 档节点和 Sensor Builder 守监测点。' } },
  { title: { en: 'Run', zh: '运行' }, desc: { en: 'The unit sleeps until an event wakes it, then screens the data on site.', zh: '平时休眠，有事件才唤醒并在现场筛选。' } },
  { title: { en: 'Retrieve', zh: '回传' }, desc: { en: 'Events, classifications and readings go out over LoRa or LoRa mesh; raw photos and recordings stay on microSD and are collected when someone walks up or a drone flies over, with no card swaps.', zh: '事件、分类结果与读数经 LoRa 或 LoRa Mesh 回传；原图和录音存在 microSD 上，走近或无人机飞过时收走，不用拆卡。' } },
  { title: { en: 'Archive', zh: '入库' }, desc: { en: 'Export to Darwin Core, with connectors for EarthRanger and SMART.', zh: '导出 Darwin Core，可对接 EarthRanger 和 SMART。' } },
];

// Field workflow videos shown under the transmission table in #link (EP02 → LoRa row, EP01 → 2.4 GHz row).
// Copy is local to the hardware page; the shared desc in content.js is used elsewhere.
export const LINK_VIDEOS = [
  {
    videoId: 'vid-mission-pack-acoustic-alert', posterKey: 'video-poster-ep02',
    tag: { en: 'LoRa mesh', zh: 'LoRa Mesh' },
    title: { en: 'Acoustic alerts', zh: '声学告警' },
    line: { en: 'No cell signal in the valley: the unit identifies the sound on site and the alert goes out through relays on the ridge.', zh: '山谷里没有手机信号，设备在现场识别声音，告警经山脊中继传出。' },
  },
  {
    videoId: 'vid-mission-pack-vision-ai', posterKey: 'video-poster-ep01',
    tag: { en: 'Short-range high-speed', zh: '近距高速' },
    title: { en: 'Vision AI loop', zh: '视觉 AI 闭环' },
    line: { en: 'A drone flying over collects the full-resolution photos; after labelling and retraining, the new model is pushed back to the units.', zh: '无人机飞过时取回原图，标注、重训后把新模型下发回设备。' },
  },
];

// Open-source projects we draw on or connect to, and the data standards / platforms we export to.
export const OPEN_PROJECTS = ['AudioMoth / HydroMoth', 'FieldKit', 'Mothbox', 'Microsoft SPARROW', 'MegaDetector', 'OpenSoundscape', 'BirdNET', 'Perch', 'MeshCore'];
export const DATA_TARGETS = ['Darwin Core for Biologging', 'GBIF', 'OBIS', 'Movebank', 'EarthRanger', 'SMART'];

export const AVAILABLE_NOW = [
  {
    en: 'reCamera Edge-AI Vision Node — runs custom YOLO models locally for species counting & behavior detection.',
    zh: 'reCamera 边缘 AI 视觉节点 — 支持端侧运行自定义 YOLO 模型，实现自动物种计数与行为识别。',
  },
  {
    en: 'SenseCAP 4G Data Logger & S700-C Weather Station — water and weather monitoring at the Deep Bay tidal wetlands.',
    zh: 'SenseCAP 4G Data Logger 与 S700-C 七合一气象站 — 用于香港后海湾潮汐湿地的水质与气象监测。',
  },
  {
    en: 'Moth 8-Class Detector App Package (4.9 MB) — RKNN edge-AI package for reCamera Pro (mAP50 ≈ 0.72), WebUI local import with auto-crop & dedup.',
    zh: 'Moth 8-Class Detector 应用包（4.9MB）— 面向 reCamera Pro 的 8 类飞蛾端侧 RKNN 检测包（mAP50 ≈ 0.72），支持 WebUI 本地导入、自动裁框与去重。',
  },
];

export const COMING_NEXT = [
  {
    icon: 'relay',
    en: 'Long-range alerts + close-range high-speed retrieval — LoRa carries wildlife and anti-poaching alerts across valleys; images and recordings are collected at close range by hand or drone.',
    zh: '远距告警与近距高速收数 — LoRa 跨山谷传物种与异常事件告警，原图和录音由手持或无人机近距收走。',
  },
  {
    icon: 'collar',
    en: 'CollarID Small-Batch Pilot — MIT open multi-species GPS + Meshtastic collar via Seeed Fusion.',
    zh: 'CollarID 小批量试产 — 与 MIT 联合推进开源低成本多物种追踪项圈工程化。',
  },
  {
    icon: 'waveform',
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
