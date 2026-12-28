# 社区项目投稿 API

默认构建为静态版，保留邮件提案和 GitHub Discussions。启用会员服务后显示 GitHub 登录。受邀用户首次授权后创建个人主页。站内图文项目由编辑审核，发布后展示在「社区作品」和作者主页。原有博客、场景和讨论继续使用 GitHub Discussions，两个渠道的发布权限和数据相互独立。

## 构建与内测开关

- 默认 `npm run build` 不启用会员服务，不请求社区 API。六个会员页提供邮件提案与 GitHub Discussions 链接。
- 手动构建时可设置 `PUBLIC_COMMUNITY_ORIGIN` 指向 API 来源，或在同源代理和本机联调时设置 `PUBLIC_COMMUNITY_ENABLED=true`。`PUBLIC_COMMUNITY_ENABLED=false` 可强制关闭。Pages 发布时必须同时配置地址和开关。修改后重新构建。不要把后端密钥放进前端变量。
- 用 `node tests/check-community-build.mjs static dist` 检查默认构建。会员版将 static 改成 members。子路径构建还需在 dist 后追加对应路径，例如 `/seeed-interspecies`。
- 正式环境和接入 GitHub 私有收稿的环境必须在服务端设置 `ODL_ALLOWED_GITHUB_LOGINS`，填入 1–20 个用英文逗号分隔的 GitHub 用户名，包括审核员。仅本机且未接私库时可以不设。邀请绑定首次验证的账号，登录名不区分大小写。移出名单后重启服务以撤销会话。改名时请先更新名单。移出名单仅收回访问权限，隐藏主页请用 `disable`。
- 升级前备份数据目录。首次启动自动迁移旧库至 SQLite v4。API 和管理命令应指向同一数据目录。

## 容量与频率

| 项目 | 默认值 |
| --- | --- |
| 每位作者的项目总数 | 50，含草稿、待审、待修改和已发布。可设 `ODL_PROJECTS_PER_USER` |
| 图片与 SQLite 存储 | 2048 MiB，`ODL_STORAGE_LIMIT_MIB` |
| 磁盘预留 | 512 MiB，`ODL_FREE_SPACE_MIB` |
| 下载图文包 | 每人并发 1，进程总并发 2，每分钟每人 10 次、总计 60 次 |
| 提交审核，含私库写入 | 每人并发 1，进程总并发 2，每分钟每人 6 次、总计 30 次 |
| 登录发起 | 同一 IP 每分钟最多 12 次、同时最多 8 个未完成请求，全局最多 500 个 |

三个配额变量均为正整数。空间不足返回 507，仍可清理草稿和未被引用的图片。限流返回 429，请稍后重试。内测按单进程运行，多进程需在网关统一限流。下载采用 ZIP 流，超时 120 秒，连接中断释放占用。

## 配置 GitHub 登录

