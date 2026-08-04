import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { getSiteUrl } from "@/lib/site-url";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: { default: "TOPLUS English", template: "%s · TOPLUS English" },
  description: "교육 서비스와 수업의 실제 변화를 소개합니다.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <body>{children}<Analytics /></body>
    </html>
  );
}
