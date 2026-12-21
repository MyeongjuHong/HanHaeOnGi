import Link from "next/link";
import { Backdrop } from "@/components/effects/Backdrop";
import { TEMPLATES } from "@/lib/templates";

export default function NotFound() {
  return (
    <>
      <Backdrop template={TEMPLATES["snowy-night"]} />
      <main className="relative flex min-h-dvh flex-col items-center justify-center px-6 text-center">
        <p className="font-hand text-4xl text-[#d6ad62]">앗,</p>
        <h1 className="mt-3 font-serif text-2xl font-bold text-[#f3ecdd]">카드를 찾을 수 없어요</h1>
        <p className="mt-4 max-w-xs font-serif text-sm leading-relaxed text-[#f3ecdd]/60">
          링크가 정확한지 확인해 주세요.
          <br />
          보낸 사람에게 다시 물어봐도 좋아요.
        </p>
        <Link
          href="/"
          className="mt-10 rounded-full border border-[#f3ecdd]/30 px-6 py-3 text-sm text-[#f3ecdd] transition-colors hover:bg-white/10"
        >
          처음으로
        </Link>
      </main>
    </>
  );
}
