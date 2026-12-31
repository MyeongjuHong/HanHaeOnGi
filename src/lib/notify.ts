import "server-only";
import type { ReportKind } from "./report-options";

/**
 * 신고·문의가 들어오면 운영자의 디스코드로 알린다 (REPORT_WEBHOOK_URL, 없으면 알리지 않음).
 * 카드 링크는 편지를 푸는 열쇠이므로 외부 서비스에 보내지 않는다. 신고 번호로 Neon 에서 확인한다.
 */
export async function notifyReport(id: string, kind: ReportKind): Promise<void> {
  const url = process.env.REPORT_WEBHOOK_URL;
  if (!url) return;

  const content = [
    `📮 **한해온기에 새 ${kind}가 들어왔어요** (${id}번)`,
    "Neon → SQL Editor 에서 확인하세요.",
    `\`\`\`sql\nSELECT kind, message, '/c/' || slug AS card FROM reports WHERE id = ${id};\n\`\`\``,
    "카드를 지워야 하면:",
    `\`\`\`sql\nDELETE FROM sealed_cards WHERE id = (SELECT encode(sha256(convert_to(slug, 'UTF8')), 'hex') FROM reports WHERE id = ${id});\n\`\`\``,
    "바로 사라지게 하려면 Vercel 에서 Redeploy 하세요.",
  ].join("\n");

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content }),
      signal: AbortSignal.timeout(5_000),
    });
    if (!res.ok) throw new Error(`status ${res.status}`);
  } catch (e) {
    // 신고 자체는 저장됐다. 웹훅 주소는 비밀이라 로그에 남기지 않는다
    console.error(JSON.stringify({ event: "report.notify_failed", id, error: (e as Error).name + ": " + (e as Error).message.replaceAll(url, "(웹훅)") }));
  }
}
