"use client";

import { useRef, useState, useTransition, type FormEvent } from "react";
import { sendReport } from "@/app/c/[slug]/actions";
import { REPORT_KINDS, REPORT_MAX, type ReportKind } from "@/lib/report-options";

/** 카드 아래 '신고·문의'. 보고 있는 카드 주소가 자동으로 함께 전달된다 */
export function ReportDialog({ slug }: { slug: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [kind, setKind] = useState<ReportKind>("신고");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [pending, startTransition] = useTransition();

  const open = () => {
    setSent(false);
    setError(null);
    dialog.current?.showModal();
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (pending) return;
    setError(null);
    startTransition(async () => {
      try {
        const result = await sendReport({ kind, slug, message });
        if (!result.ok) return setError(result.message);
        setMessage("");
        setSent(true);
      } catch {
        setError("연결이 끊겼어요. 다시 눌러 주세요.");
      }
    });
  };

  const close = () => dialog.current?.close();

  return (
    <>
      <button type="button" onClick={open} className="cursor-pointer underline-offset-4 hover:underline">
        신고·문의
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="report-title"
        className="m-auto w-[min(92vw,400px)] rounded-2xl bg-[#fbf7ee] p-6 text-left text-[#2b2620] backdrop:bg-black/50"
      >
        <h2 id="report-title" className="font-serif text-xl font-bold">
          {sent ? "잘 전달됐어요" : "신고·문의"}
        </h2>
        {sent ? (
          <>
            <p className="mt-3 text-sm leading-relaxed">운영자가 확인할게요. 알려 주셔서 고마워요.</p>
            <button
              type="button"
              onClick={close}
              className="mt-6 h-12 w-full cursor-pointer rounded-full bg-[#2b2620] text-[15px] text-[#fbf7ee]"
            >
              닫기
            </button>
          </>
        ) : (
          <form onSubmit={submit} noValidate>
            <p className="mt-3 text-sm leading-relaxed">
              이 카드의 링크가 함께 전달되고, 운영자가 확인하려고 카드를 열어볼 수 있어요.
            </p>
            <fieldset className="mt-5 flex gap-5 text-[15px]">
              <legend className="sr-only">종류</legend>
              {REPORT_KINDS.map((k) => (
                <label key={k} className="flex cursor-pointer items-center gap-2">
                  <input
                    type="radio"
                    name="kind"
                    checked={kind === k}
                    onChange={() => setKind(k)}
                    className="accent-[#2b2620]"
                  />
                  {k}
                </label>
              ))}
            </fieldset>
            <textarea
              aria-label="내용"
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                setError(null);
              }}
              maxLength={REPORT_MAX}
              rows={5}
              placeholder="무슨 일인지 적어 주세요."
              className="mt-4 w-full resize-y rounded-xl border border-[#2b2620]/30 bg-white px-4 py-3 text-base leading-relaxed outline-none focus:border-[#2b2620]"
            />
            {error && (
              <p role="alert" className="mt-2 text-sm text-[#a3202c]">
                {error}
              </p>
            )}
            <div className="mt-4 flex gap-2.5">
              <button
                type="button"
                onClick={close}
                className="h-12 flex-1 cursor-pointer rounded-full border border-[#2b2620]/30 text-[15px]"
              >
                취소
              </button>
              <button
                type="submit"
                disabled={pending}
                className="h-12 flex-1 cursor-pointer rounded-full bg-[#2b2620] text-[15px] text-[#fbf7ee] disabled:opacity-60"
              >
                {pending ? "보내는 중…" : "보내기"}
              </button>
            </div>
          </form>
        )}
      </dialog>
    </>
  );
}
