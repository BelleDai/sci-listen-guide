const STICKERS = {
  rocket: [570, 768],
  saturn: [381, 224],
  jelly: [400, 444],
  balloons: [332, 387],
  star: [338, 334],
  chest: [538, 491],
  dino: [508, 538],
  compass: [328, 256],
  flask: [312, 420],
} as const;

interface Props {
  name: keyof typeof STICKERS;
  /** 位置、寬度與旋轉角度；所在容器需有 `relative` */
  className: string;
}

/** 立體貼紙（純裝飾，不擋點擊）。圖檔在 public/home/stickers，已含白邊 */
export default function Sticker({ name, className }: Props) {
  const [width, height] = STICKERS[name];
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/home/stickers/${name}.webp`}
      alt=""
      width={width}
      height={height}
      loading="lazy"
      decoding="async"
      className={`home-sticker pointer-events-none absolute z-10 h-auto select-none ${className}`}
    />
  );
}
