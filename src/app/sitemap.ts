import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// 静态导出（GitHub Pages）下，元数据路由必须在构建期产出。
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${SITE_URL}/`,
      lastModified: new Date("2026-11-20"),
      changeFrequency: "weekly",
      priority: 1,
    },
  ];
}
