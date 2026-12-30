# 새 고객 설치 가이드

한 고객 = 코드 사본 1개 + Sanity 프로젝트 1개 + Vercel 프로젝트 1개. (배경: [판매 준비 설계서](SALES_READINESS_DESIGN.md) §0·§3)
이 문서를 처음부터 끝까지 따라 하면 고객 사이트와 `/manage`가 열려야 한다. 마지막에 [인계 체크리스트](HANDOVER_CHECKLIST.md)로 확인한다.

> **검증 상태:** 환경변수 생성·점검(`npm run provision`)은 실제로 실행해 확인했다. 그러나 **빈 Sanity 프로젝트에서 처음부터 끝까지 설치해 본 시연은 아직 하지 않았다.** 첫 설치 때 이 문서와 실제가 다른 곳이 나오면 이 문서를 고친다. (§9)

## 0. 준비물
- GitHub 계정(고객 저장소를 만들 곳), Sanity 계정, Vercel 계정. 고객이 직접 소유하는 계정을 쓰는 것을 권장한다(데이터 소유 = 고객).
- 이 컴퓨터에 Node.js 26(`.nvmrc` 참조)과 이 저장소. 프로젝트는 `engines.node: 26.x`로 개발·검사·배포 버전을 맞추며, Sanity 6의 최소 요구사항(22.12)과 구분한다.
- 고객에게 받을 것: 상호(한·영), 사이트 소개 한 줄, 전화·주소·지도 링크·SNS 링크, 로고와 사진, (있다면) 도메인.

## 1. 코드 사본 만들기
1. 이 저장소를 **템플릿 저장소**(GitHub → Settings → Template repository 체크)로 지정해 두면, 고객마다 "Use this template"로 새 저장소를 만들 수 있다.
2. 고객 저장소를 내려받아 `npm ci`.
3. 이후 고객별 수정은 §3의 파일과 콘텐츠에만 한다. (나중에 템플릿의 수정을 가져올 때 충돌이 적다.)

## 2. Sanity 프로젝트 만들기
1. sanity.io/manage → **Create project**. 데이터셋 이름은 `production`.
2. **데이터셋은 공개(public)로 둔다.** 홈페이지가 토큰 없이 콘텐츠를 읽는 구조라서다. 그래서 **비밀번호·개인정보 같은 것은 이 데이터셋에 절대 넣지 않는다.** (판매 준비 설계서 §2-2)
3. 프로젝트 → API → **CORS origins**에 사이트 주소(`https://고객도메인`, Vercel 기본 주소)와 `http://localhost:3000`을 추가. Studio(`/admin`) 로그인을 위해 *Allow credentials*를 켠다.
4. 프로젝트 → API → Tokens → **Add API token**: 권한 **Editor**. 값은 한 번만 보이므로 바로 복사해 둔다(§6에서 Vercel 서버 환경변수 `SANITY_API_WRITE_TOKEN`으로 설정한다).
5. 프로젝트 ID(8자 영문 소문자·숫자)를 기록한다.

## 3. 사이트 값 채우기
| 파일 | 무엇 |
|---|---|
| `src/config/site.ts` | 상호(한·영·두 줄 표기), 사이트 설명, 기본 사이트 주소, 기본 Sanity 프로젝트 ID(`DEFAULT_SANITY_PROJECT_ID`) |
| `src/config/default-content.ts` | 전화·주소·링크·홈페이지 소개 문구, 연습실·로비, 서비스·장비·멤버십·이용 안내, 네이버 지도 주소 |
| `public/images/` | 로고(`studio_logo.jpg`, 정사각형), **링크 공유 미리보기 이미지(`og_default.jpg`, 1200×630 가로형)**, 사진. 연습실 사진은 시드 스크립트가 여기서 Sanity로 올린다. 공유 이미지는 로고를 가운데 두고 좌우를 배경색으로 채워 만든다(자동 테스트가 실제 크기를 확인) |

- 문서가 정상적으로 조회돼도 값이 없거나 연락처의 특정 칸이 잘못되면 기본값이 보일 수 있다. 네트워크 오류 시에는 공개 페이지가 예전 요금을 기본값으로 저장하지 않고 오류를 알리거나 마지막 성공 화면을 유지한다.
- 소개 사진 기본 순서는 `lobby_2.jpg`, `room_a_3.jpg`, `room_c_3.jpg`, `room_d_1.jpg`, `room_b_3.jpg`다. 같은 이름으로 고객 사진을 준비한다. 교체는 관리 화면에서 해도 되지만 기본 사진으로 돌릴 때 이 파일들이 다시 보인다. 기본 수업 목록은 `src/lib/class-curriculum.ts`에서 확인한다.
- 고객이 **같은 업종(음악 스튜디오)이고 현재 페이지 구성 그대로**일 때만 이 방법으로 충분하다. 구성이 다르면 별도 작업(설계서 §3-3).
- 바꾼 뒤 `npm run lint && npm run typecheck && npm test`.

