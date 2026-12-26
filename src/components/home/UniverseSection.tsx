"use client";

import { ArrowUpRight } from "lucide-react";
import { PillIcon, pillClass } from "@/components/home/Pill";
import SectionEdge, { EDGE_SPACE } from "@/components/home/SectionEdge";
import SectionHeading from "@/components/home/SectionHeading";
import { OrbitPattern } from "@/components/home/SectionPattern";
import Sticker from "@/components/home/Sticker";
import type { UniverseGroup } from "@/lib/universe";
import { trackOutboundClick, trackUniverseClick } from "@/lib/analytics";

const SOURCE = "home_universe_section";

const stepColors = ["bg-home-coral", "bg-home-sun", "bg-white"];
const steps = ["坐火箭選一座主題島", "每位居民都是一集科學故事", "點隊長聽短介紹，或按 Podcast 播放鍵聽完整故事"];

interface Props {
  groups: UniverseGroup[];
  /** 宇宙群島首頁與各島的連結（已含 utm），由 server 端的 universeLink() 產生 */
  links: { home: string; isles: Record<string, string> };
}

function track(target: string) {
  trackOutboundClick("universe", SOURCE);
  trackUniverseClick(target, SOURCE);
}

export default function UniverseSection({ groups, links }: Props) {
  const islandCount = groups.reduce((n, g) => n + g.islands.length, 0);
  const episodeCount = groups.reduce((n, g) => n + g.islands.reduce((m, i) => m + i.episodes, 0), 0);

  return (
    <section
      id="universe"
      aria-labelledby="universe-heading"
      className={`relative isolate scroll-mt-16 bg-home-navy px-4 pt-16 text-white sm:pt-24 ${EDGE_SPACE}`}
    >
      <SectionEdge shape="arc" className="text-home-navy" />
      <OrbitPattern />
      <div className="mx-auto w-full max-w-5xl">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-14">
          <div className="min-w-0">
            <SectionHeading
              id="universe-heading"
              eyebrow="UNIVERSE ISLES"
              title="宇宙群島"
              tone="dark"
              description={`一張地圖，看見所有科學主題！${islandCount} 座浮空島、${episodeCount} 集故事，每座島代表一個主題。`}
            />
            <ol className="mt-6 space-y-3">
              {steps.map((step, index) => (
                <li key={step} className="flex items-center gap-3.5 text-base font-bold leading-6 sm:text-lg">
                  <span className={`grid h-9 w-9 flex-shrink-0 place-items-center rounded-full text-base font-black text-home-ink ${stepColors[index]}`}>
                    {index + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
            <a
              href={links.home}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track("home")}
              className={`mt-9 ${pillClass("sun")}`}
            >
              🚀 進入宇宙群島
              <span className="sr-only">（另開新視窗）</span>
              <PillIcon tone="sun"><ArrowUpRight className="h-5 w-5" strokeWidth={3} /></PillIcon>
            </a>
          </div>

          <div className="relative">
            <a
              href={links.home}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track("home")}
              className="group block rotate-2 overflow-hidden rounded-[2rem] border-[10px] border-white shadow-[0_30px_36px_-14px_rgba(5,15,40,0.7)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-home-coral"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/home/universe/map.webp"
                alt="宇宙群島地圖：動物、遠古、科學、科技、太空等主題浮空島"
                loading="lazy"
                decoding="async"
                className="w-full transition duration-300 group-hover:scale-[1.02]"
              />
              <span className="sr-only">（另開新視窗）</span>
            </a>
            <Sticker name="dino" className="-bottom-12 -left-2 w-28 -rotate-6 sm:-bottom-16 sm:-left-8 sm:w-44 xl:-left-16" />
            <Sticker name="compass" className="-right-1 -top-8 w-24 rotate-12 sm:-top-11 sm:w-32 xl:-right-7" />
          </div>
        </div>

        <div className="mt-20 space-y-5">
          {groups.map((group) => (
            <div key={group.id} className="flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-4">
              <h3 className="flex-shrink-0 pt-2 text-base font-black sm:w-32 sm:text-lg">
                <span aria-hidden="true">{group.emoji} </span>
                {group.name}
              </h3>
              <ul className="flex flex-wrap gap-2.5">
                {group.islands.map((isle) => (
                  <li key={isle.id}>
                    <a
                      href={links.isles[isle.id]}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => track(isle.id)}
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-white py-1.5 pl-3.5 pr-2 text-sm font-bold text-home-ink shadow-[0_9px_12px_-4px_rgba(5,15,40,0.5)] transition-transform hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-home-coral sm:text-base"
                    >
                      <span aria-hidden="true">{isle.emoji}</span>
                      {isle.name}
                      <span className="min-w-7 rounded-full bg-home-sun px-2 py-0.5 text-center text-xs font-black sm:text-sm">
                        {isle.episodes}
                        <span className="sr-only"> 集</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
