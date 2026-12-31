# 한해온기

> 직접 건네지 못한 연말 카드를, 온라인으로나마.

실제로 카드를 주지 못하는 친구들에게 보내는 온라인 연말 카드 / 연하장.
**하루 만에 만들고, 실제로 운영하며 개선하는** 챌린지 프로젝트입니다.

- 데모: `/c/demo` · `/c/demo-xmas` · `/c/demo-newyear` · `/c/demo-letter`

## 기능

- 누구나 카드 만들기(`/new`): 디자인 선택 + 받는 사람 · 보내는 사람 · 제목(선택) · 편지 → 링크 발급. 가입 없음
- 봉투를 눌러 여는 카드 (실링 왁스 → 덮개 → 편지가 올라오는 연출)
- 템플릿 4종: 눈 내리는 밤 · 크리스마스 클래식 · 정미년 연하장 · 손편지
- 카드별 공유 썸네일 자동 생성 (카카오톡, X, 인스타 DM 미리보기)
- 공유: OS 공유 시트(카톡/인스타) · X · 링크 복사
- 추측 불가능한 카드 URL, 검색엔진 noindex

## 기술 스택

Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind CSS 4 · Framer Motion · zod · Postgres(Neon) · Vercel

## 설계 결정

방문자가 만든 카드는 **Postgres 테이블 하나**에 저장합니다. → [ADR 0004](docs/adr/0004-public-card-creation.md), 링크를 열쇠로 암호화합니다 → [ADR 0005](docs/adr/0005-encrypt-cards-with-link.md)

운영자의 카드는 v1 방식 그대로입니다. 카드 본문은 사적인 메시지라 공개 저장소에 둘 수 없어 **환경변수**에 저장합니다.
→ [ADR 0001](docs/adr/0001-store-cards-in-env.md), 입력 형식과 주소 생성은 [ADR 0003](docs/adr/0003-hand-written-cards-json.md)

```
카드 JSON (사람이 직접 작성) ─▶ Vercel env CARDS_DATA ─▶ 빌드 시 zod 검증 + 주소 생성(HMAC) + SSG
```

## 로컬 실행

```bash
pnpm install
pnpm dev   # 데이터가 없으면 data/cards.example.json 사용
```

카드 만들기까지 확인하려면 `.env.local` 에 Postgres 주소(`DATABASE_URL`)를 넣습니다. 테이블은 자동으로 만들어집니다.

## 운영

- [런북](docs/runbook.md): 카드 보내기, 배포 실패/롤백, 백업
- [장애 기록](docs/incidents/)
- [설계 결정 기록](docs/adr/): 데이터 저장 방식, 카드 접근 제어
