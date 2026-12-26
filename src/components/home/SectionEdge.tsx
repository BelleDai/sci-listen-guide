const SHAPES = {
  wave: "M0 50C180 10 360 10 560 38S940 78 1140 44S1360 20 1440 34V85H0Z",
  arc: "M0 85Q720 -60 1440 85Z",
  double: "M0 58C220 86 440 26 720 46S1200 78 1440 40V85H0Z",
} as const;

/** 雙層波浪上層的亮色帶 */
const DOUBLE_ACCENT = "M0 30C200 70 420 -10 700 22S1180 62 1440 14V85H0Z";

interface Props {
  shape: keyof typeof SHAPES;
  /** 所在區塊的底色，例如 `text-home-cream` */
  className: string;
  flip?: boolean;
}

/**
 * 區塊上緣的造型，往上蓋住前一個區塊的底部。
 * 所在區塊需有 `relative isolate`；前一個區塊底部要用 `EDGE_SPACE` 留出空間。
 */
export default function SectionEdge({ shape, className, flip = false }: Props) {
  return (
    <svg
      viewBox="0 0 1440 84"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 bottom-[calc(100%-1px)] -z-10 h-9 w-full sm:h-[84px] ${flip ? "-scale-x-100" : ""} ${className}`}
    >
      {shape === "double" && <path d={DOUBLE_ACCENT} className="fill-home-sun" />}
      <path d={SHAPES[shape]} fill="currentColor" />
    </svg>
  );
}

/** 下一個區塊有 SectionEdge 時，這個區塊底部的留白 */
export const EDGE_SPACE = "pb-24 sm:pb-40";
