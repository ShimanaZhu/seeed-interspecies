// Editorial records stay separate from projects, network nodes, posts and scheduled events.
// The date in a permalink is the blog publication date, never a deployment date.
const article = path => 'https://www.seeedstudio.com/blog/' + path + '/';
export const READING = {
  marine: article('2022/01/11/open-source-gears-to-conserve-the-marine-ecosystem-hong-kongs-marine-litter-detective-project-developed-by-makerbay-wwf-seeed'),
  contest: article('2022/10/19/what-are-the-27-winning-projects-at-iot2wild-contest-2022'),
  cliff: article('2026/01/07/case-study-blog-for-cliff-stability-project-in-uk'),
  protei: article('2021/12/07/open-innovation-for-marine-pollution-wind-powered-sailing-robot-protei-is-cleaning-oil-spills-material-wastes-and-chemical-pollutants-in-the-ocean'),
  nepal: article('2026/10/23/monitoring-mountain-disaster-risks-in-nepal-how-weather-data-supports-early-warning'),
  liberia: article('2024/02/03/tech-for-sdg-sensecap-lorawan-devices-deployed-to-monitor-carbon-sequestration-in-liberias-rainforest'),
  crossing: article('2023/12/29/edge-ai-powered-animal-crossing-road-indication-for-wildlife-habitat-protection'),
  prani: article('2023/12/01/highlights-and-winners-of-the-2023-tinyml-challenge'),
  hive: article('2021/04/22/earth-day-2021-make-a-difference-to-restore-the-earth-with-seeed-community'),
  tanga: article('2023/04/14/smart-black-soldier-fly-farming-in-tanzania-using-sensecap-sensors-and-outdoor-gateway-for-sustainable-livestock-feed-production'),
  ningxia: article('2026/10/27/from-experience-to-evidence-how-growers-in-ningxia-use-sensecap-sensors-to-help-prevent-cherry-tomato-cracking'),
  dina: article('2022/11/29/digital-naturalism-conference-3-in-sri-lanka-seeed-facilitated-an-aiot2wild-workshop-and-hands-on-project-using-sensecap-k1100-kit-for-smart-luffa-farming'),
  gosh: article('2022/11/17/gosh-2022-in-panama-seeed-organized-aiot2wild-and-custom-electronic-design-workshops-using-sensecap-k1100-kit'),
  farmbeats: article('2022/01/04/farmbeats-for-students-smart-agriculture-education-kit-for-individuals-schooles-local-communities-and-sdgs'),
};

// These projects are already in Applications. Add attribution there instead of another entry.
export const PROJECT_READING = {
  buzzcam: article('2026/09/08/listening-for-patagonias-giant-bumblebee-with-buzzcam'),
  crayfish: article('2026/09/02/when-ai-meets-aquaculture-teaching-a-camera-to-read-crayfish-behavior'),
};

const text = (zh, en) => ({ zh, en });
export const NOTE_TOPICS = [
  { id: 'coast', ...text('海洋与海岸', 'Ocean and coasts'), photo: 'cliff-station', credit: 'cliff',
    caption: text('英格兰南岸海崖上的气象站', 'A weather station on a cliff on the south coast of England') },
  { id: 'water', ...text('河流与湖泊', 'Rivers and lakes'), photo: 'water-level-probe', credit: 'nepal',
    caption: text('尼泊尔山地监测方案中的水位探头', 'A water level probe in the proposed monitoring system for Nepal') },
  { id: 'wildlife', ...text('森林与野生动物', 'Forests and wildlife'), photo: 'liberia-sensors', credit: 'liberia',
    caption: text('固定在树干上的两台 SenseCAP 传感器', 'Two SenseCAP sensors mounted on a tree trunk') },
  { id: 'farm', ...text('昆虫与农田', 'Insects and farms'), photo: 'ningxia-greenhouse', credit: 'ningxia',
    caption: text('宁夏番茄温室里的 SenseCAP', 'SenseCAP inside a tomato greenhouse in Ningxia') },
  { id: 'workshop', ...text('动手工作坊', 'Workshops'), photo: 'gosh-panama', credit: 'gosh',
    caption: text('巴拿马 GOSH 2022 活动海报', 'GOSH 2022 event poster, Panama') },
];

