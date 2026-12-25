"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import HeroWheel from "@/components/home/HeroWheel";
import type { HeroCard } from "@/lib/home-content";
import { trackHeroCardClick } from "@/lib/analytics";

function isExternal(href: string) {
  return href.startsWith("https://");
}

function HeroCardLink({ card, position, className, children }: {
  card: HeroCard;
  position: number;
  className: string;
  children: React.ReactNode;
}) {
  const onClick = () => trackHeroCardClick(card.id, position);

  if (isExternal(card.href)) {
    return (
      <a href={card.href} target="_blank" rel="noopener noreferrer" className={className} onClick={onClick}>
        {children}
      </a>
    );
  }
  return (
    <Link href={card.href} className={className} onClick={onClick}>
      {children}
    </Link>
  );
}

const arrowClass =
  "place-items-center rounded-full bg-white text-home-ink transition hover:bg-home-sun focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-home-coral";
/** 手機、平板：放在面板下排 */
const inlineArrowClass = `inline-grid h-11 w-11 lg:hidden ${arrowClass}`;
/** 桌機：放在面板兩側 */
const sideArrowClass = `absolute top-1/2 hidden h-14 w-14 -translate-y-1/2 shadow-[0_12px_18px_-6px_hsl(var(--home-ink)/0.5)] lg:grid ${arrowClass}`;

/** 手指水平滑動超過這個距離（px）才換頁 */
const SWIPE_DISTANCE = 40;

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const mql = window.matchMedia(reducedMotionQuery);
  mql.addEventListener("change", onChange);
  return () => mql.removeEventListener("change", onChange);
}

/** 使用者系統設定「減少動態效果」時，不自動輪播 */
function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(reducedMotionQuery).matches,
    () => false
  );
}

function subscribeVisibility(onChange: () => void) {
  document.addEventListener("visibilitychange", onChange);
  return () => document.removeEventListener("visibilitychange", onChange);
}

/** 分頁在背景時瀏覽器會停掉動畫，這時也要停止換頁，避免回來時一次補轉好幾圈 */
function usePageHidden() {
  return useSyncExternalStore(subscribeVisibility, () => document.hidden, () => false);
}

interface Props {
  cards: HeroCard[];
  /** 自動輪播間隔（秒），0 代表關閉 */
  autoplaySeconds: number;
}

/**
 * 精選卡片輪播：上方是會轉動換色的大圖，下方面板的文字淡入淡出。
 * 自動輪播時：滑鼠移入或鍵盤焦點在輪播內會暫停，也提供暫停／播放按鈕；
 * 系統開啟「減少動態效果」時不自動播放，也不轉動。
 */
