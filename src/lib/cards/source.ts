import "server-only";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { cacheLife } from "next/cache";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { DEMO_CARDS } from "./demo";
import { CardsError, normalizeCards, parseCardsText } from "./normalize";
import type { Card } from "./schema";
import { getSiteUrl } from "../site";
import { findCard } from "./store";

/**
 * 카드 데이터 소스 (docs/adr/0001-store-cards-in-env.md, 0003-hand-written-cards-json.md)
 *
 * 우선순위
 * 1. CARDS_DATA 환경변수 — 운영. JSON 원문을 그대로 붙여넣는다 (예전 base64(gzip) 값도 읽음)
 * 2. data/cards.local.json (gitignore) — 로컬 개발
 * 3. data/cards.example.json — 저장소를 처음 클론한 사람
 *
 * slug 를 적지 않은 카드는 CARD_SLUG_SECRET 으로 주소를 만들고, from 이 없으면 CARDS_FROM 을 쓴다.
 * Vercel production 에서 CARDS_DATA 가 없거나 잘못되면 예외를 던져 **빌드를 실패**시킨다.
 * → 잘못된 데이터가 배포되지 않고, 기존 배포가 그대로 서비스된다.
 */

type Source = "env" | "local-file" | "example-file";

let cache: { cards: Card[]; source: Source } | null = null;

function readRaw(): { raw: string; source: Source } {
  const value = process.env.CARDS_DATA;
  if (value) return { raw: value, source: "env" };

  if (process.env.VERCEL_ENV === "production") {
    throw new Error(
      "[cards] production 환경인데 CARDS_DATA 환경변수가 없습니다. Vercel 환경변수에 카드 JSON 을 붙여넣으세요.",
    );
  }

  const dataDir = path.join(process.cwd(), "data");
  const local = path.join(dataDir, "cards.local.json");
  if (existsSync(local)) {
    return { raw: readFileSync(local, "utf8"), source: "local-file" };
  }
  return {
    raw: readFileSync(path.join(dataDir, "cards.example.json"), "utf8"),
    source: "example-file",
  };
}

function load(): { cards: Card[]; source: Source } {
  if (cache) return cache;

  const { raw, source } = readRaw();
  let data: unknown;
  try {
    data = parseCardsText(raw);
  } catch (e) {
    throw new Error(
      `[cards] ${source} 를 읽지 못했습니다 (JSON 문법 — 따옴표/쉼표/괄호를 확인하세요): ${(e as Error).message}`,
    );
  }

  let userCards: Card[];
  try {
    userCards = normalizeCards(data, {
      secret: process.env.CARD_SLUG_SECRET,
      defaultFrom: process.env.CARDS_FROM,
    });
  } catch (e) {
    if (e instanceof CardsError) throw new Error(`[cards] ${source} ${e.message}`);
    throw e;
  }

  const userSlugs = new Set(userCards.map((c) => c.slug));
  const cards = [...userCards, ...DEMO_CARDS.filter((c) => !userSlugs.has(c.slug))];

  console.info(
    JSON.stringify({
      event: "cards.loaded",
      source,
      count: userCards.length,
      demoCount: cards.length - userCards.length,
    }),
  );
  // 자동 생성된 주소를 확인할 수 있도록 **빌드 로그에만** 링크 목록을 남긴다 (로그는 프로젝트 멤버만 열람).
  // 운영 중 로그에는 이름과 링크를 남기지 않는다
  if (source !== "example-file" && process.env.NEXT_PHASE === PHASE_PRODUCTION_BUILD) {
    const base = getSiteUrl().toString().replace(/\/$/, "");
    console.info(`[cards] 보낼 링크\n${userCards.map((c) => `  ${c.to} → ${base}/c/${c.slug}`).join("\n")}`);
  }

  cache = { cards, source };
  return cache;
}

/** 빌드할 때 이미 아는 카드 (CARDS_DATA + 데모). 방문자가 만든 카드는 들어 있지 않다 */
export function getAllCards(): Card[] {
  return load().cards;
}

export async function getCard(slug: string): Promise<Card | null> {
  return load().cards.find((c) => c.slug === slug) ?? getStoredCard(slug);
}

/** 방문자가 만든 카드. 내용이 바뀌지 않으므로 캐시하되, 운영자가 지우면 하루 안에는 사라지게 한다 */
async function getStoredCard(slug: string): Promise<Card | null> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 3600, expire: 86400 });
  return findCard(slug);
}
