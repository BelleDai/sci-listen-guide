/**
 * 首頁區塊的科學圖案（純裝飾）。為了不讓畫面雜亂：
 * - 每個區塊最多一種圖案，以同色調為主，亮色只點綴一小處
 * - 圖案可以從左右與下方超出區塊，但不碰上緣，才不會在 SectionEdge 底下被切平
 */

/** 一圈等高線；其他圈由它縮放而成 */
const CONTOUR =
  "M104 -30C124 14 78 40 62 70C44 106 -18 96 -52 74C-92 48 -84 10 -108 -18C-128 -56 -74 -92 -30 -78C2 -68 14 -100 50 -92C84 -84 92 -58 104 -30Z";

interface RingsProps {
  className: string;
}

/** Podcast：往外擴散的聲波 */
function SoundRings({ className }: RingsProps) {
  return (
    <svg viewBox="-200 -200 400 400" className={`absolute ${className}`}>
      <g fill="none" stroke="currentColor" strokeWidth="26">
        {[50, 102, 154].map((r) => (
          <circle key={r} r={r} />
        ))}
      </g>
    </svg>
  );
}

const SOUND_BARS = [44, 96, 64, 128, 80, 40];

/** 宇宙群島、常見問題：行星軌道 */
function Orbits({ className, planet, planetX }: RingsProps & { planet: string; planetX: number }) {
  return (
    <svg viewBox="-200 -200 400 400" className={`absolute ${className}`}>
      <circle r="42" fill="currentColor" />
      <g fill="none" stroke="currentColor" strokeWidth="2.5">
        {[82, 126, 170].map((r) => (
          <circle key={r} r={r} />
        ))}
      </g>
      {/* 行星落在中間那條軌道、偏畫面內側，留在內文兩旁的空白處 */}
      <circle cx={planetX} cy="-118" r="10" className={planet} />
    </svg>
  );
}

/** 學習資源：地圖等高線 */
function Contours({ className }: RingsProps) {
  return (
    <svg viewBox="-200 -200 400 400" className={`absolute ${className}`}>
      <g fill="none" stroke="currentColor">
        {[0.26, 0.56, 0.87, 1.18, 1.5].map((scale) => (
          <path key={scale} d={CONTOUR} transform={`scale(${scale})`} strokeWidth={9 / scale} />
        ))}
      </g>
    </svg>
  );
}

function Backdrop({ children }: { children: React.ReactNode }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {children}
    </div>
  );
}

export function SoundPattern() {
  return (
    <Backdrop>
      <SoundRings className="-right-36 top-6 w-72 text-home-sun/25 sm:-right-72 sm:top-10 sm:w-[600px]" />
      <SoundRings className="-bottom-44 -left-52 hidden w-[480px] text-home-sun/25 sm:block" />
      <svg viewBox="0 0 130 128" className="absolute left-5 top-[46%] hidden w-24 xl:block 2xl:left-16 2xl:w-32">
        {SOUND_BARS.map((height, index) => (
          <rect
            key={index}
            x={index * 22}
            y={(128 - height) / 2}
            width="12"
            height={height}
            rx="6"
            className={index % 2 ? "fill-home-sun" : "fill-home-aqua"}
          />
        ))}
      </svg>
    </Backdrop>
  );
}

export function OrbitPattern() {
  return (
    <Backdrop>
      <Orbits className="-right-36 top-4 w-72 text-white/10 sm:-right-80 sm:top-6 sm:w-[680px]" planet="fill-home-aqua" planetX={-45} />
      <Orbits className="-bottom-52 -left-60 hidden w-[600px] text-white/10 sm:block" planet="fill-home-sun" planetX={45} />
    </Backdrop>
  );
}

/** YouTube：地層，呼應恐龍冒險；右下角藏一顆菊石化石 */
export function StrataPattern() {
  return (
    <Backdrop>
      <svg viewBox="0 0 1440 360" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-60 w-full text-home-night/20 sm:h-[360px]">
        <g fill="currentColor">
          <path d="M0 70C240 10 460 120 760 74S1240 10 1440 62V360H0Z" />
          <path d="M0 160C260 214 500 108 800 160S1260 200 1440 134V360H0Z" />
          <path d="M0 256C220 206 520 286 780 236S1220 226 1440 262V360H0Z" />
        </g>
      </svg>
      <svg viewBox="-60 -60 120 120" className="absolute bottom-[120px] right-[19%] hidden w-24 sm:block">
        <path
          d="M46 10C40 40 4 54 -22 38C-48 22 -48 -16 -24 -32C-2 -46 28 -34 32 -10C35 12 14 28 -6 22C-24 16 -26 -8 -10 -16C4 -22 18 -10 12 2"
          fill="none"
          strokeWidth="9"
          strokeLinecap="round"
          className="stroke-home-sun"
        />
      </svg>
    </Backdrop>
  );
}

/** 互動實驗室：泡泡與一個分子模型 */
export function BubblePattern() {
  return (
    <Backdrop>
      <svg viewBox="0 0 300 640" className="absolute -right-20 top-10 w-44 text-white/40 sm:-right-24 sm:top-16 sm:w-[340px]">
        <g fill="currentColor">
          <circle cx="190" cy="130" r="104" />
          <circle cx="62" cy="258" r="24" />
          <circle cx="206" cy="330" r="52" />
          <circle cx="120" cy="420" r="14" />
          <circle cx="222" cy="510" r="78" />
        </g>
      </svg>
      <svg viewBox="0 0 300 300" className="absolute -bottom-24 -left-28 hidden w-80 text-white/40 sm:block">
        <circle cx="150" cy="150" r="140" fill="currentColor" />
      </svg>
      <svg viewBox="0 0 130 130" className="absolute left-5 top-[42%] hidden w-24 xl:block 2xl:left-20 2xl:w-32">
        <path d="M62 66L22 30M62 66L108 42M62 66L70 114" strokeWidth="8" className="stroke-home-teal" />
        <circle cx="62" cy="66" r="24" className="fill-home-teal" />
        <circle cx="22" cy="30" r="14" className="fill-home-coral" />
        <circle cx="108" cy="42" r="14" className="fill-home-coral" />
        <circle cx="70" cy="114" r="14" className="fill-home-coral" />
      </svg>
    </Backdrop>
  );
}

export function ContourPattern() {
  return (
    <Backdrop>
      <Contours className="-right-32 top-4 w-72 text-white/35 sm:-right-52 sm:top-6 sm:w-[600px]" />
      <Contours className="-bottom-40 -left-60 hidden w-[600px] text-white/35 sm:block" />
    </Backdrop>
  );
}
