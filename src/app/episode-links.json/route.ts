import { getEpisodeLinksByGuid } from "@/lib/episode-links";
import type { PodcastListItem } from "@/types/podcast-list";
import podcastList from "../../../public/podcast-list.json";

// 靜態輸出：build 時產生成 out/episode-links.json
export const dynamic = "force-static";

/**
 * 首頁節目搜尋用的對照表：集數 id（Firstory GUID）→ 宇宙群島單集頁、實驗遊戲。
 * 和 /podcast-list.json 一起在第一次搜尋時下載；資料來源見 src/lib/episode-links.ts。
 */
export async function GET() {
  const episodes = await getEpisodeLinksByGuid(podcastList.episodes as PodcastListItem[]);
  return Response.json({ updatedAt: podcastList.updatedAt, episodes });
}
