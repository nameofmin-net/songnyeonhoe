// 어드민 컨트롤러(최민우 폰): 시상 메뉴 만들기·수정·삭제, 광장 무대 재생(커튼 → 타이틀 → 수상자 → 축하)
import { INTROS } from "./intros.js";
import { ALL, adminKey, adminPost, avatarURL, sortedByName, API, allTables, tableOf, tableLabel, giftURL } from "./joinform.js";
const tableList = () => [...new Set(Object.values(allTables()))].sort((a, b) => (/^\d+$/.test(a) && /^\d+$/.test(b) ? a - b : a.localeCompare(b, "ko", { numeric: true })));
export const giftImg = (sid, g) => giftURL(sid, g);
// 사진을 가로·세로 최대 360px JPEG로 줄인다(서버 저장·전송 부담 줄이기)
const shrinkImage = (file) => new Promise((ok, no) => {
  const fr = new FileReader();
  fr.onload = () => { const im = new Image(); im.onload = () => { const k = Math.min(1, 360 / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); ok(c.toDataURL("image/jpeg", 0.82)); }; im.onerror = no; im.src = fr.result; };
  fr.onerror = no; fr.readAsDataURL(file);
});

const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const STEPS_MERIT = [["상 이름", "프로젝트 공로상 + 상 이름"], ["수상자", "프로젝트 이름 + 수상자 등장"], ["상 설명", "설명 타이틀 + 설명 · 축하"]];
const STEPS_UPL = [["상 소개", "설명 · 상금"], ["후보", "후보 등장"], ["인용구", "인용구 · 마무리 문구"]];
const STEPS_COVER = [["표지", "시상 앞 타이틀 화면"]];
const STEPS_RANKING = [["무대", "시상식 무대 · 빈 시상대"], ["공개", "3 → 2 → 1등 시상대 · 전체 순위"]];
const STEPS_LONG = [["상 이름", "N년 장기근속상"], ["수상자", "상금 · 수상자 · 축하"], ["설명", "설명 타이틀 · 설명"]];
const STEPS_GIFT = [["선물", "번호를 눌러 열기"]];
const STEPS_SPECIAL = [["애니메이션", "상 이름 · 마지막 장면 반복"], ["공개", "수상자 등장 · 이름 공개"], ["축하", "상 이름 · 수상자 · 축하"]];
const STEPS_CREDITS = [["상영", "시상 · SPECIAL THANKS · THANK YOU"], ["타이틀", "NEW GAME 잠금 해제"], ["NEW GAME", "로딩 → 2027 새 게임 타이틀"]];
// 공로상에 시작 애니메이션이 있으면 수상자는 애니메이션 속에 나오므로 '수상자' 단계를 건너뛴다(상 이름 → 상 설명)
export const skipWho = (m) => !!(m && m.kind === "merit" && m.intro);
const STEPS_MERIT_INTRO = [STEPS_MERIT[0], STEPS_MERIT[2]];
export const stepsOf = (kind) => (kind === "upleaders" ? STEPS_UPL : kind === "cover" ? STEPS_COVER : kind === "ranking" ? STEPS_RANKING : kind === "gift" ? STEPS_GIFT : kind === "longsvc" ? STEPS_LONG : kind === "special" ? STEPS_SPECIAL : kind === "credits" ? STEPS_CREDITS : STEPS_MERIT);
const COVERS = ["프로젝트 공로상", "특별상", "장기근속상", "올해의 유플리더스", "휴식타임"];
// 올해의 유플리더스 상 목록(상금 기본값). 설명은 행사 자료에 있는 루키만 미리 채움.
export const UPL_AWARDS = [
  ["rookie", "올해의 루키", "300,000원", "올해의 루키상은 올해 입사한 유플리더 중 업무에 대해 전문성을 갖춘 태도를 보여주며, 조직에 신선한 변화를 가져온 분께 수여됩니다."],
  ["uxer", "올해의 유엑서", "500,000원", ""],
  ["upleader", "올해의 유플리더", "1,000,000원", ""],
  ["creator", "올해의 크리에이터", "500,000원", ""],
  ["pioneer", "올해의 파이오니어", "500,000원", ""],
  ["facilitator", "올해의 퍼실리테이터", "500,000원", ""],
];

