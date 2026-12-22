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
// Images are official Seeed product photos; the L card uses the official SenseCAP Solar Node P1-Pro photo.
export const TIERS = [
  {
    id: 's', tier: 'S', imgKey: 'od-t2000c', inset: 'od-s2110',
    status: { en: 'Nearly complete', zh: '即将完成' }, tone: 'active',
    name: { en: 'Open Datalogger (T2000-C)', zh: 'Open Datalogger（T2000-C）' },
    line: { en: 'Small battery and solar top panel, for low-power sampling, triggered capture and always-on audio.', zh: '小电池加顶部太阳能板，带周期采样、触发抓拍和常开声学这类低功耗负载。' },
    energy: [
      { en: '0.5 W', zh: '0.5 W' },
      { en: '14.8 Wh (4000 mAh)', zh: '14.8 Wh（4000 mAh）' },
      { en: '3.35 Wh/day', zh: '3.35 Wh/天' },
    ],
  },
  {
    id: 'm', tier: 'M', imgKey: 'od-combo',
    status: { en: 'In development', zh: '开发中' }, tone: 'open',
    name: { en: 'SenseCAP Combo 5-in-1 with 4G + LoRa', zh: 'SenseCAP Combo 五合一传感器（4G + LoRa）' },
    line: { en: 'Built-in 19.2 Wh battery and 1 W solar panel, a little more daily energy than S; runs over two weeks without sun.', zh: '内置 19.2 Wh 电池加 1 W 太阳能板，日均能量略高于 S；无太阳能时可运行两周以上。' },
    energy: [
      { en: '1 W', zh: '1 W' },
      { en: '19.2 Wh (5200 mAh)', zh: '19.2 Wh（5200 mAh）' },
      { en: '4.36 Wh/day', zh: '4.36 Wh/天' },
    ],
  },
  {
    id: 'l', tier: 'L', imgKey: 'od-p1pro',
    status: { en: 'In development', zh: '开发中' }, tone: 'open',
    name: { en: 'SenseCAP Solar Node P2', zh: 'SenseCAP Solar Node P2' },
    line: { en: 'Large battery and about 10 W of solar, enough for always-on vision and on-demand reCamera capture.', zh: '大电池加约 10 W 太阳能板，带得动常开视觉和按需唤醒的 reCamera。' },
    energy: [
      { en: 'About 10 W, MPPT', zh: '约 10 W，MPPT' },
      { en: '≥ 74 Wh (≥ 20,000 mAh)', zh: '≥ 74 Wh（≥ 20000 mAh）' },
      { en: '16.8 Wh/day', zh: '16.8 Wh/天' },
    ],
  },
];
export const ENERGY_LABELS = [
  { en: 'Solar', zh: '太阳能' },
  { en: 'Battery', zh: '电池' },
  { en: 'Daily budget', zh: '日均预算' },
];
export const TIER_INTERFACE = {
  en: 'All three tiers connect sensors and devices through the expansion port.',
  zh: '三档都经扩展口接入各类传感器与设备。',
};

