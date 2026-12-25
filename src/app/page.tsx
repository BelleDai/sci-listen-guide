import type { Metadata } from "next";
import "@/app/home-font/home-font.css";
import Header, { type HeaderNavItem } from "@/components/episode/Header";
import {
  buildOpenGraph,
  DEFAULT_SHARE_IMAGE,
  jsonLd,
  LAB_SITE,
  ORGANIZATION_ID,
  PODCAST_ID,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
  UNIVERSE_SITE,
  WEBSITE_ID,
} from "@/lib/site";
import { getEpisodeGameId, type EpisodeQuizGameId, type StageCategory } from "@/components/games/core/episodeQuizzes";
import { getAllPublishedEpisodes } from "@/lib/episodes";
import {
  getBrandContent,
  getFeaturedLabs,
  getHeroContent,
  getSiteLinks,
  getYouTubeContent,
  resolveHeroCards,
} from "@/lib/home-content";
import { sortPodcastEpisodesByDate } from "@/lib/podcast";
import { formatDuration, getVideos } from "@/lib/videos";
import type { PodcastListItem } from "@/types/podcast-list";
import HeroSection from "@/components/home/HeroSection";
import PodcastSection from "@/components/home/PodcastSection";
import UniverseSection from "@/components/home/UniverseSection";
import { getUniverseGroups, universeLink } from "@/lib/universe";
import { getEpisodeLinksByGuid } from "@/lib/episode-links";
import InteractiveLabsSection from "@/components/home/InteractiveLabsSection";
import YouTubeSection from "@/components/home/YouTubeSection";
import LearningResourcesSection, {
  type ResourceGameGroup,
  type ResourceGuide,
} from "@/components/home/LearningResourcesSection";
import BrandSection from "@/components/home/BrandSection";
import FaqSection, { getHomeFaqItems } from "@/components/home/FaqSection";
import SiteFooter from "@/components/home/SiteFooter";
import podcastList from "../../public/podcast-list.json";
import stageCategories from "../../public/stage_1_categories.json";

const LATEST_PODCAST_COUNT = 5;

// 只在首頁設 canonical；放在 layout 會讓每個伴讀頁都指回首頁
const HOME_TITLE = `${SITE_NAME}｜兒童科普 Podcast、科普伴讀與科學遊戲`;

export const metadata: Metadata = {
  title: HOME_TITLE,
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: buildOpenGraph({ title: HOME_TITLE, description: SITE_DESCRIPTION, url: "/" }),
};

/**
 * 首頁結構化資料：品牌（Organization）、網站（WebSite）、節目（PodcastSeries）與首頁（WebPage）。
 * Organization 的 @id 也被宇宙群島、實驗遊戲當成出版者引用，三個網站會被認成同一個品牌。
 */
function buildStructuredData(sameAs: string[], episodeCount: number, faqItems: ReturnType<typeof getHomeFaqItems>) {
  const image = new URL(DEFAULT_SHARE_IMAGE.url, SITE_URL).toString();
  const podcastLinks = sameAs.filter((href) => /podcasts\.apple|spotify|kkbox|youtube\.com\/playlist/.test(href));
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": ORGANIZATION_ID,
        name: SITE_NAME,
        alternateName: ["科學好好聽 Podcast", "KidSci"],
        url: `${SITE_URL}/`,
        logo: new URL("/icon.png", SITE_URL).toString(),
        image,
        description: SITE_DESCRIPTION,
        sameAs: [...sameAs, UNIVERSE_SITE, LAB_SITE],
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        inLanguage: "zh-TW",
        publisher: { "@id": ORGANIZATION_ID },
      },
      {
        "@type": "PodcastSeries",
        "@id": PODCAST_ID,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        description: SITE_DESCRIPTION,
        image,
        inLanguage: "zh-TW",
        genre: ["兒童", "科學", "教育"],
        audience: { "@type": "PeopleAudience", suggestedMinAge: 4, suggestedMaxAge: 12 },
        numberOfEpisodes: episodeCount,
        publisher: { "@id": ORGANIZATION_ID },
        sameAs: podcastLinks,
      },
      {
        "@type": "WebPage",
        "@id": `${SITE_URL}/#webpage`,
        url: `${SITE_URL}/`,
        name: HOME_TITLE,
        description: SITE_DESCRIPTION,
        isPartOf: { "@id": WEBSITE_ID },
        about: { "@id": PODCAST_ID },
        primaryImageOfPage: {
          "@type": "ImageObject",
          url: image,
          width: DEFAULT_SHARE_IMAGE.width,
          height: DEFAULT_SHARE_IMAGE.height,
        },
      },
      {
        "@type": "FAQPage",
        "@id": `${SITE_URL}/#faq`,
        url: `${SITE_URL}/#faq`,
        inLanguage: "zh-TW",
        isPartOf: { "@id": WEBSITE_ID },
        mainEntity: faqItems.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      },
    ],
  };
}