const CSS = `
.ctl.dock { position: relative; inset: auto; z-index: auto; height: 100%; min-height: 0; border: 3px solid #3a2f52; box-shadow: 0 0 0 3px #1c1624; }
.ctl.dock [data-a="close"] { display: none; }
.ctl { position: fixed; inset: 0; z-index: 20; background: #110d18; color: #f4eefc; font-family: Galmuri14, "Apple SD Gothic Neo", sans-serif; display: flex; flex-direction: column; }
.ctl[hidden] { display: none; }
.ctl-head { display: flex; align-items: center; gap: 10px; padding: 12px 14px; background: #2a1830; border-bottom: 2px solid #5a3050; flex: none; }
.ctl-head b { flex: 1; font-size: 17px; color: #ffd84a; }
.ctl-head button { font: inherit; font-size: 13px; padding: 8px 12px; color: #f4eefc; background: #3a2448; border: 2px solid #5a3a6a; cursor: pointer; }
.ctl-body { flex: 1; overflow-y: auto; padding: 14px; display: flex; flex-direction: column; gap: 12px; }
.ctl .big { font: inherit; font-size: 16px; padding: 14px; color: #1c1624; background: #ffd84a; border: 2px solid #fff3b0; box-shadow: 0 4px 0 #8a6a10; cursor: pointer; }
.ctl .big:disabled { background: #4a3f6a; border-color: #5a4f7a; color: #9a90b0; box-shadow: none; }
.ctl .ghost { font: inherit; font-size: 14px; padding: 11px; color: #f4eefc; background: #2a2140; border: 2px solid #4a3f6a; box-shadow: 0 3px 0 #0008; cursor: pointer; }
.ctl .red { background: #b8332f; border-color: #ff7a6a; color: #fff; box-shadow: 0 4px 0 #5a1010; }
.ctl .card { background: #1c1630; border: 2px solid #3a2f52; padding: 12px; display: flex; flex-direction: column; gap: 8px; }
.ctl .card h4 { margin: 0; font-size: 16px; font-weight: normal; color: #fff; }
.ctl .card h4 small { font-size: 11px; color: #9a90b0; margin-left: 6px; }
.ctl .card.base { border-color: #5a4a30; background: #221a28; }
.ctl .card.base.live { border-color: #5ae08a; }
.ctl .card.base b { color: #5ae08a; font-weight: normal; }
.ctl .card p { margin: 0; font-size: 12px; color: #9a90b0; line-height: 1.5; }
.ctl .card .row { display: flex; gap: 8px; }
.ctl .card .row button { flex: 1; }
.ctl .card .row .play { flex: 2; }
.ctl .empty { text-align: center; color: #7a7090; font-size: 13px; line-height: 1.7; padding: 30px 0; }
.ctl label.f { display: flex; flex-direction: column; gap: 6px; font-size: 13px; color: #c9c0dc; }
.ctl label.f small { color: #7a7090; }
.ctl input[type=text], .ctl input[type=search] { font: inherit; font-size: 16px; color: #f4eefc; background: #15101f; border: 2px solid #4a3f6a; padding: 10px 12px; border-radius: 0; width: 100%; box-sizing: border-box; }
.ctl input:focus { outline: none; border-color: #ffd84a; }
.ctl .picked { display: flex; flex-wrap: wrap; gap: 6px; min-height: 30px; }
.ctl .picked button { font: inherit; font-size: 12px; padding: 5px 8px; color: #1c1624; background: #ffd84a; border: 0; cursor: pointer; }
.ctl .picked .none { font-size: 12px; color: #7a7090; padding: 6px 0; }
.ctl .plist { display: flex; flex-direction: column; border: 2px solid #3a2f52; max-height: 46vh; overflow-y: auto; }
.ctl .plist label { display: flex; align-items: center; gap: 10px; padding: 8px 10px; border-bottom: 1px solid #241c36; font-size: 14px; cursor: pointer; }
.ctl .plist label.on { background: #2e2546; }
.ctl .plist input { width: 20px; height: 20px; accent-color: #ffd84a; flex: none; }
.ctl .plist img { width: 27px; height: 25px; image-rendering: pixelated; flex: none; }
.ctl .plist .nm { flex: 1; } .ctl .plist .nm small { color: #9a90b0; margin-left: 4px; font-size: 11px; }
.ctl .plist .in { font-size: 11px; color: #5ae08a; }
.ctl .seg { display: flex; border: 2px solid #4a3f6a; }
.ctl .seg button { flex: 1; font: inherit; font-size: 13px; padding: 8px; background: #15101f; color: #9a90b0; border: 0; cursor: pointer; }
.ctl .seg button.on { background: #ffd84a; color: #1c1624; }
.ctl .msg { text-align: center; font-size: 13px; color: #ffd84a; min-height: 1.2em; }
/* 리모컨 */
.ctl .remote { background: linear-gradient(#3a1020, #1c1630); border: 2px solid #b8332f; padding: 16px 14px; display: flex; flex-direction: column; gap: 12px; }
.ctl .remote .now { font-size: 12px; color: #ff8ad8; letter-spacing: .05em; }
.ctl .remote h3 { margin: 0; font-size: 20px; color: #ffd84a; font-weight: normal; }
.ctl .steps { display: flex; gap: 6px; }
.ctl .steps div { flex: 1; padding: 8px 6px; border: 2px solid #4a3f6a; background: #15101f; font-size: 12px; color: #7a7090; text-align: center; line-height: 1.4; }
.ctl .steps div small { display: block; font-size: 10px; }
.ctl .steps div.done { color: #c9c0dc; border-color: #5a4f7a; }
.ctl .steps div.cur { color: #1c1624; background: #ffd84a; border-color: #fff3b0; }
.ctl .remote .next { font-size: 20px; padding: 20px; }
.ctl .remote .row { display: flex; gap: 8px; } .ctl .remote .row button { flex: 1; }
.ctl .ktabs { display: flex; flex-wrap: wrap; border: 2px solid #4a3f6a; }
.ctl .ktabs button { flex: 1 0 auto; white-space: nowrap; font: inherit; font-size: 14px; padding: 11px 6px; background: #15101f; color: #9a90b0; border: 0; cursor: pointer; }
.ctl .ktabs button.on { background: #2f50d8; color: #fff; }
.ctl .ktabs button.on.m { background: #ffd84a; color: #1c1624; }
.ctl .awards { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
.ctl .awards button { font: inherit; font-size: 13px; padding: 9px 6px; text-align: left; background: #15101f; color: #d8cfe8; border: 2px solid #3a2f52; cursor: pointer; line-height: 1.35; }
.ctl .awards button small { display: block; color: #9a90b0; font-size: 11px; }
.ctl .awards button.on { border-color: #ffd84a; background: #2a2140; color: #ffd84a; }
.ctl .prize { display: flex; align-items: center; gap: 10px; font-size: 14px; }
.ctl .prize input[type=checkbox] { width: 22px; height: 22px; accent-color: #ffd84a; flex: none; }
.ctl .prize input[type=text] { flex: 1; }
.ctl .prize input[type=text]:disabled { opacity: .4; }
.ctl textarea { font: inherit; font-size: 15px; color: #f4eefc; background: #15101f; border: 2px solid #4a3f6a; padding: 10px 12px; border-radius: 0; width: 100%; box-sizing: border-box; resize: none; height: 76px; line-height: 1.5; }
.ctl .plist .roles { display: flex; gap: 6px; flex: none; }
.ctl .plist .roles button { font: inherit; font-size: 12px; padding: 5px 7px; background: #15101f; color: #9a90b0; border: 2px solid #3a2f52; cursor: pointer; }
.ctl .plist .roles button.win.on { background: #ffd84a; color: #1c1624; border-color: #fff3b0; }
.ctl .plist .roles button.riv.on { background: #2f50d8; color: #fff; border-color: #6a8aff; }
.ctl .tag { display: inline-block; font-size: 10px; padding: 2px 5px; margin-right: 4px; vertical-align: 2px; background: #3a2f52; color: #c9c0dc; }
.ctl .tag.u { background: #2f50d8; color: #fff; }
.ctl .item { display: flex; align-items: center; gap: 6px; padding: 8px 8px 8px 12px; background: #1c1630; border: 2px solid #3a2f52; }
.ctl .item.base { background: #221a28; border-color: #5a4a30; } .ctl .item.live { border-color: #5ae08a; }
.ctl .item .ic { font-size: 20px; width: 28px; text-align: center; flex: none; }
.ctl .item .nm { flex: 1; min-width: 0; font-size: 16px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ctl .item .nm small { font-size: 12px; color: #9a90b0; margin-left: 6px; }
.ctl .ib { font: inherit; flex: none; width: 46px; height: 46px; font-size: 18px; color: #f4eefc; background: #2a2140; border: 2px solid #4a3f6a; cursor: pointer; padding: 0; }
.ctl .ib.go { background: #ffd84a; color: #1c1624; border-color: #fff3b0; box-shadow: 0 3px 0 #8a6a10; }
.ctl .ib.red { background: #b8332f; border-color: #ff7a6a; color: #fff; }
.ctl .ib:disabled { opacity: .35; }
.ctl .rrow { display: flex; gap: 8px; align-items: stretch; } .ctl .rrow .big { flex: 1; } .ctl .rrow .ib { height: auto; min-height: 60px; width: 60px; font-size: 22px; }
/* 📊 중간 점수판 · 🏁 여기서 끝내기(문제가 남아 있어도) */
.ctl .rrow2 { display: flex; gap: 8px; } .ctl .rrow2 button { font: inherit; flex: 1; min-height: 46px; font-size: 15px; color: #f4eefc; background: #2a2140; border: 2px solid #4a3f6a; cursor: pointer; padding: 6px 8px; }
.ctl .rrow2 button.on { background: #2f50d8; border-color: #8aa4ff; color: #fff; } .ctl .rrow2 button.fin { border-color: #ff7a6a88; color: #ffb4a8; } .ctl .rrow2 button:disabled { opacity: .35; }
.ctl.pc .pane-r .rrow2 button { min-height: 56px; font-size: 17px; }
.ctl .remote .qq { font-size: 15px; color: #fff; line-height: 1.5; } .ctl .remote .cnt { font-size: 14px; color: #c9c0dc; }
.ctl .remote .steps div { font-size: 13px; padding: 10px 4px; }
.ctl .gnum { display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; }
.ctl .gnum button { font: inherit; aspect-ratio: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; background: #ffd84a; color: #1c1624; border: 2px solid #fff3b0; box-shadow: 0 3px 0 #8a6a10; cursor: pointer; padding: 2px; overflow: hidden; }
.ctl .gnum button b { font-size: 20px; font-weight: normal; }
.ctl .gnum button:disabled { background: #2a2140; color: #7a7090; border-color: #3a2f52; box-shadow: none; }
.ctl .gnum button small { font-size: 9px; line-height: 1.2; color: #9a90b0; word-break: keep-all; }
.ctl .grows { display: flex; flex-direction: column; gap: 6px; }
.ctl .gsp { margin-top: 4px; padding: 10px; border: 2px solid #b060ff; background: #1a1030; display: flex; flex-direction: column; gap: 8px; }
.ctl .gsp > b { color: #e6c8ff; font-weight: normal; font-size: 14px; } .ctl .gsp > b small { color: #9a90b0; font-size: 11px; }
.ctl .grow .gn.sp { background: #b060ff; border-color: #e6c8ff; color: #fff; display: flex; align-items: center; justify-content: center; }
.ctl .gads { display: flex; align-items: center; gap: 8px; font-size: 14px; color: #e6dcff; cursor: pointer; } .ctl .gads input { width: 20px; height: 20px; accent-color: #ffd84a; }
.ctl .remote .big.spx { background: #b060ff; border-color: #e6c8ff; box-shadow: 0 4px 0 #5a1ea8; color: #fff; }
.ctl .grow { display: flex; align-items: center; gap: 6px; }
.ctl .grow .gn { width: 56px; flex: none; font: inherit; font-size: 18px; text-align: center; color: #1c1624; background: #ffd84a; border: 2px solid #fff3b0; padding: 8px 2px; border-radius: 0; }
.ctl .grow .gimg { width: 46px; height: 46px; flex: none; display: flex; align-items: center; justify-content: center; background: #15101f; border: 2px dashed #4a3f6a; font-size: 18px; cursor: pointer; overflow: hidden; }
.ctl .grow .gimg img { width: 100%; height: 100%; object-fit: cover; }
.ctl .grow .gname { flex: 1; min-width: 0; font: inherit; font-size: 15px; color: #f4eefc; background: #15101f; border: 2px solid #4a3f6a; padding: 10px; border-radius: 0; }
.ctl .drag { flex: none; width: 26px; align-self: stretch; display: flex; align-items: center; justify-content: center; color: #7a7090; font-size: 16px; letter-spacing: -3px; cursor: grab; touch-action: none; user-select: none; margin-left: -6px; }
.ctl .bi { display: flex; flex-direction: column; gap: 12px; } .ctl .bi.dragging { position: relative; z-index: 10; } .ctl .bi.dragging > .item { border-color: #ffd84a; box-shadow: 0 14px 28px #000c; }
.ctl .mi.dragging { position: relative; z-index: 10; border-color: #ffd84a; box-shadow: 0 14px 28px #000c, 0 0 0 2px #ffd84a55; background: #2a2140; transition: box-shadow .15s; }
.ctl .cta-c .del { flex: none; margin-right: 8px; color: #ff8a7a; border-color: #5a2a3a; }
.ctl.pc .cta-c .del { margin-right: auto; }
.ctl .cta-c { position: sticky; bottom: -14px; z-index: 5; margin: 0 -14px -14px; padding: 12px 14px calc(14px + env(safe-area-inset-bottom)); background: #110d18; box-shadow: 0 -10px 16px #110d18; display: flex; } .ctl .cta-c .big { flex: 1; }
.ctl .sopts { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
.ctl .sopts input { font: inherit; font-size: 15px; color: #f4eefc; background: #15101f; border: 2px solid #4a3f6a; padding: 9px 10px; border-radius: 0; width: 100%; box-sizing: border-box; }
.ctl .sgrid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.ctl .scard { background: #1c1630; border: 2px solid #3a2f52; padding: 10px; display: flex; flex-direction: column; gap: 6px; align-items: center; }
.ctl .scard b { font-weight: normal; font-size: 15px; } .ctl .scard i { font-style: normal; font-size: 26px; color: #ffd84a; }
.ctl .scard .srow { display: flex; gap: 6px; width: 100%; } .ctl .scard .srow button { flex: 1; padding: 10px 4px; font-size: 15px; } .ctl .scard .srow .ghost { flex: .7; font-size: 13px; }
.ctl .wgive { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; } .ctl .wgive small { width: 100%; font-size: 12px; color: #ffd84a; }
.ctl .wgive button { font: inherit; font-size: 14px; padding: 9px 12px; background: #5ae08a; color: #1c1624; border: 2px solid #b8f4cc; cursor: pointer; } .ctl .wgive button.done { background: #2a2140; color: #9a90b0; border-color: #4a3f6a; }
.ctl .item.mi.cover { background: #0029d2; border-color: #6a8aff; margin-top: 10px; }
.ctl .item.mi.cover .nm { color: #fff; } .ctl .item.mi.cover .nm::before { content: "표지"; font-size: 11px; padding: 2px 6px; margin-right: 8px; background: #ffd84a; color: #1c1624; vertical-align: 2px; }
.ctl .item.mi.cover .drag { color: #c7d3ff; }
.ctl .tag.c { background: #0029d2; color: #fff; }
/* ── PC(폭 1000px 이상, 도킹 아님): 왼쪽 진행 순서 · 오른쪽 지금 진행 중 ── */
.ctl .kb { display: none; }
.ctl .ed, .ctl .ed-l, .ctl .ed-r { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
.ctl kbd { font: inherit; font-size: 11px; padding: 2px 6px; color: #f4eefc; background: #2a2140; border: 1px solid #5a4f7a; border-bottom-width: 2px; }
.ctl.pc .kb { display: flex; align-items: center; gap: 6px; font-size: 12px; color: #9a90b0; margin-right: 6px; }
.ctl.pc .kb i { font-style: normal; color: #6a6084; margin-left: 8px; }
.ctl.pc .ctl-head { padding: 12px 24px; }
.ctl.pc .ctl-head b { font-size: 18px; }
.ctl.pc .ctl-body { padding: 20px 32px; }
.ctl.pc button:not(:disabled):hover { filter: brightness(1.15); }
.ctl.pc .item:hover { border-color: #5a4f7a; }
.ctl.pc .item.live { border-color: #5ae08a; box-shadow: inset 4px 0 0 #5ae08a; }
.ctl.pc .ctl-body.pcl { display: grid; grid-template-columns: minmax(400px, 34%) minmax(0, 1fr); padding: 0; gap: 0; overflow: hidden; }
.ctl.pc .pane-l, .ctl.pc .pane-r { overflow-y: auto; min-height: 0; display: flex; flex-direction: column; gap: 8px; }
.ctl.pc .pane-l { padding: 14px 18px 24px; background: #0d0a13; border-right: 2px solid #241c36; counter-reset: ord; }
.ctl.pc .pane-r { padding: 14px 32px 32px; gap: 12px; }
.ctl.pc .pane-h { display: flex; align-items: baseline; justify-content: space-between; font-size: 12px; color: #9a90b0; letter-spacing: .06em; margin: 8px 0 0; }
.ctl.pc .pane-h small { font-size: 11px; color: #6a6084; letter-spacing: 0; }
.ctl.pc .pane-h .lk { font: inherit; font-size: 11px; color: #9a90b0; background: none; border: 0; text-decoration: underline; cursor: pointer; padding: 0; }
.ctl.pc .pane-l > [data-tok] { counter-increment: ord; }
.ctl.pc .pane-l > .bi > .item::before, .ctl.pc .pane-l > .item[data-tok]::before { content: counter(ord); flex: none; width: 22px; height: 22px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 11px; background: #2a2140; color: #c9c0dc; }
.ctl.pc .pane-l .item { padding: 5px 6px 5px 8px; }
.ctl.pc .pane-l .item .nm { font-size: 15px; }
.ctl.pc .pane-l .ib { width: 38px; height: 38px; font-size: 15px; }
.ctl.pc .pane-l .item.mi.cover { margin-top: 8px; }
.ctl.pc .pane-l > .big { margin-top: 6px; }
.ctl.pc .pane-r .remote { padding: 22px 24px; gap: 16px; }
.ctl.pc .pane-r .remote h3 { font-size: 26px; }
.ctl.pc .pane-r .remote .now { font-size: 13px; }
.ctl.pc .pane-r .remote .qq { font-size: 20px; } .ctl.pc .pane-r .remote .cnt { font-size: 16px; }
.ctl.pc .pane-r .steps div { font-size: 15px; padding: 14px 6px; }
.ctl.pc .pane-r .remote .next { font-size: 24px; padding: 24px; }
.ctl.pc .pane-r .rrow .ib { min-height: 78px; width: 78px; font-size: 26px; }
.ctl.pc .pane-r .gnum { grid-template-columns: repeat(auto-fill, minmax(76px, 1fr)); }
.ctl.pc .pane-r .idle { padding: 34px 20px; text-align: center; color: #7a7090; font-size: 14px; line-height: 1.8; border: 2px dashed #3a2f52; }
.ctl.pc .nextq .drag { display: none; }
.ctl.pc .nextq .item { padding: 10px 10px 10px 16px; border-style: dashed; }
.ctl.pc .nextq .item .nm { font-size: 18px; }
.ctl.pc .sgrid { grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); }
.ctl.pc .pane-r .msg { text-align: left; }
.ctl.pc .ctl-body.ed-b, .ctl.pc .ctl-body.qe { padding-bottom: 0; }
.ctl.pc .ed { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 32px; align-items: start; width: 100%; max-width: 1320px; }
.ctl.pc .ed-r { position: sticky; top: 0; }
.ctl.pc .ed-r .plist { max-height: calc(100vh - 340px); }
/* 고른 사람은 검색창 바로 아래(목록에 가려지지 않게) */
.ctl.pc .ed-r input[type=search] { order: 1; } .ctl.pc .ed-r .seg { order: 2; } .ctl.pc .ed-r .picked { order: 3; } .ctl.pc .ed-r .plist { order: 4; }
.ctl.pc textarea { height: 92px; }
.ctl.pc .cta-c { margin: 0 -32px; bottom: 0; padding: 14px 32px 18px; justify-content: flex-end; }
.ctl.pc .cta-c .big { flex: none; min-width: 260px; }
.ctl.pc .ctl-body.qe { display: grid; grid-template-columns: repeat(auto-fill, minmax(360px, 1fr)); align-content: start; gap: 12px; }
.ctl.pc .ctl-body.qe > .ghost, .ctl.pc .ctl-body.qe > .msg, .ctl.pc .ctl-body.qe > .cta-c { grid-column: 1 / -1; }
.ctl.pc .ctl-body.qe > .ghost { justify-self: start; min-width: 220px; }
`;

