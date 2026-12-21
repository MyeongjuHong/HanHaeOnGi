import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        source: "/c/:path*",
        headers: [
          // 카드 페이지에서 외부로 나갈 때 카드 URL(=비밀 링크)이 Referer 로 새지 않게
          { key: "Referrer-Policy", value: "no-referrer" },
          // HTML 뿐 아니라 썸네일 이미지 URL 도 검색 색인 금지
          { key: "X-Robots-Tag", value: "noindex, nofollow, noimageindex" },
        ],
      },
    ];
  },
};

export default nextConfig;
