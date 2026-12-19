// Community exercises keyed by TOPICS.id. Simulations and paper exercises
// give contributors a way to take part without access to a field site.
export const SCENE_BRIEFS = {
  buzzcam: {
    goal: {
      zh: '树叶沙沙作响，忽然冒出一声嗡鸣。BuzzCam 把录音和现场观察配对。只听到声音时，怎样留下线索，又不误报熊蜂？',
      en: 'A buzz cuts through rustling leaves. BuzzCam pairs sound with field observations. How can you flag a possible wingbeat when nobody saw the insect?',
    },
    contribution: {
      zh: '找一小段林间录音，标出一处疑似振翅声和一处背景声。给最难判断的片段起个标签。',
      en: 'Mark a possible wingbeat and a patch of background noise in a short forest recording. Give the most ambiguous moment a label.',
    },
    tools: {
      zh: '耳机、能显示秒数的播放器和一段自有或获准使用的自然录音。',
      en: 'Headphones, a player that shows elapsed seconds and a nature recording you own or have permission to use.',
    },
    evidence: {
      zh: '写下两段声音的起止秒数、听感差异和判断依据。没有目击记录时，把物种留作待确认。',
      en: 'Note the start and end of each sound, what changed and why you chose the label. Leave the species unconfirmed without a sighting.',
    },
    checks: [
      { zh: '标出了两段声音的时间', en: 'I marked both intervals' },
      { zh: '写明了判断的不确定性', en: 'I noted what remains uncertain' },
      { zh: '分享内容不含人声和地点信息', en: 'I excluded voices and location details' },
    ],
  },
  'mothbox-panama': {
    goal: {
      zh: 'Dina Lab 的 reCamera Pro 原型能框出飞蛾，却拍不清研究需要的翅纹。把相机移近一点，能多看清几条细线？',
      en: 'Dina Lab’s reCamera Pro prototype detected moths but missed fine wing patterns. How much detail can you recover by moving a camera closer?',
    },
    contribution: {
      zh: '在纸上画一组间距逐渐缩小的细线，旁边放一把尺。在相同光线下，从两个距离各拍一张，比较哪几条线还分得开。',
      en: 'Draw a series of increasingly close lines beside a ruler. Take a photo at each of two distances in the same light and compare which lines remain distinct.',
    },
    tools: {
      zh: '手机或相机、纸笔、毫米尺和一个固定支架。用一摞书也能固定手机。',
      en: 'A phone or camera, pen, paper, a millimetre ruler and a stand. A stack of books can support a phone.',
    },
    evidence: {
      zh: '记录拍摄距离、原图尺寸和最小可辨间距。附上同一区域的原尺寸局部图，并注明是纸面测试。',
      en: 'Report both distances, image dimensions and the smallest gap you could resolve. Include matching full-scale crops and label this as a paper test.',
    },
    checks: [
      { zh: '两次使用同一镜头和光线', en: 'I kept the lens and light constant' },
      { zh: '样片中能看到刻度', en: 'Both photos show a scale' },
      { zh: '标出了细线开始模糊的位置', en: 'I marked where the lines merge' },
    ],
  },
  bird: {
    goal: {
      zh: '一只鸟离开树枝，几秒后又有一只落在原处。怎样记录这次折返，才不会把同一只鸟算上两遍？',
      en: 'A bird leaves a branch. Seconds later, a bird lands in the same spot. How can you record both visits without counting one individual twice?',
    },
    contribution: {
      zh: '从窗边选定一棵树，静静观察五分钟。记下每次鸟数变化，再圈出同一时刻看到的最大数量。',
      en: 'Choose one tree visible from a window and watch quietly for five minutes. Log each change in bird count and circle the highest number visible at once.',
    },
    tools: {
      zh: '计时器、一张纸，或观鸟工作坊里的 CSV 观测表。',
      en: 'A timer and paper, or the CSV field sheet in the bird workshop.',
    },
    evidence: {
      zh: '记录观察时长、相对时间和同时出现的鸟数。看满五分钟没见到鸟就填零，中途离开则注明观察中断。',
      en: 'Record duration, elapsed time and simultaneous counts. Log zero after a full session with no birds. Mark a session cut short as incomplete.',
    },
    checks: [
      { zh: '全程观察同一范围', en: 'I kept the same view' },
      { zh: '区分了到访次数和最高同时计数', en: 'I separated visits from the peak count' },
      { zh: '隐去了住址、巢址和坐标', en: 'I omitted addresses, nests and coordinates' },
    ],
  },
  challenge: {
    goal: {
      zh: '画面里最显眼的主角，有时会把注意力从监测设备上引开。哪一处小细节能帮下一位玩家找到真正的观测线索？',
      en: 'The most striking animal in a picture can distract you from the instruments. Which small detail could help the next player spot what the team measured?',
    },
    contribution: {
      zh: '玩完「谁在镜头里？」后选一题，改写成一句不剧透的提示，再单独写一句答案解析。',
      en: 'Play “Who’s in the frame?” and pick one question. Write a one-line hint that keeps the answer hidden, then explain the answer separately.',
    },
    tools: {
      zh: '站内三道观察题、对应的项目页面和一个记事本。',
      en: 'The three field challenge questions, the linked project pages and a notebook.',
    },
    evidence: {
      zh: '给出题目、提示和项目出处。分开写明照片里能看见什么，以及读完项目后才知道什么。',
      en: 'Include the question, your hint and the project source. Separate what the image shows from what the write-up reveals.',
    },
    checks: [
      { zh: '提示没有直接说出答案', en: 'The hint keeps the answer hidden' },
      { zh: '指出了一处画面细节', en: 'I identified a detail in the image' },
      { zh: '用项目原文核对了解析', en: 'I checked the explanation against the project' },
    ],
  },
  tnc: {
    goal: {
      zh: '后海湾的潮汐虾塘既会遇上暴雨，也会定期换水。溶解氧曲线突然下探时，怎样查出当时还发生了什么？',
      en: 'Deep Bay’s tidal ponds experience both storms and scheduled water exchanges. When oxygen levels drop, how can you check what else was happening?',
    },
    contribution: {
      zh: '画一张共用时间轴的草图，把降雨、换水和溶解氧排成三行。选一个低点，写下两种可能的解释。',
      en: 'Sketch rainfall, water exchanges and dissolved oxygen in three rows on a shared timeline. Pick one dip and suggest two possible explanations.',
    },
    tools: {
      zh: '纸笔或电子表格。没有可用记录时，可以自拟一组演示数据并标注为模拟。',
      en: 'Paper or a spreadsheet. If you lack records, use an invented example clearly marked as simulated.',
    },
    evidence: {
      zh: '标出时间单位、降雨和换水的起止点、溶解氧低点与缺测区间。说说还缺哪条记录才能区分两种解释。',
      en: 'Mark time units, the start and end of each event, the oxygen low point and any gaps. Name one missing observation that could distinguish the explanations.',
    },
    checks: [
      { zh: '说明了数据来源或模拟条件', en: 'I labelled the source or simulation' },
      { zh: '三行记录使用同一时间尺度', en: 'All rows use one time scale' },
      { zh: '把可能原因标为待验证', en: 'I marked possible causes as unverified' },
    ],
  },
  events: {
    goal: {
      zh: '一套设备能开机，却迟迟读不到第一条记录。怎样把这个卡点讲清楚，让工作坊里的伙伴能马上接着试？',
      en: 'A device turns on, but the first reading never appears. How could you describe the sticking point so a workshop partner could pick up where you left off?',
    },
    contribution: {
      zh: '写一张十分钟演示计划。选一个能在桌面观察的变化，例如纸板遮住光线，列出三个操作步骤和一个想请教的问题。',
      en: 'Draft a ten-minute demo. Pick a tabletop change such as blocking light with cardboard, then write three steps and one question for a collaborator.',
    },
    tools: {
      zh: '手边的设备说明书、纸板和纸笔。还没有设备也可以画出接线或操作草图。',
      en: 'A device manual, cardboard and paper. A wiring or workflow sketch works if you do not yet have the equipment.',
    },
    evidence: {
      zh: '列出手头材料、预期读数、实际看到的现象和卡住的步骤。尚未动手的部分注明待试。',
      en: 'List available materials, the expected reading, what you actually saw and where you got stuck. Label anything you have yet to try.',
    },
    checks: [
      { zh: '列出了三步演示流程', en: 'I listed three demo steps' },
      { zh: '分清了预期和实测', en: 'I separated expected and observed results' },
      { zh: '删去了账号、密钥和私人链接', en: 'I removed account details, keys and private links' },
    ],
  },
  crayfish: {
    goal: {
      zh: '俯拍画面中，两只红螯螯虾的轮廓短暂重叠。怎样标注接触前后的动作，让复看的人明白你为什么拿不准？',
      en: 'Two redclaw crayfish briefly overlap in an overhead view. How can you label their movements so another viewer understands where the uncertainty lies?',
    },
    contribution: {
      zh: '用现有录像，或画三格示意图，分别表现接触前、接触时和分开后。用箭头标出两只螯虾的朝向和移动方向。',
      en: 'Use existing footage or draw three panels showing the approach, contact and separation. Add arrows for each animal’s orientation and movement.',
    },
    tools: {
      zh: '可逐帧查看的授权录像，或纸笔和两枚代表螯虾的棋子。无需接触活体。',
      en: 'A clip you may review frame by frame, or paper and two counters to represent the crayfish. No live animals are needed.',
    },
    evidence: {
      zh: '给两只螯虾编号，写下螯的位置、移动顺序和遮挡时刻。将「打斗」作为待核对的解释，保留无法判断的片段。',
      en: 'Label each animal, claw position, movement sequence and any obstruction. Treat fighting as a hypothesis and keep ambiguous frames in the record.',
    },
    checks: [
      { zh: '前后三格沿用同一编号', en: 'I kept the same IDs across all panels' },
      { zh: '标出了被遮挡的动作', en: 'I marked obscured movements' },
      { zh: '区分了可见动作和行为推测', en: 'I separated movement from interpretation' },
    ],
  },
  bhutan: {
    goal: {
      zh: '山谷没有蜂窝信号，记录要经中继才能送出。接收端少了一条消息，怎样判断它丢在了哪一段？',
      en: 'A valley recorder relies on a relay beyond cellular coverage. If one message goes missing, how can you tell which part of the route lost it?',
    },
    contribution: {
      zh: '在纸上画出记录仪、中继和接收端。给五条模拟消息编号，让其中一条在中继后消失，再用三份收发清单找出断点。',
      en: 'Sketch a recorder, a relay and a receiver. Number five mock messages, drop one after the relay and compare three logs to locate the gap.',
    },
    tools: {
      zh: '三张便签和一支笔，或一张电子表格。使用虚构地形和设备代号即可。',
      en: 'Three sticky notes and a pen, or a spreadsheet. Use an imaginary landscape and fictional device IDs.',
    },
    evidence: {
      zh: '提交链路草图、各端收发编号和缺失消息的去向。注明这是纸面演练，提出一种恢复后补传的办法。',
      en: 'Share the route sketch, sent and received IDs and the point of loss. Label the paper exercise and suggest how to resend a missing record after recovery.',
    },
    checks: [
      { zh: '五条消息各有编号', en: 'Each message has a unique ID' },
      { zh: '能从清单找出丢失环节', en: 'The logs identify the missing hop' },
      { zh: '没有真实站点或动物行踪', en: 'I excluded real sites and wildlife tracks' },
    ],
  },
  olfactory: {
    goal: {
      zh: '嗅觉传感器移到户外后，读数随时间起伏。要判断背景变化是否与湿度有关，还需要同时记下什么？',
      en: 'An outdoor odour sensor gives a changing baseline. What else should you log to check whether these fluctuations line up with humidity?',
    },
    contribution: {
      zh: '设计一张背景记录表，填入三个时刻的示例。选一行读数变化较大的记录，写下下一步会检查什么。',
      en: 'Design a baseline log with three sample times. Choose a row with a large change and describe what you would check next.',
    },
    tools: {
      zh: '电子表格、已有的匿名环境记录或明确标记的模拟数值。无需制备或释放任何气体。',
      en: 'A spreadsheet and anonymised environmental logs or clearly labelled mock readings. No gas samples or releases are needed.',
    },
    evidence: {
      zh: '逐行注明相对时间、传感器读数及单位、湿度和校准状态。将未知项留空，说明这些记录能支持什么判断。',
      en: 'Include elapsed time, sensor reading and unit, humidity and calibration status. Leave unknowns blank and explain what the records can support.',
    },
    checks: [
      { zh: '记录表有时间和单位', en: 'I included times and units' },
      { zh: '标明了校准状态和未知项', en: 'I marked calibration status and unknowns' },
      { zh: '没有用读数推断物种身份', en: 'I avoided inferring species from the readings' },
    ],
  },
  'mothbox-peru': {
    goal: {
      zh: '秘鲁的 Mothbox 复制计划需要便于本地维修的方案。假如相机支架买不到原配件，哪几个尺寸最值得画出来？',
      en: 'The proposed Mothbox build in Peru needs parts that can be serviced locally. Which dimensions would help a maker replace a missing camera bracket?',
    },
    contribution: {
      zh: '画一张支架俯视图，标出安装孔、镜头中心和走线空间。用纸板剪出轮廓，检查有没有挡住镜头。',
      en: 'Draw a top view of a bracket with mounting holes, lens centre and cable clearance. Cut a cardboard outline and check whether it blocks the lens.',
    },
    tools: {
      zh: '纸板、尺子、笔和相机外形图。可以用纸制模型代替相机。',
      en: 'Cardboard, ruler, pencil and a camera outline. A paper mock-up can stand in for the camera.',
    },
    evidence: {
      zh: '给出尺寸单位、孔距和需要留空的位置。注明哪些尺寸来自实测，哪些要等硬件选定后再核对。',
      en: 'Show units, hole spacing and clearances. Identify the dimensions you measured and those to check once the hardware is chosen.',
    },
    checks: [
      { zh: '图上有比例或尺寸单位', en: 'The sketch shows scale or units' },
      { zh: '标明了镜头与走线空间', en: 'I marked lens and cable clearance' },
      { zh: '标出了尚未验证的尺寸', en: 'I flagged unverified dimensions' },
    ],
  },
  'mothbox-yellowstone': {
    goal: {
      zh: '黄石的季节性观测还在规划中。两晚照片里飞蛾数量不同，怎样先排查拍摄时长和停机造成的差别？',
      en: 'Seasonal monitoring at Yellowstone is still being planned. If moth counts differ between two nights, how could recording time and camera outages account for the gap?',
    },
    contribution: {
      zh: '为两个夜晚各写一行模拟记录。让其中一晚的相机停机一小时，分别算出每晚的有效拍摄时长和每小时检出次数。',
      en: 'Create two mock nightly records. Give one camera a one-hour outage, then calculate the usable recording time and detections per recorded hour for each night.',
    },
    tools: {
      zh: '纸笔和计算器，或一张表格。只需模拟记录，无需设置灯光或前往野外。',
      en: 'Paper and a calculator, or a spreadsheet. Use simulated records, with no lights or field visit needed.',
    },
    evidence: {
      zh: '记录温度、开关灯时间、停机时段和检出总次数。说明同一只蛾多次入镜会怎样影响结果。',
      en: 'Include temperature, light-on and light-off times, downtime and total detections. Explain how repeat appearances of one moth affect the comparison.',
    },
    checks: [
      { zh: '两晚均标明是模拟数据', en: 'I identified both nights as simulated' },
      { zh: '计算时扣除了停机时间', en: 'I excluded downtime' },
      { zh: '区分了检出次数与个体数', en: 'I distinguished detections from individuals' },
    ],
  },
  collarid: {
    goal: {
      zh: 'CollarID 设想把移动设备记录与固定相机画面配对。两台时钟差了几秒，怎样判断校正一次够不够？',
      en: 'CollarID aims to pair tracker records with fixed-camera images. If the clocks disagree by a few seconds, would one correction be enough?',
    },
    contribution: {
      zh: '用两份模拟日志做一次对时练习。让两个设备在开头、中间和结尾都记下同一组事件，逐次计算时间差。',
      en: 'Make two mock logs with three shared events near the start, middle and end. Calculate the clock difference at each event.',
    },
    tools: {
      zh: '电子表格或纸笔。用 A、B 代表设备，用相对秒数代表时间。',
      en: 'Use a spreadsheet or paper, device labels A and B, and elapsed seconds.',
    },
    evidence: {
      zh: '列出三组时间、B 减 A 的结果和校正后的残差。若误差逐渐增大，指出下一次应在哪个时刻重新校准。',
      en: 'Show all three pairs, the difference B minus A and the error left after correction. If the error grows, suggest when to synchronise again.',
    },
    checks: [
      { zh: '每行对应同一个模拟事件', en: 'Each row matches one mock event' },
      { zh: '三次都按同一方向计算时间差', en: 'I used the same subtraction order' },
      { zh: '未使用真实轨迹或设备编号', en: 'I excluded real tracks and device IDs' },
    ],
  },
  lifescience: {
    goal: {
      zh: '动物园观察中，两只动物相向移动后并排停下。怎样描述这段互动，能让不同的人按同一条规则复查？',
      en: 'Two animals approach each other and stop side by side. How could you describe the sequence so different observers can review it using the same rule?',
    },
    contribution: {
      zh: '选一段已有的公开影像，或用两枚棋子画出动作顺序。给「靠近」「停留」「离开」各写一条可见的判定条件。',
      en: 'Use an existing public clip or sketch a sequence with two counters. Write one observable rule each for approach, pause and departure.',
    },
    tools: {
      zh: '纸笔和两枚棋子，或可暂停的公开视频。无需到现场或引导动物做动作。',
      en: 'Paper and two counters, or a public video you can pause. No visit or interaction with animals is needed.',
    },
    evidence: {
      zh: '写下每段动作的起止点、间距变化和一处可能产生分歧的画面。看不清时保留「无法判断」标签。',
      en: 'Record movement boundaries, changes in distance and one moment that could divide observers. Leave unclear moments labelled “uncertain”.',
    },
    checks: [
      { zh: '三种动作都有可见的判据', en: 'Each action has an observable rule' },
      { zh: '标出了一处有歧义的画面', en: 'I flagged one ambiguous moment' },
      { zh: '未公开访客影像或推测动物意图', en: 'I excluded visitors and guesses about intent' },
    ],
  },
};
