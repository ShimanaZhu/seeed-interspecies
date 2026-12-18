# 埋点与 GA4 配置对照表

站点：https://opendatalogger.tech · GA4 属性 `Open Datalogger Web`（Property ID `560789860`）· Measurement ID `G-DS2CF25J1Y`

埋点实现：`src/scripts/analytics.js`（统一出口 `window.odlTrack()`）。
**参数名必须与下方 GA4 自定义维度一致**，重命名参数时需同步在 GA4「管理 → 自定义定义」改名，否则看板取不到数。

## 事件

| 事件 | 触发时机 | 参数 | 分析用途 |
| --- | --- | --- | --- |
| `page_view` | 页面加载（首屏） | `content_group` | 浏览量与入口质量 |
| `scroll_depth` | 滚动到 25 / 50 / 75 / 100% | `percent` | 内容长度是否合适、何时失去兴趣 |
| `section_view` | 某分区露出 ≥35% 视口 | `section_id`, `section_index` | 各分区到达率 → 决定内容顺序与精简 |
| `nav_click` | 点击站内锚点链接 | `section_id` | 顶部导航真正被使用的入口 |
| `cta_click` | 点击带 `data-odl-cta` 的按钮/链接 | `cta_id`, `link_domain` | 转化按钮效果对比 |
| `outbound_click` | 点击外链（GitHub / Facebook …） | `link_domain`, `link_url` | 站外关注点、社区转化 |
| `language_switch` | 切换 EN / 中文 | `language` | 语言需求，决定是否做多语言 SEO |
| `case_view` | 打开案例弹窗（地图 pin 或轮播）。**当前没有页面触发**：`main` 的 `Cases.astro` 弹窗已随多页改版移除，地图 pin 现在直接跳项目详情页 | `case_id`, `case_name`, `case_status`, `case_source` | 哪个案例最受关注、哪种入口更有效 |
| `case_filter` | 点击案例筛选标签。**当前没有页面触发**（项目页筛选改为 URL 参数 `tech` / `domain` / `status` / `org`） | `filter_tag` | 技术标签（CV / LoRa / STT…）关注度 |

`cta_id` 取值（多页版，按位置分组；旧单页版的 `enter_network`、`nav_get_in_touch`、`hero_explore_cases`、`hero_launch_github`、`case_modal_open_github`、`email_click` 已不再出现在页面上；第三轮移除了 `hardware_github`、`projects_docs`、`news_subscribe`）：

| 位置 | `cta_id` |
| --- | --- |
| 顶部导航 | `nav_join`（「参与」按钮，跳本页 `#join`）、`nav_join_mobile`、`nav_github` |
| 首页首屏 | `home_hardware`、`home_join`；数字行 `home_stat_hardware`、`home_stat_projects`、`home_stat_news` |
| 首页三步 | `home_step_hardware`、`home_step_projects`、`home_step_news`、`home_step_join`；02 步领域小图 `home_domain_<slug>`（slug 中的 `-` 换成 `_`，如 `home_domain_acoustic_monitoring`） |
| 页尾「下一步」 | `next_projects`（硬件页）、`next_news`（项目页）、`next_join`（动态页） |
| 参与区完整版（仅首页底部 `#join`） | `join_band_hardware`、`join_browse_github`、`join_submit_project`、`join_band_docs`、`join_band_replicate_github`、`join_follow_facebook`、`join_band_subscribe` |
| 参与区单行版（其余各页底部 `#join`） | `join_band_hardware_compact`、`join_submit_project_compact`、`join_band_docs_compact`、`join_compact_email` |
| 硬件页 | `hardware_quick_start`、`hardware_start_quick`、`hardware_start_quick_visual`（快速上手配图）、`hardware_start_doc`、`hardware_start_github` |
| 项目页 / 机构页 / 项目详情 | `projects_join`、`orgs_join`、`org_contact`、`project_contact` |
| 动态页 | `news_upcoming`、`news_register` |
| 文档 | `docs_quick_start`、`docs_github` |
| 页脚 | `footer_subscribe` |

## GA4 自定义维度（事件级）

| 维度名称 | 事件参数 | 用途 |
| --- | --- | --- |
| Section ID | `section_id` | 分区到达率 / 导航点击 |
| CTA ID | `cta_id` | 转化按钮分析 |
| Link Domain | `link_domain` | 外链去向分析 |
| Scroll Percent | `percent` | 滚动深度分布 |
| Language | `language` | 语言偏好 |
| Case ID | `case_id` | 案例热度 |
| Case Source | `case_source` | 案例入口来源（地图 / 轮播） |
| Filter Tag | `filter_tag` | 技术标签关注度 |

## 维护

- 新增转化按钮：在元素上加 `data-odl-cta="唯一id"` 即可，无需改 JS。
- 硬件页分区顺序：`top` → `design`（页头四点）→ `family`（产品组成）→ `sensing`（采集维度）→ `scenes`（四个场景）→ `link`（传输与运维）→ `progress` → `mission-pack` → `open-source`（开源与数据标准）→ `start`。新增分区没有新增 `cta_id`。
- 新增分区：给 `<section>` 加 `id`，并把 id 加进 `analytics.js` 的 `SECTION_IDS`（顺序即 `section_index`）。多页版同一个 id 会出现在不同页面（如 `projects` 既是首页第 02 步，也是项目页的地图区），按 `content_group` 区分页面。
- 看板取数脚本：`fetch_traffic.py`（同一目录的 `traffic-data.json` 供 `index.html` 渲染）。

## 关键事件（转化）

GA4 后台 → 管理 → 数据展示 → 事件 → **Recent events**，点事件名左侧的星标即可标记为「关键事件」。
建议标记：`cta_click`、`case_view`、`outbound_click`。

- Recent events 只收录 GA4 已处理过的事件，新事件通常要等数小时至 24 小时才出现，出现后再点星标即可。
- 标记只对标记之后的流量生效，越早标记越好。
- 目前给看板用的服务账号是「查看者」权限（只读），无法通过 API 建关键事件；这一步需要在后台手动点星标，或把权限提到「编辑者」后改用 Admin API。

标记之后，GA4 自带报表（报告 → 互动 → 事件、实时报告）会直接给出关键事件数与转化率，后续接 Google Ads 做再营销也依赖它。
