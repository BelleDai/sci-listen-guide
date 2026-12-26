import Link from "next/link";
import { Check, ChevronRight, Compass, Headphones } from "lucide-react";
import HeroFeatureCarousel from "@/components/home/HeroFeatureCarousel";
import { PillIcon, pillClass } from "@/components/home/Pill";
import Sticker from "@/components/home/Sticker";
import type { HeroCard, HeroContent } from "@/lib/home-content";

interface Props {
  content: HeroContent;
  cards: HeroCard[];
}

/** 標題每個字的微幅歪斜（角度、上下位移 px），做出貼紙感 */
const TILTS = [
  [-3, 2], [2, -3], [-1, 3], [0, 0], [2, -2], [-2, 3], [1, -3], [0, 0], [-2, 2], [2, -2], [-2, 2],
];

function StickerTitle({ text, highlight }: { text: string; highlight: string[] }) {
  // 以「、」切成片語，片語內不換行，只在頓號後換行（避免「玩／中學」被拆開）
  const phrases = text.split(/(?<=、)/);
  const offsets = phrases.map((_, i) => phrases.slice(0, i).join("").length);

  return phrases.map((phrase, phraseIndex) => (
    <span key={phrase} className="inline-block whitespace-nowrap" aria-hidden="true">
      {Array.from(phrase).map((char, i) => {
        const [rotate, y] = char === "、" ? [0, 0] : TILTS[(offsets[phraseIndex] + i) % TILTS.length];
        return (
          <span
            key={i}
            className={`inline-block ${highlight.includes(char) ? "text-home-sun" : ""}`}
            style={{ transform: `translateY(${y}px) rotate(${rotate}deg)` }}
          >
            {char}
          </span>
        );
      })}
    </span>
  ));
}

export default function HeroSection({ content, cards }: Props) {
  const highlight = [content.taglineHighlight ?? []].flat();

  return (
    <section
      id="top"
      aria-labelledby="hero-heading"
      className="home-hero relative isolate scroll-mt-20 overflow-hidden bg-home-teal px-4 pb-16 pt-5 text-white sm:pb-28 lg:pt-3"
    >
      <Sticker name="rocket" className="left-[4%] top-[9%] hidden w-[9vw] max-w-[136px] -rotate-[14deg] lg:block" />
      <Sticker name="saturn" className="right-[3%] top-[12%] hidden w-[12vw] max-w-[190px] rotate-[10deg] lg:block" />
      <Sticker name="jelly" className="bottom-[34%] left-[7%] hidden w-[8vw] max-w-[116px] -rotate-12 lg:block" />
      <Sticker name="balloons" className="bottom-[36%] right-[7%] hidden w-[8vw] max-w-[120px] rotate-[10deg] lg:block" />

      <div className="relative z-20 mx-auto max-w-6xl text-center">
        {content.eyebrow && (
          <p className="mb-4 inline-flex items-center rounded-full bg-white px-4 py-1.5 text-sm font-black text-home-ink">
            {content.eyebrow}
          </p>
        )}

        <h1
          id="hero-heading"
          aria-label={content.tagline}
          className="text-[clamp(2.75rem,8.4vw,5rem)] font-black leading-[1.1] lg:text-[clamp(3rem,min(6vw,10svh),5.75rem)] [text-shadow:0_5px_0_rgba(3,40,44,0.5)]"
        >
          <StickerTitle text={content.tagline} highlight={highlight} />
        </h1>

        <p className="mx-auto mt-3 max-w-[640px] text-base font-bold leading-7 sm:text-lg lg:mt-2 lg:max-w-none">{content.intro}</p>

        {content.showCtas && (
          <div className="mt-7 flex flex-wrap items-center justify-center gap-5">
            <Link href={content.primaryCta.href} className={pillClass("sun")}>
              <span className="inline-flex items-center gap-2">
                <Headphones className="h-5 w-5" aria-hidden="true" />
                {content.primaryCta.label}
              </span>
              <PillIcon tone="sun"><ChevronRight className="h-5 w-5" /></PillIcon>
            </Link>
            <Link href={content.secondaryCta.href} className={pillClass("ink")}>
              <span className="inline-flex items-center gap-2">
                <Compass className="h-5 w-5" aria-hidden="true" />
                {content.secondaryCta.label}
              </span>
              <PillIcon tone="ink"><ChevronRight className="h-5 w-5" /></PillIcon>
            </Link>
          </div>
        )}
      </div>

      <div className="relative z-10 mt-3">
        <HeroFeatureCarousel cards={cards} autoplaySeconds={content.autoplaySeconds} />
      </div>

      {content.highlights.length > 0 && (
        <ul className="relative z-10 mt-6 flex flex-wrap justify-center gap-3 text-sm font-black text-home-ink sm:gap-5 sm:text-base lg:mt-4">
          {content.highlights.map((item, index) => (
            <li
              key={item}
              className={`inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 shadow-[0_6px_10px_-2px_hsl(var(--home-ink)/0.35)] ${
                index % 2 === 0 ? "-rotate-1" : "rotate-1"
              }`}
            >
              <Check className="h-4 w-4 text-home-teal" strokeWidth={3.5} aria-hidden="true" />
              {item}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
