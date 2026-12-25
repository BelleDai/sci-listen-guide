/**
 * YouTube 影片的共用資料（src/content/videos.json）：
 * 首頁影片貨架、/videos、sitemap.xml、llms.txt 都從這裡取，讓搜尋引擎與 AI 看到的內容和網頁上一致。
 */
import "server-only";
import { cache } from "react";
import videosJson from "@/content/videos.json";
import { getYouTubeContent } from "@/lib/home-content";
import { youtubeVideosSchema, type YouTubeShelf } from "@/lib/home-content-schema";
import { absoluteUrl, ORGANIZATION_ID } from "@/lib/site";

export interface VideoChapter {
  start: number;
  title: string;
}

export interface Video {
  id: string;
  /** 站內頁面路徑 */
  path: string;
  title: string;
  /** 系列與集數，例如「恐龍時光大冒險 D1」 */
  label?: string;
  /** 含集數的完整名稱 */
  fullTitle: string;
  series: YouTubeShelf;
  seconds?: number;
  publishedAt: string;
  /** 說明文字，不含分段時間與主題標籤 */
  paragraphs: string[];
  /** 一段話的介紹 */
  summary: string;
  chapters: VideoChapter[];
  tags: string[];
  thumbnail: string;
}

const CHAPTER = /^(?:(\d+):)?(\d{1,2}):(\d{2})\s+(.+)$/;

/** 把 YouTube 說明拆成內文、分段目錄與主題標籤 */
function parseDescription(description: string) {
  const paragraphs: string[] = [];
  const chapters: VideoChapter[] = [];
  const tags: string[] = [];
  for (const block of description.split(/\n\s*\n/)) {
    const lines: string[] = [];
    for (const line of block.split("\n").map((text) => text.trim()).filter(Boolean)) {
      const chapter = line.match(CHAPTER);
      if (chapter) {
        const [, hours = "0", minutes, seconds, title] = chapter;
        chapters.push({ start: Number(hours) * 3600 + Number(minutes) * 60 + Number(seconds), title });
      } else if (/^(#\S+\s*)+$/.test(line)) {
        tags.push(...line.split(/\s+/).map((tag) => tag.slice(1)));
      } else {
        lines.push(line);
      }
    }
    if (lines.length > 0) paragraphs.push(lines.join("\n"));
  }
  return { paragraphs, chapters, tags: [...new Set(tags)] };
}

/** 全部影片，新到舊 */
export const getVideos = cache((): Video[] => {
  const { shelves } = getYouTubeContent();
  return youtubeVideosSchema.parse(videosJson).flatMap((video) => {
    const series = shelves.find((shelf) => shelf.id === video.series);
    if (!series) return [];
    const { paragraphs, chapters, tags } = parseDescription(video.description);
    const thumbnail =
      series.format === "tall"
        ? `https://i.ytimg.com/vi/${video.youtubeId}/oar2.jpg`
        : `https://i.ytimg.com/vi/${video.youtubeId}/maxresdefault.jpg`;
    return {
      id: video.youtubeId,
      path: `/videos/${video.youtubeId}`,
      title: video.title,
      label: video.label,
      fullTitle: video.label ? `${video.label}：${video.title}` : video.title,
      series,
      seconds: video.seconds,
      publishedAt: video.publishedAt,
      paragraphs,
      summary: paragraphs[0]?.replace(/\s+/g, " ") || `${series.title}：${video.title}`,
      chapters,
      tags,
      thumbnail,
    };
  });
});

/** 803 → 13:23 */
export function formatDuration(seconds: number) {
  const parts = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60];
  return (parts[0] ? parts : parts.slice(1))
    .map((part, index) => (index === 0 ? String(part) : String(part).padStart(2, "0")))
    .join(":");
}

const embedUrl = (id: string) => `https://www.youtube.com/embed/${id}`;

/** schema.org VideoObject；分段目錄寫成 Clip，Google 可以直接連到影片中的某一段 */
export function videoStructuredData(video: Video) {
  const url = absoluteUrl(video.path);
  return {
    "@type": "VideoObject",
    "@id": `${url}#video`,
    url,
    name: video.fullTitle,
    description: video.summary,
    thumbnailUrl: [video.thumbnail],
    uploadDate: video.publishedAt,
    ...(video.seconds ? { duration: `PT${video.seconds}S` } : {}),
    embedUrl: embedUrl(video.id),
    sameAs: `https://www.youtube.com/watch?v=${video.id}`,
    inLanguage: "zh-TW",
    isFamilyFriendly: true,
    isAccessibleForFree: true,
    typicalAgeRange: "4-12",
    ...(video.tags.length ? { keywords: video.tags.join(", ") } : {}),
    isPartOf: {
      "@type": "CreativeWorkSeries",
      name: video.series.title,
      url: `https://www.youtube.com/playlist?list=${video.series.playlistId}`,
    },
    publisher: { "@id": ORGANIZATION_ID },
    ...(video.chapters.length
      ? {
          hasPart: video.chapters.map((chapter, index) => ({
            "@type": "Clip",
            name: chapter.title,
            startOffset: chapter.start,
            endOffset: video.chapters[index + 1]?.start ?? video.seconds ?? chapter.start + 30,
            url: `${url}?t=${chapter.start}`,
          })),
        }
      : {}),
  };
}

/** sitemap.xml 的影片資料；Next.js 不會替這些文字做 XML 轉義 */
export function videoSitemapEntry(video: Video) {
  const escapeXml = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return {
    title: escapeXml(video.fullTitle),
    thumbnail_loc: video.thumbnail,
    description: escapeXml(video.summary),
    player_loc: embedUrl(video.id),
    ...(video.seconds ? { duration: video.seconds } : {}),
    publication_date: video.publishedAt,
    family_friendly: "yes" as const,
  };
}
