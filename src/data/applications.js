// Field results are linked back to the projects that documented them.
// Proposed combinations have no implied live feed or operating partner.
export const APPLICATIONS = [
  {
    id: 'wetlands', project: 'tnc', category: 'Wetland restoration', categoryZh: '湿地保护',
    title: 'What happened in the ponds between visits?', titleZh: '两次巡查之间，虾塘里发生了什么？',
    inputs: 'Water quality + local weather', inputsZh: '池塘水质 + 湿地微气象',
    body: 'In Deep Bay, ecologists line up dissolved oxygen readings with storms and water exchanges on a shared dashboard. They can spot sudden drops and compare affected ponds across management zones.',
    bodyZh: '香港后海湾的生态团队把溶解氧曲线、暴雨和换水时间放在同一张看板上。哪口塘的溶解氧突然下降、哪些管理区也有同样变化，团队在两次巡查之间就能查到。',
  },
  {
    id: 'pollinators', project: 'buzzcam', category: 'Pollinator research', categoryZh: '传粉昆虫研究',
    title: 'Recognising a bumblebee by its wingbeats', titleZh: '从森林录音里辨认熊蜂的振翅声',
    inputs: 'Stereo sound + temperature, humidity and light', inputsZh: '立体声录音 + 温湿度与光照',
    body: 'At Puerto Blest, researchers paired recordings with local conditions and bee observations. The team used this dataset to train an on-device model to recognise bumblebee wingbeats.',
    bodyZh: '在阿根廷布莱斯特港，研究团队把录音与同期的环境读数、熊蜂观测记录对齐，再用这批样本训练设备端模型，识别熊蜂振翅的频率。',
  },
  {
    id: 'aquaculture', project: 'crayfish', category: 'Aquaculture', categoryZh: '水产养殖',
    title: 'Finding aggressive postures in a tank', titleZh: '从水槽画面中找出螯虾的攻击姿态',
    inputs: 'Overhead images + behaviour labels', inputsZh: '水槽俯拍画面 + 行为标注',
    body: 'The Tianjin team labelled over 2,000 images and ran detection directly on reCamera. Researchers can pick out frames of aggressive postures for closer inspection. Impacts on farm yields have yet to be tested.',
    bodyZh: '天津农学院团队标注了两千多张行为图像，在 reCamera 上实时识别攻击姿态。研究人员可以挑出相关片段复核，养殖收益方面的效果仍待验证。',
  },
  {
    id: 'city', photo: 'card-6-habitat', category: 'Urban biodiversity', categoryZh: '城市生物多样性',
    title: 'Where do birds and pollinators visit the same green space?', titleZh: '鸟类和传粉昆虫常去同一片绿地吗？',
    inputs: 'Local bird counts + flower visits', inputsZh: '本地观鸟记录 + 昆虫访花次数',
    body: 'Volunteers could survey the same parks for equal periods, recording birds and flower visits. Comparing counts per hour could help park teams choose places for repeat surveys. Start with a local bird record.',
    bodyZh: '志愿者可以约好在同一片绿地、同一时段分别记录鸟类和昆虫访花次数。将记录换算为每小时的观察次数，帮助公园团队挑选下一轮复查地点。先从一条本地观鸟记录开始。',
    href: '/docs/workshop/', action: 'Try the bird survey', actionZh: '跟着课程记录一次观鸟',
  },
  {
    id: 'shelter', photo: 'case-lifescience', category: 'Animal care', categoryZh: '动物照护',
    title: 'Which shelters need a rain check?', titleZh: '下雨后，哪些动物庇护点需要巡查？',
    inputs: 'Local rainfall + shelter humidity', inputsZh: '当地降雨量 + 庇护点湿度',
    body: 'Care teams could pair rainfall records with indoor humidity to flag shelters that stay damp after rain. A volunteer would check the bedding on site and log the result before setting any alert threshold.',
    bodyZh: '照护团队可以对照附近的降雨记录和窝内湿度，找出雨后长时间潮湿的庇护点。志愿者到场查看垫料并记录结果，再根据现场情况讨论提醒阈值。',
    href: '/join/?type=application', action: 'Propose a trial', actionZh: '提出试验方案',
  },
];
