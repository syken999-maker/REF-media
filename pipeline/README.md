# NEWX REF SITE — 인스타 정기 최신화 런북 (10일마다)

사이트: https://syken999-maker.github.io/REF/angle-gallery/ (repo `syken999-maker/REF`, 페이지 `angle-gallery/index.html`)
미디어: repo `syken999-maker/REF-media` 의 `m/` (Pages: https://syken999-maker.github.io/REF-media/m/)
이 폴더(`pipeline/`)가 빌드 원본이다. 작업 후 반드시 여기의 메타 파일도 갱신해서 push.

## 준비
1. `git clone --depth 1` 두 repo: REF → /home/claude/ref, REF-media → /home/claude/ref-media
   (push 는 `git -c push.negotiate=true push`; REF 는 다른 커밋이 섞이므로 push 전 `git pull --rebase`)
2. 빌드: `REPO` 경로는 build_nx.py 상단(/home/claude/ref/angle-gallery/), 미디어 목록은 /home/claude/ref-media/m/ 를 본다.

## 수집 (사용자 크롬, Claude in Chrome, instagram.com 로그인 계정 newxsunokay)
- 대상 계정: `targets.json` (84개) + 내 저장함.
- 각 계정 프로필을 열고 그리드에서 코드 수집(스크롤 4회, 36~72개). instagram.com 은 CSP 때문에 외부 fetch(github.io) 불가 → 
  "이미 있는지"는 코드 안의 생성시각으로 거른다: ms = (base64(code)>>23) + 1314220021721. 계정별 기준 시각(마지막 최신화 시각) 이후 것만 신규.
- 저장함: `fetch('/api/v1/feed/saved/posts/?max_id=..')` (x-ig-app-id 936619743392459 헤더) 로 최신부터 가져와 `ord/order.json` 첫 코드가 나올 때까지가 신규.
- 다운로드: `js/ig_update.js` 의 `one()` 로직 (게시물당 이미지 3장 500w↑, 영상 1개 ≤120s 320w, 20MB 단위 zip 을 Downloads 로) → `azd_uNNNN.zip`, 메타는 `exportMeta()` zip.
- 정보 API 가 HTML 을 돌려주면(소프트 차단) 20분 쉬었다 재개. CAPTCHA/로그인 화면이면 멈추고 사용자에게 알림.

## 옮기기·처리
- 데스크톱 앱 브리지(remote-devices): Downloads 의 `azd_*.zip`(숨김 `.Q6L2SF6YDW*` 은 zip magic 확인 후 rename) → device_stage_files(≤440MB/호출) → 스테이징한 것만 삭제.
- `proc4.py` (업로드된 zip 풀기 → 영상 360px/10초, 이미지 540w → ref-media/m, json 메타는 meta6_* 로 이동).
- 메타 병합: `ig/meta_new.json` 에 추가(`cl()`로 lone surrogate 제거). 새 계정 그룹: 대상 계정 소속 그룹 유지, 저장함에서 온 새 계정은 '내 저장함'.
  계정 게시물 중 구매/할인/가격/쿠폰 같은 제품 문구는 제외(저장함은 전부 포함).
- 저장함 순서: 신규 저장 코드를 `ord/order.json`의 `order` 앞에 붙인다.
- `python3 build_nx.py` → ref-media push(≤50MB 배치) → REF index.html push → gh run list 로 배포 확인 → 라이브 검증(새 파일 HEAD 200).
- 커밋 꼬리말: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`

## 기준 시각 기록
`last_run.json` 에 이번 실행 시각(unix)을 계정별로 저장해서 다음 실행의 기준으로 쓴다.
