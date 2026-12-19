// This is a catalogue of observations described by the project teams. Sites,
// sources and verified nodes are separate entities. Coordinates are regional
// references for the map only, never device locations or movement tracks.
export const SITES = [
  { id: 'deep-bay', name: 'Deep Bay', nameZh: '后海湾', coords: [22, 114], region: 'asia', kind: 'fixed' },
  { id: 'blest', name: 'Puerto Blest', nameZh: '布莱斯特港', coords: [-41, -72], region: 'south-america', kind: 'fixed' },
  { id: 'tianjin', name: 'Tianjin', nameZh: '天津', coords: [39, 117], region: 'asia', kind: 'fixed' },
];

export const SOURCES = [
  {
    id: 'deep-bay-water', site: 'deep-bay', projectId: 'tnc',
    name: 'Tidal pond water quality', nameZh: '潮汐池塘水质',
    data: 'Salinity, dissolved oxygen, turbidity, pH and water temperature from pond probes.',
    dataZh: '池塘探头记录盐度、溶解氧、浊度、pH 与水温，可对照不同管理区的变化。',
    lastSample: null,
  },
  {
    id: 'deep-bay-weather', site: 'deep-bay', projectId: 'tnc',
    name: 'Wetland weather', nameZh: '湿地微气象',
    data: 'Weather station readings to compare storms with changes in water quality.',
    dataZh: '七合一气象站记录当地天气，可与同期水质记录对照，查找暴雨前后的变化。',
    lastSample: null,
  },
  {
    id: 'buzzcam-audio', site: 'blest', projectId: 'buzzcam',
    name: 'Bumblebee acoustics', nameZh: '熊蜂振翅声与环境',
    data: 'Stereo audio paired with temperature, humidity and light readings from a Patagonian forest.',
    dataZh: '巴塔哥尼亚森林中采集的立体声录音，以及同期温度、湿度和光照记录。',
    lastSample: null,
  },
  {
    id: 'crayfish-video', site: 'tianjin', projectId: 'crayfish',
    name: 'Crayfish behaviour', nameZh: '螯虾行为影像',
    data: 'Overhead tank images with annotations for aggressive postures in redclaw crayfish.',
    dataZh: '从养殖水槽上方拍摄的红螯螯虾行为图像，含攻击姿态标注。',
    lastSample: null,
  },
];

// Only add a node after confirming ongoing sampling and access with its owner.
// A node can serve multiple sources. Never infer liveness from a deployment.
export const VERIFIED_NODES = [];
