/** 首頁膠囊按鈕的外觀：白邊＋陰影。`tone` 為按鈕底色 */
export function pillClass(tone: "sun" | "ink" | "teal") {
  const tones = {
    sun: "bg-home-sun text-home-ink",
    ink: "bg-home-ink text-white",
    teal: "bg-home-teal text-white",
  };
  return `group/pill inline-flex min-h-14 w-fit items-center justify-between gap-4 rounded-full py-1.5 pl-6 pr-1.5 text-base font-black ring-4 ring-white shadow-[0_14px_22px_-6px_hsl(var(--home-ink)/0.45)] transition-transform hover:scale-[1.04] focus-visible:outline-none focus-visible:ring-home-coral sm:text-lg ${tones[tone]}`;
}

/** 膠囊按鈕尾端的圓形圖示 */
export function PillIcon({ tone, children }: { tone: "sun" | "ink" | "teal"; children: React.ReactNode }) {
  return (
    <span
      aria-hidden="true"
      className={`grid h-11 w-11 flex-shrink-0 place-items-center rounded-full ${tone === "sun" ? "bg-home-ink text-white" : "bg-white text-home-ink"}`}
    >
      {children}
    </span>
  );
}
