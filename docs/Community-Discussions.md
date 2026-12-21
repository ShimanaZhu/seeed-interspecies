# 社区维护

社区按主题、场景、帖子与作品组织。模板中的场景任务由编辑整理。社区投稿只收录作者在 GitHub Discussions 公开确认、保留站点标记的内容。稿件编辑、预览和 Markdown 下载在浏览器本机完成，未接入官方博客的审核系统。关注、收藏、草稿与自查清单不跟随 GitHub 账号跨设备同步。

## 讨论来源

当前使用 [rebeccah321/seeed-interspecies Discussions](https://github.com/rebeccah321/seeed-interspecies/discussions)，需由仓库管理员在 Settings → General → Features 勾选 Discussions。未开启时站点仍可构建，社区页显示空快照，发帖入口跳转到 GitHub 会得到 404。站点由 GitHub Pages 静态托管，浏览器无需 GitHub 令牌。站内展示的是快照。完整历史和最新回复以 GitHub 为准。

- 普通帖子按分区打开 General、Q&A 或 Show and tell。新场景使用 Ideas，试用作品使用 Show and tell。
- 编辑器在开头放入 `<!-- odl:v2:类型:主题:场景 -->`，长文另含按字段排列的 Markdown 小标题。粘贴内容时请保留标记。未关联具体场景时，最后一段留空。
- 新场景的 ID 采用 `scene-讨论编号`，作品采用 `blog-讨论编号`。场景 ID 仅在同一仓库内稳定。
- 站内展示最近更新的至多 100 条公开讨论中符合模板的内容，每条截取前 10 条一级评论和每条下的前 5 条回复。隐藏的评论会被过滤。社区作者榜按这批匹配帖计算，不代表全部历史。用户正文按纯文本展示。
- 只分享获准公开的记录。去掉精确地点、动物轨迹、联系方式及密钥。快照可能包含公开账号与公开评论，公开 Git 历史中仍可能留有旧版本。若需移除内容，除在 GitHub 处理原文外，还需刷新快照并检查历史副本。

## 手动更新

需要已登录的 GitHub CLI 和具有该公开仓库读取权限的账号。使用 [GitHub Discussions GraphQL API](https://docs.github.com/en/graphql/guides/using-the-graphql-api-for-discussions)，请勿将访问令牌写进源码、PUBLIC 环境变量或编译产物。

```sh
node scripts/sync-discussions.mjs \
  && git diff -- public/community/discussions.json \
  && node --test tests/*.test.js \
  && npm run build
```

同步命令只读 GitHub，使用 `&&` 串联确保任一步失败即停止。同步脚本遵循 fail-closed 与原子写入契约：

- 当 `gh` 执行失败、返回非法 JSON、仓库非公开或未开启 Discussions、存在重复讨论编号、或 GraphQL 响应结构缺失/畸形时，脚本向 `stderr` 输出诊断并以非零状态码退出，不会修改或清空已有的 `public/community/discussions.json`。
- 有效空仓或当前无匹配站点标记的讨论属于正常同步结果，脚本写出 `{ "repo": "...", "nodes": [] }` 并以 0 退出。
- 通过结构校验后，脚本逐条按公开白名单字段投影合规讨论与 `isMinimized === false` 的评论和回复，先序列化并自检，再写入同目录临时文件并原子替换目标文件；异常路径会清理临时文件。

可用环境变量 `GH_BIN` 指向本机 `gh` 可执行文件。核对变更后随网站一起提交、构建及发布。在已有网站上点击刷新只能重读已发布的快照。

## 切换至上游仓库

`FORUM_REPO` 已从 `ShimanaZhu/seeed-interspecies` 切换为上游 `rebeccah321/seeed-interspecies`。切换时原仓库没有讨论，快照为空，无帖子需要迁移。开启 Discussions 时 GitHub 默认创建的 General、Q&A、Ideas、Show and tell 分类即可使用，无需新建。开启后验证发帖入口、原帖链接、主题页、关注列表和创作者榜。今后再改仓库地址时需同步重新生成快照，改仓库地址不会自动移动已发布的帖子。
