import type { Metadata } from "next";
import { YouTubeIcon } from "@/components/home/PlatformIcons";
import { PillIcon, pillClass } from "@/components/home/Pill";
import SectionHeading from "@/components/home/SectionHeading";
import { VideoGrid } from "@/components/videos/VideoCard";
import VideoPageShell from "@/components/videos/VideoPageShell";
import { getYouTubeContent } from "@/lib/home-content";
import { buildOpenGraph, ORGANIZATION_ID, SITE_NAME, SITE_URL, WEBSITE_ID } from "@/lib/site";
import { getVideos } from "@/lib/videos";

const TITLE = `兒童科學影片：恐龍、太陽系動畫｜${SITE_NAME} YouTube 頻道`;
const DESCRIPTION =
  "《科學好好聽》YouTube 頻道的免費繁體中文兒童科學動畫。跟著「好奇號・宇宙大冒險」回到恐龍時代，再用一分鐘的「太陽系小劇場」認識行星，適合 4 到 12 歲的孩子和家長一起看。";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/videos" },
  openGraph: buildOpenGraph({ title: TITLE, description: DESCRIPTION, url: "/videos" }),
};

export default function VideosPage() {
  const { shelves, channel } = getYouTubeContent();
  const videos = getVideos();

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${SITE_URL}/videos#page`,
        url: `${SITE_URL}/videos`,
        name: TITLE,
        description: DESCRIPTION,
        inLanguage: "zh-TW",
        isPartOf: { "@id": WEBSITE_ID },
        publisher: { "@id": ORGANIZATION_ID },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: videos.length,
          itemListElement: videos.map((video, index) => ({
            "@type": "ListItem",
            position: index + 1,
            url: `${SITE_URL}${video.path}`,
            name: video.fullTitle,
          })),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: SITE_NAME, item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "影片放映室", item: `${SITE_URL}/videos` },
        ],
      },
    ],
  };

  return (
    <VideoPageShell structuredData={structuredData}>
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <p className="mb-1.5 text-sm font-black tracking-[0.16em] text-home-rust">YOUTUBE 頻道</p>
          <h1 className="text-balance text-[2rem] font-black leading-[1.15] sm:text-5xl">兒童科學影片放映室</h1>
          <p className="mt-3 text-base font-medium leading-7 sm:text-lg sm:leading-8">
            {DESCRIPTION}目前共 {videos.length} 支。
          </p>
        </div>
        <a
          href={`${channel.href}?sub_confirmation=1`}
          target="_blank"
          rel="noopener noreferrer"
          className={`${pillClass("teal")} flex-shrink-0`}
        >
          訂閱 YouTube 頻道
          <PillIcon tone="teal">
            <YouTubeIcon className="h-5 w-5" />
          </PillIcon>
          <span className="sr-only">（另開新視窗）</span>
        </a>
      </div>
      {shelves.map((shelf) => (
        <section key={shelf.id} id={shelf.id} aria-labelledby={`${shelf.id}-heading`} className="mt-14 scroll-mt-20">
          <SectionHeading id={`${shelf.id}-heading`} title={shelf.title} description={shelf.description} className="mb-6 max-w-2xl" />
          <VideoGrid videos={videos.filter((video) => video.series.id === shelf.id)} tall={shelf.format === "tall"} />
        </section>
      ))}
    </VideoPageShell>
  );
}
