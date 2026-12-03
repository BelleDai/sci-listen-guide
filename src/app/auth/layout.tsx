import type { Metadata } from "next";

// 登入轉址頁：不需要被搜尋引擎收錄
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return children;
}
