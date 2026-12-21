import type { Metadata, Viewport } from "next";
import { Gowun_Batang, Gowun_Dodum, Nanum_Pen_Script } from "next/font/google";
import { SITE_DESCRIPTION, SITE_NAME, getSiteUrl } from "@/lib/site";
import "./globals.css";

// 한글 폰트는 용량이 커서 preload 하지 않는다 (unicode-range 로 필요한 조각만 받음)
const serif = Gowun_Batang({
  weight: ["400", "700"],
  variable: "--font-gowun-batang",
  preload: false,
  display: "swap",
});
const sans = Gowun_Dodum({
  weight: "400",
  variable: "--font-gowun-dodum",
  preload: false,
  display: "swap",
});
const hand = Nanum_Pen_Script({
  weight: "400",
  variable: "--font-nanum-pen",
  preload: false,
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: { default: SITE_NAME, template: `%s · ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  // 기본은 검색 차단. 검색 노출이 필요한 페이지(랜딩)만 개별로 허용한다.
  // robots.txt 로 막으면 카카오/X 크롤러가 미리보기를 못 가져오므로 meta 태그로만 막는다.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#0e1733",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko" className={`${serif.variable} ${sans.variable} ${hand.variable}`}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
