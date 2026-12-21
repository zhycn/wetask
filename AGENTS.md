<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## 项目是什么

WeTask：67 个 3–25 分钟微任务的打卡站，纯前端。Next.js 16（App Router）静态导出到 `out/`，由 GitHub Pages 托管在 `/wetask/` 子路径。没有后端、没有账号，打卡记录只写 `localStorage`。

## 分层规则

| 层             | 位置                                | 策略                                                                           |
| -------------- | ----------------------------------- | ------------------------------------------------------------------------------ |
| 微任务清单     | `src/data/*.ts`（一个领域一个文件） | 内容改动，直接改；`id` 用领域前缀且全局唯一                                    |
| 界面与交互     | `src/components/`、`src/hooks/`     | 谨慎改；`"use client"` 边界不要随意挪；`src/components/ui/` 是 shadcn 生成源码 |
| 站点地址与部署 | `next.config.ts`、`src/lib/site.ts` | 改动前先读完本节                                                               |
| 构建产物       | `out/`、`next-env.d.ts`             | 不提交，已在 `.gitignore`                                                      |

## 硬性规则

- **main 不允许直接 push。** 一律走分支 + PR，`check`、`check-min-node`、`dependency-review` 三个必需检查通过后 squash 合并（见下文「分支与发布」）。
- 提交前跑 `npm run check:all`（ESLint + markdownlint + Prettier + 类型检查 + 单元测试 + 生产构建），CI 跑的是同一条命令。
- 站点地址只能有一个来源：`NEXT_PUBLIC_SITE_URL`。不要在代码里散落硬编码域名，需要时从 `src/lib/site.ts` 取 `SITE_URL` / `BASE_PATH`。
- 部署在子路径下：`metadata.icons`、manifest 的 `start_url`/`icons`、Service Worker 注册都必须手拼 `BASE_PATH`，否则会去域名根目录找资源（`basePath` 只覆盖页面与静态资源）。
- 元数据路由（`manifest` / `robots` / `sitemap` / 图标 / 分享图）必须带 `export const dynamic = "force-static"`，否则 `output: "export"` 构建直接失败。
- 不要重新引入 `cacheComponents`：它与 `output: "export"` 不兼容（构建报 `PPR cannot be enabled in export mode`）。
- 打卡数据结构只保留一份真相（`days: { "YYYY-MM-DD": taskId[] }`），统计一律由 `src/lib/progress.ts` 推导，不新增冗余状态。
- 新增第三方依赖前先说明理由，运行时依赖保持最小。阶段 0 已引入 shadcn/ui 所需的
  `@base-ui/react`、`class-variance-authority`、`cn`（见 `docs/shadcn-phase-0.md`）；
  不要用 `shadcn add --all`，新组件按实际场景逐个引入并记录构建体积变化。

## 常用命令

```bash
npm run dev          # 本地开发（http://localhost:3000）
npm run check:all    # 提交前全量校验：eslint + markdownlint + prettier + tsc + test + build
npm run build        # 静态导出到 out/ 并生成 SW 预缓存
npm run start        # 用 scripts/serve.mjs 预览 out/
npm run lint         # ESLint（--max-warnings=0）
npm run lint:md      # Markdown lint
npm run format       # Prettier 格式化并写入
npm run typecheck    # TypeScript 类型检查
npm run test         # node:test + tsx 单元测试（tests/）
```

格式化与样式分别由 Prettier、markdownlint-cli2 负责，不要手工对齐或为了绕开检查改配置。
新增或调整任务 / 领域时，同步更新 `tests/data.test.ts` 里的 `ID_PREFIXES`、6 / 67 断言与连续 id 约定，以及 README 里的数量；页面与元数据文案中的数量由 `totalTaskCount` / `taskLists.length` 自动生成。单元测试覆盖 `src/lib/` 的纯函数与 `src/data/` 的数据约束。

## 分支与发布

- `main` 受 ruleset `main-protection` 保护：禁止删除、禁止 force push、必须通过 PR 合并，`check`、`check-min-node`、`dependency-review` 三个必需检查必须通过；管理员同样不能绕过。
- 合并方式只允许 squash，合并后自动删除分支。
- 推送到 `main` 触发 `pages` 工作流：先跑 `ci` 的门禁检查，再构建并发布 GitHub Pages。

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
