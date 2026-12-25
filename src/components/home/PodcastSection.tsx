import PodcastBrowser from "@/components/home/PodcastBrowser";
import PodcastPlatformBar from "@/components/home/PodcastPlatformBar";
import SectionHeading from "@/components/home/SectionHeading";
import Sticker from "@/components/home/Sticker";
import type { PodcastPlatform } from "@/lib/home-content";
import type { PodcastListItem } from "@/types/podcast-list";
import type { EpisodeLinks } from "@/types/episode-links";

interface Props {
  latestEpisodes: PodcastListItem[];
  guideByGuid: Record<string, string>;
  /** 最新集數的宇宙群島／實驗遊戲連結（伺服器端算好，搜尋引擎看得到） */
  episodeLinks: Record<string, EpisodeLinks>;
  platforms: PodcastPlatform[];
}

export default function PodcastSection({ latestEpisodes, guideByGuid, episodeLinks, platforms }: Props) {
  return (
    <section
      id="podcast"
      aria-labelledby="podcast-heading"
      className="relative scroll-mt-16 bg-home-cream px-4 py-16 sm:py-24"
    >
      <Sticker name="star" className="-top-6 right-3 w-20 rotate-12 lg:-top-14 lg:right-[7%] lg:w-[124px]" />
      <div className="mx-auto w-full max-w-5xl">
        <SectionHeading id="podcast-heading" eyebrow="PODCAST" title="全系列 200+ 集故事聽翻天" className="text-center" />

        <PodcastPlatformBar platforms={platforms} />

        <div className="mt-14 sm:mt-20">
          <PodcastBrowser latestEpisodes={latestEpisodes} guideByGuid={guideByGuid} latestLinks={episodeLinks} />
        </div>
      </div>
    </section>
  );
}
