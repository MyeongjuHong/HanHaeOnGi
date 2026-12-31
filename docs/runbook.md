# 운영 런북

## 처음 한 번: 환경변수 3개

Vercel → Settings → Environment Variables (Production)

| Key | 값 | 비고 |
|---|---|---|
| `CARD_SLUG_SECRET` | 무작위 32자 (`openssl rand -base64 24`) | **한 번 정하면 바꾸지 않는다.** 바꾸면 모든 카드 주소가 바뀐다 |
| `CARDS_FROM` | `명주` | 카드에 `from` 이 없을 때 쓰는 보내는 사람 |
| `CARDS_DATA` | 아래 JSON | 카드 목록 |

비밀 키는 비밀번호 관리자 등에 따로 보관한다 (잃어버리면 같은 주소를 다시 만들 수 없다).

## 카드 만들기(/new) 열기와 닫기

**열기**: Vercel → 프로젝트 → Storage → Create Database → **Neon** → 지역 **Singapore** → Free 플랜 → 이 프로젝트에 연결(Production).
`DATABASE_URL` 이 자동으로 등록된다. **Redeploy** 하면 랜딩에 "카드 만들기" 버튼이 나온다. 테이블은 첫 카드를 만들 때 생긴다.
지역은 만든 뒤에 바꿀 수 없다. 함수 지역(`vercel.json` 의 `sin1`)과 다르면 느려지므로 항상 같은 곳으로 맞춘다.

**닫기**: `DATABASE_URL` 을 지우고 Redeploy. 랜딩은 "준비 중"으로 돌아간다. **방문자가 만든 카드도 열리지 않게 되므로** 급할 때만 쓴다.

## 구글·네이버 검색에 등록하기 (처음 한 번)

검색에 나오는 페이지는 메인(`/`) 하나다. 카드 페이지(`/c/*`)는 noindex 로 막혀 있으니 제출하지 않는다.

