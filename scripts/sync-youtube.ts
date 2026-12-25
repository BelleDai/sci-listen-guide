/**
 * sync-youtube.ts
 *
 * 把 YouTube 播放清單裡的影片（標題、說明、長度、上架時間）同步到 src/content/videos.json。
 * 首頁影片貨架、/videos 影片頁、sitemap.xml、llms.txt 都讀這一份。
 * GitHub Actions（Sync YouTube & Home Content）每天自動執行；也可以手動跑 npm run sync-youtube。
 *
 * 要同步哪些播放清單寫在 src/content/home/youtube.json 的 shelves；影片由新到舊排列，與清單內的順序無關。
 * 讀不到播放清單或格式不符時整批中止、不寫檔，網站維持上一次的內容。
 */
import fs from "fs";
import path from "path";
import { z } from "zod";
import { youtubeContentSchema, youtubeVideosSchema, type YouTubeVideo } from "../src/lib/home-content-schema";

const CONTENT = path.resolve(process.cwd(), "src", "content");
const SHELVES_FILE = path.join(CONTENT, "home", "youtube.json");
const VIDEOS_FILE = path.join(CONTENT, "videos.json");

const CHANNEL_ID = "UCtgFBSiNsdUgMUZestgs-0Q";
/** 頻道「最新影片」清單：UULF 為一般影片、UUSH 為短片，各有最新 15 支 */
const UPLOADS = [CHANNEL_ID.replace(/^UC/, "UULF"), CHANNEL_ID.replace(/^UC/, "UUSH")];

const HEADERS = {
  "Accept-Language": "zh-TW",
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36",
};

type Listed = { youtubeId: string; title: string; seconds?: number };
type Details = { publishedAt: string; description: string; seconds?: number };
type Json = { [key: string]: Json } & Json[];

async function fetchText(url: string): Promise<string> {
  const response = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`${url} HTTP ${response.status}`);
  return response.text();
}

const toSeconds = (duration: string) => duration.split(":").reduce((total, part) => total * 60 + Number(part), 0);

