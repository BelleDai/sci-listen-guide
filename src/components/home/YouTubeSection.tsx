"use client";

import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import Link from "next/link";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play, X } from "lucide-react";
import { PillIcon, pillClass } from "@/components/home/Pill";
import { YouTubeIcon } from "@/components/home/PlatformIcons";
import SectionEdge, { EDGE_SPACE } from "@/components/home/SectionEdge";
import SectionHeading from "@/components/home/SectionHeading";
import { StrataPattern } from "@/components/home/SectionPattern";
import YouTubeTv from "@/components/home/YouTubeTv";
import { usePageHidden, usePrefersReducedMotion } from "@/components/home/autoplay-hooks";
import type { YouTubeContent, YouTubeShelf as ShelfSettings } from "@/lib/home-content";
import { trackOutboundClick, trackYouTubeVideoPlay } from "@/lib/analytics";

const SOURCE = "home_youtube_section";

/** 卡片與播放視窗需要的影片資料 */
export interface YouTubeVideo {
  youtubeId: string;
  title: string;
  /** 系列與集數，例如「恐龍時光大冒險 D1」 */
  label?: string;
  /** 例如 13:24 */
  duration?: string;
}

type YouTubeShelf = ShelfSettings & { videos: YouTubeVideo[] };

/** 每隔多久移動一部影片 */
const MOVE_INTERVAL_MS = 3600;
/** 手指滑動後，停這麼久才繼續自動移動 */
const TOUCH_REST_MS = 5000;
/** 首尾相接的循環需要多份相同的影片，才能在超寬螢幕上也不露出空白 */
const COPIES = 4;

const PLAYER_ORIGIN = "https://www.youtube-nocookie.com";
const YOUTUBE_ORIGINS = [PLAYER_ORIGIN, "https://www.youtube.com"];
const YT_STATE_ENDED = 0;

// 隱私加強模式；只在使用者點擊後才載入，因此 autoplay=1 不會在進站時自動播放。
// enablejsapi + origin 讓播放器以 postMessage 回報播放狀態（用來偵測播完）
const embedUrl = (youtubeId: string) =>
  `${PLAYER_ORIGIN}/embed/${youtubeId}?autoplay=1&playsinline=1&rel=0&enablejsapi=1&origin=${encodeURIComponent(
    window.location.origin
  )}`;

/**
 * 監聽嵌入播放器「播放結束」。直接使用 YouTube 播放器的 postMessage 協定，
 * 不必另外載入 youtube.com 的 IFrame API 腳本。
 */
function useYouTubeEnded(iframeRef: RefObject<HTMLIFrameElement | null>, videoKey: string, onEnded: () => void) {
  const onEndedRef = useRef(onEnded);
  useEffect(() => {
    onEndedRef.current = onEnded;
  });

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;

    let connected = false;
    let ended = false;
    // 播放器準備好之前訊息可能遺失，因此持續送出 listening 直到收到回應
    const listen = () =>
      iframe.contentWindow?.postMessage(JSON.stringify({ event: "listening", id: videoKey, channel: "widget" }), PLAYER_ORIGIN);
    const timer = window.setInterval(() => (connected ? window.clearInterval(timer) : listen()), 500);

    const handleMessage = (event: MessageEvent) => {
      if (event.source !== iframe.contentWindow || !YOUTUBE_ORIGINS.includes(event.origin)) return;
      connected = true;
      let data: { event?: string; info?: unknown };
      try {
        data = typeof event.data === "string" ? JSON.parse(event.data) : event.data;
      } catch {
        return;
      }
      const state =
        data?.event === "onStateChange"
          ? data.info
          : data?.event === "infoDelivery"
            ? (data.info as { playerState?: number } | undefined)?.playerState
            : undefined;
      if (state === YT_STATE_ENDED && !ended) {
        ended = true;
        onEndedRef.current();
      }
    };

    window.addEventListener("message", handleMessage);
    iframe.addEventListener("load", listen);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("message", handleMessage);
      iframe.removeEventListener("load", listen);
    };
  }, [iframeRef, videoKey]);
}

