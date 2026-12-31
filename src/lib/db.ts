import "server-only";
import { createHmac } from "node:crypto";
import { Pool, type PoolClient } from "pg";
import { cardId, seal, unseal } from "./cards/seal";

/**
 * Postgres 연결과 테이블 준비 (docs/adr/0004-public-card-creation.md, 0005-encrypt-cards-with-link.md)
 */

let pool: Pool | undefined;

export function isDbEnabled(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

function getPool(): Pool {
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

let ready: Promise<void> | undefined;

/** 테이블이 준비된 연결을 돌려준다. 준비 작업은 서버가 켜진 뒤 한 번만 한다 */
export async function db(): Promise<Pool> {
  ready ??= prepare().catch((e) => {
    ready = undefined; // 다음 요청에서 다시 시도
    throw e;
  });
  await ready;
  return getPool();
}

async function prepare(): Promise<void> {
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    // 서버 여러 대가 동시에 준비하지 않게 줄을 세운다
    await client.query("SELECT pg_advisory_xact_lock(20270101)");
    await client.query(
      `CREATE TABLE IF NOT EXISTS sealed_cards (
        id         text PRIMARY KEY,
        template   text NOT NULL,
        body       bytea NOT NULL,
        ip_hash    text,
        created_at timestamptz NOT NULL DEFAULT now(),
        expires_at timestamptz NOT NULL
      );
      CREATE INDEX IF NOT EXISTS sealed_cards_created_at_idx ON sealed_cards (created_at);
      CREATE TABLE IF NOT EXISTS reports (
        id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        kind       text NOT NULL,
        slug       text NOT NULL,
        message    text NOT NULL,
        ip_hash    text,
        created_at timestamptz NOT NULL DEFAULT now()
      );`,
    );
    await sealLegacyCards(client);
    await client.query("COMMIT");
  } catch (e) {
    await client.query("ROLLBACK").catch(() => {});
    throw e;
  } finally {
    client.release();
  }
}

/**
 * v2.0 의 평문 테이블(cards)을 암호화해 옮기고 지운다. 주소는 그대로다.
 * 옮긴 카드를 다시 읽어 원본과 같은지 모두 확인한 뒤에만 지우고, 하나라도 다르면 전부 되돌린다.
 */
async function sealLegacyCards(client: PoolClient): Promise<void> {
  const { rows: found } = await client.query("SELECT to_regclass('cards') IS NOT NULL AS legacy");
  if (!found[0].legacy) return;

  await client.query("LOCK TABLE cards IN ACCESS EXCLUSIVE MODE");
  const { rows } = await client.query("SELECT * FROM cards WHERE expires_at > now()");
  for (const row of rows) {
    const data = { to: row.recipient, from: row.sender, title: row.title ?? undefined, message: row.message };
    await client.query(
      `INSERT INTO sealed_cards (id, template, body, ip_hash, created_at, expires_at)
       VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT (id) DO NOTHING`,
      [cardId(row.slug), row.template, seal(row.slug, data), row.ip_hash, row.created_at, row.expires_at],
    );
    const { rows: saved } = await client.query("SELECT template, body FROM sealed_cards WHERE id = $1", [
      cardId(row.slug),
    ]);
    if (
      saved[0]?.template !== row.template ||
      JSON.stringify(unseal(row.slug, saved[0].body)) !== JSON.stringify(data)
    ) {
      throw new Error("평문 카드를 암호화해 옮긴 결과가 원본과 다릅니다");
    }
  }
  await client.query("DROP TABLE cards");
  console.info(JSON.stringify({ event: "db.cards_sealed", count: rows.length }));
}

/** IP 원문은 저장하지 않는다. 비밀 값(DATABASE_URL)을 섞어 역산할 수 없게 한다 */
export function hashIp(ip: string): string {
  return createHmac("sha256", process.env.DATABASE_URL!).update(`ip:${ip}`).digest("base64url").slice(0, 22);
}
