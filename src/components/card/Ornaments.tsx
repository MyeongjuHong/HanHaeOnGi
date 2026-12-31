import type { Template } from "@/lib/templates";
import { RED_SHEEP, Sheep } from "../effects/Sheep";

function Snowflake({ color, size = 28 }: { color: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden>
      <g stroke={color} strokeWidth="1.3" strokeLinecap="round">
        {[0, 60, 120].map((deg) => (
          <g key={deg} transform={`rotate(${deg} 16 16)`}>
            <path d="M16 3v26" />
            <path d="M12.5 6.5 16 9.5l3.5-3" />
            <path d="M12.5 25.5 16 22.5l3.5 3" />
          </g>
        ))}
      </g>
      <circle cx="16" cy="16" r="1.6" fill={color} />
    </svg>
  );
}

function Holly({ size = 56 }: { size?: number }) {
  return (
    <svg width={size} height={size * 0.6} viewBox="0 0 60 36" aria-hidden>
      <path
        d="M30 20 C 22 8 12 6 4 10 C 8 12 9 16 7 19 C 12 18 15 21 15 25 C 20 21 26 22 30 20Z"
        fill="#2f6b4f"
      />
      <path
        d="M30 20 C 38 8 48 6 56 10 C 52 12 51 16 53 19 C 48 18 45 21 45 25 C 40 21 34 22 30 20Z"
        fill="#24573f"
      />
      <circle cx="27" cy="23" r="3.6" fill="#c0262f" />
      <circle cx="33.5" cy="23.5" r="3.6" fill="#b3262e" />
      <circle cx="30" cy="28.5" r="3.6" fill="#d23a3a" />
      <circle cx="26" cy="22" r="1" fill="#fff" opacity=".6" />
    </svg>
  );
}

/** 낙관(도장) */
export function Stamp({ text, color }: { text: string; color: string }) {
  return (
    <div
      className="grid h-14 w-14 rotate-[-4deg] place-items-center rounded-[3px] font-serif text-[15px] font-bold leading-none"
      style={{
        color,
        border: `2px solid ${color}`,
        boxShadow: `inset 0 0 0 2px transparent, inset 0 0 0 3px ${color}33`,
        opacity: 0.88,
      }}
      aria-hidden
    >
      <span className="grid grid-cols-1 gap-0.5 text-center">
        {text.split("").map((c, i) => (
          <span key={i}>{c}</span>
        ))}
      </span>
    </div>
  );
}

/** 카드 상단 장식 */
export function CardTopOrnament({ template }: { template: Template }) {
  switch (template.id) {
    case "snowy-night":
      return <Snowflake color={template.card.accent} />;
    case "classic-xmas":
      return <Holly />;
    case "new-year":
      return (
        <span className="flex flex-col items-center gap-3" aria-hidden>
          <Sheep width={64} {...RED_SHEEP} />
          <span className="pl-[0.5em] font-serif text-[13px] tracking-[0.5em]" style={{ color: template.card.accent }}>
            謹賀新年
          </span>
        </span>
      );
    case "letter":
      return null;
  }
}
