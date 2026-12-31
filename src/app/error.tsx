"use client";

/** 카드를 불러오지 못했을 때 (데이터베이스 장애 등) */
export default function ErrorPage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <h1 className="font-serif text-2xl font-bold">잠시 문제가 생겼어요</h1>
      <p className="mt-4 font-serif text-sm leading-relaxed opacity-60">카드는 사라지지 않았어요. 조금 뒤에 다시 열어 주세요.</p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="mt-10 cursor-pointer rounded-full border border-current/30 px-6 py-3 text-sm"
      >
        다시 열기
      </button>
    </main>
  );
}
