"use client";

import Link from "next/link";
import { Envelope } from "@/components/card/Envelope";
import type { Card } from "@/lib/cards/schema";
import { TEMPLATES } from "@/lib/templates";

const SAMPLE: Card = {
  slug: "demo",
  to: "소중한 사람",
  from: "나",
  template: "snowy-night",
  message: "-",
};

/** 랜딩 히어로의 떠 있는 봉투. 누르면 데모 카드로 이동 */
export function HeroEnvelope() {
  return (
    <Link href="/c/demo" aria-label="예시 카드 열어보기" className="block">
      <Envelope card={SAMPLE} template={TEMPLATES["snowy-night"]} step={0} />
    </Link>
  );
}
