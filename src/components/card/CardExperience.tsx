"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Card } from "@/lib/cards/schema";
import type { Template } from "@/lib/templates";
import { SITE_NAME } from "@/lib/site";
import { CardPaper } from "./CardPaper";
import { Envelope } from "./Envelope";
import { ReportDialog } from "./ReportDialog";
import { ShareBar } from "./ShareBar";

type Step = 0 | 1 | 2 | 3;

export function CardExperience({ card, template, createEnabled }: { card: Card; template: Template; createEnabled: boolean }) {
  const [step, setStep] = useState<Step>(0);
  const reduce = useReducedMotion();
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const open = () => {
    if (step !== 0) return;
    if (reduce) {
      setStep(3);
      return;
    }
    setStep(1);
    timers.current.push(
      window.setTimeout(() => setStep(2), 520),
      window.setTimeout(() => setStep(3), 1500),
    );
  };

  const closeEnvelope = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    setStep(0);
  };

  const { ink, inkMuted } = template.page;

  return (
    <main className="relative min-h-dvh">
      <AnimatePresence mode="wait">
        {step < 3 ? (
          <motion.section
            key="envelope"
            className="flex min-h-dvh flex-col items-center justify-center px-6"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.92, transition: { duration: 0.45, ease: "easeIn" } }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            <motion.p
              className="mb-12 text-center font-serif text-[15px] tracking-wide"
              style={{ color: inkMuted }}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: step === 0 ? 1 : 0, y: 0 }}
              transition={{ delay: step === 0 ? 0.4 : 0, duration: 0.6 }}
            >
              {card.from}님이 보낸 카드가 도착했어요
            </motion.p>

            <button
              type="button"
              onClick={open}
              aria-label="봉투를 열어 카드 보기"
              className="cursor-pointer rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-offset-8 focus-visible:ring-offset-transparent"
              style={{ ["--tw-ring-color" as string]: inkMuted }}
            >
              <Envelope card={card} template={template} step={step === 3 ? 2 : step} />
            </button>

            <motion.p
              className="mt-14 text-sm tracking-[0.2em]"
              style={{ color: ink }}
              initial={{ opacity: 0 }}
              animate={{ opacity: step === 0 ? [0.35, 0.9, 0.35] : 0 }}
              transition={
                step === 0
                  ? { duration: 2.6, repeat: Infinity, ease: "easeInOut", delay: 1 }
                  : { duration: 0.2 }
              }
            >
              봉투를 눌러 열어보세요
            </motion.p>
          </motion.section>
        ) : (
          <motion.section
            key="card"
            className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col items-center px-5 pb-16 pt-14 sm:pt-20"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            <motion.div
              className="w-full"
              initial={{ opacity: 0, y: 70, scale: 0.94, rotateX: 12 }}
              animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformPerspective: 1200 }}
            >
              <CardPaper card={card} template={template} revealed />
            </motion.div>

            <motion.div
              className="mt-10 w-full"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.6, duration: 0.6 }}
            >
              {/* 좁은 화면에서는 두 줄로 */}
              <div className="flex flex-wrap gap-2.5">
                <div className="flex-[1_1_150px]">
                  <ShareBar card={card} template={template} />
                </div>
                {createEnabled && (
                  <Link
                    href="/new"
                    className="flex h-13 flex-[1_1_150px] items-center justify-center rounded-full border text-[15px] transition-transform active:scale-[0.98]"
                    style={{ color: ink, borderColor: ink, background: template.page.solid }}
                  >
                    나도 카드 만들기
                  </Link>
                )}
              </div>
              <div className="mt-8 flex items-center justify-center gap-4 text-[13px]" style={{ color: inkMuted }}>
                <button type="button" onClick={closeEnvelope} className="cursor-pointer underline-offset-4 hover:underline">
                  봉투 닫기
                </button>
                <span aria-hidden>·</span>
                <Link href="/" className="underline-offset-4 hover:underline">
                  {SITE_NAME}
                </Link>
                {createEnabled && (
                  <>
                    <span aria-hidden>·</span>
                    <ReportDialog slug={card.slug} />
                  </>
                )}
              </div>
            </motion.div>
          </motion.section>
        )}
      </AnimatePresence>
    </main>
  );
}
