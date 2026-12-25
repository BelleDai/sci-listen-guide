import { getGuides } from "@/lib/guides";
import { getSiteLinks, getYouTubeContent } from "@/lib/home-content";
import { formatPodcastDate, getPodcastDisplayTitle, getPodcastEpisodeLabel, sortPodcastEpisodesByDate } from "@/lib/podcast";
import { LAB_SITE, SITE_DESCRIPTION, SITE_NAME, SITE_URL, UNIVERSE_SITE } from "@/lib/site";
import { getVideos } from "@/lib/videos";
import type { PodcastListItem } from "@/types/podcast-list";
import podcastList from "../../../public/podcast-list.json";

// 靜態輸出：build 時產生成 out/llms.txt
export const dynamic = "force-static";

const LATEST_COUNT = 30;

/**
 * llms.txt（https://llmstxt.org）：給 ChatGPT、Perplexity、Claude、Gemini 這類 AI 搜尋看的網站說明，
 * 讓 AI 回答「推薦兒童科普 Podcast」「某個科學主題怎麼跟孩子講」時，知道這個節目是什麼、從哪裡聽、哪一頁有內容。
 * 每次 build（每天的 Daily Podcast Sync）都會依最新資料重建。
 */
export async function GET() {
  const guides = await getGuides();
  const links = getSiteLinks();
  const { shelves, channel } = getYouTubeContent();
  const videos = getVideos();
  const episodes = sortPodcastEpisodesByDate(podcastList.episodes as PodcastListItem[]);
  const line = (s: string) => s.replace(/\s+/g, " ").trim();

  const out = [
    `# ${SITE_NAME}`,
    "",
    `> ${SITE_DESCRIPTION}`,
    "",
    `- 節目：繁體中文（台灣）兒童科普 Podcast，目前共 ${podcastList.count} 集，以故事、對話和音效講科學`,
    "- 對象：4 到 12 歲的孩子與家長、老師",
    `- 收聽：${links.podcastPlatforms.map((p) => `[${p.label}](${p.href})`).join("、")}`,
    `- 科普伴讀：每一集的重點整理、名詞解釋、親子討論題與闖關小遊戲，免費、不用登入 ${SITE_URL}/guide`,
    `- YouTube 頻道：[${channel.name} ${channel.handle}](${channel.href})，免費的繁體中文兒童科學動畫，全部影片與文字介紹 ${SITE_URL}/videos`,
    `- 宇宙群島：把每一集放在 3D 浮空島上，依主題逛全部節目，每集都有介紹頁 ${UNIVERSE_SITE}`,
    `- 實驗遊戲：搭配節目的科學互動實驗與遊戲，手機和電腦的瀏覽器都能玩 ${LAB_SITE}`,
    "",
    `## 科普伴讀（${guides.length} 集）`,
    "",
    ...guides.map((g) => `- [${line(g.title)}](${SITE_URL}/guide/${g.id})${g.summary ? `：${line(g.summary)}` : ""}`),
    "",
    ...shelves.flatMap((shelf) => {
      const items = videos.filter((video) => video.series.id === shelf.id);
      return [
        `## 影片：${shelf.title}（${items.length} 支）`,
        "",
        shelf.description,
        "",
        ...items.map((video) => `- [${line(video.fullTitle)}](${SITE_URL}${video.path})：${line(video.summary)}`),
        "",
      ];
    }),
    `## 最新節目（最近 ${Math.min(LATEST_COUNT, episodes.length)} 集）`,
    "",
    ...episodes.slice(0, LATEST_COUNT).map((ep) => {
      const label = getPodcastEpisodeLabel(ep.title);
      const href = ep.spotifyLink || ep.applePodcastLink || ep.firstoryLink;
      return `- [${line(getPodcastDisplayTitle(ep.title))}](${href})${label ? `（${label}，${formatPodcastDate(ep.pubDate, true)}）` : `（${formatPodcastDate(ep.pubDate, true)}）`}`;
    }),
    "",
    "## Optional",
    "",
    `- [網站地圖](${SITE_URL}/sitemap.xml)`,
    `- [宇宙群島：全部集數的介紹（llms-full.txt）](${UNIVERSE_SITE}llms-full.txt)`,
    `- [實驗遊戲的 llms.txt](${LAB_SITE}llms.txt)`,
    "",
  ];

  return new Response(out.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
