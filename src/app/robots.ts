import type { MetadataRoute } from "next";
import { SITE_HOST, SITE_URL } from "@/lib/site";

// 静态导出（GitHub Pages）下，元数据路由必须在构建期产出。
export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/" }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_HOST,
  };
}
