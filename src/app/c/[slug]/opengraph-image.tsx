import { ImageResponse } from "next/og";
import { RED_SHEEP, Sheep, WHITE_SHEEP } from "@/components/effects/Sheep";
import { getAllCards, getCard } from "@/lib/cards/source";
import { loadSubsetFont } from "@/lib/og-font";
import { SITE_NAME } from "@/lib/site";
import { getTemplate } from "@/lib/templates";

export const alt = "연말 카드가 도착했어요";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return getAllCards().map((c) => ({ slug: c.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const card = await getCard(slug);
  const template = getTemplate(card?.template ?? "snowy-night");
  const { background, ink, accent } = template.og;
  const env = template.envelope;

  const heading = card ? `To. ${card.to}` : "한해온기";
  const sub = card ? `${card.from}님이 보낸 카드가 도착했어요` : "연말 카드";
  const brand = SITE_NAME;
  // 긴 이름도 봉투 안에 들어가게 (봉투 폭 540)
  const headingSize = Math.min(46, Math.floor(490 / heading.length));

  const font = await loadSubsetFont("Gowun Batang", 700, heading + sub + brand);
  const fallback = !font; // 폰트를 못 받으면 한글이 깨지므로 영문 썸네일로 대체

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background,
          position: "relative",
          fontFamily: fallback ? "sans-serif" : "Gowun Batang",
        }}
      >
        {/* 장식: 템플릿 분위기 */}
        {template.page.effect === "sheep" && (
          <div style={{ position: "absolute", left: 0, top: 0, width: 1200, height: 630, display: "flex" }}>
            <svg width="1200" height="630" viewBox="0 0 1200 630" style={{ position: "absolute", left: 0, top: 0 }}>
              <path d="M0 480 C 200 400 420 430 620 480 C 820 530 1020 430 1200 420 L1200 630 L0 630Z" fill="#a9c4b5" />
            </svg>
            <div style={{ position: "absolute", left: 110, top: 350, display: "flex" }}>
              <Sheep width={150} {...RED_SHEEP} />
            </div>
            <div style={{ position: "absolute", left: 980, top: 360, display: "flex" }}>
              <Sheep width={120} {...WHITE_SHEEP} />
            </div>
          </div>
        )}
        {(template.page.effect === "snow" || template.page.effect === "sparkle") &&
          Array.from({ length: 46 }).map((_, i) => {
            // 결정적 의사난수 (빌드마다 같은 썸네일)
            const rand = (n: number) => {
              const v = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453;
              return v - Math.floor(v);
            };
            const x = rand(1) * 1200;
            const y = rand(2) * 630;
            const r = 2 + rand(3) * 4;
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: x,
                  top: y,
                  width: r,
                  height: r,
                  borderRadius: 999,
                  background: template.page.effect === "snow" ? "#ffffff" : accent,
                  opacity: 0.25 + rand(4) * 0.5,
                }}
              />
            );
          })}

        {/* 봉투 */}
        <div
          style={{
            display: "flex",
            position: "relative",
            width: 540,
            height: 360,
            borderRadius: 14,
            background: env.body,
            boxShadow: "0 30px 60px rgba(0,0,0,.35)",
            overflow: "hidden",
          }}
        >
          <svg width="540" height="360" viewBox="0 0 540 360" style={{ position: "absolute", left: 0, top: 0 }}>
            <path d="M0 0 L270 200 L540 0 Z" fill={env.flap} />
            <path d="M0 360 L270 190 L540 360" fill="none" stroke="rgba(0,0,0,.08)" strokeWidth="2" />
          </svg>
          <div
            style={{
              position: "absolute",
              left: 238,
              top: 168,
              width: 64,
              height: 64,
              borderRadius: 999,
              background: env.seal,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 999,
                border: `2px solid ${env.sealInk}`,
                opacity: 0.55,
              }}
            />
          </div>
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 34,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              color: env.ink,
            }}
          >
            <div style={{ fontSize: fallback ? 46 : headingSize, fontWeight: 700 }}>{fallback ? "A card for you" : heading}</div>
          </div>
        </div>

        {/* 하단 문구 */}
        <div
          style={{
            position: "absolute",
            bottom: 36,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            color: ink,
            fontSize: 28,
            opacity: 0.92,
          }}
        >
          {fallback ? "A year-end card has arrived" : sub}
        </div>
        <div
          style={{
            position: "absolute",
            top: 34,
            left: 44,
            display: "flex",
            color: accent,
            fontSize: 22,
            letterSpacing: 4,
          }}
        >
          {fallback ? "HanHaeOnGi" : brand}
        </div>
      </div>
    ),
    {
      ...size,
      fonts: font ? [{ name: "Gowun Batang", data: font, weight: 700, style: "normal" }] : undefined,
    },
  );
}