## 4. 환경변수 만들기
```bash
npm run provision -- init --project-id <§2의 프로젝트 ID> --site-url https://<고객 도메인 또는 Vercel 주소> --write
```
- 로그인 비밀번호(20자)와 세션 시크릿(64자)을 만들어 `.env.local`에 저장하고(권한 600), **Vercel에 입력할 값 목록**을 보여 준다. `--write`를 빼면 파일은 만들지 않고 내용만 보여 준다. 이미 `.env.local`이 있으면 덮어쓰지 않고 멈춘다.
- 비밀번호는 **이 화면과 `.env.local`에만** 있다. 고객 소유자에게 안전한 경로(비밀번호 관리 도구 등)로 전달하고 채팅·이메일 본문에는 적지 않는다.
- 점검: `npm run provision -- check --local` (로컬용), 운영용 값 파일이면 `npm run provision -- check --env-file <파일>`. 값은 출력하지 않고 문제만 알려 준다. **오류가 0이 될 때까지** 고친다. 점검 항목: 프로젝트 ID 형식·원래 고객 값 잔존, `https` 주소, 비밀번호·시크릿 강도, 쓰기 토큰.
- **로컬 `.env.local`에는 쓰기 토큰(`SANITY_API_WRITE_TOKEN`)을 넣지 않는다.** 넣으면 개발 서버의 저장이 실제 데이터셋에 써진다.

## 5. 초기 콘텐츠 시드
공간 목록이 비어 있으면 공간이 나오지 않는다. 공용 스크립트는 프로세스 환경변수를 우선하고, 없는 항목만 `.env.local`에서 읽는다. `SANITY_API_WRITE_TOKEN`이 있으면 우선 사용하므로 로컬 설치에서는 제거하고 `npx sanity login`으로 인증한다. 아래 순서로 미리보기마다 프로젝트와 자료를 확인한 뒤 해당 줄의 적용 여부를 결정한다. **홈 소개는 미리보기부터 siteSettings가 필요하다.**

```bash
npx tsx scripts/migrate-site-settings.ts
npx tsx scripts/migrate-site-settings.ts --apply
# 새 설정에는 소개 문구도 들어 있다. 기존 문서에 문구가 누락된 때만 다음 두 줄을 쓴다.
npx tsx scripts/migrate-home-intro.ts
npx tsx scripts/migrate-home-intro.ts --apply
npx tsx scripts/migrate-studio-info.ts
npx tsx scripts/migrate-studio-info.ts --apply
npx tsx scripts/migrate-studio-spaces.ts
npx tsx scripts/migrate-studio-spaces.ts --apply
```
- 설정 문서가 이미 있으면 생성 스크립트가 건너뛴다. 소개 사진과 커리큘럼은 별도 시드 없이 기본값으로 시작한다. 배포 뒤 `/manage/contact`와 `/manage/instructors/curriculum`에서 연락처·사진·수업 내용을 확인한다.
- 스크립트는 `NEXT_PUBLIC_SANITY_PROJECT_ID`와 `NEXT_PUBLIC_SANITY_DATASET`(생략 시 production)을 대상으로 하고, 시작할 때 `대상: <프로젝트> / <데이터셋>`을 출력한다. **그 줄이 고객의 프로젝트가 맞는지 확인한 뒤** `--apply` 한다.
- 이미 있는 문서는 건드리지 않아서(`createIfNotExists`/`setIfMissing`) 다시 실행해도 안전하다.
- 강사·Crew·Works는 시드가 없다. 고객이 `/manage`에서 직접 만들거나 설치자가 대신 입력한다.

## 6. Vercel 배포
1. Vercel → Add New → Project → 고객 저장소 import (Framework: Next.js). `package.json`의 `engines.node: 26.x`가 Node 선택 기준이며, 빌드 로그에서 Node 26을 쓰는지 확인한다.
2. Settings → Environment Variables에서 §4의 운영용 값을 **Production**에 입력한다. `SANITY_API_WRITE_TOKEN`은 §2-4의 Editor 토큰이다. Preview에서 저장을 시험해야 한다면 별도 시험 프로젝트와 토큰을 쓴다.
   - `/manage`의 서버 쓰기 클라이언트는 CLI 인증으로 대체하지 않는다. 토큰이 없으면 저장할 수 없다. 운영 쓰기 토큰을 다른 환경에 공유하지 않는다.
