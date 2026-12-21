/**
 * 카드 데이터 관리 CLI (Node 22+ 의 TypeScript 직접 실행 사용) — 선택 사항
 * 카드는 Vercel 환경변수 CARDS_DATA 에 JSON 을 직접 붙여넣어도 된다 (docs/runbook.md).
 *
 *   pnpm cards:new --to 엄마 [--template classic-xmas]   # 로컬 파일에 카드 틀 추가
 *   pnpm cards:check            # 로컬 데이터 검증 + 보낼 링크 목록 + 용량 점검
 *   pnpm cards:push             # Vercel production 환경변수 갱신 + 재배포
 *
 * 원본 데이터: data/cards.local.json (gitignore — 절대 커밋하지 않음)
 * 링크 계산에 쓰는 CARD_SLUG_SECRET / CARDS_FROM 은 .env.local 에서 읽는다 (Vercel 과 같은 값).
 */
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import { CardsError, normalizeCards, parseCardsText } from "../src/lib/cards/normalize.ts";
import { TEMPLATE_IDS, type Card, type TemplateId } from "../src/lib/cards/schema.ts";

const ROOT = path.resolve(import.meta.dirname, "..");
const LOCAL = path.join(ROOT, "data", "cards.local.json");
const ENV_NAME = "CARDS_DATA";
// Vercel 환경변수 총 용량 제한(64KB)에 대한 경고/차단 기준 — docs/adr/0001 참고
const WARN_BYTES = 32 * 1024;
const MAX_BYTES = 60 * 1024;

if (existsSync(path.join(ROOT, ".env.local"))) process.loadEnvFile(path.join(ROOT, ".env.local"));

function fail(msg: string): never {
  console.error(`\n✖ ${msg}\n`);
  process.exit(1);
}

function readRawLocal(): unknown[] {
  if (!existsSync(LOCAL)) return [];
  try {
    const data = parseCardsText(readFileSync(LOCAL, "utf8"));
    if (!Array.isArray(data)) fail(`${LOCAL} 는 [ ... ] 배열이어야 합니다`);
    return data;
  } catch (e) {
    fail(`${LOCAL} JSON 파싱 실패: ${(e as Error).message}`);
  }
}

function normalize(data: unknown[]): Card[] {
  try {
    return normalizeCards(data, { secret: process.env.CARD_SLUG_SECRET, defaultFrom: process.env.CARDS_FROM });
  } catch (e) {
    if (e instanceof CardsError) fail(e.message);
    throw e;
  }
}

function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
}

/** 환경변수에 넣을 값 = 한 줄짜리 JSON 원문 (사람이 붙여넣는 것과 같은 형식) */
function envValue(data: unknown[]) {
  const value = JSON.stringify(data);
  const bytes = Buffer.byteLength(value);
  const pct = ((bytes / (64 * 1024)) * 100).toFixed(1);
  console.log(`카드 ${data.length}장 · ${ENV_NAME} 크기 ${(bytes / 1024).toFixed(1)}KB (제한 대비 ${pct}%)`);
  if (bytes > MAX_BYTES) fail(`환경변수 용량 한계에 근접했습니다. DB 로 옮길 시점입니다 (ADR 0001 참고).`);
  if (bytes > WARN_BYTES) console.warn("⚠ 용량 절반을 넘었습니다. DB 전환을 검토하세요 (ADR 0001).");
  return value;
}

function printLinks(cards: Card[]) {
  console.log("보낼 링크");
  for (const c of cards) console.log(`  ${c.to} → ${siteUrl()}/c/${c.slug}`);
}

const [command, ...rest] = process.argv.slice(2);

switch (command) {
  case "new": {
    const { values } = parseArgs({
      args: rest,
      options: {
        to: { type: "string" },
        template: { type: "string", default: "snowy-night" },
      },
    });
    if (!values.to) fail("--to 받는 사람을 입력하세요");
    const template = values.template as TemplateId;
    if (!TEMPLATE_IDS.includes(template)) fail(`--template 은 ${TEMPLATE_IDS.join(", ")} 중 하나`);

    const data = readRawLocal();
    data.push({
      to: values.to,
      template,
      message: ["여기에 하고 싶은 말을 적어 주세요.", "", "빈 줄(\"\")로 문단을 나눌 수 있어요."],
    });
    const cards = normalize(data);
    writeFileSync(LOCAL, JSON.stringify(data, null, 2) + "\n");
    console.log(`✔ ${values.to} 카드 추가 → data/cards.local.json 에서 message 를 채워 주세요`);
    console.log(`  ${siteUrl()}/c/${cards.at(-1)!.slug}`);
    break;
  }

  case "check": {
    const data = readRawLocal();
    const cards = normalize(data);
    envValue(data);
    printLinks(cards);
    console.log("✔ 검증 통과");
    break;
  }

  case "push": {
    const data = readRawLocal();
    if (data.length === 0) fail("data/cards.local.json 에 카드가 없습니다");
    normalize(data); // 올리기 전에 검증 (실패하면 여기서 중단)
    const value = envValue(data);

    const vercel = (args: string[], input?: string) =>
      spawnSync("vercel", args, { cwd: ROOT, input, stdio: [input ? "pipe" : "inherit", "inherit", "inherit"] });

    // 기존 값 삭제 (없으면 실패해도 무시) → 새 값 등록
    vercel(["env", "rm", ENV_NAME, "production", "-y"]);
    const add = vercel(["env", "add", ENV_NAME, "production"], value);
    if (add.error) fail("Vercel CLI 가 없습니다: pnpm add -g vercel && vercel link");
    if (add.status !== 0) fail("환경변수 등록 실패");
    console.log(`✔ ${ENV_NAME} 갱신`);

    // 환경변수는 다음 빌드부터 반영되므로 재배포를 트리거한다
    const hook = process.env.VERCEL_DEPLOY_HOOK_URL;
    if (hook) {
      const res = await fetch(hook, { method: "POST" });
      if (!res.ok) fail(`Deploy Hook 호출 실패: ${res.status}`);
      console.log("✔ 재배포 시작 — Vercel 대시보드에서 빌드 상태를 확인하세요");
    } else {
      console.log("ℹ VERCEL_DEPLOY_HOOK_URL 이 없어 재배포는 수동으로: Vercel 대시보드 → Redeploy");
    }
    break;
  }

  default:
    console.log("사용법: pnpm cards:<new|check|push>  (scripts/cards.mts 상단 주석 참고)");
}
