# 로컬 전용 모드 (인터넷이 끊겼을 때)

같은 PC의 같은 브라우저(크롬)에서 두 파일을 연다. 인터넷 없이 돌아간다.

1. `local-tv.html` — TV(무대) 화면. 서버 역할도 이 창이 한다. TV 모니터로 옮겨 전체 화면(F11 / ⌃⌘F).
2. `local-ctl.html` — 컨트롤러만(휴대폰 join.html의 🎮 컨트롤러와 같은 화면, 광장은 안 보임). 오른쪽 아래가 초록 "TV 창 연결됨"이면 정상.

- 메뉴·문제·테이블·점수·입장 명단·선물 이미지는 마지막 스냅샷(`src/local_snapshot.json`) 그대로다.
- 휴대폰 입장·투표·달리기 터치는 없다. 게임은 화면만 나오고 사람은 반영되지 않는다.
- TV 창을 새로 고쳐도 진행 상태(지금 무대·점수)는 이어진다. 처음부터 다시: `local-tv.html?fresh`
- 광장 음악(audio/office.mp3)은 파일 옆 audio 폴더가 있어야 나온다(없으면 합성 캐롤).

스냅샷 갱신(인터넷 될 때, 메뉴를 마지막으로 고친 뒤): `node local/snapshot.mjs` → `node build.mjs`
스냅샷과 local-*.html은 퀴즈 정답이 들어 있어 git에 올리지 않는다(.gitignore). 행사 PC에 파일로만 둔다.

폰트: Galmuri(© Lee Minseo, SIL Open Font License 1.1) — local/fonts
