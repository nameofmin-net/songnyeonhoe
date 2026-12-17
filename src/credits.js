// 🎬 엔딩 크레딧: 시상식 무대(#show) 안에서 도는 영화식 크레딧 + NEW GAME 마무리
//   ① 상영: 오프닝(1회차 CLEAR) → 올해의 시상(상 이름 | 수상자)
//          → SPECIAL THANKS(송년회를 준비한 경영전략실, 화면 가운데서 잠깐 멈춤) → THANK YOU FOR PLAYING에서 멈춤
//   ② 타이틀 복귀: 첫 화면처럼 CONTINUE / NEW GAME. 이번엔 NEW GAME 자물쇠가 풀리고 커서가 내려간다
//   ③ NEW GAME: 선택 깜빡 → 하얗게 번쩍 → 로딩 게이지 → 새벽빛 새 게임 타이틀(2027)
// 스토리보드(261208 송년회 스크린 스토리보드) 4막 '엔딩 · NEW GAME' 흐름을 따른다.
// 아래 땅에는 전 직원 캐릭터가 두 줄로 줄지어 걸어간다(저해상도 캔버스, 광장과 같은 스프라이트).
//   걷다가 이모지를 띄우고, 덤블링(공중제비)·깡충 뛰기를 한다(말풍선은 크레딧을 가려서 뺐다).
import { renderSprite, SW, SH } from "./characters.js";
import { ALL, styleOf, avatarURL, esc } from "./joinform.js";
import { sfx } from "./audio.js";
import { pixURL } from "./pixmoji.js";
import { STAFF } from "./staff.js";

const AW_KINDS = [["special", "특별상"], ["merit", "프로젝트 공로상"], ["longsvc", "장기근속상"], ["upleaders", "올해의 유플리더스"]];
const SPEED = 8.5, HOLD = 4.5, MAXT = 94; // 스크롤(무대 높이 %/초) · 오프닝 정지(초) · 이보다 길면 조금 빨리
const THANKS_DIV = "경영전략실", PAUSE = 6; // SPECIAL THANKS 대상(staff.js의 실 이름) · 그 장면에서 멈추는 시간(초)
const ACT_EMO = ["🎉", "👏", "❤️", "⭐", "🥳", "😂", "👍", "🎄", "✨", "🙌", "🍺", "😭", "💪", "🔥", "🎁", "🥂"];
const pick = (a) => a[(Math.random() * a.length) | 0];
const emoImgs = new Map(), emoImg = (e) => { let im = emoImgs.get(e); if (!im) { im = new Image(); im.src = pixURL(e); emoImgs.set(e, im); } return im; };
const BRAND = ["#0029d2", "#2f5bff", "#22d3ee", "#ff3fb4", "#39ff7a", "#ffd84a", "#ffffff"];

