"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const CHAPTER_EVENT = "video-chapter";

function subscribe(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  window.addEventListener(CHAPTER_EVENT, onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener(CHAPTER_EVENT, onChange);
  };
}

/** 網址 ?t=秒數：從影片的這一段開始播（搜尋結果的「重要時刻」會用這個網址） */
function useStartTime() {
  const search = useSyncExternalStore(subscribe, () => window.location.search, () => "");
  const start = Number(new URLSearchParams(search).get("t"));
  return Number.isInteger(start) && start > 0 ? start : 0;
}

interface PlayerProps {
  id: string;
  title: string;
  tall: boolean;
}

export function VideoPlayer({ id, title, tall }: PlayerProps) {
  const start = useStartTime();
  return (
    <div
      className={`relative mx-auto overflow-hidden rounded-[1.75rem] border-[7px] border-white bg-home-night shadow-[0_24px_34px_-14px_hsl(var(--home-ink)/0.6)] ${
        tall ? "aspect-[9/16] w-full max-w-[340px]" : "aspect-video w-full"
      }`}
    >
      <iframe
        key={start}
        src={`https://www.youtube-nocookie.com/embed/${id}?rel=0&playsinline=1${start ? `&start=${start}&autoplay=1` : ""}`}
        title={title}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        className="absolute inset-0 h-full w-full"
      />
    </div>
  );
}

export function ChapterLink({ start, children }: { start: number; children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <Link
      href={`${pathname}?t=${start}`}
      scroll={false}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        window.history.pushState(null, "", `${pathname}?t=${start}`);
        window.dispatchEvent(new Event(CHAPTER_EVENT));
        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
      }}
      className="flex min-h-11 items-center gap-3 rounded-xl px-3 py-1.5 font-bold transition-colors hover:bg-home-mist focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-home-coral"
    >
      {children}
    </Link>
  );
}
