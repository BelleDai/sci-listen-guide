"use client";

import Link from "next/link";
import { BookOpen, FlaskConical, Orbit, Radio } from "lucide-react";
import { AppleIcon, SpotifyIcon } from "@/components/home/PlatformIcons";
import Sticker from "@/components/home/Sticker";
import type { EpisodeLinks } from "@/types/episode-links";
import type { PodcastListItem } from "@/types/podcast-list";
import { withUtm } from "@/lib/site";
import { trackOutboundClick, trackPodcastEpisodeClick } from "@/lib/analytics";
import {
  formatPodcastDate,
  formatPodcastDuration,
  getPodcastDisplayTitle,
  getPodcastEpisodeLabel,
} from "@/lib/podcast";

type ListenLink = { platform: string; label: string; href: string; className: string; icon: React.ReactNode };

function getListenLinks(episode: PodcastListItem): ListenLink[] {
  const links: ListenLink[] = [];
  if (episode.applePodcastLink) {
    links.push({
      platform: "apple_podcasts",
      label: "Apple Podcasts",
      href: episode.applePodcastLink,
      className: "bg-[#7224d8] hover:bg-[#8236e8]",
      icon: <AppleIcon className="h-4 w-4" />,
    });
  }
  if (episode.spotifyLink) {
    links.push({
      platform: "spotify",
      label: "Spotify",
      href: episode.spotifyLink,
      className: "bg-[#117a3d] hover:bg-[#15904a]",
      icon: <SpotifyIcon className="h-4 w-4" />,
    });
  }
  if (links.length === 0 && episode.firstoryLink) {
    links.push({
      platform: "firstory",
      label: "前往收聽",
      href: episode.firstoryLink,
      className: "bg-[#b4441c] hover:bg-[#c9531f]",
      icon: <Radio className="h-4 w-4" aria-hidden="true" />,
    });
  }
  return links;
}

/** 科普伴讀／實驗遊戲／宇宙群島按鈕；最新一集在深藍卡片上，其餘在白色卡片上 */
const siteLinkClass = (featured: boolean) =>
  `inline-flex min-h-10 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 sm:text-sm ${
    featured
      ? "bg-white/15 text-white hover:bg-white/25 focus-visible:ring-white"
      : "bg-home-mist text-home-ink hover:bg-home-aqua focus-visible:ring-home-teal"
  }`;

interface Props {
  episode: PodcastListItem;
  guideId?: string;
  /** 這一集在宇宙群島的單集頁、搭配的實驗遊戲（沒有就不顯示按鈕） */
  links?: EpisodeLinks;
  source: "home_latest" | "home_search";
  variant?: "featured" | "compact";
}

export default function PodcastEpisodeCard({ episode, guideId, links, source, variant = "compact" }: Props) {
  const episodeLabel = getPodcastEpisodeLabel(episode.title);
  const displayTitle = getPodcastDisplayTitle(episode.title);
  const meta = [formatPodcastDate(episode.pubDate, source === "home_search"), formatPodcastDuration(episode.duration)]
    .filter(Boolean)
    .join(" · ");
  const listenLinks = getListenLinks(episode);
  const featured = variant === "featured";

  return (
    <article
      className={`relative flex ${
        featured
          ? "flex-col gap-5 rounded-[2.25rem] bg-home-navy p-5 text-white shadow-[0_26px_34px_-14px_hsl(var(--home-ink)/0.5)] sm:flex-row sm:items-center sm:gap-9 sm:p-8"
          : "gap-4 rounded-3xl bg-white p-3.5 text-home-ink shadow-[0_18px_26px_-14px_hsl(var(--home-ink)/0.4)] sm:p-4"
      }`}
    >
      <div
        className={`flex-shrink-0 overflow-hidden bg-home-mist ${
          featured
            ? "aspect-square w-full max-w-[260px] -rotate-3 self-center rounded-[1.75rem] border-8 border-white shadow-[0_20px_26px_-8px_rgba(0,0,0,0.5)] sm:w-52 lg:w-64"
            : "h-24 w-24 self-start rounded-2xl sm:h-28 sm:w-28"
        }`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={episode.imageUrl}
          alt={`${displayTitle} 單集封面`}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
        <div className="min-w-0">
          {featured && (
            <span className="mb-3 inline-flex -rotate-2 rounded-full bg-home-sun px-4 py-1.5 text-sm font-black text-home-ink ring-[3px] ring-white">
              ✦ 最新上架
            </span>
          )}
          <p className={`text-sm font-medium ${featured ? "text-white/90 sm:text-base" : "text-home-ink/80"}`}>
            {episodeLabel && <span className={`mr-2 font-black ${featured ? "text-home-sun" : "text-home-rust"}`}>{episodeLabel}</span>}
            {meta}
          </p>
          <h3
            className={`mt-1 font-black ${
              featured ? "text-2xl leading-tight sm:text-3xl" : "line-clamp-2 text-base leading-snug sm:text-lg"
            }`}
          >
            {displayTitle}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {listenLinks.map((link) => (
            <a
              key={link.platform}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`在 ${link.label} 收聽「${displayTitle}」（另開新視窗）`}
              onClick={() => {
                trackOutboundClick(link.platform, source);
                trackPodcastEpisodeClick({
                  episodeId: episode.id,
                  episodeTitle: episode.title,
                  platform: link.platform,
                  source,
                });
              }}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-home-coral sm:text-sm ${link.className}`}
            >
              {link.icon}
              {link.platform === "apple_podcasts" ? "Podcasts" : link.label}
            </a>
          ))}
          {guideId && (
            <Link
              href={`/guide/${guideId}`}
              className={siteLinkClass(featured)}
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              科普伴讀
            </Link>
          )}
          {links?.lab && (
            <a
              href={withUtm(links.lab.url, "episode_card")}
              aria-label={`玩「${displayTitle}」的實驗遊戲：${links.lab.title}`}
              title={links.lab.title}
              onClick={() =>
                trackPodcastEpisodeClick({ episodeId: episode.id, episodeTitle: episode.title, platform: "lab", source })
              }
              className={siteLinkClass(featured)}
            >
              <FlaskConical className="h-4 w-4" aria-hidden="true" />
              玩實驗
            </a>
          )}
          {links?.universe && (
            <a
              href={withUtm(links.universe, "episode_card")}
              aria-label={`到宇宙群島看「${displayTitle}」`}
              onClick={() =>
                trackPodcastEpisodeClick({ episodeId: episode.id, episodeTitle: episode.title, platform: "universe", source })
              }
              className={siteLinkClass(featured)}
            >
              <Orbit className="h-4 w-4" aria-hidden="true" />
              宇宙群島
            </a>
          )}
        </div>
      </div>
      {featured && <Sticker name="chest" className="-bottom-6 -right-3 hidden w-36 rotate-6 md:block lg:-right-9 lg:w-44" />}
    </article>
  );
}
