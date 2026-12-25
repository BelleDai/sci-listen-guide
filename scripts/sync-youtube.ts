/**
 * sync-youtube.ts
 *
 * 把 YouTube 播放清單裡「最新上架」的影片更新到首頁（src/content/home/youtube.json 的 videos）。
 * GitHub Actions 每天 09:00 自動執行；也可以手動跑 npm run sync-youtube。
 *
 * 只看影片有沒有在播放清單裡，與清單內的排列順序無關；每排取上架時間最新的 maxVideos 支。
 * 其他欄位（標題、說明、minSeconds、maxVideos）不會被動到。
 * 讀不到影片或格式不符時整批中止、不寫檔，網站維持上一次的內容。
 */
import fs from "fs";
import path from "path";
import { z } from "zod";
import { youtubeContentSchema, type YouTubeVideo } from "../src/lib/home-content-schema";

const FILE = path.resolve(process.cwd(), "src", "content", "home", "youtube.json");

const CHANNEL_ID = "UCtgFBSiNsdUgMUZestgs-0Q";
/** 頻道「最新影片」清單：UULF 為一般影片、UUSH 為短片，各有最新 15 支 */
const UPLOADS = { wide: CHANNEL_ID.replace(/^UC/, "UULF"), tall: CHANNEL_ID.replace(/^UC/, "UUSH") };

type RawVideo = { youtubeId: string; title: string; duration?: string };
type Json = { [key: string]: Json } & Json[];

/** 播放清單頁面內嵌的資料：一般影片是 lockupViewModel，短片是 shortsLockupViewModel */
function collectVideos(node: Json | null, found: RawVideo[] = []): RawVideo[] {
  if (!node || typeof node !== "object") return found;

  const video = node.lockupViewModel;
  if (video) {
    const title = video.metadata?.lockupMetadataViewModel?.title?.content as unknown;
    const duration = JSON.stringify(video.contentImage ?? null).match(/"text":"(\d+(?::\d{2})+)"/)?.[1];
    if (typeof title === "string") found.push({ youtubeId: String(video.contentId), title, duration });
  }

  const short = node.shortsLockupViewModel;
  if (short) {
    const title = short.overlayMetadata?.primaryText?.content as unknown;
    const youtubeId = JSON.stringify(short).match(/"videoId":"([\w-]{11})"/)?.[1];
    if (typeof title === "string" && youtubeId) found.push({ youtubeId, title });
  }

  for (const child of Object.values(node)) collectVideos(child, found);
  return found;
}

async function fetchPlaylist(playlistId: string): Promise<RawVideo[]> {
  const response = await fetch(`https://www.youtube.com/playlist?list=${playlistId}`, {
    headers: {
      "Accept-Language": "zh-TW",
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36",
    },
    signal: AbortSignal.timeout(30_000),
  });
  const data = (await response.text()).match(/ytInitialData = (\{[\s\S]*?\});<\/script>/)?.[1];
  const videos = response.ok && data ? collectVideos(JSON.parse(data).contents) : [];
  if (videos.length === 0) throw new Error(`播放清單 ${playlistId} 讀不到影片（HTTP ${response.status}）`);
  return videos;
}

/** YouTube 官方 RSS：影片 ID → 上架時間 */
async function fetchPublishedDates(playlistId: string): Promise<[string, string][]> {
  const response = await fetch(`https://www.youtube.com/feeds/videos.xml?playlist_id=${playlistId}`, {
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) throw new Error(`讀不到 ${playlistId} 的上架時間（HTTP ${response.status}）`);
  return [...(await response.text()).matchAll(/<yt:videoId>([\w-]{11})<[\s\S]*?<published>([^<]+)</g)].map(
    ([, id, publishedAt]) => [id, publishedAt]
  );
}

const toSeconds = (duration = "0") => duration.split(":").reduce((total, part) => total * 60 + Number(part), 0);

/** 去掉主題標籤與頻道名；「系列 D1｜標題」拆出系列與集數 */
function parseTitle(raw: string): Pick<YouTubeVideo, "title" | "label"> {
  const title = raw.replace(/\s*#\S+/g, "").replace(/｜科學好好聽\s*$/, "").trim();
  const episode = title.match(/^(.+\s[A-Z]*\d+)｜(.+)$/);
  return episode ? { label: episode[1], title: episode[2] } : { title };
}

async function main() {
  const content = JSON.parse(fs.readFileSync(FILE, "utf-8")) as z.input<typeof youtubeContentSchema>;

  for (const shelf of content.shelves) {
    const [playlist, uploads, listed] = await Promise.all([
      fetchPlaylist(shelf.playlistId),
      fetchPublishedDates(UPLOADS[shelf.format]),
      fetchPublishedDates(shelf.playlistId),
    ]);
    // RSS 各只列 15 支；已在首頁上的影片沿用先前記下的時間，兩邊都沒有的必定是舊片
    const dates = new Map<string, string>([
      ...shelf.videos.flatMap((video): [string, string][] => (video.publishedAt ? [[video.youtubeId, video.publishedAt]] : [])),
      ...listed,
      ...uploads,
    ]);
    const publishedTime = (video: RawVideo) => Date.parse(dates.get(video.youtubeId) ?? "") || 0;
    shelf.videos = playlist
      .filter((video) => toSeconds(video.duration) >= (shelf.minSeconds ?? 0))
      .sort((a, b) => publishedTime(b) - publishedTime(a))
      .slice(0, shelf.maxVideos)
      .map(({ youtubeId, title, duration }) => ({
        youtubeId,
        ...parseTitle(title),
        duration,
        publishedAt: dates.get(youtubeId),
      }));
    console.log(`${shelf.title}：播放清單 ${playlist.length} 支，首頁顯示最新 ${shelf.videos.length} 支`);
    for (const video of shelf.videos) console.log(`  ${video.publishedAt?.slice(0, 10) ?? "（日期不明）"} ${video.label ?? ""} ${video.title}`);
  }

  const parsed = youtubeContentSchema.safeParse(content);
  if (!parsed.success) throw new Error(z.prettifyError(parsed.error));
  fs.writeFileSync(FILE, JSON.stringify(content, null, 2) + "\n");
}

main().catch((error) => {
  const message = error instanceof Error ? error.message : String(error);
  // 在 GitHub Actions 執行頁面上方顯示警告
  if (process.env.GITHUB_ACTIONS) console.log(`::warning title=YouTube 影片未更新::${message.replace(/\n/g, " ")}`);
  console.error("❌ 未更新：", message);
  process.exit(1);
});
