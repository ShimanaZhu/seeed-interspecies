/**
 * Open Datalogger hardware facts (Home + Hardware page).
 * Source: internal plan "跨物种 Open Datalogger 方案" v28 (2026-12-18). Public copy is qualitative only:
 * performance figures in that plan are design values not yet measured on prototypes, so none are shown here.
 * DEMO_IDEAS    — four design points (header callouts on the forest-trail render; home step 01)
 * TIERS         — the three node tiers S / M / L (owner decision 2026-12-22); TIER_COMPARE compares them
 * FAMILY        — ecosystem devices that work alongside the tiers
 * SENSING       — four sensing dimensions
 * POD_CONFIGS   — S2110 Sensor Builder configurations, left to right on the render
 * SCENES        — four deployment scenes; markers are % positions on the 1:1 renders
 * LINKS / STEPS — transmission links, install-to-data steps
 * OPEN_PROJECTS / DATA_TARGETS — open-source projects we draw on, data standards and platforms
 * AVAILABLE_NOW — modules and kits being worked on now (shown as "Working On Now", three cards)
 * COMING_NEXT   — work in progress; `icon` picks the roadmap icon on /hardware/ (relay, collar, waveform)
 */
export const DEMO_IDEAS = [
  {
    tag: 'Idea 1',
    part: { en: 'S · Low-power node', zh: 'S · 低功耗节点' },
    note: { en: 'Sleeps until a trigger wakes the AI', zh: '休眠待机，触发后才唤醒 AI' },
    title: 'Each node sleeps until a physical trigger, the AI checks the event, and only then captures and reports, so false triggers do not drain the battery',
    titleZh: '节点低功耗休眠：物理触发 → AI 复核 → 确认后抓拍上报，减少误触发耗电',
  },
  {
    tag: 'Idea 2',
    part: { en: 'S · Screening on the WE2', zh: 'S · WE2 端侧筛选' },
    note: { en: 'Drops empty frames and noise on site', zh: '现场滤掉空拍和杂音' },
    title: 'AI screening runs on the WE2 board inside the S2110 Sensor Builder; the base polls the Sensor Builder over Grove I2C and sends only valid events',
    titleZh: 'AI 筛选在 S2110 Sensor Builder 扩展舱内的 WE2 扩展板上完成，底座经 Grove I2C 轮询 Sensor Builder，只发送有效事件',
  },
  {
    tag: 'Idea 3',
    part: { en: 'L · Mesh relay', zh: 'L · Mesh 中继' },
    note: { en: 'Events go out over 4G or LoRa mesh', zh: '事件经 4G 或 LoRa Mesh 回传' },
    title: 'Events go up over 4G where there is coverage, or hop across valleys over LoRa mesh through L nodes on ridges and shores, compatible with Meshtastic and MeshCore',
    titleZh: '有蜂窝信号处经 4G 上传；跨山谷时经山脊、岸边的 L 节点以 LoRa Mesh 接力回传，兼容 Meshtastic 与 MeshCore',
  },
  {
    tag: 'Idea 4',
    part: { en: 'Close-range pickup', zh: '近距取数' },
    note: { en: 'Set up by phone; full files collected up close', zh: '手机配置，原始数据近距取回' },
    title: 'Upkeep without opening the case: set up by phone, collect full photos and recordings by hand or drone, and export in formats research databases accept',
    titleZh: '不开盖运维：手机配置采样计划与模型，手持或无人机近距取回原图与录音，导出格式对齐科研数据库',
  },
];