/** 播放清單頁面內嵌的資料：一般影片是 lockupViewModel，短片是 shortsLockupViewModel */
function collectVideos(node: Json | null, found: Listed[] = []): Listed[] {
  if (!node || typeof node !== "object") return found;

  const video = node.lockupViewModel;
  if (video) {
    const title = video.metadata?.lockupMetadataViewModel?.title?.content as unknown;
    const duration = JSON.stringify(video.contentImage ?? null).match(/"text":"(\d+(?::\d{2})+)"/)?.[1];
    if (typeof title === "string") {
      found.push({ youtubeId: String(video.contentId), title, seconds: duration ? toSeconds(duration) : undefined });
    }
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

async function fetchPlaylist(playlistId: string): Promise<Listed[]> {
  const html = await fetchText(`https://www.youtube.com/playlist?list=${playlistId}`);
  const data = html.match(/ytInitialData = (\{[\s\S]*?\});<\/script>/)?.[1];
  const videos = data ? collectVideos(JSON.parse(data).contents) : [];
  if (videos.length === 0) throw new Error(`播放清單 ${playlistId} 讀不到影片`);
  return videos;
}

const decodeXml = (text: string) =>
  text
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&");

/** YouTube 官方 RSS（每個清單 15 支）：上架時間與說明 */
async function fetchFeed(playlistId: string): Promise<[string, Details][]> {
  const xml = await fetchText(`https://www.youtube.com/feeds/videos.xml?playlist_id=${playlistId}`);
  return (xml.match(/<entry>[\s\S]*?<\/entry>/g) ?? []).flatMap((entry): [string, Details][] => {
    const id = entry.match(/<yt:videoId>([\w-]{11})</)?.[1];
    const publishedAt = entry.match(/<published>([^<]+)</)?.[1];
    const description = entry.match(/<media:description>([\s\S]*?)<\/media:description>/)?.[1] ?? "";
    return id && publishedAt ? [[id, { publishedAt, description: decodeXml(description).trim() }]] : [];
  });
}

/** RSS 沒有的資料（較舊的影片、短片長度）改從影片頁讀；讀不到就略過，不影響其他影片 */
async function fetchWatchPage(youtubeId: string): Promise<Details | undefined> {
  try {
    const html = await fetchText(`https://www.youtube.com/watch?v=${youtubeId}`);
    const publishedAt = html.match(/"publishDate":"([^"]+)"/)?.[1];
    const description = html.match(/"shortDescription":("(?:[^"\\]|\\.)*")/)?.[1];
    const seconds = Number(html.match(/"lengthSeconds":"(\d+)"/)?.[1]);
    if (!publishedAt || !description) return undefined;
    return {
      publishedAt: new Date(publishedAt).toISOString(),
      description: (JSON.parse(description) as string).trim(),
      seconds: seconds || undefined,
    };
  } catch {
    return undefined;
  }
}

/** 去掉主題標籤與頻道名；「系列 D1｜標題」拆出系列與集數 */
function parseTitle(raw: string): Pick<YouTubeVideo, "title" | "label"> {
  const title = raw.replace(/\s*#\S+/g, "").replace(/｜科學好好聽\s*$/, "").trim();
  const episode = title.match(/^(.+\s[A-Z]*\d+)｜(.+)$/);
  return episode ? { label: episode[1], title: episode[2] } : { title };
}

async function main() {
  const { shelves } = youtubeContentSchema.parse(JSON.parse(fs.readFileSync(SHELVES_FILE, "utf-8")));
  const previous: YouTubeVideo[] = fs.existsSync(VIDEOS_FILE) ? JSON.parse(fs.readFileSync(VIDEOS_FILE, "utf-8")) : [];
  const known = new Map(previous.map((video) => [video.youtubeId, video]));

  const [playlists, feeds] = await Promise.all([
    Promise.all(shelves.map((shelf) => fetchPlaylist(shelf.playlistId))),
    Promise.all([...UPLOADS, ...shelves.map((shelf) => shelf.playlistId)].map(fetchFeed)),
  ]);
  const feed = new Map(feeds.flat());

  const videos: YouTubeVideo[] = [];
  for (const [index, shelf] of shelves.entries()) {
    const listed = playlists[index].filter((video) => (video.seconds ?? Infinity) >= (shelf.minSeconds ?? 0));
    let added = 0;
    for (const video of listed) {
      const saved = known.get(video.youtubeId);
      const fromFeed = feed.get(video.youtubeId);
      const seconds = video.seconds ?? saved?.seconds;
      const watch = (fromFeed ?? saved) && seconds ? undefined : await fetchWatchPage(video.youtubeId);
      const details = fromFeed ?? saved ?? watch;
      if (!details) {
        console.warn(`  略過 ${video.youtubeId} ${video.title}：讀不到上架時間`);
        continue;
      }
      added += 1;
      videos.push({
        series: shelf.id,
        youtubeId: video.youtubeId,
        ...parseTitle(video.title),
        seconds: seconds ?? watch?.seconds,
        publishedAt: details.publishedAt,
        description: details.description,
      });
    }
    console.log(`${shelf.title}：播放清單 ${playlists[index].length} 支，同步 ${added} 支`);
  }
  videos.sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));

  const parsed = youtubeVideosSchema.safeParse(videos);
  if (!parsed.success) throw new Error(z.prettifyError(parsed.error));
  for (const video of videos.filter((item) => !known.has(item.youtubeId))) {
    console.log(`  新增 ${video.publishedAt.slice(0, 10)} ${video.label ?? ""} ${video.title}`);
  }
  fs.writeFileSync(VIDEOS_FILE, JSON.stringify(videos, null, 2) + "\n");
}

main().catch((error) => {
  const message = error instanceof Error ? error.message : String(error);
  // 在 GitHub Actions 執行頁面上方顯示警告
  if (process.env.GITHUB_ACTIONS) console.log(`::warning title=YouTube 影片未更新::${message.replace(/\n/g, " ")}`);
  console.error("❌ 未更新：", message);
  process.exit(1);
});
