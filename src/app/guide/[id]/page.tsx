import { getAllPublishedEpisodes, parseFirestoreFields, PROJECT_ID, FIRESTORE_URL } from "@/lib/episodes";
import EpisodeView, { type EpisodeData } from "@/components/episode/EpisodeView";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { getEpisodeGameId } from "@/components/games/core/episodeQuizzes";
import GuideDetails from "@/components/episode/GuideDetails";
import { getEpisodeLinks, type EpisodeLinks } from "@/lib/episode-links";
import { getGuides, plainText, truncate } from "@/lib/guides";
import {
  absoluteUrl,
  buildOpenGraph,
  jsonLd,
  ORGANIZATION_ID,
  PODCAST_ID,
  SITE_NAME,
  SITE_URL,
  WEBSITE_ID,
} from "@/lib/site";

// Dynamic static generation
export async function generateStaticParams() {
  const episodes = await getAllPublishedEpisodes();
  return episodes.map((ep) => ({
    id: ep.id,
  }));
}

// Fetch single episode
async function getEpisodeData(id: string): Promise<EpisodeData | null> {
  const body = {
    structuredQuery: {
      from: [{ collectionId: "episodes" }],
      where: {
        compositeFilter: {
          op: "AND",
          filters: [
            {
              fieldFilter: {
                field: { fieldPath: "status" },
                op: "EQUAL",
                value: { stringValue: "published" },
              },
            },
            {
              fieldFilter: {
                field: { fieldPath: "__name__" },
                op: "EQUAL",
                value: { referenceValue: `projects/${PROJECT_ID}/databases/(default)/documents/episodes/${id}` },
              },
            },
          ],
        },
      },
      limit: 1,
    },
  };

  const res = await fetch(FIRESTORE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    console.error("Firestore REST API error:", await res.text());
    return null;
  }

  const data = await res.json();
  const doc = data.find((d: any) => d.document);
  if (!doc) return null;

  const docName: string = doc.document.name;
  const docId = docName.split("/").pop()!;
  const fields = parseFirestoreFields(doc.document.fields || {});

  return { id: docId, ...fields } as EpisodeData;
}

export async function generateMetadata(
  props: { params: Promise<{ id: string }> }
): Promise<Metadata> {
  const params = await props.params;
  const episodeData = await getEpisodeData(params.id);

  if (!episodeData) {
    return {
      title: "找不到集數 | 科學好好聽",
    };
  }

  const description = guideDescription(episodeData);
  const keywords = episodeData.Tags || [];
  const title = `${episodeData.Title} | ${SITE_NAME}`;
  const url = `/guide/${params.id}`;

  return {
    title,
    description,
    keywords,
    // 同一份網站也掛在 kidsci.app；canonical 指回正式網域，避免被當成重複內容
    alternates: { canonical: url },
    openGraph: buildOpenGraph({
      title,
      description,
      url,
      images: [episodeData.Cover],
      type: "article",
      tags: keywords,
    }),
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [episodeData.Cover],
    },
  };
}

/** meta description：用前幾個重點串成 150 字內的介紹 */
function guideDescription(episode: EpisodeData) {
  const text = plainText(episode.KeyTakeaway?.map((k) => k.content).join(" "));
  return text ? truncate(text, 150) : `${SITE_NAME}科普伴讀：${episode.Title}`;
}

/**
 * 伴讀頁的結構化資料：這一頁是某一集 Podcast 的學習資源（LearningResource，about → PodcastEpisode），
 * 出版者是科學好好聽（和宇宙群島、實驗遊戲共用同一個 @id），名詞解釋寫成 DefinedTermSet，再加上麵包屑。
 */
