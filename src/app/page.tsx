import type { Metadata } from "next";
import Link from "next/link";
import { Backdrop } from "@/components/effects/Backdrop";
import { HeroEnvelope } from "@/components/landing/HeroEnvelope";
import { Reveal } from "@/components/landing/Reveal";
import { SiteLogo } from "@/components/SiteLogo";
import { TemplateTile } from "@/components/TemplateTile";
import { DEMO_CARDS } from "@/lib/cards/demo";
import { isDbEnabled } from "@/lib/db";
import { REPO_URL, SEARCH_DESCRIPTION, SITE_DESCRIPTION, SITE_NAME, getSiteUrl } from "@/lib/site";
import { TEMPLATES } from "@/lib/templates";

const TITLE = `${SITE_NAME} — 온라인 연말 카드·연하장 보내기`;

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: SEARCH_DESCRIPTION,
  keywords: ["연말 카드", "온라인 연하장", "크리스마스 카드", "새해 인사", "모바일 카드", "감사 카드", "카톡 카드"],
  alternates: { canonical: "/" },
  // 랜딩 페이지만 검색 노출을 허용한다 (카드 페이지는 noindex)
  robots: { index: true, follow: true },
  // 구글·네이버에 사이트 주인임을 확인시키는 태그. 값이 없으면 태그가 나오지 않는다 (docs/runbook.md)
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
    other: process.env.NAVER_SITE_VERIFICATION
      ? { "naver-site-verification": process.env.NAVER_SITE_VERIFICATION }
      : undefined,
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "ko_KR",
    title: TITLE,
    description: SITE_DESCRIPTION,
    url: "/",
  },
  twitter: { card: "summary_large_image", title: TITLE, description: SITE_DESCRIPTION },
};

// 데이터베이스가 연결된 배포에서만 카드 만들기를 연다
const CREATE_ENABLED = isDbEnabled();

const STEPS = [
  { title: "카드 고르기", body: "눈 내리는 밤, 크리스마스, 새해 연하장, 손편지. 분위기에 맞는 카드를 골라요." },
  { title: "마음 적기", body: "주고 싶은 사람에게 한 해 동안 고마웠던 순간을 적어요." },
  { title: "링크로 보내기", body: "카카오톡, 인스타그램 DM, 문자 어디로든. 받는 사람은 앱 설치도 가입도 필요 없어요." },
];

const FEATURES = [
  { title: "봉투를 여는 순간까지", body: "실링 왁스를 떼고 덮개를 열면 편지가 올라와요. 카드를 받는 기분을 화면 속에 담았어요." },
  { title: "미리보기부터 설레게", body: "링크를 보내면 채팅방 미리보기에 받는 사람의 이름이 적힌 봉투가 떠요." },
  { title: "링크를 아는 사람만", body: "카드마다 추측할 수 없는 주소가 만들어지고, 검색에 노출되지 않아요." },
  { title: "어떤 기기에서든", body: "휴대폰, 태블릿, PC 어디서나 같은 카드가 열려요. 움직임을 줄인 설정도 존중해요." },
];

const FAQ = [
  { q: "받는 사람도 가입해야 하나요?", a: "아니요. 링크만 누르면 바로 카드가 열려요." },
  { q: "카드 내용은 누가 볼 수 있나요?", a: "카드 링크를 가진 사람만 열 수 있고, 만든 카드의 이름과 편지는 암호화해서 저장해요. 신고나 문의가 들어온 카드는 운영자가 확인하려고 열어볼 수 있어요." },
  ...(CREATE_ENABLED
    ? [
        { q: "보낸 카드를 고치거나 지울 수 있나요?", a: "아직은 안 돼요. 보내기 전에 미리보기로 한 번 더 확인해 주세요. 카드는 1년 동안 열어볼 수 있어요." },
        { q: "비용이 드나요?", a: "아니요. 카드를 만들고 보내고 여는 것 모두 무료예요." },
      ]
    : [
        { q: "직접 카드를 만들 수 있나요?", a: "지금은 준비 중이에요. 그동안 예시 카드로 어떤 카드가 도착하는지 먼저 열어볼 수 있어요." },
        { q: "비용이 드나요?", a: "카드를 받고 여는 데에는 비용이 들지 않아요." },
      ]),
];

