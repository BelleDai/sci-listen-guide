import { Award, Check, GraduationCap, ThumbsUp } from "lucide-react";
import HighlightText from "@/components/home/HighlightText";
import { PillIcon, pillClass } from "@/components/home/Pill";
import SectionEdge, { EDGE_SPACE } from "@/components/home/SectionEdge";
import SectionHeading from "@/components/home/SectionHeading";
import type { BrandContent } from "@/lib/home-content";

const credentialIcons = { graduation: GraduationCap, award: Award };

export default function BrandSection({ content }: { content: BrandContent }) {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className={`relative isolate scroll-mt-16 bg-home-cream px-4 pt-16 text-home-ink sm:pt-24 ${EDGE_SPACE}`}
    >
      <SectionEdge shape="wave" className="text-home-cream" flip />
      <div className="mx-auto grid w-full max-w-5xl grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-14">
        <div className="relative mx-auto flex w-full max-w-md justify-center lg:max-w-none">
          <div className="absolute bottom-0 left-1/2 aspect-square w-[88%] max-w-[460px] -translate-x-1/2 rounded-full bg-home-aqua" aria-hidden="true" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={content.image}
            alt={content.imageAlt}
            loading="lazy"
            decoding="async"
            className="home-sticker relative max-h-[400px] w-auto max-w-full -rotate-2 object-contain sm:max-h-[540px]"
          />
        </div>

        <div className="min-w-0">
          <SectionHeading
            id="about-heading"
            eyebrow={content.eyebrow}
            title={<HighlightText text={content.title} highlight={content.titleHighlight} />}
          />

          {content.credentials.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-3">
              {content.credentials.map((credential) => {
                const Icon = credentialIcons[credential.icon];
                return (
                  <li
                    key={credential.text}
                    className="inline-flex items-center gap-1.5 rounded-full bg-home-sun px-4 py-2 text-sm font-black shadow-[0_6px_10px_-2px_hsl(var(--home-ink)/0.35)] ring-[3px] ring-white sm:text-base"
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    {credential.text}
                  </li>
                );
              })}
            </ul>
          )}

          <div className="mt-7 space-y-3.5 text-base font-medium leading-7 text-home-ink sm:text-lg sm:leading-8">
            {content.story.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          {content.values.length > 0 && (
            <ul className="mt-6 grid grid-cols-1 gap-3 text-base font-bold sm:grid-cols-2">
              {content.values.map((value) => (
                <li key={value} className="flex items-center gap-2.5">
                  <span className="grid h-7 w-7 flex-shrink-0 place-items-center rounded-full bg-home-teal text-white" aria-hidden="true">
                    <Check className="h-4 w-4" strokeWidth={3.5} />
                  </span>
                  {value}
                </li>
              ))}
            </ul>
          )}

          {content.cta && (
            <a
              href={content.cta.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`mt-9 ${pillClass("teal")}`}
            >
              {content.cta.label}
              <span className="sr-only">（另開新視窗）</span>
              <PillIcon tone="teal"><ThumbsUp className="h-5 w-5" strokeWidth={2.5} /></PillIcon>
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
