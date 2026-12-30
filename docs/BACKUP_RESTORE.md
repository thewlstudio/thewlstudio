# 백업과 복구

## 1. 자동 백업 (비공개 저장소에서만)

> 화이트라이트의 소스 저장소는 공개이고, 기존 GitHub 자동 백업은 수동으로 비활성화돼 있다. 이 저장소에서는 백업을 다시 켜거나 백업용 토큰을 등록하지 않는다. 이 상태는 홈페이지 운영에 영향을 주지 않지만 새로운 GitHub 백업은 만들어지지 않는다.

- 전체 내보내기에는 초안과 원본 파일이 들어갈 수 있다. 공개 GitHub 저장소의 작업 보관함은 비공개 백업 보관 장소가 아니다. [Sanity 내보내기 안내](https://www.sanity.io/docs/content-lake/exporting-data) · [GitHub 보관함 접근 안내](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/download-workflow-artifacts)
- `.github/workflows/backup.yml`이 **매주 월요일 03:00(한국 시간)** 에 Sanity 데이터셋을 사진·파일까지 내보내고, 점검한 뒤 GitHub Actions 보관함(artifact `sanity-backup`)에 **35일간** 올린다. 수동 실행: GitHub → Actions → **Backup** → Run workflow.
- 작업은 공개 범위를 먼저 확인하며, 비공개 저장소가 아니거나 확인에 실패하면 내보내기 전에 중단한다. 자동화가 필요하면 전용 비공개 보관 장소를 정하고 나서 구성한다. 백업이 남아 있는 동안 저장소를 공개로 전환하지 않는다.
- 점검(`scripts/verify-backup.ts`)은 빈 백업, 깨진 문서, 필수 문서 누락, 자산 참조 누락을 발견하면 실패하고 업로드를 막는다. 현재 워크플로의 필수 종류는 `siteSettings` 하나다. 담당자가 GitHub Actions 알림을 설정하고 매주 실행 여부와 최종 성공 시각을 직접 확인한다. 예약이 꺼진 경우 실패 메일도 오지 않는다.
- 내려받기: Actions → 실행 선택 → 맨 아래 Artifacts → `sanity-backup`.

### 설정 (비공개 저장소를 사용하는 경우만)
1. Sanity: sanity.io/manage → 프로젝트 → API → Tokens → **Add API token**, 이름 `github-backup`, 권한은 **Viewer(읽기)**. 값을 복사한다. 읽기 전용이어도 일반 방문자에게 보이지 않는 데이터에 접근할 수 있으므로 비밀로 둔다.
2. GitHub 저장소 → Settings → Secrets and variables → Actions → **New repository secret**: 이름 `SANITY_AUTH_TOKEN`, 값은 위 토큰.
3. (이 저장소의 기본 프로젝트가 아닌 고객이면) 같은 화면의 **Variables**에 `SANITY_PROJECT_ID`(프로젝트 ID), 필요하면 `SANITY_DATASET`을 추가.
4. **Run workflow로 한 번 수동 실행**해서 초록색인지 확인한다. 이 첫 실행이 통과해야 설정이 끝난 것이다. (토큰이 없으면 "SANITY_AUTH_TOKEN 시크릿이 없어요"로 즉시 실패한다.)

### 용량
사진을 포함한 백업 한 개가 이 사이트 기준 약 48MB다. 사진·오디오가 늘어나면 저장 공간과 보관 기간을 다시 계산한다. 자산을 빼고 내보내면 파일 참조 검사를 통과할 수 없으므로 원본 파일을 포함한다.

## 2. 손으로 백업·점검

공개 소스 저장소를 유지한다면 이 방법으로 최신 사본을 만들어 접근이 제한된 폴더·보관함에 저장한다. 백업 파일은 Git에 추가하지 않는다. 스키마나 데이터 구조를 크게 바꾸기 전에는 새 사본을 만든다.

```bash
npx sanity dataset export production backups/backup-$(date +%Y%m%d).tar.gz   # sanity login 필요. backups/는 git 제외
npx tsx scripts/verify-backup.ts backups/backup-YYYYMMDD.tar.gz --require siteSettings,studioInfo
```
점검 결과 예: `문서 25개 (work 8, instructor 7, studioSpace 5, crew 3, siteSettings 1, studioInfo 1)` / `✓ 백업 점검 통과`.
자산 점검은 `data.ndjson` 안의 `_sanityAsset` 파일 경로와 `_ref` 형태의 이미지·파일 ID를 같은 압축 안의 `images/`·`files/` 목록에 대조한다. 한 파일을 여러 번 쓰므로 파일 수와 참조 수는 다를 수 있다. **확인하지 못한 참조 0건**을 확인한다. 누락되면 원본은 보존하고 해당 줄의 문서와 파일을 확인한 뒤 다시 내보낸다. 파일 내용의 손상, 외부 링크, 빠진 문서 전체, 이력·권한·토큰·CORS·환경변수·코드까지 검사하거나 복원해 주지는 않는다.

한 사람이 관리해도 주 1회와 큰 변경 전에 점검한 사본을 다른 기기나 고객의 비공개 보관함에도 두고 날짜·담당자를 적는다. 같은 날 여러 번 만들 때는 파일명에 시각을 붙여 이전 사본을 남긴다.

## 3. 복구
**실제 데이터셋을 덮어쓰기 전에 반드시 리허설부터 한다.**

### 3-1. 복구 연습

1. 설치 담당자가 고객 승인과 접근 권한을 확인한다. 현재 운영본을 별도 파일로 내보내 점검하고 복구 후보도 §2 명령으로 점검한다. 문서 종류별 수와 파일·참조 수를 적는다.
2. **운영과 분리된 빈 비공개 시험 데이터셋**을 쓴다. [Sanity 요금제](https://www.sanity.io/pricing)에서 Free는 공개 데이터셋만 제공한다. Free라면 실제 백업을 공개 시험 공간에 올리지 않는다. 비공개가 가능한 별도 환경을 마련하거나 공개 가능한 가상 자료로만 연습하고 실제 복구는 미검증으로 남긴다.
3. 아래 명령은 비공개 데이터셋 생성이 가능한 경우의 예다. 작업 폴더의 프로젝트 ID, CLI 로그인 계정, 새 이름을 확인하고 한 줄씩 실행한다. 이미 있는 이름이면 멈춘다. 시험 앱은 별도 배포에서 시험 데이터셋에 연결한다.

```bash
npx sanity dataset create restore-test --visibility private
npx sanity dataset import backups/backup-YYYYMMDD.tar.gz restore-test
npx sanity documents query 'count(*[_type in ["work","crew","instructor","studioSpace","siteSettings","studioInfo"]])' --dataset restore-test
npx sanity documents query 'count(*[_type == "work"])' --dataset restore-test
```

4. 단순 `count(*)`에는 이미지·파일 문서도 섞인다. 백업의 업무 문서 종류별로 마지막 명령의 종류를 바꿔 비교한다. 초안·릴리스가 있으면 조회 범위도 맞춘다. 차이가 나면 실제 복구를 중단한다.
5. 시험 화면에서 대표 사진·오디오 재생, 본문·참조, 숨김·휴지통, 연락처·커리큘럼, 가격을 원본과 대조한다. 실패 항목·소요 시간·확인자를 기록하고 고객 확인 뒤 시험 환경만 정리한다.

### 3-2. 실제 복구

- 한 문서라면 먼저 `/manage`의 **변경 이력 보기**에서 시점과 차이를 확인한다. [Sanity 이력 보관 기간](https://www.sanity.io/docs/user-guides/history-experience)은 Free 3일, Growth 90일이다. 연락처·홈 소개·커리큘럼은 한 문서로 함께 돌아간다.
- 여러 문서라면 운영자에게 편집 중지를 요청하고 직전 사본을 따로 보관한다. 연습과 대상 확인을 끝내고 고객이 덮어쓸 범위를 승인한 경우에만 기술 담당자가 `npx sanity dataset import <백업> production --replace`를 실행한다. [같은 `_id`의 나중 수정은 덮어쓰고](https://www.sanity.io/learn/course/handling-schema-changes-confidently/running-a-content-migration), **백업 이후 새로 생긴 항목은 지우지 않는다.** 특정 날짜와 완전히 같은 상태가 필요하면 새 빈 대상에 복구하고 따로 검증한 뒤 연결을 전환한다.
- 새 프로젝트로 바뀌면 CORS·권한·쓰기 토큰과 배포 환경의 프로젝트 ID·데이터셋을 다시 설정하고 재배포한다. [설치 가이드](INSTALL_GUIDE.md)를 따른다. 가져오기는 관리 화면의 캐시 갱신을 실행하지 않는다. 일반 방문 화면도 갱신된 뒤 대조하고 편집을 재개한다.

## 4. 검증 상태
- 2026-12-30 로컬 검증에서 47.7MB, 문서 25개, 자산 파일 46개, 참조 50건이 통과했다. 임시 사본에서 사진 한 장을 빼면 문서 13행의 참조 한 건이 실패했다. 가져오기는 실행하지 않았다.
- 토큰 환경변수(`SANITY_AUTH_TOKEN`)로 로그인 없이 내보내기가 되는 것을 확인했다(토큰이 없으면 파일이 만들어지지 않음).
- **원격 확인(2026-11-18):** 기존 작업은 수동 비활성화 상태다. [최근 예약 실행](https://github.com/thewlstudio/thewlstudio/actions/runs/43769662440)은 토큰 확인 단계에서 종료됐고, GitHub에 남아 있는 `sanity-backup` 보관함은 확인되지 않았다. 다른 장소에 있는 백업의 최신 여부는 이 확인의 범위에 포함되지 않는다.
- **미확인:** 비공개 저장소에서의 자동 백업 성공, Viewer 토큰으로 내보내기(확인한 것은 개인 CLI 토큰), **복구 리허설 전체**. 자동화를 새로 구성할 때는 실제 보관과 시험용 복구까지 확인한다.
