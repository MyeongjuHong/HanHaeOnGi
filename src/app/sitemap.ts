import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site";

// 검색에 노출할 페이지는 랜딩 하나뿐. 카드 페이지(/c/*)는 절대 넣지 않는다.
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: new URL("/", getSiteUrl()).toString(), changeFrequency: "monthly", priority: 1 }];
}
