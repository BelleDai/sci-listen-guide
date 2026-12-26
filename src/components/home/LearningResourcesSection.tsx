"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { BookOpen, ChevronRight, Gamepad2 } from "lucide-react";
import SectionEdge, { EDGE_SPACE } from "@/components/home/SectionEdge";
import SectionHeading from "@/components/home/SectionHeading";
import { ContourPattern } from "@/components/home/SectionPattern";
import Sticker from "@/components/home/Sticker";
import { GAME_METADATA } from "@/components/games/core/gameMetadata";
import type { EpisodeQuizGameId } from "@/components/games/core/episodeQuizzes";
import { getTaipeiDateKey, pickDaily } from "@/lib/daily-pick";
import { getGuideEpisodeLabel, getPodcastDisplayTitle } from "@/lib/podcast";
import { trackLearningResourceClick } from "@/lib/analytics";

export type ResourceGuide = { id: string; title: string; cover: string };
export type ResourceGameStage = { id: string; name: string; emoji: string };
export type ResourceGameGroup = { gameId: EpisodeQuizGameId; stages: ResourceGameStage[] };

const DAILY_GUIDE_COUNT = 3;

/** 三種遊戲各一個圖示底色 */
const GAME_BADGE_COLORS: Record<EpisodeQuizGameId, string> = {
  "colorful-balloons": "bg-home-coral",
  "golden-coins": "bg-home-sun",
  "treasure-hunter": "bg-home-aqua",
};

const cardClass =
  "group flex h-full rounded-[1.875rem] bg-white shadow-[0_3px_3px_hsl(var(--home-ink)/0.12),0_24px_30px_-12px_hsl(var(--home-ink)/0.34)] transition-transform hover:-translate-y-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-home-teal";
const moreLinkClass =
  "inline-flex min-h-11 items-center gap-1 rounded-full bg-home-ink px-5 text-sm font-black text-white transition-colors hover:bg-home-teal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-home-teal focus-visible:ring-offset-2 sm:text-base";

const noopSubscribe = () => () => {};

/** 只在瀏覽器取得台北日期；伺服器端（build）回傳 null，先顯示骨架避免 hydration 不一致 */
function useTaipeiDateKey(): string | null {
  return useSyncExternalStore(noopSubscribe, () => getTaipeiDateKey(), () => null);
}

function SkeletonCards({ className }: { className: string }) {
  return (
    <>
      {Array.from({ length: 3 }, (_, index) => (
        <li key={index} className={`animate-pulse rounded-[1.875rem] bg-white/60 ${className}`} aria-hidden="true" />
      ))}
    </>
  );
}

interface Props {
  guides: ResourceGuide[];
  gameGroups: ResourceGameGroup[];
}

