import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site";

// 크롤링 자체는 허용해야 카카오/X 가 링크 미리보기(OG)를 가져갈 수 있다.
// 카드 페이지의 검색 노출은 noindex(meta + X-Robots-Tag 헤더)로 막는다.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/" }],
    sitemap: new URL("/sitemap.xml", getSiteUrl()).toString(),
  };
}
