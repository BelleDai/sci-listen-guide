"use client";

import { PLATFORM_STYLES } from "@/components/home/PlatformIcons";
import type { PodcastPlatform } from "@/lib/home-content";
import { trackOutboundClick, trackPodcastPlatformClick } from "@/lib/analytics";

const SOURCE = "home_podcast_section";

/** 每個平台一只花邊圓盤：盤面底色、圖示與花紋顏色、花紋樣式 */
const PLATES: Record<PodcastPlatform["id"], { tint: string; color: string; ring: React.SVGProps<SVGCircleElement> }> = {
  apple_podcasts: {
    tint: "#E6D8FB",
    color: "#7224d8",
    ring: { strokeDasharray: "0 17.2", strokeLinecap: "round", strokeWidth: 9 },
  },
  spotify: { tint: "#CFF3DC", color: "#17A34A", ring: { strokeDasharray: "11 8.4", strokeWidth: 14 } },
  youtube: { tint: "#FFD6D1", color: "#F00000", ring: { strokeDasharray: "4 7.6", strokeWidth: 16 } },
  kkbox: { tint: "#CDF3F6", color: "#00A3AE", ring: { strokeDasharray: "22 9 3 9", strokeWidth: 9 } },
};

/** 節目層級的收聽／追蹤入口：四大平台圓盤 */
export default function PodcastPlatformBar({ platforms }: { platforms: PodcastPlatform[] }) {
  return (
    <div>
      <p className="mt-3 text-center text-lg font-bold leading-8 text-home-ink">四大平台任你收聽</p>
      <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-4 sm:gap-6">
        {platforms.map((platform) => {
          const { Icon } = PLATFORM_STYLES[platform.id];
          const { tint, color, ring } = PLATES[platform.id];
          return (
            <a
              key={platform.id}
              href={platform.href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                trackOutboundClick(platform.id, SOURCE);
                trackPodcastPlatformClick(platform.id, SOURCE);
              }}
              className="group flex flex-col items-center gap-3.5 rounded-3xl text-home-ink focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-home-teal"
            >
              <span
                className="relative grid aspect-square w-full max-w-[190px] place-items-center rounded-full shadow-[inset_0_0_0_3px_rgba(255,255,255,0.9),inset_0_-8px_14px_hsl(var(--home-ink)/0.12),0_4px_4px_hsl(var(--home-ink)/0.14),0_22px_26px_-8px_hsl(var(--home-ink)/0.34)] transition-transform group-hover:-translate-y-2"
                style={{ backgroundColor: tint }}
              >
                <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full" aria-hidden="true">
                  <circle cx="100" cy="100" r="82" fill="none" stroke={color} {...ring} />
                </svg>
                <span
                  className="relative grid aspect-square w-[62%] place-items-center rounded-full bg-[radial-gradient(circle_at_36%_28%,#fff_40%,#EDE7DA)] shadow-[inset_0_5px_10px_hsl(var(--home-ink)/0.16)]"
                  style={{ color }}
                >
                  <Icon className="h-[44%] w-[44%] overflow-visible" />
                </span>
              </span>
              <span className="text-base font-black sm:text-lg">{platform.label}</span>
              <span className="sr-only">（另開新視窗）</span>
            </a>
          );
        })}
      </div>
    </div>
  );
}
