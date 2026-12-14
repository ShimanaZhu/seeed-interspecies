/**
 * Origin story.
 * MISSION_PILLARS — three pillars from the PR "Our Mission" section (not rendered since round 2)
 * MISSION         — mission headline and paragraphs (not rendered since round 2)
 * WHY_NOW         — four "Why Now" items from the original single-page site (main: Why.astro), rendered on Home
 */
export const MISSION_PILLARS = [
  {
    tag: '01 · Shared Foundation',
    tagZh: '01 · 共同的工程底座',
    title: 'This isn’t a science problem — it’s an engineering problem.',
    titleZh: '这不是科学问题，而是工程问题。',
    body: 'Too many field teams are forced to reinvent the wheel: walking hours up mountain paths to retrieve SD cards, battling power-hungry collars, and watching hours of audio sit in isolated piles that never connect. Scientists define the problems — we build the common open-source instruments together.',
    bodyZh: '太多野外团队都在重复造轮子：花数小时翻山取 SD 卡、应付耗电昂贵的项圈、面对彼此孤立无法对齐的音频与数据堆。科学家把宝贵时间耗在了接线和调设备上。我们的分工很简单：科学家定义问题，我们一起搭好开源硬件底座。',
  },
  {
    tag: '02 · Built for the Field',
    tagZh: '02 · 为野外而非实验室而生',
    title: 'A box of open building blocks, working as one pipeline.',
    titleZh: '一盒面向野外的开源积木，串成一条闭环管线。',
    body: 'Open Datalogger is not a single-purpose box. Sensors listen, watch, and measure; a small on-device AI decides on the spot what is worth keeping; low-power long-range wireless carries signals out of places with no cell coverage; and cloud AI turns them into reports and alerts — solar-powered and running even offline.',
    bodyZh: 'Open Datalogger 不是只干一件事的封闭机器，而是一盒可自由组合的开源积木：传感器听、看、感知环境；端侧小模型现场判断只保留关键内容；低功耗远距无线把数据带出无蜂窝信号区；云端生成报告与告警——太阳能供电、断网照常工作。',
  },
  {
    tag: '03 · Living Feedback Loop',
    tagZh: '03 · 越用越准的模型循环',
    title: 'Data doesn’t stop at papers — it makes the device smarter.',
    titleZh: '数据不只留在论文里，而是反哺设备越用越准。',
    body: 'Collect at low power in the field → scientists annotate what matters → train a new small model → load it back onto the device → spot misses and begin the next round. The model belongs to the scientists themselves, growing sharper for their exact species every season.',
    bodyZh: '野外低功耗采集 → 科学家标注样本 → 训练新的轻量模型 → 放回设备端侧运行 → 观察漏检与误判进入下一轮迭代。模型完全属于科学家自己，越用越懂他们的研究对象与真实场景。',
  },
];

export const WHY_NOW = [
  {
    imgKey: 'why-dolphin',
    photoCap: 'Dolphin — Brazil', photoCapZh: '海豚 — 巴西',
    title: 'Cross-species collaboration is nothing new.', titleZh: '跨物种协作并非新鲜事。',
    body: 'Honeyguides lead hunters. Dolphins signal when to cast. Cormorants and hunting eagles have worked under human command for centuries. Homing pigeons carried addressed messages. Each was a real protocol — precise, effective, but hard to scale.', bodyZh: '响蜜鴷引领猎人。海豚示意何时撒网。鸬鹚和猎鹰在人类指挥下工作了数个世纪。信鸽为指定收件人传信。每一种都是真正的协议——精准、有效，却难以规模化。',
  },
  {
    imgKey: 'why-cormorant',
    photoCap: 'Cormorant — China', photoCapZh: '鸬鹚 — 中国',
    title: 'The signals were never the issue. Scaling was.', titleZh: '信号从来不是问题。规模化才是。',
    body: 'Animals and ecosystems have been broadcasting signals for millions of years. From Interspecies Internet to field labs, a global network of researchers has already mapped how these species communicate, think, and live together. What was missing was the receiver: open hardware to turn that knowledge into action at scale.', bodyZh: '动物和生态系统持续广播信号已有数百万年。从 Interspecies Internet 到野外实验室，全球研究者网络已经绘出这些物种如何交流、认知与共处。缺的只是接收端：能把这份知识大规模转化为行动的开源硬件。',
  },
  {
    imgKey: 'why-eagle',
    photoCap: 'Golden Eagle — Mongolia', photoCapZh: '金雕 — 蒙古',
    title: 'Now the missing layer is finally here.', titleZh: '缺失的那一层，终于就位。',
    body: 'Edge AI, open-source hardware, and low-power mesh networks have crossed a threshold. For the first time, we can listen at scale — and those old handshakes can become a network.', bodyZh: '边缘 AI、开源硬件和低功耗 Mesh 网络已跨过临界点。我们第一次可以大规模聆听——那些古老的握手协议终于可以连成网络。',
  },
  {
    imgKey: 'why-pigeon',
    photoCap: 'Homing Pigeon', photoCapZh: '信鸽',
    title: "We don't speak for animals. We build the tools that let them be heard.", titleZh: '我们不代表动物发声。我们构建让它们被听见的工具。',
    body: "Seeed doesn't speak for animals. We build the open hardware layer so researchers and local teams can turn field signals into knowledge — and any species, any ecosystem can finally be heard.", bodyZh: 'Seeed 不替动物说话。我们构建开源硬件层，让研究者和本地团队能把野外信号转化为知识——任何物种、任何生态系统都能因此被听见。',
  },
];

/**
 * MISSION — the "Origin · Our Mission" text block that sat on Home in round 1.
 * Not rendered on any page since round 2 (Home keeps Why Now as its only origin block); kept verbatim here.
 */
export const MISSION = {
  eyebrow: { en: "Origin · Our Mission", zh: "缘起 · 我们的使命" },
  headline: { en: "No matter how beautiful an AI-generated image is, it won’t help a real tiger.", zh: "AI 生成的画面再逼真，也帮不了一只真实的老虎。" },
  subhead: { en: "The real creatures we care about — their calls, their habitats, their numbers — live outside the screen.", zh: "我们关心的生命、它们的声音、习性、数量和栖息的森林，全都存在于屏幕之外。" },
  para1: { en: "We share a simple conviction: artificial intelligence will drive enormous technological breakthroughs — and much of that innovation is hidden in living worlds we have not yet observed or understood. Using AI to gather open knowledge from nature protects biodiversity and gives science new eyes.", zh: "我们深信，人工智能将推动巨大的技术创新，而其中很大一部分创新，正藏在我们尚未观察、尚未理解的真实自然世界里。用 AI 从自然中获取更多开放数据与知识，既能保护地球的生物多样性，也能反哺科学研究、造福人类。" },
  para2: { en: "Interspecies research is no longer a niche curiosity. MIT Media Lab is advancing interspecies interaction, the Internet of Animals and global maker networks are joining forces, and CHI — the premier human-computer interaction conference — now hosts a dedicated interspecies session. One of the most worthwhile things to build in this decade is technology that senses real life, not just simulates it.", zh: "跨物种研究正在从小众构想走向严肃的科学前沿：MIT Media Lab 将跨物种交互列为重要方向，Internet of Animals 与全球创客实验室网络正在参与其中，人机交互顶级会议 CHI 也设立了专门的跨物种专题。在我们看来，这十年里最值得做的事之一，正是用技术去感知真实的生命，而不只是模拟它。" },
};
