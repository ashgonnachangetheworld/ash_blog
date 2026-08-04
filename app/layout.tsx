import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { getSiteUrl } from "@/lib/site-url";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: { default: "Ash Blog", template: "%s · Ash Blog" },
  description: "Ash의 프로젝트, 교육, 공부와 생각을 기록하는 독립 블로그입니다.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <body>{children}<Analytics /></body>
    </html>
  );
}
