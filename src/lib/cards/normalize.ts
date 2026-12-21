import { createHmac } from "node:crypto";
import { z } from "zod";
import { decodeCards } from "./codec.ts";
import { cardsSchema, templateIdSchema, type Card } from "./schema.ts";

/**
 * 사람이 직접 쓰는 카드 입력 형식 → 내부 Card 로 정규화 (docs/adr/0003-hand-written-cards-json.md)
 *
 * - CARDS_DATA 에는 JSON 을 그대로 붙여넣는다. (예전 base64(gzip) 값도 계속 읽는다)
 * - slug 를 적지 않으면 HMAC(CARD_SLUG_SECRET, key ?? to) 로 만든다 → 같은 이름이면 항상 같은 주소
 * - from 을 적지 않으면 CARDS_FROM 을 쓴다
 * - message 는 문자열 또는 "줄 배열" (빈 문자열 = 빈 줄 = 문단 나눔)
 *
 * 이 파일은 scripts/cards.mts 에서도 Node 로 직접 import 하므로 경로 별칭(@/)을 쓰지 않는다.
 */

export const cardInputSchema = z.object({
  /** 직접 지정한 주소. 없으면 자동 생성 (이미 보낸 링크를 유지할 때만 적는다) */
  slug: z.string().optional(),
  /** 받는 사람 이름이 같을 때 주소를 구분하기 위한 값. 없으면 to 를 쓴다 */
  key: z.string().min(1).max(40).optional(),
  to: z.string().min(1).max(20),
  from: z.string().min(1).max(20).optional(),
  template: templateIdSchema,
  title: z.string().max(40).optional(),
  message: z.union([z.string().min(1), z.array(z.string()).min(1)]),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "date 는 YYYY-MM-DD 형식이에요")
    .optional(),
});
export type CardInput = z.infer<typeof cardInputSchema>;

export const SLUG_SECRET_MIN = 16;
const SLUG_LENGTH = 12;

/** 받는 사람(또는 key) + 비밀 키 → 추측할 수 없는 고정 slug */
export function deriveSlug(secret: string, key: string): string {
  return createHmac("sha256", secret)
    .update(`card:v1:${key.normalize("NFC").trim()}`)
    .digest("base64url")
    .slice(0, SLUG_LENGTH);
}

/** 무작위 비밀 키 제안 (오류 메시지용) */
export function suggestSecret(): string {
  return createHmac("sha256", String(Math.random()) + Date.now()).digest("base64url").slice(0, 32);
}

/** CARDS_DATA 값: `[` 로 시작하면 JSON 원문, 아니면 예전 base64(gzip) */
export function parseCardsText(text: string): unknown {
  const trimmed = text.trim().replace(/^\uFEFF/, "");
  const json = trimmed.startsWith("[") ? trimmed : decodeCards(trimmed);
  return JSON.parse(json);
}

type Options = { secret?: string; defaultFrom?: string };

export class CardsError extends Error {}

function formatIssues(issues: z.core.$ZodIssue[], data: unknown): string {
  return issues
    .map((i) => {
      const idx = typeof i.path[0] === "number" ? i.path[0] : undefined;
      const who =
        idx !== undefined && Array.isArray(data) && data[idx] && typeof data[idx] === "object"
          ? ` (${(data[idx] as { to?: string }).to ?? "?"})`
          : "";
      return `  - ${idx !== undefined ? `${idx + 1}번째 카드${who}` : "전체"} [${i.path.slice(1).join(".")}] ${i.message}`;
    })
    .join("\n");
}

export function normalizeCards(data: unknown, { secret, defaultFrom }: Options): Card[] {
  const input = z.array(cardInputSchema).safeParse(data);
  if (!input.success) throw new CardsError(`카드 형식 오류\n${formatIssues(input.error.issues, data)}`);

  const needsSecret = input.data.some((c) => !c.slug);
  if (needsSecret && (!secret || secret.length < SLUG_SECRET_MIN)) {
    throw new CardsError(
      `slug 를 적지 않은 카드가 있어 CARD_SLUG_SECRET(${SLUG_SECRET_MIN}자 이상)이 필요해요.\n` +
        `  예: CARD_SLUG_SECRET=${suggestSecret()}\n` +
        `  한 번 정하면 바꾸지 마세요. 바꾸면 모든 카드 주소가 바뀝니다.`,
    );
  }

  const cards = input.data.map((c, i): Card => {
    const from = c.from ?? defaultFrom;
    if (!from) {
      throw new CardsError(`${i + 1}번째 카드(${c.to})에 from 이 없어요. 카드에 적거나 CARDS_FROM 을 설정하세요.`);
    }
    return {
      slug: c.slug ?? deriveSlug(secret!, c.key ?? c.to),
      to: c.to,
      from,
      template: c.template,
      title: c.title,
      message: Array.isArray(c.message) ? c.message.join("\n") : c.message,
      date: c.date,
    };
  });

  const parsed = cardsSchema.safeParse(cards);
  if (!parsed.success) {
    throw new CardsError(
      `카드 검증 실패 (받는 사람 이름이 같다면 "key" 로 구분하세요)\n${formatIssues(parsed.error.issues, cards)}`,
    );
  }
  return parsed.data;
}
