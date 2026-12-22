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

// Sensor library interfaces. The S2110 line follows the Seeed product page
// (seeedstudio.com/SenseCAP-XIAO-LoRaWAN-Controller-p-5474.html: "has one Grove and one RS485 connector").
export const SENSOR_INTERFACES = [
  // S base: Grove 4-pin (I2C + power), polled by the base, no interrupt line. USB-C is a debug port, sealed in the
  // field; events, classifications and readings go out over LoRa (4G is an expansion); raw media stays on microSD. M and L follow the tier brief of 2026-12-22 (see TIERS in hardware.js).
  { port: { en: 'Open Datalogger S · Grove I2C', zh: 'Open Datalogger S · 底座 Grove I2C' }, use: { en: 'I2C sensors and the S2110 Sensor Builder over a Grove connector with power; the base polls connected boards. The USB-C port is for debugging and maintenance only and stays sealed in the field.', zh: '经 Grove 接口接 I2C 传感器和 S2110 Sensor Builder 扩展舱，同时供电，由底座轮询。USB-C 仅用于调试和维护，野外使用时用防水塞封住。' } },
  { port: { en: 'Open Datalogger S · S2110 Sensor Builder', zh: 'Open Datalogger S · S2110 Sensor Builder 扩展舱' }, use: { en: '12 V sensors connect through the S2110 Sensor Builder: RS485 probes with 12 V supply, for weather stations and water-quality probes; it also has one Grove connector', zh: '12 V 传感器经 S2110 Sensor Builder 扩展舱接入：RS485 探头和 12 V 供电，用于气象站、水质探头；另有 1 个 Grove 接口' } },
  { port: { en: 'Open Datalogger M · RS485', zh: 'Open Datalogger M · RS485' }, use: { en: 'Up to 10 Modbus-RTU RS485 sensors through the S2110 Sensor Builder, alongside the built-in temperature, humidity, pressure, light and CO2 sensing', zh: '经 S2110 Sensor Builder 扩展舱最多接 10 个 Modbus-RTU RS485 传感器，另有内置温度、湿度、气压、光照与 CO2 测量' } },
  { port: { en: 'Open Datalogger L · sensor ports', zh: 'Open Datalogger L · 传感器口' }, use: { en: 'Two ports (M12 and cable gland), each with RS485 Modbus-RTU and switched 5 V / 12 V output, for weather stations and water-quality probes', zh: '两路（M12 与格兰头），均带 RS485 Modbus-RTU 和可开关的 5 V / 12 V 输出，接气象站与水质探头' } },
];

// Verified sensors: devices actually deployed in projects. Model names are read from projects.js
// (devices / devicesZh[device]); iface is filled only where the data or the Seeed product page states it.
export const VERIFIED_SENSORS = [
  // S700-C: seeedstudio.com/SenseCAP-S700-7-in-1-Compact-Weather-Station-Solar-Radiation-Radar-Rain-p-6587.html
  { project: 'tnc', device: 1, type: 'environment', iface: { en: 'RS485 (Modbus‑RTU) / SDI‑12', zh: 'RS485（Modbus‑RTU）/ SDI‑12' } },
  { project: 'tnc', device: 2, type: 'environment' },
  { project: 'buzzcam', device: 0, type: 'audio' },
  { project: 'buzzcam', device: 1, type: 'environment' },
  { project: 'crayfish', device: 0, type: 'vision' },
];