export default function LearningResourcesSection({ guides, gameGroups }: Props) {
  const dateKey = useTaipeiDateKey();
  const dailyGuides = dateKey ? pickDaily(guides, DAILY_GUIDE_COUNT, `guides:${dateKey}`) : [];
  const dailyStages = dateKey
    ? gameGroups.flatMap(({ gameId, stages }) =>
        pickDaily(stages, 1, `games:${gameId}:${dateKey}`).map((stage) => ({ ...stage, gameId }))
      )
    : [];

  return (
    <section
      id="resources"
      aria-labelledby="resources-heading"
      className={`relative isolate scroll-mt-16 bg-home-lagoon px-4 pt-16 text-home-ink sm:pt-24 ${EDGE_SPACE}`}
    >
      <SectionEdge shape="wave" className="text-home-lagoon" />
      <ContourPattern />
      <Sticker name="balloons" className="-top-10 right-5 w-20 rotate-6 sm:-top-16 sm:right-[7%] sm:w-36" />
      <div className="mx-auto w-full max-w-5xl">
        <SectionHeading
          id="resources-heading"
          eyebrow="KEEP EXPLORING"
          tone="vivid"
          title="更多親子學習資源"
          description="好奇心不只停在聽完：讀一篇科普伴讀、闖一關科學遊戲，讓知識繼續發芽。"
          className="mb-10 max-w-2xl"
        />

        {/* 科普伴讀：每天固定隨機 3 篇 */}
        <div className="mb-14">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-xl font-black sm:text-2xl">
              <BookOpen className="h-6 w-6 text-home-teal" aria-hidden="true" />
              今日科普伴讀
            </h3>
            <Link
              href="/guide"
              className={moreLinkClass}
            >
              瀏覽全部伴讀
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <ul className="grid grid-cols-1 gap-5 sm:grid-cols-3 lg:gap-6">
            {dailyGuides.length === 0 ? (
              <SkeletonCards className="h-28 sm:h-72" />
            ) : (
              dailyGuides.map((guide, index) => {
                const label = getGuideEpisodeLabel(guide.id);
                return (
                  <li key={guide.id} className="min-w-0">
                    <Link
                      href={`/guide/${guide.id}`}
                      onClick={() => trackLearningResourceClick("guide", guide.id, index + 1)}
                      className={`${cardClass} p-3 sm:flex-col`}
                    >
                      <div className="aspect-square w-28 flex-shrink-0 self-start overflow-hidden rounded-[1.25rem] bg-home-mist sm:aspect-[4/3] sm:w-full">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={guide.cover}
                          alt={`${getPodcastDisplayTitle(guide.title)} 科普伴讀封面`}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                        />
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col gap-1.5 px-3 py-1 sm:pb-3 sm:pt-4">
                        {label && <span className="text-sm font-black text-home-rust">{label}</span>}
                        <span className="line-clamp-2 text-base font-black leading-snug sm:text-lg">
                          {getPodcastDisplayTitle(guide.title)}
                        </span>
                        <span className="mt-auto inline-flex items-center gap-1 pt-1 text-base font-black text-home-teal group-hover:text-home-rust">
                          開始閱讀
                          <ChevronRight className="h-4 w-4" aria-hidden="true" />
                        </span>
                      </div>
                    </Link>
                  </li>
                );
              })
            )}
          </ul>
        </div>

        {/* 遊戲基地：三種遊戲各一關 */}
        <div>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-xl font-black sm:text-2xl">
              <Gamepad2 className="h-6 w-6 text-home-teal" aria-hidden="true" />
              今日挑戰關卡
            </h3>
            <Link
              href="/games"
              className={moreLinkClass}
            >
              前往遊戲基地
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <ul className="grid grid-cols-1 gap-5 sm:grid-cols-3 lg:gap-6">
            {dailyStages.length === 0 ? (
              <SkeletonCards className="h-40" />
            ) : (
              dailyStages.map((stage, index) => {
                const meta = GAME_METADATA[stage.gameId];
                return (
                  <li key={stage.id} className="min-w-0">
                    <Link
                      href={`/games/${stage.id}`}
                      onClick={() => trackLearningResourceClick("game", stage.id, index + 1)}
                      className={`${cardClass} flex-col gap-3.5 p-5`}
                    >
                      <span className="flex items-center gap-3">
                        <span
                          className={`grid h-14 w-14 flex-shrink-0 place-items-center rounded-full text-3xl shadow-[inset_0_-5px_8px_hsl(var(--home-ink)/0.14)] ${GAME_BADGE_COLORS[stage.gameId]}`}
                          aria-hidden="true"
                        >
                          {meta.emoji}
                        </span>
                        <span className="text-base font-black">{meta.label}</span>
                      </span>
                      <span className="min-w-0">
                        <span className="line-clamp-2 block text-lg font-bold leading-snug">
                          <span aria-hidden="true">{stage.emoji} </span>
                          {stage.name}
                        </span>
                      </span>
                      <span className="mt-auto inline-flex items-center gap-1 text-base font-black text-home-teal group-hover:text-home-rust">
                        開始挑戰
                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </Link>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      </div>
    </section>
  );
}