// S / M / L comparison on /hardware/ (#tiers), energy first. Cells follow TIERS order.
export const TIER_COMPARE = [
  { row: { en: 'Solar panel', zh: '太阳能板' }, cells: [
    { en: '0.5 W top panel; 0.6–1.2 Wh/day', zh: '0.5 W 顶部面板；日发电 0.6–1.2 Wh' },
    { en: '1 W; 1.2–2.4 Wh/day', zh: '1 W；日发电 1.2–2.4 Wh' },
    { en: 'About 10 W, MPPT; 12–24 Wh/day', zh: '约 10 W，MPPT；日发电 12–24 Wh' },
  ] },
  { row: { en: 'Battery', zh: '电池' }, cells: [
    { en: '4000 mAh, 14.8 Wh; 10.1 Wh usable', zh: '4000 mAh，14.8 Wh；可用 10.1 Wh' },
    { en: '5200 mAh, 19.2 Wh; 13.1 Wh usable', zh: '5200 mAh，19.2 Wh；可用 13.1 Wh' },
    { en: '≥ 20,000 mAh (≤ 100 Wh), taken as 74 Wh; 50.3 Wh usable', zh: '≥ 20000 mAh（≤ 100 Wh），按 74 Wh 计；可用 50.3 Wh' },
  ] },
  { row: { en: 'Daily budget, 3 days without sun', zh: '3 天无日照日均预算' }, cells: [
    { en: '3.35 Wh/day', zh: '3.35 Wh/天' },
    { en: '4.36 Wh/day', zh: '4.36 Wh/天' },
    { en: '16.8 Wh/day', zh: '16.8 Wh/天' },
  ] },
  { row: { en: 'External power', zh: '外部供电' }, cells: [
    { en: 'None', zh: '无' },
    { en: 'USB-C 5 V / 2 A', zh: 'USB-C 5 V / 2 A' },
    { en: '12/24 V DC input', zh: '可接 12/24 V 直流' },
  ] },
  { row: { en: '12 V output', zh: '12 V 输出' }, cells: [
    { en: 'Through the S2110 Sensor Builder', zh: '经 S2110 Sensor Builder 扩展舱' },
    { en: '12 V / 0.35 A (about 4.2 W), with external power', zh: '12 V / 0.35 A（约 4.2 W），需外接电源' },
    { en: 'Two switched 5 V / 12 V outputs', zh: '两路可开关 5 V / 12 V' },
  ] },
  { row: { en: 'Connectivity', zh: '通信' }, cells: [
    { en: '4G', zh: '4G' },
    { en: '4G and LoRa', zh: '4G 与 LoRa' },
    { en: 'LoRa mesh (Meshtastic, MeshCore)', zh: 'LoRa Mesh（Meshtastic、MeshCore）' },
  ] },
];
export const TIER_ENERGY_NOTE = {
  en: 'Daily solar = panel power × 2–4 h of peak sun × system efficiency 0.6. Usable energy = nominal × depth of discharge 0.8 × conversion efficiency 0.85; daily budget = usable ÷ 3 days without sun. S: 14.8 × 0.8 × 0.85 = 10.1 Wh, ÷ 3 = 3.35 Wh/day. M: 5200 mAh × 3.7 V = 19.2 Wh, × 0.8 × 0.85 = 13.1 Wh, ÷ 3 = 4.36 Wh/day. L: 20,000 mAh × 3.7 V = 74 Wh, × 0.8 × 0.85 = 50.3 Wh, ÷ 3 = 16.8 Wh/day.',
  zh: '日发电 = 太阳能板功率 × 峰值日照 2–4 h × 系统效率 0.6。可用电量 = 标称 × 放电深度 0.8 × 转换效率 0.85；日均预算 = 可用电量 ÷ 3 天无日照。S：14.8 × 0.8 × 0.85 = 10.1 Wh，÷ 3 = 3.35 Wh/天。M：5200 mAh × 3.7 V = 19.2 Wh，× 0.8 × 0.85 = 13.1 Wh，÷ 3 = 4.36 Wh/天。L：20000 mAh × 3.7 V = 74 Wh，× 0.8 × 0.85 = 50.3 Wh，÷ 3 = 16.8 Wh/天。',
};

