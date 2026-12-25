"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { HeroCard } from "@/lib/home-content";

/** 每張卡片的半圓底色，依序循環（相鄰兩張顏色一定不同） */
const DISC_COLORS = ["bg-home-sun", "bg-home-coral", "bg-home-aqua", "bg-home-lilac", "bg-home-peach"];

/** 舊的往右轉下去、新的從左邊轉上來；兩個半圓同速，轉動時剛好拼成一個雙色圓 */
const TURN = { duration: 1.1, ease: [0.65, 0, 0.25, 1] as const };

interface Props {
  card: HeroCard;
  index: number;
  /** 每換一張就加 1；同一張卡片再次出現時也會重新轉動 */
  turn: number;
  reducedMotion: boolean;
}

/**
 * 主視覺的大圖轉盤。轉軸在文字面板後方，超過轉軸以下的部分會被裁掉，
 * 看起來就像圖片連同背後的半圓一起轉到面板底下。
 */
export default function HeroWheel({ card, index, turn, reducedMotion }: Props) {
  return (
    <div className="home-hero-stage relative">
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-full hidden aspect-square w-[calc(var(--hero-disc)*2+24px)] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white/25 lg:block"
      />
      <div className="absolute inset-0 [clip-path:inset(-100vh_-100vw_0_-100vw)]">
        <AnimatePresence initial={false}>
          <motion.div
            key={turn}
            className="absolute inset-0 flex origin-bottom items-end justify-center will-change-transform"
            initial={{ rotate: reducedMotion ? 0 : -180 }}
            animate={{ rotate: 0 }}
            exit={{ rotate: reducedMotion ? 0 : 180 }}
            transition={reducedMotion ? { duration: 0 } : TURN}
          >
            <div
              aria-hidden="true"
              className={`home-hero-rays absolute bottom-0 left-1/2 h-[var(--hero-disc)] w-[calc(var(--hero-disc)*2)] -translate-x-1/2 rounded-t-full ${DISC_COLORS[index % DISC_COLORS.length]}`}
            />
            <WheelImage card={card} eager={turn === 0} />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

const imageClass =
  "relative mb-[calc(var(--hero-pivot)-10px)] rounded-[1.75rem] border-8 border-white shadow-[0_18px_30px_-8px_hsl(var(--home-ink)/0.55)]";

/** 依圖片原本的比例顯示，不裁切；沒有圖片時顯示 emoji */
function WheelImage({ card, eager }: { card: HeroCard; eager: boolean }) {
  if (!card.image) {
    return (
      <span aria-hidden="true" className={`grid aspect-square place-items-center h-[var(--hero-image)] bg-home-cream text-8xl ${imageClass}`}>
        {card.emoji ?? "✦"}
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={card.image}
      alt={card.imageAlt || card.title}
      draggable={false}
      fetchPriority={eager ? "high" : undefined}
      decoding="async"
      className={`h-auto max-h-[var(--hero-image)] w-auto max-w-[72vw] bg-home-cream lg:h-[var(--hero-image)] ${imageClass}`}
    />
  );
}
