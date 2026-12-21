import { gunzipSync, gzipSync } from "node:zlib";

/**
 * CARDS_DATA 환경변수 인코딩: JSON → gzip → base64
 * - base64: 줄바꿈/따옴표 때문에 환경변수 값이 깨지는 문제 방지
 * - gzip: 환경변수 용량 제한(Vercel)에 여유를 두기 위함 (docs/adr/0001 참고)
 */
export function encodeCards(json: string): string {
  return gzipSync(Buffer.from(json, "utf8"), { level: 9 }).toString("base64");
}

export function decodeCards(encoded: string): string {
  return gunzipSync(Buffer.from(encoded.trim(), "base64")).toString("utf8");
}