function buildStructuredData(episode: EpisodeData, links: EpisodeLinks) {
  const universePage = links.universe;
  const url = `${SITE_URL}/guide/${episode.id}`;
  const image = episode.Cover ? absoluteUrl(episode.Cover) : undefined;
  const listen = [episode.Spotify, episode.ApplePodcast].filter((u): u is string => typeof u === "string" && u.startsWith("https://"));
  const glossary = (episode.Glossary ?? []).filter((g) => g?.term);
  const takeaways = (episode.KeyTakeaway ?? []).map((k) => plainText(k?.content)).filter(Boolean);
  const pubDate = typeof episode.pubDate === "string" && !Number.isNaN(Date.parse(episode.pubDate))
    ? new Date(episode.pubDate).toISOString()
    : undefined;

  const podcastEpisode = {
    "@type": "PodcastEpisode",
    ...(universePage ? { "@id": `${universePage}#episode` } : {}),
    name: episode.Title,
    url: universePage ?? listen[0],
    ...(listen.length || universePage ? { sameAs: [...listen, ...(universePage ? [universePage] : [])] } : {}),
    ...(pubDate ? { datePublished: pubDate } : {}),
    partOfSeries: { "@id": PODCAST_ID },
    // 和宇宙群島單集頁、實驗遊戲頁用同一組 @id：這一集 → 延伸的實驗遊戲
    ...(links.lab
      ? { subjectOf: { "@type": "LearningResource", "@id": `${links.lab.url}#game`, url: links.lab.url, name: links.lab.title } }
      : {}),
  };

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "LearningResource",
        "@id": `${url}#guide`,
        url,
        name: episode.Title,
        description: guideDescription(episode),
        ...(image ? { image } : {}),
        inLanguage: "zh-TW",
        learningResourceType: "科普伴讀",
        educationalUse: "親子共讀",
        typicalAgeRange: "4-12",
        audience: { "@type": "EducationalAudience", educationalRole: "student", audienceType: "4–12 歲兒童與家長" },
        isAccessibleForFree: true,
        ...(episode.Tags?.length ? { keywords: episode.Tags.join(", ") } : {}),
        ...(takeaways.length ? { teaches: takeaways } : {}),
        ...(pubDate ? { datePublished: pubDate } : {}),
        publisher: { "@id": ORGANIZATION_ID },
        isPartOf: { "@id": WEBSITE_ID },
        about: podcastEpisode,
        ...(glossary.length
          ? {
              hasPart: {
                "@type": "DefinedTermSet",
                name: `${episode.Title}：名詞解釋`,
                hasDefinedTerm: glossary.map((g) => ({
                  "@type": "DefinedTerm",
                  name: g.term,
                  description: plainText(g.explanation || g.definition),
                })),
              },
            }
          : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: SITE_NAME, item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "科普伴讀", item: `${SITE_URL}/guide` },
          { "@type": "ListItem", position: 3, name: episode.Title, item: url },
        ],
      },
    ],
  };
}

export default async function EpisodePage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const episodeData = await getEpisodeData(params.id);

  if (!episodeData) {
    notFound();
  }

  // Fetch all episodes for the search bar
  const allEpisodes = await getAllPublishedEpisodes();
  const searchIndex = allEpisodes.map((ep) => ({ id: ep.id, title: ep.Title, tags: ep.Tags || [], firstoryGuid: (ep as any).firstoryGuid || undefined }));

  // Note: The Header with Stepper is embedded inside EpisodeView. 
  // We need to pass the search index to EpisodeView so it can pass it to Header.
  // We should update EpisodeView to accept `searchIndex`.

  const gameId = getEpisodeGameId(params.id);
  const links = await getEpisodeLinks(episodeData.Spotify);

  // 「更多科普伴讀」：依上架時間，前後各取幾篇（每篇都會被別篇連到）
  const guides = await getGuides();
  const index = guides.findIndex((guide) => guide.id === episodeData.id);
  const others = guides.filter((guide) => guide.id !== episodeData.id);
  const start = Math.max(0, Math.min(Math.max(index, 0) - 3, others.length - 6));
  const related = others.slice(start, start + 6);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(buildStructuredData(episodeData, links)) }}
      />
      <EpisodeView episodeData={episodeData} searchIndex={searchIndex} gameId={gameId} />
      <GuideDetails episode={episodeData} links={links} related={related} />
    </>
  );
}
