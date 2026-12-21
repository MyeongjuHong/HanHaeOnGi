import "server-only";
import { cacheLife } from "next/cache";

/**
 * 공유 썸네일용 한글 폰트.
 * 한글 TTF 전체는 수 MB 라서, Google Fonts 의 text= 서브셋 기능으로
 * 썸네일에 실제로 들어가는 글자만 담긴 작은 폰트를 받는다.
 *
 * - 성공한 결과만 캐시한다 (실패는 throw → 캐시되지 않음)
 * - 실패하면 null 을 돌려주고, 호출 측은 한글 없는 대체 썸네일을 그린다.
 */
async function fetchSubsetFont(family: string, weight: number, text: string): Promise<ArrayBuffer> {
  "use cache";
  cacheLife("max");

  const cssUrl = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(
    family,
  )}:wght@${weight}&text=${encodeURIComponent(text)}`;
  const cssRes = await fetch(cssUrl, { signal: AbortSignal.timeout(5000) });
  if (!cssRes.ok) throw new Error(`css ${cssRes.status}`);
  const css = await cssRes.text();
  const src = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/)?.[1];
  if (!src) throw new Error("font url not found in css");
  const fontRes = await fetch(src, { signal: AbortSignal.timeout(5000) });
  if (!fontRes.ok) throw new Error(`font ${fontRes.status}`);
  return fontRes.arrayBuffer();
}

export async function loadSubsetFont(
  family: string,
  weight: number,
  text: string,
): Promise<ArrayBuffer | null> {
  try {
    return await fetchSubsetFont(family, weight, text);
  } catch (e) {
    console.error(
      JSON.stringify({
        event: "og.font_load_failed",
        family,
        error: (e as Error).message
      }),
    );
    return null;
  }
}
