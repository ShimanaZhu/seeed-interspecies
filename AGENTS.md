# AGENTS.md — Seeed × Interspecies Landing Page

Astro 7 + Tailwind CSS 4 (Vite plugin) 静态落地页，部署到 GitHub Pages。
Node ≥ 22.12.0（偶数版本）。

## 命令

```bash
npm install        # 安装依赖
npm run dev        # 本地开发 http://localhost:4321/seeed-interspecies/
npm run build      # 构建到 dist/（提交前必跑）
npm run preview    # 预览构建产物
```

## 结构导航

导航 4 个 tab：首页 / 01 硬件 / 02 项目 / 03 动态，右侧「参与」按钮跳当前页底部 `#join`。文档不是 tab，从硬件页和页脚进入（`/docs/` 高亮在「硬件」下）。

首页是全站主线：首屏 → 为何此刻（Why Now）→ 01 硬件 → 02 项目（部署地图）→ 03 动态 → 参与区。每一步只给一个主内容和一个「前往「某页」→」按钮；首屏数字也各自链到对应页面。硬件 / 项目 / 动态页头的 eyebrow 用同样的 01–03 编号，页尾「下一步」链接按 硬件 → 项目 → 动态 → 参与 串起来（`BaseLayout` 的 `next` prop）。

每页骨架：`PageHeader`（一句标题 + 一句说明主要事实 + 最多一个按钮；数字已写在说明里就不再单列数字行）→ 正文分区 → 「下一步」链接 → `JoinBand` → Footer。正文每个分区都配真实图片（`src/assets/images/` 里已有的照片或拆解图），不放纯装饰图；同一张照片不放在相邻两个条目里。`JoinBand` 完整版只在首页（`joinBand="full"`），其余页面是单行版（三个链接 + 邮箱，默认 `compact`），两者都带 `id="join"`。

- `src/pages/` — 路由
  - `index.astro` 首页（主线，见上）；02 步是部署地图（`ProjectMap`，带动画连线）+ 运行中项目列表 + 六个领域小图（`DomainTiles`，链到 `/projects/?domain=<slug>`）
  - `hardware/` 硬件：拆解图页头（`PageHeader variant="split"`，`markers` 在图上标 1–3，对应的三点设计放在 `notes` 槽）/ 现在在做的（每项配一张该硬件在项目里的照片）与接下来（四步路线图，内联 SVG 图标）/ 快速上手配图 + 三个链接
  - `projects/`：`index` 领域 × 地图（`DomainTiles mode="filter"` 是主筛选：选中领域后 `setHighlight(ids)` 让其他标记变暗、列表只留该领域、右侧显示该领域的「以前 / 现在」和照片；技术、状态、机构是次级筛选，调用 `setVisible(ids)`；`?domain=` `?tech=` `?status=` `?org=` 可直接链接）/ 运行中项目整行（Dina Lab 在第一行）/ 进行中与开放合作的紧凑行 / 机构一行；`[id]` 项目详情（问题 → 硬件 → 结果 → 相关访谈与回顾）；`orgs/` 机构列表与详情（他们是谁 → 他们的项目）
  - `news/`：`index` 页头右侧是 MakerFaire 演讲（`id="keynote"`，无视频时封面上标「视频即将上线」）/ 最新访谈（大图 + 引语）/ 图文动态流（即将举行置顶；每条配图，回顾显示照片组，访谈带引语；相邻两条不重复同一张图，冲突时访谈用引语代替图片；`?type=` 筛选）；`interviews/[slug]`（引语与正文在前，正文中插一张活动照片，章节为纯文本）、`recaps/[id]`（页头用 `photos[0]`，下方照片组从 `photos[1]` 起）
  - `docs/` 使用文档；`domains/[slug]` 研究领域详情（面包屑归在「项目」下）
  - `join/index.astro` 旧链接跳转到 `/#join`
