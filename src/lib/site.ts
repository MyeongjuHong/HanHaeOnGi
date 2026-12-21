export const SITE_NAME = "한해온기";
export const SITE_DESCRIPTION =
  "직접 건네지 못한 연말 카드를, 온라인으로나마. 한 해의 고마움을 전하는 카드.";
export const REPO_URL = "https://github.com/MyeongjuHong/HanHaeOnGi";

/** 공유 미리보기(OG)는 절대 URL 이 필요하다. */
export function getSiteUrl(): URL {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return new URL(explicit);
  const prod = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (process.env.VERCEL_ENV === "production" && prod) return new URL(`https://${prod}`);
  if (process.env.VERCEL_URL) return new URL(`https://${process.env.VERCEL_URL}`);
  return new URL(`http://localhost:${process.env.PORT ?? 3000}`);
}
