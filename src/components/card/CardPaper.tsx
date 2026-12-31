"use client";

import { motion, type Variants } from "framer-motion";
import type { Card } from "@/lib/cards/schema";
import type { Template } from "@/lib/templates";
import { SAEKDONG } from "../effects/Sheep";
import { CardTopOrnament, Stamp } from "./Ornaments";

const container: Variants = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.11, delayChildren: 0.25 } },
};

const line: Variants = {
  hidden: { opacity: 0, y: 10, filter: "blur(6px)" },
  shown: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
  },
};

function formatDate(date?: string) {
  if (!date) return null;
  const [y, m, d] = date.split("-").map(Number);
  return `${y}. ${m}. ${d}.`;
}

/** 펼쳐진 카드 (읽는 화면) */
export function CardPaper({
  card,
  template,
  revealed,
}: {
  card: Omit<Card, "slug">;
  template: Template;
  revealed: boolean;
}) {
  const t = template.card;
  const isHand = t.font === "hand";
  const paragraphs = card.message.split(/\n\s*\n/).map((p) => p.split("\n"));
  const title = card.title ?? template.defaultTitle;

  return (
    <article
      className="paper-grain relative w-full overflow-hidden wrap-anywhere rounded-[6px] px-6 pb-9 pt-10 sm:px-10 sm:pb-11 sm:pt-12"
      style={{
        backgroundColor: t.paper,
        color: t.ink,
        boxShadow:
          "0 1px 0 rgba(255,255,255,.6) inset, 0 30px 60px -20px rgba(0,0,0,.45), 0 12px 24px -12px rgba(0,0,0,.25)",
      }}
    >
      {/* 템플릿별 프레임 */}
      {template.id === "snowy-night" && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-3 rounded-[3px]"
          style={{ border: `1px solid ${t.accent}55`, boxShadow: `inset 0 0 0 4px ${t.paper}, inset 0 0 0 5px ${t.accent}33` }}
        />
      )}
      {template.id === "classic-xmas" && (
        <>
          <div
            aria-hidden
            className="pointer-events-none absolute inset-3 rounded-[3px]"
            style={{ border: `1px solid ${t.accent}40` }}
          />
          <div
            aria-hidden
            className="absolute -right-10 top-5 w-36 rotate-45 py-1 text-center text-[10px] tracking-[0.3em]"
            style={{ background: t.accent, color: "#fbefd9" }}
          >
            NOËL
          </div>
        </>
      )}
      {template.id === "new-year" && (
        <div
          aria-hidden
          className="absolute bottom-0 left-0 top-0 w-2.5"
          style={{
            background: `repeating-linear-gradient(to bottom, ${SAEKDONG.map((c, i) => `${c} ${i * 14}px ${(i + 1) * 14}px`).join(", ")})`,
          }}
        />
      )}
      {template.id === "letter" && (
        <div
          aria-hidden
          className="absolute left-1/2 top-0 h-7 w-24 -translate-x-1/2 -translate-y-1/3 rotate-[-2deg]"
          style={{ background: "rgba(214,190,160,.55)", backdropFilter: "blur(1px)" }}
        />
      )}

      <motion.div
        className="relative"
        variants={container}
        initial="hidden"
        animate={revealed ? "shown" : "hidden"}
      >
        <motion.div variants={line} className="mb-5 flex justify-center">
          <CardTopOrnament template={template} />
        </motion.div>

        <motion.p
          variants={line}
          className={`mb-2 text-center ${isHand ? "font-hand text-2xl" : "text-[13px] tracking-[0.25em]"}`}
          style={{ color: t.accent }}
        >
          To. {card.to}
        </motion.p>

        <motion.h1
          variants={line}
          className={`mb-8 text-center leading-snug ${
            isHand ? "font-hand text-[2.5rem]" : "font-serif text-[1.7rem] font-bold sm:text-[1.9rem]"
          }`}
        >
          {title}
        </motion.h1>

        <div
          className={
            isHand
              ? "lined-paper font-hand text-[1.55rem] leading-[2.25rem]"
              : "font-serif text-[15.5px] leading-[1.95] sm:text-base"
          }
        >
          {paragraphs.map((lines, pi) => (
            <div key={pi} className={isHand ? "mb-[2.25rem] last:mb-0" : "mb-5 last:mb-0"}>
              {lines.map((l, li) => (
                <motion.p key={li} variants={line} className={isHand ? "" : "text-center [text-wrap:balance]"}>
                  {l || "\u00A0"}
                </motion.p>
              ))}
            </div>
          ))}
        </div>

        <motion.footer
          variants={line}
          className="mt-10 flex items-end justify-between gap-4"
        >
          <span className="text-xs tracking-wider" style={{ color: t.inkMuted }}>
            {formatDate(card.date)}
          </span>
          <div className="flex items-end gap-3">
            <span className="font-hand text-[1.75rem] leading-none" style={{ color: t.ink }}>
              From. {card.from}
            </span>
            {template.id === "new-year" && <Stamp text="丁未" color={t.accent} />}
          </div>
        </motion.footer>
      </motion.div>
    </article>
  );
}
