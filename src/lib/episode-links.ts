/**
 * 每一集 Podcast → 宇宙群島的單集頁、搭配的實驗遊戲。
 *
 * 資料來源是宇宙群島每天自動更新的 play.kidsci.app/data/catalog.json：
 *   實驗遊戲用 lab 的 register.py 登記「搭配哪幾集」→ 宇宙群島的 labs.json → 每日流程合併進 catalog.json（每集的 labs 欄位）。
 * 母站的集數（podcast-list.json、伴讀）和宇宙群島的集數代碼不同，用同一集的 Spotify 單集 id 對起來。
 * 所以新集數、新實驗不用在這裡手動維護：下次 build（每天的 Daily Podcast Sync）就會自動接上。
 * 讀不到 catalog.json 時回傳空表：按鈕先不顯示，不讓 build 失敗。
 */
import "server-only";
import { cache } from "react";
import { UNIVERSE_SITE } from "@/lib/site";
import type { EpisodeLab, EpisodeLinks } from "@/types/episode-links";
import type { PodcastListItem } from "@/types/podcast-list";

export type { EpisodeLab, EpisodeLinks };

type CatalogEpisode = {
  code?: string;
  listen?: { spotify?: string };
  labs?: { title?: string; url?: string; game?: boolean }[];
};

export function spotifyEpisodeId(url: unknown) {
  return typeof url === "string" ? url.match(/open\.spotify\.com\/episode\/([A-Za-z0-9]+)/)?.[1] : undefined;
}

function pickLab(labs: CatalogEpisode["labs"]): EpisodeLab | undefined {
  const valid = (labs ?? []).filter(
    (lab): lab is { title: string; url: string; game?: boolean } =>
      typeof lab?.title === "string" && typeof lab?.url === "string" && lab.url.startsWith("https://")
  );
  const lab = valid.find((l) => l.game) ?? valid[0];
  return lab ? { title: lab.title, url: lab.url } : undefined;
}

/** Spotify 單集 id → 宇宙群島單集頁與實驗遊戲 */
export const getEpisodeLinksBySpotify = cache(async (): Promise<Map<string, EpisodeLinks>> => {
  const links = new Map<string, EpisodeLinks>();
  try {
    const res = await fetch(new URL("data/catalog.json", UNIVERSE_SITE), { signal: AbortSignal.timeout(10_000) });
    if (!res.ok) throw new Error(`catalog.json HTTP ${res.status}`);
    const catalog = (await res.json()) as { episodes?: CatalogEpisode[] };
    for (const ep of catalog.episodes ?? []) {
      const id = spotifyEpisodeId(ep.listen?.spotify);
      if (!id || !ep.code) continue;
      links.set(id, {
        universe: new URL(`ep/${encodeURIComponent(ep.code)}/`, UNIVERSE_SITE).toString(),
        lab: pickLab(ep.labs),
      });
    }
  } catch (error) {
    console.warn("[episode-links] 讀不到宇宙群島的 catalog.json，這次先不顯示宇宙群島／實驗遊戲按鈕：", error);
  }
  return links;
});

export async function getEpisodeLinks(spotifyUrl: unknown): Promise<EpisodeLinks> {
  const id = spotifyEpisodeId(spotifyUrl);
  return (id && (await getEpisodeLinksBySpotify()).get(id)) || {};
}

/** podcast-list.json 的集數 id（Firstory GUID）→ 連結；沒有對應的集數不放進來 */
export async function getEpisodeLinksByGuid(episodes: PodcastListItem[]): Promise<Record<string, EpisodeLinks>> {
  const bySpotify = await getEpisodeLinksBySpotify();
  const out: Record<string, EpisodeLinks> = {};
  for (const ep of episodes) {
    const id = spotifyEpisodeId(ep.spotifyLink);
    const links = id ? bySpotify.get(id) : undefined;
    if (links) out[ep.id] = links;
  }
  return out;
}
