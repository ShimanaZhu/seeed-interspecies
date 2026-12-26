# Open Datalogger 网站埋点与 GA4 看板

生产域名为 `opendatalogger.tech`，GA4 属性为 `Open Datalogger Web`（`560789860`），衡量 ID 为 `G-DS2CF25J1Y`。新版网站主动发送的事件统一带 `tracking_version=odl_v2`。查看改版后的行为时，先按这个版本筛选，再按页面路径、事件名和参与类型拆分。

**参与意向按请求打开邮箱的会话数统计。** GA4 已将 `join_email_open` 设为关键事件，按每次会话一次计数。访客可以在同一会话内多次尝试打开邮箱，事件次数会相应增加。实际发件、团队收件、报名确认和项目获批需要分别以邮件或业务记录核实。

## 参与路径

| 节点 | 事件 | 触发条件 |
| --- | --- | --- |
| 点击参与入口 | `join_click` | 点击站内指向 `/join/` 的链接。带上入口的 `cta_id`，未标记的入口用 `join_link` |
| 参与页初始化 | `join_view` | 页面确定当前表单类型，包含直接访问及从外部链接进入 |
| 更换参与方式 | `join_select` | 访客通过桌面按钮或移动端选择框切换到另一类型 |
| 开始填写 | `join_start` | 首次在表单中输入非空值，每次页面加载、每种类型各记一次 |
| 生成草稿 | `join_preview` | 通过校验并生成预览。切换语言刷新预览时跳过计数 |
| 成功复制正文 | `join_copy` | 浏览器确认写入剪贴板。仅复制、复制并打开邮箱两个按钮共用此事件 |
| 请求打开邮箱 | `join_email_open` | 复制成功后请求打开邮箱，`cta_id=join_open`。直接点击预览中的收件人地址，`cta_id=join_recipient` |

这些事件都带 `join_type`。点击无类型或类型无效的入口时，`join_click` 记为 `general`，进入表单后 `join_view` 使用默认类型 `early`。类型由 `src/data/join.js` 定义。

| 类型 | 意向 | 类型 | 意向 |
| --- | --- | --- | --- |
| `early` | 早期试用与硬件赞助 | `sensor` | 提出传感器需求 |
| `project` | 提交新项目 | `contribute` | 参与已有项目 |
| `node` | 登记数据源 | `access` | 申请访问或订阅 |
| `application` | 提出应用方案 | `event` | 报名或主办活动 |

看板按各节点独立统计触发会话。访客能直接进入参与页、切换类型、手动复制或直接点击收件人。不同节点、不同类型的会话可能重叠。看板还通过 GA4 Data API 的 `runFunnelReport` 查询封闭漏斗，统计依次完成参与页初始化、开始填写、生成草稿、请求打开邮箱的活跃用户。允许跨会话、切换参与类型和穿插其他动作。

## 栏目与路径

| 栏目 | 页面路径 | `content_group` |
| --- | --- | --- |
| 首页 | `/` | `home` |
| 硬件与传感器库 | `/hardware/`、`/hardware/sensors/` | `hardware` |
| 项目与详情 | `/projects/`、`/projects/<id>/` | `projects`、`project_detail` |
| 合作机构与研究领域 | `/projects/orgs/`、`/projects/orgs/<id>/`、`/domains/<slug>/` | `orgs`、`org_detail`、`domain_detail` |
| 社区与数据网络 | `/network/`、`/network/topics/` 及主题和场景详情、`/network/data/`、讨论、写作、收藏、挑战等子页 | `network` |
| 应用与野外手记 | `/applications/`、`/applications/field-notes/` | `applications` |
| 活动、访谈与回顾 | `/news/`、`/news/interviews/<slug>/`、`/news/recaps/<id>/` | `news`、`interview_detail`、`recap_detail` |
| 文档与学术文献 | `/docs/`、`/docs/<slug>/`、`/docs/literature/`、`/docs/literature/<slug>/` | `docs` |
| 参与 | `/join/` | `join` |

统计章节时，文档首页与 `/docs/quick-start/` 都呈现快速上手。学术文献按路径区分列表页与各篇导读。

8 个技术章节已撤下。旧地址 `/docs/hardware/` 和 `/docs/sensors/` 分别跳转到硬件页和传感器库。`firmware`、`networking`、`train-model`、`data-platform`、`faq`、`changelog` 的旧章节地址均跳转到 `/docs/`。跳转页不发送事件。

自学工作坊已下线，`/docs/workshop/` 与 `/network/topics/field/bird/` 分别跳转到 `/docs/` 和 `/network/topics/field/`，跳转页不发送事件；`workshop_export` 及 `docs_workshop`、`workshop_record`、`workshop_project`、`news_workshop` 仅用于历史分析。社区活动 `/network/events/` 与全站活动 `/news/` 分属不同栏目。旧版地图书签会转到 `/network/data/`。旧路径 `/community/`、`/seeed-interspecies/` 和旧弹窗事件 `case_view`、`case_filter` 仅用于历史分析。新版项目热度按实际详情页到达统计。

## 行为事件

