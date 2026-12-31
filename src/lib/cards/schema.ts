import { z } from "zod";

/**
 * 카드 데이터 스키마.
 * 운영 데이터(CARDS_DATA)와 로컬 파일(data/cards.local.json) 모두 이 스키마로 검증한다.
 * 이 파일은 scripts/cards.ts 에서도 Node로 직접 import 하므로 경로 별칭(@/)을 쓰지 않는다.
 */

/** 작성 화면의 디자인 순서이기도 하다 (첫 번째가 기본 선택) */
export const TEMPLATE_IDS = [
  "new-year",
  "snowy-night",
  "classic-xmas",
  "letter",
] as const;

export const templateIdSchema = z.enum(TEMPLATE_IDS, {
  error: `template 은 ${TEMPLATE_IDS.join(", ")} 중 하나여야 해요`,
});
export type TemplateId = z.infer<typeof templateIdSchema>;

export const cardSchema = z.object({
  /**
   * URL 슬러그 = 카드의 "비밀번호" 역할 (링크를 아는 사람만 열람).
   * 추측할 수 없도록 10자 이상만 허용한다. 보통은 적지 않고 CARD_SLUG_SECRET 으로 자동 생성 (normalize.ts).
   * (코드에 들어 있는 공개 데모 카드는 이 스키마를 거치지 않는다)
   */
  slug: z
    .string()
    .regex(/^[A-Za-z0-9_-]+$/, "slug는 영문/숫자/-/_ 만 사용할 수 있어요")
    .min(10, "slug는 추측할 수 없도록 10자 이상이어야 해요 (pnpm cards:new 로 생성하세요)"),
  /** 받는 사람 */
  to: z.string().min(1).max(20),
  /** 보내는 사람 */
  from: z.string().min(1).max(20),
  template: templateIdSchema,
  /** 카드 상단 큰 제목. 없으면 템플릿 기본 문구 */
  title: z.string().max(40).optional(),
  /** 본문. 빈 줄(\n\n)로 문단을 나눈다 */
  message: z.string().min(1).max(3000),
  /** 카드에 표시할 날짜 (YYYY-MM-DD) */
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
});

export type Card = z.infer<typeof cardSchema>;

export const cardsSchema = z.array(cardSchema).superRefine((cards, ctx) => {
  const seen = new Set<string>();
  cards.forEach((card, i) => {
    if (seen.has(card.slug)) {
      ctx.addIssue({
        code: "custom",
        path: [i, "slug"],
        message: `중복된 slug: ${card.slug}`,
      });
    }
    seen.add(card.slug);
  });
});
