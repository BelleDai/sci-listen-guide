interface Props {
  id: string;
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** 所在區塊的底色深淺，決定文字顏色；vivid 是黃、湖水綠等飽和底色 */
  tone?: "light" | "vivid" | "dark";
  className?: string;
}

/** 首頁各區塊共用的標題 */
export default function SectionHeading({ id, eyebrow, title, description, tone = "light", className = "" }: Props) {
  const dark = tone === "dark";
  const eyebrowColor = { light: "text-home-rust", vivid: "text-home-ink", dark: "text-home-sun" }[tone];
  return (
    <div className={className}>
      {eyebrow && (
        <p className={`mb-1.5 text-sm font-black tracking-[0.16em] ${eyebrowColor}`}>{eyebrow}</p>
      )}
      <h2
        id={id}
        className={`text-balance text-[2rem] font-black leading-[1.15] sm:text-5xl ${dark ? "text-white" : "text-home-ink"}`}
      >
        {title}
      </h2>
      {description && (
        <p className={`mt-3 text-base font-medium leading-7 sm:text-lg sm:leading-8 ${dark ? "text-white/90" : "text-home-ink/90"}`}>
          {description}
        </p>
      )}
    </div>
  );
}
