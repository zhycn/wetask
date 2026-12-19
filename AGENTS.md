<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## 项目是什么

WeTask：67 个 5–25 分钟微任务的打卡站，纯前端。Next.js 16（App Router）静态导出到 `out/`，由 GitHub Pages 托管在 `/wetask/` 子路径。没有后端、没有账号，打卡记录只写 `localStorage`。

## 分层规则

| 层 | 位置 | 策略 |
| --- | --- | --- |
| 微任务清单 | `src/data/*.ts`（一个领域一个文件） | 内容改动，直接改；`id` 用领域前缀且全局唯一 |
| 界面与交互 | `src/components/`、`src/hooks/` | 谨慎改；`"use client"` 边界不要随意挪 |
| 站点地址与部署 | `next.config.ts`、`src/lib/site.ts` | 改动前先读完本节 |
| 构建产物 | `out/`、`next-env.d.ts` | 不提交，已在 `.gitignore` |

## 硬性规则

- **main 不允许直接 push。** 一律走分支 + PR，CI 的 `check` 通过后 squash 合并（见下文「分支与发布」）。
- 提交前跑 `npm run check:all`（lint + 类型检查 + 生产构建），CI 跑的是同一条命令。
- 站点地址只能有一个来源：`NEXT_PUBLIC_SITE_URL`。不要在代码里散落硬编码域名，需要时从 `src/lib/site.ts` 取 `SITE_URL` / `BASE_PATH`。
- 部署在子路径下：`metadata.icons`、manifest 的 `start_url`/`icons`、Service Worker 注册都必须手拼 `BASE_PATH`，否则会去域名根目录找资源（`basePath` 只覆盖页面与静态资源）。
- 元数据路由（`manifest` / `robots` / `sitemap` / 图标 / 分享图）必须带 `export const dynamic = "force-static"`，否则 `output: "export"` 构建直接失败。
- 不要重新引入 `cacheComponents`：它与 `output: "export"` 不兼容（构建报 `PPR cannot be enabled in export mode`）。
- 打卡数据结构只保留一份真相（`days: { "YYYY-MM-DD": taskId[] }`），统计一律由 `src/lib/progress.ts` 推导，不新增冗余状态。
- 新增第三方依赖前先说明理由：本站刻意保持零运行时依赖，多一个包就多一条供应链风险。

## 常用命令

```bash
npm run dev          # 本地开发（http://localhost:3000）
npm run check:all    # 提交前全量校验：lint + tsc + build
npm run build        # 静态导出到 out/
npm run start        # 用 scripts/serve.mjs 预览 out/
npm run lint         # ESLint
```

## 分支与发布

- `main` 受 ruleset `main-protection` 保护：禁止删除、禁止 force push、必须通过 PR 合并、必须 `check` 检查通过；管理员同样不能绕过。
- 合并方式只允许 squash，合并后自动删除分支。
- 推送到 `main` 触发 `pages` 工作流：先跑 `ci` 的门禁检查，再构建并发布 GitHub Pages。
