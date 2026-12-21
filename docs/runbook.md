# 운영 런북

## 카드 보내기

```bash
pnpm cards:new --to 지민 --from 민준 --template snowy-night
# data/cards.local.json 에서 message 작성 (빈 줄 = 문단)
pnpm dev                 # http://localhost:3000/c/<slug> 에서 확인
pnpm cards:push          # 운영 반영 (환경변수 갱신 + 재배포)
```

템플릿: `snowy-night` 눈 내리는 밤 · `classic-xmas` 크리스마스 · `new-year` 정미년 연하장 · `letter` 손편지

## 링크 미리보기(썸네일)가 안 뜰 때

카카오톡·인스타 DM·X 는 링크의 HTML 에서 `og:image` 를 읽어 미리보기를 만든다. 순서대로 확인:

1. **배포된 production 주소인가?**
   로컬(`localhost`), 미리보기 배포 주소(`*-git-*.vercel.app` 등)는 안 된다.
   Vercel 은 미리보기 배포에 기본으로 **Deployment Protection(로그인 요구)** 을 걸어서 크롤러가 401 을 받는다.
2. **`og:image` 가 production 절대 주소인가?**
   `curl -s <카드 URL> | grep og:image` → `https://<production 도메인>/c/.../opengraph-image` 여야 한다.
   커스텀 도메인을 연결했다면 `NEXT_PUBLIC_SITE_URL` 을 그 도메인으로 설정하고 재배포.
3. **이미지가 실제로 열리는가?** `og:image` 주소를 브라우저에서 직접 열어 본다.
4. **캐시.** 카카오는 미리보기를 캐시한다 → 카카오 개발자 사이트의 **공유 디버거**에서 URL 캐시 초기화.
   X 는 일정 시간 뒤 자동 갱신.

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
