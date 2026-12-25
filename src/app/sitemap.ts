import type { MetadataRoute } from "next";
import { getGuides } from "@/lib/guides";
import { SITE_URL } from "@/lib/site";
import { getVideos, videoSitemapEntry } from "@/lib/videos";
import podcastList from "../../public/podcast-list.json";

// 靜態輸出（output: "export"）需要在 build 時產生成 out/sitemap.xml
export const dynamic = "force-static";

/**
 * 首頁、科普伴讀列表與每一篇伴讀、影片列表與每一支影片、遊戲基地。
 * 各關卡的小遊戲（/games/<集數>）內容是互動測驗、文字很少，不放進 sitemap（網頁本身仍可被收錄）。
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const guides = await getGuides();
  const podcastUpdated = new Date(podcastList.updatedAt);
  const latestGuide = guides[0]?.pubDate;
  const videos = getVideos();
  return [
    { url: `${SITE_URL}/`, lastModified: podcastUpdated, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/guide`, lastModified: latestGuide, changeFrequency: "weekly", priority: 0.8 },
    ...guides.map((guide) => ({
      url: `${SITE_URL}/guide/${guide.id}`,
      lastModified: guide.pubDate,
      changeFrequency: "monthly" as const,
      priority: 0.7,
      images: guide.cover ? [new URL(guide.cover, SITE_URL).toString()] : undefined,
    })),
    { url: `${SITE_URL}/videos`, lastModified: videos[0]?.publishedAt, changeFrequency: "weekly", priority: 0.8 },
    ...videos.map((video) => ({
      url: `${SITE_URL}${video.path}`,
      lastModified: video.publishedAt,
      changeFrequency: "monthly" as const,
      priority: 0.7,
      videos: [videoSitemapEntry(video)],
    })),
    { url: `${SITE_URL}/games`, changeFrequency: "monthly", priority: 0.4 },
  ];
}
