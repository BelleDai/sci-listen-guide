# 搜尋引擎與 AI 搜尋（SEO／GEO）

2026-12-03 加入。科學好好聽.app、宇宙群島（play.kidsci.app）、實驗遊戲（lab.kidsci.app）三個網站共用同一個品牌實體。

## build 時自動產生（不用手動維護）
| 檔案 | 來源 | 用途 |
|---|---|---|
| `/robots.txt` | `src/app/robots.ts` | 全部爬蟲（含 GPTBot、ClaudeBot、PerplexityBot）都可讀，只擋 `/auth/` |
| `/sitemap.xml` | `src/app/sitemap.ts` | 首頁、`/guide`、每一篇伴讀（含封面圖）、`/videos`、每一支影片（含影片資料）、`/games` |
| `/llms.txt` | `src/app/llms.txt/route.ts` | 給 AI 搜尋看的網站說明：節目介紹、收聽平台、YouTube 頻道、全部伴讀、全部影片、最新 30 集 |
| `/guide` | `src/app/guide/page.tsx` | 全部伴讀的列表頁（伴讀頁原本只能從搜尋框找到，搜尋引擎連不到） |
| `/videos`、`/videos/<YouTube ID>` | `src/app/videos/`、`src/content/videos.json` | YouTube 影片列表與每支影片的頁面（2026-12-25 加入） |

影片頁 `/videos/<YouTube ID>`：播放器是頁面主角（Google 收錄影片的條件），下面是 YouTube 說明與分段目錄的文字；
結構化資料是 VideoObject，分段目錄寫成 Clip，網址加 `?t=秒數` 會從那一段開始播。
文字全部來自 YouTube 的影片說明，由 `npm run sync-youtube` 每天同步（見 `scripts/sync-youtube.ts`）：
**在 YouTube 把說明寫好（第一段講重點、附上分段時間），官網和 AI 搜尋就會一起更新。**

伴讀頁 `/guide/<id>`：canonical、結構化資料（LearningResource → PodcastEpisode、名詞解釋 DefinedTermSet、麵包屑），
最下面的「給大人：本集重點整理」與「更多科普伴讀」是伺服器端產生的靜態文字（`src/components/episode/GuideDetails.tsx`）。

## 不要改
- 品牌的 `@id`：`https://xn--5usa33m461dd8g.app/#organization`（`ORGANIZATION_ID`，`src/lib/site.ts`）。宇宙群島和實驗遊戲的結構化資料用它當出版者。
- `public/<32 位十六進位>.txt`：IndexNow 金鑰。部署流程用 `scripts/indexnow.mjs` 通知 Bing 有更新的網址（ChatGPT 搜尋、Copilot 用 Bing 的索引）。
- `firebase.json` 沒有「全部導回 index.html」的 rewrite：不存在的網址要回 404（之前會回 200＋首頁，Google 視為軟 404），
  `trailingSlash: false` 讓 `/guide/130/` 轉到 `/guide/130`。
- 每一頁都要有 canonical（Firebase 預設網域 sci-listen-guide.web.app／firebaseapp.com 也會顯示同一份網站）。新增頁面時在 metadata 加 `alternates: { canonical: "/路徑" }`。
- `firebase.json` 的 `redirects`：kidsci.app 以前（2026-10）在 `/lab/<實驗>/` 放實驗遊戲，Google 還記得這些網址；
  現在一律 301 轉到 `https://lab.kidsci.app/<實驗>/`，不要刪。

## kidsci.app（2026-12-03）
kidsci.app 和 科學好好聽.app 連到同一個 Firebase Hosting 網站。為了不讓兩個網域互相分票，
在 Firebase 控制台 → Hosting → 網域 → kidsci.app → 編輯，設成「將這個網域重新導向至其他網域：xn--5usa33m461dd8g.app」：
整站 301、保留路徑（kidsci.app/guide/130 → 科學好好聽.app/guide/130）。這是控制台設定，不在 firebase.json 裡。
`firebase.json` 的 `/lab/**` 轉址仍優先生效（kidsci.app/lab/x → lab.kidsci.app/x）。

## 母站 → 宇宙群島、實驗遊戲（2026-12-03）
每一集的「🎮 玩實驗」「宇宙群島」按鈕（首頁最新節目、節目搜尋結果）和伴讀頁的「聽完來玩」，
都在 build 時讀 `https://play.kidsci.app/data/catalog.json`，用同一集的 Spotify 單集 id 對起來（`src/lib/episode-links.ts`）。
- 不用手動維護：lab 用 `register.py` 登記搭配集數 → 宇宙群島每日流程更新 catalog.json → 母站下次 build 自動出現按鈕。
- 全部集數的對照表在 build 時輸出成 `/episode-links.json`，首頁搜尋時和 `/podcast-list.json` 一起下載。
- 連結帶 `utm_source=kidsci_home`、`utm_campaign=episode_card｜guide_page`，在宇宙群島和實驗遊戲的 GA 可看到母站帶來的流量；
  母站 GA 的 `podcast_episode_click` 事件 `podcast_platform` 為 `lab`／`universe`。
- 讀不到 catalog.json 時按鈕不顯示，build 不會失敗。
