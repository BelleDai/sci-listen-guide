import SectionEdge, { EDGE_SPACE } from "@/components/home/SectionEdge";
import SectionHeading from "@/components/home/SectionHeading";
import { OrbitPattern } from "@/components/home/SectionPattern";
import Sticker from "@/components/home/Sticker";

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
      question: "《科學好好聽》有適合孩子看的科學影片嗎？",
      answer:
        "有！YouTube 頻道「科學好好聽」（@kidscitw）提供免費的繁體中文兒童科學動畫：「好奇號・宇宙大冒險」目前播出恐龍時光大冒險，每集約 13 分鐘；「太陽系小劇場」用不到一分鐘的短片解答太陽系的小問題。官網的影片放映室也能直接觀看，並附上文字介紹。",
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
      className={`relative isolate scroll-mt-16 bg-home-navy px-4 pt-16 text-white sm:pt-24 ${EDGE_SPACE}`}
    >
      <SectionEdge shape="double" className="text-home-navy" />
      <OrbitPattern />
      <Sticker name="jelly" className="-top-10 right-5 w-20 rotate-12 sm:-top-16 sm:right-[7%] sm:w-36" />
      <div className="mx-auto w-full max-w-5xl">
        <SectionHeading
          id="faq-heading"
          eyebrow="FAQ"
          tone="dark"
          title="家長常見問題"
          description="關於適齡範圍、免費收聽管道與科普互動工具，一次解答"
          className="mb-10 max-w-2xl"
        />

        <dl className="grid grid-cols-1 gap-5 text-home-ink md:grid-cols-2">
          {items.map((item) => (
            <div
              key={item.question}
              className="rounded-[1.75rem] bg-white p-6 md:last:odd:col-span-2 shadow-[0_18px_26px_-14px_hsl(var(--home-ink)/0.4)] sm:p-7"
            >
              <dt className="text-lg font-black leading-snug sm:text-xl">
                {item.question}
              </dt>
              <dd className="mt-2.5 text-base font-medium leading-7 text-home-ink/90">
                {item.answer}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
