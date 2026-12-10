# 📊 科學好好聽 — Google Analytics 4 追蹤說明文件

> **GA4 評估 ID**：`G-CHY03T07V7`（帳戶 `listensci` / 資源 `webpage` `p510049727`）  
> **GA4 後台入口**：https://analytics.google.com/

---

## 一、自動追蹤（GA4 內建，不需設定）

| 追蹤內容 | 說明 | GA4 事件名稱 |
|---|---|---|
| **頁面瀏覽** | 每次進入任何頁面（首頁、`/guide/[id]`）自動記錄 | `page_view` |
| **用戶身份** | 裝置類型、作業系統、瀏覽器、語言、國家 / 城市 | 維度報告 |
| **停留時間** | 使用者在頁面上的參與時間（視窗處於前景的時間） | `user_engagement` |
| **第一次造訪** | 新訪客 vs. 回頭訪客 | `first_visit` |
| **工作階段** | 每次連續瀏覽的時間段 | `session_start` |
| **滾動深度** | 是否滾動至頁面底部 90% | `scroll` |

---

## 二、自訂事件追蹤（程式碼已埋入）

### 🏠 首頁行為

> **回答你的問題**：「到 home 後有沒有進入 `/guide` 頁？」
> → 透過 GA4 **路徑探索**（Funnel Exploration）即可看到從 `/` → `/guide/[id]` 的轉換率。

---

### 📖 EpisodeView 各階段進入（漏斗）

| 事件名稱 | 觸發時機 | 重要參數 |
|---|---|---|
| `episode_landed` | 使用者剛進入單集頁面時自動觸發 | `episode_id`, `episode_title`, `entry_source` ("podcast" 或 "search_or_other") |
| `episode_step_reached` | 使用者按下「下一步」進入各章節 | `step_number` (2~4), `episode_id`, `episode_title` |
| `episode_completed` | 使用者點擊「我是小小科學家，任務達成！」 | `episode_id`, `episode_title` |

**漏斗對應關係**：

```
s1 (Hero + Glossary)  →  step_number: 2  →  s2 (重點整理)
s2 (重點整理)         →  step_number: 3  →  s3 (動動腦)
s3 (動動腦)           →  step_number: 4  →  s4 (親子討論)
s4 完成               →  episode_completed
```

**分析應用**：
- 透過 `episode_landed` 的 `entry_source` 參數可以精準算出「Podcast 聽眾導流」vs「SEO/搜尋新客」的比例。
- 註：若以搜尋進入（無 `?source=podcast`），使用者會自動跳至 `step_number: 2`（看見重點整理）。
- 若 `step_number: 4` 的人多，但 `episode_completed` 很少 → 親子討論後沒按任務達成

---

### 💬 解答展開行為

| 事件名稱 | 觸發時機 | 參數 `section_id` |
|---|---|---|
| `answer_opened` | 展開「聽聽科學隊長怎麼說」 | `audio_question` (動動腦答案) |
| `answer_opened` | 展開「聽聽科學隊長怎麼說」 | `family_discussion` (親子討論答案) |

**分析應用**：
- `answer_opened` 開啟率高 → 使用者對內容有高度好奇心，內容品質佳
- 某集 `answer_opened` 低 → 問題設計可能不吸引人

---

### 🔊 語音朗讀互動

| 事件名稱 | 觸發時機 | 重要參數 |
|---|---|---|
| `tts_play` | 點擊任何有「小喇叭」的文字段落或名詞解釋 | `content_type`, `episode_id` |

**參數 `content_type` 可能的值**：
- `takeaway`：重點回顧區塊
- `audio_question_desc`：動動腦挑戰的問題描述
- `audio_question_ans`：動動腦挑戰的參考解答
- `family_discussion_desc`：親子討論的問題描述
- `family_discussion_ans`：親子討論的參考解答
- `glossary`：名詞解釋卡片

**分析應用**：
- 了解使用者最常聽哪些類型的語音內容。
- 如果解答類的點擊特別高，表示小朋友需要語音輔助來理解較長的內容。

---

### 🎧 外部平台導流（訂閱意圖）

