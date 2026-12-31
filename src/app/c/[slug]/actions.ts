"use server";

import { getCard } from "@/lib/cards/source";
import { getClientIp } from "@/lib/client-ip";
import { isDbEnabled } from "@/lib/db";
import { insertReport, reportSchema } from "@/lib/reports";

export type ReportResult = { ok: true } | { ok: false; message: string };

export async function sendReport(input: { kind: string; slug: string; message: string }): Promise<ReportResult> {
  const parsed = reportSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
  if (!isDbEnabled()) return { ok: false, message: "지금은 보낼 수 없어요." };

  try {
    if (!(await getCard(parsed.data.slug))) return { ok: false, message: "카드를 찾을 수 없어요." };
    if (!(await insertReport(parsed.data, await getClientIp()))) {
      return { ok: false, message: "오늘은 더 보낼 수 없어요. 내일 다시 시도해 주세요." };
    }
    console.warn(JSON.stringify({ event: "report.created", kind: parsed.data.kind }));
    return { ok: true };
  } catch (e) {
    console.error(JSON.stringify({ event: "report.failed", error: (e as Error).message }));
    return { ok: false, message: "보내지 못했어요. 잠시 뒤 다시 눌러 주세요." };
  }
}
