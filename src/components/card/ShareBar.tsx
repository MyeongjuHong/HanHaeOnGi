"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState, useSyncExternalStore } from "react";
import type { Card } from "@/lib/cards/schema";
import type { Template } from "@/lib/templates";

/**
 * 공유 버튼
 * - 카카오톡/인스타 DM: 웹에서 직접 보낼 방법이 없어 OS 공유 시트(Web Share API)를 쓰고,
 *   지원하지 않으면 링크 복사로 대체한다.
 * - X: tweet intent URL
 */
export function ShareBar({ card, template }: { card: Card; template: Template }) {
  const [toast, setToast] = useState<string | null>(null);
  // 서버에서는 false, 브라우저에서는 Web Share API 지원 여부 (hydration 불일치 없이)
  const canShare = useSyncExternalStore(
    noopSubscribe,
    () => typeof navigator.share === "function",
    () => false,
  );

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(id);
  }, [toast]);

  const url = () => window.location.href.split("#")[0];
  const text = `${card.to}에게 보내는 연말 카드 💌`;

  const copy = async (msg = "링크를 복사했어요") => {
    try {
      await navigator.clipboard.writeText(url());
      setToast(msg);
    } catch {
      window.prompt("아래 링크를 복사해 주세요", url());
    }
  };

  const nativeShare = async () => {
    if (!canShare) return copy("링크를 복사했어요. 카톡·DM에 붙여넣어 주세요");
    try {
      await navigator.share({ title: text, text, url: url() });
    } catch (e) {
      // 사용자가 공유 시트를 닫은 경우(AbortError)는 무시
      if ((e as DOMException)?.name !== "AbortError") copy();
    }
  };

  const shareX = () => {
    const intent = new URL("https://x.com/intent/post");
    intent.searchParams.set("text", text);
    intent.searchParams.set("url", url());
    window.open(intent.toString(), "_blank", "noopener,noreferrer");
  };

  const { ink, inkMuted } = template.page;
  const btn =
    "flex h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full text-[14px] transition-transform active:scale-[0.97]";

  return (
    <div className="relative">
      <div className="flex gap-2.5">
        <button
          type="button"
          onClick={nativeShare}
          className={btn}
          style={{ background: ink, color: invert(template) }}
        >
          <ShareIcon />
          {canShare ? "카톡·인스타로 보내기" : "링크 복사해서 보내기"}
        </button>
        <button
          type="button"
          onClick={shareX}
          aria-label="X에 공유"
          className={`${btn} max-w-12`}
          style={{ border: `1px solid ${inkMuted}`, color: ink }}
        >
          <XIcon />
        </button>
        <button
          type="button"
          onClick={() => copy()}
          aria-label="링크 복사"
          className={`${btn} max-w-12`}
          style={{ border: `1px solid ${inkMuted}`, color: ink }}
        >
          <LinkIcon />
        </button>
      </div>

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

function XIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117l11.966 15.644Z" />
    </svg>
  );
}

function LinkIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </svg>
  );
}
