/**
 * 科普伴讀的共用資料：伴讀列表頁、sitemap.xml、llms.txt、伴讀頁的結構化資料都從這裡取，
 * 讓搜尋引擎與 AI 搜尋看到的內容和網頁上一致。
 */
import "server-only";
import { cache } from "react";
import type { EpisodeData } from "@/components/episode/EpisodeView";
import { getAllPublishedEpisodes } from "@/lib/episodes";
import { getGuideEpisodeLabel, getPodcastDisplayTitle } from "@/lib/podcast";

export type GuideSummary = {
  id: string;
  /** 完整標題，例如「EP.130｜挖出地球的神秘寶藏！…」 */
  title: string;
  /** 不含集數的標題 */
  displayTitle: string;
  /** 集數標籤，例如 EP.130、SP.4 */
  label?: string;
  cover?: string;
  tags: string[];
  pubDate?: Date;
  /** 一句話介紹：取自第一個重點 */
  summary: string;
};

/** 移除 Markdown 記號，給 meta description／結構化資料用 */
export function plainText(text: string | undefined | null) {
  return (text ?? "").replace(/[#*`_~>\[\]]/g, "").replace(/\s+/g, " ").trim();
}

export function truncate(text: string, max: number) {
  return text.length > max ? `${text.slice(0, max)}…` : text;
}

function toDate(value: unknown) {
  if (typeof value !== "string") return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

export function toGuideSummary(ep: EpisodeData): GuideSummary {
  const title = ep.Title || ep.id;
  return {
    id: ep.id,
    title,
    displayTitle: getPodcastDisplayTitle(title),
    label: getGuideEpisodeLabel(ep.id),
    cover: ep.Cover || undefined,
    tags: Array.isArray(ep.Tags) ? ep.Tags : [],
    pubDate: toDate(ep.pubDate),
    summary: plainText(ep.KeyTakeaway?.[0]?.content),
  };
}

/** 全部已發布的伴讀，新到舊 */
export const getGuides = cache(async (): Promise<GuideSummary[]> => {
  const episodes = await getAllPublishedEpisodes();
  return episodes
    .filter((ep) => ep.Title)
    .map(toGuideSummary)
    .sort((a, b) => (b.pubDate?.getTime() ?? 0) - (a.pubDate?.getTime() ?? 0) || b.id.localeCompare(a.id, undefined, { numeric: true }));
});
