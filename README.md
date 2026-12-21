# WeTask · 不知道做什么时，上 WeTask

一个开箱即用的微任务打卡站：**67 个 3–25 分钟就能做完的小事，已经按领域替你挑好。抽一个、做完、勾一下。**

没有「新建任务」，没有复杂的项目管理。你只需要选择和执行两件事，剩下的交给任务池。

![WeTask 首页](docs/desktop.png)

- 站点：<https://zhycn.github.io/wetask/>（自定义域名 wetask.cc 尚未接入）
- 定位：微任务打卡与激励
- 数据：保存在浏览器本地（打卡记录在 `localStorage`，当前空间选择在 `sessionStorage`），无后端、无数据库、无账号、无追踪

## 界面

| 首页                      | 成就面板                       |
| ------------------------- | ------------------------------ |
| ![首页](docs/desktop.png) | ![成就](docs/achievements.png) |

| 移动端                     | 分享图                         |
| -------------------------- | ------------------------------ |
| ![移动端](docs/mobile.png) | ![分享图](docs/share-card.png) |

## 功能

| 模块       | 说明                                                                                                        |
| ---------- | ----------------------------------------------------------------------------------------------------------- |
| 任务池     | 6 个内置领域（学习 / 运动 / 生活 / 专注 / 创作 / 陪伴）共 67 个微任务，每个都标注预计耗时                   |
| 自定义任务 | 每个空间固定一张「自定义」卡片，可添加标题 1–120 分钟的本地任务与可选提示；有打卡后锁定耗时，删除仍保留历史 |
| 临时任务   | 固定「临时」卡片只展示当天任务；当天可自由增删改，跨天后已完成记录自动归档并继续参与统计，未完成直接清空    |
| 随机抽取   | 「随机来一个」从当前领域和可用时长范围抽一条，自动排除已屏蔽和今天已完成的任务；抽到不想做的可以换          |
| 打卡       | 点一下即打卡，再点一次撤销；每天零点重置今日状态，历史记录持续累计                                          |
| 每日段位   | 1 项 = 1 星，每 5 项升一段；5 项达成今日保底，30 项登顶大师，随今日完成实时点亮与晋升                       |
| 今日回顾   | 顶部条展示今天完成的所有微任务，可点击撤销                                                                  |
| 成就面板   | 连续打卡、累计完成、累计投入、打卡天数、解锁任务、最近 7 天 / 近 30 天热力图、领域分布、已完成任务与徽章    |
| 本地空间   | 同一个浏览器可建多个「打卡空间」，每个人的记录彼此独立；每个标签页可停在不同空间                            |
| 不感兴趣   | 抽到不想做的任务可以屏蔽，不再出现在随机和清单里；随时恢复，按空间隔离                                      |
| 每周休息日 | 每周允许 1 天「休息日」不中断连续记录，只补前后都打过卡的单个空缺                                           |
| 离线可用   | 注册 Service Worker，断网也能打开并打卡（数据本来就在本地）；支持安装到桌面                                 |
| 分享       | 一键生成 1080×1440 分享图（Canvas 绘制），支持保存、复制图片与复制文案                                      |
| 备份       | 导出 / 导入 JSON，换设备或换浏览器时手动迁移；空记录时也可直接导入恢复                                      |
| 学习资源   | 底栏收录 5 类共 20 个学习站点，涵盖编程、数学科学、语言阅读、公开课程与练习参考                             |
| 其他       | 深色模式、键盘快捷键（`R` 随机、`/` 搜索、`Esc` 关闭）、筛选条件记忆、移动端适配                            |

## 多用户：本地空间

家里的平板、共用的电脑上，往往不止一个人想打卡。WeTask 用「空间」解决这件事，不引入账号体系：

- **入口**：页头左上角的空间按钮，显示当前空间的头像与名字，点击打开空间管理
- **隔离**：打卡记录按空间分 key 存储（`wetask.progress.v1:<空间ID>`），自定义任务与临时任务同样按空间隔离（`wetask.local-tasks.v1:<空间ID>`）；成就、分享图、备份都只作用于当前空间
- **并行**：当前空间记在 `sessionStorage`，所以**两个标签页可以各用各的空间**，互不干扰
- **管理**：新建、改名、换头像、删除；最多 8 个空间，删除需二次确认
- **迁移**：旧版单人数据会在首次打开时自动复制进「我的打卡」，旧 key 保留不删

