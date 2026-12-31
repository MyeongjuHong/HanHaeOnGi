import Link from "next/link";
import { SITE_NAME } from "@/lib/site";

/** 봉투 + 이름 로고. 누르면 랜딩으로 간다. 글자색은 놓인 곳의 색을 따른다 */
export function SiteLogo({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label={`${SITE_NAME} 홈으로`}
      className={`group inline-flex items-center gap-2.5 rounded-md py-1.5 font-serif text-lg font-bold tracking-tight ${className}`}
    >
      <svg
        width="27"
        height="20"
        viewBox="0 0 54 40"
        aria-hidden
        className="transition-transform duration-300 group-hover:-rotate-6"
      >
        {/* 흰 바탕에 붉은 원은 일장기처럼 보이므로 선 봉투 + 하트로 그린다 */}
        <g fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="2" width="50" height="36" rx="5" />
          <path d="M4 5 L19 17 M50 5 L35 17" />
        </g>
        <path
          d="M27 31 C 18 25 16.5 20.5 18 17 C 19.8 13 25 13.4 27 17.4 C 29 13.4 34.2 13 36 17 C 37.5 20.5 36 25 27 31Z"
          fill="#d4606c"
        />
      </svg>
      {SITE_NAME}
    </Link>
  );
}
