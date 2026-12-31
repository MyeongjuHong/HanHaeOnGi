"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState, useSyncExternalStore } from "react";
import type { Card } from "@/lib/cards/schema";
import type { Template } from "@/lib/templates";

/**
 * 공유 버튼 (하나)
 * - 휴대폰·태블릿: OS 공유 시트(Web Share API). 카카오톡·인스타 DM·X 가 모두 이 안에 있다.
 * - PC: 링크 복사. PC 의 공유 창은 늦게 뜨고, 떠 있는 동안 페이지가 멈춘 것처럼 보일 수 있어 쓰지 않는다.
 */
export function ShareBar({
  card,
  template,
  path,
}: {
  card: Pick<Card, "to">;
  template: Template;
  /** 공유할 카드 경로. 없으면 지금 보고 있는 페이지 */
  path?: string;
}) {
  const [toast, setToast] = useState<string | null>(null);
  // 서버에서는 false, 브라우저에서는 터치 기기의 Web Share API 지원 여부 (hydration 불일치 없이)
  const canShare = useSyncExternalStore(
    noopSubscribe,
    () => typeof navigator.share === "function" && window.matchMedia("(pointer: coarse)").matches,
    () => false,
  );

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(id);
  }, [toast]);

  const url = () => (path ? new URL(path, window.location.origin).toString() : window.location.href.split("#")[0]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url());
      setToast("링크를 복사했어요. 카톡이나 DM에 붙여 넣어 주세요");
    } catch {
      setToast("복사하지 못했어요. 주소창의 링크를 직접 복사해 주세요");
    }
  };

  const share = async () => {
    if (!canShare) return copy();
    const text = `${card.to}에게 보내는 연말 카드 💌`;
    try {
      await navigator.share({ title: text, text, url: url() });
    } catch (e) {
      // 사용자가 공유 시트를 닫은 경우(AbortError)는 그대로 둔다
      if ((e as DOMException)?.name !== "AbortError") copy();
    }
  };

  const { ink } = template.page;

  return (
    <div>
      <button
        type="button"
        onClick={share}
        className="flex h-13 w-full cursor-pointer items-center justify-center gap-2 rounded-full text-[15px] transition-transform active:scale-[0.98]"
        style={{ background: ink, color: invert(template) }}
      >
        <ShareIcon />
        {canShare ? "친구에게 공유하기" : "링크 복사하기"}
      </button>

      <AnimatePresence>
        {toast && (
          <motion.div
            role="status"
            className="pointer-events-none fixed bottom-8 left-1/2 z-50 whitespace-nowrap rounded-full px-5 py-3 text-[13px] shadow-lg"
            style={{ background: "rgba(20,20,24,.88)", color: "#fff", backdropFilter: "blur(8px)" }}
            initial={{ opacity: 0, y: 16, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: 8, x: "-50%" }}
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const noopSubscribe = () => () => {};

function invert(t: Template) {
  // 어두운 배경이면 버튼 글자는 어둡게, 밝은 배경이면 밝게
  return t.page.effect === "snow" || t.page.effect === "sparkle" ? "#141824" : "#fbf6ea";
}

function ShareIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7" />
      <path d="M16 6l-4-4-4 4" />
      <path d="M12 2v13" />
    </svg>
  );
}
