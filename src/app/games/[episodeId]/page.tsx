import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import ColorfulBalloonsGame from '@/components/games/ColorfulBalloonsGame';
import GamePageShell from '@/components/games/GamePageShell';
import GoldenCoinsGame from '@/components/games/GoldenCoinsGame';
import TreasureHunterGame from '@/components/games/TreasureHunterGame';
import {
  episodeQuizToScenes,
  flattenStageCategories,
  getEpisodeQuiz,
  type StageCategory,
} from '@/components/games/core/episodeQuizzes';
import { buildOpenGraph } from '@/lib/site';
import stageCategories from '../../../../public/stage_1_categories.json';

type EpisodeGamePageProps = {
  params: Promise<{ episodeId: string }>;
};

const typedIndex = flattenStageCategories(stageCategories as StageCategory[]);

export function generateStaticParams() {
  return typedIndex.map((episode) => ({
    episodeId: episode.episodeId,
  }));
}

export async function generateMetadata({ params }: EpisodeGamePageProps): Promise<Metadata> {
  const { episodeId } = await params;
  const episode = typedIndex.find((item) => item.episodeId === episodeId);
  const title = episode ? `${episode.name}｜科學好好聽` : '科學好好聽';
  const description = '科學好好聽的兒童科學闖關小遊戲，挑戰你的科學知識，看看你能不能通關！';

  return {
    title,
    description,
    robots: { index: false, follow: true },
    alternates: { canonical: `/games/${episodeId}` },
    openGraph: buildOpenGraph({ title, description, url: `/games/${episodeId}` }),
  };
}

export default async function EpisodeGamePage({ params }: EpisodeGamePageProps) {
  const { episodeId } = await params;
  const episodeMeta = typedIndex.find((item) => item.episodeId === episodeId);

  if (!episodeMeta) {
    notFound();
  }

  const episode = await getEpisodeQuiz(episodeId);
  if (!episode) {
    notFound();
  }

  const scenes = episodeQuizToScenes(episode);
  const sharedProps = {
    scenes,
    episodeId,
    gamesHref: '/games',
    reviewHref: `/guide/${episodeId}`,
    gameTitle: episodeMeta.name,
    episodeKnowledge: episode.knowledge,
  };

  return (
    <GamePageShell title={episodeMeta.name}>
      {episodeMeta.gameId === 'colorful-balloons' ? (
        <ColorfulBalloonsGame {...sharedProps} />
      ) : episodeMeta.gameId === 'golden-coins' ? (
        <GoldenCoinsGame {...sharedProps} />
      ) : (
        <TreasureHunterGame {...sharedProps} />
      )}
    </GamePageShell>
  );
}
