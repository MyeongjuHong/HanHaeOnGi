import "server-only";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { decodeCards } from "./codec";
import { DEMO_CARDS } from "./demo";
import { cardsSchema, type Card } from "./schema";

/**
 * 카드 데이터 소스 (docs/adr/0001-store-cards-in-env.md)
 *
 * 우선순위
 * 1. CARDS_DATA 환경변수 (base64(gzip(JSON))) — 운영
 * 2. data/cards.local.json (gitignore) — 로컬 개발
 * 3. data/cards.example.json — 저장소를 처음 클론한 사람
 *
 * Vercel production 에서 CARDS_DATA 가 없거나 깨져 있으면 예외를 던져 **빌드를 실패**시킨다.
 * → 잘못된 데이터가 배포되지 않고, 기존 배포가 그대로 서비스된다.
 */

type Source = "env" | "local-file" | "example-file";

let cache: { cards: Card[]; source: Source } | null = null;

function readRaw(): { raw: string; source: Source } {
  const encoded = process.env.CARDS_DATA;
  if (encoded) {
    try {
      return { raw: decodeCards(encoded), source: "env" };
    } catch (e) {
      throw new Error(
        `[cards] CARDS_DATA 디코딩 실패 (base64/gzip 형식이 아님): ${(e as Error).message}`,
      );
    }
  }

  if (process.env.VERCEL_ENV === "production") {
    throw new Error(
      "[cards] production 환경인데 CARDS_DATA 환경변수가 없습니다. `pnpm cards:push` 로 업로드하세요.",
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
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch (e) {
    throw new Error(`[cards] ${source} JSON 파싱 실패: ${(e as Error).message}`);
  }

  const parsed = cardsSchema.safeParse(json);
  if (!parsed.success) {
    throw new Error(
      `[cards] ${source} 스키마 검증 실패:\n${parsed.error.issues
        .map((i) => `  - [${i.path.join(".")}] ${i.message}`)
        .join("\n")}`,
    );
  }

  const userSlugs = new Set(parsed.data.map((c) => c.slug));
  const cards = [
    ...parsed.data,
    ...DEMO_CARDS.filter((c) => !userSlugs.has(c.slug)),
  ];

  console.info(
    JSON.stringify({
      event: "cards.loaded",
      source,
      count: parsed.data.length,
      demoCount: cards.length - parsed.data.length,
    }),
  );

  cache = { cards, source };
  return cache;
}

export function getAllCards(): Card[] {
  return load().cards;
}

export function getCard(slug: string): Card | undefined {
  return load().cards.find((c) => c.slug === slug);
}
