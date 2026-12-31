import { z } from "zod";
import { templateIdSchema } from "./schema.ts";

/**
 * 작성 화면(/new)에서 받는 입력. 브라우저(글자 수 표시)와 서버(최종 검증)가 같은 규칙을 쓴다.
 */
export const LIMITS = { to: 20, from: 20, title: 40, message: 2000 } as const;

// 화면을 깨뜨리는 제어 문자 제거 (Postgres 는 NUL 을 저장하지 못하고, 방향 제어 문자는 글자 순서를 뒤집는다)
const strip = (s: string) =>
  s.replace(/\r\n?/g, "\n").replace(/[\u0000-\u0009\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, "");

const oneLine = (max: number, label: string) =>
  z
    .string()
    .transform((s) => strip(s).replace(/\s+/g, " ").trim())
    .pipe(z.string().max(max, `${label} ${max}자까지 쓸 수 있어요`));

export const composeSchema = z.object({
  template: templateIdSchema,
  to: oneLine(LIMITS.to, "받는 사람은").pipe(z.string().min(1, "받는 사람을 적어 주세요")),
  from: oneLine(LIMITS.from, "보내는 사람은").pipe(z.string().min(1, "보내는 사람을 적어 주세요")),
  /** 비우면 템플릿 기본 제목 */
  title: oneLine(LIMITS.title, "제목은").transform((s) => s || undefined),
  message: z
    .string()
    .transform((s) => strip(s).replace(/\n[^\S\n]*(?:\n[^\S\n]*)+/g, "\n\n").trim())
    .pipe(
      z
        .string()
        .min(1, "편지 내용을 적어 주세요")
        .max(LIMITS.message, `편지는 ${LIMITS.message}자까지 쓸 수 있어요`),
    ),
});

export type ComposeInput = z.input<typeof composeSchema>;
export type ComposedCard = z.output<typeof composeSchema>;
export type ComposeField = keyof ComposeInput;
