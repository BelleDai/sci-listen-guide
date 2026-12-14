import Link from "next/link";
import type { EpisodeData } from "@/components/episode/EpisodeView";
import type { EpisodeLinks } from "@/lib/episode-links";
import { plainText, type GuideSummary } from "@/lib/guides";
import { withUtm } from "@/lib/site";

/**
 * 伴讀頁最下面的「本集重點整理」：伺服器端產生的靜態 HTML。
 * 伴讀內容平常要一步一步點開（Stepper），搜尋引擎和 AI 爬蟲拿到的原始 HTML 幾乎沒有字；
 * 這裡把重點、名詞解釋、親子討論題和收聽連結寫成一般網頁文字，並連到其他伴讀，讓每一篇都被找得到。
 * 預設展開 <details open> 讓搜尋引擎、AI 爬蟲與家長無需點擊就能直接閱讀完整摘要（孩子可自行收合）。
 */
export default function GuideDetails({
  episode,
  links,
  related,
}: {
  episode: EpisodeData;
  links: EpisodeLinks;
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
      {(links.lab || links.universe) && (
        <nav aria-labelledby="guide-next-title" className="glass-card mb-6 rounded-2xl p-5 sm:p-6">
          <h2 id="guide-next-title" className="text-base font-bold text-foreground sm:text-lg">
            聽完來玩
          </h2>
          <ul className="mt-3 flex flex-col gap-3 sm:flex-row">
            {links.lab && (
              <li className="flex-1">
                <a
                  href={withUtm(links.lab.url, "guide_page")}
                  className="flex h-full min-h-11 items-center gap-3 rounded-xl bg-secondary/15 px-4 py-3 font-semibold text-foreground transition-colors hover:bg-secondary/25"
                >
                  <span className="text-2xl" aria-hidden="true">🎮</span>
                  <span>
                    <span className="block text-xs font-bold text-secondary">實驗遊戲</span>
                    {links.lab.title}
                  </span>
                </a>
              </li>
            )}
            {links.universe && (
              <li className="flex-1">
                <a
                  href={withUtm(links.universe, "guide_page")}
                  className="flex h-full min-h-11 items-center gap-3 rounded-xl bg-accent/10 px-4 py-3 font-semibold text-foreground transition-colors hover:bg-accent/20"
                >
                  <span className="text-2xl" aria-hidden="true">🏝️</span>
                  <span>
                    <span className="block text-xs font-bold text-accent">宇宙群島</span>
                    看這一集住在哪座島
                  </span>
                </a>
              </li>
            )}
          </ul>
        </nav>
      )}

      <details open className="glass-card rounded-2xl p-5 sm:p-6">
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

      {listen.length > 0 && (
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
