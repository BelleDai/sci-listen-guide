const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

interface Props {
  text: string;
  highlight?: string | string[];
  /** 標示文字的顏色 */
  className?: string;
}

/** 把文字中的 highlight 片段（可多個）以強調色標示；找不到時原樣輸出 */
export default function HighlightText({ text, highlight, className = "text-home-rust" }: Props) {
  const highlights = (Array.isArray(highlight) ? highlight : highlight ? [highlight] : []).filter(Boolean);
  if (highlights.length === 0) return <>{text}</>;

  const pattern = new RegExp(`(${highlights.map(escapeRegExp).join("|")})`, "g");
  return (
    <>
      {text.split(pattern).map((part, index) =>
        highlights.includes(part) ? (
          <span key={index} className={`inline-block whitespace-nowrap ${className}`}>
            {part}
          </span>
        ) : (
          part
        )
      )}
    </>
  );
}
