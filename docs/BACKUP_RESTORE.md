# 백업과 복구

## 1. 자동 백업 (비공개 저장소에서만)

> 화이트라이트의 소스 저장소는 공개이고, 기존 GitHub 자동 백업은 수동으로 비활성화돼 있다. 이 저장소에서는 백업을 다시 켜거나 백업용 토큰을 등록하지 않는다. 이 상태는 홈페이지 운영에 영향을 주지 않지만 새로운 GitHub 백업은 만들어지지 않는다.

- 전체 내보내기에는 초안과 원본 파일이 들어갈 수 있다. 공개 GitHub 저장소의 작업 보관함은 비공개 백업 보관 장소가 아니다. [Sanity 내보내기 안내](https://www.sanity.io/docs/content-lake/exporting-data) · [GitHub 보관함 접근 안내](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/download-workflow-artifacts)
- `.github/workflows/backup.yml`이 **매주 월요일 03:00(한국 시간)** 에 Sanity 데이터셋을 사진·파일까지 내보내고, 점검한 뒤 GitHub Actions 보관함(artifact `sanity-backup`)에 **35일간** 올린다. 수동 실행: GitHub → Actions → **Backup** → Run workflow.
- 작업은 공개 범위를 먼저 확인하며, 비공개 저장소가 아니거나 확인에 실패하면 내보내기 전에 중단한다. 자동화가 필요하면 전용 비공개 보관 장소를 정하고 나서 구성한다. 백업이 남아 있는 동안 저장소를 공개로 전환하지 않는다.
- 점검(`scripts/verify-backup.ts`)이 실패하면 업로드하지 않고 워크플로가 실패한다(저장소 소유자에게 GitHub 알림 메일이 간다): 문서가 없는 빈 백업, 깨진 줄, `siteSettings` 문서 없음.
- 내려받기: Actions → 실행 선택 → 맨 아래 Artifacts → `sanity-backup`.

### 설정 (비공개 저장소를 사용하는 경우만)
1. Sanity: sanity.io/manage → 프로젝트 → API → Tokens → **Add API token**, 이름 `github-backup`, 권한은 **Viewer(읽기)**. 값을 복사한다. 읽기 전용이어도 일반 방문자에게 보이지 않는 데이터에 접근할 수 있으므로 비밀로 둔다.
2. GitHub 저장소 → Settings → Secrets and variables → Actions → **New repository secret**: 이름 `SANITY_AUTH_TOKEN`, 값은 위 토큰.
3. (이 저장소의 기본 프로젝트가 아닌 고객이면) 같은 화면의 **Variables**에 `SANITY_PROJECT_ID`(프로젝트 ID), 필요하면 `SANITY_DATASET`을 추가.
4. **Run workflow로 한 번 수동 실행**해서 초록색인지 확인한다. 이 첫 실행이 통과해야 설정이 끝난 것이다. (토큰이 없으면 "SANITY_AUTH_TOKEN 시크릿이 없어요"로 즉시 실패한다.)

### 용량
사진을 포함한 백업 1개가 이 사이트 기준 약 48MB다. GitHub 무료 보관함은 500MB라 35일 보관(약 5개)이 한계에 가깝다. 사진이 많은 고객은 보관일을 줄이거나(`retention-days`), 사진 제외(`--no-assets`) + 별도 사진 백업, 또는 외부 저장소(S3 등)로 올리는 방식으로 바꾼다.

## 2. 손으로 백업·점검

공개 소스 저장소를 유지한다면 이 방법으로 최신 사본을 만들어 접근이 제한된 폴더·보관함에 저장한다. 백업 파일은 Git에 추가하지 않는다. 스키마나 데이터 구조를 크게 바꾸기 전에는 새 사본을 만든다.

```bash
npx sanity dataset export production backups/backup-$(date +%Y%m%d).tar.gz   # sanity login 필요. backups/는 git 제외
npx tsx scripts/verify-backup.ts backups/backup-YYYYMMDD.tar.gz --require siteSettings,studioInfo
```
점검 결과 예: `문서 25개 (work 8, instructor 7, studioSpace 5, crew 3, siteSettings 1, studioInfo 1)` / `✓ 백업 점검 통과`.
큰 변경(스키마·데이터 이전) 전에는 반드시 먼저 한다.

## 3. 복구
**실제 데이터셋을 덮어쓰기 전에 반드시 리허설부터 한다.**

### 3-1. 복구 리허설 (새 시험용 데이터셋에)
```bash
npx sanity dataset create restore-test --visibility private
npx sanity dataset import backups/backup-YYYYMMDD.tar.gz restore-test
# 확인: 문서 수가 백업 점검 결과와 같은지
npx sanity documents query 'count(*)' --dataset restore-test
npx sanity dataset delete restore-test     # 끝나면 삭제
```
### 3-2. 실제 복구
- **일부 문서만** 되돌릴 때: `/manage` 변경 이력(문서 단위 복원)이나 Studio(`/admin`)의 문서 이력이 가장 안전하다.
- **전체**를 되돌릴 때: `npx sanity dataset import <백업> production --replace` — 같은 `_id` 문서를 **덮어쓴다.** 백업 이후에 바뀐 내용은 사라지므로 먼저 현재 상태를 한 번 더 내보내 둔다.
- 복구 뒤 공개 사이트는 캐시 때문에 최대 1시간 이전 내용이 보일 수 있다. `/manage`에서 아무 항목이나 저장하면 해당 영역이 즉시 갱신된다.

## 4. 검증 상태
- 점검 스크립트: 실제 운영 내보내기 파일(25문서, 47.7MB)로 통과·실패·없는 파일 경로를 모두 확인했다. 순수 로직은 자동 테스트(10개)가 있다.
- 토큰 환경변수(`SANITY_AUTH_TOKEN`)로 로그인 없이 내보내기가 되는 것을 확인했다(토큰이 없으면 파일이 만들어지지 않음).
- **원격 확인(2026-11-18):** 기존 작업은 수동 비활성화 상태다. [최근 예약 실행](https://github.com/thewlstudio/thewlstudio/actions/runs/43769662440)은 토큰 확인 단계에서 종료됐고, GitHub에 남아 있는 `sanity-backup` 보관함은 확인되지 않았다. 다른 장소에 있는 백업의 최신 여부는 이 확인의 범위에 포함되지 않는다.
- **미확인:** 비공개 저장소에서의 자동 백업 성공, Viewer 토큰으로 내보내기(확인한 것은 개인 CLI 토큰), **복구 리허설 전체**. 자동화를 새로 구성할 때는 실제 보관과 시험용 복구까지 확인한다.
