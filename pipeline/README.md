> **항상 음소거**: 크롬에서 영상이 있는 페이지(인스타·유튜브·핀터레스트 등)를 열면 바로 페이지의 모든 video/audio 를 muted=true, volume=0 으로 만들고(50~200ms 간격으로 계속), 소리가 나는 상태로 재생하지 않는다. shots.js 는 이미 자동 음소거한다.

# NEWX REF SITE — 인스타 정기 최신화 런북 (3일마다)

사이트: https://syken999-maker.github.io/REF/angle-gallery/ (repo `syken999-maker/REF`, 페이지 `angle-gallery/index.html`)
미디어: repo `syken999-maker/REF-media` 의 `m/` (Pages: https://syken999-maker.github.io/REF-media/m/)
이 폴더(`pipeline/`)가 빌드 원본이다. 작업 후 반드시 여기의 메타 파일도 갱신해서 push.

## 준비
1. `git clone --depth 1` 두 repo: REF → /home/claude/ref, REF-media → /home/claude/ref-media
   (push 는 `git -c push.negotiate=true push`; REF 는 다른 커밋이 섞이므로 push 전 `git pull --rebase`)
2. 빌드: `REPO` 경로는 build_nx.py 상단(/home/claude/ref/angle-gallery/), 미디어 목록은 /home/claude/ref-media/m/ 를 본다.

## 음소거 (사용자 지시 2026-12-23, 매번 필수)
- 브라우저 작업은 **항상 음소거**. 인스타 탭에 주입하는 스크립트에 `HTMLMediaElement.prototype.play` 를 감싸 `muted=true; volume=0` 으로 만들고, MutationObserver 로 새 video/audio 도 계속 음소거한다. 페이지가 새로 로드되면 다시 주입.
- 크롬은 **아이맥 크롬 = list_connected_browsers 의 Browser 1 (2f483f3b-514d-4dce-9e93-43a2b6f43c5f)** 로 진행 (사용자 확인 2026-12-23). Browser 2 는 쓰지 않는다.

## 수집 (사용자 크롬, Claude in Chrome, instagram.com 로그인 계정 newxsunokay)
- 대상 계정: `targets.json` (1,518개 — 사이트에 있는 모든 인스타 계정) + 내 저장함. 한 번에 다 못 하면 `last_run.json` 기준 시각이 가장 오래된 계정부터 이어서 한다.
- 계정당 프로필 1회 열람(스크롤 1~2회면 충분: 3일치 신규만). browser_batch 로 7계정씩 navigate+js.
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

## 미디어 저장소 여러 개 (용량)
- GitHub Pages 사이트는 1개당 약 1GB 한도. `REF-media`(m/) 가 약 800MB 로 거의 찼으므로 **새 미디어는 `REF-media2`(m/) 에 넣는다**. 그것도 900MB 를 넘으면 `REF-media3`, … 순서.
- 각 저장소를 `/home/claude/ref-media2` 처럼 clone 해 두면 build_nx.py 가 자동으로 찾아 URL(`https://syken999-maker.github.io/REF-media2/m/…`)을 붙인다. 빌드 전 모든 미디어 저장소를 clone 할 것.
- **계정당 개수 제한 없음** (사용자 지시 2026-12-10). 새 게시물은 전부 넣는다. 제품 문구 글만 제외.

## 밀린 목록 `pending.json`
- 이전 실행에서 찾았지만 아직 못 넣은 계정 게시물 `{code: username}`. 이번 실행의 새 코드보다 **먼저** 받고, 사이트에 들어간 것은 목록에서 지운다.

## 요청 제한 (429)
- `/api/v1/media/<id>/info/` 가 429(빈 응답)를 주면 블록. 2 lane, 1.6초 간격 이하로. 블록되면 20분 쉬고 재개, 다시 막히면 그 실행은 거기까지 하고 남은 것은 pending.json 에 둔다.
- 못 받은 계정은 last_run.json 기준 시각을 갱신하지 않는다.

## 기준 시각 기록
`last_run.json` 에 이번 실행 시각(unix)을 계정별로 저장해서 다음 실행의 기준으로 쓴다.

## 다운로드 요령 (중요)
- 같은 탭이라도 **다른 URL로 navigate 하면** 다시 1회 다운로드할 수 있다 (예: instagram.com/robots.txt?n=1, ?n=2 …). 파일은 IndexedDB 에 모아 두고 800MB 단위 zip 으로 내보낸다.
- 프로필 순회는 한 탭에서 `history.pushState`+`popstate` 로 SPA 이동하면 빠르다(계정당 2~3초). 없는 계정에서는 페이지가 새로 로드되니 진행 위치를 localStorage 에 저장해 두고 다시 주입한다. window.open 으로 탭을 따로 열면 탭 그룹이 풀려 제어를 잃으니 쓰지 말 것.
- 크롬은 **탭마다** 자동 다운로드 1회 후 다음 다운로드를 막는다. 다운로드가 Downloads 에 안 보이면 새 탭을 열어 같은 출처에서 다시 받는다
  (데이터는 그 출처 localStorage/IndexedDB 에 두고 새 탭에서 읽어 저장).
- 다른 출처로 옮길 데이터는 `https://syken999-maker.github.io/REF/azd-transfer#<data>` 처럼 해시로 넘겨 github.io 탭에서 받는다.
- 사용할 크롬: 아이맥프로의 크롬(list_connected_browsers 의 onThisComputer:true). 다르면 select_browser.

## 핀터레스트 패션필름 (pin/c5.txt, 카테고리 E)
- kr.pinterest.com 검색 결과에서 `a[href*="/pin/"]` + img 해시 수집 → localStorage.pin_ff → 해시 전달로 내려받기 → `E pinId hash` 줄로 c5.txt 에 추가(기존 c1~c5 와 중복 제외).

## REF 샷 (영상 레퍼런스에서 좋은 컷 캡처) — js/shots.js, js/shotx.js
- youtube.com/robots.txt 탭에서 `fetch(REF-media/pipeline/js/shots.js)` 후 eval → `SH.start()`. 큐 `sh2_q`(shots_q.json, feed.json 중 모션그래픽 제외 유튜브), 진행 `sh2_i`.
- 영상마다 watch 페이지를 같은 출처 iframe 으로 열어 16배속 스캔 → 컷 분리 → 대비/선명도/색감/노출 점수 → 상위 35%(6~30장), 중복 제거 → 720w JPEG 를 IndexedDB `azd_sh2` 에.
- 내보내기: **새 탭** robots.txt 에서 shotx.js 실행 → `azd_shots_*.zip` → 스테이징 확인 후 같은 탭에서 `__del()`.
- 컨트롤러 탭은 창에서 활성(보이는) 상태여야 한다. 새 탭을 만들면 컨트롤러가 백그라운드가 되니 내보내기 탭은 끝나면 바로 닫는다.

### REF 샷 저장·빌드
- 받은 zip 풀기 → 'hidden' 실패분(shots<=1 && n>=300) 제외 → 이미지 `REF-shots/s/<vid>/` (repo 0), 메타 `pipeline/shots_meta/<vid>.json`, 위치 `pipeline/shots_loc.json`(vid→0/1/2 = REF-shots/REF-shots2/REF-shots3).
- REF-shots 가 900MB 넘으면 REF-shots2 로. build_nx.py 가 feed.json 의 제목·카테고리·공개일로 NX.sh 를 만든다(사이트 'REF 샷').
- REF-media 는 다른 작업(인스타 최신화)도 push 하므로 push 전 `git fetch --depth=50 origin main && git rebase origin/main`, REF 도 pull --rebase 후 **반드시 다시 빌드**해서 덮어쓰기 사고 방지.
- 진단(12/12): 일부 영상은 16배속 재생 중 requestVideoFrameCallback 이 한 번도 안 불리고(n=0), seek 대체 캡처도 같은 프레임만 나와 'hidden' 으로 오판된다(창은 보이는 상태). 다음엔 rVFC 대신 재생 중 setInterval(drawImage) 샘플링 + 프레임 동일하면 재생속도 4배로 재시도를 넣을 것. 'hidden'/'nosamples' 로 실패한 영상(sh2_err)은 대기열 끝에 다시 넣기.

## 저장 용량 (12/21)
- REF-media/m 이 GitHub Pages 1GB 한도(972MB)에 닿음 → **새 인스타 미디어는 REF-shots3/m/** 에 저장(proc4.py 기본 출력 = /home/claude/ref-shots3/m/, MEDIA_DIR 로 변경 가능). build_nx.py MEDIA 목록에 REF-shots3 포함.
- REF-shots3 를 clone(/home/claude/ref-shots3) 하고 push 할 것. REF 샷 이미지는 REF-shots → REF-shots2 순.
- REF-shots3 도 900MB 넘으면 사용자에게 새 저장소(REF-media2 등, build_nx 가 REF-media2~9 자동 인식)를 만들어 달라고 할 것.

## 상태 (2026-12-27)
- 밀린 목록 6,230개 처리 완료(pending.json 비움: 5,762개 추가, 나머지는 제품 문구·삭제된 글). 저장함 신규 13개 추가.
- **REF-shots3/m 이 약 930MB 로 찼다.** 다음 새 미디어는 새 저장소(REF-media2 등)가 필요하다. 만들기 전에는 더 넣지 말 것.
- last_run.json 은 이 실행에서 갱신하지 않았다(계정 스캔은 같은 날 15:13 KST 에 따로 시작된 실행이 진행).
- 아이맥에서 미리 인코딩하면 빠르다: device_bash 에 ffmpeg·Pillow 가 있어 zip 을 아이맥에서 360px/540w 로 줄여 tar 로 옮긴 뒤 `nx_merge.py <tar...>` 로 병합.

### 2026-12-27 15:13 KST 실행 (계정 스캔)
- 1,521개 계정 전부 순회: 1,285개는 기준 시각까지 완료(last_run.json 갱신), 208개는 새 글이 많아 최근 글까지만 봄(기준 시각 유지), 28개는 없는 계정(24개는 이번에 다시 열어 보지 않고 제외).
- 새 게시물 7842개는 **사이트에 넣지 못함**(REF-shots3 가득 참) → pending.json. 원본 미디어는 아이맥 `Downloads/2026-12-27/인스타_최신화_대기/azd_r27_00~33.zip`(약 12.3GB), 게시물 메타는 `azd_r27_00.zip` 안 `run27.json`(posts: c,u,ow,fn,n,ts,lk,cap,m / m = 슬라이드 목록, meta_new 의 7번째 항목과 같은 형식).
- 새 저장소가 생기면: zip 을 스테이징 → 360px/10초·540w 로 인코딩 → meta_new 에 병합 → pending 에서 제거 → 원본 zip 정리. 전부 넣으면 약 1.1GB 이므로 한 저장소(900MB)에 다 들어가지 않는다.

## 빠른 스캔 (js/ig_scan27.js)
- 프로필을 SPA 로 이동하며 페이지가 스스로 받는 graphql 응답을 읽으므로 게시물별 info 호출이 필요 없다(계정당 약 3초, 429 없음). 상태는 IndexedDB `azd_u27`.
- 탭이 가려지면 타이머가 분당 1회로 느려진다. javascript_tool 로 33초 대기 호출을 browser_batch 4개씩 이어 붙이면 정상 속도로 돈다. 약 50계정마다 페이지가 새로 로드되니 tick 코드로 다시 시작.
- 새로 로드된 직후의 첫 계정은 응답이 안 잡혀 'none' 이 되므로 끝에 다시 돌린다.
- **시작 전 REF-media / REF-shots3 최신 커밋을 확인할 것**: 같은 날 다른 실행과 겹친 적이 있다.

## 저장 용량 (2027-01-01 갱신)
- 인스타 미디어 저장 순서: REF-media(가득) → REF-shots3(가득) → REF-shots2(약 860MB, 거의 가득) → **REF-media2(m/, 현재 저장 위치)** → REF-media3.
- proc4.py / nx_merge.py 는 MEDIA_DIR=/home/claude/ref-media2/m/ 로 실행. build_nx.py MEDIA 목록에 REF-shots2·REF-media2~9 포함(clone 해 두면 자동).
- 12/27 밀린 게시물 7,842개 반영 완료(pending 47개는 미디어 없음). 아이맥 enc27.py 로 미리 인코딩 → azd_out_*.tar → nx_merge.py.

## 남은 일 (2027-01-01)
- REF 샷: 유튜브 큐(sh2_q 2,524개) 진행 중. 끝나면 sh2_err 의 실패분(hidden/nosamples/timeout) 재시도 후 **Vimeo 589개** 캡처 시작(player.vimeo.com 출처의 컨트롤러 페이지에서 같은 출처 iframe 으로 열어 같은 방식; 항상 음소거).
- 인스타: 확인 못 한 계정 27개 → 주간 최신화(금 20:43)에서 처리.

## 2027-01-01 20:44 KST 주간 실행 (계정 스캔, 사이트 반영 못 함)
- **이 예약 작업에 REF-media2 push 권한이 없었다**(연결 저장소가 REF, REF-media 뿐). 사용자가 저장소를 추가해 작업을 다시 만들어야 함. 그 전에는 새 미디어를 넣을 수 없다.
- 1,521개 계정 전부 순회(DB `azd_u0101`): ok 1,300 · end 28(last_run 갱신 1,328) · cap 164(새 글이 많아 2페이지까지만, 기준 시각 유지) · 없는 계정 29(web_profile_info 404 확인).
- 저장함 신규 0개. 새 게시물 5,411개 수집 → 제품 문구 196·유료광고 27 제외, 이미 사이트에 있던 1,765개 제외 → **3,424개를 pending.json 에 추가**(총 3,471).
- 원본: 아이맥 `Downloads/2027-01-01/인스타_최신화_대기/azd_r0101_00~19.zip`(약 7.2GB), 메타 `azd_run0101.json`. 같은 폴더에서 `enc0101.py`(pipeline 에도 사본) 로 **인코딩 완료** → `out/azd_out_00~19.tar`(818MB, 이미 사이트에 있는 1,765개 포함 — nx_merge 가 건너뜀). 아이맥 device_bash 는 호출이 끝나면 백그라운드 프로세스도 죽으므로 enc0101.py 는 160초씩 나눠 이어서 돈다.
- 반영 방법: tar 스테이징 → `MEDIA_DIR=/home/claude/ref-media2/m/ python3 nx_merge.py out/*.tar`(이미 사이트에 있는 코드는 자동으로 건너뜀) → build_nx.py → push → 아이맥 폴더의 azd_r0101_*.zip·out 정리. 예상 약 550MB 라 REF-media2(현재 약 314MB) 에 들어간다.
- 스캔 요령: 없는 계정으로 SPA 이동하면 페이지가 통째로 새로 로드돼 tick 이 계속 끊긴다 → 남은 계정은 `/api/v1/users/web_profile_info/?username=` 404 로 먼저 걸러내면 빠르다.