| 事件名稱 | 觸發時機 | 參數 `outbound_platform` | 參數 `outbound_source` |
|---|---|---|---|
| `outbound_click` | 點擊首頁 Podcast 區塊的節目追蹤入口 | `apple_podcasts` / `spotify` / `youtube` / `kkbox` | `home_podcast_section` |
| `outbound_click` | 點擊首頁最新集數的收聽按鈕 | `apple_podcasts` / `spotify` / `firstory` | `home_latest` |
| `outbound_click` | 點擊首頁搜尋結果的收聽按鈕 | `apple_podcasts` / `spotify` / `firstory` | `home_search` |
| `outbound_click` | 點擊 Apple Podcasts 按鈕 | `apple_podcasts` | `player_launch` |
| `outbound_click` | 點擊 Spotify 按鈕 | `spotify` | `player_launch` |
| `outbound_click` | 點擊 Apple 浮動按鈕 | `apple_podcasts` | `speed_dial` |
| `outbound_click` | 點擊 Spotify 浮動按鈕 | `spotify` | `speed_dial` |
| `outbound_click` | 點擊 Apple Podcasts 連結 | `apple_podcasts` | `footer` |
| `outbound_click` | 點擊 Facebook 連結 | `facebook` | `footer` |
| `outbound_click` | 點擊其他 Footer 連結 | `科學好好聽.app` 等 | `footer` |

> ⚠️ **技術限制**：我們只能追蹤「點擊跳轉」這個動作。使用者進入 Apple Podcasts / Spotify 之後是否訂閱，屬於第三方 App 內部行為，無法取得。

### 🏠 首頁改版事件（2026-10 新增）

首頁的外連點擊會**同時**送出既有的 `outbound_click`（維持舊報表可用）以及下列較細的事件。分析時請擇一使用，不要把兩者相加。

| 事件名稱 | 觸發時機 | 參數 |
|---|---|---|
| `podcast_episode_click` | 點擊首頁某一集的收聽按鈕（最新集數或搜尋結果） | `podcast_episode_id`（Firstory GUID）、`podcast_episode_title`、`podcast_platform`、`click_source`（`home_latest` / `home_search`） |
| `podcast_platform_click` | 點擊首頁 Podcast 區塊的節目追蹤入口 | `podcast_platform`、`click_source`（`home_podcast_section`） |
| `hero_card_click` | 點擊 Hero 精選卡片的按鈕 | `hero_card_id`、`hero_card_position`（1 起算） |
| `interactive_lab_click` | 點擊互動實驗室的作品卡片 | `lab_id`、`lab_title`、`lab_position`（1 起算） |
| `solar_video_play` | Solar Star 影片開始播放：使用者點擊（此時才載入 YouTube 播放器），或上一支播完後自動播下一支 | `video_id`（YouTube ID）、`video_title`、`video_position`（1 起算）、`play_trigger`（`click` / `autoplay_next`） |
| `learning_resource_click` | 點擊「更多親子學習資源」的今日伴讀或今日關卡 | `resource_type`（`guide` / `game`）、`resource_id`（伴讀 id 或關卡 id）、`resource_position`（1 起算） |
| `universe_click` | 點擊宇宙群島區塊的入口、地圖或某座島 | `universe_target`（島的 id，例如 `dino`；主入口為 `home`）、`click_source`（`home_universe_section`） |

> 💡 首頁連到宇宙群島（play.kidsci.app）的連結都帶有 `utm_source=kidsci_home`、`utm_medium=referral`，`utm_campaign` 區分來源：`universe_section`（宇宙群島區塊）、`hero_card`（Hero 卡片）、`footer`。宇宙群島使用另一個 GA4 資源（`G-TCSFN9XXEL`），要在那邊的「流量開發」報表依 UTM 查看從官網來的訪客。

> 💡 `solar_video_play` 代表「開始播放」，不代表影片實際看完；觀看時長請到 YouTube Studio 查看。`play_trigger = autoplay_next` 表示前一支已完整播完，可用來估算看完的比例。
> 互動實驗室「看全部互動作品」、Solar Star「到 YouTube 看更多」與首頁 Footer 的外部連結會送出 `outbound_click`（`outbound_source` = `home_explore_section` / `home_solar_section` / `home_footer`）。伴讀頁仍使用原本的 Footer（`outbound_source` = `footer`）。

> ⚠️ `podcast_platform_click` 代表「點擊前往平台」，**不等於**成功追蹤／訂閱。

---

## 三、尚未追蹤（建議未來補強）

| 行為 | 建議方式 |
|---|---|
| 首頁「最新精選」點擊哪一集 | 在 `<Link href="/guide/[id]">` 加 `onClick → trackEvent("home_episode_click", {episode_id})` |
| 搜尋行為：用戶搜尋了什麼關鍵字 | 在 `Header.tsx` 搜尋送出時加 `trackEvent("search", {search_term})` |

---

## 四、在 GA4 後台怎麼看這些數據

### 📍 Step 1：確認事件有在收集