const CSS = `
#show .cr { position: absolute; inset: 0; overflow: hidden; background: #05040f; color: #fff; --u: min(1cqh, .56cqw); }
#show .cr[hidden] { display: none; }
#show .cr-bg { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; }
#show .cr-view { position: absolute; left: 0; right: 0; top: 0; height: 87%; overflow: hidden; transition: opacity .7s;
  -webkit-mask-image: linear-gradient(#0000, #000 9%, #000 90%, #0000); mask-image: linear-gradient(#0000, #000 9%, #000 90%, #0000); }
#show .cr-roll { display: flex; flex-direction: column; align-items: center; will-change: transform; }
#show .cr-full { height: 87cqh; flex: none; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: calc(var(--u) * 2.4); }
#show .cr-chip { padding: calc(var(--u) * .8) calc(var(--u) * 2.2); background: #0029d2; color: #fff; font-size: calc(var(--u) * 2.6); font-weight: 800; letter-spacing: .04em; }
#show .cr-big { font-size: calc(var(--u) * 13); line-height: 1.05; font-weight: 900; color: #ffd84a; text-shadow: calc(var(--u) * .7) calc(var(--u) * .7) 0 #0029d2; letter-spacing: -.01em; text-align: center; }
#show .cr-kick { font-size: calc(var(--u) * 2.4); letter-spacing: .3em; color: #9ab0ff; }
#show .cr-dim { font-size: calc(var(--u) * 2.8); color: #e2e8ff; }
#show .cr-sec { width: min(92cqw, calc(var(--u) * 170)); display: flex; flex-direction: column; align-items: center; padding: calc(var(--u) * 8) 0 calc(var(--u) * 3); }
#show .cr-h { display: flex; flex-direction: column; align-items: center; gap: calc(var(--u) * 1.2); margin-bottom: calc(var(--u) * 4); }
#show .cr-h b { font-size: calc(var(--u) * 6.4); font-weight: 900; text-shadow: calc(var(--u) * .5) calc(var(--u) * .5) 0 #0029d2; }
#show .cr-h i { font-style: normal; font-size: calc(var(--u) * 2.4); color: #ffd84a; }
#show .cr-grp { margin: calc(var(--u) * 4) 0 calc(var(--u) * 2.6); }
#show .cr-row { width: 100%; display: grid; grid-template-columns: 1fr 1fr; column-gap: calc(var(--u) * 4); margin-bottom: calc(var(--u) * 2.2); }
#show .cr-row .r { text-align: right; display: flex; flex-direction: column; align-items: flex-end; gap: calc(var(--u) * .6); padding-top: calc(var(--u) * .5); }
#show .cr-row .r b { font-size: calc(var(--u) * 2.9); font-weight: 700; color: #ffd84a; line-height: 1.3; word-break: keep-all; }
#show .cr-row .r small { font-size: calc(var(--u) * 2.1); color: #9ab0ff; line-height: 1.3; word-break: keep-all; }
#show .cr-row .n { display: flex; flex-wrap: wrap; gap: calc(var(--u) * 1.2) calc(var(--u) * 3); align-content: flex-start; }
#show .cr-nm { display: inline-flex; align-items: center; gap: calc(var(--u) * 1); font-size: calc(var(--u) * 3.6); line-height: 1.25; white-space: nowrap; }
#show .cr-nm img { height: calc(var(--u) * 4.4); image-rendering: pixelated; }
#show .cr-nm small { font-size: calc(var(--u) * 2); color: #9ab0ff; margin-left: calc(var(--u) * .7); }
#show .cr-unit { width: 100%; display: flex; flex-direction: column; align-items: center; margin-top: calc(var(--u) * 6); }
#show .cr-unit > .cr-chip { margin-bottom: calc(var(--u) * 3); }
#show .cr-unit:first-of-type { margin-top: 0; }
#show .cr-dept { margin: calc(var(--u) * 3) 0 calc(var(--u) * 2); font-size: calc(var(--u) * 3.6); font-weight: 900; color: #fff; text-shadow: calc(var(--u) * .35) calc(var(--u) * .35) 0 #0029d2; }
#show .cr-role { margin: calc(var(--u) * 1.6) 0 calc(var(--u) * 2); font-size: calc(var(--u) * 2.6); color: #ffd84a; }
#show .cr-leads { display: flex; flex-wrap: wrap; justify-content: center; gap: calc(var(--u) * 2) calc(var(--u) * 8); margin: calc(var(--u) * 2.4) 0 calc(var(--u) * 3); }
#show .cr-lead { display: flex; flex-direction: column; align-items: center; gap: calc(var(--u) * .8); }
#show .cr-lead > small { font-size: calc(var(--u) * 2.4); color: #ffd84a; }
#show .cr-lead .cr-nm { font-size: calc(var(--u) * 4.4); } #show .cr-lead .cr-nm small { display: none; }
#show .cr-names { display: flex; flex-wrap: wrap; justify-content: center; width: 100%; row-gap: calc(var(--u) * 2); margin-bottom: calc(var(--u) * 2.4); }
#show .cr-names .cr-nm { width: calc(100% / 7); justify-content: center; }
#show .cr-sec .cr-row .n .cr-nm small { margin-right: calc(var(--u) * .6); }
#show .cr-end b { font-size: calc(var(--u) * 10); color: #fff; text-shadow: calc(var(--u) * .6) calc(var(--u) * .6) 0 #0029d2; }
/* ⭐ SPECIAL THANKS: 금색 이중 테두리 대화창 + 반짝이 + 통통 뛰는 파티원 */
#show .ty-box { position: relative; display: flex; flex-direction: column; align-items: center; gap: calc(var(--u) * 1.4); padding: calc(var(--u) * 3.6) calc(var(--u) * 11) calc(var(--u) * 3.6); background: #0b0a26e6;
  box-shadow: 0 0 0 calc(var(--u) * .6) #ffd84a, 0 0 0 calc(var(--u) * 1.3) #0029d2, 0 0 0 calc(var(--u) * 1.9) #ffd84a; }
#show .ty-kick { font-size: calc(var(--u) * 3.2); font-weight: 900; letter-spacing: .3em; color: #ffd84a; }
#show .ty-lead { font-size: calc(var(--u) * 3.2); color: #e2e8ff; margin-top: calc(var(--u) * .8); }
#show .ty-big { font-size: calc(var(--u) * 9); font-weight: 900; line-height: 1.05; color: #ffd84a; text-shadow: calc(var(--u) * .7) calc(var(--u) * .7) 0 #0029d2; }
#show .ty-party { display: flex; justify-content: center; gap: calc(var(--u) * 6); margin: calc(var(--u) * 1.6) 0 calc(var(--u) * 1); }
#show .ty-p { display: flex; flex-direction: column; align-items: center; gap: calc(var(--u) * .5); }
#show .ty-p img { height: calc(var(--u) * 10); image-rendering: pixelated; animation: tyHop 1.4s infinite; }
#show .ty-p:nth-child(2) img { animation-delay: .35s; } #show .ty-p:nth-child(3) img { animation-delay: .7s; } #show .ty-p:nth-child(4) img { animation-delay: 1.05s; }
#show .ty-p b { font-size: calc(var(--u) * 3.8); font-weight: 800; margin-top: calc(var(--u) * .8); }
#show .ty-msg { font-size: calc(var(--u) * 3); line-height: 1.5; color: #e2e8ff; text-align: center; }
#show .ty-msg b { display: block; margin-top: calc(var(--u) * .6); font-size: calc(var(--u) * 5); font-weight: 900; color: #fff; text-shadow: calc(var(--u) * .5) calc(var(--u) * .5) 0 #0029d2; }
#show .ty-msg b i { font-style: normal; color: #ff3fb4; }
#show .ty-sp { position: absolute; width: calc(var(--u) * 3.4); height: calc(var(--u) * 3.4); background: #ffd84a; clip-path: polygon(50% 0, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0 50%, 38% 38%); animation: tyTw 1.8s steps(4) infinite; }
#show .ty-sp:nth-child(1) { left: calc(var(--u) * -1.7); top: calc(var(--u) * -1.7); }
#show .ty-sp:nth-child(2) { right: calc(var(--u) * -1.7); top: calc(var(--u) * -1.7); animation-delay: .45s; background: #fff; }
#show .ty-sp:nth-child(3) { left: calc(var(--u) * -1.7); bottom: calc(var(--u) * -1.7); animation-delay: .9s; background: #fff; }
#show .ty-sp:nth-child(4) { right: calc(var(--u) * -1.7); bottom: calc(var(--u) * -1.7); animation-delay: 1.35s; }
#show .ty-sp:nth-child(5) { left: 12%; top: 22%; animation-delay: .6s; transform: scale(.6); background: #22d3ee; }
#show .ty-sp:nth-child(6) { right: 12%; top: 26%; animation-delay: 1.2s; background: #ff3fb4; }
@keyframes tyHop { 0%, 40%, 100% { transform: none; } 50%, 60% { transform: translateY(calc(var(--u) * -1.4)); } }
@keyframes tyTw { 0%, 100% { opacity: 0; scale: .3; } 50% { opacity: 1; scale: 1; } }
#show .cr-pg { position: absolute; left: 0; right: 0; top: 0; height: 87%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: calc(var(--u) * 2.6); opacity: 0; visibility: hidden; transition: opacity .6s, visibility .6s; text-align: center; }
#show .cr.p1 .cr-view, #show .cr.p2 .cr-view { opacity: 0; }
#show .cr.p1 .cr-ti, #show .cr.p2:not(.ld):not(.nw) .cr-ti, #show .cr.ld .cr-ld, #show .cr.nw .cr-nw { opacity: 1; visibility: visible; }
#show .cr.ld .cr-ti, #show .cr.nw .cr-ti, #show .cr.nw .cr-ld { transition: none; }
#show .ti-logo { font-size: calc(var(--u) * 14); font-weight: 900; line-height: 1; text-shadow: calc(var(--u) * .8) calc(var(--u) * .8) 0 #0029d2; letter-spacing: .02em; }
#show .ti-sub { font-size: calc(var(--u) * 3); color: #ffd84a; margin-bottom: calc(var(--u) * 3); }
#show .ti-menu { position: relative; list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; align-items: flex-start; }
#show .ti-menu li { height: calc(var(--u) * 7.4); display: flex; align-items: center; gap: calc(var(--u) * 1.6); padding: 0 calc(var(--u) * 2); font-size: calc(var(--u) * 4.6); color: #fff; }
#show .ti-menu .n { color: #6a6488; transition: color .3s, background .3s; }
#show .cr.open .ti-menu .c { color: #6a6488; }
#show .cr.open .ti-menu .n { color: #ffd84a; background: #0029d2; }
#show .ti-cur { position: absolute; left: calc(var(--u) * -4.4); top: calc(var(--u) * 2.2); width: calc(var(--u) * 2.4); height: calc(var(--u) * 3); background: #ffd84a; clip-path: polygon(0 0, 100% 50%, 0 100%); animation: crCur 1s infinite; transition: transform .45s steps(5); }
#show .cr.open .ti-cur { transform: translateY(calc(var(--u) * 7.4)); }
#show .ti-lock { width: calc(var(--u) * 3.4); color: #6a6488; transition: opacity .4s .5s, transform .4s .5s; }
#show .ti-lock svg { display: block; width: 100%; }
#show .ti-lock .sk { transition: transform .3s steps(3); }
#show .cr.open .ti-lock { opacity: 0; transform: translateY(calc(var(--u) * -2)) scale(1.3); color: #ffd84a; }
#show .cr.open .ti-lock .sk { transform: translateY(-3px); }
#show .ti-msg { font-size: calc(var(--u) * 2.4); color: #6a6488; margin-top: calc(var(--u) * 3); }
#show .ti-msg b { font-weight: normal; color: #ffd84a; display: none; }
#show .cr.open .ti-msg span { display: none; }
#show .cr.open .ti-msg b { display: inline; animation: crPop .5s .55s cubic-bezier(.22,1.4,.36,1) both; }
#show .cr.sel .ti-menu .n { animation: crBlink .12s steps(1) 6; }
#show .ld-t { font-size: calc(var(--u) * 3.2); letter-spacing: .3em; color: #9ab0ff; }
#show .ld-bar { width: min(60cqw, calc(var(--u) * 110)); height: calc(var(--u) * 4.4); padding: calc(var(--u) * .7); box-shadow: inset 0 0 0 calc(var(--u) * .5) #fff; }
#show .ld-bar i { display: block; height: 100%; width: 0; background: repeating-linear-gradient(90deg, #39ff7a 0 calc(var(--u) * 2.2), #0000 0 calc(var(--u) * 2.8)); }
#show .cr.ld .ld-bar i { width: 100%; transition: width 2.4s steps(24); }
#show .ld-m { font-size: calc(var(--u) * 2.8); color: #e2e8ff; }
#show .cr-nw { justify-content: flex-start; padding-top: 12cqh; gap: calc(var(--u) * 2.2); }
#show .cr-nw small { font-size: calc(var(--u) * 2.6); letter-spacing: .3em; color: #ffe6c2; }
#show .nw-big { font-size: calc(var(--u) * 17); font-weight: 900; line-height: 1; color: #fff; text-shadow: calc(var(--u) * .8) calc(var(--u) * .8) 0 #5a2350; max-width: 90cqw; word-break: keep-all; }
#show .nw-sub { font-size: calc(var(--u) * 3.2); color: #ffe6c2; text-shadow: calc(var(--u) * .3) calc(var(--u) * .3) 0 #5a2350; }
#show .nw-ps { margin-top: calc(var(--u) * 4); font-size: calc(var(--u) * 3.6); color: #fff; text-shadow: calc(var(--u) * .3) calc(var(--u) * .3) 0 #5a2350; }
#show .cr.nw .cr-nw > * { animation: crPop .8s cubic-bezier(.22,1.3,.36,1) both; }
#show .cr.nw .cr-nw > :nth-child(2) { animation-delay: .15s; } #show .cr.nw .cr-nw > :nth-child(3) { animation-delay: .35s; }
#show .cr.nw .cr-nw > .nw-ps { animation: crPop .6s .6s both, crCur 1.2s 1.4s infinite; }
#show .cr-flash { position: absolute; inset: 0; background: #fff; opacity: 0; pointer-events: none; }
#show .cr-flash.go { animation: crFlash .55s ease-out; }
@keyframes crBlink { 50% { opacity: 0; } }
@keyframes crCur { 0%, 64% { opacity: 1; } 65%, 100% { opacity: 0; } }
@keyframes crPop { from { opacity: 0; transform: translateY(calc(var(--u) * 2)) scale(.92); } }
@keyframes crFlash { 0% { opacity: 0; } 25% { opacity: .95; } 100% { opacity: 0; } }
`;

