# shadcn/ui 阶段 0：基础接入记录

分支：`chore/shadcn-phase0` · 日期：2026-12-21

> 阶段 1 已把 Button 与 InputGroup 迁入业务组件，见
> [shadcn-phase-1.md](shadcn-phase-1.md)。

## 范围

阶段 0 只建立 shadcn/ui 接入所需的基础，**不改现有页面组件和交互**。

已完成：

- 用 shadcn CLI 4.24.1 初始化 `components.json`，组件基座选择 Base UI，预设 Nova。
- 只加入 `Button` 与 `InputGroup`。`InputGroup` 依赖的 `Input`、`Textarea` 也一并生成，共 4 个源码文件，位于 `src/components/ui/`。
- 把 shadcn 的语义 token 映射到现有 `paper / ink / brand / line` 主题，保持深浅色模式共用一套色值。
- 将 `src/lib/utils.ts` 的 `cn` 换成 `cn` 包提供的 Tailwind 冲突消解实现，保留 `withAlpha`、`formatMinutes` 等现有工具。
- 完成静态构建、临时预览页的明暗主题与移动端检查、键盘焦点检查与 axe 扫描。

未做（留给后续阶段）：

- 没有把现有 CTA、筛选栏或任何业务组件换成新组件，页面行为不变。
- 没有引入 `Dialog`、`Select`、`Sonner`、`Command`、`DropdownMenu` 等组件。
- 没有用 shadcn 的默认配色、字体或圆角替换 WeTask 视觉。

## 依赖与取舍

本次新增的运行时依赖只有 3 个，均为精确版本：

| 依赖                       | 版本   | 用途                                  |
| -------------------------- | ------ | ------------------------------------- |
| `@base-ui/react`           | 1.10.0 | Button、Input 的无样式可访问原语      |
| `class-variance-authority` | 0.7.1  | 组件变体与尺寸定义                    |
| `cn`                       | 0.5.2  | 兼容 Tailwind 的 class 合并与冲突消解 |

`shadcn init` 默认还会加入 `shadcn`、`lucide-react` 和 `tw-animate-css`。阶段 0 的
`Button` / `InputGroup` 没有用到图标或进入/退出动画，也没有使用 `shadcn/tailwind.css`，
所以这三项已移除；CLI 仍通过固定版本的 `npx shadcn@4.24.1` 调用，不写成项目依赖。
后续加入真正使用的组件时，再按实际需要安装。

依赖树条目从 544 增至 556（含间接依赖），`package-lock.json` 已同步更新。后续任何组件
扩容都应继续先看实际引入的依赖，不要使用 `shadcn add --all`。

初始化命令：

```bash
npx shadcn@4.24.1 init --base base --preset nova --no-monorepo --no-rtl
npx shadcn@4.24.1 add button input-group
```

不要对当前工程重新裸跑 `init`：它会覆盖已有的全局样式和 `src/lib/utils.ts`。本次初始化
产生的默认主题和工具函数改动已丢弃，只合并了需要的基础配置。

## 主题桥接

shadcn 的语义变量全部引用现有主题变量：

| shadcn token                     | 映射                                                   |
| -------------------------------- | ------------------------------------------------------ |
| `background` / `foreground`      | `paper` / `ink`                                        |
| `card` / `popover`               | `paper-raised`                                         |
| `primary` / `primary-foreground` | `brand-solid` / `brand-ink`                            |
| `secondary` / `muted`            | `paper-sunken`                                         |
| `muted-foreground`               | `ink-soft`（不映射到对比度只有 4.47:1 的 `ink-faint`） |
| `accent` / `accent-foreground`   | `brand-soft` / `brand-solid`                           |
| `border` / `input`               | `line` / `line-strong`                                 |
| `ring`                           | `brand-solid`                                          |

深色模式继续使用现有的 `[data-theme="dark"]`，不新增 `.dark` 开关。语义别名在
`:root` 和 `[data-theme="dark"]` 两个作用域中都会重新求值，避免继承到浅色值。
`--destructive` 单独定义了浅色 `#b91c1c`、深色 `#f87171`，以保证错误文本的对比度。

初始化默认生成的 `--radius-sm` 到 `--radius-3xl` 重写已移除，它会把项目原有的
`rounded-*` 尺寸一并改掉；只保留生成的组件里 `calc(var(--radius) ...)` 用到的
`--radius: 0.625rem`。原有字体栈、纸张色和 `--shadow-*` 均保留。

## `cn` 合并

`src/lib/utils.ts` 现在转发 `cn` 包，而不是自己拼接字符串。这样
`cn("px-2", "px-4")` 会得到 `px-4`，shadcn 组件的 `className` 覆盖才会稳定生效。
已有 `withAlpha`、`formatMinutes` 和所有业务调用不变。

测试补充了 Tailwind 冲突消解断言。新 `cn` 与 clsx 一样会忽略数字 `0`，旧测试中
“保留 0”的预期同步更新；仓库没有依赖这一行为的调用。

## 验证结果

- `npm run check:all`：通过。
- 静态导出：`/` 及图标、OG、manifest、robots、sitemap 等 11 个路由保持静态生成；
  Service Worker 仍生成 45 个预缓存资源。
- 临时 `/shadcn-poc` 预览（验证后删除，不在提交中）：检查了 1280px 桌面和 390px
  移动端、Light/Dark 两个作用域；按钮、输入组、禁用态和无效态正常渲染，计算样式与
  主题值一致。Tab 聚焦时可见 3px focus ring；axe 扫描 0 violation、31 pass，
  无控制台错误。
- 构建体积对比（`out/` 全部文件）：

| 指标                 | main 基线 | 阶段 0    | 增量     |
| -------------------- | --------- | --------- | -------- |
| JS（gzip）           | 217.7 KB  | 228.1 KB  | +10.4 KB |
| CSS（gzip）          | 10.9 KB   | 13.2 KB   | +2.3 KB  |
| 全部构建产物（gzip） | 569.6 KB  | 582.3 KB  | +12.7 KB |
| 预缓存原始大小       | 1352.2 KB | 1396.5 KB | +44.3 KB |

JS 增量来自现有组件改用 `cn` 包；Button / InputGroup 尚未进入生产页面的组件树。
因此这笔阶段性成本目前还没有带来可见体验变化，需要阶段 1 的实际替换来回收。

## 下一步注意

- 生成的 `Button` 默认高度是 32px、默认圆角是 8px，和 WeTask 的 pill、大触控区不同。
  阶段 1 必须先在 `src/components/ui/button.tsx` 建立 WeTask 的变体与尺寸，再替换 CTA，
  不要直接把默认样式铺到现有页面。
- 阶段 1 先迁移首页 CTA、弹层操作按钮和筛选区按钮，以及搜索框的 `InputGroup`。
  完成后重新测量构建体积，并回归 `/`、`R` 快捷键、中文输入法、深色模式和 PWA 离线。
- `Dialog` / `Sheet` 需要 `tw-animate-css` 或等效动画方案；`Select` 和 `Sonner` 等
  第三阶段候选仍按需引入，不预先装包。
