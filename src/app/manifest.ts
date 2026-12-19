import type { MetadataRoute } from "next";
import { totalTaskCount } from "@/data";
import { BASE_PATH } from "@/lib/site";

// 静态导出（GitHub Pages）下，元数据路由必须在构建期产出。
export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "WeTask · 微任务打卡",
    short_name: "WeTask",
    description: `${totalTaskCount} 个 3–25 分钟就能做完的微任务，抽一个、做完、勾一下。`,
    // 部署在子路径（GitHub Pages）时，start_url 与图标都要带上前缀，否则安装后会白屏。
    start_url: `${BASE_PATH}/`,
    scope: `${BASE_PATH}/`,
    display: "standalone",
    background_color: "#faf8f4",
    theme_color: "#e2552b",
    lang: "zh-CN",
    icons: [
      { src: `${BASE_PATH}/icon.svg`, sizes: "any", type: "image/svg+xml" },
      { src: `${BASE_PATH}/icon-192.png`, sizes: "192x192", type: "image/png" },
      { src: `${BASE_PATH}/icon-512.png`, sizes: "512x512", type: "image/png" },
      {
        src: `${BASE_PATH}/icon-512.png`,
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
