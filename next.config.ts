import type { NextConfig } from "next";

/**
 * GitHub Pages 的项目站点部署在 `https://<user>.github.io/<repo>/` 子路径下，
 * 因此构建时需要同时知道「站点地址」和「子路径」。这里让两者都从同一个
 * `NEXT_PUBLIC_SITE_URL` 推导，避免部署后图标、manifest、分享图指向 404。
 *
 * - 本地 `next dev` / `next build`：默认 `https://wetask.cc`，子路径为空
 * - GitHub Actions：注入 `${{ steps.pages.outputs.base_url }}`，例如
 *   `https://zhycn.github.io/wetask`，子路径自动变成 `/wetask`
 */
const siteUrl = new URL(process.env["NEXT_PUBLIC_SITE_URL"] || "https://wetask.cc");
const basePath = siteUrl.pathname.replace(/\/+$/, "");

const nextConfig: NextConfig = {
  // GitHub Pages 只能托管静态文件：整站在构建期预渲染成 `out/`。
  output: "export",
  basePath,
  // 让每个路由产出 `route/index.html`，静态托管下 `/foo/` 可直接命中。
  trailingSlash: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
