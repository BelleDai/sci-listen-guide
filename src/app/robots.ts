import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// 靜態輸出（output: "export"）需要在 build 時產生成 out/robots.txt
export const dynamic = "force-static";

/** 所有搜尋引擎與 AI 爬蟲都可以讀（GPTBot、ClaudeBot、PerplexityBot、Google-Extended…）；只擋登入頁 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/auth/"] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