// Node tiers of the Interspecies Internet. Specs follow the owner brief of 2026-12-22. Images are official
// Seeed product photos (`inset` adds a small second photo); the L card uses the official SenseCAP Solar Node P1-Pro product photo (owner decision 2026-12-22).
export const TIERS = [
  {
    // Main: official SenseCAP T2000-C photo (the Open Datalogger enclosure); inset: official S2110 Sensor Builder photo.
    id: 's', tier: 'S', imgKey: 'od-t2000c', inset: 'od-s2110',
    name: { en: 'Open Datalogger (T2000-C)', zh: 'Open Datalogger（T2000-C）' },
    line: { en: 'Single-point logger with AI screening at the sensor, extended with the S2110 Sensor Builder.', zh: '单点采集记录器，在传感器端完成 AI 筛选，可接 S2110 Sensor Builder 扩展舱扩展。' },
    specs: [
      { en: 'Battery with a solar top panel; 4G uplink', zh: '电池供电，顶部太阳能板；4G 上传' },
      { en: 'AI screening on the WE2 board; only valid events are sent', zh: 'AI 筛选在 WE2 扩展板上完成，只发送有效事件' },
      { en: 'Extend with the Sensor Builder over Grove I2C: acoustic, vision and hydrophone configurations', zh: '经 Grove I2C 接 Sensor Builder 扩展：声学、视觉、水听器配置' },
      { en: '12 V sensors (water quality, weather) connect through the S2110 Sensor Builder', zh: '12 V 传感器（水质、气象）经 S2110 Sensor Builder 扩展舱接入' },
    ],
  },
  {
    id: 'm', tier: 'M', imgKey: 'od-combo',
    name: { en: 'SenseCAP Combo 5-in-1 with 4G + LoRa', zh: 'SenseCAP Combo 五合一传感器（4G + LoRa）' },
    line: { en: 'Environment station on external 12 V power, with a built-in 5-in-1 sensor and up to 10 external 12 V RS485 sensors.', zh: '环境站：外接 12 V 供电，内置五合一传感器，可接最多 10 个外部 12 V RS485 传感器。' },
    specs: [
      { en: 'Temperature, humidity, air pressure, light and CO2 in one unit', zh: '一体测温度、湿度、气压、光照与 CO2' },
      { en: 'Powers and reads up to 10 external 12 V RS485 (Modbus-RTU) sensors', zh: '为最多 10 个外部 12 V RS485（Modbus-RTU）传感器供电并读数' },
      { en: '4G MQTT uplink, with LoRa', zh: '4G MQTT 上传，并加入 LoRa' },
      { en: 'External 12 V supply (solar-battery box or mains); waterproof, UV-resistant enclosure', zh: '外接 12 V 供电（太阳能电池箱或市电）；防水、抗 UV 外壳' },
    ],
  },
  {
    id: 'l', tier: 'L', imgKey: 'od-p1pro',
    name: { en: 'SenseCAP Solar Node P2', zh: 'SenseCAP Solar Node P2' },
    line: { en: 'Solar mesh node and 12 V hub for water-quality and weather probes.', zh: '太阳能 Mesh 节点，为水质探头和气象站提供 12 V 并读取数据。' },
    specs: [
      { en: 'LoRa mesh compatible with Meshtastic and MeshCore; built-in GPS', zh: 'LoRa Mesh，兼容 Meshtastic 与 MeshCore；内置 GPS' },
      { en: 'Switched 5 V and 12 V output with RS485 Modbus-RTU on both sensor ports', zh: '两路传感器口均有可开关的 5 V、12 V 输出和 RS485 Modbus-RTU' },
      { en: 'About 10 W replaceable solar panel with MPPT; battery of 20,000 mAh or more', zh: '约 10 W 可更换太阳能板，MPPT；电池 ≥ 20000 mAh' },
      { en: 'IP66; pole or wall mount', zh: 'IP66；杆装或墙装' },
    ],
  },
];

