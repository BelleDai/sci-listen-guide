import "@/app/home-font/home-font.css";
import Header, { type HeaderNavItem } from "@/components/episode/Header";
import SiteFooter from "@/components/home/SiteFooter";
import { getAllPublishedEpisodes } from "@/lib/episodes";
import { getSiteLinks } from "@/lib/home-content";
import { jsonLd } from "@/lib/site";

const navItems: HeaderNavItem[] = [
  { label: "首頁", href: "/" },
  { label: "Podcast", href: "/#podcast" },
  { label: "全部影片", href: "/videos" },
  { label: "科普伴讀", href: "/guide" },
  { label: "遊戲基地", href: "/games" },
];

/** 影片頁共用的外框：與首頁相同的配色、頁首與頁尾 */
export default async function VideoPageShell({ structuredData, children }: { structuredData: unknown; children: React.ReactNode }) {
  const episodes = await getAllPublishedEpisodes();
  const searchIndex = episodes.map((ep) => ({
    id: ep.id,
    title: ep.Title,
    tags: ep.Tags || [],
    firstoryGuid: typeof ep.firstoryGuid === "string" ? ep.firstoryGuid : undefined,
  }));
  return (
    <div className="home-theme">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structuredData) }} />
      <Header episodes={searchIndex} navItems={navItems} variant="home" />
      <main className="mx-auto min-h-screen w-full max-w-5xl px-4 pb-20 pt-8 text-home-ink sm:pb-36 sm:pt-12">{children}</main>
      <SiteFooter links={getSiteLinks()} variant="home" />
    </div>
  );
}
