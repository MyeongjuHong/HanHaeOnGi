import { Backdrop } from "@/components/effects/Backdrop";
import { TemplateTile } from "@/components/TemplateTile";
import { DEMO_CARDS } from "@/lib/cards/demo";
import { REPO_URL, SITE_NAME } from "@/lib/site";
import { TEMPLATES } from "@/lib/templates";

export default function Home() {
  return (
    <>
      <Backdrop template={TEMPLATES["snowy-night"]} />
      <main className="relative mx-auto flex min-h-dvh max-w-4xl flex-col px-6 pb-12 pt-24 sm:pt-32">
        <header className="text-center">
          <p className="mb-5 text-xs tracking-[0.5em] text-[#d6ad62]">2026 — 2027</p>
          <h1 className="font-serif text-5xl font-bold tracking-tight text-[#f3ecdd] sm:text-6xl">
            {SITE_NAME}
          </h1>
          <p className="mx-auto mt-6 max-w-sm font-serif text-[15px] leading-relaxed text-[#f3ecdd]/70">
            직접 건네지 못한 연말 카드를, 온라인으로나마.
            <br />
            한 해 동안 고마웠던 사람들에게 보내는 작은 온기.
          </p>
        </header>

        <section className="mt-16 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {DEMO_CARDS.map((c, i) => (
            <TemplateTile key={c.slug} index={i} href={`/c/${c.slug}`} template={TEMPLATES[c.template]} />
          ))}
        </section>

        <footer className="mt-auto pt-16 text-center text-xs text-[#f3ecdd]/40">
          카드를 눌러 미리 열어볼 수 있어요 ·{" "}
          <a href={REPO_URL} className="underline underline-offset-4 hover:text-[#f3ecdd]/70" target="_blank" rel="noreferrer">
            GitHub
          </a>
        </footer>
      </main>
    </>
  );
}