表中列出各事件的附加参数。全部网站主动发送的事件都带 `content_group`、`tracking_version` 和界面语言 `ui_language`（`zh` 或 `en`）。

| 事件 | 触发条件和附加参数 |
| --- | --- |
| `page_view` | 每次加载主动发送一次，`page_title` 取当前界面语言对应的页面标题。兼容事件 `odl:pageview` 可显式再发一次 |
| `section_view` | 分区进入可见范围，带 `section_id` 和从 1 开始的页面内顺序 `section_index` |
| `scroll_depth` | 按可滚动距离到达 25%、50%、75%、100%，每档 `percent` 每页一次。整页无需滚动时跳过 |
| `language_switch` | 界面语言实际变化时记录切换后的 `ui_language` |
| `nav_click` | 普通站内导航，`section_id` 优先取本页有效锚点，其次为社区标签或目标路径 |
| `cta_click` | 标记的链接或按钮，带 `cta_id`。链接附 `link_domain`，普通邮件链接使用 `email`。作者填写的社区资料链接只记 `community_resource`，不记录地址或域名 |
| `outbound_click` | 指向其他来源的 HTTP 或 HTTPS 链接，`link_domain` 为去掉 www 前缀的域名 |
| `sensor_filter` | 传感器库切换类型，`filter_tag` 为选中的类型 |
| `project_filter` | 主动改变项目筛选，`filter_tag` 为 `domain`、`tech`、`species`、`region`、`status` 或 `org` 加冒号和值。清空已有筛选记 `reset` |
| `project_map_preview` | 轻触标记展开项目卡片，带 `case_id` 和 `case_source=map_pin` |
| `project_click` | 前往项目详情，带项目 `case_id` 和入口 `case_source`。标记直跳为 `map_pin`，浮卡为 `map_card`，社区搜索为 `search`，其余入口为 `list` |
| `project_view` | 加载项目详情页，带项目 `case_id`。直接访问也计入 |
| `project_save`、`project_unsave` | 成功保存或移除本地项目收藏，带项目 `case_id` |
| `topic_follow`、`topic_unfollow` | 成功保存或取消本地关注，`case_id` 为主题或场景 ID，社区投稿场景归为 `community_scene` |
| `community_filter` | 切换社区筛选，`filter_tag` 以 `forum:`、`works:` 或 `blog:` 开头 |
| `source_map_click`、`source_filter` | 点击观测地图站点时记录站点 `content_id`，调整数据目录时记录 `filter_tag`（地区、研究对象、观测方式） |
| `checklist_complete`、`challenge_complete` | 用户勾齐清单时记录场景 `content_id`，完成新一轮野外挑战时记录完赛 |
| `community_post_copy`、`community_post_open` | 论坛正文复制成功、成功创建窗口并请求前往 GitHub Discussions |
| `blog_preview`、`blog_export`、`blog_share` | 作品或新场景通过校验并预览、发起 Markdown 导出、同意分享并请求前往 GitHub。实际发布由作者在 GitHub 确认 |
| `paper_filter` | 切换研究方向时，`filter_tag` 沿用方向 ID，全部方向记 `all`。切换物种时记 `species:<物种 ID>`，例如 `species:cats-dogs`，全部物种记 `species:all`。重复点击已选项和输入搜索词不发送事件 |
| `note_filter`、`field_note_open` | 手记切换主题时记录 `filter_tag`，展开手记时记录 `content_id`，含打开直达链接 |
| `event_filter` | 日历、资料归档或社区活动筛选，`filter_tag` 前缀为 `include:`、`exclude:`、`mode:`、`topic:`、`type:` 或 `community:` |
| `calendar_download`、`recording_open` | 点击下载日历文件、打开回放弹窗，分别带活动或资料 `content_id`。播放进度需另行核实 |
| `workshop_export` | 观鸟工作坊校验通过并发起 CSV 导出。工作坊已下线，仅用于历史分析 |

## 分区与按钮维护

`src/scripts/analytics.js` 按 DOM 顺序识别 `main section[id]`、`section#join`、指定的非 section 容器及 `[data-odl-section]`。新增分区可用稳定的 `id`，其他容器使用 `data-odl-section`。当可见高度达到分区高度与视口高度较小值的 35% 时，每个 ID 在本页最多记录一次。比较分区时同时限定页面路径，例如首页的 `projects` 和项目页的 `projects`。

| 页面 | 常用 `section_id` |
| --- | --- |
| 首页 | `top`、`pathways`、`why`、`hardware`、`projects`、`network`、`applications`、`news`、`audiences`、`join` |
| 硬件与选型 | `design`、`family`、`tiers`、`sensing`、`field-tools`、`scenes`、`link`、`field-videos`、`open-source`、`progress`、`start`、`interfaces`、`verified` |
| 项目与详情 | `projects`、`classify`、`orgs`、`contribute` |
| 社区与数据 | `explore`、`calendar`、`themes`、`questions`、`creators`、`works`、`resources`、`theme-directory`、`theme-following`、`public-posts`、`field-challenge`、`directory`、`review` |
| 创作者榜 | `teams`、`individuals`、`authors` |
| 场景详情 | `brief`、`tools`、`evidence`、`entries`、`sharing`、`discussion` |
| 应用与活动 | `field-notes`、`field`、`ideas`、`data-use`、`browse`、`calendar`、`feed`、`programs`、`full-interview` |
| 文档、文献与参与 | `research-library`、`learning-path`、`guide`、`library`、`method`、`findings`、`limits`、`application`、`sec-goal`、`sec-prereqs`、`sec-steps`、`sec-expected`、`sec-pitfalls`、`sec-used-by`、`join`、`join-preview` |

