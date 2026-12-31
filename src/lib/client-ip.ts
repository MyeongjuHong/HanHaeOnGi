import "server-only";
import { headers } from "next/headers";

/** 방문자 IP. Vercel 이 덮어쓰는 헤더라 방문자가 속일 수 없다 */
export async function getClientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
}
