# shadcn/ui 阶段 1：Button 与 InputGroup 替换

分支：`feat/shadcn-component-adoption`（基于阶段 0） · 日期：2026-12-21

## 范围与结果

本轮把阶段 0 的 `Button`、`InputGroup` 真正用进页面，业务状态和交互逻辑保持不变。

- 阶段 0 时共有 73 处原生 `<button>`，本轮 64 处改用 `Button`，剩余 9 处是有明确
  语义的特殊控件。
- 组件层 diff 为 `+315 / -404` 行，净减少 89 行；同时所有尺寸、配色、焦点态和
  禁用态集中到 `src/components/ui/button.tsx`，不再散落在各页面。
- 筛选栏搜索框改用 `InputGroup`，图标和清除按钮复用 `InputGroupAddon` /
  `InputGroupButton`。
- 没有改 `Modal`、`Select`、Toast 的业务逻辑；没有引入新的依赖。

保留为原生 `<button>` 的 9 处：完整卡片式的安装入口、页脚文字链、任务完成复选行、
空间切换行、emoji 选择器、弹层遮罩、Toast 的关闭/操作按钮、今日完成条的「看成就」
文字入口。它们要么是链接/卡片语义，要么承担独立的状态或布局，不适合硬套 `Button`。

## 按钮变体

`src/components/ui/button.tsx` 现在提供 WeTask 自己的按钮 API：

| 变体                | 用途                               |
| ------------------- | ---------------------------------- |
| `default`           | 品牌色主操作                       |
| `outline`           | 描边次操作                         |
| `secondary`         | 墨色反白操作（深色模式下自动反色） |
| `ghost`             | 关闭、取消、低强调操作             |
| `soft`              | 已激活的筛选状态                   |
| `destructive`       | 确认清空/删除                      |
| `destructive-ghost` | 图标式危险操作入口                 |
| `link`              | 文字链接样式                       |

尺寸为 `xs` 28px、`sm` 32px、`default` 36px、`md` 40px、`lg` 44px、`xl` 48px，
另含 `icon`、`icon-xs`、`icon-sm`、`icon-lg`、`icon-xl`。统一使用 pill 圆角，
补上 `cursor-pointer`、3px focus ring、active 缩放与一致的 disabled 状态。
`Button` 默认渲染 `type="button"`，表单里的提交按钮显式保留 `type="submit"`。

原 `bg-red-600` 等危险操作改用 `--destructive` 语义色；新增
`--destructive-foreground`（浅色白、深色 `brand-ink`）保证对比度。

## 搜索框

搜索框的结构改成：

```text
InputGroup
├── InputGroupInput
├── InputGroupAddon（搜索图标）
└── InputGroupAddon → InputGroupButton（清空）
```

保留以下行为：

- 按 `/` 聚焦搜索框（`hasOpenModal` 保护仍在）；
- 输入时即时筛选，清空按钮只清空 query 并把焦点还给输入框；
- 隐藏浏览器自带的 `type=search` 清除按钮，避免与自定义清除按钮重复。

另外，`Input` 的移动端字号为 16px（桌面 14px），避免 iOS 聚焦输入框时自动缩放；
搜索框移动端高度 40px、桌面 36px，筛选按钮移动端 40px，保持一致触控尺寸。

## 浏览器验收

使用本地静态导出 + headless Chrome（`agent-browser`）验证：

- 搜索：按 `/` 聚焦；输入「拉伸」后只显示 2 个任务；点击清空后 query 为空且焦点回到搜索框。
- 筛选：点击「隐藏已完成」后 `aria-pressed=true`、软色激活态生效、重置按钮出现；再次点击恢复。
- 抽取与完成：全局 `R` 打开抽签；抽签内 `R` 换一条；对话框默认焦点时按 Enter 完成；
  「完成并打卡」后今日完成区和 Toast 撤销操作正常；点击撤销恢复。
- 弹层：帮助、空间管理（含编辑态）、自定义任务（含提交和删除）、隐藏任务恢复、成就面板、
  分享图预览均能正常打开/关闭，关闭/恢复后焦点回到合理位置；隐藏任务全部恢复后焦点落到
  「完成」按钮。
- 移动端 390×844：无横向溢出；搜索框 358×40；隐藏筛选 40×40；移动端主按钮 304×44；
  输入框字号 16px；底部快捷栏正常。
- 深浅主题：切换后 token 与组件颜色正确；深色搜索框背景保持 `paper-raised`，不会被
  `InputGroup` 默认的 `dark:bg-input/30` 改掉。
- axe：本次没有引入新的可访问性问题；主页面原有的 `<dl>` 结构告警在 main 基线同样存在，
  不在本轮组件替换范围内。

## 构建体积

测试方式：`npm run build` 后的 `out/` 全量文件，JS/CSS 使用 gzip 后大小。

| 指标             | main      | 阶段 0    | 阶段 1    |
| ---------------- | --------- | --------- | --------- |
| JS（gzip）       | 217.7 KB  | 228.1 KB  | 235.1 KB  |
| CSS（gzip）      | 10.9 KB   | 13.2 KB   | 12.7 KB   |
| 全部产物（gzip） | 569.6 KB  | 582.3 KB  | 589.9 KB  |
| 预缓存条目       | 45        | 45        | 46        |
| 预缓存原始大小   | 1352.2 KB | 1396.5 KB | 1418.4 KB |

相对 main，本轮完成后的全部构建产物增加 20.3 KB gzip（约 3.6%）。其中阶段 0 的
`cn` 已是主要成本；阶段 1 让 Base UI 的 Button 进入业务包，并替换了大量重复
Tailwind 类，CSS 对比阶段 0 反而减少约 0.5 KB gzip。

## 下一步

本轮先完成低风险的按钮和搜索框；`Dialog` / `Sheet`、`Sonner`、`Select`、`ToggleGroup`
仍未替换。后续优先考虑弹层和 Toast 的行为收益，再按选项数量与实际需求评估 Select。