export default function HeroFeatureCarousel({ cards, autoplaySeconds }: Props) {
  const [{ selected, turn }, setPosition] = useState({ selected: 0, turn: 0 });
  const [userPaused, setUserPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [keyboardFocused, setKeyboardFocused] = useState(false);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const interacting = hovered || keyboardFocused;
  const prefersReducedMotion = usePrefersReducedMotion();
  const pageHidden = usePageHidden();
  const total = cards.length;

  const autoplayAvailable = autoplaySeconds > 0 && total > 1 && !prefersReducedMotion;
  const autoplayRunning = autoplayAvailable && !userPaused && !interacting && !pageHidden;

  const goTo = (index: number) =>
    setPosition((current) => (index === current.selected ? current : { selected: index, turn: current.turn + 1 }));
  const step = (offset: number) =>
    setPosition((current) =>
      total > 1 ? { selected: (current.selected + offset + total) % total, turn: current.turn + 1 } : current
    );

  // 每次換到新的一張（手動或自動）都重新計時
  useEffect(() => {
    if (!autoplayRunning) return;
    const timer = window.setTimeout(
      () => setPosition((current) => ({ selected: (current.selected + 1) % total, turn: current.turn + 1 })),
      autoplaySeconds * 1000
    );
    return () => window.clearTimeout(timer);
  }, [autoplayRunning, autoplaySeconds, turn, total]);

  // 先載好其他卡片的圖，轉上來時才不會是空白
  useEffect(() => {
    for (const card of cards) {
      if (card.image) new Image().src = card.image;
    }
  }, [cards]);

  if (total === 0) return null;

  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="精選內容"
      className="mx-auto w-full max-w-[820px]"
      onKeyDown={(e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        step(e.key === "ArrowLeft" ? -1 : 1);
      }}
      onTouchStart={(e) => {
        touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }}
      onTouchEnd={(e) => {
        if (!touchStart.current) return;
        const dx = e.changedTouches[0].clientX - touchStart.current.x;
        const dy = e.changedTouches[0].clientY - touchStart.current.y;
        touchStart.current = null;
        if (Math.abs(dx) > SWIPE_DISTANCE && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
      }}
      // 只有滑鼠移入與鍵盤焦點會暫停；觸控點擊不暫停，避免手機上卡在暫停狀態
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setHovered(false)}
      onFocus={(e) => setKeyboardFocused(e.target.matches(":focus-visible"))}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setKeyboardFocused(false);
      }}
    >
      <HeroWheel card={cards[selected]} index={selected} turn={turn} reducedMotion={prefersReducedMotion} />

      <div className="relative z-10 -mx-3 -mt-[var(--hero-pivot)] sm:mx-0">
        <div className="rounded-[2rem] border-4 border-white bg-home-ink px-4 pb-1.5 pt-3.5 text-white shadow-[0_20px_30px_-8px_hsl(var(--home-ink)/0.6)] sm:px-6">
          {/* 所有卡片疊在同一格，面板高度固定，切換時不會跳動 */}
          <div className="grid">
            {cards.map((card, index) => {
              const isActive = index === selected;
              return (
                <article
                  key={card.id}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`第 ${index + 1} 張，共 ${total} 張：${card.title}`}
                  aria-hidden={!isActive}
                  inert={!isActive}
                  className={`col-start-1 row-start-1 flex flex-col gap-3 transition-opacity motion-reduce:transition-none sm:flex-row sm:items-center sm:gap-6 ${
                    isActive ? "opacity-100 delay-300 duration-500" : "opacity-0 duration-300"
                  }`}
                >
                  <div className="min-w-0 flex-1 text-left">
                    <div className="flex flex-col items-start gap-1.5 lg:flex-row lg:items-center lg:gap-3">
                      <span className="flex-shrink-0 rounded-full bg-home-sun px-3 py-0.5 text-xs font-black text-home-ink sm:text-sm">
                        {card.label}
                      </span>
                      <h3 className="line-clamp-2 text-base font-black leading-snug sm:text-lg lg:line-clamp-1">{card.title}</h3>
                    </div>
                    <p className="mt-1 line-clamp-2 text-sm leading-6 text-white/85">{card.description}</p>
                  </div>
                  <HeroCardLink
                    card={card}
                    position={index + 1}
                    className="mt-auto inline-flex min-h-12 items-center justify-center gap-1.5 rounded-full bg-home-sun px-6 py-2.5 text-base font-black text-home-ink transition-transform hover:scale-[1.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-home-ink sm:my-auto sm:flex-shrink-0"
                  >
                    {card.ctaLabel}
                    {isExternal(card.href) ? (
                      <ArrowUpRight className="h-4 w-4" strokeWidth={3} aria-hidden="true" />
                    ) : (
                      <ChevronRight className="h-4 w-4" strokeWidth={3} aria-hidden="true" />
                    )}
                    {isExternal(card.href) && <span className="sr-only">（另開新視窗）</span>}
                  </HeroCardLink>
                </article>
              );
            })}
          </div>

          {total > 1 && (
            <div className="mt-1 flex items-center justify-between gap-1">
              <div className="flex min-w-0 flex-1 items-center">
                {cards.map((card, index) => (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => goTo(index)}
                    aria-label={`顯示第 ${index + 1} 張：${card.title}`}
                    aria-current={index === selected ? "true" : undefined}
                    className="flex h-11 min-w-0 max-w-7 flex-1 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-home-sun lg:h-8"
                  >
                    <span
                      className={`block h-2 rounded-full transition-all ${index === selected ? "w-6 bg-home-sun" : "w-2 bg-white/50"}`}
                    />
                  </button>
                ))}
              </div>
              <div className="flex flex-shrink-0 items-center gap-1 sm:gap-2">
                {/* 自動輪播時不朗讀每次切換，避免干擾螢幕閱讀器 */}
                <span
                  className="whitespace-nowrap text-xs font-bold tabular-nums text-white/75 sm:px-1"
                  aria-live={autoplayRunning ? "off" : "polite"}
                >
                  {pad(selected + 1)} / {pad(total)}
                </span>
                {autoplayAvailable && (
                  <button
                    type="button"
                    onClick={() => setUserPaused((paused) => !paused)}
                    aria-label={userPaused ? "繼續自動輪播" : "暫停自動輪播"}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full text-white/80 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-home-sun lg:h-8 lg:w-8"
                  >
                    {userPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                  </button>
                )}
                <button type="button" onClick={() => step(-1)} aria-label="上一張" className={inlineArrowClass}>
                  <ChevronLeft className="h-5 w-5" strokeWidth={3} aria-hidden="true" />
                </button>
                <button type="button" onClick={() => step(1)} aria-label="下一張" className={inlineArrowClass}>
                  <ChevronRight className="h-5 w-5" strokeWidth={3} aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </div>

        {total > 1 && (
          <>
            <button type="button" onClick={() => step(-1)} aria-label="上一張" className={`${sideArrowClass} -left-[76px]`}>
              <ChevronLeft className="h-6 w-6" strokeWidth={3} aria-hidden="true" />
            </button>
            <button type="button" onClick={() => step(1)} aria-label="下一張" className={`${sideArrowClass} -right-[76px]`}>
              <ChevronRight className="h-6 w-6" strokeWidth={3} aria-hidden="true" />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
