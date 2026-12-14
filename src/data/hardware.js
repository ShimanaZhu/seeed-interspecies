/**
 * Open Datalogger hardware facts (Home + Hardware page).
 * DEMO_IDEAS   — three design ideas shown under the exploded diagram
 * AVAILABLE_NOW — modules and kits being worked on now (shown as "Working On Now")
 * COMING_NEXT  — work in progress
 */
export const DEMO_IDEAS = [
  {
    tag: 'Idea 1',
    title: 'Wireless telemetry via LoRa LR2021 — saving scientists hours of SD-card retrieval',
    titleZh: '用 LoRa LR2021 无线传输，省去科学家翻山导卡的时间',
  },
  {
    tag: 'Idea 2',
    title: 'Plug-and-play Grove interface to connect diverse field sensors effortlessly',
    titleZh: '配置 Plug-and-Play 模式，自由连接各类 Grove 传感器',
  },
  {
    tag: 'Idea 3',
    title: 'Solar front bezel + swappable battery backpack built for long-term fieldwork',
    titleZh: '单晶太阳能前盖 + 电池背夹，适配长期野外自治运行',
  },
];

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
  {
    en: 'Open JSON Schemas & Step-by-Step Docs — 30-minute quick start from unboxing to first packet.',
    zh: '通用野外数据规范与分步文档 — 开箱到采集第一条数据半小时跑通。',
  },
];

export const COMING_NEXT = [
  {
    en: 'Sub-GHz Keyframe Mesh Backhaul (500m–1km) — 90-second real-time wildlife & anti-poaching alerts.',
    zh: '低功耗远距关键帧组网（500m–1km）— 实现 90 秒级实时物种与异常事件告警。',
  },
  {
    en: 'CollarID Small-Batch Pilot — MIT open multi-species GPS + Meshtastic collar via Seeed Fusion.',
    zh: 'CollarID 小批量试产 — 与 MIT 联合推进开源低成本多物种追踪项圈工程化。',
  },
  {
    en: 'Sub-$150 High-Res Insect Camera & Mothbox 2.0 — validating RTC deep-sleep wake + high-resolution still imaging + solar power for global Fab Labs.',
    zh: '低于 $150 专用高分昆虫相机与 Mothbox 2.0 — 验证低功耗深睡唤醒（RTC + 太阳能）与高分辨率静态图路线，面向全球 Fab Lab 推广。',
  },
  {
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
