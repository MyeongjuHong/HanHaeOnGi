import "server-only";
import { createHmac, randomBytes } from "node:crypto";
import { Pool } from "pg";
import type { ComposedCard } from "./compose";
import { cardSchema, type Card } from "./schema";

/**
 * 방문자가 만든 카드 저장소 (docs/adr/0004-public-card-creation.md)
 * Postgres 테이블 하나. 처음 카드를 만들 때 테이블도 함께 만든다.
 */

const RETENTION = "1 year";
/** 같은 IP 의 생성 제한 */
const PER_HOUR = 20;
const PER_DAY = 50;
/** 무료 용량을 한꺼번에 채우지 못하게 하는 전체 제한 */
const TOTAL_PER_DAY = 2000;

const SLUG_BYTES = 12; // base64url 16자 = 96비트
const SLUG_PATTERN = /^[A-Za-z0-9_-]{16}$/;

let pool: Pool | undefined;

/** DATABASE_URL 이 없으면 카드 만들기를 닫아 둔다 (v1 처럼 "준비 중") */
export function isCreateEnabled(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

function db(): Pool {
  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 3,
      idleTimeoutMillis: 5_000,
      connectionTimeoutMillis: 8_000,
    });
    // 쉬고 있던 연결이 끊길 때 프로세스가 죽지 않게
    pool.on("error", (e) => console.error(JSON.stringify({ event: "db.idle_error", error: e.message })));
  }
  return pool;
}

let ready: Promise<unknown> | undefined;

function ensureTable() {
  ready ??= db()
    .query(
      `CREATE TABLE IF NOT EXISTS cards (
        slug       text PRIMARY KEY,
        template   text NOT NULL,
        recipient  text NOT NULL,
        sender     text NOT NULL,
        title      text,
        message    text NOT NULL,
        ip_hash    text,
        created_at timestamptz NOT NULL DEFAULT now(),
        expires_at timestamptz NOT NULL
      );
      CREATE INDEX IF NOT EXISTS cards_created_at_idx ON cards (created_at);`,
    )
    .catch((e) => {
      ready = undefined; // 다음 요청에서 다시 시도
      throw e;
    });
  return ready;
}

/** IP 원문은 저장하지 않는다. 비밀 값(DATABASE_URL)을 섞어 역산할 수 없게 한다 */
function hashIp(ip: string): string {
  return createHmac("sha256", process.env.DATABASE_URL!).update(`ip:${ip}`).digest("base64url").slice(0, 22);
}

/** 저장하고 slug 를 돌려준다. 횟수 제한에 걸리면 null */
export async function insertCard(card: ComposedCard, ip: string): Promise<string | null> {
  await ensureTable();

  // 정기 작업을 따로 두지 않고, 카드를 만들 때 오래된 데이터를 함께 정리한다
  await db().query(
    `DELETE FROM cards WHERE expires_at < now();
     UPDATE cards SET ip_hash = NULL WHERE ip_hash IS NOT NULL AND created_at < now() - interval '1 day';`,
  );

  const slug = randomBytes(SLUG_BYTES).toString("base64url");
  const { rowCount } = await db().query(
    `INSERT INTO cards (slug, template, recipient, sender, title, message, ip_hash, expires_at)
     SELECT $1::text, $2::text, $3::text, $4::text, $5::text, $6::text, $7::text, now() + interval '${RETENTION}'
     FROM (
       SELECT count(*) AS total,
              count(*) FILTER (WHERE ip_hash = $7::text) AS day,
              count(*) FILTER (WHERE ip_hash = $7::text AND created_at > now() - interval '1 hour') AS hour
       FROM cards WHERE created_at > now() - interval '1 day'
     ) recent
     WHERE recent.total < ${TOTAL_PER_DAY} AND recent.day < ${PER_DAY} AND recent.hour < ${PER_HOUR}`,
    [slug, card.template, card.to, card.from, card.title ?? null, card.message, hashIp(ip)],
  );
  return rowCount === 1 ? slug : null;
}

export async function findCard(slug: string): Promise<Card | null> {
  if (!isCreateEnabled() || !SLUG_PATTERN.test(slug)) return null;
  try {
    const { rows } = await db().query(
      `SELECT slug, template, recipient AS "to", sender AS "from", title, message
       FROM cards WHERE slug = $1 AND expires_at > now()`,
      [slug],
    );
    return rows[0] ? cardSchema.parse({ ...rows[0], title: rows[0].title ?? undefined }) : null;
  } catch (e) {
    if ((e as { code?: string }).code === "42P01") return null; // 아직 테이블이 없음 = 만든 카드가 없음
    throw e;
  }
}
