# 운영 런북

## 카드 보내기

```bash
pnpm cards:new --to 지민 --from 민준 --template snowy-night
# data/cards.local.json 에서 message 작성 (빈 줄 = 문단)
pnpm dev                 # http://localhost:3000/c/<slug> 에서 확인
pnpm cards:push          # 운영 반영 (환경변수 갱신 + 재배포)
```

템플릿: `snowy-night` 눈 내리는 밤 · `classic-xmas` 크리스마스 · `new-year` 정미년 연하장 · `letter` 손편지

## 링크 미리보기가 안 바뀔 때 (카카오톡)

카카오는 OG 정보를 캐시한다. 카카오 개발자 사이트의 **공유 디버거**에서 URL 캐시를 초기화한다.
X 는 일정 시간 후 자동 갱신된다.

## 배포가 실패했을 때

1. Vercel 대시보드 → Deployments → 실패한 빌드 로그 확인
2. `[cards]` 로 시작하는 에러 = 데이터 문제 → 로컬에서 `pnpm cards:check`
3. 실패한 배포는 서비스되지 않는다. 기존 배포가 계속 나가고 있는지 확인

## 배포 후 문제가 생겼을 때 (롤백)

Vercel 대시보드 → Deployments → 정상이던 배포 → **Instant Rollback**.
이후 원인을 고치고 `docs/incidents/` 에 기록한다.

## 백업

`data/cards.local.json` 이 유일한 원본이다. 수정할 때마다 개인 클라우드/비밀번호 관리자 등에 백업한다.
(환경변수 값은 `vercel env pull` 로 받아 `base64 -d | gunzip` 으로 복원 가능)

## 로그

구조화 로그(JSON)를 남긴다. Vercel → Logs 에서 `event` 로 검색.

| event | 의미 |
|---|---|
| `cards.loaded` | 카드 데이터 로드 (source, count) |
| `og.font_load_failed` | 썸네일 폰트 다운로드 실패 → 영문 대체 썸네일 사용 |

## 카드 링크가 유출됐을 때

1. `data/cards.local.json` 에서 해당 카드의 `slug` 를 새 무작위 값으로 교체
   (`pnpm cards:new` 로 하나 만들어 slug 만 가져오면 편함)
2. `pnpm cards:push` → 재배포되면 옛 링크는 "카드를 찾을 수 없어요"
3. 받는 사람에게 새 링크 전달, `docs/incidents/` 에 기록
