import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "找不到這一頁｜科學好好聽",
  robots: { index: false },
};

/** 404：網址打錯或頁面已移除時，帶孩子回到首頁或科普伴讀 */
export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-xl flex-col items-center justify-center px-6 text-center text-foreground">
      <p className="text-5xl" aria-hidden="true">🔭</p>
      <h1 className="mt-4 text-2xl font-black">找不到這一頁</h1>
      <p className="mt-3 leading-7 text-foreground/75">這個網址可能打錯了，或是頁面已經搬家。到首頁或科普伴讀找找看吧！</p>
      <p className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 font-bold">
        <Link href="/" className="underline underline-offset-4">回到科學好好聽首頁</Link>
        <Link href="/guide" className="underline underline-offset-4">全部科普伴讀</Link>
      </p>
    </main>
  );
}
