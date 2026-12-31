import type { Metadata } from "next";
import Link from "next/link";
import { Composer } from "@/components/compose/Composer";
import { Backdrop } from "@/components/effects/Backdrop";
import { isCreateEnabled } from "@/lib/cards/store";
import { TEMPLATES } from "@/lib/templates";

export const metadata: Metadata = {
  title: "카드 만들기",
  description: "디자인을 고르고 편지를 쓰면, 링크로 보낼 수 있는 연말 카드가 만들어져요.",
};

export default function NewCardPage() {
  if (isCreateEnabled()) return <Composer />;

  return (
    <>
      <Backdrop template={TEMPLATES["snowy-night"]} />
      <main className="relative flex min-h-dvh flex-col items-center justify-center px-6 text-center text-[#f3ecdd]">
        <h1 className="font-serif text-2xl font-bold">카드 만들기는 준비 중이에요</h1>
        <Link href="/" className="mt-10 rounded-full border border-[#f3ecdd]/30 px-6 py-3 text-sm hover:bg-white/10">
          처음으로
        </Link>
      </main>
    </>
  );
}