const GAME_ORDER: EpisodeQuizGameId[] = ["colorful-balloons", "golden-coins", "treasure-hunter"];

const homeNavItems: HeaderNavItem[] = [
  { label: "Podcast", href: "#podcast" },
  { label: "宇宙群島", href: "#universe" },
  { label: "YouTube", href: "#youtube" },
  { label: "實驗室", href: "#explore" },
  { label: "學習資源", href: "#resources" },
  { label: "關於", href: "#about" },
];

/** 依遊戲類型分組關卡，供「三種遊戲各一關」每日挑選 */
function getGameGroups(): ResourceGameGroup[] {
  const stages = (stageCategories as StageCategory[]).flatMap((category) =>
    category.episode.map((episode) => ({
      id: episode.id,
      name: episode.name,
      emoji: episode.emoji,
      gameId: getEpisodeGameId(episode.id),
    }))
  );
  return GAME_ORDER.map((gameId) => ({
    gameId,
    stages: stages
      .filter((stage) => stage.gameId === gameId)
      .map(({ id, name, emoji }) => ({ id, name, emoji })),
  })).filter((group) => group.stages.length > 0);
}

export default async function Home() {
  const episodes = await getAllPublishedEpisodes();
  const searchIndex = episodes.map((ep) => ({
    id: ep.id,
    title: ep.Title,
    tags: ep.Tags || [],
    firstoryGuid: typeof ep.firstoryGuid === "string" ? ep.firstoryGuid : undefined,
  }));
  // 只傳每日挑選需要的欄位到 client；依 id 排序讓每日隨機結果穩定
  const resourceGuides: ResourceGuide[] = episodes
    .filter((ep) => ep.Title && ep.Cover)
    .map((ep) => ({ id: ep.id, title: ep.Title, cover: ep.Cover }))
    .sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
  const latestPodcastEpisodes = sortPodcastEpisodesByDate(podcastList.episodes as PodcastListItem[]).slice(
    0,
    LATEST_PODCAST_COUNT
  );
  const latestEpisodeLinks = await getEpisodeLinksByGuid(latestPodcastEpisodes);
  const guideByGuid = Object.fromEntries(
    searchIndex.flatMap((ep) => (ep.firstoryGuid ? [[ep.firstoryGuid, ep.id]] : []))
  );

  const heroContent = getHeroContent();
  const heroCards = resolveHeroCards(heroContent, latestPodcastEpisodes);
  const featuredLabs = getFeaturedLabs();
  const siteLinks = getSiteLinks();
  const { shelves, ...youtube } = getYouTubeContent();
  const videoShelves = shelves.map((shelf) => ({
    ...shelf,
    videos: getVideos()
      .filter((video) => video.series.id === shelf.id)
      .slice(0, shelf.maxVideos)
      .map(({ id, title, label, seconds }) => ({
        youtubeId: id,
        title,
        label,
        duration: seconds ? formatDuration(seconds) : undefined,
      })),
  }));
  const faqItems = getHomeFaqItems(podcastList.count);
  const structuredData = buildStructuredData([
    ...siteLinks.podcastPlatforms.map((platform) => platform.href),
    ...siteLinks.social.filter((item) => item.href.startsWith("https://")).map((item) => item.href),
  ], podcastList.count, faqItems);
  const universeGroups = await getUniverseGroups();
  const universeLinks = {
    home: universeLink(),
    isles: Object.fromEntries(universeGroups.flatMap((g) => g.islands.map((isle) => [isle.id, universeLink(isle.id)]))),
  };

  return (
    <div className="home-theme">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(structuredData) }}
      />
      <Header episodes={searchIndex} navItems={homeNavItems} variant="home" />
      <main className="min-h-screen overflow-x-clip">
        {/* 01｜Hero */}
        <HeroSection content={heroContent} cards={heroCards} />

        {/* 02｜Podcast */}
        <PodcastSection
          latestEpisodes={latestPodcastEpisodes}
          guideByGuid={guideByGuid}
          episodeLinks={latestEpisodeLinks}
          platforms={siteLinks.podcastPlatforms}
        />

        {/* 03｜宇宙群島：用地圖看見所有主題 */}
        <UniverseSection groups={universeGroups} links={universeLinks} />

        {/* 04｜YouTube 放映室 */}
        <YouTubeSection content={youtube} shelves={videoShelves} />

        {/* 05｜互動實驗室 */}
        <InteractiveLabsSection labs={featuredLabs.items} moreLink={featuredLabs.moreLink} />

        {/* 06｜更多親子學習資源 */}
        <LearningResourcesSection guides={resourceGuides} gameGroups={getGameGroups()} />

        {/* 07｜品牌形象 */}
        <BrandSection content={getBrandContent()} />

        {/* 08｜家長常見問題 */}
        <FaqSection items={faqItems} />
      </main>
      <SiteFooter links={siteLinks} variant="home" />
    </div>
  );
}
