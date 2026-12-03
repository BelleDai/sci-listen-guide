/**
 * 科普伴讀的共用資料：伴讀列表頁、sitemap.xml、llms.txt、伴讀頁的結構化資料都從這裡取，
 * 讓搜尋引擎與 AI 搜尋看到的內容和網頁上一致。
 */
import "server-only";
import { cache } from "react";
import type { EpisodeData } from "@/components/episode/EpisodeView";
import { getAllPublishedEpisodes } from "@/lib/episodes";
import { getGuideEpisodeLabel, getPodcastDisplayTitle } from "@/lib/podcast";
import { UNIVERSE_SITE } from "@/lib/site";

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

function spotifyEpisodeId(url: unknown) {
  return typeof url === "string" ? url.match(/open\.spotify\.com\/episode\/([A-Za-z0-9]+)/)?.[1] : undefined;
}

/**
 * Spotify 單集 id → 宇宙群島的單集頁（play.kidsci.app/ep/<代碼>/）。
 * 伴讀 id 和宇宙群島的集數代碼不同，用同一集的 Spotify 連結對起來；讀不到就回傳空表，不讓 build 失敗。
 */
export const getUniverseEpisodePages = cache(async (): Promise<Map<string, string>> => {
  const pages = new Map<string, string>();
  try {
    const res = await fetch(new URL("data/catalog.json", UNIVERSE_SITE), { signal: AbortSignal.timeout(10_000) });
    if (!res.ok) throw new Error(`catalog.json HTTP ${res.status}`);
    const catalog = (await res.json()) as { episodes?: { code?: string; listen?: { spotify?: string } }[] };
    for (const ep of catalog.episodes ?? []) {
      const id = spotifyEpisodeId(ep.listen?.spotify);
      if (id && ep.code) pages.set(id, new URL(`ep/${ep.code}/`, UNIVERSE_SITE).toString());
    }
  } catch (error) {
    console.warn("[guides] 讀不到宇宙群島的集數資料，伴讀頁先不連到宇宙群島：", error);
  }
  return pages;
});

export async function getUniverseEpisodePage(spotifyUrl: unknown) {
  const id = spotifyEpisodeId(spotifyUrl);
  return id ? (await getUniverseEpisodePages()).get(id) : undefined;
}
