import type { Metadata } from 'next';

import EpisodeGamesList from '@/components/games/EpisodeGamesList';
import { getEpisodeGameId, type StageCategory } from '@/components/games/core/episodeQuizzes';
import stageCategories from '../../../public/stage_1_categories.json';

export const metadata: Metadata = {
  title: '遊戲基地｜科學好好聽',
  description: '每一集科普伴讀都有一個小測驗，通關後會記錄在本機。',
  alternates: { canonical: '/games' },
};

export default function GamesPage() {
  const categoriesWithGameId = (stageCategories as StageCategory[]).map(category => ({
    ...category,
    episode: category.episode.map(ep => ({
      ...ep,
      gameId: getEpisodeGameId(ep.id)
    }))
  }));

  return <EpisodeGamesList categories={categoriesWithGameId} />;
}