export const NOTE_KINDS = {
  field: text('现场报道', 'Field report'),
  prototype: text('项目原型', 'Prototype'),
  design: text('设计方案', 'Design'),
  workshop: text('改编练习', 'Adapted exercise'),
};

// "body" summarises the source. "check" and "steps" are editorial prompts.
export const FIELD_NOTES = [
  {
    id: 'marine-litter', topic: 'coast', kind: 'field', theme: 'wetlands', source: 'marine',
    name: 'Marine Litter Detective', kit: 'GPS · GSM · LoNet',
    title: text('漂出排水口的垃圾会去哪里？', 'Where might litter drift after leaving a drain?'),
    body: text('香港 WWF、MakerBay 和 Seeed 合作，把 GPS 和移动通信模块装进小型漂流器。记录不同投放点的轨迹，就能比较漂浮物可能经过的水道。', 'WWF Hong Kong, MakerBay and Seeed fitted small drifters with GPS and mobile radios. Tracks from different release sites reveal possible routes through coastal waters.'),
    check: text('轨迹记录的是漂流器。换成薄膜或半沉的瓶子，风和水流会怎样改变路线？', 'The track belongs to the drifter. How might wind and current move a sheet of plastic or a partly submerged bottle differently?'),
  },
  {
    id: 'penguin-passages', topic: 'coast', kind: 'prototype', theme: 'tracking', source: 'contest',
    name: 'Penguin Counting and Monitoring · Richard Wright', kit: 'Grove AI Vision Sensor · Wio Terminal · LoRaWAN',
    title: text('小蓝企鹅一天上岸几次？', 'How often do little blue penguins come ashore?'),
    body: text('Richard Wright 的原型用视觉模型在岸边画面中寻找小蓝企鹅，计划分别记录上岸和入海的经过次数，再用 LoRaWAN 回传计数。', 'Richard Wright designed a camera system to detect little blue penguins at the shoreline, count passages in each direction and relay counts over LoRaWAN.'),
    check: text('同一只企鹅在镜头前折返会被记几次？抽查连续画面后，再解释通行次数和个体数之间的差别。', 'Follow a bird that turns back through successive frames. How many crossings does it produce, and how many individuals did you see?'),
  },
  {
    id: 'coastal-cliff', topic: 'coast', kind: 'field', theme: 'field', source: 'cliff',
    name: 'Thingitude · England', kit: 'SenseCAP S2120 · LoRaWAN',
    title: text('一场雨过后，海崖上的土层怎样移动？', 'How does a coastal slope move after rain?'),
    body: text('在英格兰南岸，Thingitude 为社区布设传感器。S2120 记录崖边天气，其他仪器分别记录地下水位、土壤水分和地表位移。', 'On the south coast of England, Thingitude paired a local S2120 weather station with separate instruments measuring groundwater level, soil moisture and ground movement.'),
    check: text('把三次降雨的起止时间标在位移曲线上。哪一次变化最慢？还缺哪些地质信息？', 'Mark the start and end of three rain events on a displacement plot. Which response took longest, and what geological context is missing?'),
  },
  {
    id: 'protei', topic: 'coast', kind: 'prototype', theme: 'field', source: 'protei',
    name: 'Protei · MakerBay', kit: 'Protei',
    title: text('让船身随浪弯曲，能改变航线吗？', 'Can a bending hull change a sailboat’s course?'),
    body: text('Protei 团队为探索海面溢油清理，试做了靠风力航行的柔性船体。开源设计让不同团队可以对照各版船身在风浪中的表现。', 'The Protei team explored oil spill response with a flexible, wind-powered sailing robot. An open design let builders compare hull revisions in wind and waves.'),
    check: text('后续试验可以同步记录风向和 GPS 航迹。怎样区分船体改动和风向变化带来的影响？', 'A follow-up could log wind direction alongside GPS tracks. How would you separate a hull change from a change in wind?'),
  },
  {
    id: 'smart-lake', topic: 'water', kind: 'prototype', theme: 'wetlands', source: 'contest',
    name: 'Smart Lake · Mithun Das, Sashrika Das', kit: 'Grove · Wio Terminal · tinyML',
    title: text('湖水变浑时，还有哪些读数在变化？', 'What else changes when a lake turns cloudy?'),
    body: text('Smart Lake 把 pH、浊度和水温交给设备上的小型模型，将读数组合分成两类，供观察者筛选可能与藻华有关的时段。原型还通过 Helium 把记录传到云端。', 'Smart Lake runs a two-class model on pH, turbidity and water temperature to flag periods of interest for algal bloom observations. The prototype also sends readings to the cloud over Helium.'),
    check: text('降雨卷起泥沙时，模型会怎样判断？这些读数无法直接确认藻种或毒素。', 'What would the model flag after sediment washes in? These measurements alone cannot establish algal species or toxin levels.'),
  },
  {
    id: 'floating-bottles', topic: 'water', kind: 'prototype', theme: 'wetlands', source: 'contest',
    name: 'Plastic Bottle Detector for Lake · JuanYi', kit: 'Grove Vision AI · Wio Terminal · Grove LoRa E5',
    title: text('水面上闪过的是反光还是塑料瓶？', 'Is that a bottle or a reflection on the lake?'),
    body: text('JuanYi 把视觉模块接到 Wio Terminal 上，寻找湖面漂浮的塑料瓶。LoRa 模块把检测记录传到云端，方便回看哪些时段出现得多。', 'JuanYi paired a vision module with a Wio Terminal to find floating plastic bottles. A LoRa radio relays detections for reviewing patterns over time.'),
    check: text('各抽取一组阴天和晴天的画面，分别标记漏掉的瓶子和误认的反光，看看哪种错误随光线变化。', 'Sample overcast and sunny frames. Count missed bottles and false detections of glare separately to see which errors change with light.'),
  },
  {
    id: 'monsand', topic: 'water', kind: 'prototype', theme: 'wetlands', source: 'contest',
    name: 'MonSand · Raunak Singh', kit: 'SenseCAP K1100 · Grove LoRa E5 · Helium',
    title: text('在河岸留下可回看的环境记录', 'Keeping an environmental record along a riverbank'),
    body: text('MonSand 面向河岸和近海采砂场景。原型采集周围环境数据，通过 Helium 把记录汇入电子表格，供观察者按时间查找异常。', 'MonSand explores sand extraction along rivers and coasts. The prototype sends local environmental readings through Helium to a spreadsheet for later inspection.'),
    check: text('对照潮汐、施工和降雨记录后，还有哪些变化需要现场核查？单次异常不足以认定违法采砂。', 'Which changes still need a site visit after accounting for tides, construction and rainfall? A single anomaly cannot establish illegal extraction.'),
  },
  {
    id: 'nepal-rain', topic: 'water', kind: 'field', theme: 'field', source: 'nepal',
    name: 'Nepal', kit: 'SenseCAP S700-C',
    title: text('把山里的雨和河道水位放到同一条时间线上', 'Lining up mountain rain with river levels'),
    body: text('尼泊尔山地监测方案用 S700-C 记录降雨和本地天气。结合河道水位、土壤水分与现场影像，团队可以追溯一次降雨前后发生的变化。', 'A mountain monitoring project in Nepal uses an S700-C to record rain and local weather. River levels, soil moisture and field imagery provide context before and after a storm.'),
    check: text('对齐每台仪器的时钟，再比较雨峰与水位峰值。记录缺口会让两者的时间差偏向哪一侧？', 'Align the device clocks before comparing peaks in rain and water level. How could a gap bias the apparent time lag?'),
  },
  {
    id: 'rainforest-air', topic: 'wildlife', kind: 'field', theme: 'field', source: 'liberia',
    name: 'Forestry Training Institute · OPEN · University of Maryland', kit: 'SenseCAP S2103 · S2120 · M1',
    title: text('雨林里一天的二氧化碳曲线是什么样的？', 'How does forest CO₂ change over a day?'),
    body: text('利比里亚森林培训学院与合作团队在校园旁的雨林布设传感器。S2103 记录二氧化碳浓度、温度和湿度，S2120 补充当地天气，数据经 LoRaWAN 网关汇集。', 'At a rainforest site near the Forestry Training Institute in Liberia, S2103 sensors log carbon dioxide, temperature and humidity alongside S2120 weather readings. A LoRaWAN gateway gathers the observations.'),
    check: text('先比较有风和无风时的曲线。要从一个点的浓度变化估算整片森林的碳吸收量，还需要什么数据？', 'Compare calm and windy periods. What additional data would connect concentration at one point to carbon uptake across the forest?'),
  },
  {
    id: 'agouti', topic: 'wildlife', kind: 'prototype', theme: 'tracking', source: 'contest',
    name: 'Project Agouti · Team Enigma', kit: 'Edge ML',
    title: text('鸟鸣、虫声和电锯声如何在录音里分开？', 'Can a recorder separate birds, insects and chainsaws?'),
    body: text('Agouti 在录音设备上运行声音分类模型，区分鸟鸣、虫声、车辆和电锯等声音，同时记录温湿度和光照，方便回看每段声音出现时的环境。', 'Agouti runs an audio classifier on the recorder to distinguish birds, insects, vehicles and chainsaws. Temperature, humidity and light readings give each sound clip environmental context.'),
    check: text('先挑出鸟鸣与车辆声重叠的片段。你听到了几种声音，模型又给出了几个标签？', 'Listen to clips where birds and vehicles overlap. How many sounds do you hear, and how many labels does the model return?'),
  },
  {
    id: 'sanctuary', topic: 'wildlife', kind: 'prototype', theme: 'tracking', source: 'contest',
    name: 'Wildlife Sanctuary Monitor · Hendra Kusumah', kit: 'SenseCAP K1100 · XIAO RP2040 · Edge Impulse',
    title: text('只听到动物叫声，镜头里有什么？', 'What does the camera see when an animal calls?'),
    body: text('保护区监测原型把声音分类和图像检测放在一起，通过无线链路将结果发到看板和手机，让巡护人员挑出值得回看的片段。', 'This sanctuary prototype combines audio classification and visual detection. It sends results wirelessly to a dashboard and phones so rangers can select recordings for review.'),
    check: text('如果有声音却没有画面，先查两个设备的时钟和镜头范围。哪些线索能帮助排除误报？', 'When a sound has no matching image, check clock alignment and camera coverage. What evidence could rule out a false alarm?'),
  },
  {
    id: 'tortoise-tracks', topic: 'wildlife', kind: 'prototype', theme: 'tracking', source: 'contest',
    name: 'Study of Animal Movement · Laila Kazimierski et al.', kit: 'Wio Terminal · Grove Long Range 868 MHz',
    title: text('陆龟的两次位置记录之间缺了什么？', 'What is missing between two tortoise locations?'),
    body: text('研究者围绕南美陆龟 Chelonoidis chilensis 设计了远距离无线追踪原型，希望把移动轨迹与活动生境联系起来。', 'Researchers developed a long-range tracking prototype for the South American tortoise Chelonoidis chilensis to relate its movement patterns to habitat use.'),
    check: text('试着把观测点和推测路线画成两种线型。分享时隐藏精确点位，只保留生境类型。', 'Distinguish observations from inferred paths on your map. Share habitat types while withholding exact locations.'),
  },
  {
    id: 'prani', topic: 'wildlife', kind: 'prototype', theme: 'tracking', source: 'prani',
    name: 'Prani · tinyML Challenge', kit: 'XIAO ESP32S3 · OV2640 · Grove ToF',
    title: text('一张野生动物照片还能带上哪些读数？', 'What else can a wildlife camera record?'),
    body: text('Prani 团队把相机、测距、日照、颜色和颗粒物传感器装进同一套原型，让研究者在查看动物画面时也能读到现场条件。', 'The Prani prototype pairs a camera with distance, sunlight, colour and particulate sensors. The team designed it to record environmental context alongside wildlife images.'),
    check: text('按拍摄距离和明暗程度给照片分组。模型在哪组最容易漏掉动物？还需要补拍哪些样本？', 'Group pictures by subject distance and lighting. In which group does the model miss the most animals? What other examples would help?'),
  },
  {
    id: 'road-crossing', topic: 'wildlife', kind: 'design', theme: 'tracking', source: 'crossing',
    name: 'Animal Crossing Road Indication', kit: 'reComputer J2022 · Jetson Xavier NX · YOLO',
    title: text('鹿在路边停留，还是正向公路走去？', 'Is a deer lingering or heading towards the road?'),
    body: text('这套设计用路边摄像头拍下的连续画面检测鹿和驼鹿，提出在边缘设备上判断移动方向，并将判断结果连接到路边提示灯。', 'The design uses roadside video to detect deer and moose. It proposes estimating movement direction on an edge computer and linking detections to warning lights.'),
    check: text('把沿道路平行移动的片段单独拿出来测试。模型能区分靠近道路和沿路行走吗？', 'Test clips of animals moving parallel to the road separately. Can the model distinguish that motion from an approach?'),
  },
  {
    id: 'longhive', topic: 'farm', kind: 'prototype', theme: 'insects', source: 'hive',
    name: 'LongHive · Antonio Scala, Evan Diewald, Nathan Pirhalla', kit: 'Raspberry Pi · reSpeaker · Helium',
    title: text('不打开蜂箱，能听见蜂群的变化吗？', 'What can you hear without opening a hive?'),
    body: text('LongHive 把传感器放在蜂箱下方，用卷积神经网络分类蜂箱声音。养蜂人可以在网页上查看声音特征随时间的变化。', 'LongHive places sensors beneath a hive and uses a convolutional neural network to classify its acoustic signatures. A dashboard lets beekeepers follow changes over time.'),
    check: text('把风雨和开箱操作标在声学记录上，再挑选需要现场观察的时段。声音类别本身不能诊断蜂群健康。', 'Mark storms and hive inspections on the recording before selecting periods to observe. A sound class alone cannot diagnose colony health.'),
  },
  {
    id: 'tanga-flies', topic: 'farm', kind: 'field', theme: 'insects', source: 'tanga',
    name: 'Tanzania Open Innovation Organization · Tanga', kit: 'SenseCAP S2101 · S2102 · S2104 · LoRaWAN',
    title: text('黑水虻生活的环境，一天里哪里变化最大？', 'Which part of a fly enclosure changes most in a day?'),
    body: text('坦桑尼亚坦噶的学生和社区成员一起记录黑水虻养殖环境。空气温湿度、光照和基质水分由不同传感器采集，再通过室外网关汇集到看板上。', 'Students and residents in Tanga, Tanzania monitored a black soldier fly farm. Separate sensors recorded air temperature, humidity, light and substrate moisture for a dashboard via an outdoor gateway.'),
    check: text('把探头位置标在平面图上。遮阴处和入口附近的曲线相差多少？', 'Plot the sensor positions. How do traces from shaded spots compare with those near the entrance?'),
  },
  {
    id: 'ningxia-tomatoes', topic: 'farm', kind: 'field', theme: 'field', source: 'ningxia',
    name: 'Ningxia · OpenClaw', kit: 'SenseCAP Combo 4G · S700-C',
    title: text('番茄裂果前，温室里发生了什么？', 'What changed in the greenhouse before tomatoes split?'),
    body: text('宁夏的种植团队把棚内环境读数和棚外降雨记录放在一起，由 AI 整理成每日观察报告，帮助种植者决定接下来要去哪里检查果实。', 'In Ningxia, growers combined greenhouse readings with outdoor rain measurements. Daily AI reports helped them decide where to inspect cherry tomatoes for cracking.'),
    check: text('把报告与种植者当天的巡查笔记逐条对照。哪些提示得到现场印证，哪些还缺证据？', 'Compare each report with the grower’s notes for that day. Which suggestions were confirmed on site, and which still lack evidence?'),
  },
  {
    id: 'sand-moisture', topic: 'workshop', kind: 'workshop', theme: 'field', source: 'dina',
    name: 'Dinacon 3 · Sri Lanka', kit: 'Wio Terminal · Grove',
    title: text('用杯子模拟沙漠土壤，沙和园土谁先变干？', 'Which soil dries first in a tabletop desert model?'),
    body: text('斯里兰卡 Dinacon 的丝瓜田项目把土壤水分和空气温湿度传到网关。这里借用它的测量思路，做一次室内对照练习。', 'A luffa farm project at Dinacon in Sri Lanka relayed soil moisture and air readings to a gateway. This indoor comparison borrows its measurement approach.'),
    steps: [
      text('在两个有相同排水孔的杯子里分别装等体积的沙和园土，放在同一处。准备水分探头、量杯和秤。', 'Fill matching drained cups with equal volumes of sand and potting soil. Keep them together and prepare a moisture probe, measuring cup and scale.'),
      text('记录初始重量和探头读数，加等量水。排水结束后再称重，此后每小时在相同深度测一次并称重。', 'Record starting weights and readings. Add equal amounts of water. Weigh again after draining, then weigh and probe at the same depth each hour.'),
      text('各画一条排水后的失重曲线，标上对应读数。不同介质的原始读数不能直接换算成同一含水率。', 'Plot weight loss since drainage for each cup and annotate the sensor readings. Raw readings across materials need separate calibration.'),
    ],
    check: text('提交两条曲线和一个可能影响结果的变量。杯中结果能解释哪些现象，又缺少哪些沙漠野外条件？', 'Share both curves and one factor that could affect the outcome. Which conditions of a real desert are missing from the cups?'),
  },
  {
    id: 'packet-diary', topic: 'workshop', kind: 'workshop', theme: 'field', source: 'gosh',
    name: 'GOSH 2022 · Panama', kit: 'SenseCAP K1100 · The Things Network',
    title: text('一条温度记录是在哪里丢失的？', 'Where did the missing temperature reading go?'),
    body: text('巴拿马 GOSH 工作坊用 K1100 练习无线传输。这次把注意力放在设备和看板之间，追踪一条记录走过的路径。', 'At GOSH in Panama, participants tried wireless data transfer with the K1100. This exercise follows one reading from a device to a dashboard.'),
    steps: [
      text('准备一台已联网的温度记录器和有权查看的接收日志。也可以用同一设备导出的两份历史记录。', 'Use a connected temperature logger and a receiver log you can access, or two archived exports from the same setup.'),
      text('挑十条连续的设备记录，抄下序号、时间和单位。统一时区，再按序号配对接收记录。', 'Select ten consecutive readings. Write down the sequence, time and units, align time zones and match received entries by sequence.'),
      text('圈出重复、迟到或缺失的条目。查看网关日志，标明每条记录最后出现的位置。', 'Circle duplicates, delays and gaps. Use the gateway log to mark the last place each reading was seen.'),
    ],
    check: text('提交一张去掉设备标识的对照表。如果只能看到看板，你能确定哪一步出了问题吗？', 'Share a comparison table without device identifiers. What could you establish if you had only the dashboard?'),
  },
  {
    id: 'leaf-light', topic: 'workshop', kind: 'workshop', theme: 'field', source: 'farmbeats',
    name: 'FarmBeats for Students · Microsoft · Seeed', kit: 'Grove · Raspberry Pi · Excel',
    title: text('换个背景，模型还能认出这片叶子吗？', 'Can the model recognise a leaf against a different background?'),
    body: text('FarmBeats for Students 把传感器数据、电子表格和图像分类引入种植课堂。这次用两种植物测试背景对模型判断的影响。', 'FarmBeats for Students combines sensor data, spreadsheets and image classification. This exercise tests how background changes affect a model of two plants.'),
    steps: [
      text('给两种盆栽分别配一块不同颜色的背景板。在相同光照下各拍十张，记录照度和植物名称。', 'Give each plant a different coloured backdrop. Take ten photos of each under the same lighting and record light levels and plant names.'),
      text('用这些照片训练一个两类图像模型。再各拍五张新照片用于测试，随后只交换背景板，重复测试。', 'Train a two-class image model. Take five fresh test photos per plant. Swap only the backdrops and repeat the test.'),
      text('并排列出两轮答对的张数和误判样本。补入两种背景的照片重新训练，另拍新照片复测。', 'Compare correct counts and mistakes side by side. Retrain with both backgrounds for each plant and test with fresh images.'),
    ],
    check: text('分享一组换背景前后的预测。只有两盆植物，这次试验还不能说明模型能认出整个物种。', 'Share one pair of predictions before and after the swap. Two plants cannot establish performance across an entire species.'),
  },
];
