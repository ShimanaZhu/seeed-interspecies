/**
 * 文档章节 (Documentation Chapters — Ordered from Quick Start to Advanced)
 * Every chapter strictly follows the 5-part structure:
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
  {
    slug: 'hardware',
    num: '02',
    title: 'Hardware & Interfaces',
    titleZh: '硬件',
    readTime: '15 min',
    readTimeZh: '约 15 分钟',
    summary: 'Supported boards, kits, enclosures, and pin-by-pin interface reference for field builds.',
    summaryZh: '介绍平台支持的主板与套件，以及每个物理接口分别接什么外设。',
    goal: 'Understand the modular Open Datalogger hardware stack — perception boards, edge compute, backhaul radios, and solar power — and know exactly which connector maps to which sensor.',
    goalZh: '全面了解 Open Datalogger 模块化硬件体系（感知模块、边缘算力、无线回传与供电），明确每块板子的接口定义与选型边界。',
    prereqs: [
      'Project scenario checklist (wildlife species, deployment duration, power availability)',
      'Basic familiarity with I2C, RS485, and SMA antenna connectors'
    ],
    prereqsZh: [
      '明确目标物种、连续部署时长与现场供电/网络条件',
      '了解基础接口常识（I2C / RS485 / SMA 天线接口）'
    ],
    steps: [
      {
        title: '1. Choose your core compute & perception board',
        titleZh: '1. 选择核心主控与感知硬件',
        body: 'For visual tasks like crayfish posture recognition, check that reCamera captures enough detail. Consider a SenseCAP 4G Data Logger for water and weather probes, or a GPS board with LoRa or Meshtastic for tracking.',
        bodyZh: '识别小龙虾姿态等视觉任务，可以先试拍，确认 reCamera 能拍清所需细节。水质与气象探头可搭配 SenseCAP 4G Data Logger，移动定位可评估 GPS 主板与 LoRa 或 Meshtastic 的组合。',
      },
      {
        title: '2. Map each interface port',
        titleZh: '2. 对照接口定义表完成接线规划',
        body: 'Use this example to sketch your wiring plan. Check pin assignments, voltage, drivers and connector types in the manuals for your exact board and sensor before connecting them.',
        bodyZh: '下表为接线规划示例。接入前请按实际主板和传感器型号核对说明书中的引脚定义、电压、驱动和连接器类型。',
        code: `S · Base Grove I2C + power  -> S2110 Sensor Builder and I2C sensors, polled by the base (Temp/Humidity, Light, Barometer, VOC)\nS · Base Grove I2C          -> Grove Vision AI V2 camera module\nS · Base USB-C              -> Debugging and maintenance only, sealed in the field\nS · Sensor Builder RS485+12V -> SenseCAP S700-C Weather, Industrial Water Probes\nS · Sensor Builder Grove    -> One additional Grove sensor\nS · Sensor Builder (vision) -> Infrared-triggered capture, screened on the WE2 board\nM · RS485                   -> Up to 10 Modbus-RTU sensors via the S2110 Sensor Builder\nL · M12 / gland ports       -> RS485 Modbus-RTU + switched 5V/12V (weather stations, water probes)\nLAN / network               -> reCamera video AI node (separate unit, mains or large solar)\nSMA-Female                  -> 868/915MHz LoRa or LTE 4G External Antenna\nXT30 / Solar IN (6-18V)     -> 10W-20W Solar Panel + MPPT Charge Controller`,
      },
      {
        title: '3. Select enclosure & weatherproofing rating',
        titleZh: '3. 选择适配环境的防护外壳',
        body: 'For rainforest or coastal saltwater sites (such as Deep Bay or Panama), specify IP66 polycarbonate enclosures, marine-grade stainless glands, and breather vents to prevent lens fogging.',
        bodyZh: '针对热带雨林或沿海盐雾环境（如香港后海湾、巴拿马林区），请选用 IP66 防护盒、耐腐蚀防水接头及防凝露透气阀，防止镜头起雾与焊点氧化。',
      },
    ],
    expected: 'A verified Bill of Materials (BOM) and port wiring sheet where every sensor voltage (3.3V / 5V / 12V) and bus protocol matches its assigned board header.',
    expectedZh: '完成一份核对无误的硬件 BOM 清单与端口接线图，所有传感器的供电电压（3.3V/5V/12V）和通信协议均与主板接口一一匹配。',
    pitfalls: [
      'Mixing 12V RS485 industrial probes directly into 3.3V Grove pins — route RS485 probes through the RS485 port on the S2110 Sensor Builder.',
      'Skipping desiccant packs inside sealed camera enclosures causes condensation overnight in humid forests.'
    ],
    pitfallsZh: [
      '切勿将 12V RS485 工业探头直接误接至 3.3V Grove 引脚，工业探头应接 S2110 Sensor Builder 扩展舱的 RS485 接口。',
      '高湿地区密封外壳内若未放置干燥剂与防凝露透气阀，夜间温差极易导致镜头内部起雾。'
    ],
  },
  {
    slug: 'firmware',
    num: '03',
    title: 'Firmware & Configuration',
    titleZh: '固件',
    readTime: '20 min',
    readTimeZh: '约 20 分钟',
    summary: 'How to flash the latest Open Datalogger firmware and edit device sampling & sleep profiles.',
    summaryZh: '如何烧录最新固件，以及如何修改采样间隔、休眠与触发参数。',
    goal: 'Flash the reproducible Open Datalogger firmware image onto your board and customize `config.yaml` for your field sampling schedule and power budget.',
    goalZh: '将最新版 Open Datalogger 开源固件烧录至设备，并通过 `config.yaml` 灵活调整采样周期、触发阈值与低功耗休眠策略。',
    prereqs: [
      'Open Datalogger hardware node + USB-C cable',
      'Latest release image from GitHub Releases (`odl-firmware-v1.4.img`)',
      'Flashing utility (`balenaEtcher`, `esptool`, or `odl-cli`)'
    ],
    prereqsZh: [
      'Open Datalogger 主控节点 + USB-C 数据线',
      '从 GitHub Releases 下载的对应版本固件镜像（如 `odl-firmware-v1.4.img`）',
      '烧录工具（balenaEtcher、esptool 或 `odl-cli`）'
    ],
    steps: [
      {
        title: '1. Download and verify the firmware image',
        titleZh: '1. 下载并校验固件版本',
        body: 'Fetch the release matching your board revision and check the SHA256 digest before flashing.',
        bodyZh: '按主板型号下载对应稳定版固件，并核对 SHA256 校验码确保文件完整。',
        code: `sha256sum odl-recamera-v1.4.0.img.xz\n# Write to microSD or eMMC via CLI\nxzcat odl-recamera-v1.4.0.img.xz | sudo dd of=/dev/sdX bs=4M status=progress`,
      },
      {
        title: '2. Edit device sampling and sleep settings',
        titleZh: '2. 修改采样频率与休眠配置',
        body: 'Mount the `ODL_CONF` partition and update `config.yaml` to set node ID, duty cycle, and trigger mode.',
        bodyZh: '在 `ODL_CONF` 分区编辑 `config.yaml`，设置节点编号、采样间隔、关键帧上传条件与深度休眠时长。',
        code: `node_id: "panama-mothbox-03"\nsampling:\n  interval_sec: 300\n  night_only: true\nedge_ai:\n  model: "/models/moth-yolo-v8n.cvimodel"\n  confidence_threshold: 0.45\n  upload_keyframe: true`,
      },
      {
        title: '3. Reboot and confirm firmware version',
        titleZh: '3. 重启并验证固件生效',
        body: 'Restart the device and check the boot banner or Web UI status badge to confirm v1.4.0 is active with your custom profile loaded.',
        bodyZh: '重启设备后查看启动日志或 Web 控制台，确认版本号为 v1.4.0 且自定义配置已被正确加载。',
      },
    ],
    expected: 'Device boots cleanly into v1.4.0, logs `config loaded: panama-mothbox-03`, and enters the configured duty-cycle loop automatically.',
    expectedZh: '设备正常启动进入 v1.4.0，串口或 Web 日志显示已加载自定义 `node_id` 与采样配置，并按设定周期自动运行。',
    pitfalls: [
      'YAML indentation errors (tabs instead of spaces) will fall back to default settings — validate YAML before ejecting the drive.',
      'Setting sampling intervals too short (<10s) on solar-only nodes can drain the battery during consecutive cloudy days.'
    ],
    pitfallsZh: [
      '修改 `config.yaml` 时若混用 Tab 与空格导致格式错误，设备会回退至默认配置，请务必先校验 YAML 语法。',
      '纯太阳能供电节点如果采样周期过短（如小于 10 秒），在连续阴雨天容易耗尽电池。'
    ],
  },
  {
    slug: 'sensors',
    num: '04',
    title: 'Connecting Sensors',
    titleZh: '接传感器',
    readTime: '20 min',
    readTimeZh: '约 20 分钟',
    summary: 'Supported environmental, acoustic, olfactory, and optical sensors — wiring and reading live values.',
    summaryZh: '支持哪些环境、声学、嗅觉与光学传感器，如何正确接线并读取原始数据。',
    goal: 'Connect one or more field sensors (weather, water quality, stereo microphone, or olfactory module) to Open Datalogger and verify calibrated readings.',
    goalZh: '将气象、水质、立体声麦克风或嗅觉模块接入 Open Datalogger，并完成驱动启用与校准读数验证。',
    prereqs: [
      'Flashed Open Datalogger node',
      'Target sensor(s): e.g., SenseCAP S700-C, dissolved oxygen probe, I2S stereo mic, or VOC sensor',
      'Multimeter & waterproofing sealant for outdoor connectors'
    ],
    prereqsZh: [
      '已烧录固件的 Open Datalogger 节点',
      '目标传感器（如 SenseCAP S700-C、溶解氧探头、立体声麦克风或嗅觉传感器）',
      '万用表与户外防水胶圈 / 硅脂'
    ],
    steps: [
      {
        title: '1. Enable the sensor driver in config.yaml',
        titleZh: '1. 在配置文件中启用对应传感器驱动',
        body: 'Confirm that your firmware supports the sensor. Set the bus address and interval for one device first. The YAML below is an example, and the settings vary by firmware.',
        bodyZh: '先确认固件支持这款传感器，再为一个设备设置总线地址与采集周期。下方配置为示例，具体字段以固件说明为准。',
        code: `sensors:\n  - name: "weather_s700c"\n    bus: "rs485"\n    modbus_addr: 1\n    baudrate: 9600\n  - name: "stereo_mic"\n    bus: "i2s"\n    sample_rate: 48000`,
      },
      {
        title: '2. Wire power, ground, and signal lines',
        titleZh: '2. 完成供电与信号接线',
        body: 'Match A+/B- polarity on RS485 buses and ensure shared ground reference across external water-quality probes.',
        bodyZh: 'RS485 总线注意核对 A+/B- 极性；多路水质探头接入时确保共地并做好线缆防拉脱固定。',
      },
      {
        title: '3. Run diagnostic read test',
        titleZh: '3. 运行传感器自检命令读取数值',
        body: 'Check for readings using your device’s diagnostic tool and follow the sensor manual for calibration. Example command and output for a compatible setup follow.',
        bodyZh: '用设备配套的诊断工具检查读数，按探头说明完成校准。下方为兼容环境中的示例命令与输出。',
        code: `odl-cli sensor test --all\n# Output:\n# [OK] weather_s700c  temp=25.4C  rh=78.2%  wind=2.1m/s\n# [OK] stereo_mic     rms=-34.2dBFS  48kHz stereo ready`,
      },
    ],
    expected: 'Every enabled sensor returns `[OK]` with physically plausible values and zero CRC/timeout warnings over 10 consecutive polls.',
    expectedZh: '所有已启用传感器连续 10 次轮询均返回 `[OK]`，数值符合真实物理量程且无 CRC 校验或超时报错。',
    pitfalls: [
      'If a probe times out, verify the bus address, speed and wiring against the manuals for both devices.',
      'Marine/brackish water destroys standard stainless probes within weeks; always specify titanium or corrosion-resistant housings for tidal wetlands.'
    ],
    pitfallsZh: [
      '如遇通信超时，先核对地址与波特率，再按两端设备的说明书检查接线。',
      '潮汐湿地或海水环境会在几周内腐蚀普通不锈钢外壳探头，务必选用钛合金或专用抗腐蚀型号。'
    ],
  },
  {
    slug: 'networking',
    num: '05',
    title: 'Networking & Backhaul',
    titleZh: '组网',
    readTime: '25 min',
    readTimeZh: '约 25 分钟',
    summary: 'Configuring LoRa/Meshtastic nodes, mountain relays, gateways, and 4G cellular uplinks.',
    summaryZh: '节点与网关如何配对组网，以及在无蜂窝野外如何把关键数据稳定传回来。',
    goal: 'Establish a resilient field uplink — choosing between LoRa/Meshtastic low-power mesh for remote valleys and 4G LTE for high-bandwidth environmental stations — and verify end-to-end delivery.',
    goalZh: '根据野外场景搭建可靠的无线回传链路（山区/密林采用 LoRa/Meshtastic 低功耗组网，持续供电站点采用 4G 回传），并验证数据端到端送达。',
    prereqs: [
      'At least 1 field node + 1 LoRaWAN/Meshtastic gateway (or active IoT SIM card for 4G)',
      'Matched regional frequency band (EU868 / US915 / AS923 / CN470)',
      'Line-of-sight elevation plan for relay placement'
    ],
    prereqsZh: [
      '至少 1 个野外节点 + 1 台 LoRaWAN/Meshtastic 网关（若走 4G 则准备物联网 SIM 卡）',
      '确认当地合法频段（EU868 / US915 / AS923 / CN470）',
      '山区或密林中继点位的高程视距规划'
    ],
    steps: [
      {
        title: '1. Configure region & channel keys on node and gateway',
        titleZh: '1. 在节点与网关上配置相同频段与加密信道',
        body: 'Set identical regional frequency plans and AES channel keys across every node and relay in your deployment.',
        bodyZh: '确保同一部署区内的采集节点、中继节点和网关使用完全一致的频段规划与加密信道密钥。',
        code: `network:\n  mode: "lora_mesh"   # options: lora_mesh | lorawan | cellular_4g\n  region: "AS923"\n  tx_power_dbm: 20\n  keyframe_max_kb: 45`,
      },
      {
        title: '2. Position ridge relays & test link margin',
        titleZh: '2. 布设山脊中继并实测信号余量',
        body: 'Mount gateway/relay antennas at least 2 meters above ground or canopy breaks, then run a ping/RSSI walk test.',
        bodyZh: '将网关或中继天线架高至距地面/林冠至少 2 米以上，执行拉距测试并记录 RSSI 与 SNR 余量。',
      },
      {
        title: '3. Verify store-and-forward offline buffering',
        titleZh: '3. 验证断网缓存与断点续传',
        body: 'Temporarily disconnect the gateway for 15 minutes and confirm queued observations automatically flush when connectivity returns.',
        bodyZh: '人为断开网关 15 分钟后再恢复连接，确认节点本地缓存的观测记录自动补传且不丢数据。',
      },
    ],
    expected: 'Consistent uplink packets arriving at your gateway/cloud endpoint with SNR > -10 dB (LoRa) or stable LTE registration, and automatic backfill after temporary outages.',
    expectedZh: '网关或云端持续收到心跳与观测报文（LoRa 信噪比 SNR > -10 dB 或 4G 稳定驻网），且短暂断网恢复后历史缓存自动补齐。',
    pitfalls: [
      'Dense wet rainforest foliage attenuates 2.4GHz severely — rely on Sub-GHz LoRa or 2021-style low-power sub-GHz backhaul for keyframes.',
      'Transmitting raw video over cellular or LoRa drains batteries fast: always filter on-device and send structured counts + compressed keyframes.'
    ],
    pitfallsZh: [
      '潮湿密林对 2.4GHz 信号衰减极严重，林区请优先采用 Sub-GHz LoRa 或低功耗长距中继方案。',
      '切忌直接无线回传整段原始视频：应始终在端侧完成筛选，只回传结构化计数与压缩关键帧。'
    ],
  },
  {
    slug: 'train-model',
    num: '06',
    title: 'Train Your Own Recognition Model',
    titleZh: '训练自己的识别模型',
    readTime: '45 min',
    readTimeZh: '约 45 分钟',
    summary: 'Collect field samples, label species or behaviors, train a lightweight model, and deploy it back onto the device.',
    summaryZh: '完整流程：采集物种样本、标注数据集、训练轻量模型并部署回设备端侧运行。',
    goal: 'Go from raw field photos or audio clips to a quantized YOLO / audio classifier running directly on reCamera or an edge acoustic node.',
    goalZh: '从野外原始图像或录音出发，完成数据标注、轻量模型训练与量化转换，并将模型放回 reCamera 等端侧设备实现本地自动识别。',
    prereqs: [
      '200–2,000 representative field images (covering day/night, rain, partial occlusion) or labeled audio clips',
      'Annotation tool (Label Studio / Roboflow / CVAT)',
      'Python 3.10+ environment or cloud GPU notebook for training'
    ],
    prereqsZh: [
      '200–2,000 张具有代表性的现场样本（尽量覆盖昼夜、阴雨与遮挡场景）或标注音频片段',
      '数据标注工具（Label Studio / Roboflow / CVAT）',
      'Python 3.10+ 训练环境或云端 GPU Notebook'
    ],
    steps: [
      {
        title: '1. Curate & label a field-realistic dataset',
        titleZh: '1. 整理并标注贴近真实野外的样本集',
        body: 'Include hard negatives (swaying leaves, rain droplets, shadows) alongside target species so the field model avoids false triggers.',
        bodyZh: '除目标物种外，务必加入一定比例的负样本（晃动树叶、雨滴、光影变化），显著降低野外误触发率。',
      },
      {
        title: '2. Train and export to INT8 quantized edge format',
        titleZh: '2. 训练轻量网络并导出 INT8 端侧量化模型',
        body: 'Fine-tune a compact YOLO-n or MobileNet-Audio backbone, export ONNX, and compile to `.cvimodel` for reCamera NPU acceleration.',
        bodyZh: '基于轻量版 YOLO-n 或声学分类网络微调，导出 ONNX 并编译为适配 reCamera NPU 的 INT8 量化模型（`.cvimodel`）。',
        code: `# Example: fine-tune lightweight detector & export\nyolo detect train data=species.yaml model=yolo11n.pt imgsz=640 epochs=80\nyolo export model=runs/detect/train/weights/best.pt format=onnx opset=12`,
      },
      {
        title: '3. Deploy to device & benchmark latency',
        titleZh: '3. 部署至设备并实测推理速度与准确率',
        body: 'Upload the compiled model via Web UI or SCP into `/models/`, update `config.yaml`, and verify real-time FPS and confidence scores on live feed.',
        bodyZh: '通过控制台或 SCP 将模型上传至设备 `/models/` 目录，更新 `config.yaml` 中的模型路径并实测帧率与置信度。',
      },
    ],
    expected: 'The device runs local inference at 10–20 FPS (or <150ms per audio window) with precision/recall validated on unseen field footage.',
    expectedZh: '设备在脱离云端 GPU 的情况下稳定本地推理（视觉 10–20 FPS 或声学单窗 <150ms），并在未见过的野外测试集上达到预期查准率与查全率。',
    pitfalls: [
      'Training only on zoo or lab daylight images causes sharp accuracy drops under nocturnal IR illumination.',
      'Always evaluate on held-out camera locations (location split), not random frame splits from the same burst.'
    ],
    pitfallsZh: [
      '只用白天或实验室照片训练的模型，在夜间红外补光条件下准确率会大幅下降，务必混入夜间样本。',
      '验证集切忌与训练集混自同一次连拍序列，应按“不同机位/不同日期”切分，避免虚高指标。'
    ],
  },
  {
    slug: 'data-platform',
    num: '07',
    title: 'Data Platform & Export',
    titleZh: '数据平台',
    readTime: '15 min',
    readTimeZh: '约 15 分钟',
    summary: 'Use your own dashboard to check readings, set alerts and prepare a CSV or JSON export.',
    summaryZh: '在团队已有的数据看板上核对读数、设置告警并整理 CSV 或 JSON 文件。',
    goal: 'Use a platform your team already operates. Check a data stream and prepare a sample for review. This site takes source registration requests by email and does not host your data.',
    goalZh: '用团队自己的数据平台确认观测记录持续更新，并整理一份可供核对的样本。本站通过邮件受理数据源登记申请，暂不提供数据托管。',
    prereqs: [
      'At least one networked Open Datalogger node sending telemetry',
      'Access to a dashboard with export and alert tools',
      'Sensitive-species masking policy reviewed before sharing publicly'
    ],
    prereqsZh: [
      '至少 1 个已联网回传数据的 Open Datalogger 节点',
      '团队看板的导出和告警设置权限',
      '公开分享前已核对濒危物种敏感位置脱敏规则'
    ],
    steps: [
      {
        title: '1. Register node & verify live stream',
        titleZh: '1. 注册节点并确认实时数据流',
        body: 'Bind your node EUI / ID in the dashboard and confirm timestamps, battery voltage, and sensor streams appear on the timeline.',
        bodyZh: '在看板中绑定节点 ID，确认时间戳、电池电压与各传感通道曲线正常更新。',
      },
      {
        title: '2. Configure threshold alerts',
        titleZh: '2. 配置生态事件与设备健康告警',
        body: 'Agree on local thresholds for ecological changes and device health. Test alerts for a drop in dissolved oxygen and for a missed update.',
        bodyZh: '和团队确认适合当地的生态与设备告警阈值，分别测试溶解氧骤降和设备长时间未回传两类提醒。',
      },
      {
        title: '3. Export reproducible datasets with metadata',
        titleZh: '3. 导出带元数据的标准科研数据集',
        body: 'Export a short time range as CSV or JSON. Check units, timestamps and gaps. Remove exact locations and identifiers from the copy before sharing, and agree on who can use it. The row below is an example.',
        bodyZh: '选取一小段记录，导出 CSV 或 JSON。核对单位、时间戳与缺测情况。分享前从副本中移除精确位置及身份信息，并确认谁可以使用。下方为示例记录。',
        code: `site,timestamp_utc,water_temp_c,access\nA,2026-10-01T08:00:00Z,22.5,private`,
      },
    ],
    expected: 'Live time-series charts, verified alert notifications, and a clean CSV/JSON export containing sensor units, node metadata, and UTC timestamps.',
    expectedZh: '看板正常呈现连续曲线与关键帧，告警通知可准确触发，导出的 CSV/JSON 文件包含完整单位、节点元数据与 UTC 时间戳。',
    pitfalls: [
      'Never publish exact GPS coordinates of endangered wildlife or nesting sites — always enable coordinate generalization before public dataset release.'
    ],
    pitfallsZh: [
      '切勿公开濒危物种、繁殖点或巢穴的精确 GPS 坐标——对外发布数据集前务必启用坐标脱敏与权限分级。'
    ],
  },
  {
    slug: 'faq',
    num: '08',
    title: 'Frequently Asked Questions',
    titleZh: '常见问题',
    readTime: '10 min',
    readTimeZh: '约 10 分钟',
    summary: 'Field-tested fixes for the places teams get stuck most often: solar sizing, moisture, LoRa dropouts, and false triggers.',
    summaryZh: '汇总野外与实验室实操中最常卡住的问题及一线排查方案。',
    goal: 'Quickly diagnose and resolve the most frequent hardware, power, connectivity, and field-durability issues without waiting on support.',
    goalZh: '快速定位并解决野外供电、防潮防腐、通信中断与 AI 误触发等高频问题，减少现场返工。',
    prereqs: [
      'Node diagnostic logs (`odl-cli logs --tail 200`)',
      'Current battery voltage and RSSI/SNR readings'
    ],
    prereqsZh: [
      '节点最新运行日志（`odl-cli logs --tail 200`）',
      '当前电池电压与信号 RSSI / SNR 读数'
    ],
    steps: [
      {
        title: 'Q1: My node stops reporting at 3 AM every night.',
        titleZh: 'Q1：节点每天凌晨 3 点左右掉线，白天又自动恢复？',
        body: 'Classic under-sized solar/battery budget. Increase sleep interval between bursts, disable continuous Wi-Fi AP after setup, and use LiFePO4 packs rated for ≥3 autonomous cloudy days.',
        bodyZh: '典型的太阳能/电池容量不足现象。请拉长采样间隔、部署后关闭常驻 Wi-Fi 热点，并按“至少支持连续 3 个阴雨天自持”配置磷酸铁锂电池包。',
      },
      {
        title: 'Q2: Lens fogs up or connectors corrode after two weeks outdoors.',
        titleZh: 'Q2：户外放置两周后镜头起雾或金属接头生锈？',
        body: 'Install an ePTFE pressure-equalizing breather vent, place rechargeable silica gel packets inside the case, coat exposed contacts with dielectric grease, and avoid non-marine steel hardware near coastlines.',
        bodyZh: '外壳加装防水透气平衡阀并内置干燥剂，外部端子涂覆防潮绝缘硅脂；沿海湿地务必更换为耐盐雾不锈钢/钛合金紧固件。',
      },
      {
        title: 'Q3: Too many false detections from wind-blown vegetation.',
        titleZh: 'Q3：风吹草动导致视觉误触发过多？',
        body: 'Raise `confidence_threshold` from 0.35 to 0.50, require 2 consecutive frames before uploading a keyframe, and add local wind-blown foliage images as negative examples when retraining.',
        bodyZh: '将 `confidence_threshold` 适当提高至 0.50，开启“连续 2 帧命中再回传关键帧”策略，并将现场空拍树叶加入负样本重新微调。',
      },
    ],
    expected: 'You can isolate whether a field issue is power, sealing, RF link, or model-threshold related within 10 minutes.',
    expectedZh: '在 10 分钟内快速区分现场故障属于供电、密封、无线链路还是模型阈值问题，并立即采取对应措施。',
    pitfalls: [
      'Skipping a 48-hour bench soak test before traveling to a remote reserve — always run a full simulated duty cycle indoors first.'
    ],
    pitfallsZh: [
      '出发进保护区前未做 48 小时连续拷机测试——务必先在室内跑满至少两天真实休眠/采集循环再带往野外。'
    ],
  },
  {
    slug: 'changelog',
    num: '09',
    title: 'Changelog',
    titleZh: '更新记录',
    readTime: '5 min',
    readTimeZh: '约 5 分钟',
    summary: 'Chronological log of hardware kits, firmware releases, schemas, and documentation updates.',
    summaryZh: '按日期记录产品硬件、固件、数据规范与文档的每一次变更。',
    goal: 'Track every release across Open Datalogger firmware, hardware replication kits, and field documentation so your deployed nodes stay reproducible.',
    goalZh: '按时间线追踪 Open Datalogger 固件、硬件复制包与文档的版本演进，确保已部署节点可追溯、可升级。',
    prereqs: [
      'Check your current node version with `odl-cli version`'
    ],
    prereqsZh: [
      '可通过 `odl-cli version` 查看当前节点运行的版本号'
    ],
    steps: [
      {
        title: '2026-10-15 · v1.4.0 — Unified Multi-Modal Schema & Keyframe Uplink',
        titleZh: '2026-10-15 · v1.4.0 — 统一多模态数据规范与低带宽关键帧回传',
        body: 'Added compressed 45KB keyframe upload pipeline for reCamera over sub-GHz links; published the 4.9 MB Moth 8-Class Detector RKNN app package (mAP50 ≈ 0.72) and reCamera Pro pilot benchmark; added step-by-step model training chapter.',
        bodyZh: '新增 reCamera 低带宽关键帧（≤45KB）压缩回传管线；发布 4.9MB「Moth 8-Class Detector」端侧 RKNN 应用包（mAP50 ≈ 0.72）及试点对比复盘；补全端侧模型训练完整教程。',
      },
      {
        title: '2026-09-02 · v1.3.0 — SenseCAP 4G + Corrosion-Resistant Water Probes',
        titleZh: '2026-09-02 · v1.3.0 — SenseCAP 4G 与抗腐蚀水质传感器集成',
        body: 'Documented RS485 Modbus templates for Deep Bay tidal wetland deployment and added dissolved-oxygen threshold alerting guide.',
        bodyZh: '沉淀香港后海湾潮汐湿地 RS485 Modbus 接入模板，新增溶解氧骤降阈值告警配置说明。',
      },
      {
        title: '2026-07-17 · v1.0.0 — Initial Open Datalogger Framework',
        titleZh: '2026-07-17 · v1.0.0 — 开源研究体系与基础文档发布',
        body: 'Published initial bilingual repository structure, JSON data schemas, sensitive wildlife location governance guidelines, and six research domain templates.',
        bodyZh: '发布首版双语开源框架、通用野外数据 JSON Schema、敏感物种位置治理规范与六大研究领域框架。',
      },
    ],
    expected: 'Clear visibility into breaking changes, recommended upgrade paths, and newly verified hardware combinations.',
    expectedZh: '清晰掌握各版本新增能力、兼容性变化以及最新经过野外验证的硬件组合。',
    pitfalls: [
      'Always back up `config.yaml` before upgrading across minor firmware versions.'
    ],
    pitfallsZh: [
      '跨版本升级固件前，请先备份 `ODL_CONF/config.yaml` 配置文件。'
    ],
  },
];

export const DOC_BY_SLUG = Object.fromEntries(DOC_CHAPTERS.map(d => [d.slug, d]));

// The workshop is a standalone field exercise, separate from the technical chapters.
export const BIRD_WORKSHOP = {
  slug: 'workshop',
  title: 'Record your first bird observation',
  titleZh: '记录第一次鸟类观测',
  summary: 'All you need is a timer and a window or a spot in a park. Count birds, check the record, and save it as a CSV without a sensor or an account.',
  summaryZh: '准备一个计时器，在窗边或公园找个位置。无需传感器或账号，就能完成一次计数、核对结果并保存 CSV 文件。',
  steps: [
    {
      title: 'Choose a fixed view',
      titleZh: '固定一块观察范围',
      body: 'Choose a tree or a patch of water you can watch from a distance. Call the spot Site A. Note the start time and set a five-minute timer. Leave nests undisturbed and omit precise locations.',
      bodyZh: '选一棵树或一小片水面，远远观察，记作样点 A。记下开始时间，设定五分钟倒计时。不要靠近巢穴，也不用填写精确位置。',
    },
    {
      title: 'Keep the highest simultaneous count',
      titleZh: '只记同一时刻的最大值',
      body: 'If you see two birds, then four, then one, enter 4. Enter 0 if you watched for all five minutes and saw none. If interrupted, start a new session.',
      bodyZh: '如果先看到两只，后来看到四只，最后只剩一只，就填 4。看满五分钟，一只也没出现就填 0。中途离开则重新计时。',
    },
    {
      title: 'Compare two visits',
      titleZh: '复查并比较两次观测',
      body: 'Download the private record and check the time and count. Return at another hour and use the same view and duration. Compare both counts before proposing a project. Two visits alone cannot establish a population trend.',
      bodyZh: '下载私人记录并核对时间和数量。换个时段，在相同范围再看五分钟，对比两次结果。可以据此提出研究问题，仅凭两次观测还无法判断种群趋势。',
    },
  ],
};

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
    title: 'Run a small project',
    titleZh: '做一次小实验',
    task: 'Try a five-minute bird count. Use a timer and save one observation as a CSV before setting up a device.',
    taskZh: '还没有设备也可以开始。跟着工作坊做五分钟鸟类计数，保存第一份 CSV 观测表。',
    link: '/docs/workshop/', action: 'Start the workshop', actionZh: '开始自学工作坊',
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