export function mountController({ entries, dock = null }) {
  if (!document.getElementById("ctl-css")) { const st = document.createElement("style"); st.id = "ctl-css"; st.textContent = CSS; document.head.appendChild(st); }
  const el = document.createElement("div");
  el.className = dock ? "ctl dock" : "ctl"; el.hidden = true;
  // 🔌 로컬 전용(local-ctl.html): 폰이 없으니 사람(투표·탈락·터치)에 기대는 버튼·숫자는 뺀다
  const LOCAL = !!globalThis.__localBus;
  (dock || document.body).appendChild(el);
  // PC(폭 1000px 이상, 광장 왼쪽 칸 도킹이 아닐 때): 두 칸 배치 + 키보드 단축키. 창 크기가 바뀌면 바로 다시 그린다
  const mq = dock ? null : matchMedia("(min-width: 1000px)");
  if (mq) { el.classList.toggle("pc", mq.matches); mq.addEventListener?.("change", () => { el.classList.toggle("pc", mq.matches); if (!el.hidden) render(); }); }
  let quizQs = [], quiz = null, votes = {}, qdraft = null, syncQs = [], sync = null, svotes = {}, sdraft = null, race = null, scores = {}, choQs = [], cho = null, cdraft = null, gameOrder = [];
  const MAC = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  const kbHint = () => (el.classList.contains("pc") ? `<span class="kb"><kbd>${MAC ? "⌘" : "Ctrl"}+S</kbd> 저장 <kbd>Esc</kbd> 취소</span>` : "");
  let lastTok = null; // PC '다음 순서' 기준: 마지막으로 진행한 순서
  let menus = [], show = null, mode = null, view = "list", draft = null, query = "", sortMode = "here", busy = false, msg = "";

  const call = async (path, body) => {
    try { return await adminPost(path, body); }
    catch (e) {
      if (e.message === "forbidden") { adminKey.set(""); msg = "관리자 코드가 맞지 않아요. 다시 열어 주세요."; el.hidden = true; remember(false); alert(msg); }
      throw e;
    }
  };
  async function ensureKey() {
    if (adminKey.get() || globalThis.__localBus) return true; // 로컬 전용 모드는 코드 없이
    const k = (prompt("컨트롤러 관리자 코드를 입력하세요.") || "").trim();
    if (!k) return false;
    adminKey.set(k); return true;
  }
  // 새로고침해도 리모콘이 열려 있던 상태로 돌아오도록 기억(이 탭에서만)
  const OPEN_SS = "songnyeonhoe-ctl-open";
  const remember = (on) => { try { on ? sessionStorage.setItem(OPEN_SS, "1") : sessionStorage.removeItem(OPEN_SS); } catch {} };
  const wasOpen = () => { try { return sessionStorage.getItem(OPEN_SS) === "1"; } catch { return false; } };
  async function open() {
    if (!(await ensureKey())) return;
    remember(true);
    el.hidden = false; view = "list"; msg = "불러오는 중…"; render();
    try { const r = await call("/api/menus"); menus = r.menus; show = r.show; mode = r.mode; quizQs = r.quizQs || []; quiz = r.quiz; votes = r.votes || {}; syncQs = r.syncQs || []; sync = r.sync; race = r.race; scores = r.scores || {}; choQs = r.choQs || []; cho = r.cho; gameOrder = r.gameOrder || []; svotes = r.svotes || {}; msg = ""; render(); } catch { /* 위에서 처리 */ }
  }
  const close = () => { if (dock) return; el.hidden = true; remember(false); };
  if (dock) setTimeout(() => open(), 0);

  function render() {
    if (el.hidden) return;
    if (view === "edit") return renderEdit();
    if (view === "quiz") return renderQuiz();
    if (view === "sync") return renderSyncEdit();
    if (view === "score") return renderScore();
    if (view === "cho") return renderChoEdit();
    const m = show && menus.find((x) => x.sid === show.sid), pc = el.classList.contains("pc");
    const tagOf = (k) => (k === "upleaders" ? ["u", "🏆"] : k === "cover" ? ["c", "📜"] : k === "gift" ? ["c", "🎁"] : k === "longsvc" ? ["c", "🎖"] : k === "special" ? ["", "⭐"] : k === "credits" ? ["c", "🎬"] : k === "ranking" ? ["c", "🥇"] : ["", "🏅"]);
    const qst = quiz ? (quiz.phase === "end" ? "끝" : quiz.phase === "award" ? "점수" : quiz.phase === "ready" ? "대기" : `Q${quiz.idx + 1}`) : `${quizQs.length}문제`;
    const G = {
      quiz: () => `<div class="bi" data-tok="g:quiz">
        <div class="item base ${quiz ? "live" : ""}"><span class="drag" aria-label="순서 바꾸기">⋮⋮</span><span class="ic">⭕</span><span class="nm">OX 퀴즈 <small>${qst}</small></span>
          ${quiz ? "" : `<button class="ib" data-a="qedit" aria-label="문제 설정">✏️</button><button class="ib go" data-a="qstart" ${busy || !quizQs.length ? "disabled" : ""} aria-label="시작">▶</button>`}</div>
        ${quiz && !pc ? `<div class="remote">${quizRemoteHTML()}</div>` : ""}
        </div>`,
      sync: () => `<div class="bi" data-tok="g:sync">
        <div class="item base ${sync ? "live" : ""}"><span class="drag" aria-label="순서 바꾸기">⋮⋮</span><span class="ic">🔗</span><span class="nm">싱크로율 <small>${sync ? (sync.phase === "end" ? "끝" : sync.phase === "ready" ? "대기" : `Q${sync.idx + 1}`) : `${syncQs.length}문제`}</small></span>
          ${sync ? "" : `<button class="ib" data-a="sedit" aria-label="질문 설정">✏️</button><button class="ib go" data-a="sstart" ${busy || !syncQs.length ? "disabled" : ""} aria-label="시작">▶</button>`}</div>
        ${sync && !pc ? `<div class="remote">${syncRemoteHTML()}</div>` : ""}
        </div>`,
      cho: () => `<div class="bi" data-tok="g:cho">
        <div class="item base ${cho ? "live" : ""}"><span class="drag" aria-label="순서 바꾸기">⋮⋮</span><span class="ic">🔤</span><span class="nm">초성 퀴즈 <small>${cho ? (cho.phase === "end" ? "끝" : cho.phase === "ready" ? "대기" : `Q${cho.idx + 1}`) : `${choQs.length}문제`}</small></span>
          ${cho ? "" : `<button class="ib" data-a="cedit" aria-label="문제 설정">✏️</button><button class="ib go" data-a="cstart" ${busy || !choQs.length ? "disabled" : ""} aria-label="시작">▶</button>`}</div>
        ${cho && !pc ? `<div class="remote">${choRemoteHTML()}</div>` : ""}
        </div>`,
      race: () => `<div class="bi" data-tok="g:race">
        <div class="item base ${race ? "live" : ""}"><span class="drag" aria-label="순서 바꾸기">⋮⋮</span><span class="ic">🏃</span><span class="nm">테이블 달리기 <small>${race ? (race.practice ? "연습 · " : "") + (race.phase === "ready" ? "대기" : race.phase === "run" ? "달리는 중" : "결과") : "20초"}</small></span>
          ${race ? "" : `<button class="ib go" data-a="rready" ${busy ? "disabled" : ""} aria-label="열기">▶</button>`}</div>
        ${race && !pc ? `<div class="remote">${raceRemoteHTML()}</div>` : ""}
        </div>`,
    };
    // 게임과 시상 메뉴를 한 목록에 섞어서(저장된 순서 → 빠진 건 뒤에)
    const all = [...Object.keys(G).map((k) => "g:" + k), ...menus.map((m) => "m:" + m.sid)];
    const mix = [...gameOrder.filter((t) => all.includes(t)), ...all.filter((t) => !gameOrder.includes(t))];
    const menuRow = (x) => { const [tc, ti] = tagOf(x.kind); return `
          <div class="item mi${x.kind === "cover" ? " cover" : ""}${show?.sid === x.sid ? " live" : ""}" data-tok="m:${x.sid}"><span class="drag" aria-label="순서 바꾸기">⋮⋮</span><span class="ic ${tc}">${ti}</span><span class="nm">${esc(x.name)}</span>
            <button class="ib" data-a="edit" data-sid="${x.sid}" aria-label="수정">✏️</button><button class="ib go" data-a="play" data-sid="${x.sid}" ${busy ? "disabled" : ""} aria-label="재생">▶</button></div>`; };
    const rowOf = (t) => (t.startsWith("g:") ? G[t.slice(2)]() : menuRow(menus.find((x) => "m:" + x.sid === t)));
    // 다시 그려도 스크롤 위치는 그대로(투표가 들어올 때마다 목록이 맨 위로 튀지 않게)
    const keep = el.querySelector(".ctl-body.lst") ? [".ctl-body", ".pane-l", ".pane-r"].map((q) => [q, el.querySelector(q)?.scrollTop || 0]) : [];
    if (!pc) {
      el.innerHTML = `
      <div class="ctl-head"><b>🎮</b><button data-a="close" aria-label="닫기">✕</button></div>
      <div class="ctl-body lst">
        ${show && m ? remoteHTML(m) : ""}
        <div class="item base"><span class="ic">🏆</span><span class="nm">테이블 점수 <small>${Object.keys(scores).length ? `1위 ${esc(topTable())}` : "0점"}</small></span><button class="ib go" data-a="score" aria-label="점수 주기">＋</button></div>
        ${mix.map(rowOf).join("")}
        <button class="big" data-a="new">＋</button>
        <div class="msg">${esc(msg)}</div>
      </div>`;
    } else {
      // 지금 진행 중인 순서 → 그다음 순서(아무것도 안 할 땐 마지막으로 진행한 순서의 다음)
      const liveTok = show && m ? "m:" + m.sid : quiz ? "g:quiz" : sync ? "g:sync" : cho ? "g:cho" : race ? "g:race" : null;
      if (liveTok) lastTok = liveTok;
      const nextTok = mix[lastTok ? mix.indexOf(lastTok) + 1 : 0] || null;
      const lives = [
        show && m ? remoteHTML(m) : "",
        quiz ? `<div class="remote"><div class="now">⭕ OX 퀴즈</div>${quizRemoteHTML()}</div>` : "",
        sync ? `<div class="remote"><div class="now">🔗 싱크로율</div>${syncRemoteHTML()}</div>` : "",
        cho ? `<div class="remote"><div class="now">🔤 초성 퀴즈</div>${choRemoteHTML()}</div>` : "",
        race ? `<div class="remote"><div class="now">🏃 테이블 달리기</div>${raceRemoteHTML()}</div>` : "",
      ].join("");
      el.innerHTML = `
      <div class="ctl-head"><b>🎮 송년회 컨트롤러</b><span class="kb"><kbd>→</kbd> 다음 <kbd>←</kbd> 이전 <i>클리커 PageDown·PageUp도 돼요</i></span><button data-a="close" aria-label="닫기">✕</button></div>
      <div class="ctl-body lst pcl">
        <section class="pane-l">
          <div class="pane-h"><span>진행 순서</span><small>⋮⋮ 끌어서 순서 바꾸기</small></div>
          ${mix.map(rowOf).join("")}
          <button class="big" data-a="new">＋ 새 메뉴</button>
        </section>
        <section class="pane-r">
          <div class="pane-h"><span>지금 진행 중</span></div>
          ${lives || `<div class="idle">진행 중인 순서가 없어요.<br>왼쪽 목록이나 아래 '다음 순서'에서 ▶를 누르세요.</div>`}
          ${nextTok && nextTok !== liveTok ? `<div class="pane-h"><span>다음 순서</span></div><div class="nextq">${rowOf(nextTok)}</div>` : ""}
          <div class="pane-h"><span>테이블 점수</span>${tableList().length ? `<button class="lk" data-a="sreset">전부 0으로</button>` : ""}</div>
          ${scoreGridHTML()}
          <div class="msg">${esc(msg)}</div>
        </section>
      </div>`;
    }
    for (const [q, top] of keep) { const n = el.querySelector(q); if (n) n.scrollTop = top; }
  }
  // 🏃 달리기: 대기 중엔 연습 판/본게임을 고르고 출발. 연습 판은 점수 없음 → 끝나면 '본게임 준비'로 넘어간다
  function raceRemoteHTML() {
    const pr = !!race.practice, dis = busy ? "disabled" : "";
    const stop = `<button class="ib red" data-a="rstop" ${dis} aria-label="끝내기">■</button>`;
    if (race.phase === "ready" && LOCAL) return `<div class="rrow"><button class="big next" data-a="rstart" ${dis}>🔫 출발</button>${stop}</div>`; // 로컬: 연습 판 없음
    if (race.phase === "ready") return `<div class="ktabs"><button data-a="rprac" data-v="1" class="${pr ? "on" : ""}" ${dis}>🧪 연습 판 (점수 없음)</button><button data-a="rprac" data-v="0" class="${pr ? "" : "on"}" ${dis}>🏁 본게임</button></div>
      <div class="rrow"><button class="big next" data-a="rstart" ${dis}>${pr ? "🔫 연습 출발" : "🔫 본게임 출발"}</button>${stop}</div>`;
    if (race.phase === "run") return `<div class="rrow"><span class="big next" style="text-align:center">🏃 ${pr ? "연습 판 " : ""}달리는 중…</span>${stop}</div>`;
    if (pr) return `<div class="cnt">🧪 연습 판이라 점수는 들어가지 않았어요</div><div class="rrow"><button class="big next" data-a="rmain" ${dis}>🏁 본게임 준비</button>${stop}</div><div class="rrow"><button class="big" data-a="rstart" ${dis}>↺ 연습 한 번 더</button></div>`;
    return `<div class="rrow"><button class="big next" data-a="rstart" ${dis}>↺ 다시 달리기</button>${stop}</div><div class="cnt"${LOCAL ? " hidden" : ""}>자동 지급: ${Object.entries(race.gain || {}).map(([t, g]) => `${esc(tableLabel(t))} +${g}`).join(" · ") || "없음"}</div><div class="rrow"><button class="big next" data-a="rrank" ${busy || race.showRank ? "disabled" : ""}>${race.showRank ? "등수 표시 중" : "🏆 등수 보기"}</button></div>`;
  }
  // 테이블 점수 카드(점수 화면 · PC 오른쪽 칸 공용)
  function scoreGridHTML() {
    const ts = tableList();
    return ts.length ? `<div class="sgrid">${ts.map((t) => `<div class="scard"><b>${esc(tableLabel(t))}</b><i>${scores[t] || 0}</i><div class="srow"><button class="ghost" data-a="sminus" data-t="${esc(t)}">−100</button><button class="big" data-a="splus" data-t="${esc(t)}">+100</button></div></div>`).join("")}</div>` : `<div class="empty">테이블 배정이 없어요.<br>⚙️ 설정에서 테이블을 먼저 정해 주세요.</div>`;
  }
  function topTable() { const e = Object.entries(scores).sort((a, b) => b[1] - a[1])[0]; return e ? `${tableLabel(e[0])} ${e[1]}점` : ""; }
  function raceWinner() { if (!race || race.phase !== "end") return []; const tot = race.totals || {}, pl = race.players || {}; const best = Object.keys(tot).sort((a, b) => tot[b] / (pl[b] || 1) - tot[a] / (pl[a] || 1))[0]; return best ? [best] : []; }
  function quizWinners() { if (!quiz) return []; const out = new Set(quiz.out || []), here = entries(); const ts = new Set(); for (const id of here.keys()) if (!out.has(id) && tableOf(id)) ts.add(tableOf(id)); return [...ts]; }
  // 우승 테이블에 +100 바로 주기(이미 준 판은 표시)
  const given = new Set();
  function winGive(ts, label) {
    if (!ts.length) return "";
    return `<div class="wgive"><small>${label}</small>${ts.map((t) => `<button class="${given.has(gkey(t)) ? "done" : ""}" data-a="wgive" data-t="${esc(t)}">${esc(tableLabel(t))} ${given.has(gkey(t)) ? "✓" : "+100"}</button>`).join("")}</div>`;
  }
  const gkey = (t) => `${race?.startAt || ""}|${quiz?.at || ""}|${cho?.idx ?? ""}${cho?.at || ""}|${t}`;
  // 📊 중간 점수판(정답 공개 뒤에만 · 누르면 켜고/끄기) · 🏁 여기서 끝내기(남은 문제가 있을 때만)
  function extraRow(p, g, more) {
    if (!g || (g.phase !== "ask" && g.phase !== "reveal")) return "";
    const board = g.phase === "reveal" ? `<button class="${g.board ? "on" : ""}" data-a="${p}board" ${busy ? "disabled" : ""}>${g.board ? "📊 점수판 닫기" : "📊 중간 점수판"}</button>` : "";
    const fin = more ? `<button class="fin" data-a="${p}finish" ${busy ? "disabled" : ""}>🏁 여기서 끝내기</button>` : "";
    return board || fin ? `<div class="rrow2">${board}${fin}</div>` : "";
  }
  function choRemoteHTML() {
    const stop = `<button class="ib red" data-a="cstop" ${busy ? "disabled" : ""} aria-label="끝내기">■</button>`;
    if (cho.phase === "ready") return `<div class="rrow"><button class="big next" data-a="cnext" ${busy ? "disabled" : ""}>Q1 ▶</button>${stop}</div>`;
    if (cho.phase === "end") return `<h3>초성 퀴즈 끝</h3><div class="rrow"><span style="flex:1"></span>${stop}</div>`;
    const sv = cho.solved || [], first = sv.find((x) => x.t);
    return `<h3>Q${cho.idx + 1}/${cho.total} · ${esc(cho.cho)} = ${esc(cho.answer || choQs[cho.idx]?.a || "")}</h3>${LOCAL ? "" : `<div class="cnt">맞힌 사람 ${sv.length}명${sv[0] ? ` · 1등 ${esc(ALL[sv[0].id]?.name || "")}` : ""}</div>`}
      <div class="rrow">${cho.phase === "ask" ? `<button class="big next" data-a="creveal" ${busy ? "disabled" : ""}>👁 정답</button>` : `<button class="big next" data-a="cnext" ${busy ? "disabled" : ""}>${cho.idx + 1 < cho.total ? `Q${cho.idx + 2} ▶` : "🏁"}</button>`}${stop}</div>${extraRow("c", cho, cho.idx + 1 < cho.total)}
      `;
  }
  function renderChoEdit() {
    el.innerHTML = `
      <div class="ctl-head"><b>🔤 초성 퀴즈 문제</b>${kbHint()}<button data-a="back">취소</button></div>
      <div class="ctl-body qe">
        ${cdraft.map((q, i) => `<div class="grow"><input type="text" class="gname" data-ca="${i}" maxlength="20" value="${esc(q.a)}" placeholder="정답 예) 송년회"><input type="text" class="gname" data-ch="${i}" maxlength="40" value="${esc(q.hint)}" placeholder="힌트(선택)"><button class="ib" data-a="cdel" data-i="${i}" aria-label="삭제">✕</button></div>`).join("")}
        <button class="ghost" data-a="cadd">＋ 문제 추가</button>
        <div class="msg">${esc(msg)}</div>
        <div class="cta-c"><button class="big" data-a="csave" ${busy ? "disabled" : ""}>저장</button></div>
      </div>`;
  }
  function renderScore() {
    el.innerHTML = `
      <div class="ctl-head"><b>🏆 테이블 점수</b>${el.classList.contains("pc") ? `<span class="kb"><kbd>Esc</kbd> 닫기</span>` : ""}<button data-a="back">닫기</button></div>
      <div class="ctl-body">
        ${scoreGridHTML()}
        <button class="ghost" data-a="sreset">점수 전부 0으로</button>
        <div class="msg">${esc(msg)}</div>
      </div>`;
  }
  function quizRemoteHTML() {
    const c = { O: 0, X: 0 }; Object.values(votes).forEach((v) => c[v]++);
    const q = quizQs[quiz.idx];
    const stop = `<button class="ib red" data-a="qstop" ${busy ? "disabled" : ""} aria-label="퀴즈 끝내기">■</button>`;
    if (quiz.phase === "ready") return `<div class="rrow"><button class="big next" data-a="qnext" ${busy ? "disabled" : ""}>Q1 ▶</button>${stop}</div>`;
    if (quiz.phase === "award") return `<h3>🏆 생존 테이블 +100 반영</h3><div class="cnt">${Object.keys(quiz.gain || {}).map((t) => esc(tableLabel(t))).join(" · ") || "살아남은 테이블 없음"}</div><div class="rrow"><button class="big next" data-a="qnext" ${busy ? "disabled" : ""}>등수 보기 ▶</button>${stop}</div>`;
    if (quiz.phase === "end") return `<h3>🏁 등수 화면</h3><div class="rrow">${stop}</div>`;
    return `<h3>Q${quiz.idx + 1}/${quizQs.length} · 정답 ${q ? q.a : "?"}</h3><div class="qq">${esc(quiz.q)}</div>${LOCAL ? "" : `<div class="cnt">⭕ ${c.O} · ❌ ${c.X}</div>`}
      <div class="rrow">${quiz.phase === "ask" ? `<button class="big next" data-a="qreveal" ${busy ? "disabled" : ""}>👁 정답</button>` : quiz.phase === "reveal" ? `<button class="big next" data-a="qnext" ${busy ? "disabled" : ""}>${quiz.idx + 1 < quizQs.length ? `Q${quiz.idx + 2} ▶` : LOCAL ? "🏁 등수 보기" : "🏆 생존 점수"}</button>${LOCAL ? "" : quiz.void ? `<button class="big" data-a="qunvoid" ${busy ? "disabled" : ""}>↩ 무효 취소</button>` : `<button class="big" data-a="qvoid" ${busy ? "disabled" : ""}>🚫 무효</button>`}` : ""}${stop}</div>${quiz.phase === "reveal" && quiz.void ? `<div class="cnt">🚫 이번 문제 무효 — 아무도 탈락하지 않았어요</div>` : ""}${extraRow("q", quiz, quiz.idx + 1 < quizQs.length)}`;
  }
  function syncRemoteHTML() {
    const stop = `<button class="ib red" data-a="sstop" ${busy ? "disabled" : ""} aria-label="끝내기">■</button>`;
    if (sync.phase === "ready") return `<div class="rrow"><button class="big next" data-a="snext" ${busy ? "disabled" : ""}>Q1 ▶</button>${stop}</div>`;
    if (sync.phase === "end") { const sc = sync.scores || [], avg = sc.length ? Math.round(sc.reduce((a, b) => a + b, 0) / sc.length) : 0; return `<h3>최종 싱크로율 ${avg}%</h3><div class="rrow"><span style="flex:1"></span>${stop}</div>`; }
    const c = sync.opts.map(() => 0); Object.values(svotes).forEach((v) => { if (c[v] !== undefined) c[v]++; });
    const B = sync.phase !== "reveal" ? [] : Array.isArray(sync.bests) ? sync.bests : sync.best >= 0 && sync.counts?.[sync.best] ? [sync.best] : []; // 정답(동점이면 여럿)에 ★
    return `<h3>Q${sync.idx + 1}/${sync.total}${sync.phase === "reveal" ? ` · ${sync.rate}%${B.length > 1 ? ` · 동점 ${B.length}개` : ""}` : ""}</h3><div class="qq">${esc(sync.q)}</div><div class="cnt">${LOCAL ? sync.opts.map((o) => esc(o)).join(" · ") : sync.opts.map((o, i) => `${B.includes(i) ? "★" : ""}${esc(o)} ${c[i]}`).join(" · ")}</div>
      <div class="rrow">${sync.phase === "ask" ? `<button class="big next" data-a="sreveal" ${busy ? "disabled" : ""}>👁 공개</button>` : `<button class="big next" data-a="snext" ${busy ? "disabled" : ""}>${sync.idx + 1 < sync.total ? `Q${sync.idx + 2} ▶` : "🏁"}</button>`}${stop}</div>${extraRow("s", sync, sync.idx + 1 < sync.total)}`;
  }
  function renderSyncEdit() {
    el.innerHTML = `
      <div class="ctl-head"><b>🔗 싱크로율 질문</b>${kbHint()}<button data-a="back">취소</button></div>
      <div class="ctl-body qe">
        ${sdraft.map((q, i) => `<div class="card"><label class="f">Q${i + 1}<textarea data-sq="${i}" maxlength="80" placeholder="예) 회식 2차는?">${esc(q.q)}</textarea></label>
          <div class="sopts">${[0, 1, 2, 3].map((k) => `<input type="text" data-so="${i}" data-k="${k}" maxlength="30" value="${esc(q.opts[k] || "")}" placeholder="${k < 2 ? `보기 ${k + 1}` : `보기 ${k + 1} (선택)`}">`).join("")}</div>
          <div class="row"><button class="ghost" data-a="sdel" data-i="${i}">삭제</button></div></div>`).join("")}
        <button class="ghost" data-a="sadd">＋ 질문 추가</button>
        <div class="msg">${esc(msg)}</div>
        <div class="cta-c"><button class="big" data-a="ssave" ${busy ? "disabled" : ""}>저장</button></div>
      </div>`;
  }
  function renderQuiz() {
    el.innerHTML = `
      <div class="ctl-head"><b>OX 퀴즈 문제</b>${kbHint()}<button data-a="back">취소</button></div>
      <div class="ctl-body qe">
        ${qdraft.map((q, i) => `<div class="card"><label class="f">Q${i + 1}<textarea data-q="${i}" maxlength="120" placeholder="예) 우리 회사 창립일은 3월이다">${esc(q.q)}</textarea></label>
          <label class="f">해설 <small style="color:#7a7090">정답 공개 때 보여 줌(선택)</small><textarea data-qe="${i}" maxlength="200" rows="2" placeholder="예) 1973년 제록스 연구소에서…">${esc(q.exp || "")}</textarea></label>
          <div class="row"><div class="seg" style="flex:2"><button data-a="qans" data-i="${i}" data-v="O" class="${q.a === "O" ? "on" : ""}">정답 ⭕</button><button data-a="qans" data-i="${i}" data-v="X" class="${q.a === "X" ? "on" : ""}">정답 ❌</button></div><button class="ghost" data-a="qdel" data-i="${i}">삭제</button></div></div>`).join("")}
        <button class="ghost" data-a="qadd">＋ 문제 추가</button>
        <div class="msg">${esc(msg)}</div>
        <div class="cta-c"><button class="big" data-a="qsave" ${busy ? "disabled" : ""}>저장</button></div>
      </div>`;
  }
  function remoteHTML(m) {
    if (m.kind === "gift") {
      const gm = menus.find((x) => x.sid === m.sid) || m, op = new Set(gm.opened || []), gs = (gm.gifts || []).filter((g) => typeof g === "object");
      const sp = gm.special, st = show?.step || 0;
      if (sp && st > 0) return `<div class="remote">
        <h3>● ${esc(m.name)} · ⭐ 특별 보상</h3>
        <div class="steps"><div class="done">선물</div><div class="${st === 1 ? "cur" : "done"}">미스터리 박스</div><div class="${st === 2 ? "cur" : ""}">공개 · ${esc(sp.name)}</div></div>
        <div class="rrow"><button class="ib" data-a="prev" ${busy ? "disabled" : ""} aria-label="이전">◀</button>
          ${st === 1 ? `<button class="big next spx" data-a="next" ${busy ? "disabled" : ""}>▶ 공개</button>` : `<span style="flex:1"></span>`}
          <button class="ib red" data-a="stop" ${busy ? "disabled" : ""} aria-label="끝내기">■</button></div>
      </div>`;
      return `<div class="remote">
        <h3>● ${esc(m.name)} <small style="font-size:12px;color:#9a90b0">${op.size}/${gs.length}</small></h3>
        <div class="gnum">${gs.map((g) => op.has(g.n) ? `<button disabled><b>${g.n}</b><small>${esc(g.name)}</small></button>` : `<button data-a="gopen" data-n="${g.n}" ${busy ? "disabled" : ""}><b>${g.n}</b></button>`).join("")}</div>
        ${sp ? `<div class="rrow"><button class="big next spx" data-a="gsp" data-left="${gs.length - op.size}" ${busy ? "disabled" : ""}>▶ 특별 보상 · 미스터리 박스</button></div>` : ""}
        <div class="rrow"><button class="ib" data-a="greset" ${busy ? "disabled" : ""} aria-label="전부 닫기">↺</button><span style="flex:1"></span><button class="ib red" data-a="stop" ${busy ? "disabled" : ""} aria-label="끝내기">■</button></div>
      </div>`;
    }
    const sk = skipWho(show), st = sk ? (show.step >= 2 ? 1 : 0) : show.step, STEPS = sk ? STEPS_MERIT_INTRO : stepsOf(m.kind), last = STEPS.length - 1;
    return `<div class="remote">
      <h3>● ${esc(m.name)}</h3>
      <div class="steps">${STEPS.map(([t], i) => `<div class="${i < st ? "done" : i === st ? "cur" : ""}">${t}</div>`).join("")}</div>
      <div class="rrow"><button class="ib" data-a="prev" ${st === 0 || busy ? "disabled" : ""} aria-label="이전">◀</button>
        ${st < last ? `<button class="big next" data-a="next" ${busy ? "disabled" : ""}>▶ ${STEPS[st + 1][0]}</button>` : m.kind === "merit" ? `<button class="big next" data-a="again" ${busy ? "disabled" : ""}>🎉</button>` : `<span style="flex:1"></span>`}
        <button class="ib red" data-a="stop" ${busy ? "disabled" : ""} aria-label="끝내기">■</button></div>
    </div>`;
  }

  // 체크·검색·정렬은 목록 부분만 바꿔서 화면이 위로 튀지 않게 한다
  function listHTML() {
    const here = entries();
    let ids = ALL.filter((d) => !d.gone).map((d) => d.id);
    if (query) ids = ids.filter((id) => ALL[id].name.includes(query));
    ids = sortedByName(ids);
    if (sortMode === "here") ids = [...ids.filter((id) => here.has(id)), ...ids.filter((id) => !here.has(id))];
    if (draft.kind === "upleaders") {
      const rv = new Set(draft.rivals);
      return ids.map((id) => `<label class="${draft.winner === id || rv.has(id) ? "on" : ""}" data-row="${id}"><img src="${avatarURL(id, 2, true)}" alt=""><span class="nm">${esc(ALL[id].name)}${ALL[id].rank ? `<small>${ALL[id].rank}</small>` : ""}${here.has(id) ? ` <span class="in">입장</span>` : ""}</span><span class="roles"><button type="button" class="riv ${rv.has(id) ? "on" : ""}" data-a="riv" data-id="${id}">🙋 후보</button></span></label>`).join("") || `<div class="empty">'${esc(query)}' 이름이 없어요</div>`;
    }
    const pickedSet = new Set(draft.people);
    return ids.map((id) => `<label class="${pickedSet.has(id) ? "on" : ""}"><input type="checkbox" data-id="${id}" ${pickedSet.has(id) ? "checked" : ""}><img src="${avatarURL(id, 2, true)}" alt=""><span class="nm">${esc(ALL[id].name)}${ALL[id].rank ? `<small>${ALL[id].rank}</small>` : ""}</span>${here.has(id) ? `<span class="in">입장</span>` : ""}</label>`).join("") || `<div class="empty">'${esc(query)}' 이름이 없어요</div>`;
  }
  const pickedHTML = () => draft.kind === "upleaders"
    ? `<span class="none">🙋 후보 ${[draft.winner, ...draft.rivals].filter((x) => x >= 0).length}/8 ${[draft.winner, ...draft.rivals].filter((x) => x >= 0).map((id) => esc(ALL[id].name)).join(", ")}</span>`
    : (draft.people.length ? draft.people.map((id) => `<button data-a="unpick" data-id="${id}">${esc(ALL[id].name)} ✕</button>`).join("") : `<span class="none">아래에서 체크해 주세요</span>`);
  function refreshPicked() { el.querySelector(".picked").innerHTML = pickedHTML(); const c = el.querySelector(".pcnt"); if (c) c.textContent = draft.people.length; }
  function refreshList() { el.querySelector(".plist").innerHTML = listHTML(); }
  function renderEdit() {
    const ppl = draft.kind === "upleaders" ? peopleBox("🙋 후보 (최대 8명)") : draft.kind === "merit" || draft.kind === "longsvc" || draft.kind === "special" ? peopleBox(`<span>수상자 <span class="pcnt">${draft.people.length}</span>명</span>`) : "";
    el.innerHTML = `
      <div class="ctl-head"><b>${draft.sid ? "메뉴 수정" : "새 메뉴"}</b>${kbHint()}<button data-a="back">취소</button></div>
      <div class="ctl-body ed-b">
        <div class="ed"><div class="ed-l">
        <div class="ktabs"><button data-a="kind" data-v="merit" class="m ${draft.kind === "merit" ? "on" : ""}">🏅 공로상</button><button data-a="kind" data-v="special" class="${draft.kind === "special" ? "on" : ""}">⭐ 특별상</button><button data-a="kind" data-v="upleaders" class="${draft.kind === "upleaders" ? "on" : ""}">🏆 유플리더스</button><button data-a="kind" data-v="cover" class="${draft.kind === "cover" ? "on" : ""}">📜 표지</button><button data-a="kind" data-v="longsvc" class="${draft.kind === "longsvc" ? "on" : ""}">🎖 장기근속</button><button data-a="kind" data-v="gift" class="${draft.kind === "gift" ? "on" : ""}">🎁 선물</button><button data-a="kind" data-v="credits" class="${draft.kind === "credits" ? "on" : ""}">🎬 엔딩</button><button data-a="kind" data-v="ranking" class="${draft.kind === "ranking" ? "on" : ""}">🥇 최종 순위</button></div>
        ${draft.kind === "upleaders" ? uplFormHTML() : draft.kind === "cover" ? coverFormHTML() : draft.kind === "ranking" ? rankingFormHTML() : draft.kind === "gift" ? giftFormHTML() : draft.kind === "longsvc" ? longFormHTML() : draft.kind === "special" ? specialFormHTML() : draft.kind === "credits" ? creditsFormHTML() : meritFormHTML()}
        </div>${ppl ? `<div class="ed-r">${ppl}</div>` : ""}</div>
        <div class="msg">${esc(msg)}</div>
        <div class="cta-c">${draft.sid ? `<button class="ghost del" data-a="del" data-sid="${draft.sid}" ${busy ? "disabled" : ""}>🗑 삭제</button>` : ""}<button class="big" data-a="save" ${busy ? "disabled" : ""}>저장</button></div>
      </div>`;
  }
  const prizeHTML = () => `<div class="f" style="display:flex;flex-direction:column;gap:6px;font-size:13px;color:#c9c0dc">상금 <small style="color:#7a7090">체크하면 무대에 상금이 나와요</small>
          <div class="prize"><input type="checkbox" data-f="prizeOn" ${draft.prizeOn ? "checked" : ""}><input type="text" data-f="prize" maxlength="24" value="${esc(draft.prize)}" placeholder="예) 300,000원" ${draft.prizeOn ? "" : "disabled"}></div></div>`;
  const peopleBox = (label) => `<div class="f" style="display:flex;flex-direction:column;gap:8px;font-size:13px;color:#c9c0dc">${label}
          <input type="search" data-f="q" value="${esc(query)}" placeholder="이름 검색">
          <div class="seg"><button data-a="sort" data-v="here" class="${sortMode === "here" ? "on" : ""}">입장한 사람 먼저</button><button data-a="sort" data-v="abc" class="${sortMode === "abc" ? "on" : ""}">가나다순</button></div>
          <div class="plist">${listHTML()}</div>
          <div class="picked">${pickedHTML()}</div>
        </div>`;
  function uplFormHTML() {
    return `
        <div class="f" style="display:flex;flex-direction:column;gap:6px;font-size:13px;color:#c9c0dc">상 고르기 <small style="color:#7a7090">고르면 이름·상금이 채워져요(바꿔도 돼요)</small>
          <div class="awards">${UPL_AWARDS.map(([k, n, p]) => `<button data-a="award" data-v="${k}" class="${draft.award === k ? "on" : ""}">${n}<small>${p}</small></button>`).join("")}</div></div>
        <label class="f">상 이름<input type="text" data-f="title" maxlength="40" value="${esc(draft.title)}" placeholder="예) 올해의 루키"></label>
        <label class="f">메뉴명<input type="text" data-f="name" maxlength="30" value="${esc(draft.name)}" placeholder="비우면 상 이름과 같게"></label>
        <label class="f">① 상 설명 (어떤 사람에게 주는 상인지)<textarea data-f="desc" maxlength="300" placeholder="예) 올해의 루키상은 올해 입사한 유플리더 중…">${esc(draft.desc)}</textarea></label>
        ${prizeHTML()}
        <label class="f">③ 인용구 (큰 글씨)<textarea data-f="descTitle" maxlength="80" rows="2" placeholder='예) "세상을 보는 데는 두 가지 방법이 있습니다…"'>${esc(draft.descTitle)}</textarea></label>
        <label class="f">③ 마무리 문구 (작은 글씨)<textarea data-f="quote" maxlength="160" placeholder="예) 유플리더들과의 새로운 만남에서 보여주신 배려와…">${esc(draft.quote)}</textarea></label>`;
  }
  function longFormHTML() {
    return `
        <label class="f">상 이름<input type="text" data-f="title" maxlength="40" value="${esc(draft.title || "장기근속상")}" placeholder="장기근속상"></label>
        <label class="f">근속 연수<input type="text" data-f="years" maxlength="12" value="${esc(draft.years || "")}" placeholder="예) 3년"></label>
        <label class="f">금액<input type="text" data-f="prize" maxlength="24" inputmode="numeric" value="${esc(draft.prize || "")}" placeholder="예) 1,000,000원"></label>
        <label class="f">③ 설명 타이틀<textarea data-f="descTitle" maxlength="80" rows="2" placeholder='예) "세상을 보는 데는 두 가지 방법이 있습니다…"'>${esc(draft.descTitle || "")}</textarea></label>
        <label class="f">③ 설명<textarea data-f="desc" maxlength="300" placeholder="예) 함께해 온 시간에 감사의 마음을 담아…">${esc(draft.desc || "")}</textarea></label>
        <label class="f">메뉴명<input type="text" data-f="name" maxlength="30" value="${esc(draft.name)}" placeholder="비우면 '상 이름 근속 연수'"></label>`;
  }
  function giftFormHTML() {
    const rows = draft.giftRows || [], sp = draft.spRow || (draft.spRow = { name: "", src: "" });
    return `
        <label class="f">제목<input type="text" data-f="title" maxlength="40" value="${esc(draft.title)}" placeholder="LUCKY DRAW"></label>
        <div class="grows">${rows.map((r, i) => `<div class="grow">
          <input type="number" class="gn" data-gi="${i}" data-gk="n" value="${r.n}" min="1" max="999" inputmode="numeric">
          <label class="gimg">${r.src ? `<img alt="" src="${r.src}">` : "📷"}<input type="file" accept="image/*" data-gi="${i}" data-gk="img" hidden></label>
          <input type="text" class="gname" data-gi="${i}" data-gk="name" value="${esc(r.name)}" maxlength="30" placeholder="선물명">
          <button class="ib" data-a="gdel" data-i="${i}" aria-label="삭제">✕</button></div>`).join("")}</div>
        <button class="ghost" data-a="gadd">＋ 선물</button>
        <div class="gsp"><b>⭐ 특별 보상 <small>번호 뽑기를 다 한 뒤 '다음' → 미스터리 박스 → '공개'</small></b>
          <div class="grow"><span class="gn sp">★</span>
          <label class="gimg">${sp.src ? `<img alt="" src="${sp.src}">` : "📷"}<input type="file" accept="image/*" data-gi="sp" data-gk="img" hidden></label>
          <input type="text" class="gname" data-gs="name" value="${esc(sp.name)}" maxlength="30" placeholder="예) 아이패드 에어 11 (비우면 없음)"></div></div>
        <label class="gads"><input type="checkbox" data-f="ads" ${draft.ads === false ? "" : "checked"}> 📺 한 개씩 열 때 상품 광고 애니메이션(약 7초)</label>
        <label class="f">메뉴명<input type="text" data-f="name" maxlength="30" value="${esc(draft.name)}" placeholder="비우면 제목"></label>`;
  }
  // 🥇 최종 순위: 테이블 게임 점수로 자동(제목만 정한다)
  function rankingFormHTML() {
    return `
        <p class="f" style="color:#9a90b0;font-size:13px;line-height:1.6">테이블 점수(게임 합계)로 순위가 자동으로 정해져요.<br>① 시상식 무대 + 빈 시상대 → ② 공개: 3·2·1등 테이블 팀원이 차례로 시상대에 오르고 4등부터는 아래 격자</p>
        <label class="f">제목<input type="text" data-f="title" maxlength="40" value="${esc(draft.title)}" placeholder="최종 순위"></label>
        <label class="f">메뉴명<input type="text" data-f="name" maxlength="30" value="${esc(draft.name)}" placeholder="비우면 자동"></label>`;
  }
  function coverFormHTML() {
    return `
        <div class="f">빠른 선택<div class="awards">${COVERS.map((n) => `<button data-a="cover" data-v="${esc(n)}" class="${draft.title === n ? "on" : ""}">${esc(n)}</button>`).join("")}</div></div>
        <label class="f">제목<input type="text" data-f="title" maxlength="40" value="${esc(draft.title)}" placeholder="예) 장기근속상"></label>
        <label class="f">메뉴명<input type="text" data-f="name" maxlength="30" value="${esc(draft.name)}" placeholder="비우면 자동"></label>`;
  }
  // 🎬 엔딩 크레딧: 수상자·전 직원 이름은 자동(시상 메뉴·명단에서). 첫 화면 제목과 마지막 새 게임 타이틀만 정한다
  function creditsFormHTML() {
    return `
        <p class="f" style="margin:0;font-size:13px;line-height:1.6;color:#9a90b0">① 상영: 시상(등록된 상·수상자) → SPECIAL THANKS(경영전략실) → THANK YOU 순서로 올라가요.<br>② 타이틀: NEW GAME 자물쇠가 풀려요. ③ NEW GAME: 대표님이 누르는 순간 → 새 게임 타이틀.</p>
        <label class="f">첫 화면 제목<input type="text" data-f="title" maxlength="40" value="${esc(draft.title)}" placeholder="1회차 CLEAR"></label>
        <label class="f">새 게임 타이틀 <small style="color:#7a7090">③ 마지막 화면 큰 글씨. 비우면 2027</small><input type="text" data-f="sub" maxlength="24" value="${esc(draft.sub)}" placeholder="예) AX GAME CHANGER"></label>
        <label class="f">메뉴명<input type="text" data-f="name" maxlength="30" value="${esc(draft.name)}" placeholder="비우면 엔딩 크레딧"></label>`;
  }
  // ⭐ 특별상: 애니메이션이 상 이름 → 문구(한 줄씩 장면에 맞춰) → 수상자·상 이름 공개 순서로 보여 준다
  function specialFormHTML() {
    return `
        <label class="f">애니메이션<select data-f="intro" style="font:inherit;font-size:15px;padding:10px;background:#15101f;color:#f4eefc;border:2px solid #4a3f6a"><option value="">없음</option>${Object.entries(INTROS).filter(([, v]) => v.kind === "special").map(([k, v]) => `<option value="${k}" ${draft.intro === k ? "selected" : ""}>${esc(v.label)}</option>`).join("")}</select></label>
        <label class="f">상 이름<input type="text" data-f="title" maxlength="40" value="${esc(draft.title)}" placeholder="예) 도시 횡단 여행자상"></label>
        <label class="f">문구 <small style="color:#7a7090">폰 축하 화면에 보여요. 수상자는 애니메이션 마지막에 공개돼요</small><textarea data-f="desc" maxlength="300" rows="4" placeholder="예) 이분의 하루는 출근이 아니라 여행으로 시작됩니다.">${esc(draft.desc)}</textarea></label>
        <label class="f">메뉴명<input type="text" data-f="name" maxlength="30" value="${esc(draft.name)}" placeholder="비우면 상 이름과 같게"></label>`;
  }
  function meritFormHTML() {
    return `
        <label class="f">시작 애니메이션 <small style="color:#7a7090">커튼 열리기 전 3~5초</small><select data-f="intro" style="font:inherit;font-size:15px;padding:10px;background:#15101f;color:#f4eefc;border:2px solid #4a3f6a"><option value="">없음</option>${Object.entries(INTROS).filter(([, v]) => v.kind !== "special").map(([k, v]) => `<option value="${k}" ${draft.intro === k ? "selected" : ""}>${esc(v.label)}</option>`).join("")}</select></label>
        <label class="f">상 이름<input type="text" data-f="title" maxlength="40" value="${esc(draft.title)}" placeholder="예) 이어달리기상"></label>
        <label class="f">프로젝트 이름<input type="text" data-f="sub" maxlength="60" value="${esc(draft.sub)}" placeholder="예) KB국민은행 UX 운영팀"></label>
        <label class="f">상 설명 타이틀<textarea data-f="descTitle" maxlength="80" rows="2" placeholder="예) 4년을 쉬지 않고 이어 달린 팀">${esc(draft.descTitle)}</textarea></label>
        <label class="f">상 설명<textarea data-f="desc" maxlength="300" placeholder="예) 담당자가 바뀌어도 바통을 놓치지 않고…">${esc(draft.desc)}</textarea></label>
        <label class="f">메뉴명<input type="text" data-f="name" maxlength="30" value="${esc(draft.name)}" placeholder="비우면 상 이름과 같게"></label>`;
  }

  // 입력값은 렌더 없이 draft에 반영(키보드가 닫히지 않게)
  // ⋮⋮ 손잡이를 끌어 순서 바꾸기(메뉴 .mi / 게임 .bi): 집어 든 카드는 떠서 따라오고 나머지는 미끄러져 비켜 준다
  el.addEventListener("pointerdown", (e) => {
    const h = e.target.closest(".drag"); if (!h || view !== "list") return;
    const item = h.closest("[data-tok]");
    const list = [...item.parentElement.querySelectorAll(":scope > [data-tok]")];
    e.preventDefault();
    const from = list.indexOf(item), rects = list.map((x) => x.getBoundingClientRect());
    const gapPx = list.length > 1 ? Math.max(0, rects[1].top - rects[0].bottom) : 8, step = rects[from].height + gapPx;
    const y0 = e.clientY; let to = from;
    item.classList.add("dragging");
    list.forEach((x) => { if (x !== item) x.style.transition = "transform .22s cubic-bezier(.2,.8,.2,1)"; });
    const move = (ev) => {
      const dy = ev.clientY - y0, cy = rects[from].top + rects[from].height / 2 + dy;
      item.style.transform = `translateY(${dy}px) scale(1.03)`;
      to = rects.filter((r, i) => i !== from && cy > r.top + r.height / 2).length; // 내 위에 남는 카드 수 = 새 자리
      list.forEach((x, i) => { if (x === item) return; const sh = from < to && i > from && i <= to ? -step : from > to && i >= to && i < from ? step : 0; x.style.transform = sh ? `translateY(${sh}px)` : ""; });
    };
    const up = async () => {
      removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", up);
      const target = to > from ? rects[to].bottom - rects[from].bottom : rects[to].top - rects[from].top;
      item.style.transition = "transform .2s cubic-bezier(.2,.8,.2,1)"; item.style.transform = `translateY(${target}px) scale(1)`;
      await new Promise((r) => setTimeout(r, 210));
      item.classList.remove("dragging");
      list.forEach((x) => { x.style.transition = "none"; x.style.transform = ""; });
      if (to === from || to < 0) return;
      const ord = list.map((x) => x.dataset.tok); ord.splice(to, 0, ord.splice(from, 1)[0]); gameOrder = ord; render();
      try { await call("/api/menu/gameorder", { order: ord }); } catch { msg = "순서를 저장하지 못했어요."; render(); }
    };
    addEventListener("pointermove", move); addEventListener("pointerup", up); addEventListener("pointercancel", up);
  });
  el.addEventListener("input", (e) => {
    if (cdraft && e.target.dataset.ca !== undefined) { cdraft[+e.target.dataset.ca].a = e.target.value; return; }
    if (cdraft && e.target.dataset.ch !== undefined) { cdraft[+e.target.dataset.ch].hint = e.target.value; return; }
    if (sdraft && e.target.dataset.sq !== undefined) { sdraft[+e.target.dataset.sq].q = e.target.value; return; }
    if (sdraft && e.target.dataset.so !== undefined) { sdraft[+e.target.dataset.so].opts[+e.target.dataset.k] = e.target.value; return; }
    if (e.target.dataset.gs !== undefined && draft?.spRow) { draft.spRow.name = e.target.value; return; }
    if (e.target.dataset.f === "ads" && draft) { draft.ads = e.target.checked; return; }
    if (e.target.dataset.gi !== undefined && draft?.giftRows && e.target.dataset.gi !== "sp") { const r = draft.giftRows[+e.target.dataset.gi], k = e.target.dataset.gk; if (k === "n") r.n = parseInt(e.target.value, 10) || ""; if (k === "name") r.name = e.target.value; return; }
    if (e.target.dataset.q !== undefined && qdraft) { qdraft[+e.target.dataset.q].q = e.target.value; return; }
    if (e.target.dataset.qe !== undefined && qdraft) { qdraft[+e.target.dataset.qe].exp = e.target.value; return; }
    const f = e.target.dataset.f; if (!f || !draft) return;
    if (f === "q") { query = e.target.value.trim(); refreshList(); el.querySelector(".plist").scrollTop = 0; return; }
    if (f === "prizeOn") { draft.prizeOn = e.target.checked; const t = el.querySelector("[data-f=prize]"); t.disabled = !draft.prizeOn; if (draft.prizeOn) t.focus(); return; }
    draft[f] = e.target.value;
  });
  el.addEventListener("change", async (e) => {
    if (e.target.dataset.gk === "img" && e.target.files?.[0]) {
      const r = e.target.dataset.gi === "sp" ? draft.spRow : draft.giftRows[+e.target.dataset.gi];
      try { r.imgData = await shrinkImage(e.target.files[0]); r.src = r.imgData; } catch { alert("이미지를 읽지 못했어요."); }
      const sc = el.querySelector(".ctl-body").scrollTop; renderEdit(); el.querySelector(".ctl-body").scrollTop = sc; return;
    }
    if (e.target.dataset.f === "prizeOn" || e.target.dataset.f === "ads") return;
    const id = e.target.dataset.id; if (id === undefined || e.target.type !== "checkbox") return;
    const n = +id;
    draft.people = e.target.checked ? [...draft.people, n] : draft.people.filter((x) => x !== n);
    e.target.closest("label")?.classList.toggle("on", e.target.checked);
    refreshPicked();
  });
  el.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-a]"); if (!b || b.disabled) return;
    const a = b.dataset.a, sid = +b.dataset.sid;
    if (a === "close") return close();
    if (a === "new") { draft = { sid: 0, kind: "merit", name: "", title: "", sub: "", people: [], prizeOn: false, prize: "", award: "", desc: "", descTitle: "", quote: "", intro: "", years: "", winner: -1, rivals: [] }; query = ""; msg = ""; view = "edit"; return render(); }
    if (a === "edit") { const m = menus.find((x) => x.sid === sid); draft = { ...{ sid: 0, kind: "merit", name: "", title: "", sub: "", people: [], prizeOn: false, prize: "", award: "", desc: "", descTitle: "", quote: "", winner: -1, rivals: [] }, ...m, people: [...m.people], rivals: [...(m.rivals || [])], giftRows: m.kind === "gift" ? (m.gifts || []).filter((g) => typeof g === "object").map((g) => ({ n: g.n, name: g.name, src: giftImg(m.sid, g), keep: !!g.v })) : undefined, spRow: m.kind === "gift" ? (m.special ? { name: m.special.name, src: giftImg(m.sid, { n: 0, v: m.special.v }), keep: !!m.special.v } : { name: "", src: "" }) : undefined }; query = ""; msg = ""; view = "edit"; return render(); }
    if (a === "back") { view = "list"; msg = ""; sdraft = null; cdraft = null; return render(); }
    if (a === "qedit") { qdraft = quizQs.length ? quizQs.map((q) => ({ ...q })) : [{ q: "", a: "O" }]; msg = ""; view = "quiz"; return render(); }
    if (a === "qadd") { qdraft.push({ q: "", a: "O" }); renderQuiz(); el.querySelector(".ctl-body").scrollTop = 1e6; return; }
    if (a === "qdel") { qdraft.splice(+b.dataset.i, 1); const sc = el.querySelector(".ctl-body").scrollTop; renderQuiz(); el.querySelector(".ctl-body").scrollTop = sc; return; }
    if (a === "qans") { qdraft[+b.dataset.i].a = b.dataset.v; b.parentElement.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b)); return; }
    if (a === "qsave") {
      busy = true; msg = "저장 중…"; renderQuiz();
      try { const r = await call("/api/quiz/save", { questions: qdraft }); quizQs = r.quizQs; view = "list"; msg = `문제 ${quizQs.length}개 저장했어요 ✓`; } catch (err) { msg = err.message === "forbidden" ? "" : "저장에 실패했어요."; }
      busy = false; return render();
    }
    const qctl = async (action, extra = {}) => {
      if (action === "stop" && !confirm("퀴즈를 끝내고 광장으로 돌아갈까요?")) return;
      busy = true; render();
      try { const r = await call("/api/quiz/ctl", { action, ...extra }); quiz = r.quiz; if (action !== "reveal" && action !== "board") votes = {}; msg = ""; } catch (err) { msg = err.message === "forbidden" ? "" : "광장에 보내지 못했어요."; }
      setTimeout(() => { busy = false; render(); }, 900); render();
    };
    if (a === "sedit") { sdraft = syncQs.length ? syncQs.map((q) => ({ q: q.q, opts: [...q.opts] })) : [{ q: "", opts: ["", ""] }]; msg = ""; view = "sync"; return render(); }
    if (a === "sadd") { sdraft.push({ q: "", opts: ["", ""] }); renderSyncEdit(); el.querySelector(".ctl-body").scrollTop = 1e6; return; }
    if (a === "sdel") { sdraft.splice(+b.dataset.i, 1); const sc = el.querySelector(".ctl-body").scrollTop; renderSyncEdit(); el.querySelector(".ctl-body").scrollTop = sc; return; }
    if (a === "ssave") {
      const qs = sdraft.map((q) => ({ q: q.q.trim(), opts: q.opts.map((o) => (o || "").trim()).filter(Boolean) })).filter((q) => q.q);
      if (qs.some((q) => q.opts.length < 2)) { msg = "질문마다 보기를 2개 이상 적어 주세요."; return renderSyncEdit(); }
      busy = true; msg = "저장 중…"; renderSyncEdit();
      try { const r = await call("/api/sync/save", { questions: qs }); syncQs = r.syncQs; view = "list"; sdraft = null; msg = `질문 ${syncQs.length}개 저장했어요 ✓`; } catch (err) { msg = err.message === "forbidden" ? "" : "저장에 실패했어요."; }
      busy = false; return render();
    }
    const sctl = async (action, extra = {}) => {
      if (action === "stop" && !confirm("싱크로율 테스트를 끝낼까요?")) return;
      busy = true; render();
      try {
        const r = await call("/api/sync/ctl", { action, ...extra }); sync = r.sync; msg = "";
        if (action === "reveal" && sync?.phase === "reveal") { const n = Object.keys(sync.gain || {}).length, nb = (sync.bests || []).length; const sum = Object.values(sync.gain || {}).reduce((a, b) => a + b, 0); msg = n ? `✓ ${nb > 1 ? `동점 정답 ${nb}개 · ` : ""}${n}개 테이블 · 정답 1명당 +100 · 합계 +${sum}점 반영` : nb ? "정답을 고른 사람이 테이블에 없어요" : "아무도 고르지 않았어요"; }
        if (action !== "reveal" && action !== "board") svotes = {};
      } catch (err) { msg = err.message === "forbidden" ? "" : "광장에 보내지 못했어요."; }
      setTimeout(() => { busy = false; render(); }, 900); render();
    };
    const rctl = async (action, extra = {}) => {
      if (action === "stop" && !confirm("달리기를 끝내고 광장으로 돌아갈까요?")) return;
      busy = true; render();
      try { const r = await call("/api/race/ctl", { action, ...extra }); race = r.race; msg = ""; } catch (err) { msg = err.message === "forbidden" ? "" : "광장에 보내지 못했어요."; }
      setTimeout(() => { busy = false; render(); }, 900); render();
    };
    const addScore = async (tables, delta) => { try { const r = await call("/api/admin/score", { tables, delta }); scores = r.scores; } catch { msg = "점수를 저장하지 못했어요."; } };
    if (a === "score") { msg = ""; view = "score"; return render(); }
    if (a === "splus" || a === "sminus") { await addScore([b.dataset.t], a === "splus" ? 100 : -100); return view === "score" ? renderScore() : render(); }
    if (a === "sreset") { if (!confirm("모든 테이블 점수를 0으로 할까요?")) return; try { const r = await call("/api/admin/score", { reset: true }); scores = r.scores; } catch {} return view === "score" ? renderScore() : render(); }
    if (a === "wgive") { const t = b.dataset.t, k = gkey(t); if (given.has(k)) { if (!confirm(`${tableLabel(t)}에 이미 줬어요. 한 번 더 줄까요?`)) return; } await addScore([t], 100); given.add(k); return render(); }
    if (a === "cedit") { cdraft = choQs.length ? choQs.map((q) => ({ ...q })) : [{ a: "", hint: "" }]; msg = ""; view = "cho"; return render(); }
    if (a === "cadd") { cdraft.push({ a: "", hint: "" }); renderChoEdit(); el.querySelector(".ctl-body").scrollTop = 1e6; return; }
    if (a === "cdel") { cdraft.splice(+b.dataset.i, 1); renderChoEdit(); return; }
    if (a === "csave") {
      busy = true; msg = "저장 중…"; renderChoEdit();
      try { const r = await call("/api/cho/save", { questions: cdraft.map((q) => ({ a: q.a.trim(), hint: q.hint.trim() })).filter((q) => q.a) }); choQs = r.choQs; view = "list"; cdraft = null; msg = `문제 ${choQs.length}개 저장했어요 ✓`; } catch (err) { msg = err.message === "forbidden" ? "" : "저장에 실패했어요."; }
      busy = false; return render();
    }
    const cctl = async (action, extra = {}) => {
      if (action === "stop" && !confirm("초성 퀴즈를 끝낼까요?")) return;
      busy = true; render();
      try { const r = await call("/api/cho/ctl", { action, ...extra }); cho = r.cho; msg = ""; } catch (err) { msg = err.message === "forbidden" ? "" : "광장에 보내지 못했어요."; }
      setTimeout(() => { busy = false; render(); }, 900); render();
    };
    if (a === "cstart") return cctl("start");
    if (a === "creveal") return cctl("reveal");
    if (a === "cnext") return cctl("next");
    if (a === "cstop") return cctl("stop");
    // 📊 중간 점수판 켜기/끄기 · 🏁 여기서 끝내기(확인창)
    const FIN = (what, tail) => confirm(`남은 문제를 건너뛰고 ${what}를 여기서 끝낼까요?\n${tail}`);
    if (a === "cboard") return cctl("board", { on: !cho?.board });
    if (a === "sboard") return sctl("board", { on: !sync?.board });
    if (a === "qboard") return qctl("board", { on: !quiz?.board });
    if (a === "cfinish") { if (!FIN("초성 퀴즈", `${cho?.phase === "ask" ? "지금 문제는 여기서 닫혀요(이미 맞힌 점수는 그대로). " : ""}지금까지 점수로 등수 화면을 보여 줘요.`)) return; return cctl("finish"); }
    if (a === "sfinish") { if (!FIN("싱크로율 테스트", `${sync?.phase === "ask" ? "지금 문제는 채점하지 않아요. " : ""}지금까지 점수로 등수 화면을 보여 줘요.`)) return; return sctl("finish"); }
    if (a === "qfinish") { if (!FIN("OX 퀴즈", `${quiz?.phase === "ask" ? "지금 문제는 채점하지 않아요. " : ""}지금 살아남은 사람의 테이블에 +100점을 주고 등수로 넘어가요.`)) return; return qctl("finish"); }
    if (a === "rready") return rctl("ready", { practice: !LOCAL }); // 처음 열면 연습 판부터(로컬은 바로 본게임 화면)
    if (a === "rmain") return rctl("ready", { practice: false }); // 연습 끝 → 본게임 대기(설명 화면)
    if (a === "rprac") return rctl("practice", { practice: b.dataset.v === "1" });
    if (a === "rstart") return rctl("start");
    if (a === "rrank") return rctl("rank");
    if (a === "rstop") return rctl("stop");
    if (a === "sstart") return sctl("start");
    if (a === "sreveal") return sctl("reveal");
    if (a === "snext") return sctl("next");
    if (a === "sstop") return sctl("stop");
    if (a === "qstart") return qctl("start");
    if (a === "qreveal") return qctl("reveal");
    if (a === "qnext") return qctl("next");
    if (a === "qvoid") { if (!confirm("이번 문제를 무효로 할까요?\n이번 문제에서 탈락한 사람이 모두 다시 살아나요.")) return; return qctl("void"); }
    if (a === "qunvoid") { if (!confirm("무효를 취소할까요?\n이번 문제에서 틀린 사람은 다시 탈락해요.")) return; return qctl("unvoid"); }
    if (a === "qstop") return qctl("stop");
    if (a === "kind") { draft.kind = b.dataset.v; if (draft.kind === "longsvc" && !draft.title) draft.title = "장기근속상"; if (draft.kind === "gift" && !draft.giftRows) draft.giftRows = [{ n: 1, name: "", src: "" }]; if (draft.kind === "credits" && !draft.title) draft.title = "1회차 CLEAR"; if (draft.kind === "ranking" && !draft.title) draft.title = "최종 순위"; return renderEdit(); }
    if (a === "gadd") { const rows = draft.giftRows; rows.push({ n: rows.reduce((m, r) => Math.max(m, +r.n || 0), 0) + 1, name: "", src: "" }); renderEdit(); el.querySelector(".ctl-body").scrollTop = 1e6; return; }
    if (a === "gdel") { draft.giftRows.splice(+b.dataset.i, 1); const sc = el.querySelector(".ctl-body").scrollTop; renderEdit(); el.querySelector(".ctl-body").scrollTop = sc; return; }
    if (a === "cover") { draft.title = b.dataset.v; const sc = el.querySelector(".ctl-body").scrollTop; renderEdit(); el.querySelector(".ctl-body").scrollTop = sc; return; }
    if (a === "award") {
      const [k, n, p, d] = UPL_AWARDS.find((x) => x[0] === b.dataset.v);
      draft.award = k; draft.title = n; draft.name = n; draft.prize = p; draft.prizeOn = true; if (d && !draft.desc) draft.desc = d;
      const sc = el.querySelector(".ctl-body").scrollTop; renderEdit(); el.querySelector(".ctl-body").scrollTop = sc; return;
    }
    if (a === "win" || a === "riv") {
      e.preventDefault();
      const n = +b.dataset.id;
      if (a === "win") { draft.winner = draft.winner === n ? -1 : n; draft.rivals = draft.rivals.filter((x) => x !== n); }
      else if (draft.rivals.includes(n)) draft.rivals = draft.rivals.filter((x) => x !== n);
      else { if (draft.rivals.length + (draft.winner >= 0 ? 1 : 0) >= 8) { alert("후보는 최대 8명까지예요."); return; } draft.rivals = [...draft.rivals, n]; if (draft.winner === n) draft.winner = -1; }
      const sc = el.querySelector(".plist").scrollTop; refreshList(); el.querySelector(".plist").scrollTop = sc; refreshPicked(); return;
    }
    if (a === "sort") { sortMode = b.dataset.v; el.querySelectorAll(".seg button").forEach((x) => x.classList.toggle("on", x.dataset.v === sortMode)); refreshList(); return; }
    if (a === "unpick") {
      const n = +b.dataset.id; draft.people = draft.people.filter((x) => x !== n);
      const cb = el.querySelector(`.plist input[data-id="${n}"]`); if (cb) { cb.checked = false; cb.closest("label").classList.remove("on"); }
      refreshPicked(); return;
    }
    if (a === "save") {
      if (draft.kind === "upleaders") {
        if (!draft.title.trim()) { msg = "상 이름을 적거나 위에서 상을 골라 주세요."; return renderEdit(); }
        if (draft.winner < 0 && !draft.rivals.length) { msg = "🙋 후보를 골라 주세요."; return renderEdit(); }
        if (!draft.name.trim()) draft.name = draft.title;
      } else if (draft.kind === "longsvc") {
        if (!draft.title.trim()) draft.title = "장기근속상";
        if (!draft.people.length) { msg = "수상자를 골라 주세요."; return renderEdit(); }
        if (!draft.name.trim()) draft.name = `${draft.title.trim()}${draft.years ? " " + draft.years.trim() : ""}`;
      } else if (draft.kind === "gift") {
        if (!draft.title.trim()) draft.title = "LUCKY DRAW";
        const rows = (draft.giftRows || []).filter((r) => String(r.name).trim());
        if (!rows.length) { msg = "선물을 하나 이상 적어 주세요."; return renderEdit(); }
        const ns = rows.map((r) => +r.n);
        if (ns.some((n) => !Number.isInteger(n) || n < 1)) { msg = "번호는 1 이상 숫자로 적어 주세요."; return renderEdit(); }
        if (new Set(ns).size !== ns.length) { msg = "같은 번호가 두 번 있어요."; return renderEdit(); }
        draft.gifts = rows.map((r) => ({ n: +r.n, name: String(r.name).trim(), keep: !!r.keep && !r.imgData, imgData: r.imgData || undefined }));
        const sp = draft.spRow || {}; draft.special = String(sp.name || "").trim() ? { name: String(sp.name).trim(), keep: !!sp.keep && !sp.imgData, imgData: sp.imgData || undefined } : null; draft.ads = draft.ads !== false;
        draft.people = [];
        if (!draft.name.trim()) draft.name = draft.title.trim();
      } else if (draft.kind === "credits") {
        if (!draft.title.trim()) draft.title = "1회차 CLEAR";
        if (!draft.name.trim()) draft.name = "엔딩 크레딧";
        draft.people = [];
      } else if (draft.kind === "ranking") {
        if (!draft.title.trim()) draft.title = "최종 순위";
        if (!draft.name.trim()) draft.name = draft.title.trim();
        draft.people = [];
      } else if (draft.kind === "cover") {
        if (!draft.title.trim()) { msg = "제목을 적거나 골라 주세요."; return renderEdit(); }
        if (!draft.name.trim()) draft.name = draft.title.trim() + " 표지";
        draft.people = [];
      } else {
        if (!draft.title.trim()) { msg = "상 이름을 적어 주세요."; return renderEdit(); }
        if (!draft.name.trim()) draft.name = draft.title;
      }
      if (!draft.name.trim()) { msg = "메뉴명을 적어 주세요."; return renderEdit(); }
      const body = { ...draft, title: draft.title.trim() || draft.name.trim() }; delete body.giftRows; delete body.spRow;
      if (draft.kind === "upleaders") body.people = draft.winner >= 0 ? [draft.winner] : [];
      busy = true; msg = "저장 중…"; renderEdit();
      try { const r = await call("/api/menu/save", body); menus = r.menus; view = "list"; msg = "저장했어요 ✓"; } catch (err) { msg = err.message === "forbidden" ? "" : "저장에 실패했어요."; }
      busy = false; return render();
    }
    if (a === "del") {
      const m = menus.find((x) => x.sid === sid);
      if (!confirm(`'${m.name}' 메뉴를 삭제할까요?`)) return;
      try { const r = await call("/api/menu/delete", { sid }); menus = r.menus; msg = `'${m.name}' 메뉴를 삭제했어요`; view = "list"; draft = null; } catch {}
      return render();
    }
    const go = async (body) => {
      busy = true; render();
      try { const r = await call("/api/show", body); show = r.show; msg = ""; } catch (err) { msg = err.message === "forbidden" ? "" : "광장에 보내지 못했어요."; }
      // 커튼 연출이 끝날 동안 잠깐 막는다(연타 방지)
      setTimeout(() => { busy = false; render(); }, 1200);
      render();
    };
    if (a === "gopen" && show) { busy = true; render(); try { const r = await call("/api/gift/open", { sid: show.sid, n: +b.dataset.n }); menus = r.menus; } catch {} setTimeout(() => { busy = false; render(); }, 2500); render(); return; }
    if (a === "gsp" && show) { const left = +b.dataset.left; if (left > 0 && !confirm(`아직 ${left}개가 안 열렸어요. 특별 보상으로 넘어갈까요?`)) return; return go({ sid: show.sid, step: 1 }); }
    if (a === "greset" && show) { if (!confirm("열린 번호를 전부 다시 닫을까요?")) return; try { const r = await call("/api/gift/reset", { sid: show.sid }); menus = r.menus; } catch {} return render(); }
    if (a === "play") { if (show && !confirm("지금 재생 중인 무대를 바꿀까요?")) return; return go({ sid, step: 0 }); }
    if (a === "next" && show) return go({ sid: show.sid, step: skipWho(show) && show.step === 0 ? 2 : show.step + 1 });
    if (a === "again" && show) { const sk = skipWho(show); await go({ sid: show.sid, step: sk ? 0 : 1 }); setTimeout(() => go({ sid: show.sid, step: 2 }), sk ? 700 : 1300); return; }
    if (a === "prev" && show) return go({ sid: show.sid, step: skipWho(show) && show.step === 2 ? 0 : show.step - 1 });
    if (a === "stop") return go({ sid: 0, step: -1 });
    if (a === "modeon" || a === "modeoff") {
      busy = true; render();
      try { const r = await call("/api/mode", { mode: a === "modeon" ? "ceremony" : null }); mode = r.mode; msg = ""; } catch (err) { msg = err.message === "forbidden" ? "" : "광장에 보내지 못했어요."; }
      setTimeout(() => { busy = false; render(); }, 1200); render();
    }
  });

  // PC 키보드: → / PageDown 다음 단계, ← / PageUp 이전 단계(발표용 클리커 겸용)
  //   편집 화면: ⌘S·Ctrl+S 저장, Esc 한 번은 입력칸에서 빠져나오고 한 번 더 누르면 취소·닫기
  if (!dock) addEventListener("keydown", (e) => {
    if (el.hidden || !el.classList.contains("pc") || e.isComposing) return;
    const typing = e.target.closest?.("input, textarea, select, [contenteditable]");
    if ((e.metaKey || e.ctrlKey) && (e.key === "s" || e.key === "S")) { const b = el.querySelector(".cta-c .big"); if (b) { e.preventDefault(); if (!b.disabled) b.click(); } return; }
    if (e.key === "Escape") { if (typing) { e.target.blur(); return; } const b = el.querySelector('.ctl-head [data-a="back"]'); if (b) { e.preventDefault(); b.click(); } return; }
    if (view !== "list" || typing || e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const fwd = e.key === "ArrowRight" || e.key === "PageDown", bwd = e.key === "ArrowLeft" || e.key === "PageUp";
    if (!fwd && !bwd) return;
    e.preventDefault();
    // 앞으로: 리모컨의 다음 버튼(🎉 다시 축하·달리기 '다시 달리기'처럼 되돌리기 어려운 건 키로 누르지 않는다)
    const b = fwd ? [...el.querySelectorAll(".pane-r .remote button.next")].find((x) => x.dataset.a !== "again" && !(x.dataset.a === "rstart" && race?.phase === "end"))
      : el.querySelector('.pane-r [data-a="prev"]');
    if (b && !b.disabled) b.click();
  });

  return {
    open,
    /** 서버에서 무대 상태가 바뀌면(다른 기기 포함) 리모컨에 반영 */
    restore() { if (el.hidden && wasOpen() && adminKey.get()) open(); },
    /** 🔌 로컬: TV 창이 (다시) 연결되면 목록을 새로 받는다(편집 중이면 그대로) */
    reload() { if (!el.hidden && view === "list" && !busy) open(); },
    onShow(sh) { show = sh; if (sh?.kind === "gift") { const i = menus.findIndex((x) => x.sid === sh.sid); if (i >= 0) menus[i] = { ...menus[i], opened: sh.opened, gifts: sh.gifts }; } if (!el.hidden && view === "list") render(); },
    onMode(m) { mode = m; if (!el.hidden && view === "list") render(); },
    onQuiz(q, v) { quiz = q; votes = v || {}; if (!el.hidden && view === "list") render(); },
    onCho(c) { const keep = cho?.answer; cho = c ? { ...c, answer: c.answer || (c.idx === cho?.idx ? keep : undefined) } : null; if (!el.hidden && view === "list" && !busy) render(); },
    onScores(sc) { scores = sc || {}; if (!el.hidden && (view === "score" || view === "list") && !busy) render(); },
    onRace(r) { const ph = race?.phase; race = r; if (!el.hidden && view === "list" && (!r || r.phase !== ph)) render(); },
    onSync(q, v) { sync = q; svotes = v || {}; if (!el.hidden && view === "list") render(); },
    onSvote(m) { svotes[m.id] = m.pick; if (!el.hidden && view === "list" && !busy) render(); },
    onVote(m) { votes[m.id] = m.pick; if (!el.hidden && view === "list" && !busy) render(); },
  };
}
