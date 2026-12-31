import "server-only";
import { z } from "zod";
import { db, hashIp } from "./db";
import { REPORT_KINDS, REPORT_MAX } from "./report-options";

/** 신고·문의. 운영자가 Neon 콘솔에서 확인한다 (docs/runbook.md) */

const PER_DAY = 5;
const TOTAL_PER_DAY = 200;

export const reportSchema = z.object({
  kind: z.enum(REPORT_KINDS),
  slug: z.string().min(1).max(64),
  message: z
    .string()
    .transform((s) => s.replace(/[\u0000-\u0009\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, "").trim())
    .pipe(z.string().min(1, "내용을 적어 주세요").max(REPORT_MAX, `${REPORT_MAX}자까지 쓸 수 있어요`)),
});

/** 저장하고 신고 번호를 돌려준다. 횟수 제한에 걸리면 null */
export async function insertReport(report: z.output<typeof reportSchema>, ip: string): Promise<string | null> {
  const pool = await db();
  const { rows } = await pool.query(
    `INSERT INTO reports (kind, slug, message, ip_hash)
     SELECT $1::text, $2::text, $3::text, $4::text
     FROM (
       SELECT count(*) AS total, count(*) FILTER (WHERE ip_hash = $4::text) AS mine
       FROM reports WHERE created_at > now() - interval '1 day'
     ) recent
     WHERE recent.total < ${TOTAL_PER_DAY} AND recent.mine < ${PER_DAY}
     RETURNING id`,
    [report.kind, report.slug, report.message, hashIp(ip)],
  );
  return rows[0]?.id ?? null; // bigint 는 문자열로 온다
}