主题和筛选条件是浏览器级偏好，保存在 `localStorage`，不随空间切换——它们是「这个浏览器怎么显示」，而不是「谁的记录」。

## 设计依据：和竞品比，我们刻意不做什么

| 竞品      | 它的机制            | 我们的取舍                                          |
| --------- | ------------------- | --------------------------------------------------- |
| Streaks   | 错过一天，连续归零  | 太硬。我们允许每周 1 天休息日，但绝不掩盖真正的放弃 |
| Habitica  | 漏打卡扣 HP、掉等级 | 惩罚会让人卸载。我们只给正反馈                      |
| Loop      | 用分数代替链式连续  | 分数不直观。我们用天数 + 休息日，规则一句话说清     |
| Routinery | Rest Mode + 补卡券  | 思路一致，但我们不引入额外状态，休息日由记录推导    |
| Fabulous  | 付费教练、课程体系  | 太重。我们的第一原则仍是「打开就能做」              |

依据：2026 年 Scientific Reports 的一项 RCT（N=497）发现，提前规划时间地点、并允许每周 1–2 天跳过日的一组，3 个月和 6 个月后的习惯自动化程度显著更高。这是我们做「每周休息日」的直接原因。

反过来，Routinery 统计的 642 条「太复杂 / 太满」类差评平均只有 2.96 星（整体 3.96 星），说明**加功能是习惯类产品最常见的死法**。所以这一版只补了休息日、离线能力和回来的提示，没有加自定义任务、提醒、社交。

## 技术栈

- **Next.js 16.5**（App Router + Turbopack，静态导出到 `out/`）
- **React 19.3** + **TypeScript 6**（7.x 暂不可用，见下）
- **Tailwind CSS v4.3**（`@theme` 设计令牌）
- **shadcn/ui（Base UI）**：已接入 `Button`、`InputGroup` 并迁移按钮与搜索框，样式沿用
  本站设计令牌；接入记录见 [docs/shadcn-phase-1.md](docs/shadcn-phase-1.md)
- 纯前端：任务数据随站点发布，打卡记录存在 `localStorage`
- 分享图：原生 Canvas 手绘，不依赖 html2canvas 等第三方库

> TypeScript 停在 6.0.x：随 `eslint-config-next` 分发的 typescript-eslint 明确拒绝 TS 7
> （`typescript-eslint does not support TS 7.0`），且其 peer 声明是 `>=4.8.4 <6.1.0`。
> 等 upstream 放开后再升，`dependabot.yml` 已把这段区间忽略掉。

## 本地运行

Node 要求 `>=22.13`（`.nvmrc` 固定 `26.13.1`；PR 上的 `check-min-node` 会额外验证 22.13 下限）。

```bash
npm install
npm run dev           # http://localhost:3000
npm run build         # 产出静态站点到 out/
npm run start         # 本地预览 out/（scripts/serve.mjs，不是 next start）
npm run check:all     # 提交前全量门禁
```

`check:all` 依次跑 ESLint（warning 也视为失败）、markdownlint-cli2、Prettier 格式检查、
`next typegen` + TypeScript 类型检查、`node:test` 单元测试和生产构建；CI 与 Pages 门禁跑的是同一条命令。
需要单独运行某一项时：

```bash
npm run lint        # ESLint（--max-warnings=0）
npm run lint:md     # Markdown lint
npm run format      # Prettier 格式化并写入
npm run format:check
npm run typecheck
npm run test        # node:test + tsx，测试在 tests/
```

## 数据结构：一个领域一个文件

微任务清单是**项目的源码**，不经过任何数据库。每个领域一个文件，集中在 `src/data/`：

```text
src/data/
├── types.ts      # MicroTask / TaskList 类型
├── index.ts      # 汇总任务池
├── study.ts      # 学习
├── fitness.ts    # 运动
├── life.ts       # 生活
├── focus.ts      # 专注
├── create.ts     # 创作
└── family.ts     # 陪伴
```

单个清单文件的结构：

```ts
export const study: TaskList = {
  id: "study",
  name: "学习",
  short: "学",
  icon: "📚",
  color: "#3B82F6",
  blurb: "把「学一会儿」变成一个能立刻做完的小动作",
  tasks: [
    { id: "study-01", title: "背 10 个英语单词", estMin: 8, hint: "先读三遍，再遮住中文自测" },
    // ...
  ],
};
```

### 新增一个领域

