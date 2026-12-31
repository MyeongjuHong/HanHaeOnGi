"use server";

import { headers } from "next/headers";
import { composeSchema, type ComposeField, type ComposeInput } from "@/lib/cards/compose";
import { insertCard, isCreateEnabled } from "@/lib/cards/store";

export type CreateResult =
  | { ok: true; slug: string; to: string }
  | { ok: false; field?: ComposeField; message: string };

export async function createCard(input: ComposeInput): Promise<CreateResult> {
  const parsed = composeSchema.safeParse(input);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return { ok: false, field: issue.path[0] as ComposeField | undefined, message: issue.message };
  }
  if (!isCreateEnabled()) return { ok: false, message: "지금은 카드를 만들 수 없어요." };

  const h = await headers();
  // Vercel 이 덮어쓰는 헤더라 방문자가 속일 수 없다
  const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";

  try {
    const slug = await insertCard(parsed.data, ip);
    if (!slug) {
      console.warn(JSON.stringify({ event: "card.rate_limited" }));
      return { ok: false, message: "짧은 시간에 카드가 너무 많이 만들어졌어요. 조금 뒤에 다시 시도해 주세요." };
    }
    // 카드 내용과 주소는 로그에 남기지 않는다
    console.info(JSON.stringify({ event: "card.created", template: parsed.data.template }));
    return { ok: true, slug, to: parsed.data.to };
  } catch (e) {
    console.error(JSON.stringify({ event: "card.create_failed", error: (e as Error).message }));
    return { ok: false, message: "카드를 저장하지 못했어요. 쓴 내용은 그대로 있으니 잠시 뒤 다시 눌러 주세요." };
  }
}
