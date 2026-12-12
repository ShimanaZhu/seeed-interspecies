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
      '1× USB-C data cable + 5V/2A power adapter (or LiFePO4 battery pack)',
      '1× Sample Grove/RS485 sensor (temperature/humidity or built-in camera)',
      'Laptop with Chrome/Edge browser and Git/CLI installed'
    ],
    prereqsZh: [
      'Open Datalogger 入门主控 1 套（reCamera 或 SenseCAP 4G / LoRa 节点）',
      'USB-C 数据线 1 根 + 5V/2A 电源（或野外锂电池包）',
      '1 个示例传感器（如 Grove 温湿度传感器或 reCamera 自带摄像头）',
      '装有现代浏览器的电脑（可选安装串口工具或 SSH 客户端）'
    ],
    steps: [
      {
        title: '1. Inspect the kit & connect the sensor port',
        titleZh: '1. 开箱检查并接入第一个传感器接口',
        body: 'Verify antenna connectors before powering on (never power a LoRa/4G radio without an antenna attached). Plug the Grove/I2C sensor into Port A or confirm the reCamera lens cap is removed.',
        bodyZh: '上电前务必先拧紧 LoRa / 4G 天线（切勿空载通电以免损坏射频前端）。将 Grove / I2C 传感器接入 Port A，或取下 reCamera 镜头保护盖。',
      },
      {
        title: '2. Power on and open the local web console',
        titleZh: '2. 上电并打开本地配置控制台',
        body: 'Connect via USB-C. Wait ~20 seconds for the status LED to blink green steadily, then open the local dashboard in your browser or inspect via SSH.',
        bodyZh: '通过 USB-C 供电并等待约 20 秒，待状态指示灯呈绿色规律闪烁后，在浏览器访问本地控制台或通过 SSH 登录查看实时日志。',
        code: `# Verify node reachability over USB-C RNDIS\nping 192.168.42.1\n\n# Stream live JSON telemetry events\ncurl -s http://192.168.42.1:8080/api/v1/latest | jq .`,
      },
      {
        title: '3. Trigger your first capture & save locally',
        titleZh: '3. 触发首次采集并确认本地落盘',
        body: 'Click "Test Capture" in the dashboard or wait one 10-second sampling interval. Confirm that a JSON observation file is written to local storage with ISO-8601 UTC timestamp.',
        bodyZh: '在控制台中点击「测试采集」或等待一个 10 秒采样周期，确认本地存储中已生成带 UTC 时间戳的标准 JSON 观测记录。',
        code: `{\n  "node_id": "odl-node-01",\n  "timestamp": "2026-12-10T08:30:00Z",\n  "modality": "vision+env",\n  "detections": [{ "label": "insect", "confidence": 0.91 }],\n  "temp_c": 24.6\n}`,
      },
    ],
    expected: 'You should see a steady green status LED, a live preview or sensor reading updating in the browser console, and a valid JSON observation packet stored locally without error flags.',
    expectedZh: '你应该看到绿色状态灯稳定闪烁、浏览器控制台中出现实时图像或传感器数值刷新，且本地日志输出无报错的标准 JSON 数据包。',
    pitfalls: [
      'Using a charge-only USB-C cable: switch to a full data-capable USB-C cable if 192.168.42.1 does not respond.',
      'Forgetting to attach the LoRa/4G antenna before applying power — always screw the SMA antenna in first.',
      'Timezone mismatch: always keep device clocks synced to UTC so multi-node field data aligns cleanly.'
    ],
    pitfallsZh: [
      '使用了仅支持充电的 USB-C 线：若无法访问 192.168.42.1，请更换支持数据传输的 USB-C 线缆。',
      '忘记拧天线就上电：请务必先安装 SMA 天线再通电，避免射频模块受损。',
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
      'Basic familiarity with I2C, UART, RS485, and SMA antenna connectors'
    ],
    prereqsZh: [
      '明确目标物种、连续部署时长与现场供电/网络条件',
      '了解基础接口常识（I2C / UART / RS485 / SMA 天线接口）'
    ],
    steps: [
      {
        title: '1. Choose your core compute & perception board',
        titleZh: '1. 选择核心主控与感知硬件',
        body: 'Use reCamera for on-device computer vision (YOLO, stripe re-ID, moth counting); use SenseCAP 4G Data Logger for high-power continuous environmental & water-quality probes; pair with LoRa/Meshtastic tracker boards for mobile wildlife telemetry.',
        bodyZh: '需要端侧视觉识别（如物种计数、行为检测）选 reCamera；需要长期稳定回传多路水质/气象工业探头选 SenseCAP 4G Data Logger；需要移动个体定位选低功耗 GPS + LoRa/Meshtastic 追踪板。',
      },
      {
        title: '2. Map each interface port',
        titleZh: '2. 对照接口定义表完成接线规划',
        body: 'Every Open Datalogger carrier board follows a unified interface convention so sensors remain swappable across projects.',
        bodyZh: 'Open Datalogger 载板遵循统一接口约定，方便在不同项目间快速复用传感器：',
        code: `Port A (Grove I2C, 3.3V)  -> Temp/Humidity, Light, Barometer, VOC/Olfactory\nPort B (Grove UART)       -> GPS Module, Ultrasonic / Acoustic Co-processor\nPort C (RS485 / Modbus)   -> SenseCAP S700-C Weather, Industrial Water Probes\nCSI / USB-C               -> reCamera Optical Sensor / Thermal Module\nSMA-Female                -> 868/915MHz LoRa or LTE 4G External Antenna\nXT30 / Solar IN (6-18V)   -> 10W-20W Solar Panel + MPPT Charge Controller`,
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
      'Mixing 12V RS485 industrial probes directly into 3.3V Grove pins — always route RS485 probes through the isolated Modbus terminal.',
      'Skipping desiccant packs inside sealed camera enclosures causes condensation overnight in humid forests.'
    ],
    pitfallsZh: [
      '切勿将 12V RS485 工业探头直接误接至 3.3V Grove 引脚，工业探头必须走隔离 RS485 端子。',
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
        body: 'Declare the bus address and polling interval for each attached probe.',
        bodyZh: '在 `config.yaml` 的 `sensors` 字段中声明总线类型、Modbus/I2C 地址与采集周期。',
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
        body: 'Run the built-in CLI probe check to verify non-null readings and perform 2-point calibration where required (e.g., pH / dissolved oxygen).',
        bodyZh: '运行内置自检命令检查读数是否正常非空，并对 pH、溶解氧等化学探头执行两点标定。',
        code: `odl-cli sensor test --all\n# Output:\n# [OK] weather_s700c  temp=25.4C  rh=78.2%  wind=2.1m/s\n# [OK] stereo_mic     rms=-34.2dBFS  48kHz stereo ready`,
      },
    ],
    expected: 'Every enabled sensor returns `[OK]` with physically plausible values and zero CRC/timeout warnings over 10 consecutive polls.',
    expectedZh: '所有已启用传感器连续 10 次轮询均返回 `[OK]`，数值符合真实物理量程且无 CRC 校验或超时报错。',
    pitfalls: [
      'Swapped RS485 A/B wires is the #1 cause of Modbus timeouts — swap the pair if no reply is received.',
      'Marine/brackish water destroys standard stainless probes within weeks; always specify titanium or corrosion-resistant housings for tidal wetlands.'
    ],
    pitfallsZh: [
      'RS485 通信超时最常见的原因是 A/B 线序反接，遇到无响应时优先对调排查。',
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
    summary: 'Inspect live dashboards, set ecological alert thresholds, and export clean CSV/JSON datasets.',
    summaryZh: '如何在数据平台查看实时曲线与关键帧、设置告警以及导出科研分析数据。',
    goal: 'Connect your field nodes to the Open Datalogger dashboard, monitor multi-site telemetry, configure alerts (such as dissolved-oxygen drops), and export reproducible CSV/JSON archives.',
    goalZh: '将野外节点接入数据平台看板，实时查看多站点曲线与关键帧，配置异常阈值告警（如溶解氧骤降），并导出标准 CSV / JSON 科研数据包。',
    prereqs: [
      'At least one networked Open Datalogger node sending telemetry',
      'API key or MQTT credentials for your workspace',
      'Sensitive-species masking policy reviewed before sharing publicly'
    ],
    prereqsZh: [
      '至少 1 个已联网回传数据的 Open Datalogger 节点',
      '数据平台账号或 MQTT / Webhook 接入密钥',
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
        body: 'Create rules for both ecological anomalies (e.g., DO < 3.5 mg/L, target species detected) and device health (battery < 3.5V, offline > 6h).',
        bodyZh: '同时配置两类告警：生态异常事件（如溶解氧 < 3.5 mg/L、识别到目标物种）与设备运维健康（电量过低或离线超 6 小时）。',
      },
      {
        title: '3. Export reproducible datasets with metadata',
        titleZh: '3. 导出带元数据的标准科研数据集',
        body: 'Export time ranges as CSV or JSON conforming to the Open Datalogger schema, with automatic coordinate fuzzing enabled for endangered species.',
        bodyZh: '按时间范围一键导出符合 Open Datalogger Schema 的 CSV/JSON 数据；涉及濒危物种时默认开启坐标模糊脱敏。',
        code: `# Export 30-day dataset via REST API\ncurl -H "Authorization: Bearer $ODL_TOKEN" \\\n  "https://api.opendatalogger.tech/v1/nodes/tnc-pond-02/export?days=30&format=csv" \\\n  -o deep-bay-30d.csv`,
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
