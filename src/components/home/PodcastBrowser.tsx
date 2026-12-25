"use client";

import { useMemo, useState } from "react";
import { Loader2, Search, X } from "lucide-react";
import PodcastEpisodeCard from "@/components/home/PodcastEpisodeCard";
import type { EpisodeLinks, EpisodeLinksJson } from "@/types/episode-links";
import type { PodcastListItem, PodcastListJson } from "@/types/podcast-list";
import { searchPodcastEpisodes, sortPodcastEpisodesByDate } from "@/lib/podcast";

const PAGE_SIZE = 10;

type LoadStatus = "idle" | "loading" | "ready" | "error";

interface Props {
  latestEpisodes: PodcastListItem[];
  /** firstoryGuid → 伴讀 id，用來在節目卡片上顯示伴讀入口 */
  guideByGuid: Record<string, string>;
  /** 最新集數 → 宇宙群島單集頁、實驗遊戲（伺服器端算好）；搜尋時另外下載 /episode-links.json 補齊全部集數 */
  latestLinks: Record<string, EpisodeLinks>;
}

/** Podcast 區塊：預設顯示最新集數，輸入關鍵字後改顯示搜尋結果 */
export default function PodcastBrowser({ latestEpisodes, guideByGuid, latestLinks }: Props) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<LoadStatus>("idle");
  const [allEpisodes, setAllEpisodes] = useState<PodcastListItem[]>([]);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [allLinks, setAllLinks] = useState<Record<string, EpisodeLinks>>({});
  const linksFor = (id: string) => allLinks[id] ?? latestLinks[id];

  const fetchEpisodes = () => {
    setStatus("loading");
    fetch("/podcast-list.json")
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<PodcastListJson>;
      })
      .then((data) => {
        setAllEpisodes(sortPodcastEpisodesByDate(data.episodes ?? []));
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
    // 宇宙群島／實驗遊戲按鈕的對照表；讀不到只是不顯示按鈕，不影響搜尋
    fetch("/episode-links.json")
      .then((res) => (res.ok ? (res.json() as Promise<EpisodeLinksJson>) : null))
      .then((data) => {
        if (data?.episodes) setAllLinks(data.episodes);
      })
      .catch(() => {});
  };

  // 第一次聚焦或輸入時才下載完整節目列表（CDN 靜態檔，不經 Firestore）
  const loadEpisodes = () => {
    if (status === "idle") fetchEpisodes();
  };

  const updateQuery = (value: string) => {
    setQuery(value);
    setVisibleCount(PAGE_SIZE);
    if (value.trim()) loadEpisodes();
  };

  const results = useMemo(() => searchPodcastEpisodes(allEpisodes, query), [allEpisodes, query]);
  const isSearching = query.trim() !== "";

  let statusMessage = "";
  if (isSearching) {
    if (status === "loading") statusMessage = "正在載入節目列表…";
    else if (status === "error") statusMessage = "節目列表暫時無法載入";
    else if (status === "ready") statusMessage = `找到 ${results.length} 集`;
  }

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-6">
        <p className="text-2xl font-black leading-9 text-home-ink">
          {isSearching ? (
            "搜尋結果"
          ) : (
            "新故事到站，準備開聽！"
          )}
        </p>
        <div className="w-full md:max-w-sm">
          <form role="search" onSubmit={(e) => e.preventDefault()}>
            <label htmlFor="podcast-search" className="sr-only">
              搜尋 Podcast 節目
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-home-ink/70" aria-hidden="true" />
              <input
                id="podcast-search"
                type="search"
                value={query}
                onFocus={loadEpisodes}
                onChange={(e) => updateQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") updateQuery("");
                }}
                placeholder="搜尋節目：恐龍、太陽系、EP.105…"
                autoComplete="off"
                className="h-12 w-full rounded-full border-2 border-home-ink/15 bg-white pl-12 pr-12 text-base font-medium text-home-ink shadow-[inset_0_3px_6px_hsl(var(--home-ink)/0.14)] placeholder:text-home-ink/60 transition focus:border-home-teal focus:outline-none focus:ring-2 focus:ring-home-teal/40 [&::-webkit-search-cancel-button]:hidden"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => updateQuery("")}
                  aria-label="清除搜尋"
                  className="absolute right-1.5 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-home-ink/70 hover:bg-home-ink/10 hover:text-home-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-home-teal"
                >
                  <X className="h-5 w-5" />
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {statusMessage}
      </p>

      {!isSearching ? (
        latestEpisodes.length > 0 ? (
          <div className="space-y-5">
            <PodcastEpisodeCard
              episode={latestEpisodes[0]}
              guideId={guideByGuid[latestEpisodes[0].id]}
              links={linksFor(latestEpisodes[0].id)}
              source="home_latest"
              variant="featured"
            />
            <div className="grid gap-4 lg:grid-cols-2 lg:gap-5">
              {latestEpisodes.slice(1).map((episode) => (
                <PodcastEpisodeCard
                  key={episode.id}
                  episode={episode}
                  guideId={guideByGuid[episode.id]}
                  links={linksFor(episode.id)}
                  source="home_latest"
                />
              ))}
            </div>
          </div>
        ) : (
          <p className="rounded-3xl bg-white shadow-[0_18px_26px_-14px_hsl(var(--home-ink)/0.4)] p-5 text-center">
            目前沒有可顯示的集數，請直接到下方的 Podcast 平台收聽。
          </p>
        )
      ) : status === "loading" || status === "idle" ? (
        <div className="flex items-center justify-center gap-2 rounded-3xl bg-white shadow-[0_18px_26px_-14px_hsl(var(--home-ink)/0.4)] p-6">
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
          正在載入節目列表…
        </div>
      ) : status === "error" ? (
        <div className="rounded-3xl bg-white shadow-[0_18px_26px_-14px_hsl(var(--home-ink)/0.4)] border-2 border-home-coral p-5 text-center">
          <p className="font-black text-home-ink">節目列表暫時無法載入</p>
          <p className="mt-1 text-sm text-home-ink/80">請檢查網路後再試一次，或直接到下方的 Podcast 平台收聽。</p>
          <button
            type="button"
            onClick={fetchEpisodes}
            className="mt-3 inline-flex min-h-10 items-center rounded-full bg-home-ink px-5 py-2 text-sm font-black text-white hover:bg-home-teal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-home-teal focus-visible:ring-offset-2"
          >
            重新載入
          </button>
        </div>
      ) : results.length === 0 ? (
        <div className="rounded-3xl bg-white shadow-[0_18px_26px_-14px_hsl(var(--home-ink)/0.4)] p-5 text-center">
          <p className="font-black text-home-ink">找不到符合「{query.trim()}」的集數</p>
          <p className="mt-1 text-sm text-home-ink/80">試試更短的關鍵字或集數，或到下方的 Podcast 平台瀏覽全部節目。</p>
        </div>
      ) : (
        <div>
          <p className="mb-3 text-sm text-home-ink/80">找到 {results.length} 集</p>
          <div className="grid gap-4 lg:grid-cols-2 lg:gap-5">
            {results.slice(0, visibleCount).map((episode) => (
              <PodcastEpisodeCard
                key={episode.id}
                episode={episode}
                guideId={guideByGuid[episode.id]}
                links={linksFor(episode.id)}
                source="home_search"
              />
            ))}
          </div>
          {results.length > visibleCount && (
            <button
              type="button"
              onClick={() => setVisibleCount((n) => n + PAGE_SIZE)}
              className="mt-4 flex w-full min-h-11 items-center justify-center rounded-full border-2 border-dashed border-home-ink/35 px-4 py-3 font-bold text-home-ink transition-colors hover:border-home-teal hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-home-teal"
            >
              顯示更多（還有 {results.length - visibleCount} 集）
            </button>
          )}
        </div>
      )}
    </div>
  );
}
