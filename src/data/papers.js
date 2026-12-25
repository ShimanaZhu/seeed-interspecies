// Reading notes for the Interspecies library. Dates refer to the linked edition.
export const PAPERS = [
  {
    slug: 'solar-bird-calls', topic: 'acoustics', basis: 'full',
    species: ['birds'],
    title: "A Solar-Powered TinyML Node for Multi-Species Bird Call Classification over LoRaWAN",
    authors: ["Bert Pyck", "Jona Cappelle", "Lieven De Strycker", "Liesbet Van der Perre"],
    venue: "arXiv", date: '2026-12-16', url: 'https://arxiv.org/abs/2612.26533',
    name: { zh: "太阳能节点如何识别鸟鸣", en: "Bird calls on a solar-powered node" },
    summary: {
      zh: "ESP32-S3 在本地识别 18 种鸟的叫声，每次只用 LoRaWAN 发回两个字节。",
      en: "An ESP32-S3 identifies 18 bird species on site and sends a two-byte prediction over LoRaWAN.",
    },
    method: {
      zh: "声音触发节点后，ESP32-S3 录制 3 秒音频，提取 PCEN 梅尔特征，再用 74.8 KB 的 INT8 DS-CNN 分类。RFM95 模块只回传类别和置信度。研究团队用 BirdNET 核对 Xeno-canto 标签，按原始录音划分训练集和测试集，避免同一录音的片段跨集。",
      en: "Sound triggers a three-second recording. The ESP32-S3 extracts PCEN mel features and classifies the clip with a 74.8 KB INT8 DS-CNN. An RFM95 radio transmits only the class and confidence. The team checked Xeno-canto labels with BirdNET and kept clips from each recording in the same data split.",
    },
    findings: {
      zh: "三秒片段的分类准确率在 INT8 量化前为 89.3%，量化后为 87.2%。按整段录音汇总，537 段含鸟叫的录音中有 516 段分类正确。单次检测周期实测耗能 0.60 J，其中录音占 79%（表 II）。",
      en: "Accuracy on three-second clips was 89.3% before quantisation and 87.2% with INT8. At recording level, the model classified 516 of 537 recordings containing calls correctly. A measured detection cycle used 0.60 J, with 79% spent recording audio (Table II).",
    },
    limits: {
      zh: "每天约 495 J 是按每天触发 500 次、使用声音唤醒麦克风估算的。样机尚未安装这种麦克风，仍由主控监听声音。按每天持续监听 15 小时估算，仅监听就需要约 8.3 kJ。长期野外续航仍待验证。",
      en: "The estimate of 495 J per day assumes 500 detections and a wake-on-sound microphone. The prototype lacks that microphone, so its microcontroller listens for triggers. Listening alone would use about 8.3 kJ over a 15-hour daily window. Long-term field endurance remains untested.",
    },
    application: {
      zh: "在目标样地记录每天的触发次数并抽查误报。分别测量主控监听和麦克风唤醒两种方案的待机与检测耗电，再确定电池和太阳能板的容量。",
      en: "Log daily triggers and audit false alarms at the target site. Compare standby and detection energy for microcontroller listening and microphone wake-up before sizing the battery and solar panel.",
    },
  },
  {
    slug: 'zero-shot-behaviour', topic: 'vision', basis: 'full',
    species: ['mammals', 'deer', 'multispecies'],
    speciesExamples: { zh: '狍、马鹿', en: 'Roe deer, red deer' },
    resource: { url: 'https://hal.science/hal-05093147/document#page=11', zh: '查看图 4 的动物活动曲线', en: 'See activity patterns in Figure 4' },
    title: "Zero-shot animal behaviour classification with vision-language foundation models",
    authors: ["Gaspard Dussert", "Vincent Miele", "Colin Van Reeth", "Anne Delestrade", "Stéphane Dray", "Simon Chamaillé‐Jammes"],
    venue: "Methods in Ecology and Evolution", date: '2025-05-20', url: 'https://doi.org/10.1111/2041-210x.70059',
    name: { zh: "从照片判断动物在做什么", en: "Behaviour from a single image" },
    summary: {
      zh: "用文字提示比较六种视觉语言模型，区分觅食、移动和休息。",
      en: "Six vision-language models use text prompts to distinguish feeding, moving and resting.",
    },
    method: {
      zh: "研究者先把每张相机陷阱照片裁成单只动物，再用 CLIP、SigLIP、WildCLIP、MobileVLM V2、CogVLM 和 PaliGemma 做零样本分类。研究使用了法国阿尔卑斯地区的 131,537 张照片和 Snapshot Serengeti 数据。",
      en: "The researchers cropped each animal separately and compared CLIP, SigLIP, WildCLIP, MobileVLM V2, CogVLM and PaliGemma without task-specific training. They used 131,537 images from the French Alps and the Snapshot Serengeti dataset.",
    },
    findings: {
      zh: "团队按行为计算精确率和召回率，重复自助抽样 1,000 次。CogVLM 的 F1 达到 86.39%，SigLIP 的宏平均 F1 为 85.67%。模型与人工标注得出的日活动曲线重叠度为 84% 至 90%。",
      en: "The team measured precision and recall by behaviour over 1,000 bootstrap samples. CogVLM reached an F1 of 86.39%, and SigLIP reached a macro F1 of 85.67%. Daily activity curves from model and human labels overlapped by 84–90%.",
    },
    limits: {
      zh: "同一只动物可能边走边吃，单一标签难以表达。提示词会影响结果，研究也没有验证这些模型在低功耗节点上的速度。",
      en: "An animal may feed while moving. A single label loses that detail. Prompt wording affected performance, and the study did not establish inference speed on low-power nodes.",
    },
    application: {
      zh: "用同一批样地照片离线比较几组提示词，记录每类行为的误差。把日活动曲线与独立标注对照，再选择适合长期分析的模型。",
      en: "Run several prompts offline on the same local images and track errors by behaviour. Compare daily activity curves against independent annotations before choosing a model for longitudinal work.",
    },
  },
  {
    slug: 'wildclip', topic: 'vision', basis: 'partial',
    species: ['mammals', 'multispecies'],
    title: "WildCLIP: Scene and Animal Attribute Retrieval from Camera Trap Data with Domain-Adapted Vision-Language Models",
    authors: ["Valentin Gabeff", "Marc Rußwurm", "Devis Tuia", "Alexander Mathis"],
    venue: "International Journal of Computer Vision", date: '2024-04-24', url: 'https://doi.org/10.1007/s11263-024-02026-6',
    resource: { url: 'https://github.com/amathislab/wildclip', zh: '查看项目代码', en: 'View source code' },
    name: { zh: "用文字检索野外照片", en: "Searching camera traps with WildCLIP" },
    summary: {
      zh: "把物种、行为和环境写进同一条检索语句，从相机陷阱照片中找出匹配的画面。",
      en: "Retrieve images by combining species, behaviour and habitat in a single text query.",
    },
    method: {
      zh: "研究者用带场景描述的野外照片微调 CLIP，再用适配器学习少量样本中的新属性。团队在 Snapshot Serengeti 上分别测试见过和未见过的词汇。",
      en: "WildCLIP adapts CLIP to captioned wildlife images. An adapter learns additional attributes from a few examples. Tests on Snapshot Serengeti separate familiar terms from unseen vocabulary.",
    },
    findings: {
      zh: "与 CLIP 相比，WildCLIP-LwF 在已学词汇上的平均精度均值（mAP）提高了 0.31，在新词上的 mAP 提高了 0.12。两项都是 mAP 的绝对增量（表 1）。",
      en: "Compared with CLIP, WildCLIP-LwF increased mean average precision (mAP) by 0.31 on the base vocabulary and by 0.12 on novel terms. Both values are absolute gains in mAP (Table 1).",
    },
    limits: {
      zh: "微调需要带描述的图片。细微的环境差异可能比物种特征更难检索。",
      en: "Fine-tuning needs captioned images. Subtle differences in habitat can be harder to retrieve than species features.",
    },
    application: {
      zh: "给本地照片标注物种、姿态和背景，分别测试单个属性和组合检索。可用检索结果建立训练样本库。",
      en: "Annotate species, posture and background in a local photo sample. Compare single-attribute and combined queries to assemble a training set.",
    },
  },
  {
    slug: 'wildmatch', topic: 'vision', basis: 'abstract',
    species: ['multispecies'],
    title: "Multimodal Foundation Models for Zero-shot Animal Species Recognition in Camera Trap Images",
    authors: ["Zalan Fabian", "Zhongqi Miao", "Chunyuan Li", "Yuanhan Zhang", "Ziwei Liu", "Andrés Hernández", "Andrés Montes-Rojas", "Rafael Escucha", "Laura Siabatto", "Andrés Link", "Pablo Arbeláez", "Rahul Dodhia", "Juan Lavista Ferres"],
    venue: "arXiv", date: '2023-11-02', url: 'https://arxiv.org/abs/2311.01064',
    name: { zh: "用物种知识库核对图像描述", en: "Species identification with WildMatch" },
    summary: {
      zh: "先描述可见的外形特征，再与物种知识库匹配，减少逐类标注的需求。",
      en: "Match visual descriptions against a species knowledge base to reduce the need for labelled examples.",
    },
    method: {
      zh: "WildMatch 训练视觉语言模型生成接近专家用语的描述，再用外部知识补充描述，并与候选物种的特征比对。",
      en: "WildMatch trains a vision-language model to describe animals in specialist terms, enriches the descriptions with external knowledge and compares them with candidate species accounts.",
    },
    findings: {
      zh: "团队在哥伦比亚 Magdalena Medio 地区采集的相机陷阱图像上测试了这条流程，展示了利用文字知识识别缺少标注样本的物种的方法。",
      en: "Tests on camera-trap images from Colombia’s Magdalena Medio region demonstrate how text can support recognition of species without class-specific image labels.",
    },
    limits: {
      zh: "候选物种遗漏、知识库描述不清或照片遮挡都会影响匹配。当地结果不能直接代表其他地区。",
      en: "Missing species, vague descriptions and occlusion can all affect matching. Regional results do not establish performance elsewhere.",
    },
    application: {
      zh: "从样地物种清单出发，为易混淆的物种写出可见差别。保留中间描述，方便判断错误发生在看图还是匹配阶段。",
      en: "Build a site checklist with visible distinctions between similar species. Save intermediate descriptions to separate errors in image interpretation from matching errors.",
    },
  },
  {
    slug: 'mammalnet', topic: 'datasets', basis: 'abstract',
    species: ['mammals'],
    title: "MammalNet: A Large-scale Video Benchmark for Mammal Recognition and Behavior Understanding",
    authors: ["Jun Chen", "Ming Hu", "Darren J. Coker", "Michael L. Berumen", "Blair Costelloe", "Sara Beery", "Anna Rohrbach", "Mohamed Elhoseiny"],
    venue: "arXiv", date: '2023-06-01', url: 'https://arxiv.org/abs/2306.00576',
    name: { zh: "MammalNet 哺乳动物视频基准", en: "MammalNet" },
    summary: {
      zh: "在 539 小时的视频上研究动物类别、行为及动作发生的时间。",
      en: "Study mammal identity, behaviour and timing in 539 hours of video.",
    },
    method: {
      zh: "数据集按生物分类体系标注 1.8 万多段视频，覆盖 17 个目、69 个科、173 类哺乳动物和 12 种常见行为。动作片段带有时间位置。",
      en: "More than 18,000 videos carry taxonomic labels covering 17 orders, 69 families and 173 mammal classes. Temporal annotations mark 12 common behaviours.",
    },
    findings: {
      zh: "论文建立了三个基准，分别评估动物与行为识别、少样本条件下的新组合识别，以及行为片段检测。",
      en: "Three benchmarks evaluate animal and behaviour recognition, few-shot recognition of novel combinations, and detection of action intervals.",
    },
    limits: {
      zh: "行为类别较粗，数据仅覆盖哺乳动物。识别出一种行为并不意味着能精确定位起止时间。",
      en: "The broad behaviour categories cover mammals only. Recognising an action does not guarantee precise timing.",
    },
    application: {
      zh: "选一种行为，在不同物种之间保留一组未参与训练的组合，分别记录分类准确率和时间定位误差。",
      en: "Hold out some species–action combinations for a chosen behaviour. Report classification accuracy and timing error separately.",
    },
  },
  {
    slug: 'animal-kingdom', topic: 'datasets', basis: 'partial',
    species: ['cats-dogs', 'birds', 'mammals', 'deer', 'primates', 'fish', 'insects', 'multispecies'],
    speciesExamples: { zh: '狗、驯鹿、狒狒、鸟类、鱼类、昆虫', en: 'Dogs, reindeer, baboons, birds, fish, insects' },
    resource: { url: 'https://github.com/sutdcv/Animal-Kingdom/tree/master/Animal_Kingdom/pose_estimation/annotation/ak_P3_mammal', zh: '查看哺乳动物姿态标注', en: 'View mammal pose annotations' },
    title: "Animal Kingdom: A Large and Diverse Dataset for Animal Behavior Understanding",
    authors: ["Xun Long Ng", "Kian Eng Ong", "Qichen Zheng", "Yun Ni", "Si Yong Yeo", "Jun Liu"],
    venue: "IEEE/CVF CVPR", date: '2022-06', url: 'https://doi.org/10.1109/CVPR52688.2022.01844',
    name: { zh: "跨物种的动作与姿态识别", en: "Animal Kingdom" },
    summary: {
      zh: "同一种动作在鱼、鸟和昆虫身上有什么不同？这个数据集覆盖 850 多个物种和 140 种动作。",
      en: "Compare how similar actions appear across fish, birds and insects in a dataset spanning over 850 species and 140 actions.",
    },
    method: {
      zh: "团队对网络视频做了三轮人工检查，整理出约 3 万段动作视频、3.3 万帧姿态标注和 50 小时带时间区间的视频，并提出 CARe 动作识别模型。",
      en: "Three rounds of review produced about 30,000 action clips, 33,000 pose-labelled frames and 50 hours of temporally annotated footage. The team also introduced the CARe action model.",
    },
    findings: {
      zh: "研究分别评估动作分类、姿态估计和动作定位。CARe 在训练时没有见过的动物上也能识别部分动作。",
      en: "The benchmarks cover action recognition, pose estimation and temporal localisation. CARe also recognised actions in animals unseen during training.",
    },
    limits: {
      zh: "网络视频的视角和画质差异较大，缺少固定样地的连续时间和位置记录。",
      en: "Web videos vary in quality and viewpoint and lack continuous records from a fixed site.",
    },
    application: {
      zh: "先用公开视频学习动作特征，再在固定机位的视频上检验。将测试集按物种分开，观察模型能否迁移到新物种。",
      en: "Learn action features from public clips and test them on fixed-camera footage. Split evaluation by species to measure transfer.",
    },
  },
  {
    slug: 'lote-animal', topic: 'datasets', basis: 'partial',
    species: ['mammals', 'deer', 'primates'],
    speciesExamples: { zh: '毛冠鹿、水鹿、藏酋猴、川金丝猴、大熊猫、小熊猫、野猪', en: 'Tufted deer, sambar, Tibetan macaque, golden snub-nosed monkey, giant panda, red panda, wild boar' },
    title: "LoTE-Animal: A Long Time-span Dataset for Endangered Animal Behavior Understanding",
    authors: ["Dan Liu", "Jin Hou", "Shaoli Huang", "Jing Liu", "Yuxin He", "Bochuan Zheng", "Jifeng Ning", "Jindong Zhang"],
    venue: "IEEE/CVF ICCV", date: '2023-10', url: 'https://doi.org/10.1109/ICCV51070.2023.01836',
    resource: { url: 'https://lote-animal.github.io/', zh: '查看数据集', en: 'Explore dataset' },
    name: { zh: "四川两处自然保护区的长期红外监测", en: "LoTE-Animal" },
    summary: {
      zh: "用四川两个自然保护区跨度 12 年的红外相机资料，研究季节和栖息地变化对识别效果的影响。",
      en: "Explore how seasons and habitats affect recognition using 12 years of camera-trap data from two nature reserves in Sichuan, China.",
    },
    method: {
      zh: "数据覆盖 11 种濒危动物，约有 1 万段动作视频、2.8 万张检测、分割和姿态图像，另有 7 千张网络图片用于比较不同图像来源。",
      en: "The dataset covers 11 endangered species with about 10,000 action clips, 28,000 images for detection, segmentation and pose, and 7,000 web images for cross-domain tests.",
    },
    findings: {
      zh: "研究者测试了多种视觉模型。数据同时记录季节、天气、时段和栖息地，可以按环境条件比较模型表现。",
      en: "The authors benchmarked multiple vision models. Season, weather, time of day and habitat annotations support comparisons across environmental conditions.",
    },
    limits: {
      zh: "野外数据约 95% 来自卧龙自然保护区，约 5% 来自马边大风顶自然保护区。两地样本量相差很大，评估跨地区表现时应分别查看各地的结果。",
      en: "About 95% of the field data comes from Wolong Nature Reserve and 5% from Mabian Dafengding Nature Reserve. Given the imbalance, check results for each reserve separately when assessing transfer across sites.",
    },
    application: {
      zh: "按年份或季节留出测试数据，比较同一模型在雨季、旱季和不同光照条件下的漏检率。",
      en: "Reserve whole years or seasons for testing. Compare missed detections across rainfall and lighting conditions.",
    },
  },
  {
    slug: 'swift-maroon', topic: 'datasets', basis: 'partial',
    species: ['mammals', 'deer'],
    speciesExamples: { zh: '马鹿、黇鹿、狍子', en: 'Red deer, fallow deer, roe deer' },
    title: "Action Detection for Wildlife Monitoring with Camera Traps Based on Segmentation with Filtering of Tracklets (SWIFT) and Mask-Guided Action Recognition (MAROON)",
    authors: ["Frank Schindler", "Volker Steinhage", "Suzanne T. S. van Beeck Calkoen", "Marco Heurich"],
    venue: "Applied Sciences", date: '2024-01-06', url: 'https://doi.org/10.3390/app14020514',
    name: { zh: "多只动物同框时如何识别动作", en: "Tracking individuals with SWIFT and MAROON" },
    summary: {
      zh: "把每只动物的轮廓沿时间连接起来，分别判断它们的动作。",
      en: "Follow each animal’s silhouette over time to classify its actions separately.",
    },
    method: {
      zh: "SWIFT 分割动物、跟踪个体并过滤错误轨迹。MAROON 用轮廓引导三路网络提取运动和外观特征。研究者在三组鹿类视频上做了五折交叉验证。",
      en: "SWIFT segments animals and filters their tracks. MAROON uses masks to guide three streams of movement and appearance features. The team ran five-fold cross-validation on three deer video collections.",
    },
    findings: {
      zh: "在 Rolandseck 白天数据上，11 类动作的首选分类准确率为 69.16%，SlowFast 和 MViT 分别为 42.05% 和 43.13%。在巴伐利亚森林数据上，白天为 46.39%，夜间为 43.05%。",
      en: "Top-1 accuracy across 11 actions on the Rolandseck daytime set was 69.16%, compared with 42.05% for SlowFast and 43.13% for MViT. On the Bavarian Forest data it reached 46.39% by day and 43.05% at night.",
    },
    limits: {
      zh: "每组只有几十段视频，且只涉及鹿类。单独跟踪个体也无法直接描述动物之间的互动。",
      en: "Each collection contains only tens of clips and covers deer. Individual tracks alone do not describe interactions.",
    },
    application: {
      zh: "为同框的动物保留独立轨迹，分开统计跟踪中断和动作分类错误，尤其检查夜间遮挡。",
      en: "Keep one track per animal. Count broken tracks separately from classification errors, especially during night-time occlusion.",
    },
  },
  {
    slug: 'infrared-wildlife', topic: 'datasets', basis: 'abstract',
    species: ['mammals', 'deer'],
    speciesExamples: { zh: '鹿、野猪、狐狸、野兔', en: 'Deer, wild boar, foxes, hares' },
    title: "Identification of animals and recognition of their actions in wildlife videos using deep learning techniques",
    authors: ["Frank Schindler", "Volker Steinhage"],
    venue: "Ecological Informatics", date: '2021-03', url: 'https://doi.org/10.1016/j.ecoinf.2021.101215',
    name: { zh: "红外夜拍中的物种与动作", en: "Species and actions after dark" },
    summary: {
      zh: "红外相机拍下动物后，怎样从视频里分辨它在做什么？",
      en: "How can infrared video reveal what an animal is doing after it enters the frame?",
    },
    method: {
      zh: "研究将视频分析分成两项任务。一个网络定位动物并识别物种，另一个网络根据视频中的动作判断行为。",
      en: "The researchers split video analysis into two tasks. One network locates animals and identifies their species. A second network recognises actions in the video.",
    },
    findings: {
      zh: "论文报告的行为识别准确率为 88.4%–94.1%，仅对应进食、移动和观望三种行为。这一范围不能用来衡量动物检测或物种识别的效果。",
      en: "The reported action recognition accuracy of 88.4%–94.1% covers only feeding, moving and looking around. It does not measure animal detection or species identification.",
    },
    limits: {
      zh: "如果检测阶段漏掉一只动物，后续行为统计也会漏掉它。要评估整套系统，还需单独核对漏检情况。",
      en: "An animal missed by the detector may also be missing from the behaviour counts. Evaluating the full system requires a separate check for missed detections.",
    },
    application: {
      zh: "保存触发前后的视频片段，对照独立计数检查漏检，再评估已经检出的动物的行为标签。",
      en: "Save clips around each trigger. Check missed animals against independent counts before assessing behaviour labels on detected individuals.",
    },
  },
  {
    slug: 'confidence-calibration', topic: 'validation', basis: 'abstract',
    species: ['multispecies'],
    title: "Being confident in confidence scores: calibration in deep learning models for camera trap image sequences",
    authors: ["Gaspard Dussert", "Simon Chamaillé‐Jammes", "Stéphane Dray", "Vincent Miele"],
    venue: "Remote Sensing in Ecology and Conservation", date: '2024-06-16', url: 'https://doi.org/10.1002/rse2.412',
    name: { zh: "置信度 0.9 真的代表九成正确吗？", en: "Calibrating camera-trap confidence" },
    summary: {
      zh: "比较单张照片与连续拍摄的预测，检验分类分数能否用作概率。",
      en: "Compare single frames and image sequences to test whether classification scores behave like probabilities.",
    },
    method: {
      zh: "研究者用欧洲相机陷阱数据训练五种模型，在三个独立测试集上评估。除逐张判断外，团队还对同一事件的连拍结果取平均，并通过温度缩放调整置信度。",
      en: "The authors evaluated five models on three independent test sets using European camera-trap data. They compared individual images with averaged predictions from a burst and applied temperature scaling.",
    },
    findings: {
      zh: "合适的模型结构、序列平均和温度缩放能改善校准。温度缩放只调整一个参数，便能缓解模型过度自信的问题。",
      en: "Combining an appropriate architecture, sequence averaging and temperature scaling improved calibration. A single temperature parameter can reduce overconfidence.",
    },
    limits: {
      zh: "校准方法在欧洲数据上验证。更换相机、地点或物种后，原有阈值的可靠性可能改变。",
      en: "Calibration was tested on European data. A different site, camera or species mix can change the reliability of a threshold.",
    },
    application: {
      zh: "将预测按置信度分组，比较每组平均分与实际命中率。用独立样本选择回传阈值，记录每个阈值会遗漏多少次事件。",
      en: "Group local predictions by score and compare each group with its observed accuracy. Choose a transmission threshold on held-out examples and count the events it would miss.",
    },
  },
  {
    slug: 'ecological-inference', topic: 'validation', basis: 'partial',
    species: ['birds', 'mammals', 'primates', 'multispecies'],
    speciesExamples: { zh: '黑猩猩、大猩猩', en: 'Chimpanzees, gorillas' },
    title: "Robust ecological analysis of camera trap data labelled by a machine learning model",
    authors: ["Robin C. Whytock", "Jędrzej Świeżewski", "Joeri A. Zwerts", "Tadeusz Bara‐Słupski", "Aurélie Flore Koumba Pambo", "Marek Rogala", "Laila Bahaa‐el‐din", "Kelly Boekee", "Stephanie Brittain", "Anabelle W. Cardoso", "Philipp Henschel", "David Lehmann", "Brice Momboua", "Cisquet Kiebou Opepa", "Christopher Orbell", "Ross T. Pitman", "Hugh S. Robinson", "Katharine A. Abernethy"],
    venue: "Methods in Ecology and Evolution", date: '2021-03-10', url: 'https://doi.org/10.1111/2041-210X.13576',
    name: { zh: "模型标签能支持哪些生态推断？", en: "Testing ecological estimates" },
    summary: {
      zh: "用专家与模型两套标签分别计算物种丰富度、日活动节律和占有率。",
      en: "Compare richness, daily activity and occupancy estimates derived from expert and model labels.",
    },
    method: {
      zh: "团队用迁移学习训练 ResNet50 识别中非森林中的 26 类哺乳动物和鸟类，并在 227 个相机位点的 23,868 张独立照片上与专家标注对照。",
      en: "A ResNet50 model trained by transfer learning identified 26 mammal and bird classes in Central African forests. The authors compared predictions with expert labels on 23,868 independent images from 227 sites.",
    },
    findings: {
      zh: "两种标注得到的物种丰富度和四种动物的活动节律相近。四种动物中有三种的占有率估计一致。过滤低置信度标签改善了部分估计，对丰富度帮助有限。",
      en: "Richness and daily activity patterns for the four species studied agreed closely. Occupancy estimates agreed for three of four species. Filtering uncertain labels helped some estimates but did little for richness.",
    },
    limits: {
      zh: "同一个分类器对不同物种和生态指标的影响并不相同。占有率上的偏差可能被汇总准确率掩盖。",
      en: "Bias depends on both species and ecological endpoint. Aggregate accuracy can hide discrepancies in occupancy.",
    },
    application: {
      zh: "先定义研究要回答的问题，再用独立样本分别计算专家版和模型版指标。优先检查两种估计分歧最大的物种。",
      en: "Specify the ecological endpoint first. Compute it independently from expert and model labels, then inspect the species with the widest discrepancies.",
    },
  },
  {
    slug: 'deepfaune', topic: 'validation', basis: 'partial',
    species: ['cats-dogs', 'birds', 'mammals', 'deer'],
    speciesExamples: { zh: '猫、狗、鸟类、马鹿、狍', en: 'Cats, dogs, birds, red deer, roe deer' },
    resource: { url: 'https://hal.science/hal-04278674/document#page=11', zh: '查看表 1 的动物类别与识别结果', en: 'See animal classes and results in Table 1' },
    title: "The DeepFaune initiative: a collaborative effort towards the automatic identification of European fauna in camera trap images",
    authors: ["Noa Rigoudy", "Gaspard Dussert", "Abdelbaki Benyoub", "Aurélien Besnard", "Carole Birck", "Jérome Boyer", "Yoann Bollet", "Yoann Bunz", "Gérard Caussimont", "Elias Chetouane", "Jules Chiffard Carriburu", "Pierre Cornette", "Anne Delestrade", "Nina De Backer", "Lucie Dispan", "Maden Le Barh", "Jeanne Duhayer", "Jean-François Elder", "Jean-Baptiste Fanjul", "Jocelyn Fonderflick", "Nicolas Froustey", "Mathieu Garel", "William Gaudry", "Agathe Gérard", "Olivier Gimenez", "Arzhela Hemery", "Audrey Hemon", "Jean-Michel Jullien", "Daniel Knitter", "Isabelle Malafosse", "Mircea Marginean", "Louise Ménard", "Alice Ouvrier", "Gwennaelle Pariset", "Vincent Prunet", "Julien Rabault", "Malory Randon", "Yann Raulet", "Antoine Régnier", "Romain Ribière", "Jean-Claude Ricci", "Sandrine Ruette", "Yann Schneylin", "Jérôme Sentilles", "Nathalie Siefert", "Bethany Smith", "Guillaume Terpereau", "Pierrick Touchet", "Wilfried Thuiller", "Antonio Uzal", "Valentin Vautrain", "Ruppert Vimal", "Julian Weber", "Bruno Spataro", "Vincent Miele", "Simon Chamaillé-Jammes"],
    venue: "European Journal of Wildlife Research", date: '2023-10-20', url: 'https://doi.org/10.1007/s10344-023-01742-7',
    name: { zh: "DeepFaune 的跨机构协作", en: "The DeepFaune collaboration" },
    summary: {
      zh: "多家机构共同训练欧洲动物分类器，并把模型交给野外团队离线使用。",
      en: "A shared classifier lets field teams identify European fauna offline.",
    },
    method: {
      zh: "法国 50 多家机构合作整理相机陷阱图像，训练可识别 26 类常见欧洲动物的模型，并提供可在本地电脑运行的软件。",
      en: "More than 50 French organisations pooled camera-trap images to train a classifier for 26 animal classes and made it available in desktop software.",
    },
    findings: {
      zh: "验证准确率为 0.97，许多类别的精确率与召回率超过 0.95。研究者还在合作方的独立数据上评估了合并连拍信息的效果。",
      en: "Validation accuracy reached 0.97. Precision and recall exceeded 0.95 for many classes. The team also tested burst-level predictions on independent partner data.",
    },
    limits: {
      zh: "类别以欧洲哺乳动物为主。其他地区的物种和背景可能超出训练范围。",
      en: "Most classes represent European mammals. Regional species and backgrounds may fall outside the training distribution.",
    },
    application: {
      zh: "不同站点先统一分类名称和未知类别的处理方法。每次留出一个站点独立评估，检验模型能否迁移。",
      en: "Agree on class names and how to handle unknowns across sites. Hold one site out at a time to test transfer.",
    },
  },
  {
    slug: 'megadetector', topic: 'validation', basis: 'partial',
    species: ['multispecies'],
    title: "Automated visitor and wildlife monitoring with camera traps and machine learning",
    authors: ["Veronika Mitterwallner", "Anne Peters", "Hendrik Edelhoff", "Gregor Mathes", "Hien Nguyen", "Wibke Peters", "Marco Heurich", "Manuel J. Steinbauer"],
    venue: "Remote Sensing in Ecology and Conservation", date: '2023-08-30', url: 'https://doi.org/10.1002/rse2.367',
    name: { zh: "同时监测访客与野生动物", en: "Monitoring visitors and wildlife" },
    summary: {
      zh: "用 MegaDetector 从 30 万多张相机陷阱照片中筛出人、动物和车辆。",
      en: "MegaDetector screens more than 300,000 camera-trap images for people, animals and vehicles.",
    },
    method: {
      zh: "研究者在三个研究区域逐张对比模型检测和人工分类，并将两种结果按时间汇总，检验长期变化是否一致。",
      en: "Researchers compared detections against manual classifications across three study areas and aggregated both records over time.",
    },
    findings: {
      zh: "动物、人和车辆的分类准确率分别为 96.0%、93.8% 和 99.3%。两条长期时间序列的相关系数为 0.996。论文报告的处理速度为每小时 1.5 万至 2 万张。",
      en: "Reported accuracy was 96.0% for animals, 93.8% for people and 99.3% for vehicles. The long-term series had a correlation of 0.996. Throughput reached 15,000–20,000 images per hour.",
    },
    limits: {
      zh: "三类检测无法区分不同动物物种。时间序列高度相关也不能排除某些场景的系统性漏检。",
      en: "The detector cannot distinguish animal species. Strong time-series correlation can coexist with systematic misses in particular scenes.",
    },
    application: {
      zh: "先在本地分离含人的画面，按隐私要求处理。抽查判为空的图像，再把动物画面交给物种分类器。",
      en: "Separate images of people locally and apply site privacy rules. Audit a sample of empty frames before passing animal images to a species classifier.",
    },
  },
  {
    slug: 'vision-language-introduction', topic: 'models', basis: 'abstract',
    species: ['general'],
    title: "An Introduction to Vision-Language Modeling",
    authors: ["Florian Bordes", "Richard Yuanzhe Pang", "Anurag Ajay", "Alexander C. Li", "Adrien Bardes", "Suzanne Petryk", "Oscar Mañas", "Zhiqiu Lin", "Anas Mahmoud", "Bargav Jayaraman", "Mark Ibrahim", "Melissa Hall", "Yunyang Xiong", "Jonathan Lebensold", "Candace Ross", "Srihari Jayakumar", "Chuan Guo", "Diane Bouchacourt", "Haider Al-Tahan", "Karthik Padthe", "Vasu Sharma", "Hu Xu", "Xiaoqing Ellen Tan", "Megan Richards", "Samuel Lavoie", "Pietro Astolfi", "Reyhane Askari Hemmat", "Jun Chen", "Kushal Tirumala", "Rim Assouel", "Mazda Moayeri", "Arjang Talattof", "Kamalika Chaudhuri", "Zechun Liu", "Xilun Chen", "Quentin Garrido", "Karen Ullrich", "Aishwarya Agrawal", "Kate Saenko", "Asli Celikyilmaz", "Vikas Chandra"],
    venue: "arXiv", date: '2024-05-27', url: 'https://arxiv.org/abs/2405.17247',
    name: { zh: "视觉语言模型入门", en: "A guide to vision-language models" },
    summary: {
      zh: "从图文对齐到视频理解，梳理模型的训练方式和评估任务。",
      en: "Trace how image–text alignment leads to retrieval, question answering and video tasks.",
    },
    method: {
      zh: "综述围绕视觉信息如何进入语言模型展开，介绍图文表示、训练目标和常用评估方式，也讨论从单张图像扩展到视频的方法。",
      en: "This review explains how visual information enters language models. It covers representations, training objectives, evaluation and extensions from still images to video.",
    },
    findings: {
      zh: "检索、分类和生成描述需要不同的评估任务。读者可以沿着输入、训练目标和输出形式三条线索比较架构。",
      en: "Retrieval, classification and captioning call for different evaluations. Comparing inputs, objectives and outputs helps distinguish model families.",
    },
    limits: {
      zh: "文章是 2024 年的入门综述，覆盖范围止于当时的研究，没有评估具体野外设备。",
      en: "This introductory review covers work available in 2024. It does not benchmark field hardware.",
    },
    application: {
      zh: "先确定项目需要查找图片、给事件分类，还是生成描述，再为对应任务选择一组本地测试样本。",
      en: "Decide whether a project needs retrieval, event labels or descriptions, then build a local test sample for that task.",
    },
  },
  {
    slug: 'clip', topic: 'models', basis: 'abstract',
    species: ['general'],
    title: "Learning Transferable Visual Models From Natural Language Supervision",
    authors: ["Alec Radford", "Jong Wook Kim", "Chris Hallacy", "Aditya Ramesh", "Gabriel Goh", "Sandhini Agarwal", "Girish Sastry", "Amanda Askell", "Pamela Mishkin", "Jack Clark", "Gretchen Krueger", "Ilya Sutskever"],
    venue: "arXiv", date: '2021-02-26', url: 'https://arxiv.org/abs/2103.00020',
    name: { zh: "CLIP 如何把文字与图像对齐", en: "CLIP" },
    summary: {
      zh: "学习图像与文字之间的对应关系，让自然语言成为图像分类的入口。",
      en: "Learn a shared representation that lets text descriptions act as image classes.",
    },
    method: {
      zh: "研究者用 4 亿对图文训练图像编码器和文本编码器。模型拉近配对图文的表示，在分类时比较图像与候选文字的相似度。",
      en: "Two encoders learn from 400 million image–text pairs. Matched examples move closer in the shared space. Classification compares the image with candidate text descriptions.",
    },
    findings: {
      zh: "团队在 30 多个数据集上测试迁移能力。CLIP 在 ImageNet 上的零样本准确率与使用约 128 万张训练图片的监督式 ResNet-50 相当。",
      en: "The team evaluated transfer across more than 30 datasets. Zero-shot ImageNet accuracy matched a supervised ResNet-50 trained on about 1.28 million images.",
    },
    limits: {
      zh: "细粒度物种识别、数量判断和相近类别仍然困难。结果也受提示词影响。",
      en: "Fine-grained species distinctions and counting remain difficult. Wording can change the ranking.",
    },
    application: {
      zh: "为同一物种准备多种形态描述，和仅用名称的提示做对照，记录相似物种之间的混淆。",
      en: "Compare names alone with several descriptions of each species. Record confusion between visually similar animals.",
    },
  },
  {
    slug: 'siglip', topic: 'models', basis: 'partial',
    species: ['general'],
    title: "Sigmoid Loss for Language Image Pre-Training",
    authors: ["Xiaohua Zhai", "Basil Mustafa", "Alexander Kolesnikov", "Lucas Beyer"],
    venue: "arXiv", date: '2023-03-27', url: 'https://arxiv.org/abs/2303.15343',
    name: { zh: "SigLIP 的逐对图文训练", en: "SigLIP" },
    summary: {
      zh: "对每一对图文单独计算匹配损失，研究较小训练批量下的模型表现。",
      en: "Evaluate image–text matches independently to study how training behaves with smaller batches.",
    },
    method: {
      zh: "SigLIP 用逐对 sigmoid 损失代替需要全局归一化的对比损失。研究者改变批量大小，考察训练规模与零样本识别效果的关系。",
      en: "SigLIP replaces globally normalised contrastive loss with a pairwise sigmoid objective. The authors varied batch size and measured zero-shot performance.",
    },
    findings: {
      zh: "研究团队冻结预训练的视觉编码器，只训练文本编码器。这一配置称为 SigLiT，在 4 块 TPUv4 芯片上训练约两天后，ImageNet 零样本分类准确率达到 84.5%（第 4.4 节）。从头训练 SigLIP 的结果另见第 4.2 节。",
      en: "With SigLiT, the authors froze a pretrained image encoder and trained the text encoder. After about two days on four TPUv4 chips, SigLiT reached 84.5% zero-shot accuracy on ImageNet (Section 4.4). Section 4.2 reports the separate SigLIP experiments trained from scratch.",
    },
    limits: {
      zh: "训练效率与野外设备的推理能耗是不同问题，ImageNet 成绩也不足以说明能区分近似物种。",
      en: "Training efficiency does not establish inference energy in the field. ImageNet accuracy does not measure similar-species errors.",
    },
    application: {
      zh: "在相同照片和提示词上比较 CLIP 与 SigLIP，分别记录每类行为的召回率和单张图片的处理时间。",
      en: "Use identical photos and prompts for CLIP and SigLIP. Compare recall by behaviour and processing time per frame.",
    },
  },
  {
    slug: 'cogvlm', topic: 'models', basis: 'abstract',
    species: ['general'],
    title: "CogVLM: Visual Expert for Pretrained Language Models",
    authors: ["Weihan Wang", "Qingsong Lv", "Wenmeng Yu", "Wenyi Hong", "Ji Qi", "Yan Wang", "Junhui Ji", "Zhuoyi Yang", "Lei Zhao", "Xixuan Song", "Jiazheng Xu", "Bin Xu", "Juanzi Li", "Yuxiao Dong", "Ming Ding", "Jie Tang"],
    venue: "arXiv", date: '2023-11-06', url: 'https://arxiv.org/abs/2311.03079',
    name: { zh: "CogVLM 的视觉专家模块", en: "CogVLM" },
    summary: {
      zh: "在冻结的语言模型内部加入可训练的视觉模块，让图像信息参与多层计算。",
      en: "Train visual modules inside a frozen language model so images participate throughout the network.",
    },
    method: {
      zh: "CogVLM 在注意力层和前馈层中加入视觉专家模块，保留原有语言模型参数。研究者用图像描述、视觉问答和指代表达理解等任务评价模型。",
      en: "CogVLM adds visual experts to attention and feed-forward layers while preserving the language weights. Evaluation covers captioning, visual questions and grounding expressions in images.",
    },
    findings: {
      zh: "论文报告 CogVLM-17B 在当时的十个跨模态测试集上取得领先结果。作者还检查了加入视觉能力后的语言任务表现。",
      en: "The authors reported leading results on ten multimodal benchmarks for CogVLM-17B at publication and checked language performance after adding visual capabilities.",
    },
    limits: {
      zh: "170 亿参数带来较高的内存和计算需求。通用测试集没有覆盖所有野外行为。",
      en: "A 17-billion-parameter model requires considerable memory and compute. General benchmarks cover few specialised field behaviours.",
    },
    application: {
      zh: "在工作站上用它分析难判的照片，把输出与较小模型和研究者的标签逐一比较。",
      en: "Use a workstation to analyse ambiguous frames, then compare individual outputs against smaller models and field annotations.",
    },
  },
  {
    slug: 'paligemma', topic: 'models', basis: 'abstract',
    species: ['general'],
    title: "PaliGemma: A versatile 3B VLM for transfer",
    authors: ["Lucas Beyer", "Andreas Steiner", "André Susano Pinto", "Alexander Kolesnikov", "Xiao Wang", "Daniel Salz", "Maxim Neumann", "Ibrahim Alabdulmohsin", "Michael Tschannen", "Emanuele Bugliarello", "Thomas Unterthiner", "Daniel Keysers", "Skanda Koppula", "Fangyu Liu", "Adam Grycner", "Alexey Gritsenko", "Neil Houlsby", "Manoj Kumar", "Keran Rong", "Julian Eisenschlos", "Rishabh Kabra", "Matthias Bauer", "Matko Bošnjak", "Xi Chen", "Matthias Minderer", "Paul Voigtlaender", "Ioana Bica", "Ivana Balazevic", "Joan Puigcerver", "Pinelopi Papalampidi", "Olivier Henaff", "Xi Xiong", "Radu Soricut", "Jeremiah Harmsen", "Xiaohua Zhai"],
    venue: "arXiv", date: '2024-07-10', url: 'https://arxiv.org/abs/2407.07726',
    name: { zh: "PaliGemma 的多任务迁移", en: "PaliGemma" },
    summary: {
      zh: "把 SigLIP 视觉编码器与 Gemma 语言模型组合起来，研究同一模型能迁移到哪些任务。",
      en: "Pair SigLIP and Gemma to study how one model transfers across visual tasks.",
    },
    method: {
      zh: "约 30 亿参数的模型组合了 SigLIP-So400m 和 Gemma-2B。研究者针对目标任务调整输入和输出表示，并进行迁移训练。",
      en: "The roughly three-billion-parameter model combines SigLIP-So400m and Gemma-2B. Transfer training adapts the input and output representation to each target task.",
    },
    findings: {
      zh: "研究覆盖近 40 项任务，包括遥感、图像分割和通用视觉语言测试。论文展示了从同一组预训练权重出发适配不同数据的方法。",
      en: "Nearly 40 tasks included remote sensing, segmentation and general vision-language benchmarks. The experiments show how to adapt common pretrained weights to different data.",
    },
    limits: {
      zh: "不同任务需要各自的适配数据。模型规模仍会限制它在低功耗节点上的使用。",
      en: "Task adaptation needs suitable data. Memory requirements still limit deployment on low-power nodes.",
    },
    application: {
      zh: "可用同一批相机照片分别制作目标位置和行为问答数据，比较两种任务的标注成本。",
      en: "Annotate the same camera images for object location and behaviour questions. Compare preparation effort and errors across tasks.",
    },
  },
  {
    slug: 'mobilevlm-v2', topic: 'models', basis: 'abstract',
    species: ['general'],
    title: "MobileVLM V2: Faster and Stronger Baseline for Vision Language Model",
    authors: ["Xiangxiang Chu", "Limeng Qiao", "Xinyu Zhang", "Shuang Xu", "Fei Wei", "Yang Yang", "Xiaofei Sun", "Yiming Hu", "Xinyang Lin", "Bo Zhang", "Chunhua Shen"],
    venue: "arXiv", date: '2024-02-06', url: 'https://arxiv.org/abs/2402.03766',
    resource: { url: 'https://github.com/Meituan-AutoML/MobileVLM', zh: '查看项目代码', en: 'View source code' },
    name: { zh: "MobileVLM V2 与移动端推理", en: "MobileVLM V2" },
    summary: {
      zh: "从模型结构、训练策略和数据三方面改善小型视觉语言模型。",
      en: "Study how architecture, training and data affect compact vision-language models.",
    },
    method: {
      zh: "研究者面向移动设备调整视觉语言网络，比较 17 亿和 30 亿参数的版本与更大模型在多模态测试集上的表现。",
      en: "The authors adapted the network for mobile inference and compared 1.7B and 3B variants with larger models on multimodal benchmarks.",
    },
    findings: {
      zh: "在论文所用的多项测试中，1.7B 版本可以接近或超过部分 3B 模型，3B 版本也超过了若干 7B 以上的模型。",
      en: "On several reported benchmarks the 1.7B variant matched or exceeded some 3B models. The 3B variant outperformed several models with at least 7B parameters.",
    },
    limits: {
      zh: "手机端的运行条件与微控制器不同。仅凭参数量无法确定内存峰值、延迟或耗电。",
      en: "A phone and a microcontroller have different constraints. Parameter count alone cannot predict peak memory, latency or energy.",
    },
    application: {
      zh: "选择现场网关作为测试平台，在固定图像分辨率下记录单次推理时间、内存峰值和耗电量。",
      en: "Benchmark the field gateway at a fixed input resolution. Log latency, peak memory and energy per inference.",
    },
  },
  {
    slug: 'openflamingo', topic: 'models', basis: 'abstract',
    species: ['general'],
    title: "OpenFlamingo: An Open-Source Framework for Training Large Autoregressive Vision-Language Models",
    authors: ["Anas Awadalla", "Irena Gao", "Josh Gardner", "Jack Hessel", "Yusuf Hanafy", "Wanrong Zhu", "Kalyani Marathe", "Yonatan Bitton", "Samir Gadre", "Shiori Sagawa", "Jenia Jitsev", "Simon Kornblith", "Pang Wei Koh", "Gabriel Ilharco", "Mitchell Wortsman", "Ludwig Schmidt"],
    venue: "arXiv", date: '2023-08-02', url: 'https://arxiv.org/abs/2308.01390',
    name: { zh: "OpenFlamingo 如何读多张照片", en: "OpenFlamingo" },
    summary: {
      zh: "将图片和文字交替输入，测试模型能否借助几个范例回答新的图像问题。",
      en: "Interleave images and text to test how example pairs guide answers about new images.",
    },
    method: {
      zh: "团队构建了开源自回归视觉语言框架，模型规模从 30 亿到 90 亿参数。输入序列可以包含多张图片及对应文字。",
      en: "The open autoregressive framework spans models with three to nine billion parameters. Input sequences can include multiple images and accompanying text.",
    },
    findings: {
      zh: "在七个视觉语言测试集上，论文报告不同规模版本平均达到对应 Flamingo 模型表现的 80% 至 89%。",
      en: "Across seven vision-language benchmarks the reported variants averaged 80–89% of the performance of their Flamingo counterparts.",
    },
    limits: {
      zh: "多图输入需要更多计算资源。多张照片的联合描述也不能直接替代个体跟踪。",
      en: "Multiple images add computational cost. A joint description of several frames does not establish individual identity across them.",
    },
    application: {
      zh: "按时间排列同一机位的连拍，比较单帧和多帧提示对进入、停留和离开三类行为的判断。",
      en: "Order a camera burst chronologically and compare single-frame and multi-frame prompts for arrival, presence and departure.",
    },
  },
  {
    slug: 'segment-anything', topic: 'models', basis: 'abstract',
    species: ['general'],
    title: "Segment Anything",
    authors: ["Alexander Kirillov", "Eric Mintun", "Nikhila Ravi", "Hanzi Mao", "Chloe Rolland", "Laura Gustafson", "Tete Xiao", "Spencer Whitehead", "Alexander C. Berg", "Wan-Yen Lo", "Piotr Dollár", "Ross Girshick"],
    venue: "arXiv", date: '2023-04-05', url: 'https://arxiv.org/abs/2304.02643',
    name: { zh: "从背景中分离动物轮廓", en: "Segment Anything" },
    summary: {
      zh: "用点或方框提示模型生成目标区域，为行为识别准备轮廓。",
      en: "Use point or box prompts to extract animal masks for behaviour studies.",
    },
    method: {
      zh: "Segment Anything 将图像编码和提示解码分开。研究团队通过迭代标注建立 SA-1B 数据集，约 1,100 万张图片包含超过 10 亿个掩膜。",
      en: "Segment Anything separates image encoding from prompt decoding. The iterative annotation process produced SA-1B with more than a billion masks across roughly 11 million images.",
    },
    findings: {
      zh: "研究在多个分割任务上检查零样本迁移。部分任务的结果接近或超过针对任务训练的模型。",
      en: "Zero-shot transfer tests covered multiple segmentation tasks. On some tasks, results matched or exceeded task-specific models.",
    },
    limits: {
      zh: "需要选择合适的提示。轮廓本身没有物种和行为信息，遮挡时也可能只分出一部分身体。",
      en: "The prompt matters. A mask carries no species or behaviour label, and occlusion can hide parts of an animal.",
    },
    application: {
      zh: "将检测框作为提示，抽查枝叶遮挡和多只动物重叠时的轮廓质量，再将合格的掩膜交给跟踪流程。",
      en: "Use detection boxes as prompts. Inspect masks under foliage and overlap before passing the usable masks to a tracker.",
    },
  },
  {
    slug: 'llava-1-5', topic: 'models', basis: 'abstract',
    species: ['general'],
    title: "Improved Baselines with Visual Instruction Tuning",
    authors: ["Haotian Liu", "Chunyuan Li", "Yuheng Li", "Yong Jae Lee"],
    venue: "arXiv", date: '2023-10-05', url: 'https://arxiv.org/abs/2310.03744',
    name: { zh: "LLaVA-1.5 的视觉指令微调", en: "LLaVA-1.5" },
    summary: {
      zh: "用简单的连接层和问答样本，把视觉特征接入语言模型。",
      en: "Connect visual features to a language model with a simple projector and question–answer examples.",
    },
    method: {
      zh: "模型以 CLIP ViT-L 的 336 像素版本编码图像，用多层感知机连接视觉特征和语言模型，并加入面向学术任务的问答数据。",
      en: "A 336-pixel CLIP ViT-L encodes each image. A multilayer perceptron projects its features into the language model, with academic question–answer data in the instruction mix.",
    },
    findings: {
      zh: "作者用约 120 万条公开样本训练 130 亿参数版本，报告在一台配备八块 A100 的机器上约一天完成训练，并在 11 个测试集上进行比较。",
      en: "The authors used about 1.2 million public examples for the 13B model. Training took about a day on a machine with eight A100 GPUs, with comparisons across 11 benchmarks.",
    },
    limits: {
      zh: "上述成本对应特定硬件和训练数据。通用问答成绩无法说明模型能否处理罕见行为或模糊夜景。",
      en: "Training costs depend on that hardware and data. General question answering does not measure rare behaviours or blurred night footage.",
    },
    application: {
      zh: "为同一类行为准备正例、反例和无法判断的图片，比较微调前后模型对证据不足画面的处理。",
      en: "Prepare positive, negative and ambiguous examples of one behaviour. Check how often the model abstains on insufficient evidence before and after tuning.",
    },
  },
];
