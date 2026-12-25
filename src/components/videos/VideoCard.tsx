import Link from "next/link";
import { formatDuration, type Video } from "@/lib/videos";

/** 影片列表的卡片，連到站內影片頁 */
export default function VideoCard({ video, heading: Heading = "h3" }: { video: Video; heading?: "h2" | "h3" }) {
  const tall = video.series.format === "tall";
  const meta = [video.label, video.seconds && formatDuration(video.seconds)].filter(Boolean).join("・");
  return (
    <Link
      href={video.path}
      className="group flex h-full flex-col rounded-[1.625rem] bg-white p-2 text-home-ink shadow-[0_16px_24px_-14px_hsl(var(--home-ink)/0.5)] transition-transform hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-home-coral"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`https://i.ytimg.com/vi_webp/${video.id}/${tall ? "oar2" : "sddefault"}.webp`}
        alt=""
        loading="lazy"
        decoding="async"
        className={`w-full rounded-[1.25rem] bg-home-night object-cover ${tall ? "aspect-[4/5]" : "aspect-video"}`}
      />
      <span className="block px-2 pb-2 pt-3">
        {meta && <span className="block text-sm font-black text-home-rust">{meta}</span>}
        <Heading className="mt-0.5 text-base font-black leading-snug sm:text-lg">{video.title}</Heading>
        <span className="mt-1.5 line-clamp-3 text-sm leading-6 text-home-ink/80">{video.summary}</span>
      </span>
    </Link>
  );
}

export function VideoGrid({ videos, tall, heading }: { videos: Video[]; tall: boolean; heading?: "h2" | "h3" }) {
  return (
    <ul className={`grid gap-4 sm:gap-5 ${tall ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4" : "sm:grid-cols-2 lg:grid-cols-3"}`}>
      {videos.map((video) => (
        <li key={video.id}>
          <VideoCard video={video} heading={heading} />
        </li>
      ))}
    </ul>
  );
}