// Compact S / M / L comparison on /hardware/ (#tiers). Cells follow TIERS order.
export const TIER_COMPARE = [
  { row: { en: 'Connectivity', zh: '通信' }, cells: [
    { en: '4G; close-range pickup by hand or drone', zh: '4G；手持或无人机近距取数' },
    { en: '4G and LoRa', zh: '4G 与 LoRa' },
    { en: 'LoRa mesh (Meshtastic, MeshCore)', zh: 'LoRa Mesh（Meshtastic、MeshCore）' },
  ] },
  { row: { en: 'Power', zh: '供电' }, cells: [
    { en: 'Battery with a solar top panel', zh: '电池加顶部太阳能板' },
    { en: 'External 12 V supply (solar-battery box or mains)', zh: '外接 12 V（太阳能电池箱或市电）' },
    { en: 'About 10 W solar, large replaceable battery; 12/24 V DC input', zh: '约 10 W 太阳能，大容量可换电池；可接 12/24 V 直流' },
  ] },
  { row: { en: 'Sensor interfaces', zh: '传感器接口' }, cells: [
    { en: 'Grove I2C to the S2110 Sensor Builder, which adds RS485 and Grove', zh: 'Grove I2C 接 S2110 Sensor Builder 扩展舱，扩出 RS485 与 Grove' },
    { en: 'Up to 10 external RS485 (Modbus-RTU) sensors', zh: '最多 10 个外部 RS485（Modbus-RTU）传感器' },
    { en: 'Two ports (M12 and cable gland), RS485 Modbus-RTU', zh: '两路（M12 与格兰头），RS485 Modbus-RTU' },
  ] },
  { row: { en: '12 V output', zh: '12 V 输出' }, cells: [
    { en: 'Through the S2110 Sensor Builder', zh: '经 S2110 Sensor Builder 扩展舱' },
    { en: 'Powers external 12 V RS485 sensors', zh: '为外部 12 V RS485 传感器供电' },
    { en: 'Switched 5 V and 12 V on both ports', zh: '两路均可开关 5 V、12 V' },
  ] },
  { row: { en: 'AI screening', zh: 'AI 筛选' }, cells: [
    { en: 'On the WE2 board', zh: 'WE2 扩展板' },
    { en: 'Readings reported directly', zh: '读数直接上报' },
    { en: 'Readings reported directly', zh: '读数直接上报' },
  ] },
  { row: { en: 'Typical deployment', zh: '典型部署' }, cells: [
    { en: 'Wildlife trails, acoustic and underwater monitoring points', zh: '兽道、声学与水下监测点' },
    { en: 'Greenhouses, farmland and weather monitoring', zh: '温室、农田与气象监测' },
    { en: 'Ridges and shores as mesh relays; water-quality and weather stations', zh: '山脊、岸边的 Mesh 中继；水质与气象站' },
  ] },
];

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
    what: { en: 'Calls of birds, frogs and bats, including bat ultrasound', zh: '鸟、蛙、蝙蝠的叫声，包括蝙蝠超声' },
    screen: { en: 'The WE2 board in the S2110 Sensor Builder (acoustic configuration) recognises target calls, keeps only valid clips and sends species events', zh: 'S2110 Sensor Builder 扩展舱（声学配置）内的 WE2 扩展板识别目标叫声，只存有效片段，只发物种事件' },
  },
  {
    id: 'hydroacoustic', pod: 'hydro',
    title: { en: 'Underwater acoustics and ultrasound', zh: '水下声学与超声' },
    what: { en: 'Orca and dolphin calls, whistles and echolocation', zh: '虎鲸、海豚的叫声、哨音和回声定位' },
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
// quality use the 12 V power configuration: 12 V sensors connect through the Sensor Builder (cold-forest scene).
export const POD_CONFIGS = [
  { id: 'power', en: 'Sensor Builder · 12 V power', zh: 'Sensor Builder · 12 V 供电配置', crop: [1.25, 25] },
  { id: 'vision', en: 'Sensor Builder · Vision', zh: 'Sensor Builder · 视觉配置', crop: [25, 48.75] },
  { id: 'acoustic', en: 'Sensor Builder · Acoustic', zh: 'Sensor Builder · 声学配置', crop: [48.75, 75.3] },
  { id: 'hydro', en: 'Sensor Builder · Hydrophone', zh: 'Sensor Builder · 水听器配置', crop: [75.3, 98.8] },
];

// Marker positions on the 2400 × 1350 scene images, as percentages. (x, y) is the anchor on the device or
// animal (from the image metadata); (dx, dy) offsets the numbered dot so it sits beside the device, joined
// to the anchor by a short leader line.
const at = (x, y, dx = 0, dy = 0) => ({
  x: +(x / 24).toFixed(2), y: +(y / 13.5).toFixed(2),
  mx: +((x + dx) / 24).toFixed(2), my: +((y + dy) / 13.5).toFixed(2),
});

export const SCENES = [
  {
    id: 'forest-trail', imgKey: 'od-scene-forest',
    title: { en: 'Forest wildlife trail', zh: '深山兽道' },
    setup: { en: 'S · Open Datalogger + S2110 Sensor Builder, L relay', zh: 'S 档 + S2110 Sensor Builder 扩展舱，L 档中继' },
    markers: [
      { ...at(1910, 372, 300, 0), en: 'S · Open Datalogger high on the trunk, solar panel facing the sky', zh: 'S 档主机抱在树干高处，太阳能板朝天' },
      { ...at(1347, 1001, -190, 0), en: 'S · S2110 Sensor Builder (vision configuration), cabled down to trail height', zh: 'S · S2110 Sensor Builder 扩展舱（视觉配置），用线缆放到兽道高度' },
      { ...at(2027, 1019, 200, -70), en: 'Sensor Builder, acoustic configuration (optional)', zh: 'Sensor Builder 声学配置（可选）' },
      { ...at(130, 263, 170, -40), en: 'L · Solar Node mesh relay on the ridge', zh: 'L · 山脊上的 Solar Node Mesh 中继' },
      { ...at(1177, 362, 0, -175), en: 'Drone collecting images at close range', zh: '无人机近距收走原图' },
      { ...at(709, 535, -230, -110), en: 'Deer', zh: '鹿' },
    ],
    summary: { en: 'The S node runs on solar on the trunk and its Sensor Builder in the vision configuration watches the trail; events hop out through the L relay on the ridge, and a drone collects full images.', zh: 'S 档节点抱树、太阳能自持，Sensor Builder 视觉配置守兽道；事件经山脊 L 档中继回传，无人机近距收原图。' },
  },
  {
    id: 'coastal-hydro', imgKey: 'od-scene-coast',
    title: { en: 'Offshore orca acoustics', zh: '海上鲸豚水声' },
    setup: { en: 'S · Open Datalogger + onboard power', zh: 'S 档 + 船载电源' },
    markers: [
      { ...at(780, 400, 140, -40), en: 'Onboard solar panel', zh: '船载太阳能板' },
      { ...at(1140, 740, -150, -60), en: 'S · Open Datalogger', zh: 'S · Open Datalogger' },
      { ...at(1880, 880, 150, -90), en: 'S2110 Sensor Builder, hydrophone configuration', zh: 'S2110 Sensor Builder 扩展舱（水听器配置）' },
      { ...at(2075, 1206, -140, 70), en: 'Hydrophone (cable into the water)', zh: '水听器（线缆入水）' },
      { ...at(1790, 516, 156, -84), en: 'Orcas', zh: '虎鲸' },
    ],
    summary: { en: 'Onboard solar and battery power the system; the S2110 Sensor Builder in the hydrophone configuration detects orcas, and recordings are collected on board over the short-range link.', zh: '船载太阳能和电瓶供电，S2110 Sensor Builder 扩展舱（水听器配置）识别鲸豚，录音在船上近距取回。' },
  },
  {
    id: 'wetland', imgKey: 'od-scene-wetland',
    title: { en: 'Wetlands, aquaculture and zoos', zh: '湿地、水产、动物园' },
    setup: { en: 'reCamera + S2100', zh: 'reCamera + S2100' },
    markers: [
      { ...at(700, 150, 160, -60), en: 'Solar panel (battery in the brace)', zh: '太阳能板（电池在斜撑内）' },
      { ...at(1200, 300, 160, -50), en: 'reCamera continuous video', zh: 'reCamera 连续视频' },
      { ...at(750, 620, 170, -40), en: 'SenseCAP S2100', zh: 'SenseCAP S2100' },
      { ...at(733, 1186, 177, -26), en: 'Dissolved-oxygen probe', zh: '溶解氧探头' },
      { ...at(1721, 344, 139, -144), en: 'Egrets', zh: '鹭' },
    ],
    summary: { en: 'reCamera analyzes video on the device and the S2100 reads dissolved oxygen.', zh: 'reCamera 在本机分析视频，S2100 测溶解氧。' },
  },
  {
    id: 'cold-forest', imgKey: 'od-scene-cold',
    title: { en: 'Underwater biodiversity study', zh: '水下生物多样性研究' },
    setup: { en: 'S · Open Datalogger + S2110 Sensor Builder, L relay', zh: 'S 档 + S2110 Sensor Builder 扩展舱，L 档中继' },
    markers: [
      { ...at(1040, 90, 160, -30), en: 'External solar panel', zh: '外置太阳能板' },
      { ...at(830, 250, 180, -50), en: 'S · Open Datalogger', zh: 'S · Open Datalogger' },
      { ...at(790, 450, 200, 50), en: 'S2110 Sensor Builder, 12 V power configuration (protocol conversion)', zh: 'S2110 Sensor Builder 扩展舱（12 V 供电配置，协议转换）' },
      { ...at(351, 979, 189, -79), en: 'Water-quality probe', zh: '水质探头' },
      { ...at(1062, 1023, 178, -143), en: 'Research probe', zh: '科研探头' },
      { ...at(1867, 530, 0, -140), en: 'L · Solar Node mesh relay on the far shore', zh: 'L · 远岸的 Solar Node Mesh 中继' },
      { ...at(1740, 1000, 20, -140), en: 'Fish', zh: '鱼群' },
    ],
    summary: { en: '12 V sensors connect through the S2110 Sensor Builder: water-quality and research probes reach the S node through it, and data is relayed over LoRa mesh by the L node on shore.', zh: '12 V 传感器经 S2110 Sensor Builder 扩展舱接入：水质探头和科研探头经它接入 S 档节点，数据经岸上的 L 档节点以 LoRa Mesh 回传。' },
  },
];

export const LINKS = [
  { link: { en: '4G', zh: '4G' }, reach: { en: 'Wherever there is cellular coverage (S, M)', zh: '有蜂窝信号的点位（S、M）' }, carries: { en: 'Species events, on-device detections, sensor readings', zh: '物种事件、端侧识别结果、传感器数值' } },
  { link: { en: 'LoRa mesh', zh: 'LoRa Mesh' }, reach: { en: 'Across valleys, forests and nearshore waters, hopping through L nodes (M, L)', zh: '跨山谷、林区与近海，经 L 档节点接力（M、L）' }, carries: { en: 'Alerts, detections and readings; compatible with Meshtastic and MeshCore', zh: '告警、识别结果与数值；兼容 Meshtastic 与 MeshCore' } },
  { link: { en: 'Short-range high-speed (2.4 GHz)', zh: '近距高速（2.4 GHz）' }, reach: { en: 'When a person walks up or a drone flies over', zh: '人走近或无人机飞过时' }, carries: { en: 'Full-resolution photos and raw recordings; new firmware and AI models pushed down', zh: '完整原图、原始录音；下发新固件和 AI 模型' } },
];

export const STEPS = [
  { title: { en: 'Set up', zh: '配置' }, desc: { en: 'The S2110 Sensor Builder is recognised when plugged in; tap a phone to wake the unit over NFC, then send the sampling plan and model over Bluetooth, without opening it.', zh: 'S2110 Sensor Builder 扩展舱插上即识别；手机 NFC 唤醒，蓝牙下发采样计划和模型，不开盖。' } },
  { title: { en: 'Deploy', zh: '布设' }, desc: { en: 'L nodes go high on ridges and shores as mesh relays; S nodes and their Sensor Builders stay at the monitoring point.', zh: 'L 档节点放山脊和岸边高处做 Mesh 中继，S 档节点和 Sensor Builder 守监测点。' } },
  { title: { en: 'Run', zh: '运行' }, desc: { en: 'The unit sleeps until an event wakes it, then screens the data on site.', zh: '平时休眠，有事件才唤醒并在现场筛选。' } },
  { title: { en: 'Retrieve', zh: '回传' }, desc: { en: 'Events go out over 4G or LoRa mesh; photos and recordings are collected when someone walks up or a drone flies over, with no card swaps.', zh: '事件经 4G 或 LoRa Mesh 回传；原图和录音走近或无人机飞过时收走，不用拆卡。' } },
  { title: { en: 'Archive', zh: '入库' }, desc: { en: 'Export to Darwin Core, with connectors for EarthRanger and SMART.', zh: '导出 Darwin Core，可对接 EarthRanger 和 SMART。' } },
];

// Field workflow videos shown under the transmission table in #link (EP02 → LoRa row, EP01 → 2.4 GHz row).
// Copy is local to the hardware page; the shared desc in content.js is used elsewhere.
export const LINK_VIDEOS = [
  {
    videoId: 'vid-mission-pack-acoustic-alert',
    tag: { en: 'LoRa mesh', zh: 'LoRa Mesh' },
    title: { en: 'Acoustic alerts', zh: '声学告警' },
    line: { en: 'No cell signal in the valley: the unit identifies the sound on site and the alert goes out through relays on the ridge.', zh: '山谷里没有手机信号，设备在现场识别声音，告警经山脊中继传出。' },
  },
  {
    videoId: 'vid-mission-pack-vision-ai',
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
    en: 'SenseCAP 4G Data Logger & S700-C Weather Station — proven 24/7 in Deep Bay tidal wetlands.',
    zh: 'SenseCAP 4G Data Logger 与 S700-C 七合一气象站 — 已在香港后海湾潮汐湿地 24/7 稳定运行。',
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
