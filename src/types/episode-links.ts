/** 一集 Podcast 在宇宙群島與實驗遊戲的對應頁面（client 與 server 共用的型別；資料見 src/lib/episode-links.ts） */
export type EpisodeLab = { title: string; url: string };

export type EpisodeLinks = {
  /** 宇宙群島的單集頁 https://play.kidsci.app/ep/<代碼>/ */
  universe?: string;
  /** 搭配的實驗遊戲（有好幾個時，優先選新版實驗遊戲） */
  lab?: EpisodeLab;
};

export type EpisodeLinksJson = {
  updatedAt: string;
  episodes: Record<string, EpisodeLinks>;
};
