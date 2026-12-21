import type { MetadataRoute } from "next";

// 크롤링 자체는 허용해야 카카오톡/X 가 링크 미리보기(OG)를 가져갈 수 있다.
// 검색 노출은 layout.tsx 의 <meta name="robots" content="noindex"> 로 막는다.
export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: "*", allow: "/" }] };
}
