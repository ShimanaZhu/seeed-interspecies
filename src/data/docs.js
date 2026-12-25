/**
 * 文档章节 (Documentation Chapters — Ordered from Quick Start to Advanced)
 * Only publish complete chapters. Follow the quick-start example for the five sections:
 * 1. 这一章要做成什么 (Goal)
 * 2. 需要准备什么 (Prerequisites)
 * 3. 具体步骤 (Step-by-step)
 * 4. 做完应该看到什么 (Expected Output)
 * 5. 容易出错的地方 (Common Pitfalls)
 * Plus bottom cross-link: "谁这样用了" -> matched from PROJECTS via docSlugs.
 */
export const DOC_CHAPTERS = [
  {
    slug: 'quick-start',
    num: '01',
    title: 'Quick Start',
    titleZh: '快速上手',
    readTime: '30 min',
    readTimeZh: '约 30 分钟',
    summary: 'Unbox, wire power & first sensor, and capture your first live telemetry packet within 30 minutes.',
    summaryZh: '开箱、接线并采集到第一条数据。目标是半小时内完整跑通。',
    goal: 'Power up an Open Datalogger starter node (reCamera or SenseCAP Data Logger), connect it to your laptop or local network, and verify that your first timestamped observation record is captured cleanly.',
    goalZh: '点亮一套 Open Datalogger 入门节点（reCamera 或 SenseCAP 节点），完成基础接线与配网，并在 30 分钟内采集并看到第一条带时间戳的观测数据。',
    prereqs: [
      '1× Open Datalogger starter board (reCamera or SenseCAP 4G / LoRa node)',
      'Power supply and data cable specified for your device',
      '1× Sample Grove/RS485 sensor (temperature/humidity or built-in camera)',
      'Laptop with a browser and the setup guide for this model'
    ],
    prereqsZh: [
      'Open Datalogger 入门主控 1 套（reCamera 或 SenseCAP 4G / LoRa 节点）',
      '设备说明书指定的电源和数据线',
      '1 个示例传感器（如 Grove 温湿度传感器或 reCamera 自带摄像头）',
      '装有浏览器的电脑和对应型号的安装说明'
    ],
    steps: [
      {
        title: '1. Inspect the kit & connect the sensor port',
        titleZh: '1. 开箱检查并接入第一个传感器接口',
        body: 'With power disconnected, follow your device manual to fit any required antenna. For reCamera, uncover the lens. For a sensor node, check the voltage and interface before connecting one compatible sensor.',
        bodyZh: '断电状态下，按说明书安装设备需要的天线。使用 reCamera 时取下镜头盖。使用传感器节点时，先核对电压与接口，再接入一个兼容的传感器。',
      },
      {
        title: '2. Power on and open the local web console',
        titleZh: '2. 上电并打开本地配置控制台',
        body: 'Power up the device and open the setup address or app listed in its guide. Select your device. Confirm that its clock and time zone are correct before recording.',
        bodyZh: '接通电源，打开说明书标注的配置网址或应用，选择对应设备。记录前先核对设备的日期、时间和时区。',
      },
      {
        title: '3. Trigger your first capture & save locally',
        titleZh: '3. 触发首次采集并确认本地落盘',
        body: 'Take one test image or wait for a sensor update. Save the file or copy the reading, unit and timestamp into a spreadsheet. Here is one way to organize a record in JSON.',
        bodyZh: '试拍一张照片，或等传感器更新一次读数。保存文件，或将读数、单位和时间戳记入表格。下面是用 JSON 整理观测记录的示例。',
        code: `{\n  "node_id": "odl-node-01",\n  "timestamp": "2026-12-10T08:30:00Z",\n  "modality": "vision+env",\n  "detections": [{ "label": "insect", "confidence": 0.91 }],\n  "temp_c": 24.6\n}`,
      },
    ],
    expected: 'Open the saved record and check that you can identify the device, the observation time and the image or measurement. Repeat once and check that the timestamp changes.',
    expectedZh: '重新打开保存的记录，确认能找到设备编号、观测时间和图像或读数。再采一次，检查时间戳是否更新。',
    pitfalls: [
      'If a computer cannot see a USB device, check whether your cable supports data transfer.',
      'For radios that require an external antenna, check the manual before powering up.',
      'Timezone mismatch: always keep device clocks synced to UTC so multi-node field data aligns cleanly.'
    ],
    pitfallsZh: [
      '电脑无法识别 USB 设备时，先确认线缆是否支持数据传输。',
      '使用外接天线的型号，通电前按说明书检查天线连接。',
      '设备时间不同步：野外多节点采集务必统一使用 UTC 时间戳，避免后续时间序列错位。'
    ],
  },
];

