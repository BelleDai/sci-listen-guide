/** 正式網域（科學好好聽.app 的 punycode）；分享圖、canonical 等相對網址都以它為準 */
export const SITE_URL = "https://xn--5usa33m461dd8g.app";

/** 網站預設的分享／搜尋代表圖（1200×630）；伴讀頁會用自己的封面覆蓋 */
export const DEFAULT_SHARE_IMAGE = {
  url: "/og-image.jpg",
  width: 1200,
  height: 630,
  alt: "科學好好聽：永遠對這個世界抱持好奇心，親子科學 Podcast",
};

/** 組合頁面 Open Graph 中繼資料（Next.js App Router 不會深層合併 openGraph，避免覆蓋預設圖片與站名） */
export function buildOpenGraph(fields: {
  title: string;
  description: string;
  url: string;
  type?: "website" | "article";
  images?: Array<string | typeof DEFAULT_SHARE_IMAGE>;
  tags?: string[];
}) {
  return {
    type: fields.type ?? ("website" as const),
    siteName: SITE_NAME,
    locale: "zh_TW",
    title: fields.title,
    description: fields.description,
    url: fields.url,
    images: fields.images ?? [DEFAULT_SHARE_IMAGE],
    ...(fields.tags ? { tags: fields.tags } : {}),
  };
}

/** 網站名稱與一句話介紹（首頁 meta、llms.txt、結構化資料共用） */
export const SITE_NAME = "科學好好聽";
export const SITE_TAGLINE = "給 4 到 12 歲孩子的繁體中文兒童科普 Podcast";
export const SITE_DESCRIPTION =
  "《科學好好聽》是台灣的繁體中文兒童科普 Podcast，用故事和音效帶孩子聽懂太空、地球、動物、人體與科技，並搭配免費的科普伴讀、闖關小遊戲、3D 宇宙群島與互動實驗遊戲，適合親子一起收聽與學習。";

/**
 * 品牌實體的固定 ID：宇宙群島（play.kidsci.app）與實驗遊戲（lab.kidsci.app）的結構化資料
 * 也用同一個 @id 當出版者，搜尋引擎和 AI 才會把三個網站認成同一個品牌。不要改。
 */
export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const PODCAST_ID = `${SITE_URL}/#podcast`;

/** 姊妹網站 */
export const UNIVERSE_SITE = "https://play.kidsci.app/";
export const LAB_SITE = "https://lab.kidsci.app/";

/** 把資料裡的相對網址（/episodes/…）轉成正式網域的絕對網址 */
export function absoluteUrl(path: string) {
  return new URL(path, SITE_URL).toString();
}

/** 放進 <script type="application/ld+json"> 的字串；轉義 < 避免內容提早結束 script 標籤 */
export function jsonLd(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/**
 * 從母站連到宇宙群島／實驗遊戲時加上 utm 參數，兩個子站的 GA 才看得出「母站帶來多少人、從哪個位置來」。
 * campaign 是連結位置，例如 episode_card、guide_page。
 */
export function withUtm(url: string, campaign: string) {
  const u = new URL(url);
  u.searchParams.set("utm_source", "kidsci_home");
  u.searchParams.set("utm_medium", "referral");
  u.searchParams.set("utm_campaign", campaign);
  return u.toString();
}
