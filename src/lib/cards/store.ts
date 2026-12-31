import "server-only";
import { randomBytes } from "node:crypto";
import { db, hashIp, isDbEnabled } from "../db";
import type { ComposedCard } from "./compose";
import { cardSchema, type Card } from "./schema";
import { cardId, seal, unseal } from "./seal";

/** 방문자가 만든 카드 저장소. 내용은 카드 주소로 암호화해 둔다 (seal.ts) */

const RETENTION = "1 year";
/** 같은 IP 의 생성 제한 */
const PER_HOUR = 20;
const PER_DAY = 50;
/** 무료 용량을 한꺼번에 채우지 못하게 하는 전체 제한 */
const TOTAL_PER_DAY = 2000;

const SLUG_BYTES = 12; // base64url 16자 = 96비트
const SLUG_PATTERN = /^[A-Za-z0-9_-]{16}$/;

/** 저장하고 slug 를 돌려준다. 횟수 제한에 걸리면 null */
export async function insertCard(card: ComposedCard, ip: string): Promise<string | null> {
  const pool = await db();

  // 정기 작업을 따로 두지 않고, 카드를 만들 때 오래된 데이터를 함께 정리한다
  await pool.query(
    `DELETE FROM sealed_cards WHERE expires_at < now();
     UPDATE sealed_cards SET ip_hash = NULL WHERE ip_hash IS NOT NULL AND created_at < now() - interval '1 day';
     UPDATE reports SET ip_hash = NULL WHERE ip_hash IS NOT NULL AND created_at < now() - interval '1 day';`,
  );

  const slug = randomBytes(SLUG_BYTES).toString("base64url");
  const { template, ...content } = card;
  const { rowCount } = await pool.query(
    `INSERT INTO sealed_cards (id, template, body, ip_hash, expires_at)
     SELECT $1::text, $2::text, $3::bytea, $4::text, now() + interval '${RETENTION}'
     FROM (
       SELECT count(*) AS total,
              count(*) FILTER (WHERE ip_hash = $4::text) AS day,
              count(*) FILTER (WHERE ip_hash = $4::text AND created_at > now() - interval '1 hour') AS hour
       FROM sealed_cards WHERE created_at > now() - interval '1 day'
     ) recent
     WHERE recent.total < ${TOTAL_PER_DAY} AND recent.day < ${PER_DAY} AND recent.hour < ${PER_HOUR}`,
    [cardId(slug), template, seal(slug, content), hashIp(ip)],
  );
  return rowCount === 1 ? slug : null;
}

export async function findCard(slug: string): Promise<Card | null> {
  if (!isDbEnabled() || !SLUG_PATTERN.test(slug)) return null;
  const pool = await db();
  const { rows } = await pool.query(
    "SELECT template, body FROM sealed_cards WHERE id = $1 AND expires_at > now()",
    [cardId(slug)],
  );
  if (!rows[0]) return null;
  return cardSchema.parse({ ...(unseal(slug, rows[0].body) as object), slug, template: rows[0].template });
}
