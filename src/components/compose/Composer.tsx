"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition, type FormEvent, type ReactNode } from "react";
import { createCard } from "@/app/new/actions";
import { CardPaper } from "@/components/card/CardPaper";
import { ShareBar } from "@/components/card/ShareBar";
import { Backdrop } from "@/components/effects/Backdrop";
import { LIMITS, type ComposeField, type ComposeInput } from "@/lib/cards/compose";
import { TEMPLATE_IDS } from "@/lib/cards/schema";
import { SITE_NAME } from "@/lib/site";
import { TEMPLATES, type Template } from "@/lib/templates";

const EMPTY: ComposeInput = { template: TEMPLATE_IDS[0], to: "", from: "", title: "", message: "" };

const FIELD =
  "w-full rounded-xl border border-current/25 bg-white/10 px-4 py-3 text-base outline-none placeholder:text-current placeholder:opacity-45 focus:border-current/70 aria-invalid:border-current";

export function Composer() {
  const [input, setInput] = useState(EMPTY);
  const [error, setError] = useState<{ field?: ComposeField; message: string } | null>(null);
  const [created, setCreated] = useState<{ slug: string; to: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  const template = TEMPLATES[input.template];

  const set = (field: ComposeField, value: string) => {
    setInput((prev) => ({ ...prev, [field]: value }));
    if (error?.field === field) setError(null);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (pending) return;
    setError(null);
    startTransition(async () => {
      let result: Awaited<ReturnType<typeof createCard>>;
      try {
        result = await createCard(input);
      } catch {
        result = { ok: false, message: "연결이 끊겼어요. 쓴 내용은 그대로 있으니 다시 눌러 주세요." };
      }
      if (result.ok) {
        setCreated(result);
        window.scrollTo({ top: 0 });
        return;
      }
      setError(result);
      if (result.field) formRef.current?.querySelector<HTMLElement>(`[name="${result.field}"]`)?.focus();
    });
  };

  if (created) {
    return (
      <Done
        {...created}
        template={template}
        // 같은 디자인과 보내는 사람으로 이어서 쓴다
        onAgain={() => {
          setInput({ ...EMPTY, template: input.template, from: input.from });
          setCreated(null);
        }}
      />
    );
  }

  const errorProps = (field: ComposeField) =>
    error?.field === field ? { "aria-invalid": true, "aria-describedby": "compose-error" } : {};

  return (
    <>
      <Backdrop template={template} quiet />
      <div className="relative mx-auto max-w-5xl px-5 pb-20" style={{ color: template.page.ink }}>
        <header className="py-5">
          <Link href="/" className="font-serif text-lg font-bold tracking-tight">
            {SITE_NAME}
          </Link>
        </header>

        <main className="grid gap-12 pt-4 md:grid-cols-2 md:gap-14">
          <form ref={formRef} onSubmit={submit} noValidate className="min-w-0 space-y-7">
            <h1 className="font-serif text-3xl font-bold">카드 만들기</h1>

            <fieldset>
              <legend className="mb-3 text-sm">디자인</legend>
              <div className="grid grid-cols-4 gap-2.5">
                {TEMPLATE_IDS.map((id) => (
                  <label key={id} className="cursor-pointer text-center">
                    <input
                      type="radio"
                      name="template"
                      value={id}
                      checked={input.template === id}
                      onChange={() => set("template", id)}
                      className="peer sr-only"
                    />
                    <MiniEnvelope template={TEMPLATES[id]} />
                    <span className="mt-2 block text-xs leading-snug opacity-65 peer-checked:font-bold peer-checked:opacity-100">
                      {TEMPLATES[id].name}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="grid grid-cols-2 gap-3">
              <Field label="받는 사람 (To)">
                <input
                  name="to"
                  value={input.to}
                  onChange={(e) => set("to", e.target.value)}
                  maxLength={LIMITS.to}
                  autoComplete="off"
                  className={FIELD}
                  {...errorProps("to")}
                />
              </Field>
              <Field label="보내는 사람 (From)">
                <input
                  name="from"
                  value={input.from}
                  onChange={(e) => set("from", e.target.value)}
                  maxLength={LIMITS.from}
                  autoComplete="off"
                  className={FIELD}
                  {...errorProps("from")}
                />
              </Field>
            </div>

            <Field label="제목 (선택)">
              <input
                name="title"
                value={input.title}
                onChange={(e) => set("title", e.target.value)}
                maxLength={LIMITS.title}
                autoComplete="off"
                placeholder={template.defaultTitle}
                className={FIELD}
                {...errorProps("title")}
              />
            </Field>

            <Field label="편지 내용" hint={`${input.message.length} / ${LIMITS.message}`}>
              <textarea
                name="message"
                value={input.message}
                onChange={(e) => set("message", e.target.value)}
                maxLength={LIMITS.message}
                rows={9}
                placeholder="올해 고마웠던 순간을 적어 보세요. 한 줄을 비우면 문단이 나뉘어요."
                className={`${FIELD} resize-y leading-relaxed`}
                {...errorProps("message")}
              />
            </Field>

            <div>
              {error && (
                <p id="compose-error" role="alert" className="mb-3 rounded-xl border border-current/40 px-4 py-3 text-sm">
                  {error.message}
                </p>
              )}
              <button
                type="submit"
                disabled={pending}
                className="h-13 w-full cursor-pointer rounded-full text-[15px] transition-transform active:scale-[0.98] disabled:cursor-default disabled:opacity-60"
                style={{ background: template.page.ink, color: template.page.solid }}
              >
                {pending ? "봉투에 담는 중…" : "카드 완성하기"}
              </button>
              <p className="mt-4 text-[13px] leading-relaxed opacity-70">
                이름과 편지는 암호화해서 저장해요. 링크를 아는 사람은 누구나 볼 수 있으니 민감한 정보는 적지 마세요.
                완성한 카드는 고치거나 지울 수 없고, 1년 동안 열어볼 수 있어요.
              </p>
            </div>
          </form>

          <section aria-label="미리보기" className="min-w-0 md:sticky md:top-8 md:self-start">
            <p className="mb-3 text-sm">미리보기</p>
            <div className="md:max-h-[calc(100dvh-6rem)] md:overflow-y-auto">
              {/* 디자인을 바꾸면 카드를 처음부터 다시 그린다 */}
              <CardPaper
                key={template.id}
                template={template}
                revealed
                card={{
                  template: input.template,
                  to: input.to.trim() || "받는 사람",
                  from: input.from.trim() || "보내는 사람",
                  title: input.title.trim() || undefined,
                  message: input.message.trim() || "편지 내용이 여기에 보여요.",
                }}
              />
            </div>
          </section>
        </main>
      </div>
    </>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block min-w-0">
      <span className="mb-2 flex justify-between gap-3 text-sm">
        {label}
        {hint && <span className="text-xs tabular-nums opacity-65">{hint}</span>}
      </span>
      {children}
    </label>
  );
}

function MiniEnvelope({ template }: { template: Template }) {
  const e = template.envelope;
  return (
    <span
      aria-hidden
      className="grid aspect-square place-items-center rounded-xl border border-current/25 outline-2 outline-offset-2 outline-transparent peer-checked:outline-current peer-focus-visible:outline-dashed peer-focus-visible:outline-current"
      style={{ background: template.page.background }}
    >
      <span className="relative block aspect-[3/2] w-[66%]">
        <span className="absolute inset-0 rounded-[2px] shadow-md" style={{ background: e.body }} />
        <span className="absolute inset-0" style={{ background: e.flap, clipPath: "polygon(0 0,100% 0,50% 50%)" }} />
        <span
          className="absolute left-1/2 top-[48%] aspect-square h-[26%] -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ background: e.seal }}
        />
      </span>
    </span>
  );
}

function Done({
  slug,
  to,
  template,
  onAgain,
}: {
  slug: string;
  to: string;
  template: Template;
  onAgain: () => void;
}) {
  const path = `/c/${slug}`;

  // 카드 페이지와 썸네일은 첫 요청 때 만들어진다. 미리 한 번 불러 두면 바로 열리고 미리보기도 빨리 뜬다
  useEffect(() => {
    for (const url of [path, `${path}/opengraph-image`]) fetch(url).catch(() => {});
  }, [path]);

  return (
    <>
      <Backdrop template={template} />
      <main
        className="relative mx-auto flex min-h-dvh max-w-[420px] flex-col items-center justify-center px-5 py-16 text-center"
        style={{ color: template.page.ink }}
      >
        <h1 className="font-serif text-2xl font-bold leading-snug wrap-anywhere">{to}에게 보낼 카드가 완성됐어요</h1>
        <p className="mt-4 text-sm leading-relaxed opacity-75">
          이 화면을 닫으면 링크를 다시 찾을 수 없어요.
          <br />
          지금 보내거나 복사해 두세요.
        </p>
        <input
          readOnly
          aria-label="카드 링크"
          value={new URL(path, window.location.origin).toString()}
          onFocus={(e) => e.currentTarget.select()}
          className={`${FIELD} mt-8 text-center`}
        />
        <div className="mt-3 w-full">
          <ShareBar card={{ to }} template={template} path={path} />
        </div>
        <div className="mt-8 flex items-center justify-center gap-4 text-[13px] opacity-80">
          <a href={path} target="_blank" rel="noreferrer" className="underline-offset-4 hover:underline">
            카드 열어보기
          </a>
          <span aria-hidden>·</span>
          <button type="button" onClick={onAgain} className="cursor-pointer underline-offset-4 hover:underline">
            한 장 더 쓰기
          </button>
        </div>
      </main>
    </>
  );
}
