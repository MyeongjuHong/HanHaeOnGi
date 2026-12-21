import { ImageResponse } from "next/og";
import { loadSubsetFont } from "@/lib/og-font";
import { SITE_NAME } from "@/lib/site";
import { TEMPLATES } from "@/lib/templates";

export const alt = "한해온기 — 온라인 연말 카드";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const TAGLINE = "직접 건네지 못한 마음을, 봉투에 담아";

export default async function Image() {
  const t = TEMPLATES["snowy-night"];
  const e = t.envelope;
  const font = await loadSubsetFont("Gowun Batang", 700, SITE_NAME + TAGLINE + "온라인 연말 카드 · 연하장");

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          padding: "0 90px",
          background: t.og.background,
          color: t.og.ink,
          fontFamily: font ? "Gowun Batang" : "sans-serif",
          position: "relative",
        }}
      >
        {Array.from({ length: 50 }).map((_, i) => {
          const r = (n: number) => {
            const v = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453;
            return v - Math.floor(v);
          };
          const d = 2 + r(3) * 4;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: r(1) * 1200,
                top: r(2) * 630,
                width: d,
                height: d,
                borderRadius: 999,
                background: "#fff",
                opacity: 0.2 + r(4) * 0.5,
              }}
            />
          );
        })}
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <div style={{ fontSize: 26, color: t.og.accent }}>{font ? "온라인 연말 카드 · 연하장" : "Year-end cards"}</div>
          <div style={{ fontSize: 108, fontWeight: 700, marginTop: 18 }}>{font ? SITE_NAME : "HanHaeOnGi"}</div>
          <div style={{ fontSize: 34, marginTop: 18, opacity: 0.85 }}>{font ? TAGLINE : "Send your thanks in an envelope"}</div>
        </div>
        <div
          style={{
            display: "flex",
            position: "relative",
            width: 380,
            height: 254,
            borderRadius: 12,
            background: e.body,
            boxShadow: "0 30px 60px rgba(0,0,0,.4)",
            overflow: "hidden",
            transform: "rotate(-4deg)",
          }}
        >
          <svg width="380" height="254" viewBox="0 0 380 254" style={{ position: "absolute", left: 0, top: 0 }}>
            <path d="M0 0 L190 127 L380 0 Z" fill={e.flap} />
            <path d="M0 254 L190 120 L380 254" fill="none" stroke="rgba(0,0,0,.08)" strokeWidth="2" />
          </svg>
          <div
            style={{
              position: "absolute",
              left: 162,
              top: 99,
              width: 56,
              height: 56,
              borderRadius: 999,
              background: e.seal,
            }}
          />
        </div>
      </div>
    ),
    {
      ...size,
      fonts: font ? [{ name: "Gowun Batang", data: font, weight: 700, style: "normal" }] : undefined,
    },
  );
}