/** 短片標題多半是「問題？補充說明」，卡片上只放前面的問題，完整標題在播放視窗 */
const headline = (title: string) => title.match(/^[^？]+？/)?.[0] ?? title;

const roundButton =
  "grid h-12 w-12 flex-shrink-0 place-items-center rounded-full bg-white text-home-ink transition hover:scale-105 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-home-coral disabled:pointer-events-none disabled:opacity-35";

function Thumbnail({ video, format }: { video: YouTubeVideo; format: YouTubeShelf["format"] }) {
  const [fallback, setFallback] = useState(false);
  const file = format === "tall" ? "oar2" : "sddefault";
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={
        fallback
          ? `https://i.ytimg.com/vi/${video.youtubeId}/hqdefault.jpg`
          : `https://i.ytimg.com/vi_webp/${video.youtubeId}/${file}.webp`
      }
      alt=""
      loading="lazy"
      decoding="async"
      // 沒有這個尺寸時，YouTube 會回傳寬 120 的灰色預設圖，而不是載入失敗
      onLoad={(event) => event.currentTarget.naturalWidth <= 120 && setFallback(true)}
      onError={() => setFallback(true)}
      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
    />
  );
}

interface VideoCardProps {
  id?: string;
  video: YouTubeVideo;
  format: YouTubeShelf["format"];
  isNewest: boolean;
  /** 循環用的複本：滑鼠、手指可以點，但鍵盤與報讀軟體只會遇到本尊 */
  isCopy: boolean;
  onPlay: () => void;
}

function VideoCard({ id, video, format, isNewest, isCopy, onPlay }: VideoCardProps) {
  const tall = format === "tall";
  const meta = [video.label, video.duration].filter(Boolean).join("・");
  return (
    <button
      id={id}
      type="button"
      tabIndex={isCopy ? -1 : undefined}
      onClick={onPlay}
      className={`group block w-full rounded-[1.75rem] text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-home-coral ${
        tall ? "" : "pb-2"
      }`}
    >
      <span className="sr-only">播放影片：</span>
      <span
        className={`relative block overflow-hidden rounded-[1.625rem] border-[7px] border-white bg-home-night shadow-[0_20px_26px_-12px_rgba(5,25,35,0.7)] transition-transform group-hover:-translate-y-1 ${
          tall ? "aspect-[9/16]" : "aspect-video"
        }`}
      >
        <Thumbnail video={video} format={format} />
        <span
          aria-hidden="true"
          className={`absolute left-1/2 top-1/2 grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-4 border-white bg-[#cc0000] text-white shadow-lg transition-transform group-hover:scale-110 ${
            tall ? "h-12 w-12" : "h-14 w-14"
          }`}
        >
          <Play className="ml-0.5 h-5 w-5 fill-current" />
        </span>
        {isNewest && (
          <span className="absolute right-2 top-2 rounded-full bg-home-sun px-3 py-1 text-sm font-black text-home-ink shadow-md">
            最新
          </span>
        )}
        {tall && (
          <span className="absolute inset-x-2 bottom-2 rounded-2xl bg-white px-3 py-2 text-[0.9375rem] font-black leading-snug text-home-ink">
            {headline(video.title)}
          </span>
        )}
      </span>
      {!tall && (
        <span className="mt-3 block px-2">
          {meta && <span className="block text-sm font-black text-home-sun">{meta}</span>}
          <span className="mt-0.5 block text-lg font-black leading-snug text-white">{video.title}</span>
        </span>
      )}
    </button>
  );
}

const cardId = (shelf: YouTubeShelf, index: number) => `youtube-${shelf.id}-${index}`;

interface ShelfProps {
  shelf: YouTubeShelf;
  /** 影片移動的方向 */
  direction: "left" | "right";
  /** 第一次移動前的等待時間；兩排錯開，不會同時動 */
  delayMs: number;
  paused: boolean;
  onPlay: (index: number) => void;
}