// Load × tier matrix. Daily energy per load from the review's load tables (single load, sensor side).
// Status per tier: ok = daily ≤ daily solar at 2 h of sun AND ≤ 3-day budget (S: 0.6 / 3.35; M: 1.2 / 4.36; L: 12 / 16.8);
// duty = above that, but fewer samples or wake-ups bring it back in range (or ≥ 4 h of sun);
// over = the stated mode exceeds the daily solar at 4 h or the 3-day budget; port = the load's power exceeds M's output
// ports (12 V / 0.35 A ≈ 4.2 W, 5 V / 0.35 A ≈ 1.75 W) and needs its own supply; ext = M needs its external
// USB-C 5 V / 2 A adapter: per the Combo user guide (wiring table, note in 4.2) 12 V sensors and the 12 V port run
// only on external power, not on the internal battery or solar panel.
export const LOAD_STATUS = {
  ok: { en: 'Runs long-term', zh: '可长期运行' },
  duty: { en: 'Wake or lower duty cycle', zh: '需唤醒或降占空比' },
  over: { en: 'Over budget', zh: '超出预算' },
  ext: { en: 'Needs external power', zh: '需外接电源' },
  port: { en: 'Exceeds port power; needs its own supply', zh: '超出端口供电，需独立电源' },
};
export const LOAD_MATRIX = [
  // 5 V / 3.3 V probes (Seeed datasheets, current at 24 V): pH S-pH-01 35 mA, start-up < 2 s; EC/TDS S-EC-01 40 mA idle,
  // 80 mA max, start-up < 2 s; light S-Light-01 7 mA; air T/H S-TH-01 4 mA. Power taken at 24 V as an upper bound;
  // each reading powers the probe 2–10 s (2 s start-up + an assumed 8 s read margin), 96 readings a day:
  // light 0.168 W → 0.009–0.045 Wh; T/H 0.096 W → 0.005–0.026 Wh; pH 0.84 W → 0.045–0.224 Wh; EC 1.92 W → 0.102–0.512 Wh.
  { load: { en: 'Periodic 5 V / 3.3 V probes (pH, EC, air temperature and humidity, light; every 15 min)', zh: '5 V / 3.3 V 周期探头（pH、EC、空气温湿度、光照，15 min 一次）' }, daily: '0.005–0.51',
    cells: [{ st: 'ok' }, { st: 'ok' }, { st: 'ok' }] },
  { load: { en: 'Periodic 12 V probes (dissolved oxygen, turbidity; every 15 min)', zh: '12 V 周期探头（溶解氧、浊度，15 min 一次）' }, daily: '0.24–0.48',
    cells: [{ st: 'ok' }, { st: 'ext' }, { st: 'ok' }] },
  { load: { en: 'Wake-up camera (WE2 trigger, 100 × 5 s)', zh: '唤醒式相机（WE2 触发，100 次 × 5 s）' }, daily: '0.017–0.058',
    cells: [{ st: 'ok' }, { st: 'ok' }, { st: 'ok' }] },
  { load: { en: 'Always-on audio (WE2)', zh: '常开声学（WE2）' }, daily: '0.41–0.48',
    cells: [{ st: 'ok' }, { st: 'ok' }, { st: 'ok' }] },
  { load: { en: 'Always-on vision on the WE2 (incl. Grove Vision AI V2)', zh: 'WE2 常开视觉（含 Grove Vision AI V2）' }, daily: '2.8–9.9',
    cells: [{ st: 'over' }, { st: 'ext' }, { st: 'ok' }] },
  { load: { en: 'reCamera, 50 wake-ups a day', zh: 'reCamera，每天唤醒 50 次' }, daily: '1.9–3.3',
    cells: [{ st: 'duty', note: { en: 'about 9–31 a day', zh: '约 9–31 次/天' } }, { st: 'ext', note: { en: 'from the 12 V port', zh: '经 12 V 口降压' } }, { st: 'ok' }] },
  { load: { en: 'reCamera Pro, 20 wake-ups a day', zh: 'reCamera Pro，每天唤醒 20 次' }, daily: '3.1–6.7',
    cells: [{ st: 'duty', note: { en: 'about 2–8 a day', zh: '约 2–8 次/天' } }, { st: 'port' }, { st: 'ok' }] },
  { load: { en: '12 V water-quality probe (YSI EXO2, every 15 min)', zh: '12 V 水质探头（YSI EXO2，15 min 一次）' }, daily: '2.0',
    cells: [{ st: 'duty' }, { st: 'ext' }, { st: 'ok' }] },
  { load: { en: '12 V weather station (WXT536, unheated)', zh: '12 V 气象站（WXT536，不加热）' }, daily: '1.0',
    cells: [{ st: 'duty', note: { en: 'or ≥ 4 h of sun', zh: '或日照 ≥ 4 h' } }, { st: 'ext' }, { st: 'ok' }] },
  { load: { en: 'Weather station heating, 2 h a day', zh: '气象站加热，每天 2 h' }, daily: '19.2',
    cells: [{ st: 'over' }, { st: 'port' }, { st: 'over' }] },
  { load: { en: 'reCamera, continuous 24 h', zh: 'reCamera 连续 24 h' }, daily: '48',
    cells: [{ st: 'over' }, { st: 'ext' }, { st: 'over' }] },
];
export const LOAD_NOTE = {
  en: 'Runs long-term: daily energy within the daily solar at 2 h of sun and within the 3-day budget (S 0.6 and 3.35 Wh; M 1.2 and 4.36 Wh; L 12 and 16.8 Wh). Wake or lower duty cycle: above that, but back in range with fewer samples or wake-ups, or with 4 h of sun. Over budget: the stated mode exceeds the daily solar at 4 h of sun or the 3-day budget. Needs external power: M runs 12 V sensors and its 12 V port only on its external USB-C 5 V / 2 A adapter, not on the internal battery or solar panel. M outputs 12 V / 0.35 A (about 4.2 W) and 5 V / 0.35 A (about 1.75 W): reCamera (about 2 W at full load) exceeds the 5 V port and runs from the 12 V port through a step-down; reCamera Pro (8–10 W) and weather-station heating (9.6 W) exceed the 12 V port and need their own supply. With external power connected, M’s budget rises above these figures. 5 V / 3.3 V probes: Seeed datasheets give current at 24 V (pH 35 mA, EC up to 80 mA, light 7 mA, air temperature and humidity 4 mA); power is taken at 24 V as an upper bound, with each reading powering the probe 2–10 s (start-up under 2 s per the datasheets, plus an assumed 8 s read margin), 96 times a day. Single-load estimates on the sensor side; base, 4G and conversion losses are not included, and near 0 °C budgets drop by about 30%.',
  zh: '可长期运行：日耗电不超过日照 2 h 的日发电，且不超过 3 天无日照日均预算（S 为 0.6 与 3.35 Wh，M 为 1.2 与 4.36 Wh，L 为 12 与 16.8 Wh）。需唤醒或降占空比：超出上述范围，减少采样或唤醒次数、或日照达 4 h 后可回到范围内。超出预算：该运行方式的日耗电高于日照 4 h 的日发电或 3 天无日照日均预算。需外接电源：M 接 12 V 传感器或从 12 V 口取电时，必须由外部 USB-C 5 V / 2 A 电源适配器供电，内置电池和太阳能板不能带 12 V 负载。M 对外输出 12 V / 0.35 A（约 4.2 W）与 5 V / 0.35 A（约 1.75 W）：reCamera 满载约 2 W，超过 5 V 口，需从 12 V 口降压供电；reCamera Pro 满载 8–10 W、气象站加热 9.6 W 超过 12 V 口，需独立电源。M 接外部供电后，预算可高于上述数值。5 V / 3.3 V 探头：Seeed 手册给出 24 V 下的电流（pH 35 mA、EC 最大 80 mA、光照 7 mA、空气温湿度 4 mA），按 24 V 计功率作为上限；每次读数上电 2–10 s（手册启动时间 < 2 s，另按 8 s 读数余量假设），每天 96 次。按单一负载在传感器端估算，未计底座、4G 与转换损耗；0 °C 附近预算约降 30%。',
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