**路徑**：`報告 → 生命週期 → 互動 → 事件`

- 左側選「事件」
- 你應該會看到 `episode_step_reached`、`answer_opened`、`outbound_click` 等自訂事件
- ⏰ **注意**：新事件最多需要 **24~48 小時** 才會出現在報告中

---

### 📍 Step 2：查看訪客基本輪廓（他們是誰？）

**路徑**：`報告 → 用戶 → 使用者人口統計`

你可以看到：
- 國家 / 城市分布
- 年齡與性別（若樣本足夠）
- 裝置類型（手機 vs. 電腦）
- 瀏覽器與作業系統

---

### 📍 Step 3：查看最受歡迎的內容（他們對什麼有興趣？）

**路徑**：`報告 → 生命週期 → 互動 → 網頁和畫面`

- 依「觀看次數」排序
- 你會看到哪些 `/guide/[id]` 集數最多人造訪
- 這就是最受歡迎的主題！

---

### 📍 Step 4：查看停留時間（看多久？）

**路徑**：`報告 → 生命週期 → 互動 → 網頁和畫面`

欄位：
- `平均參與時間` → 真正有在看頁面（非背景）的時間
- `參與的工作階段數` → 多少次有效瀏覽

---

### 📍 Step 5：建立漏斗分析（從哪裡開始離開？）

**路徑**：`探索 → 建立新探索 → 漏斗探索`

設定步驟：
1. 點擊右上角「探索」→「漏斗探索」
2. 設定以下步驟：

| 步驟 | 設定方式 |
|---|---|
| Step 1：進入首頁 | 事件：`page_view`，參數：`page_location` 包含 `/` |
| Step 2：進入單集頁 | 事件：`page_view`，參數：`page_location` 包含 `/guide/` |
| Step 3：進入重點整理 | 事件：`episode_step_reached`，`step_number` = 2 |
| Step 4：進入動動腦 | 事件：`episode_step_reached`，`step_number` = 3 |
| Step 5：進入親子討論 | 事件：`episode_step_reached`，`step_number` = 4 |
| Step 6：完成任務 | 事件：`episode_completed` |

3. 點擊「套用」後，漏斗圖表會顯示每一步的轉換率與流失人數。

---

### 📍 Step 6：查看平台導流效果（Spotify / Apple 點擊）

**路徑**：`探索 → 自由格式探索`

設定方式：
1. 維度：`事件名稱`、`自訂參數 → outbound_platform`、`自訂參數 → outbound_source`
2. 指標：`事件計數`
3. 篩選器：事件名稱 = `outbound_click`

這樣就能看出哪個平台被點最多次、從哪個地方（player 或 footer）導流過去。

---

### 📍 Step 7：設定「轉換目標」（最重要！）

**路徑**：`管理（齒輪）→ 事件 → 將事件標記為轉換`

建議標記以下事件為「轉換」：
- ✅ `episode_completed`（完課）
- ✅ `outbound_click`（導流訂閱意圖）

這樣 GA4 首頁就會優先顯示這兩個關鍵行為的達成率，讓你一眼看出整體效果。

---

## 五、事件參數查詢（Custom Dimensions 設定）

GA4 預設不會在報告中顯示你的自訂參數（如 `episode_id`、`platform`）。需要先在後台登記：

**路徑**：`管理 → 自訂定義 → 建立自訂維度`

| 維度名稱 | 範圍 | 事件參數名稱 |
|---|---|---|
| Episode ID | 事件 | `episode_id` |
| Episode Title | 事件 | `episode_title` |
| Step Number | 事件 | `step_number` |
| Outbound Platform | 事件 | `outbound_platform` |
| Outbound Source | 事件 | `outbound_source` |
| Entry Source | 事件 | `entry_source` |
| Section ID | 事件 | `section_id` |
| Content Type | 事件 | `content_type` |
| Podcast Episode ID | 事件 | `podcast_episode_id` |
| Podcast Platform | 事件 | `podcast_platform` |
| Click Source | 事件 | `click_source` |
| Hero Card ID | 事件 | `hero_card_id` |
| Lab ID | 事件 | `lab_id` |
| Video ID | 事件 | `video_id` |
| Play Trigger | 事件 | `play_trigger` |
| Universe Target | 事件 | `universe_target` |

> 💡 **重要提醒**：請勿使用 `platform` 或 `source` 作為事件參數名稱，因為它們是 GA4 的系統保留字，會導致數據變成 `(not set)`。

> 💡 設定完成後，這些維度就能在「探索」報告中自由使用，做出你想要的任何組合分析！