- `src/layouts/BaseLayout.astro` — head、SiteNav、「下一步」链接、JoinBand、Footer；props `activeNav`、`contentGroup`、`next`、`navOverHero`（默认 true，导航浮在页头照片上）、`joinBand`（`'compact'` 默认 / `'full'`）
- `src/components/` — `PageHeader`（`variant="hero"` 首页 / `"tab"` 一级页 / `"detail"` 详情页 / `"split"` 浅色左右分栏、整图显示，用于硬件页拆解图）、`ProjectMap`（首页与项目页共用的 Leaflet 地图，行为在 `src/scripts/project-map.js`）、`DomainTiles`（六个研究领域的照片小图，`mode="filter"` 按钮 / `"link"` 链接，窄屏横向滑动）、`LeadStory`（大照片 + 标题的主条目）、`ListRow`（文字条目，缩略图可选）、`VideoPlayer`（只在有视频地址时输出播放器）、`JoinBand`、`SiteNav`、`Footer`、`DocsLayout` / `DocChapterView`、`PartnerLogo`
- `src/scripts/project-map.js` — 地图（`window.__projectMaps[id]` 提供 `setVisible(ids)` 移除标记、`setHighlight(ids)` 让其余标记变暗）：懒加载 Leaflet（进入视口前 600px 才加载），海洋底图，标记按 `status` 着色并带波纹，悬停/轻触显示玻璃浮卡（点卡片进项目页），`connections` 开启时画虚线连线（CSS 动画，`prefers-reduced-motion` 下静止），滚轮缩放关闭
- `src/lib/media.js` — `videoSource(item)`：视频开关。条目填了 `embedUrl`（iframe）或 `videoUrl`（MP4）才显示播放器，否则显示「视频即将上线」。各类视频要填的字段写在该文件顶部注释里
- `src/data/` — 内容数据（改内容改这里，页面不硬编码数据）
  - `projects.js` 项目；`organizations.js` 机构；`content.js` 演讲 / 活动 / 访谈 / 视频 / 回顾；`docs.js` 文档章节；`domains.js` 研究领域
  - `hardware.js` 硬件设计要点与进度，`HARDWARE_PHOTOS` / `hardwarePhoto()`：设备名 → 该设备在项目中的照片（项目详情页设备列表用）；`story.js` Why Now（首页在用）与使命文字 `MISSION` / `MISSION_PILLARS`（目前没有页面渲染）；`images.js` 图片 key → 资源
  - `derived.js` 由以上数据算出的计数（`COUNTS`）、运行中项目、合并后的动态流（`NEWS_FEED`），以及 `statusTone` / `statusBadge`：状态徽章颜色、地图标记、状态筛选都按 `status` 判定，和「运行中」计数一致
- `src/styles/global.css` — Tailwind `@theme` 设计令牌 + 自定义 CSS（照片页头、首页步骤线、band 背景、卡片、地图标记等）
  - 交互系统在文件开头统一定义，新页面只用这些类，不另写按钮/链接/筛选样式：令牌 `--r-sm/md/lg/pill`、`--sh-1/2/3`、`--dur-1/2/3` + `--ease`、`--tap`（44px）、`--ctl`、选中色 `--sel-*`；状态色 `.tone-active/open/planned`
  - 按钮 `.btn` + `--primary` / `--secondary` / `--light`（照片上），导航用 `--sm`；箭头由 `.go` 生成（外链自动 ↗，`.go--down` ↓），文案里不写箭头
  - 链接：句中 `.link`，独立动作 `.link-go`；照片区块加 `.on-photo`；页脚/面包屑等导航列表 `.nav-list`
  - 筛选：`.chip[aria-pressed]`、`.select`（JS 设 `.is-set`）、`.field`；领域卡片用 `aria-pressed` 表示选中
  - 可点卡片：`.hover-card` + `.media-zoom`（图片放大）+ `.hover-title`（标题变绿）；多链接卡片用 `.card-link` + `.stretch`
  - 状态标签 `.badge.tone-*`（`statusBadge()` / `ORG_STATUS_BADGES` 返回 `tone`），“即将举行 / 视频即将上线”用 `.label-soon` 或 `.badge--soon`
- `src/i18n/i18n.js` — `data-en` / `data-zh` 双语切换
- `src/scripts/analytics.js` — 埋点；`cta_id` 与分区 id 清单见 `DIMENSIONS.md`
- `docs/` — 内容规划文档（blueprint、案例库、playbook 等）
- `src/assets/images/` — 原始照片，构建时由 Astro 生成响应式 WebP
- `src/assets/logos/`、`src/assets/fonts/` — 位图 logo 与自托管字体
- `public/` — SVG（`partner-logos/*.svg`、`sdg-icons/`）；`videos/` 放演讲 MP4（`public/videos/techsmith-makerfaire.mp4` 存在时演讲条目才输出播放器）

## 边界

**Always**
- 改文案/案例：先改 `src/data/projects.js` 或对应 section 组件。
- 加照片：放进 `src/assets/images/`，用 `import` + `astro:assets` 的 `Image`/`Picture` 输出；不要放回 `public/`。
- 提交前跑 `npm run build` 确认零错误。

**Ask First**
- 新增 npm 依赖（当前仅 4 个：astro、tailwindcss、@tailwindcss/vite、leaflet）。
- 修改 `astro.config.mjs` 的 `site`/`base` 或 `.github/workflows/`。

**Never**
- 引入运行时 CDN 脚本（Tailwind Play CDN、unpkg 等）——全部走 npm + Vite 构建。
- 把大图放进 `public/` 或用 CSS `background-image` 引用原图——会绕过构建期压缩与响应式 `srcset`。
- 直接编辑 `dist/`（构建产物）。
- 硬编码 base 路径：

```astro
❌ <img src="/seeed-interspecies/sdg-icons/sdg-13.svg">
✅ <img src={`${import.meta.env.BASE_URL}sdg-icons/sdg-13.svg`}>
```
