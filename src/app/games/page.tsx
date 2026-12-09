import type { Metadata } from 'next';

import EpisodeGamesList from '@/components/games/EpisodeGamesList';
import { getEpisodeGameId, type StageCategory } from '@/components/games/core/episodeQuizzes';
import { buildOpenGraph, jsonLd, ORGANIZATION_ID, SITE_NAME, SITE_URL, WEBSITE_ID } from '@/lib/site';
import stageCategories from '../../../public/stage_1_categories.json';

const GAMES_TITLE = `兒童科學闖關小遊戲｜${SITE_NAME}`;
const GAMES_DESCRIPTION =
  '《科學好好聽》免費兒童科學闖關測驗：搭配每集科普伴讀設計的互動答題遊戲，適合 4 到 12 歲親子一起邊玩邊複習科學知識。';

export const metadata: Metadata = {
  title: GAMES_TITLE,
  description: GAMES_DESCRIPTION,
  alternates: { canonical: '/games' },
  openGraph: buildOpenGraph({ title: GAMES_TITLE, description: GAMES_DESCRIPTION, url: '/games' }),
};

export default function GamesPage() {
  const categoriesWithGameId = (stageCategories as StageCategory[]).map(category => ({
    ...category,
    episode: category.episode.map(ep => ({
      ...ep,
      gameId: getEpisodeGameId(ep.id)
    }))
  }));

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${SITE_URL}/games#page`,
        url: `${SITE_URL}/games`,
        name: GAMES_TITLE,
        description: GAMES_DESCRIPTION,
        inLanguage: 'zh-TW',
        isPartOf: { '@id': WEBSITE_ID },
        publisher: { '@id': ORGANIZATION_ID },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: SITE_NAME, item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: '兒童科學闖關小遊戲', item: `${SITE_URL}/games` },
        ],
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structuredData) }} />
      <EpisodeGamesList categories={categoriesWithGameId} />
    </>
  );
}