1. 소유 확인 값을 받는다. 둘 다 **HTML 태그** 방식을 고르고, 태그의 `content="..."` 안쪽 값만 복사한다
   - [구글 서치 콘솔](https://search.google.com/search-console) → 속성 추가 → **URL 접두어** → 사이트 주소 → HTML 태그
   - [네이버 서치어드바이저](https://searchadvisor.naver.com/) → 웹마스터 도구 → 사이트 주소 추가 → HTML 태그
2. Vercel → Settings → Environment Variables (Production) 에 `GOOGLE_SITE_VERIFICATION`, `NAVER_SITE_VERIFICATION` 으로 등록 → **Redeploy**
3. 두 사이트로 돌아가 **확인**을 누른다
4. 두 사이트의 사이트맵 제출 메뉴에 `sitemap.xml` 을 제출하고, 구글은 URL 검사 → 색인 생성 요청, 네이버는 웹 페이지 수집에서 메인 주소를 요청한다

확인이 끝난 뒤에도 환경변수를 지우지 않는다. 태그가 사라지면 소유 확인이 풀릴 수 있다.

## 신고·문의 확인하고 카드 지우기

새 신고가 오면 디스코드로 알림이 온다. 알림에 적힌 명령을 Neon 콘솔 → SQL Editor 에 붙여넣어 확인하고 지운다.
카드 링크는 편지를 푸는 열쇠라 알림에 넣지 않는다.

**알림 켜기 (처음 한 번)**

1. 디스코드에서 나만 있는 서버를 만든다 → 채널 설정 → 연동 → 웹후크 → 새 웹후크 → **웹후크 URL 복사**
2. Vercel → Settings → Environment Variables → `REPORT_WEBHOOK_URL` 에 붙여넣기 (Production, Sensitive) → Redeploy
3. 예시 카드에서 "문의"를 하나 보내 알림이 오는지 확인한다

웹후크 URL 을 아는 사람은 누구나 그 채널에 글을 쓸 수 있다. 유출되면 디스코드에서 지우고 새로 만든다.
알림이 안 오면 Vercel 로그에서 `report.notify_failed` 를 찾는다. 알림이 실패해도 신고는 저장되어 있다.

전체 목록 보기:

```sql
SELECT id, created_at, kind, message, 'https://사이트-주소/c/' || slug AS link
FROM reports ORDER BY id DESC;
```

`link` 를 열어 확인하고, 지워야 하면 신고 번호로 지운다 (`3` 자리에 `id`):

```sql
DELETE FROM sealed_cards
WHERE id = (SELECT encode(sha256(convert_to(slug, 'UTF8')), 'hex') FROM reports WHERE id = 3);
```

캐시 때문에 최대 하루까지 보일 수 있다. 바로 없애야 하면 Redeploy 한다.

처리한 신고에는 카드 링크가 들어 있으니 지운다:

```sql
DELETE FROM reports WHERE id = 3;
```

신고 없이 링크만 알 때는 `WHERE id = encode(sha256(convert_to('여기에-slug', 'UTF8')), 'hex')`.

카드 내용은 암호화되어 있어 링크 없이는 찾거나 읽을 수 없다 ([ADR 0005](adr/0005-encrypt-cards-with-link.md)).
하루에 만들어진 카드 수:

```sql
SELECT created_at::date AS day, count(*) FROM sealed_cards GROUP BY 1 ORDER BY 1 DESC;
```

## 카드 보내기 (운영자, 환경변수 방식)

1. 편집기(VS Code 등)에서 카드 JSON 을 쓴다. 문법이 틀리면 편집기가 빨간 줄로 알려 준다.

   ```json
   [
     { "to": "엄마", "template": "classic-xmas",
       "message": ["올해도 고생 많았어요, 엄마.", "", "내년엔 같이 여행 가요!"] },
     { "to": "윤주", "template": "new-year", "title": "새해 복 많이 받아",
       "message": ["언니가 응원한다!"] }
   ]
   ```

   | 항목 | 필수 | 설명 |
   |---|---|---|
   | `to` | ✔ | 받는 사람. **주소가 이 이름으로 정해진다** — 보낸 뒤에는 고치지 않는다 |
   | `template` | ✔ | `snowy-night` 눈 내리는 밤 · `classic-xmas` 크리스마스 · `new-year` 정미년 연하장 · `letter` 손편지 |
   | `message` | ✔ | 문자열 또는 줄 배열. `""` 한 줄 = 문단 나눔 |
   | `title` | | 카드 제목. 없으면 템플릿 기본 문구 |
   | `from` | | 없으면 `CARDS_FROM` |
   | `date` | | `2026-12-24` 형식. 없으면 날짜를 표시하지 않음 |
   | `key` | | 받는 사람 이름이 겹칠 때 구분용 (`"지민-대학"`). 주소는 `key` 로 정해진다 |
   | `slug` | | 주소를 직접 지정 (이미 보낸 링크를 유지할 때만) |

2. 전체를 복사해 Vercel 의 `CARDS_DATA` 값에 붙여넣고 저장 → Deployments → **Redeploy**.
   (`CARDS_DATA` 는 Sensitive 를 끄면 나중에 대시보드에서 바로 고칠 수 있다)
3. 빌드 로그의 `[cards] 보낼 링크` 에서 `엄마 → https://.../c/...` 를 복사해 보낸다.

로컬에서 미리 확인하려면 `data/cards.local.json` 에 같은 JSON 을 두고 `.env.local` 에 같은 비밀 키를 넣은 뒤
`pnpm cards:check` (검증 + 링크 목록) / `pnpm dev`. `pnpm cards:push` 로 환경변수 갱신 + 재배포도 할 수 있다.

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
2. `[cards]` 로 시작하는 에러 = 데이터 문제. 메시지에 몇 번째 카드(받는 사람)의 어느 항목인지 나온다
   - `JSON 문법` → 따옴표/쉼표/괄호 (마지막 항목 뒤 쉼표가 흔한 원인)
   - `CARD_SLUG_SECRET 이 필요` → 처음 한 번 환경변수 설정 (위 표)
   - `중복된 slug` → 받는 사람 이름이 겹침 → `key` 로 구분
3. 실패한 배포는 서비스되지 않는다. 기존 배포가 계속 나가고 있는지 확인

## 배포 후 문제가 생겼을 때 (롤백)

Vercel 대시보드 → Deployments → 정상이던 배포 → **Instant Rollback**.
이후 원인을 고치고 `docs/incidents/` 에 기록한다.

## 백업

카드 JSON 과 `CARD_SLUG_SECRET` 을 함께 보관한다 (비밀번호 관리자 등). 둘이 있으면 같은 주소를 그대로 다시 만들 수 있다.
`CARDS_DATA` 를 Sensitive 로 저장하지 않았다면 Vercel 대시보드나 `vercel env pull` 로도 받을 수 있다.

## 로그

구조화 로그(JSON)를 남긴다. Vercel → Logs 에서 `event` 로 검색.

| event | 의미 |
|---|---|
| `cards.loaded` | 카드 데이터 로드 (source, count) |
| `card.created` | 방문자가 카드를 만듦 (디자인만 기록, 내용과 주소는 남기지 않음) |
| `card.rate_limited` | 생성 횟수 제한에 걸림. 갑자기 늘면 도배 의심 |
| `card.create_failed` | 저장 실패. 데이터베이스 상태(Neon 콘솔) 확인 |
| `report.created` | 신고·문의가 들어옴 → 위 방법으로 확인 |
| `report.failed` | 신고 저장 실패 |
| `report.notify_failed` | 디스코드 알림 실패 (신고는 저장됨) → 웹후크 URL 확인 |
| `db.cards_sealed` | 평문 카드를 암호화해 옮김 (v2.1 배포 후 한 번) |
| `db.idle_error` | 쉬던 연결이 끊김. 가끔 나오는 것은 정상 |
| `og.font_load_failed` | 썸네일 폰트 다운로드 실패 → 영문 대체 썸네일 사용 |

## 카드 링크가 유출됐을 때

1. 해당 카드에 `"key"` 를 새로 붙인다 (예: `"key": "지민-2"`) → 그 카드만 주소가 바뀐다
2. `CARDS_DATA` 저장 → Redeploy → 옛 링크는 "카드를 찾을 수 없어요"
3. 빌드 로그에서 새 링크를 받아 다시 보내고, `docs/incidents/` 에 기록

`CARD_SLUG_SECRET` 자체가 유출됐다면 이름만으로 모든 주소를 계산할 수 있다 → 비밀 키를 새로 바꾸고 재배포한 뒤 모든 카드 링크를 다시 보낸다.
