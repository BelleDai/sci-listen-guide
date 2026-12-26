"use client";

import { ArrowUpRight } from "lucide-react";
import { PillIcon, pillClass } from "@/components/home/Pill";
import SectionEdge, { EDGE_SPACE } from "@/components/home/SectionEdge";
import SectionHeading from "@/components/home/SectionHeading";
import { BubblePattern } from "@/components/home/SectionPattern";
import Sticker from "@/components/home/Sticker";
import type { ExternalLink, LabItem } from "@/lib/home-content";
import { trackInteractiveLabClick, trackOutboundClick } from "@/lib/analytics";
import { LAB_SITE, withUtm } from "@/lib/site";

const POPULAR_LABS = [
  { id: "gasrise", emoji: "🌋", title: "火山為什麼會爆炸？", slug: "gasrise" },
  { id: "plates", emoji: "🏔️", title: "推一推板塊，山就長出來", slug: "plates" },
  { id: "dinotrack", emoji: "🦖", title: "恐龍腳印偵探", slug: "dinotrack" },
  { id: "coinhunt", emoji: "⚖️", title: "牛頓抓偽幣", slug: "coinhunt" },
  { id: "apollo", emoji: "🚀", title: "登月大冒險：阿波羅 11 號", slug: "apollo" },
  { id: "lightday", emoji: "🛰️", title: "一光日外的修理工", slug: "lightday" },
  { id: "chopsticks", emoji: "🥢", title: "用筷子夾火箭", slug: "chopsticks" },
  { id: "blackhole", emoji: "🕳️", title: "黑洞大逃脫", slug: "blackhole" },
] as const;

const gridColumns: Record<number, string> = {
  1: "sm:grid-cols-1",
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-2 lg:grid-cols-3",
  4: "sm:grid-cols-2 lg:grid-cols-4",
};

interface Props {
  labs: LabItem[];
  moreLink?: ExternalLink;
}

export default function InteractiveLabsSection({ labs, moreLink }: Props) {
  if (labs.length === 0) return null;

  return (
    <section
      id="explore"
      aria-labelledby="explore-heading"
      className={`relative isolate scroll-mt-16 bg-home-sun px-4 pt-16 text-home-ink sm:pt-24 ${EDGE_SPACE}`}
    >
      <SectionEdge shape="wave" className="text-home-sun" flip />
      <BubblePattern />
      <Sticker name="flask" className="-top-12 right-5 w-16 rotate-12 sm:-top-20 sm:right-[8%] sm:w-[118px]" />
      <div className="mx-auto w-full max-w-5xl">
        <div className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            id="explore-heading"
            eyebrow="INTERACTIVE LAB"
            tone="vivid"
            title="互動實驗室"
            description="邊聽 Podcast，邊動手玩科學"
          />
          {moreLink && (
            <a
              href={moreLink.href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackOutboundClick("kidsci_lab", "home_explore_section")}
              className={pillClass("ink")}
            >
              {moreLink.label}
              <span className="sr-only">（另開新視窗）</span>
              <PillIcon tone="ink"><ArrowUpRight className="h-5 w-5" strokeWidth={3} /></PillIcon>
            </a>
          )}
        </div>

        <ul className={`grid grid-cols-1 gap-6 ${gridColumns[labs.length] ?? gridColumns[4]}`}>
          {labs.map((lab, index) => (
            <li key={lab.id} className="min-w-0">
              <a
                href={lab.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackInteractiveLabClick(lab.id, lab.title, index + 1)}
                className="group flex h-full flex-col p-3 transition-transform hover:-translate-y-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-home-teal rounded-[1.875rem] bg-white shadow-[0_3px_3px_hsl(var(--home-ink)/0.12),0_24px_30px_-12px_hsl(var(--home-ink)/0.34)]"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[1.25rem] bg-home-navy">
                  {lab.coverImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={lab.coverImage}
                      alt={`${lab.title} 互動實驗封面`}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center" aria-hidden="true">
                      <div className="absolute h-32 w-32 rounded-full border border-white/25" />
                      <div className="absolute h-52 w-52 rounded-full border border-white/15" />
                      <span className="relative text-6xl transition duration-300 group-hover:scale-110">
                        {lab.emoji ?? "🔬"}
                      </span>
                    </div>
                  )}
                </div>
                <div className="flex flex-1 flex-col gap-2 px-3 pb-3 pt-4">
                  <h3 className="text-xl font-black leading-snug">{lab.title}</h3>
                  <p className="text-base font-medium leading-7 text-home-ink/90">{lab.description}</p>
                  <span className="mt-auto inline-flex items-center gap-1.5 pt-2 text-base font-black text-home-rust group-hover:text-home-teal">
                    開始探索
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    <span className="sr-only">（另開新視窗）</span>
                  </span>
                </div>
              </a>
            </li>
          ))}
        </ul>

        <div className="mt-8 rounded-[1.875rem] bg-white/60 p-5 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-lg font-black sm:text-xl">熱門實驗遊戲直達</h3>
            <a
              href={withUtm(`${LAB_SITE}catalog/`, "home_explore_section")}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackOutboundClick("kidsci_lab_catalog", "home_explore_section")}
              className="inline-flex min-h-11 items-center gap-1 rounded-full text-sm font-black text-home-rust hover:text-home-teal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-home-teal sm:text-base"
            >
              瀏覽完整 200+ 實驗目錄
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="sr-only">（另開新視窗）</span>
            </a>
          </div>
          <ul className="flex flex-wrap gap-2.5">
            {POPULAR_LABS.map((item, idx) => (
              <li key={item.id}>
                <a
                  href={withUtm(`${LAB_SITE}${item.slug}/`, "home_explore_section")}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackInteractiveLabClick(item.id, item.title, labs.length + idx + 1)}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-sm font-bold shadow-[0_8px_12px_-5px_hsl(var(--home-ink)/0.35)] transition-transform hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-home-teal sm:text-base"
                >
                  <span aria-hidden="true">{item.emoji}</span>
                  {item.title}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