export default function Home() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: SITE_NAME,
    url: getSiteUrl().toString(),
    description: SITE_DESCRIPTION,
    applicationCategory: "LifestyleApplication",
    inLanguage: "ko-KR",
    operatingSystem: "Web",
  };

  return (
    <>
      <Backdrop template={TEMPLATES["snowy-night"]} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <div className="relative text-[#f3ecdd]">
        {/* 상단 바 */}
        <header className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
          <SiteLogo />
          <nav className="flex items-center gap-5 text-sm text-[#f3ecdd]/70">
            <a href="#templates" className="hover:text-[#f3ecdd]">템플릿</a>
            <a href="#faq" className="hover:text-[#f3ecdd]">자주 묻는 질문</a>
          </nav>
        </header>

        {/* 히어로 */}
        <section className="mx-auto grid max-w-5xl items-center gap-14 px-6 pb-24 pt-10 md:grid-cols-[1.1fr_1fr] md:pt-20">
          <Reveal>
            <p className="mb-5 text-sm text-[#d6ad62]">온라인 연말 카드 · 연하장</p>
            <h1 className="font-serif text-[1.95rem] font-bold leading-[1.25] tracking-tight sm:text-5xl">
              직접 건네지 못한 마음을,
              <br />
              봉투에 담아 보내요
            </h1>
            <p className="mt-6 max-w-md font-serif text-[16px] leading-relaxed text-[#f3ecdd]/72">
              멀리 있어서, 바빠서, 쑥스러워서 미처 전하지 못한 고마움.
              링크 하나로 열리는 연말 카드에 담아 보세요.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              {CREATE_ENABLED && (
                <Link
                  href="/new"
                  className="rounded-full bg-[#f3ecdd] px-7 py-3.5 text-[15px] text-[#141824] transition-transform active:scale-[0.98]"
                >
                  카드 만들기
                </Link>
              )}
              <a
                href="#templates"
                className={
                  CREATE_ENABLED
                    ? "rounded-full border border-[#f3ecdd]/30 px-7 py-3.5 text-[15px] text-[#f3ecdd] transition-colors hover:bg-white/10"
                    : "rounded-full bg-[#f3ecdd] px-7 py-3.5 text-[15px] text-[#141824] transition-transform active:scale-[0.98]"
                }
              >
                예시 카드 열어보기
              </a>
              {!CREATE_ENABLED && (
                <span className="rounded-full border border-[#f3ecdd]/25 px-5 py-3.5 text-[14px] text-[#f3ecdd]/60">
                  카드 만들기는 준비 중이에요
                </span>
              )}
            </div>
          </Reveal>
          <Reveal delay={0.15} className="flex justify-center">
            <HeroEnvelope />
          </Reveal>
        </section>

        {/* 이렇게 보내요 */}
        <section className="mx-auto max-w-5xl px-6 py-20">
          <Reveal>
            <h2 className="font-serif text-3xl font-bold">세 단계면 충분해요</h2>
          </Reveal>
          <ol className="mt-10 grid gap-4 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <Reveal key={s.title} delay={i * 0.08}>
                <li className="h-full rounded-2xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-sm">
                  <span className="font-hand text-3xl text-[#d6ad62]">{i + 1}</span>
                  <h3 className="mt-2 font-serif text-lg font-bold">{s.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-[#f3ecdd]/68">{s.body}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </section>

        {/* 템플릿 */}
        <section id="templates" className="mx-auto max-w-5xl scroll-mt-8 px-6 py-20">
          <Reveal>
            <h2 className="font-serif text-3xl font-bold">어떤 카드를 보낼까요</h2>
            <p className="mt-3 text-[15px] text-[#f3ecdd]/65">눌러서 실제로 도착하는 카드를 열어볼 수 있어요.</p>
          </Reveal>
          <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {DEMO_CARDS.map((c, i) => (
              <TemplateTile key={c.slug} index={i} href={`/c/${c.slug}`} template={TEMPLATES[c.template]} />
            ))}
          </div>
        </section>

        {/* 특징 */}
        <section className="mx-auto max-w-5xl px-6 py-20">
          <Reveal>
            <h2 className="font-serif text-3xl font-bold">받는 순간까지 신경 썼어요</h2>
          </Reveal>
          <div className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {FEATURES.map((f, i) => (
              <Reveal key={f.title} delay={(i % 2) * 0.08}>
                <h3 className="font-serif text-lg font-bold text-[#f3ecdd]">{f.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-[#f3ecdd]/68">{f.body}</p>
              </Reveal>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="mx-auto max-w-3xl scroll-mt-8 px-6 py-20">
          <Reveal>
            <h2 className="font-serif text-3xl font-bold">자주 묻는 질문</h2>
          </Reveal>
          <div className="mt-8 divide-y divide-white/10 border-y border-white/10">
            {FAQ.map((f) => (
              <details key={f.q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-serif text-[17px]">
                  {f.q}
                  <span aria-hidden className="text-[#d6ad62] transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-[15px] leading-relaxed text-[#f3ecdd]/68">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* 마무리 */}
        <section className="mx-auto max-w-5xl px-6 pb-24 pt-10 text-center">
          <Reveal>
            <p className="font-hand text-4xl text-[#d6ad62]">올해가 가기 전에,</p>
            <p className="mt-3 font-serif text-2xl font-bold">고마운 사람에게 카드 한 장</p>
            <Link
              href={CREATE_ENABLED ? "/new" : "/#templates"}
              className="mt-9 inline-block rounded-full bg-[#f3ecdd] px-7 py-3.5 text-[15px] text-[#141824]"
            >
              {CREATE_ENABLED ? "카드 만들기" : "예시 카드 열어보기"}
            </Link>
          </Reveal>
        </section>

        <footer className="border-t border-white/10">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-6 py-8 text-xs text-[#f3ecdd]/45">
            <span>© 2026 {SITE_NAME}</span>
            <a href={REPO_URL} target="_blank" rel="noreferrer" className="hover:text-[#f3ecdd]/75">
              GitHub
            </a>
          </div>
        </footer>
      </div>
    </>
  );
}
