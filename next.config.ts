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
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // 다른 사이트가 우리 화면을 자기 페이지 안에 끼워 넣지 못하게
          { key: "X-Frame-Options", value: "DENY" },
          // 스크립트 제한(script-src)은 넣지 않는다: 요청마다 nonce 가 필요해 정적 페이지를 쓸 수 없게 된다
          {
            key: "Content-Security-Policy",
            value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'",
          },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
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