// Keep the original titles for future authors. Only these redirects are published.
// Move a completed chapter back to DOC_CHAPTERS and remove its redirect.
export const DOC_REDIRECTS = [
  {
    slug: 'hardware',
    num: '02',
    redirect: '/hardware/',
    title: 'Hardware & Interfaces',
    titleZh: '硬件',
  },
  {
    slug: 'firmware',
    num: '03',
    redirect: '/docs/',
    title: 'Firmware & Configuration',
    titleZh: '固件',
  },
  {
    slug: 'sensors',
    num: '04',
    redirect: '/hardware/sensors/',
    title: 'Connecting Sensors',
    titleZh: '接传感器',
  },
  {
    slug: 'networking',
    num: '05',
    redirect: '/docs/',
    title: 'Networking & Backhaul',
    titleZh: '组网',
  },
  {
    slug: 'train-model',
    num: '06',
    redirect: '/docs/',
    title: 'Train Your Own Recognition Model',
    titleZh: '训练自己的识别模型',
  },
  {
    slug: 'data-platform',
    num: '07',
    redirect: '/docs/',
    title: 'Data Platform & Export',
    titleZh: '数据平台',
  },
  {
    slug: 'faq',
    num: '08',
    redirect: '/docs/',
    title: 'Frequently Asked Questions',
    titleZh: '常见问题',
  },
  {
    slug: 'changelog',
    num: '09',
    redirect: '/docs/',
    title: 'Changelog',
    titleZh: '更新记录',
  },
];

export const DOC_BY_SLUG = Object.fromEntries(DOC_CHAPTERS.map(d => [d.slug, d]));

// Entry points for newcomers, each with one task and an observable result.
export const LEARNING_PATH = [
  {
    title: 'Choose your hardware',
    titleZh: '选设备',
    task: 'Decide whether you need images, sound or a measurement. List the sensor, power source and recording method for one site.',
    taskZh: '先决定要看画面、听声音，还是测环境变化。为一个样点列出传感器、供电方式和记录方法。',
    link: '/hardware/sensors/', action: 'Compare sensors', actionZh: '对照传感器库',
  },
  {
    title: 'Choose a research method',
    titleZh: '选择研究方法',
    task: 'Compare ways to recognise calls, classify behaviour and check the reliability of model predictions.',
    taskZh: '对照野外研究中的采样方式、识别方法和验证结果，选择适合你的实验方案。',
    link: '/docs/literature/', action: 'Browse papers', actionZh: '浏览学术文献',
  },
  {
    title: 'Register a source',
    titleZh: '登记数据源',
    task: 'Once you have repeat observations, describe the units, update schedule and access terms. Omit precise locations and submit a request for review.',
    taskZh: '能持续观测后，写清数据单位、更新频率和访问范围。隐去精确位置，再提交登记申请。',
    link: '/network/data/', action: 'Explore the network', actionZh: '查看网络与接入方式',
  },
  {
    title: 'Try an application',
    titleZh: '尝试数据应用',
    task: 'Match counts to local weather by time. Mark missing observations separately from zero counts, then compare days with similar conditions.',
    taskZh: '按时间把计数和当地天气配对。分开标记缺测与零计数，再比较天气条件相近的几天。',
    link: '/applications/', action: 'See applications', actionZh: '看应用场景',
  },
];
