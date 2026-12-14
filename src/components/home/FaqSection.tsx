import { HelpCircle } from "lucide-react";

export interface HomeFaqItem {
  question: string;
  answer: string;
}

/**
 * 首頁常見問題資料：同時用於頁面可見內容與首頁 FAQPage JSON-LD，
 * 確保結構化資料與使用者實際看到的問答 100% 一致（符合 Google FAQPage 規範與 AI 搜尋引用）。
 */
export function getHomeFaqItems(episodeCount: number): HomeFaqItem[] {
  const countLabel = episodeCount > 0 ? `超過 ${episodeCount} 集` : "超過 200 集";
  return [
    {
      question: "《科學好好聽》適合幾歲的小朋友收聽？",
      answer:
        "主要為 4 到 12 歲（幼兒園中大班至國小六年級）的孩子設計，以台灣繁體中文與生活化故事講解科學原理，也非常適合家長在開車通勤或睡前與孩子一起共聽討論。",
    },
    {
      question: "《科學好好聽》可以免費收聽嗎？要去哪裡聽？",
      answer: `可以！目前累積${countLabel}兒童科普故事（包含大量免費收聽集數與訂閱專屬進階單元），可在 Apple Podcasts、Spotify、KKBOX、YouTube，或直接打開免安裝的 3D「宇宙群島」（play.kidsci.app）線上收聽。`,
    },
    {
      question: "節目涵蓋哪些科學主題？每集長度大約多久？",
      answer:
        "內容橫跨太空天文、火山與地球板塊、恐龍與化石、動物機制、人體奧秘、物理工程、科技與科學家故事等 22 座主題島嶼；每集約 10 至 30 分鐘，並持續每週更新。",
    },
    {
      question: "聽完 Podcast 後，要怎麼搭配「科普伴讀」和「互動實驗室」？",
      answer:
        "每一集都能在官網免費閱讀「科普伴讀」（含本集重點整理、科學名詞解釋與親子討論題），也能直接前往「互動實驗室」（lab.kidsci.app）操作超過 200 款互動科學模擬遊戲，讓孩子動手驗證故事裡的科學原理。",
    },
    {
      question: "《科學好好聽》是誰製作的？內容準確嗎？",
      answer:
        "由台大資工博士「科學爸爸 Kyle」創辦，初衷是為熱愛科學的孩子打造高品質的台灣繁體中文原創科普內容，曾獲 Apple Podcasts 科學類冠軍，每集知識均經過核對與親子共學設計。",
    },
    {
      question: "手機和平板能直接玩實驗遊戲嗎？需要註冊或付費嗎？",
      answer:
        "宇宙群島、科普伴讀與 200 多款互動實驗遊戲都支援手機、平板與電腦瀏覽器直接開啟，完全免費且免註冊即可體驗；僅官網「科學闖關小遊戲」提供登入功能以保存孩子的答題進度與勳章紀錄。",
    },
  ];
}

export default function FaqSection({ items }: { items: HomeFaqItem[] }) {
  if (items.length === 0) return null;

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="section-band scroll-mt-20 px-4 py-10 sm:py-14"
    >
      <div className="mx-auto w-full max-w-5xl">
        <div className="mb-6 max-w-2xl sm:mb-8">
          <p className="mb-2 text-xs font-bold tracking-[0.18em] text-accent/80">FAQ</p>
          <h2 id="faq-heading" className="flex items-center gap-2 text-2xl font-extrabold text-white sm:text-3xl">
            <HelpCircle className="h-6 w-6 text-secondary" aria-hidden="true" />
            家長常見問題
          </h2>
          <p className="mt-3 text-base leading-7 text-white/75 sm:text-lg sm:leading-8">
            關於適齡範圍、免費收聽管道與科普互動工具，一次解答
          </p>
        </div>

        <dl className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {items.map((item) => (
            <div
              key={item.question}
              className="rounded-2xl border border-white/12 bg-[#1e1c2a]/75 p-5 sm:p-6"
            >
              <dt className="text-base font-bold leading-snug text-white sm:text-lg">
                {item.question}
              </dt>
              <dd className="mt-2.5 text-sm leading-7 text-white/75 sm:text-base">
                {item.answer}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