1. 在 [GitHub 开发者设置](https://github.com/settings/applications/new) 注册专用于本地环境的 OAuth App。名称可填 Open Datalogger Local，Homepage URL 填 `http://127.0.0.1:4332/`，Authorization callback URL 填 `http://127.0.0.1:4333/api/auth/github/callback`。
2. 若本机没有 `server/.env`，复制 `server/.env.example` 到此路径。把 Client ID 和 Client Secret 分别填入 `ODL_GITHUB_CLIENT_ID` 和 `ODL_GITHUB_CLIENT_SECRET`。凭据仅供服务端使用。GitHub Desktop 登录、个人访问令牌和网站 OAuth App 是不同的凭据。
3. 启动或重启 API，访问 [服务状态](http://127.0.0.1:4333/api/health)。`github: true` 表示服务已读到配置，实际授权成功后才说明凭据有效。未配置时仍可浏览公开内容，正式环境缺失配置会拒绝启动。

### 登录失败时

如果页面提示「GitHub 未接受本站的应用凭据」，请在 [OAuth Apps](https://github.com/settings/developers) 打开对应应用，核对 Client ID。若没有完整的 Client Secret，点 **Generate a new client secret**，将新值复制到本机 `server/.env`，重启 API 并从投稿页重新登录。等新凭据通过真实授权，确认旧凭据没有被其他环境使用后再停用旧凭据。不要在工单或聊天中分享密钥、授权码或完整的回调链接。

若提示回调地址配置有误，核对上方的 Authorization callback URL。若提示请求过期，请保留 Cookie 并在同一浏览器重新发起登录。授权期间重启 API 会清空本次登录请求。

## 本机启动

在仓库根目录使用 Node 24 和现有的 npm 锁文件。首次检出时先执行 `npm ci`。项目使用 Node 内置 SQLite 和随 Astro 安装的 Sharp，请保留可选依赖。

```sh
npm run api:dev
```

另开终端运行 `PUBLIC_COMMUNITY_ENABLED=true npm run dev -- --host 127.0.0.1 --port 4332`。已在同一地址运行静态预览时，可执行 `PUBLIC_COMMUNITY_ENABLED=true npm run build` 更新预览。前端和服务应使用相同的主机名。

| 页面 | 主要操作 |
| --- | --- |
| [登录与注册](http://127.0.0.1:4332/network/login/?lang=zh) | 通过 GitHub 授权后进入「我的主页」 |
| [个人空间](http://127.0.0.1:4332/network/account/?lang=zh) | 编辑昵称、头像和公开资料，查看稿件及反馈，进入个人主页 |
| [提交项目](http://127.0.0.1:4332/network/submit/?lang=zh) | 上传横向封面，插入图片、图注、视频链接和段落，预览、保存草稿或提交审核 |
| [项目审核](http://127.0.0.1:4332/network/review/?lang=zh) | 管理员打开稿件，填写意见，退回、发布或下架 |
| [社区作品](http://127.0.0.1:4332/network/blog/?lang=zh) | 未登录访客也可以查看通过审核的项目和作者主页 |

GitHub 返回的数字 ID 是唯一登录标识。修改 GitHub 用户名后再次授权会同步绑定链接，保留个人资料和已有项目。编辑资料页只读展示绑定的 GitHub 身份。项目中的代码仓库链接仍可单独填写。旧版邮箱账号和稿件保留，旧登录会话失效，不按同名或邮箱自动合并。

访问 [服务状态](http://127.0.0.1:4333/api/health) 和 [公开项目列表](http://127.0.0.1:4333/api/projects)。服务只监听本机。用 Ctrl+C 停止，重启后稿件和图片仍在。测试可运行 `npm run test:api`，使用独立临时数据库和模拟的 GitHub 响应。

默认允许的前端来源为 `http://127.0.0.1:4332`。按需复制 `server/.env.example` 到 `server/.env`，更改端口或前端来源后重启。前端请求需带 `credentials: 'include'`，使用 API 的来源地址解析返回的相对图片路径。所有写请求都校验 Origin。

## 验证一次完整投稿

1. **作者登录**　在登录页点「使用 GitHub 登录」，首次授权自动创建会员。服务仅用访问令牌向 GitHub 确认账号身份，不保存令牌或申请仓库权限。Cookie 会话有效期为 7 天。登录后进入「我的主页」，再点「投稿」进入项目编辑器。
2. **完善主页**　用 `PATCH /api/me` 设置 `handle`、`name`、`bio`、`organization`、`website` 和 `avatarId`。公开地址用 handle 标识，修改 handle 会改变地址。绑定的 GitHub 链接只读，公开资料不包含角色。
3. **上传图片**　用 `POST /api/images?purpose=project` 发送原始图片字节，Content-Type 与实际图片格式一致。头像改用 `purpose=avatar`。保留返回的 `id`。只收 JPEG、PNG 和静态 WebP。每张原图最多 10 MiB，最多 3200 万像素。服务校验并转成 WebP，移除原图元数据。每个项目最多 12 张不同图片，处理后合计不超过 30 MiB。
4. **图文投稿**　用 `POST /api/projects` 保存下方草稿，替换图片 ID。也可以用 `{}` 开始。用 `PATCH /api/projects/{id}` 修改草稿，携带最新 `version`。向 `POST /api/projects/{id}/submit` 提交 `{"version":1}`，版本号以实际返回为准。送审需要投稿去向、标题、简介、封面和至少一段正文。位置只填写大致区域，避免泄露敏感物种栖息地。
5. **审核员登录**　用另一个浏览器会话和另一个 GitHub 账号授权登录。审核员在「我的主页 → 编辑资料」页面底部查看自己的用户 ID。团队确认审核员身份后，由服务维护者在对应环境执行下方授权命令。刷新页面后即可进入「项目审核」。首个用户不会自动成为管理员。
6. **处理稿件**　读取 `GET /api/admin/projects`，用 `GET /api/projects/{id}` 查看图文详情。将队列里的当前版本号和决定发至 `POST /api/admin/projects/{id}/review`，例如 `{"version":2,"action":"approve"}`。审核人不能审核自己提交的项目。退回使用 `return`，下架使用 `unpublish`，两者均须填写 `note`。审核意见仅作者和有权审核的管理员可见。
7. **公开展示**　用无登录会话读取 `GET /api/users/{handle}` 和 `GET /api/projects`。列表按最近发布优先，每项的 `coverUrl` 与 `title` 可直接供个人主页一行一张 Banner 使用。未发布项目不会出现。下架后撤销相应图片的公开访问，其他已发布项目共用的图片会继续可见。

```json
{
  "title": "湖畔鸟类观测",
  "theme": "wetlands",
  "scene": "",
  "summary": "用固定机位记录水鸟在清晨和傍晚的活动。",
  "coverId": "<封面图片 ID>",
  "blocks": [
    { "type": "text", "text": "在同一机位分别采集两个时段的影像。" },
    { "type": "image", "imageId": "<正文图片 ID>", "caption": "清晨的观测点" },
    { "type": "video", "url": "https://example.org/video", "caption": "观察视频" }
  ],
  "species": ["鸟类", "水鸟"],
  "location": "华南",
  "hardware": "Open Datalogger"
}
```

`theme` 使用 [社区主题](../src/data/themes.js) 的 ID，`scene` 可留空或填写该主题下的场景 ID。仅投社区作品时填 `"theme":"general","scene":""`。换主题时，请一并清空或更新原场景。草稿允许两项都为空，送审时缺少去向返回 422，主题与场景不匹配返回 400。旧的待审和已发布项目缺少这两个字段时归入社区作品。

正文按 blocks 顺序渲染，所有文字字段用纯文本展示。项目另可填写 GitHub 的 HTTPS 地址 `github`。服务端保留审核记录。状态依次为 `draft → pending → published`，退回或下架后变为 `returned`，作者保存修改后仍在「待修改」，重新送审后变为 `pending`。在审和已发布稿件锁定，避免审核通过后直接改写公开内容。版本不符返回 409，先重新读详情，再决定如何保留修改。

```sh
npm run api:admin -- grant <审核员的用户UUID>
npm run api:admin -- revoke <审核员的用户UUID>
npm run api:admin -- disable <用户UUID>
npm run api:admin -- enable <用户UUID>
```

使用时请将整个尖括号占位符替换成用户 ID。停用账号会清除会话，主页和头像直链返回 404。已发布项目保留，公开列表和详情的 `author` 为 `null`，按作者姓名或主页标识搜索也不会命中。审核员仍可查看作者身份和停用标记。正文及图片中的个人信息需要单独处理。重新启用后主页和署名恢复，旧会话仍失效。

## 其他接口

| 方法与路径 | 用途 |
| --- | --- |
| GET /api/auth/github | 浏览器跳转登录。配置缺失时返回 503 |
| GET /api/auth/github/callback | 核验 OAuth state 和浏览器 Cookie，使用 PKCE 换取身份，普通登录和旧版投稿登录链接均进入我的主页 |
| POST /api/auth/logout | 注销当前会话 |
| GET /api/me/projects | 我的项目，可加 status 筛选。退回意见见详情的 reviews |
| GET /api/me/images | 我的图片及尺寸、大小和用途 |
| GET /api/images/{id} | 读取图片。草稿仅作者可读，审核员可读待审图，账号启用时已绑定头像公开 |
| DELETE /api/projects/{id} | JSON 携带当前 version，仅可永久删除自己的未送审草稿。原图保留，可另行删除 |
| DELETE /api/images/{id} | 删除自己未被引用的图片 |
| GET /api/admin/users | 管理员查看会员列表 |
| GET /api/admin/projects?status=published | 管理已发布的项目。省略参数时只看待审队列 |

公开项目、个人稿件和审核队列均可按主题筛选，如 `?theme=wetlands`，或进一步指定场景，如 `?theme=wetlands&scene=tnc`。项目列表支持 `limit` 和 `offset`，默认 20 条，最多 50 条。下页位置见 `nextOffset`。JSON 请求用 `application/json`。未登录返回 401，权限不足返回 403，非公开稿件或图片对无查看权的用户返回 404。

## 上线与 GitHub 分工

- **PR 包含**　服务代码、建表脚本、测试、环境变量示例、npm 脚本和说明。后端入口独立于 Astro，合并代码不会启动服务。[GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) 继续托管静态页面。
- **本地保存**　默认目录为 `~/.local/share/open-datalogger/community-dev/`，内含 `community.sqlite` 和 `images/`。可设置仓库外的独立目录 `ODL_DATA_DIR`。停服后一起备份数据库文件、可能存在的 WAL 文件和图片目录。不要将数据、备份或 `server/.env` 纳入版本控制。
- **GitHub 登录**　为本地服务单独配置 [OAuth App](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps)，回调设为 `http://127.0.0.1:4333/api/auth/github/callback`，凭据放入 `server/.env`。开发和正式站使用各自的 OAuth App。

## 图文交接和可选的私有审核 PR

默认仅在站内审核。作者或审核员可在待审、已发布项目详情中点击「下载图文包」。`GET /api/projects/{id}/package` 直接流式返回 ZIP，无需外部命令或临时文件。文件清单和团队分工见[投稿交接说明](../docs/community-review.md)。

若需要同时在 GitHub 审稿，先创建一个带初始提交、仅供评审的独立私有仓库。通过服务端环境设置 `ODL_REVIEW_REPOSITORY`（格式为 `owner/repo`）和 `ODL_REVIEW_TOKEN`（只允许该仓库的内容和拉取请求读写，服务端负责轮换）。这两项都留空时只使用站内审批。只填一项会阻止服务启动。不要用登录应用的 Client Secret 或作者的登录令牌代替仓库凭据。

1. 重启 API。在编辑页核对私有仓库提示，用测试稿验收。后端通过 GitHub GraphQL 检查仓库身份、可见性和默认分支。公开仓库、分叉和已归档仓库均不接受投稿。
2. 提交审核时，服务先将本次图文包写入 `submissions/<项目 ID>/v<版本>/`，在该项目专用分支发起 PR。重新提交会继续使用该分支和仍然打开的 PR。PR 关闭后再次提交会创建新 PR。合并前应核对最新版本。历史文件会保留在 GitHub，站内下架不会清除远端历史。
3. GitHub 返回 PR 编号后，站内稿件进入「内容审批中」。授权管理员可从详情打开 PR。写入失败时保留本站编辑内容并提示重试。如果请求中途中断，远端可能已留下分支、提交或 PR，先核对再重试。
4. GitHub 评论和合并状态不会自动回写网站。审核员把修改意见填写到站内「审核意见」，最终在官网点击「确认发布」。本站的审核权限和私有仓库的协作者权限要分别分配。

## 自动测试与部署包

GitHub Actions 的 **Community and site checks** 在 PR、推送至 `feat/community-api`、手动运行和 Pages 发布前执行。使用 Node 24，依次运行 `npm test`、静态版与子路径会员版构建、入口检查、服务打包和本机健康检查。PR 测试只使用模拟身份和临时数据库，无需生产密钥。也可在源码仓库根目录运行以下命令。

```sh
npm ci --replace-registry-host=always
npm test
npm run build
node tests/check-community-build.mjs static dist
PUBLIC_COMMUNITY_ENABLED=true PUBLIC_COMMUNITY_ORIGIN=https://api.example.test npm run build -- --base /preview/
node tests/check-community-build.mjs members dist /preview
bash scripts/package-community-api.sh /tmp/community-api.tar.gz
```

通过检查的非 PR 运行提供 `community-api-<提交 SHA>` 制品，保留 7 天。下载并解压外层 ZIP 后得到 `community-api.tar.gz`。包内只含后端运行所需代码、锁文件、配置示例和说明。CI 不上传服务器密钥、数据库、用户图片或本机环境配置，也不直接登录服务器。Pages 单独构建并只上传网站的 `dist/`。

## 部署后台

1. 在服务器上将已审核版本的服务包解压到独立版本目录，使用 Node 24 执行 `npm ci --omit=dev --replace-registry-host=always`，保留可选依赖。将 `/opt/odl-community/current` 指向此版本。升级前先备份旧数据和图片，保留旧版本以便回退。
2. 以 [环境变量示例](.env.example) 为基础准备服务器私有配置。设置 `ODL_FRONTEND` 为网站 HTTPS 来源，`ODL_PUBLIC_ORIGIN` 为同主机或其 `community-api.`、`api.` 子域名的 HTTPS 来源。两者均不含路径和末尾斜杠。正式站使用自定义域名。用 `ODL_FRONTEND_BASE_PATH` 设置网站路径，默认为 `/`，子路径示例为 `/seeed-interspecies/`。为正式 GitHub OAuth App 配置回调地址，使用 API 来源加 `/api/auth/github/callback`。填好 OAuth 凭据、受邀名单和独立的 `ODL_DATA_DIR`。不要复制本地测试数据库。
3. 在 Linux 上可使用 [systemd 示例](deploy/odl-community.service)。创建专用系统用户和组 `odl-community`，核对 Node 路径，将私有配置放在仅管理员可读的 `/etc/odl-community.env`，数据目录设为 `/var/lib/odl-community`。安装服务单元后运行 `systemctl daemon-reload` 和 `systemctl enable --now odl-community`。使用其他进程管理器时，在配置好同一组环境变量后运行 `npm run api:start`。管理命令也应使用相同的数据目录和服务用户。
4. 在同机 HTTPS 反向代理上转发 `/api/`，参见 [Nginx 示例](deploy/nginx-api.conf)。服务仅监听 `127.0.0.1`。代理必须保留 API Host，使用连接的真实客户端地址**覆盖** `X-Real-IP`。若另有 CDN 或负载均衡器，请先在边缘代理配置可信来源，确认不同客户端不会共用代理地址。
5. 从外部网络经 HTTPS 访问 `/api/health`。正常应返回 `ok: true`、`github: true`、`proxy: "validated"` 及匹配的站点来源和登录路径。代理头缺失、包含多个地址或格式异常时，健康检查、会话、登录和写请求返回 `503 invalid-proxy`，服务日志每分钟最多提示一次。直接请求生产进程的回环端口不会通过此检查。该检查只能验证地址格式和配置一致性，仍需核对真实转发行为及 GitHub 授权。

## 开启或关闭 Pages 会员入口

**默认关闭。** 在部署网站的仓库中进入 Settings → Secrets and variables → Actions → Variables。只有正式后台和受邀账号验收完成后，才设置以下两个仓库变量。OAuth 密钥与收稿令牌始终只放在服务器上。

| 变量 | 设置 |
| --- | --- |
| `PUBLIC_COMMUNITY_ORIGIN` | 与 `ODL_PUBLIC_ORIGIN` 完全一致，例如 `https://community-api.opendatalogger.tech` |
| `PUBLIC_COMMUNITY_ENABLED` | 填 `true` 开启。留空或填 `false` 时发布静态版，忽略 API 地址 |

推送至 `main` 或手动运行 **Deploy to GitHub Pages** 后，工作流会读取 Pages 实际域名和路径。会员版会通过 HTTPS 检查服务状态、OAuth 配置、代理校验结果、跨域凭据和登录返回路径。健康检查请求会携带测试标记 `X-Real-IP: check-proxy-overwrite`，由代理覆盖为客户端地址。如果标记原样到达后台，检查会失败。任何检查失败都会阻止新版本发布。只更改变量不会更新已发布页面。

上线前使用两个独立账号复测登录、上传、退回、重提、审核发布、公开访问和下架，安排至少两名审核员以避免自审。定期备份数据库与图片并演练恢复。需要回退时把开关改为 `false`，重新运行发布工作流。此操作关闭网站入口，后台及已公开的 API 数据仍需在服务端单独管理。
