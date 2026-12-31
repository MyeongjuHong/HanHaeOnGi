import type { Template } from "@/lib/templates";
import { ParticleField } from "./ParticleField";
import { RED_SHEEP, Sheep, WHITE_SHEEP } from "./Sheep";

/** 템플릿별 페이지 배경 + 효과. quiet: 글자와 겹치는 그림(양, 구름)을 뺀다 (작성 화면) */
export function Backdrop({ template, quiet = false }: { template: Template; quiet?: boolean }) {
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

      {effect === "sheep" && (
        <>
          <div className="paper-grain absolute inset-0 opacity-60" />
          {/* 들판 */}
          <svg
            className="absolute bottom-0 left-0 w-full"
            viewBox="0 0 1440 260"
            preserveAspectRatio="none"
            style={{ height: "24vh" }}
          >
            <path d="M0 120 C 220 40 460 60 700 120 C 960 180 1200 70 1440 60 L1440 260 L0 260Z" fill="#9dbbab" />
            <path d="M0 190 C 300 120 560 150 820 190 C 1080 225 1260 160 1440 150 L1440 260 L0 260Z" fill="#83a896" />
          </svg>
          {!quiet && (
            <>
              {/* 구름 (전통 구름무늬) */}
              <Cloud className="absolute left-[4%] top-[9%] w-[min(34vw,230px)]" />
              <Cloud className="absolute right-[3%] top-[20%] w-[min(28vw,190px)] -scale-x-100" />
              <div className="absolute bottom-[15vh] left-[7%]">
                <Sheep width={62} {...WHITE_SHEEP} />
              </div>
              <div className="absolute bottom-[11vh] right-[6%] -scale-x-100">
                <Sheep width={74} {...WHITE_SHEEP} />
              </div>
              <div className="absolute bottom-[3vh] left-[1%] origin-bottom-left scale-75 sm:left-[14%] sm:scale-100">
                <Sheep width={92} {...RED_SHEEP} />
              </div>
            </>
          )}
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

function Cloud({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 200 80" fill="none" stroke="#7fa592" strokeWidth="2.5" strokeLinecap="round" opacity="0.6">
      <path d="M8 62 H150 C 176 62 176 30 152 32 C 150 8 112 4 106 28 C 92 12 66 22 72 42 C 58 32 40 42 46 56" />
      <path d="M152 32 C 140 32 138 48 150 49 C 158 49 158 40 152 41" />
      <path d="M106 28 C 98 40 112 50 119 42 C 123 36 116 31 112 36" />
      <path d="M72 42 C 74 52 88 52 87 43 C 86 38 79 38 80 43" />
      <path d="M40 73 H118" />
    </svg>
  );
}