/** 一排影片：每次移動一部、首尾相接；也可以用手指或觸控板滑動 */
function Shelf({ shelf, direction, delayMs, paused, onPlay }: ShelfProps) {
  const listRef = useRef<HTMLUListElement>(null);
  const lastTouchRef = useRef(0);
  const [inView, setInView] = useState(false);
  // 捲到附近才加上循環用的複本，之後就一直保留
  const [looping, setLooping] = useState(false);
  const count = shelf.videos.length;

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) setLooping(true);
      },
      { rootMargin: "200px 0px" }
    );
    observer.observe(list);
    return () => observer.disconnect();
  }, []);

  /** 目前對齊第幾張卡片，以及一張卡片（含間距）的寬度 */
  const measure = (list: HTMLUListElement) => {
    const step = list.children[1].getBoundingClientRect().left - list.children[0].getBoundingClientRect().left;
    return { step, position: Math.round(list.scrollLeft / step) };
  };

  /** 回到第 2 份的相同位置；畫面內容一樣，所以看不出來 */
  const recenter = (list: HTMLUListElement) => {
    const { step, position } = measure(list);
    const centered = count + (((position % count) + count) % count);
    if (centered !== position) list.scrollLeft += (centered - position) * step;
    return { step, position: centered };
  };

  // 本尊是第 2 份：在畫面更新前移過去，前面才有影片可以從左邊進場
  useLayoutEffect(() => {
    const list = listRef.current;
    if (looping && list) list.scrollLeft += count * measure(list).step;
  }, [looping, count]);

  useEffect(() => {
    if (!looping || !inView || paused) return;
    const move = () => {
      const list = listRef.current;
      if (!list || Date.now() - lastTouchRef.current < TOUCH_REST_MS) return;
      const { step, position } = recenter(list);
      list.scrollTo({ left: (position + (direction === "left" ? 1 : -1)) * step, behavior: "smooth" });
    };
    let interval: number | undefined;
    const first = window.setTimeout(() => {
      move();
      interval = window.setInterval(move, MOVE_INTERVAL_MS);
    }, delayMs);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(interval);
    };
    // recenter 只讀取 count 與 DOM
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [looping, inView, paused, direction, delayMs, count]);

  const noteTouch = () => {
    lastTouchRef.current = Date.now();
  };

  const headingId = `youtube-${shelf.id}`;
  return (
    <div>
      <div className="px-4">
        <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <h3 id={headingId} className="text-xl font-black sm:text-2xl">
              {shelf.title}
            </h3>
            {shelf.badge && (
              <span className="rounded-full bg-black/25 px-3 py-1 text-sm font-bold text-white">{shelf.badge}</span>
            )}
          </div>
          <a
            href={`https://www.youtube.com/playlist?list=${shelf.playlistId}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackOutboundClick("youtube", SOURCE)}
            className="inline-flex min-h-11 items-center gap-1 rounded-full text-base font-black text-white underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-home-coral"
          >
            看完整播放清單
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            <span className="sr-only">：{shelf.title}（另開新視窗）</span>
          </a>
        </div>
      </div>
      {/* 貨架延伸到畫面兩側，卡片對齊內文左緣；上下留白讓陰影不被裁掉 */}
      <ul
        ref={listRef}
        onTouchStart={noteTouch}
        onTouchMove={noteTouch}
        onTouchEnd={noteTouch}
        onWheel={(event) => event.deltaX !== 0 && noteTouch()}
        aria-labelledby={headingId}
        className="home-shelf flex snap-x snap-mandatory overflow-x-auto pb-9 pt-4 [scrollbar-width:none]"
      >
        {Array.from({ length: looping ? COPIES : 1 }, (_, copy) => {
          const isCopy = looping && copy !== 1;
          return shelf.videos.map((video, index) => (
            <li
              key={`${copy}-${video.youtubeId}`}
              aria-hidden={isCopy || undefined}
              className={`mr-4 flex-shrink-0 snap-start sm:mr-5 ${
                shelf.format === "tall" ? "w-[168px] sm:w-[196px]" : "w-[272px] sm:w-[330px]"
              }`}
            >
              <VideoCard
                id={isCopy ? undefined : cardId(shelf, index)}
                video={video}
                format={shelf.format}
                isNewest={index === 0}
                isCopy={isCopy}
                onPlay={() => onPlay(index)}
              />
            </li>
          ));
        })}
      </ul>
    </div>
  );
}

function Player({ video, onEnded }: { video: YouTubeVideo; onEnded: () => void }) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  useYouTubeEnded(iframeRef, video.youtubeId, onEnded);
  return (
    <iframe
      ref={iframeRef}
      key={video.youtubeId}
      src={embedUrl(video.youtubeId)}
      title={video.title}
      allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
      allowFullScreen
      className="absolute inset-0 h-full w-full"
    />
  );
}

interface Props {
  content: Omit<YouTubeContent, "shelves">;
  /** 每排的影片，新到舊 */
  shelves: YouTubeShelf[];
}

export default function YouTubeSection({ content, shelves }: Props) {
  const { eyebrow, title, description, channel } = content;
  const [current, setCurrent] = useState<{ shelf: YouTubeShelf; index: number } | null>(null);
  const [userPaused, setUserPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [keyboardFocused, setKeyboardFocused] = useState(false);
  const openerIdRef = useRef("");
  const prefersReducedMotion = usePrefersReducedMotion();
  const pageHidden = usePageHidden();
  const video = current?.shelf.videos[current.index];
  const paused = userPaused || hovered || keyboardFocused || prefersReducedMotion || pageHidden || current !== null;

  // 有集數的系列依故事順序往下播（D14 → D15）；清單是新到舊，所以往前一格
  const nextStep = current?.shelf.videos[0].label ? -1 : 1;
  const hasVideo = (offset: number) => Boolean(current?.shelf.videos[current.index + offset]);

  const play = (shelf: YouTubeShelf, index: number, trigger: "click" | "autoplay_next" = "click") => {
    const next = shelf.videos[index];
    if (!next) return; // 最後一支播完就停，不無限連播
    setCurrent({ shelf, index });
    trackYouTubeVideoPlay(shelf.id, next.youtubeId, next.title, index + 1, trigger);
  };

  return (
    <section
      id="youtube"
      aria-labelledby="youtube-heading"
      className={`relative isolate scroll-mt-16 bg-home-teal pt-16 text-white sm:pt-24 ${EDGE_SPACE}`}
    >
      <SectionEdge shape="double" className="text-home-teal" />
      <StrataPattern />
      <div className="px-4">
        <div className="mx-auto mb-12 flex w-full max-w-5xl flex-col-reverse gap-8 md:flex-row md:items-end md:justify-between md:gap-12">
          <div>
            <SectionHeading
              id="youtube-heading"
              eyebrow={eyebrow}
              // 標題只在逗號後換行，不會把詞拆開
              title={title.split(/(?<=，)/).map((part) => (
                <span key={part} className="inline-block">
                  {part}
                </span>
              ))}
              description={description}
              tone="dark"
            />
            {/* 仿 YouTube 頻道列：大頭貼、頻道名稱、訂閱 */}
            <a
              href={`${channel.href}?sub_confirmation=1`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackOutboundClick("youtube", SOURCE)}
              className="group mt-6 inline-flex max-w-full items-center gap-3 rounded-full bg-white p-2 text-home-ink shadow-[0_14px_22px_-6px_rgba(5,25,35,0.6)] transition-transform hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-home-coral"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/icon.png" alt="" width={56} height={56} loading="lazy" className="h-14 w-14 rounded-full" />
              <span className="min-w-0 pr-1 sm:pr-4">
                <span className="block text-lg font-black leading-tight">{channel.name}</span>
                <span className="block text-sm font-bold text-home-ink/75">{channel.handle}</span>
              </span>
              <span className="inline-flex min-h-12 flex-shrink-0 items-center gap-2 rounded-full bg-[#cc0000] px-5 text-base font-black text-white">
                <YouTubeIcon className="h-5 w-5" />
                訂閱
              </span>
              <span className="sr-only">YouTube 頻道（另開新視窗）</span>
            </a>
          </div>
          <YouTubeTv className="-mt-28 w-56 flex-shrink-0 rotate-2 self-center md:-mt-36 md:mr-4 md:w-[300px] md:self-end lg:w-[380px]" />
        </div>
      </div>

      <div
        className="space-y-4 sm:space-y-6"
        onPointerEnter={(event) => event.pointerType === "mouse" && setHovered(true)}
        onPointerLeave={(event) => event.pointerType === "mouse" && setHovered(false)}
        onFocus={(event) => setKeyboardFocused(event.target.matches(":focus-visible"))}
        onBlur={() => setKeyboardFocused(false)}
      >
        {shelves.map((shelf, shelfIndex) => (
          <Shelf
            key={shelf.id}
            shelf={shelf}
            direction={shelfIndex % 2 === 0 ? "left" : "right"}
            delayMs={(MOVE_INTERVAL_MS / 2) * (1 + (shelfIndex % 2))}
            paused={paused}
            onPlay={(index) => {
              openerIdRef.current = cardId(shelf, index);
              play(shelf, index);
            }}
          />
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 px-4">
        <Link href="/videos" className={pillClass("sun")}>
          看全部影片
          <PillIcon tone="sun">
            <ChevronRight className="h-5 w-5" />
          </PillIcon>
        </Link>
        {!prefersReducedMotion && (
          <button
            type="button"
            onClick={() => setUserPaused((value) => !value)}
            className="inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-bold text-white/90 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-home-coral"
          >
            {userPaused ? <Play className="h-4 w-4" aria-hidden="true" /> : <Pause className="h-4 w-4" aria-hidden="true" />}
            {userPaused ? "繼續移動" : "暫停移動"}
          </button>
        )}
      </div>

      <Dialog.Root open={current !== null} onOpenChange={(open) => !open && setCurrent(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[60] bg-home-night/95" />
          {current && video && (
            <Dialog.Content
              aria-describedby={undefined}
              onCloseAutoFocus={(event) => {
                event.preventDefault();
                document.getElementById(openerIdRef.current)?.focus({ preventScroll: true });
              }}
              className={`home-font fixed left-1/2 top-1/2 z-[60] -translate-x-1/2 -translate-y-1/2 text-white focus:outline-none ${
                current.shelf.format === "tall"
                  ? "w-[min(92vw,calc((100dvh-11rem)*9/16))] min-w-[min(92vw,17rem)]"
                  : "w-[min(94vw,68rem,calc((100dvh-11rem)*16/9))] min-w-[min(94vw,17rem)]"
              }`}
            >
              <div className="mb-3 flex items-center justify-between gap-4">
                <p className="text-base font-black text-home-sun">
                  {current.shelf.title}
                </p>
                <Dialog.Close aria-label="關閉影片" className={roundButton}>
                  <X className="h-6 w-6" aria-hidden="true" />
                </Dialog.Close>
              </div>
              <div
                className={`relative w-full overflow-hidden rounded-3xl border-4 border-white bg-black ${
                  current.shelf.format === "tall" ? "aspect-[9/16]" : "aspect-video"
                }`}
              >
                <Player video={video} onEnded={() => play(current.shelf, current.index + nextStep, "autoplay_next")} />
              </div>
              <div className="mt-3 flex items-center justify-between gap-3">
                <button
                  type="button"
                  aria-label="上一支影片"
                  disabled={!hasVideo(-nextStep)}
                  onClick={() => play(current.shelf, current.index - nextStep)}
                  className={roundButton}
                >
                  <ChevronLeft className="h-6 w-6" aria-hidden="true" />
                </button>
                <Dialog.Title className="line-clamp-3 text-center text-base font-black leading-snug sm:text-lg">
                  {video.label && <span className="block text-sm text-home-sun">{video.label}</span>}
                  {video.title}
                </Dialog.Title>
                <button
                  type="button"
                  aria-label="下一支影片"
                  disabled={!hasVideo(nextStep)}
                  onClick={() => play(current.shelf, current.index + nextStep)}
                  className={roundButton}
                >
                  <ChevronRight className="h-6 w-6" aria-hidden="true" />
                </button>
              </div>
            </Dialog.Content>
          )}
        </Dialog.Portal>
      </Dialog.Root>
    </section>
  );
}
