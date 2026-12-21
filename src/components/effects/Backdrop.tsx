import type { Template } from "@/lib/templates";
import { ParticleField } from "./ParticleField";

/** 템플릿별 페이지 배경 + 효과 */
export function Backdrop({ template }: { template: Template }) {
  const { effect } = template.page;
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
      <style>{`html,body{background:${template.page.solid}}`}</style>
      <div className="absolute inset-0" style={{ background: template.page.background }} />

      {effect === "snow" && (
        <>
          {/* 별 */}
          <div
            className="absolute inset-0 opacity-60"
            style={{
              backgroundImage:
                "radial-gradient(1px 1px at 12% 18%, #fff 50%, transparent 51%), radial-gradient(1px 1px at 72% 12%, #fff 50%, transparent 51%), radial-gradient(1.5px 1.5px at 38% 8%, #fff 50%, transparent 51%), radial-gradient(1px 1px at 88% 30%, #fff 50%, transparent 51%), radial-gradient(1px 1px at 22% 40%, #fff 50%, transparent 51%), radial-gradient(1.5px 1.5px at 58% 26%, #fff 50%, transparent 51%)",
            }}
          />
          {/* 달빛 */}
          <div
            className="absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full blur-3xl"
            style={{ background: "rgba(214,173,98,0.18)" }}
          />
          {/* 눈 쌓인 언덕 */}
          <svg
            className="absolute bottom-0 left-0 w-full"
            viewBox="0 0 1440 220"
            preserveAspectRatio="none"
            style={{ height: "18vh" }}
          >
            <path d="M0 140 C 240 80 420 170 720 120 C 1000 70 1200 150 1440 100 L1440 220 L0 220Z" fill="rgba(226,232,248,0.10)" />
            <path d="M0 180 C 300 130 520 200 820 160 C 1100 125 1260 190 1440 160 L1440 220 L0 220Z" fill="rgba(226,232,248,0.16)" />
          </svg>
          <ParticleField mode="snow" />
        </>
      )}

      {effect === "sparkle" && (
        <>
          <div
            className="absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage:
                "radial-gradient(circle at 25% 25%, #fff 1.5px, transparent 2px), radial-gradient(circle at 75% 75%, #fff 1.5px, transparent 2px)",
              backgroundSize: "36px 36px",
            }}
          />
          <div
            className="absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full blur-3xl"
            style={{ background: "rgba(224,176,79,0.16)" }}
          />
          <ParticleField mode="sparkle" />
        </>
      )}

      {effect === "sun" && (
        <>
          <div
            className="absolute right-[-6vmin] top-[-4vmin] h-[38vmin] w-[38vmin] rounded-full"
            style={{
              background: "radial-gradient(circle at 40% 35%, #e05a43, #c23a2b 60%, #a92e22)",
              boxShadow: "0 0 120px 30px rgba(194,58,43,0.18)",
              opacity: 0.85,
            }}
          />
          {/* 산 능선 (수묵 느낌) */}
          <svg
            className="absolute bottom-0 left-0 w-full"
            viewBox="0 0 1440 300"
            preserveAspectRatio="none"
            style={{ height: "26vh" }}
          >
            <path d="M0 210 L180 120 L320 190 L520 80 L700 200 L860 130 L1040 210 L1220 110 L1440 190 L1440 300 L0 300Z" fill="rgba(58,42,30,0.08)" />
            <path d="M0 250 L220 180 L420 240 L640 170 L880 250 L1100 190 L1300 240 L1440 210 L1440 300 L0 300Z" fill="rgba(58,42,30,0.12)" />
          </svg>
          <div className="paper-grain absolute inset-0 opacity-70" />
        </>
      )}

      {effect === "petals" && (
        <>
          <div className="paper-grain absolute inset-0 opacity-60" />
          <ParticleField mode="petals" />
        </>
      )}
    </div>
  );
}