旧入口 `home_docs`、`home_audiences`、`hardware_start_doc` 仅供历史分析。首页“快速上手”直达快速上手章节，使用 `home_quick_start`。

在链接或按钮上设置 `data-odl-cta`，使用跨语言稳定的 ID。同一点击可能同时触发 `cta_click` 和 `join_click`、`project_click` 或 `outbound_click` 中的一项。按钮分析按 `cta_click`，去向分析按对应的事件，分别统计。

| 位置 | `cta_id` |
| --- | --- |
| 导航与页脚 | `nav_join`、`nav_join_mobile`、`nav_github`、`footer_topics`、普通邮件入口 `email_click` |
| 首页 | `home_early`、`home_quick_start`、`home_stat_hardware`、`home_stat_projects`、`home_stat_running`、`home_step_<栏目>`、`home_domain_<领域>`、`path_<阶段>`。领域 slug 中的连字符转为下划线 |
| 硬件 | `hardware_early`、`hardware_quick_start`、`hardware_sensors`、`hardware_kit_<id>`、`hardware_start_quick`、`hardware_start_quick_visual`、`hardware_start_sensors`、`hardware_start_github`、`sensors_guide`、`sensors_request` |
| 项目与社区 | `projects_submit`、`project_contact`、`project_contribute`、`orgs_join`、`org_contact`、`community_write`（历史）、`community_submit`、`network_map`、`network_register`、`source_access` |
| 应用与文档 | `applications_ideas`、`application_city`、`application_shelter`、`application_sources`、`notes_topics`、`docs_quick_start`、`docs_chapter`、`docs_literature`、`docs_paper_source`、`docs_paper_cite` |
| 活动 | `news_highlight`、`news_keynote`、`news_upcoming`、`news_host`、`news_event_form`、`news_register`、`news_project`、`news_node` |
| 参与与下一步 | `join_quick_start`、`join_demo_blog`、`join_band_early`、`join_submit_project`、`join_band_docs`（后三项的精简版加 `_compact`）、`join_compact_email`、`join_band_replicate_github`、`join_follow_facebook`、`join_band_topics`、`next_projects`、`next_network`、`next_application`、`next_host` |

## GA4 配置与核验

- 事件级自定义维度新增 `join_type`、`tracking_version`、`ui_language`。沿用 `section_id`、`cta_id`、`link_domain`、`percent`、`case_id`、`case_source`、`filter_tag`。旧 `language` 维度保留用于历史查询。通过 Data API 查询事件级自定义维度时在参数名前加 `customEvent:`，例如 `customEvent:join_type`。
- 内容分组使用 Data API 的 `contentGroup`，页面路径使用 `pagePath`，内容 ID 使用 `contentId`。`section_index` 暂未注册为自定义维度，分区明细按页面路径和 `section_id` 查询。比较改版前后时记录统计版本与覆盖日期，新增事件从新版实际发布并开始采集时起计算。
- `src/layouts/BaseLayout.astro` 初始化全局 `window.gtag` 与 `dataLayer`，仅在生产域加载 Google 标签。标签配置使用 `send_page_view: false`，页面通过 `src/scripts/analytics.js` 的 `track()` 主动上报，兼容 `window.odlTrack()`。
- 正式数据流已关闭浏览历史变更触发的自动浏览、出站点击、站内搜索及表单互动。筛选和切换参与方式只统计相应动作。仍保留网页加载、滚动、视频互动与文件下载开关。查看新版滚动深度时使用 `scroll_depth`，与 GA4 自动采集的 `scroll` 分开统计。
- 自定义事件只传固定枚举、站点内容 ID 和必要的统计参数。页面地址仅保留路径及通过格式校验的 `utm_source`、`utm_medium`、`utm_campaign`、`utm_id`、`utm_content`、`gclid`。来源页移除查询和片段。禁止传入联系方式、草稿、搜索词、精确坐标、观测记录、完整邮件或 GitHub 投稿链接。

1. 本地执行 `npm run build` 和 `npm run preview`，在开发者工具检查 `window.dataLayer`。首次加载应有一条主动发送的 `page_view`，核对标题、栏目、语言和版本。切换界面语言应新增一条 `language_switch`。
2. 分别从地图和列表进入项目，核对 `project_click` 的来源和详情页的 `project_view`。在参与页使用测试数据，检查校验失败、生成预览、复制失败和直接点击收件人四种路径。核对事件参数中只出现约定的字段。
3. 发布后在 GA4 实时报告或启用调试的 DebugView 核对事件。筛选或切换标签时留意重复浏览。标准报表完成处理后，手动刷新看板，核对数据日期、`errors`、各时间窗的事件数和触发会话数。
