"use client";

import { motion } from "framer-motion";
import type { Card } from "@/lib/cards/schema";
import type { Template } from "@/lib/templates";

/**
 * step
 * 0: 봉인됨 (둥실둥실)
 * 1: 봉인이 떨어지고 덮개가 열림
 * 2: 덮개가 뒤로 넘어가고 편지가 올라옴
 */
export function Envelope({
  card,
  template,
  step,
}: {
  card: Card;
  template: Template;
  step: 0 | 1 | 2;
}) {
  const e = template.envelope;
  const ease = [0.65, 0, 0.35, 1] as const;

  return (
    <motion.div
      className="relative aspect-[3/2] w-[min(84vw,380px)]"
      style={{ perspective: 1200, filter: "drop-shadow(0 28px 34px rgba(0,0,0,.35))" }}
      animate={step === 0 ? { y: [0, -8, 0], rotate: [-0.6, 0.6, -0.6] } : { y: 0, rotate: 0 }}
      transition={
        step === 0
          ? { duration: 4.5, repeat: Infinity, ease: "easeInOut" }
          : { duration: 0.4 }
      }
    >
      {/* 1. 봉투 뒷면 + 안감 */}
      <div className="absolute inset-0 rounded-[6px]" style={{ background: e.body }} />
      <div
        className="absolute inset-0 rounded-t-[6px]"
        style={{
          background: e.inner,
          clipPath: "polygon(0 0, 100% 0, 50% 50%)",
          opacity: 0.95,
        }}
      />

      {/* 2. 안에 든 편지 */}
      <motion.div
        className="paper-grain absolute left-[7%] right-[7%] top-[6%] h-[88%] rounded-[3px] px-5 pt-5"
        style={{ backgroundColor: template.card.paper, zIndex: 1 }}
        initial={false}
        animate={{ y: step === 2 ? "-58%" : "0%" }}
        transition={{ duration: 0.85, ease }}
      >
        <p className="font-hand text-xl" style={{ color: template.card.accent }}>
          To. {card.to}
        </p>
        <div className="mt-3 space-y-2.5">
          {[86, 70, 78].map((w, i) => (
            <div
              key={i}
              className="h-[3px] rounded-full"
              style={{ width: `${w}%`, background: `${template.card.inkMuted}33` }}
            />
          ))}
        </div>
      </motion.div>

      {/* 3. 앞주머니 */}
      <div
        className="absolute inset-0 rounded-[6px]"
        style={{
          zIndex: 2,
          background: `linear-gradient(170deg, ${e.body} 0%, ${e.flap} 100%)`,
          clipPath: "polygon(0 0, 50% 47%, 100% 0, 100% 100%, 0 100%)",
        }}
      >
        {/* 접힌 선 */}
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 300 200" preserveAspectRatio="none" aria-hidden>
          <path d="M0 200 L150 96 L300 200" fill="none" stroke="rgba(0,0,0,.07)" strokeWidth="1.2" />
        </svg>
        <div className="absolute inset-x-0 bottom-[8%] text-center">
          {/* 긴 이름은 실링에 겹치거나 잘리지 않게 한 줄로 줄인다 */}
          <p
            className="whitespace-nowrap font-hand leading-none"
            style={{ color: e.ink, fontSize: `${Math.min(1.7, 28 / (card.to.length + 4))}rem` }}
          >
            To. {card.to}
          </p>
          <p className="mt-1.5 text-[11px] tracking-[0.2em] opacity-60" style={{ color: e.ink }}>
            FROM. {card.from}
          </p>
        </div>
      </div>

      {/* 4. 덮개 */}
      <motion.div
        className="absolute inset-x-0 top-0 h-full rounded-t-[6px]"
        style={{
          transformOrigin: "50% 0%",
          background: `linear-gradient(180deg, ${e.flap} 0%, ${e.body} 100%)`,
          clipPath: "polygon(0 0, 100% 0, 50% 50%)",
          backfaceVisibility: "visible",
        }}
        initial={false}
        animate={{ rotateX: step >= 1 ? 180 : 0, zIndex: step >= 2 ? 0 : 3 }}
        transition={{
          rotateX: { duration: 0.6, ease },
          zIndex: { duration: 0 },
        }}
      />

      {/* 5. 실링 왁스 */}
      <motion.div
        className="absolute left-1/2 top-[48%] grid h-12 w-12 sm:h-14 sm:w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full"
        style={{
          zIndex: 4,
          background: `radial-gradient(circle at 35% 30%, ${e.seal}dd, ${e.seal} 55%, ${e.seal})`,
          boxShadow: `0 2px 0 rgba(255,255,255,.15) inset, 0 -2px 6px rgba(0,0,0,.25) inset, 0 4px 10px rgba(0,0,0,.25)`,
        }}
        initial={false}
        animate={
          step === 0
            ? { scale: 1, opacity: 1, rotate: 0 }
            : { scale: 1.4, opacity: 0, rotate: -25 }
        }
        transition={{ duration: 0.35, ease: "easeOut" }}
      >
        <span
          className="font-serif text-lg font-bold"
          style={{ color: e.sealInk, textShadow: "0 1px 0 rgba(0,0,0,.2)" }}
        >
          {e.sealMark}
        </span>
        {step === 0 && (
          <motion.span
            className="absolute inset-0 rounded-full"
            style={{ border: `2px solid ${e.seal}` }}
            animate={{ scale: [1, 1.7], opacity: [0.6, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
          />
        )}
      </motion.div>
    </motion.div>
  );
}
