import type { Metadata } from "next";
import Link from "next/link";
import Header, { type HeaderNavItem } from "@/components/episode/Header";
import SiteFooter from "@/components/home/SiteFooter";
import { getAllPublishedEpisodes } from "@/lib/episodes";
import { getGuides } from "@/lib/guides";
import { getSiteLinks } from "@/lib/home-content";
import { buildOpenGraph, jsonLd, ORGANIZATION_ID, SITE_NAME, SITE_URL, WEBSITE_ID } from "@/lib/site";

const TITLE = `科普伴讀：每一集的重點、名詞解釋與親子討論｜${SITE_NAME}`;
const DESCRIPTION =
  "《科學好好聽》兒童科普 Podcast 的免費伴讀：每一集都有重點整理、名詞解釋、聽後小問題和親子討論題，聽完還能玩闖關小遊戲。適合 4 到 12 歲的孩子和家長一起使用。";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/guide" },
  openGraph: buildOpenGraph({ title: TITLE, description: DESCRIPTION, url: "/guide" }),
};

const navItems: HeaderNavItem[] = [
  { label: "首頁", href: "/" },
  { label: "Podcast", href: "/#podcast" },
  { label: "宇宙群島", href: "/#universe" },
  { label: "遊戲基地", href: "/games" },
];

/** 全部科普伴讀的列表頁：讓搜尋引擎從首頁一路連到每一篇伴讀（伴讀頁原本只能從搜尋框找到） */
export default async function GuideIndexPage() {
  const [guides, episodes] = await Promise.all([getGuides(), getAllPublishedEpisodes()]);
  const searchIndex = episodes.map((ep) => ({
    id: ep.id,
    title: ep.Title,
    tags: ep.Tags || [],
    firstoryGuid: typeof ep.firstoryGuid === "string" ? ep.firstoryGuid : undefined,
  }));

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${SITE_URL}/guide#page`,
        url: `${SITE_URL}/guide`,
        name: TITLE,
        description: DESCRIPTION,
        inLanguage: "zh-TW",
        isPartOf: { "@id": WEBSITE_ID },
        publisher: { "@id": ORGANIZATION_ID },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: guides.length,
          itemListElement: guides.map((guide, i) => ({
            "@type": "ListItem",
            position: i + 1,
            url: `${SITE_URL}/guide/${guide.id}`,
            name: guide.title,
          })),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: SITE_NAME, item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "科普伴讀", item: `${SITE_URL}/guide` },
        ],
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structuredData) }} />
      <Header episodes={searchIndex} navItems={navItems} />
      <main className="mx-auto min-h-screen w-full max-w-5xl px-4 pb-16 pt-24 text-foreground">
        <h1 className="text-2xl font-black sm:text-3xl">科普伴讀</h1>
        <p className="mt-3 max-w-3xl leading-7 text-foreground/80">
          {DESCRIPTION}目前共 {guides.length} 集，從新到舊排列。
        </p>
        <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {guides.map((guide) => (
            <li key={guide.id}>
              <Link
                href={`/guide/${guide.id}`}
                className="glass-card flex h-full gap-3 rounded-2xl p-3 transition-transform hover:-translate-y-0.5"
              >
                {guide.cover && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={guide.cover}
                    alt={`${guide.displayTitle} 科普伴讀封面`}
                    loading="lazy"
                    width={80}
                    height={80}
                    className="h-20 w-20 flex-shrink-0 rounded-xl object-cover"
                  />
                )}
                <span className="min-w-0">
                  {guide.label && <span className="block text-xs font-bold text-secondary">{guide.label}</span>}
                  <span className="block font-bold leading-snug">{guide.displayTitle}</span>
                  {guide.summary && (
                    <span className="mt-1 line-clamp-2 block text-sm leading-6 text-foreground/70">{guide.summary}</span>
                  )}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </main>
      <SiteFooter links={getSiteLinks()} />
    </>
  );
}