1. 在 `src/data/` 下新建 `reading.ts`，导出一个 `TaskList`；
2. 在 `src/data/index.ts` 里 import 并加入 `taskLists` 数组；
3. 新任务的 `id` 用领域前缀并从 `01` 起连续编号（如 `read-01`、`read-02`），保证全局唯一；
4. 在 `tests/data.test.ts` 的 `ID_PREFIXES` 里补上前缀映射，并更新领域数、任务数断言；
5. 同步更新 README 里的领域数、任务数；页面与元数据文案中的数量由数据自动生成；
6. `color` 决定该清单的主题色，`blurb` 是卡片副标题。

### 新增一个微任务

在对应文件的 `tasks` 数组末尾追加一条，`id` 用该清单的下一个连续编号：

```ts
{ id: "study-13", title: "读完一篇短文并写 3 句摘要", estMin: 15 }
```

追加后要同步更新 README 和 `tests/data.test.ts` 里的任务总数；`npm test` 会校验数量、id 前缀和连续编号。

> 建议：动词开头、一次能做完、预计耗时控制在 3–25 分钟。任务是产品的核心资产，宁可少而准。

### 打卡记录

只存一份真相：**每一天完成了哪些任务**。

```json
{
  "version": 1,
  "days": {
    "2026-11-20": ["study-01", "fit-02"]
  }
}
```

累计数、连续天数、每个任务完成过几次、领域分布等，全部由这份数据推导（`src/lib/progress.ts`），避免多份数据不一致。

## 部署

全站是静态产物（`output: "export"`），构建输出在 `out/`，任何静态托管都能跑。

### GitHub Pages（当前线上）

线上地址：<https://zhycn.github.io/wetask/>

推送到 `main` 即自动部署，见 [`.github/workflows/pages.yml`](.github/workflows/pages.yml)：先调用 `ci.yml` 跑全量门禁，通过后构建并上传 `out/`，再发布 Pages。

站点地址只有一个来源：构建期的 `NEXT_PUBLIC_SITE_URL`。Actions 用 `configure-pages` 算出的 Pages 地址注入它，`next.config.ts` 再从中推导子路径（`/wetask`），所以 canonical、`sitemap.xml`、`robots.txt`、`manifest.webmanifest`、图标、分享图都不会指向 404。

因为部署在子路径下，有几处必须跟着走，改代码时别漏：

| 位置                              | 处理方式                                    |
| --------------------------------- | ------------------------------------------- |
| 页面与静态资源                    | `basePath` 自动加前缀，`next/link` 无需改动 |
| manifest 的 `start_url` / `icons` | 手拼 `BASE_PATH`（`src/lib/site.ts`）       |
| `metadata.icons`、`sw.js` 注册    | 手拼 `BASE_PATH`，否则会去域名根目录找      |
| `public/.nojekyll`                | 让 Pages 保留 `_next/` 目录，缺了整站白屏   |

把站点换到自有域名（如 `wetask.cc`）时，只要在构建环境把 `NEXT_PUBLIC_SITE_URL` 设成 `https://wetask.cc`，子路径会自动变成空，代码不用改。

### 其它平台

同一份 `out/` 也能直接丢到 Vercel / Cloudflare Pages / 任意静态服务器；不设 `NEXT_PUBLIC_SITE_URL` 时默认按 `https://wetask.cc` 生成元数据。

`npm run build` 会通过 `scripts/build-sw.mjs` 把 `out/` 的资源清单和构建 hash 注入 `out/sw.js`：页面外壳、`_next/static` 的 JS/CSS/字体和图标都会预缓存，Service Worker 安装完成后，断网刷新也能打开并继续打卡（数据在 localStorage）。Service Worker 只在生产环境注册，不影响本地开发；新版本会在旧标签页关闭后接管。

## 目录结构

```text
src/
├── app/                     # 路由、元数据、OG 图、图标、sitemap/robots
├── components/              # 页面组件（首页、清单卡、抽任务、成就、分享）
│   └── ui/                  # shadcn/ui 源码组件（阶段 0：Button、InputGroup）
├── data/                    # 微任务清单（一个领域一个文件）与学习资源数据
├── hooks/                   # 打卡状态、主题、持久化
└── lib/                     # 日期、统计、分享图、工具函数
```

## 隐私

- 不注册、不登录、不上传任何内容；
- 打卡数据只写入当前浏览器的 `localStorage`；
- 无广告、无第三方统计脚本；
- 换设备或清缓存前，可在「我的成就 → 数据备份」导出 JSON。

## License

MIT
