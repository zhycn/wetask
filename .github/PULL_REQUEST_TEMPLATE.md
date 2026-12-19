## 这个 PR 做了什么

<!-- 一句话说明变更；对应 issue 的话在下面关联。 -->

## 检查清单

- [ ] 本地 `npm run check:all` 通过（CI 跑的是同一条命令）
- [ ] 改动 `src/data/` 时，新任务 `id` 用了领域前缀且全局唯一
- [ ] 没有硬编码站点域名，需要时从 `src/lib/site.ts` 取 `SITE_URL` / `BASE_PATH`
- [ ] 新增元数据路由带了 `export const dynamic = "force-static"`
- [ ] 新增依赖有充分理由（本站刻意保持零运行时依赖）

## 关联

<!-- Closes #123 -->
