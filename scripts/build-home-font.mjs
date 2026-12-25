/**
 * 產生首頁專用的精簡字體（Chiron GoRound TC，SIL Open Font License）。
 *
 * 用法：npm run home-font
 *
 * Google Fonts 只提供這款字體的未壓縮版，整包載入首頁要下載數 MB，
 * 所以只取首頁會出現的字，存成 woff2：
 *   - home-core：首頁固定文案與最新集數，每次開首頁都會下載
 *   - home-extra-N：標題、關卡名稱與題庫裡的其他字，依出現次數分成小包，瀏覽器用到才下載
 *     （伴讀標題存在 Firestore，題庫取材自同一批故事，用字幾乎都涵蓋得到）
 * 沒收錄的字會以系統字體顯示；新集數出現缺字時重跑一次即可。
 */
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const outputDir = join(root, 'src/app/home-font');
const FAMILY = 'Chiron GoRound TC';
const WEIGHTS = '400..900';
const EXTRA_CHUNK_SIZE = 30;
const CONCURRENCY = 6;
const LATEST_EPISODES = 5;
// Google 依 User-Agent 決定格式；現代瀏覽器才會拿到 woff2
const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36';

const read = (path) => readFileSync(join(root, path), 'utf8');
const readDir = (path, extension) =>
  readdirSync(join(root, path)).filter((name) => name.endsWith(extension)).map((name) => read(`${path}/${name}`));
const stripComments = (code) => code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '');

/** 這款字體要處理的字：英數、標點與中文；emoji 交給系統字體 */
const isTextChar = (char) => {
  const code = char.codePointAt(0);
  return (
    (code >= 0x20 && code <= 0x7e) ||
    (code >= 0xa0 && code <= 0xff) ||
    (code >= 0x2010 && code <= 0x2027) ||
    (code >= 0x3000 && code <= 0x30ff) ||
    (code >= 0x3105 && code <= 0x312f) ||
    (code >= 0x3400 && code <= 0x9fff) ||
    (code >= 0xff00 && code <= 0xffef)
  );
};

const { episodes } = JSON.parse(read('public/podcast-list.json'));
const videos = JSON.parse(read('src/content/videos.json'));
const coreText = [
  ...readDir('src/components/home', '.tsx').map(stripComments),
  ...readDir('src/content/home', '.json'),
  ...['src/app/page.tsx', 'src/components/episode/Header.tsx', 'src/components/games/core/gameMetadata.ts', 'src/lib/podcast.ts'].map((path) => stripComments(read(path))),
  read('src/content/site-links.json'),
  ...episodes.slice(0, LATEST_EPISODES).map((episode) => episode.title),
].join('');
const asciiAndPunctuation = Array.from({ length: 95 }, (_, i) => String.fromCharCode(0x20 + i)).join('') + '，。、；：？！「」『』（）《》〈〉｜—…·・～';

const core = new Set([...asciiAndPunctuation, ...coreText].filter(isTextChar));

const counts = new Map();
// 標題與關卡名稱會出現在首頁，加重計次讓它們集中在前面的小包
const titleText = [...episodes, ...videos].map((item) => item.title).join('') + read('public/stage_1_categories.json');
const extraText = titleText.repeat(50) + read('src/components/games/data/episodeQuizzes.json') + videos.map((video) => video.description).join('');
for (const char of extraText) {
  if (isTextChar(char) && !core.has(char)) counts.set(char, (counts.get(char) ?? 0) + 1);
}
const extra = [...counts].sort(([a, x], [b, y]) => y - x || a.codePointAt(0) - b.codePointAt(0)).map(([char]) => char);

const slices = [['home-core', [...core]]];
for (let i = 0; i < extra.length; i += EXTRA_CHUNK_SIZE) {
  slices.push([`home-extra-${slices.length}`, extra.slice(i, i + EXTRA_CHUNK_SIZE)]);
}

/** 網址長度有限，一次最多要這麼多字；超過就拆成多個檔 */
const REQUEST_CHUNK_SIZE = 400;
const files = slices.flatMap(([name, chars]) => {
  const parts = Math.ceil(chars.length / REQUEST_CHUNK_SIZE);
  const size = Math.ceil(chars.length / parts);
  const sorted = [...chars].sort((a, b) => a.codePointAt(0) - b.codePointAt(0));
  return Array.from({ length: parts }, (_, i) => ({
    name: parts === 1 ? name : `${name}-${i + 1}`,
    chars: sorted.slice(i * size, (i + 1) * size),
  }));
});

const get = async (url) => {
  const response = await fetch(url, { headers: { 'User-Agent': USER_AGENT }, signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`Google Fonts 回應 ${response.status}`);
  return response;
};

const download = async ({ name, chars }) => {
  const query = `family=${FAMILY.replaceAll(' ', '+')}:wght@${WEIGHTS}&text=${encodeURIComponent(chars.join(''))}`;
  const css = await (await get(`https://fonts.googleapis.com/css2?${query}`)).text();
  const url = css.match(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\) format\('woff2'\)/)?.[1];
  if (!url) throw new Error(`${name}：Google Fonts 沒有回傳 woff2`);
  const data = Buffer.from(await (await get(url)).arrayBuffer());
  if (data.subarray(0, 4).toString('latin1') !== 'wOF2') throw new Error(`${name}：下載內容不是 woff2`);
  return { name, chars, data };
};

const downloaded = [];
for (let i = 0; i < files.length; i += CONCURRENCY) {
  downloaded.push(...(await Promise.all(files.slice(i, i + CONCURRENCY).map(download))));
}

// 全部下載成功才覆寫，避免中途失敗留下不完整的字體
rmSync(outputDir, { recursive: true, force: true });
mkdirSync(outputDir, { recursive: true });

const faces = downloaded.map(({ name, chars, data }) => {
  writeFileSync(join(outputDir, `${name}.woff2`), data);
  const range = chars.map((char) => `U+${char.codePointAt(0).toString(16)}`).join(',');
  return `@font-face {
  font-family: "Home GoRound";
  font-style: normal;
  font-weight: ${WEIGHTS.replace('..', ' ')};
  font-display: swap;
  src: url("./${name}.woff2") format("woff2");
  unicode-range: ${range};
}
`;
});
writeFileSync(
  join(outputDir, 'home-font.css'),
  `/* 由 scripts/build-home-font.mjs 產生，請勿手動修改。字體：${FAMILY}（SIL OFL 1.1） */\n${faces.join('')}`
);

const summarize = (prefix) => {
  const group = downloaded.filter(({ name }) => name.startsWith(prefix));
  const kb = Math.round(group.reduce((sum, { data }) => sum + data.length, 0) / 1024);
  return `${group.length} 個檔，${group.reduce((sum, { chars }) => sum + chars.length, 0)} 字，${kb} KB`;
};
console.log(`必載：${summarize('home-core')}`);
console.log(`按需：${summarize('home-extra')}`);
