import { YouTubeIcon } from "@/components/home/PlatformIcons";

/** 立體貼紙電視機：Podcast 的兩位小主角出現在螢幕裡，右下角是 YouTube 標誌（純裝飾） */
export default function YouTubeTv({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`home-sticker select-none ${className}`}>
      <svg viewBox="0 0 120 52" className="mx-auto -mb-1 block w-[34%]">
        <path d="M60 52 24 10M60 52 98 13" stroke="#fff" strokeWidth="8" strokeLinecap="round" />
        <circle cx="22" cy="10" r="10" className="fill-home-sun" />
        <circle cx="99" cy="12" r="10" className="fill-home-aqua" />
      </svg>
      <div className="relative rounded-[2rem] border-[6px] border-white bg-home-coral p-2.5 sm:rounded-[2.5rem] sm:p-3.5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/home/brand/youtube-tv.webp"
          alt=""
          width={800}
          height={450}
          loading="lazy"
          decoding="async"
          className="block h-auto w-full rounded-[1.25rem] border-4 border-home-ink sm:rounded-[1.625rem]"
        />
        <span className="absolute -bottom-5 -right-4 grid h-16 w-20 rotate-6 place-items-center rounded-3xl bg-white text-[#ff0000] sm:-bottom-6 sm:-right-6 sm:h-20 sm:w-[6.5rem]">
          <YouTubeIcon className="h-11 w-11 sm:h-14 sm:w-14" />
        </span>
      </div>
      <div className="flex justify-between px-[16%]">
        <span className="h-4 w-5 rounded-b-lg bg-white" />
        <span className="h-4 w-5 rounded-b-lg bg-white" />
      </div>
    </div>
  );
}