const LOCK = `<svg viewBox="0 0 8 10" shape-rendering="crispEdges" fill="currentColor"><g class="sk"><rect x="2" y="0" width="4" height="1"/><rect x="1" y="1" width="1" height="4"/><rect x="6" y="1" width="1" height="4"/></g><rect x="0" y="4" width="8" height="6"/><rect x="3" y="6" width="2" height="2" fill="#05040f"/></svg>`;

const idOf = new Map(ALL.filter((d) => !d.guest).map((d) => [d.name, d.id]));
const nm = (id) => `<span class="cr-nm">${esc(ALL[id].name)}</span>`; // 수상자 이름(시상 구간)
// ⭐ SPECIAL THANKS: 송년회를 준비한 경영전략실(조직도 순)
function thanksHTML() {
  const ps = STAFF.filter((p) => p.div === THANKS_DIV); if (!ps.length) return "";
  const pl = ps.map((p) => { const id = idOf.get(p.name); return `<div class="ty-p">${id != null ? `<img alt="" src="${avatarURL(id, 3)}">` : ""}<b>${esc(p.name)}</b></div>`; }).join("");
  return `<section class="cr-full cr-ty"><div class="ty-box">${'<i class="ty-sp"></i>'.repeat(6)}<span class="ty-kick">★ SPECIAL THANKS ★</span>
    <div class="ty-lead">오늘의 모든 스테이지를 준비해 준</div><div class="ty-big">${esc(THANKS_DIV)}</div><div class="ty-party">${pl}</div>
    <div class="ty-msg">덕분에 우리 모두 1회차를 웃으며 클리어했습니다<b>고맙습니다 <i>♥</i></b></div></div></section>`;
}
function rollHTML(sh) {
  const aws = (sh.awards || []).map((a) => ({ ...a, people: (a.people || []).filter((id) => ALL[id]) })).filter((a) => a.people.length);
  const awSec = aws.length ? `<section class="cr-sec"><div class="cr-h"><span class="cr-kick">QUEST REWARDS</span><b>올해의 시상</b></div>
    ${AW_KINDS.map(([k, label]) => { const l = aws.filter((a) => (a.kind || "merit") === k); return l.length ? `<span class="cr-chip cr-grp">${label}</span>` + l.map((a) => {
      const role = k === "longsvc" ? (a.years && !String(a.title).includes(a.years) ? `${a.years} ${a.title}` : a.title) : a.title;
      return `<div class="cr-row"><div class="r"><b>${esc(role)}</b>${k === "merit" && a.sub ? `<small>${esc(a.sub)}</small>` : ""}</div><div class="n">${a.people.map((id) => nm(id)).join("")}</div></div>`; }).join("") : ""; }).join("")}</section>` : "";
  return `<section class="cr-full"><span class="cr-chip">2026 유플리트 송년회</span><div class="cr-big">${esc(sh.title || "1회차 CLEAR")}</div><div class="cr-dim">U PLEAT · 2006 – 2026</div><span class="cr-kick">ENDING CREDITS</span></section>
    ${awSec}${thanksHTML()}
    <section class="cr-full cr-end"><span class="cr-kick">2026 유플리트 송년회</span><b>THANK YOU</b><b>FOR PLAYING</b></section>`;
}

