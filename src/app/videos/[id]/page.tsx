import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { YouTubeIcon } from "@/components/home/PlatformIcons";
import { PillIcon, pillClass } from "@/components/home/Pill";
import { VideoGrid } from "@/components/videos/VideoCard";
import VideoPageShell from "@/components/videos/VideoPageShell";
import { ChapterLink, VideoPlayer } from "@/components/videos/VideoPlayer";
import { truncate } from "@/lib/guides";
import { buildOpenGraph, SITE_NAME, SITE_URL } from "@/lib/site";
import { formatDuration, getVideos, videoStructuredData } from "@/lib/videos";

export const dynamicParams = false;

const RELATED_COUNT = { wide: 3, tall: 4 };

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return getVideos().map((video) => ({ id: video.id }));
}

const findVideo = async (params: Props["params"]) => {
  const { id } = await params;
  return getVideos().find((video) => video.id === id);
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const video = await findVideo(params);
  if (!video) return {};
  const title = `${video.fullTitle}｜${SITE_NAME}影片`;
  const description = truncate(video.summary, 150);
  return {
    title,
    description,
    keywords: video.tags,
    alternates: { canonical: video.path },
    openGraph: buildOpenGraph({ title, description, url: video.path, images: [video.thumbnail] }),
    twitter: { card: "summary_large_image", title, description, images: [video.thumbnail] },
  };
}

export default async function VideoPage({ params }: Props) {
  const video = await findVideo(params);
  if (!video) notFound();

  const tall = video.series.format === "tall";
  const siblings = getVideos().filter((item) => item.series.id === video.series.id);
  const index = siblings.indexOf(video);
  // 有集數的系列優先接下一集（清單是新到舊，下一集在前面），其他取相鄰的幾支
  const count = RELATED_COUNT[video.series.format];
  const newer = siblings.slice(Math.max(0, index - count), index).reverse();
  const related = [...newer, ...siblings.slice(index + 1)].slice(0, count);

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      videoStructuredData(video),
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: SITE_NAME, item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "影片放映室", item: `${SITE_URL}/videos` },
          { "@type": "ListItem", position: 3, name: video.fullTitle, item: `${SITE_URL}${video.path}` },
        ],
      },
    ],
  };

  const date = new Intl.DateTimeFormat("zh-TW", { dateStyle: "long", timeZone: "Asia/Taipei" }).format(new Date(video.publishedAt));

  return (
    <VideoPageShell structuredData={structuredData}>
      <nav aria-label="麵包屑" className="mb-5 text-sm font-bold">
        <Link href="/videos" className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">
          影片放映室
        </Link>
        <span aria-hidden="true" className="mx-2">›</span>
        <Link href={`/videos#${video.series.id}`} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">
          {video.series.title}
        </Link>
      </nav>
      <article className={tall ? "grid gap-8 md:grid-cols-[340px_1fr] md:gap-12" : ""}>
        <VideoPlayer id={video.id} title={video.fullTitle} tall={tall} />
        <div className={tall ? "" : "mt-8"}>
          {video.label && <p className="font-black text-home-rust">{video.label}</p>}
          <h1 className="text-balance text-[1.75rem] font-black leading-tight sm:text-4xl">
            {/* 只在問號、驚嘆號後換行，不會把詞拆開 */}
            {video.title.split(/(?<=[？！])(?![？！])/).map((part) => (
              <span key={part} className="inline-block">
                {part}
              </span>
            ))}
          </h1>
          <p className="mt-2 text-sm font-bold text-home-ink/75">
            <time dateTime={video.publishedAt}>{date}</time>
            {video.seconds && <>・片長 {formatDuration(video.seconds)}</>}
          </p>
          <div className={`mt-6 ${!tall && video.chapters.length ? "grid gap-8 lg:grid-cols-[1fr_1.1fr]" : ""}`}>
            <div>
              <div className="space-y-4 text-lg leading-8">
                {video.paragraphs.map((paragraph) => (
                  <p key={paragraph} className="whitespace-pre-line">
                    {paragraph}
                  </p>
                ))}
              </div>
              <a
                href={`https://www.youtube.com/watch?v=${video.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className={`${pillClass("teal")} mt-6`}
              >
                到 YouTube 觀看
                <PillIcon tone="teal">
                  <YouTubeIcon className="h-5 w-5" />
                </PillIcon>
                <span className="sr-only">（另開新視窗）</span>
              </a>
            </div>
            {video.chapters.length > 0 && (
              <section aria-labelledby="chapters-heading" className="rounded-[1.875rem] bg-white p-4 sm:p-5">
                <h2 id="chapters-heading" className="mb-2 px-3 text-xl font-black">這集看什麼</h2>
                <ol>
                  {video.chapters.map((chapter) => (
                    <li key={chapter.start}>
                      <ChapterLink start={chapter.start}>
                        <span className="w-12 flex-shrink-0 text-sm font-black text-home-rust">{formatDuration(chapter.start)}</span>
                        {chapter.title}
                      </ChapterLink>
                    </li>
                  ))}
                </ol>
              </section>
            )}
          </div>
        </div>
      </article>
      {related.length > 0 && (
        <section aria-labelledby="related-heading" className="mt-16">
          <h2 id="related-heading" className="mb-6 text-2xl font-black sm:text-3xl">接著看</h2>
          <VideoGrid videos={related} tall={tall} />
        </section>
      )}
    </VideoPageShell>
  );
}