3. Deploy. 빌드가 끝나면 Vercel 기본 주소(`*.vercel.app`)가 생긴다.
4. 도메인을 연결했다면 `NEXT_PUBLIC_SITE_URL`을 그 도메인으로 바꾸고 **다시 배포**(값은 빌드 시점에 들어간다). 사이트맵·canonical·공유 미리보기가 새 주소로 나오는지 확인.
5. §2-3의 CORS에 최종 도메인도 추가.

### 6-1. 오류 감시 (Sentry, 선택이지만 고객 사이트에는 권장)
1. sentry.io에서 고객용 프로젝트를 만든다(플랫폼: Next.js). 프로젝트 설정의 **DSN**(`https://<키>@<호스트>/<번호>`)을 복사한다.
2. Vercel 환경변수에 `SENTRY_DSN`으로 입력하고 재배포한다. **DSN이 없으면 꺼져 있다**(아무것도 불러오지 않는다).
3. Node.js 서버에서만 Sentry를 초기화한다. 서버 요청 오류와 `reportError`로 보고한 예외를 전송한다. `reportError`는 콘솔에도 기록하며 409 충돌과 상태 코드 없는 한글 안내 오류는 Sentry로 보내지 않는다. 브라우저 오류와 성능 추적은 수집하지 않는다. 요청 쿠키·헤더·본문·쿼리·사용자 정보의 자동 수집을 끄고, 전송 직전에 쿠키·본문·쿼리와 민감한 헤더 등을 다시 제거한다. 오류 메시지 자체에 비밀값을 넣지 않는다.
4. 고객 프로젝트에서 알림을 설정하고 격리된 시험 환경에서 민감한 내용이 없는 서버 오류로 이벤트 수신과 요청 정보 삭제를 확인한다. 코드 점검만으로 실제 운영 환경의 수신 여부는 알 수 없다.

## 7. 인수 검사
```bash
npm run smoke https://<고객 사이트 주소>   # 공개 페이지·관리 화면 보호·noindex·보안 헤더
```
통과하면 [인계 체크리스트](HANDOVER_CHECKLIST.md)의 수동 점검(약 5분: 저장·미리보기·복원)을 한다.

## 8. 문제 해결
| 증상 | 확인 |
|---|---|
| `/manage`에 로그인이 안 된다 | Vercel에 `MANAGE_PASSWORD`·`MANAGE_SECRET`이 모두 있는지, 값을 바꾼 뒤 **재배포**했는지 |
| 저장 버튼을 누르면 "쓰기 불가" 안내 | `SANITY_API_WRITE_TOKEN`이 Vercel에 있는지, Editor 권한인지 |
| 홈페이지에 옛 고객 정보가 나온다 | Sanity 문서가 비어 있어 기본값(§3)이 나가는 중 → §5 시드, §3 값 확인 |
| 홈페이지가 빈 내용·오류 | `NEXT_PUBLIC_SANITY_PROJECT_ID`가 고객 프로젝트인지, 데이터셋이 **공개**인지 |
| `/admin` 로그인이 안 된다 | Sanity CORS에 현재 주소와 *Allow credentials* |
| 저장했는데 홈페이지가 안 바뀐다 | 저장은 즉시 갱신(태그 재검증)한다. 안 되면 Vercel 로그의 서버 액션 오류 확인 |
| 도메인 변경 후 공유 미리보기가 옛 주소 | `NEXT_PUBLIC_SITE_URL` 변경 후 재배포 |

## 9. 알려진 한계·다음 확인
- 빈 프로젝트 전체 시연 미실시(위 상단 참고). 첫 설치 때 소요 시간과 막힌 곳을 이 문서에 기록한다.
- `/manage`의 저장은 한 쓰기 토큰·공유 비밀번호로 이뤄진다(계정·권한은 설계서 S4·S5).
- `.github/workflows/backup.yml`의 자동 백업은 **비공개 저장소용**이다. 비공개 저장소에서만 `SANITY_AUTH_TOKEN`을 설정하고 수동 실행으로 파일 생성까지 확인한다. 공개 저장소라면 백업은 따로 비공개 보관한다([설정](BACKUP_RESTORE.md)). 서버 오류 감시는 선택 사항이며 설정과 수신 확인 절차는 §6-1을 따른다.
- 홈페이지와 로그인한 관리자의 `/manage/preview`는 읽기 토큰 없이 공개 데이터셋의 발행 문서를 읽는다. 관리자는 홈페이지에서 숨긴 항목까지 확인할 수 있고 초안은 읽지 않는다. Studio(`/admin`)의 Presentation 진입점 `/api/draft`는 403을 반환한다. `SANITY_API_READ_TOKEN`은 현재 사용하지 않으며 값을 넣어도 이 경로가 열리지 않는다.