// ---------- 배경: 밤하늘(별·눈) / 새벽(해) + 땅 위를 걸어가는 전 직원 ----------
const LH = 320; // 저해상도 높이. 너비는 무대 비율대로
function skyImage(w, h, cols) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const g = c.getContext("2d"), B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const n = cols.length - 1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const f = (y / h) * n, i = Math.floor(f), r = f - i;
    g.fillStyle = cols[Math.min(n, i + (r > (B[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? 1 : 0))]; g.fillRect(x, y, 1, 1);
  }
  return c;
}
function walkFrames(id) {
  const c = document.createElement("canvas"); c.width = SW * 4; c.height = SH;
  const g = c.getContext("2d"), img = g.createImageData(SW * 4, SH), st = styleOf(id);
  for (let s = 0; s < 4; s++) { const spr = renderSprite(st, 2, s, false); for (let i = 0; i < spr.length; i++) { const v = spr[i]; if (!v) continue; const o = ((i / SW | 0) * SW * 4 + s * SW + (i % SW)) * 4; img.data[o] = v & 255; img.data[o + 1] = (v >>> 8) & 255; img.data[o + 2] = (v >>> 16) & 255; img.data[o + 3] = 255; } }
  g.putImageData(img, 0, 0); return c;
}

export function createCredits(host) {
  if (!document.getElementById("crCss")) { const s = document.createElement("style"); s.id = "crCss"; s.textContent = CSS; document.head.appendChild(s); }
  const el = document.createElement("div"); el.className = "cr"; el.hidden = true;
  el.innerHTML = `<canvas class="cr-bg"></canvas><div class="cr-view"><div class="cr-roll"></div></div>
    <div class="cr-pg cr-ti"><div class="ti-logo">U PLEAT</div><div class="ti-sub">1회차 · 2006 – 2026</div><ul class="ti-menu"><i class="ti-cur"></i><li class="c">CONTINUE</li><li class="n">NEW GAME<span class="ti-lock">${LOCK}</span></li></ul><div class="ti-msg"><span>NEW GAME은 1회차를 끝내면 열립니다</span><b>NEW GAME 잠금 해제!</b></div></div>
    <div class="cr-pg cr-ld"><div class="ld-t">NEW GAME</div><div class="ld-bar"><i></i></div><div class="ld-m">20년치 레벨을 불러오는 중…</div></div>
    <div class="cr-pg cr-nw"></div><div class="cr-flash"></div>`;
  host.insertBefore(el, host.querySelector(".sh-sweep")); // z-index 없이 DOM 순서로: 무대 카드 위, 커튼·꽃가루 아래
  const cv = el.querySelector(".cr-bg"), g = cv.getContext("2d"), view = el.querySelector(".cr-view"), roll = el.querySelector(".cr-roll");
  let actAt = 0; // 다음 동작 시각(초)
  let raf = 0, timers = [], phase = -1, t0 = 0, yEnd = 0, yTy = -1, speed = 0, sky = null, parade = [], lastDraw = 0;
  const bg = { stars: [], snow: [], conf: [], dawn: 0, dawnTo: 0, sunAt: 0 };
  const later = (ms, fn) => timers.push(setTimeout(fn, ms));
  const clearT = () => { timers.forEach(clearTimeout); timers = []; };

  function measure() {
    const vh = view.clientHeight || 1;
    yEnd = Math.max(0, roll.scrollHeight - vh);
    speed = Math.max(SPEED * vh / 87, yEnd / (MAXT - HOLD)); // px/초 (보기 영역 = 무대 87%)
    const ty = roll.querySelector(".cr-ty"); yTy = ty ? Math.min(yEnd, ty.offsetTop) : -1; // SPECIAL THANKS가 화면 가운데 오는 위치
  }
  // t초 시점 스크롤 위치: 오프닝 HOLD초 정지 → 일정 속도, SPECIAL THANKS에서 PAUSE초 멈춤
  const yAt = (t) => { let s = Math.max(0, t - HOLD) * speed; if (yTy >= 0 && s > yTy) s = Math.max(yTy, s - PAUSE * speed); return Math.min(yEnd, s); };
  const ro = new ResizeObserver(() => { if (!el.hidden) { measure(); sizeBg(); } });
  ro.observe(view); ro.observe(roll);

  function sizeBg() {
    const r = el.getBoundingClientRect(); if (!r.width) return;
    const w = Math.max(240, Math.round(LH * r.width / r.height));
    if (cv.width === w && sky) return;
    cv.width = w; cv.height = LH; g.imageSmoothingEnabled = false;
    sky = { night: skyImage(w, LH, ["#05040f", "#07061a", "#0a0822", "#0e0b2c", "#141038"]), dawn: skyImage(w, LH, ["#2a1650", "#361a58", "#4a2060", "#682a66", "#8a3a6a", "#b04e62", "#d8645a", "#ec8a5a", "#ffb35c"]) };
    bg.stars = Array.from({ length: Math.round(w * 0.14) }, () => ({ x: Math.random() * w | 0, y: Math.random() * LH * 0.78 | 0, p: Math.random() * 6.28, s: 0.6 + Math.random() * 2, big: Math.random() < 0.12 }));
    bg.snow = Array.from({ length: Math.round(w * 0.09) }, () => ({ x: Math.random() * w, y: Math.random() * LH, v: 6 + Math.random() * 10, w: Math.random() * 6.28 }));
  }
  // 행렬: 두 줄(앞줄·뒷줄)로 번갈아 서서 왼쪽 → 오른쪽으로 걷고, 다 지나가면 처음부터 다시
  const V = 26, GAP = 30;
  function drawParade(t) {
    const w = cv.width, half = Math.ceil(parade.length / 2), L = w + SW + half * GAP + 20;
    for (const lane of [1, 0]) {
      const gy = LH - (lane ? 20 : 9);
      for (let k = 0; k < half; k++) {
        const p = parade[k * 2 + lane]; if (!p) continue;
        const x = Math.round(((V * t - k * GAP - lane * GAP / 2) % L + L) % L - SW);
        p.x = x; p.gy = gy; p.vis = x > -SW && x < w;
        if (!p.vis) { p.act = null; continue; }
        drawWalker(p, x, gy, t, k);
      }
    }
  }
  // 한 사람 그리기: 걷기 + 동작(flip 덤블링 · hop 깡충 두 번 · emo 머리 위 이모지)
  function drawWalker(p, x, gy, t, k) {
    p.fr ||= walkFrames(p.id);
    const a = p.act && t - p.act.t0 < p.act.dur ? p.act : (p.act = null), u = a ? (t - a.t0) / a.dur : 0;
    let s = (Math.floor(t * 8 + k * 1.7) % 4 + 4) % 4, dy = 0, rot = 0;
    if (a?.k === "flip") { dy = Math.round(-Math.sin(Math.PI * u) * 18); rot = Math.min(3, Math.floor(u * 4)) * Math.PI / 2; s = 0; } // 90°씩 끊어 도는 픽셀 공중제비
    if (a?.k === "hop") dy = Math.round(-Math.abs(Math.sin(Math.PI * 2 * u)) * 7);
    if (rot) { g.save(); g.translate(x + SW / 2, gy - SH / 2 + dy); g.rotate(rot); g.drawImage(p.fr, s * SW, 0, SW, SH, -SW / 2, -SH / 2, SW, SH); g.restore(); }
    else g.drawImage(p.fr, s * SW, 0, SW, SH, x, gy - SH + dy, SW, SH);
    if (a?.k === "emo") { const im = emoImg(a.e); if (im.complete) { g.globalAlpha = u > 0.7 ? (1 - u) / 0.3 : 1; g.drawImage(im, Math.round(x + SW / 2 - 8), Math.round(gy - SH - 16 - u * 10)); g.globalAlpha = 1; } }
  }
  // 동작 정하기: 0.3~0.6초마다 화면 안 한 사람이 이모지·덤블링·깡충 중 하나
  function direct(t) {
    if (t < actAt) return;
    actAt = t + 0.3 + Math.random() * 0.3;
    const idle = parade.filter((p) => p.vis && !p.act), p = idle.length && pick(idle);
    if (p) { const r = Math.random(); p.act = r < 0.45 ? { k: "emo", e: pick(ACT_EMO), t0: t, dur: 1.6 } : r < 0.8 ? { k: "flip", t0: t, dur: 0.7 } : { k: "hop", t0: t, dur: 0.8 }; }
  }
  function drawBg(now) {
    const w = cv.width, t = (now - t0) / 1000, dt = Math.min(0.1, (now - (lastDraw || now)) / 1000); lastDraw = now;
    bg.dawn += Math.sign(bg.dawnTo - bg.dawn) * Math.min(Math.abs(bg.dawnTo - bg.dawn), dt / 1.6);
    g.globalAlpha = 1; g.drawImage(sky.night, 0, 0);
    if (bg.dawn > 0) { g.globalAlpha = bg.dawn; g.drawImage(sky.dawn, 0, 0); g.globalAlpha = 1; }
    // 별: 반짝임(새벽이 오면 사라짐)
    for (const s of bg.stars) {
      const a = (0.35 + 0.65 * Math.abs(Math.sin(now / 1000 * s.s + s.p))) * (1 - bg.dawn); if (a < 0.05) continue;
      g.globalAlpha = a; g.fillStyle = s.big ? "#fff6c8" : "#c9d4ff"; g.fillRect(s.x, s.y, 1, 1);
      if (s.big && a > 0.6) { g.globalAlpha = a * 0.5; g.fillRect(s.x - 1, s.y, 3, 1); g.fillRect(s.x, s.y - 1, 1, 3); }
    }
    // 해: 새벽 타이틀에서 지평선 위로 떠오름
    if (bg.dawn > 0) {
      const u = Math.min(1, (now - bg.sunAt) / 3200), e = 1 - (1 - u) ** 3, cx = w / 2, cy = Math.round(LH - 8 - e * 70);
      for (const [r, c, a] of [[46, "#ffd27a", 0.12], [34, "#ffd27a", 0.18], [24, "#ffb35c", 1], [20, "#ffd27a", 1], [14, "#fff2c8", 1]]) {
        g.globalAlpha = a * bg.dawn; g.fillStyle = c;
        for (let y = -r; y <= r; y++) { const hw = Math.round(Math.sqrt(r * r - y * y)); g.fillRect(cx - hw, cy + y, hw * 2, 1); }
      }
      g.globalAlpha = 1;
    }
    // 눈
    g.fillStyle = "#e8eeff";
    for (const f of bg.snow) { f.y += f.v * dt; f.w += dt; if (f.y > LH) { f.y = -2; f.x = Math.random() * w; } g.globalAlpha = 0.55 * (1 - bg.dawn * 0.7); g.fillRect(Math.round(f.x + Math.sin(f.w) * 3), Math.round(f.y), 1, 1); }
    // 땅: 눈 덮인 지평선(새벽엔 보랏빛 실루엣)
    const gy = LH - 28;
    g.globalAlpha = 1; g.fillStyle = bg.dawn > 0.5 ? "#3a1c48" : "#0c1030"; g.fillRect(0, gy, w, LH - gy);
    g.fillStyle = bg.dawn > 0.5 ? "#ffcf8a" : "#c9d4ff"; g.fillRect(0, gy, w, 1);
    g.fillStyle = bg.dawn > 0.5 ? "#8a4a5a" : "#56609a"; for (let x = 0; x < w; x += 7) g.fillRect(x + ((x * 13) % 5), gy + 1 + ((x * 7) % 3), 3, 1);
    drawParade(t); direct(t);
    // 꽃가루(새 게임 타이틀)
    for (const c of bg.conf) { c.vy += 60 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.vx *= 0.99; g.fillStyle = c.c; g.fillRect(Math.round(c.x), Math.round(c.y), c.s, c.s); }
    bg.conf = bg.conf.filter((c) => c.y < LH);
    g.globalAlpha = 1;
  }
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const t = (now - t0) / 1000;
    if (phase === 0 || phase === -1) { const y = yAt(t); roll.style.transform = `translate3d(0, ${(-y).toFixed(2)}px, 0)`; }
    // 배경은 30fps면 충분(스크롤만 화면 주사율로)
    if (now - lastDraw >= 31) drawBg(now);
  }
  const burst = () => { const w = cv.width; for (let i = 0; i < 140; i++) { const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2, v = 90 + Math.random() * 140; bg.conf.push({ x: w / 2 + (Math.random() - 0.5) * w * 0.5, y: LH * 0.55, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: BRAND[i % BRAND.length], s: Math.random() < 0.3 ? 2 : 1 }); } };
  const flash = () => { const f = el.querySelector(".cr-flash"); f.classList.remove("go"); void f.offsetWidth; f.classList.add("go"); };

  // 단계 바꾸기: anim=true면 앞 단계에서 이어지는 연출, false면 그 화면을 바로 보여 준다(새로고침·되돌리기)
  function go(step, anim) {
    clearT(); phase = step;
    el.classList.remove("p0", "p1", "p2", "open", "sel", "ld", "nw"); el.classList.add("p" + step);
    bg.dawnTo = 0;
    if (step === 1) {
      if (!anim) { el.classList.add("open"); return; }
      later(1100, () => { el.classList.add("open"); sfx.transform(); }); // 자물쇠가 풀리고 커서가 NEW GAME으로
    }
    if (step === 2) {
      const nw = () => { el.classList.add("nw"); bg.dawnTo = 1; bg.sunAt = performance.now(); };
      if (!anim) { el.classList.add("open"); nw(); return; }
      el.classList.add("open", "sel"); sfx.blip(); later(160, () => sfx.blip()); later(320, () => sfx.blip());
      later(800, () => { flash(); sfx.laser(); el.classList.add("ld"); });
      for (let i = 0; i < 6; i++) later(1000 + i * 400, () => sfx.blip());
      later(3500, () => { flash(); sfx.boom(); el.classList.remove("ld"); nw(); });
      later(3900, () => { sfx.fanfare(); sfx.applause(3); burst(); });
    }
  }

  return {
    get on() { return !el.hidden; },
    start(sh) {
      clearT(); cancelAnimationFrame(raf); actAt = 0;
      parade = STAFF.map((p) => idOf.get(p.name)).filter((id) => id != null).map((id) => ({ id })); // 땅 위 행렬도 전사자만(조직도 순)
      roll.innerHTML = rollHTML(sh);
      el.querySelector(".cr-nw").innerHTML = `<small>NEW GAME</small><div class="nw-big">${esc(sh.sub || "2027")}</div><div class="nw-sub">U PLEAT · 2회차</div><div class="nw-ps">PRESS START${sh.sub ? " · 2027" : ""}</div>`;
      el.hidden = false; bg.conf = []; bg.dawn = 0;
      sizeBg(); measure();
      // 상영 중에 화면을 새로 열었으면(8초 넘게 지남) 그 시점부터 이어서
      const ago = Date.now() - (sh.at || Date.now());
      t0 = performance.now() - (sh.step === 0 && ago > 8000 ? ago : 0);
      phase = -1; go(sh.step || 0, false);
      if ((sh.step || 0) === 2) bg.dawn = 1;
      lastDraw = 0; raf = requestAnimationFrame(frame);
    },
    step(sh) {
      if (el.hidden || sh.step === phase) return;
      go(sh.step, sh.step === phase + 1);
      if (sh.step === 0) { const y = yAt((performance.now() - t0) / 1000); roll.style.transform = `translate3d(0, ${-y}px, 0)`; }
    },
    stop() { clearT(); cancelAnimationFrame(raf); raf = 0; el.hidden = true; roll.innerHTML = ""; parade = []; phase = -1; },
  };
}
