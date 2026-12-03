import Link from "next/link";
import type { EpisodeData } from "@/components/episode/EpisodeView";
import { plainText, type GuideSummary } from "@/lib/guides";

/**
 * 伴讀頁最下面的「本集重點整理」：伺服器端產生的靜態 HTML。
 * 伴讀內容平常要一步一步點開（Stepper），搜尋引擎和 AI 爬蟲拿到的原始 HTML 幾乎沒有字；
 * 這裡把重點、名詞解釋、親子討論題和收聽連結寫成一般網頁文字，並連到其他伴讀，讓每一篇都被找得到。
 * 詳細內容收在 <details> 裡，不打斷孩子的闖關流程。
 */
export default function GuideDetails({
  episode,
  universePage,
  related,
}: {
  episode: EpisodeData;
  universePage?: string;
  related: GuideSummary[];
}) {
  const takeaways = (episode.KeyTakeaway ?? []).filter((k) => k?.content);
  const glossary = (episode.Glossary ?? []).filter((g) => g?.term);
  const discussion = (episode.FamilyDiscussion ?? []).filter((d) => d?.topic);
  const tags = Array.isArray(episode.Tags) ? episode.Tags : [];
  const listen = [
    { label: "Spotify", href: episode.Spotify },
    { label: "Apple Podcasts", href: episode.ApplePodcast },
  ].filter((item): item is { label: string; href: string } => typeof item.href === "string" && item.href.startsWith("https://"));

  return (
    <section
      aria-labelledby="guide-details-title"
      className="mx-auto w-full max-w-3xl px-4 pb-16 pt-4 text-sm leading-7 text-foreground/80 sm:text-base"
    >
      <details className="glass-card rounded-2xl p-5 sm:p-6">
        <summary className="cursor-pointer select-none font-bold text-foreground">
          <h2 id="guide-details-title" className="inline text-base sm:text-lg">
            給大人：本集重點整理
          </h2>
        </summary>
        <div className="mt-4 space-y-5">
          <p>
            《科學好好聽》{episode.Title}
            {tags.length > 0 && <>：這一集聊到{tags.slice(0, 6).join("、")}。</>}
          </p>

          {takeaways.length > 0 && (
            <div>
              <h3 className="mb-1 font-bold text-foreground">這一集的重點</h3>
              <ul className="list-disc space-y-1 pl-5">
                {takeaways.map((k, i) => (
                  <li key={i}>{plainText(k.content)}</li>
                ))}
              </ul>
            </div>
          )}

          {glossary.length > 0 && (
            <div>
              <h3 className="mb-1 font-bold text-foreground">名詞解釋</h3>
              <dl className="space-y-1">
                {glossary.map((g, i) => (
                  <div key={i}>
                    <dt className="inline font-semibold text-foreground">{g.term}：</dt>
                    <dd className="inline">{plainText(g.explanation || g.definition)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {discussion.length > 0 && (
            <div>
              <h3 className="mb-1 font-bold text-foreground">親子一起聊</h3>
              <ul className="list-disc space-y-1 pl-5">
                {discussion.map((d, i) => (
                  <li key={i}>
                    <span className="font-semibold text-foreground">{d.topic}</span>
                    {d.description && <>：{plainText(d.description)}</>}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </details>

      {(listen.length > 0 || universePage) && (
        <nav aria-label="收聽這一集" className="mt-6">
          <h2 className="mb-1 font-bold text-foreground">收聽這一集</h2>
          <ul className="flex flex-wrap gap-x-5 gap-y-1">
            {listen.map((item) => (
              <li key={item.label}>
                <a href={item.href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-foreground">
                  {item.label}
                </a>
              </li>
            ))}
            {universePage && (
              <li>
                <a href={universePage} className="underline underline-offset-4 hover:text-foreground">
                  在宇宙群島看這一集
                </a>
              </li>
            )}
          </ul>
        </nav>
      )}

      {related.length > 0 && (
        <nav aria-label="更多科普伴讀" className="mt-6">
          <h2 className="mb-1 font-bold text-foreground">更多科普伴讀</h2>
          <ul className="list-disc space-y-1 pl-5">
            {related.map((guide) => (
              <li key={guide.id}>
                <Link href={`/guide/${guide.id}`} className="underline-offset-4 hover:text-foreground hover:underline">
                  {guide.title}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-2">
            <Link href="/guide" className="underline underline-offset-4 hover:text-foreground">
              看全部科普伴讀
            </Link>
            {" · "}
            <Link href="/" className="underline underline-offset-4 hover:text-foreground">
              回到科學好好聽首頁
            </Link>
          </p>
        </nav>
      )}
    </section>
  );
}
