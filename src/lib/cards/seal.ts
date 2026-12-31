import { createCipheriv, createDecipheriv, createHash, hkdfSync, randomBytes } from "node:crypto";

/**
 * 카드 암호화 (docs/adr/0005-encrypt-cards-with-link.md)
 *
 * 카드 주소(slug)가 곧 열쇠다. 데이터베이스에는 slug 의 해시(찾기용)와 암호문만 두므로
 * 데이터베이스만 봐서는 주소도 내용도 알 수 없다. slug 는 96비트 난수라 해시에서 역산할 수 없다.
 *
 * 이 파일의 계산 방식을 바꾸면 이미 만든 카드가 열리지 않는다.
 */

const IV = 12;
const TAG = 16;

/** SQL 로도 같은 값을 만들 수 있게 단순한 SHA-256 을 쓴다: encode(sha256(convert_to(slug, 'UTF8')), 'hex') */
export function cardId(slug: string): string {
  return createHash("sha256").update(slug, "utf8").digest("hex");
}

function cardKey(slug: string): Buffer {
  return Buffer.from(hkdfSync("sha256", slug, "", "hanhaeongi:card:v1", 32));
}

/** iv | tag | 암호문 */
export function seal(slug: string, data: unknown): Buffer {
  const iv = randomBytes(IV);
  const cipher = createCipheriv("aes-256-gcm", cardKey(slug), iv, { authTagLength: TAG });
  cipher.setAAD(Buffer.from(cardId(slug)));
  const body = Buffer.concat([cipher.update(JSON.stringify(data), "utf8"), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), body]);
}

export function unseal(slug: string, sealed: Buffer): unknown {
  const decipher = createDecipheriv("aes-256-gcm", cardKey(slug), sealed.subarray(0, IV), { authTagLength: TAG });
  decipher.setAAD(Buffer.from(cardId(slug)));
  decipher.setAuthTag(sealed.subarray(IV, IV + TAG));
  return JSON.parse(Buffer.concat([decipher.update(sealed.subarray(IV + TAG)), decipher.final()]).toString("utf8"));
}
