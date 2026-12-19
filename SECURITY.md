# 安全策略

WeTask 是一个纯前端静态站点：没有后端、没有账号系统，打卡数据只写进访问者浏览器的 `localStorage`。因此安全问题主要出在构建链和依赖供应链上，而不是运行时。

## 支持范围

只有 `main` 分支的最新提交会得到修复。历史提交和已部署的旧版本不在范围内。

## 报告漏洞

**请不要开公开 issue。** 使用 GitHub 的私密漏洞上报：

<https://github.com/zhycn/wetask/security/advisories/new>

也可以在仓库的 Security 标签页里选择 Advisories → Report a vulnerability。

报告里请尽量写清：

- 受影响的文件、提交或工作流
- 复现步骤
- 影响评估，例如能否在 CI 中执行任意代码、能否篡改部署产物

## 响应预期

单人维护，按尽力而为处理：

| 阶段         | 目标         |
| ------------ | ------------ |
| 确认收到     | 7 天内       |
| 给出初步判断 | 14 天内      |
| 修复或缓解   | 通常 30 天内 |

## 关注范围

- `.github/workflows/` 中的权限过宽、命令注入
- 依赖供应链：`package-lock.json` 完整性、GitHub Actions 以 SHA 固定
- 站点产物注入：`src/data/` 的内容经构建后直接进入 HTML
- 隐私：任何把 `localStorage` 数据上传到网络的改动都属于安全问题
