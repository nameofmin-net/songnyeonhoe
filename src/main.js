// 송년회 메타버스 광장 — pixelfx 기반
import { createFrame, createFx, composite, painterFor, hex, rgb, sparkle } from "../pixelfx/core/index.js";
import * as charmed from "../pixelfx/fx/status/charmed.js";
import * as sleep from "../pixelfx/fx/status/sleep.js";
import * as confused from "../pixelfx/fx/status/confused.js";
import * as stunned from "../pixelfx/fx/status/stunned.js";
import * as exclamation from "../pixelfx/fx/ui/exclamation.js";
import { bigTree, drawTreeLights, stage as podium } from "./bigtree.js";
import { renderSprite, actorFor, SW, SH } from "./characters.js";
import * as respawnBeam from "../pixelfx/fx/spawn/respawn-beam.js";
import * as confetti from "../pixelfx/fx/ui/confetti.js";
import * as beer from "./beer.js";
import * as transform from "./transform.js";
import { drawSpecial, floatOf } from "./special.js";
import { createCurtain } from "./curtain.js";
import { QR } from "./qrdata.js";
import { buildOfficeBg, officeLayout } from "./office.js";
import { dollSprite } from "./doll.js";
import { buildQuizBg, WALL, O_ZONE, X_ZONE, setQuizW } from "./quiz.js";
import { createStage } from "./stagebg.js";
import { mountStadium } from "./stadium.js";
import { mountStageTimer } from "./gametimer.js";
import { sfx, setSound, soundOn, savedPref, setTrack, setMusic } from "./audio.js";
import { mountController } from "./controller.js";
import { playIntro, closeIntro, revealIntro, INTROS } from "./intros.js";
import { startPixmoji, fillPixText } from "./pixmoji.js";
import { createGiftMaster } from "./giftmaster.js";
import { createGiftAds } from "./giftads.js";
import { createCredits } from "./credits.js";
import { allTables, tableLabel, raceNow, adminKey, API, ALL, MAX, sortedByName, avatarURL, mountEntry, connectLive, sendJoin, sendCheers, resetAll, styleOf, chatItemHTML, giftURL } from "./joinform.js";

const H = 360;
// 광장 가로폭은 화면에 맞춰 정한다: 좌우 패널(236+300) 고정, 남는 공간을 광장이 꽉 채움
// 관리자 PC(관리자 비밀번호가 저장된 큰 화면): 왼쪽에 컨트롤러를 붙인다
// 🔌 로컬 전용 모드: local-tv.html은 늘 TV(localroom.js · 컨트롤러는 따로 local-ctl.html)
const LOCAL = globalThis.__localBus?.role || "";
const ADMINPC = LOCAL ? false : innerWidth >= 1000 && !/[?&](watch|noadmin)/.test(location.search) && !!adminKey.get();
const LEFTW = ADMINPC ? 380 : 236;
if (ADMINPC) document.body.classList.add("adminpc");
// TV(관리자 PC가 아닌 큰 화면): 광장은 16:9(640×360). 평소엔 좌우 패널(참석·QR·대기 / 점수·채팅)을 두고,
// 게임·시상·표지 같은 화면을 켤 때(awarding·scoring)만 패널 없이 무대가 화면을 꽉 채운다(body.full). 예전 배치는 ?side
const TV = LOCAL ? LOCAL === "tv" : innerWidth >= 1000 && !ADMINPC && !/[?&](watch|side)(=|&|$)/.test(location.search);
if (TV) document.body.classList.add("tv");
if (LOCAL) document.body.classList.add("local"); // 로컬: 입장 QR·참석 명단 숨김(폰이 못 들어온다)
let FULL = false; // 지금 전체 화면인지(resize가 정한다)
// TV: 광장 가로폭을 화면 비율에 맞춘다(1920×1080 → 640, 1920×1200 → 576) → 광장·게임·시상이 화면을 위아래·양옆 빈칸 없이 꽉 채움
const W = (() => { if (TV) return Math.max(560, Math.min(720, Math.round((H * innerWidth) / innerHeight / 2) * 2)); const aw = innerWidth - 24 - LEFTW - 300 - 24, ah = innerHeight - 20; if (innerWidth < 1000) return 640; return Math.max(400, Math.min(760, Math.round((H * aw / ah) / 2) * 2)); })();
setQuizW(W);
const CX = W / 2, FY = 216; // 광장 중심
// 📱 입장 QR 배지(TV 전체 화면만, 광장 좌표): 왼쪽 아래 화단 위. 게임·시상 중엔 숨김
// 배지 자리(+이름표 몫)로는 사람이 걸어 들어가지 않는다(blocked) — 배지가 캐릭터·글자를 가리지 않게
// 무대 안 QR 배지: 광장은 왼쪽 패널에 QR이 있고 전체 화면은 게임·시상 중이라 지금은 쓰지 않는다(켜려면 TV일 때 { x0: 4, y0: 262, x1: 76, y1: 356 })
const QRB = null;
// TV 광장은 왼쪽 아래에 '송년회 참석 중'+QR 창이 떠 있다(index.src.html) → 그 밑(광장 좌표 PANB)으로는 걸어 들어가지 않고, 이름표·말풍선도 비켜 선다
let PANB = null;
const panOn = () => !!PANB && document.body.classList.contains("plazaon");
// 광장 장면일 때만(시상·게임·달리기·초성 화면이 아닐 때) 왼쪽 아래 창을 띄운다
if (TV) setInterval(() => {
  const b = document.body.classList, on = !b.contains("awarding") && !b.contains("scoring") && !quizVis && !quizSt.q && !syncSt.s && !raceSt.r && !choSt.c;
  if (b.contains("plazaon") !== on) b.toggle("plazaon", on);
}, 150);
const inQR = (x, y) => (!!QRB && x < QRB.x1 + 10 && y > QRB.y0 - 8) || (panOn() && x < PANB.x1 + 6 && y > PANB.y0 - 6);
const qrShown = () => !!QRB && !document.body.classList.contains("awarding") && !document.body.classList.contains("scoring");
let qrVis = false; // 지금 배지가 떠 있는지(tick이 장면에 맞춰 켜고 끈다)
const TY = 148; // 대형 트리 밑동(위쪽 12시 방향, 예전 단상 자리)
const params = new URLSearchParams(location.search);
// 휴대폰에서는 광장 대신 입장(채팅) 페이지로
// ?watch: 휴대폰 '광장 보기'(광장만 꽉 차게, 세로로 들면 돌려서 가로로, 소리·음악 없음, 30fps)
const WATCH = params.has("watch");
if (WATCH) document.body.classList.add("watch");
if (matchMedia("(max-width: 760px) and (pointer: coarse)").matches && !params.has("plaza") && !WATCH) location.replace("join.html");

// ---------- 화면 ----------
const stage = document.getElementById("stage");
const cv = document.getElementById("world");
const ov = document.getElementById("overlay");
const ctx = cv.getContext("2d");
const octx = ov.getContext("2d");
cv.width = W; cv.height = H;
const img = ctx.createImageData(W, H);
let S = 3, dpr = 1, rot = false;
function resize() {
  if (WATCH) {
    rot = innerHeight > innerWidth;
    const vw = rot ? innerHeight : innerWidth, vh = rot ? innerWidth : innerHeight;
    S = Math.max(0.5, Math.min(vw / W, vh / H));
    const cw = Math.round(W * S), ch = Math.round(H * S), row = document.getElementById("row");
    for (const c of [cv, ov]) { c.style.width = cw + "px"; c.style.height = ch + "px"; }
    stage.style.width = row.style.width = cw + "px"; stage.style.height = row.style.height = ch + "px";
    row.style.transform = `translate(-50%, -50%)${rot ? " rotate(90deg)" : ""}`;
    dpr = devicePixelRatio || 1; ov.width = Math.round(cw * dpr); ov.height = Math.round(ch * dpr);
    return;
  }
  FULL = TV; // TV는 늘 무대가 화면 전체(채팅·대기 칸 없음). 광장일 땐 '송년회 참석 중'+QR만 왼쪽 아래에 작게 뜬다
  document.body.classList.toggle("full", FULL);
  if (FULL) {
    // 16:9 무대를 창 안에 최대로(창 비율이 다르면 위아래나 양옆이 검게 남는다)
    S = Math.min(innerWidth / W, innerHeight / H);
    const cw = Math.round(W * S), ch = Math.round(H * S);
    for (const c of [cv, ov]) { c.style.width = cw + "px"; c.style.height = ch + "px"; c.style.left = "0px"; c.style.right = "auto"; }
    const lab = document.getElementById("syncLabels"); if (lab) { lab.style.left = "0px"; lab.style.width = cw + "px"; lab.style.right = "auto"; }
    stage.style.width = cw + "px"; stage.style.height = ch + "px";
    document.getElementById("row").style.height = ch + "px";
    dpr = devicePixelRatio || 1; ov.width = Math.round(cw * dpr); ov.height = Math.round(ch * dpr);
    // 왼쪽 아래 창의 자리를 광장 좌표로
    const L = document.querySelector(".col.left"), lr = L && getComputedStyle(L).display !== "none" ? L.getBoundingClientRect() : null, sr = cv.getBoundingClientRect();
    PANB = lr && lr.width ? { x0: 0, y0: (lr.top - sr.top) / S, x1: (lr.right - sr.left) / S, y1: H } : PANB;
    return;
  }
  const awarding = document.body.classList.contains("awarding") || document.body.classList.contains("scoring");
  const wide = innerWidth >= 1000, noR = !ADMINPC && ((document.body.classList.contains("awarding") && !document.body.classList.contains("scoring")) || document.body.classList.contains("syncing")), side = wide ? (awarding && !ADMINPC ? 0 : LEFTW + 12) + (noR ? 0 : 300 + 12) : 0;
  document.body.classList.toggle("narrow", !wide);
  const avail = Math.min((innerWidth - 24 - side) / W, ((wide ? innerHeight : innerHeight * 0.62) - 20) / H);
  S = Math.max(1, avail);
  const cw = Math.round(W * S), ch = Math.round(H * S);
  // 왼쪽 칸이 빠진 동안(게임·시상)은 무대를 가로로 꽉 채우고, 광장 그림은 가운데에 둔다
  const sw = wide && awarding && !ADMINPC ? Math.max(cw, Math.floor(innerWidth - 24 - side)) : cw, off = Math.floor((sw - cw) / 2);
  for (const c of [cv, ov]) { c.style.width = cw + "px"; c.style.height = ch + "px"; c.style.left = off + "px"; c.style.right = "auto"; }
  const lab = document.getElementById("syncLabels"); if (lab) { lab.style.left = off + "px"; lab.style.width = cw + "px"; lab.style.right = "auto"; }
  stage.style.width = sw + "px"; stage.style.height = ch + "px";
  // TV 광장: 16:9 광장이 가운데 칸 높이보다 낮으므로 좌우 패널은 화면 높이를 다 쓰고 광장은 세로 가운데(index.src.html body.tv)
  document.getElementById("row").style.height = wide ? (TV ? innerHeight - 16 : ch) + "px" : "";
  // 화면이 16:9보다 넓으면 남는 가로폭을 양옆 패널이 나눠 가져 여백을 없앤다
  const extra = 0;
  const L = document.querySelector(".col.left"), R = document.querySelector(".col.right");
  if (L && R) { L.style.width = wide ? LEFTW + Math.floor(extra * 0.44) + "px" : ""; R.style.width = wide ? 300 + Math.floor(extra * 0.56) + "px" : ""; }
  dpr = devicePixelRatio || 1;
  ov.width = Math.round(cw * dpr); ov.height = Math.round(ch * dpr);
}
addEventListener("resize", resize);
// 창 비율이 크게 바뀌면 광장을 새 폭으로 다시 짓는다(명단·채팅은 서버에서 다시 받아옴)
// (창 크기 변화로 자동 새로고침하던 기능 제거: TV·모바일에서 반복 새로고침 유발)
resize();

// ---------- 배경 ----------
const C = (h) => hex(h);
const frame = createFrame(W, H);
const bg = new Uint32Array(W * H);
const staticLight = new Uint32Array(W * H);
const FLOOR_TOP = 44;
let officeOn = false, officeScene; // 사옥 모드(이스터에그)

function hash2(x, y) { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }

function buildBackground() {
  const f = createFrame(W, H), p = painterFor(f);
  // 건물 외벽
  p.rect(0, 0, W, FLOOR_TOP, C("#231d33"));
  for (let y = 2; y < FLOOR_TOP - 6; y += 5) for (let x = (y / 5) % 2 ? 0 : 6; x < W; x += 12) p.rect(x, y, 11, 1, C("#2b2440"));
  // 창문
  for (let x = 18; x < W; x += 54) {
    if (x > CX - 40 && x < CX + 30) continue;
    p.rect(x - 1, 7, 24, 20, C("#15111f"));
    p.rect(x, 8, 22, 18, C("#f2b45c"));
    p.rect(x, 8, 22, 4, C("#ffd88a"));
    p.rect(x + 10, 8, 2, 18, C("#7a4a3a"));
    p.rect(x, 16, 22, 1, C("#7a4a3a"));
    p.rect(x - 2, 27, 26, 2, C("#4a3f5e"));
    p.glow(x + 11, 18, 22, C("#ffb35a"), 0.22);
  }
  // 중앙 출입문
  p.rect(CX - 18, 6, 36, FLOOR_TOP - 6, C("#15111f"));
  p.rect(CX - 16, 8, 32, FLOOR_TOP - 8, C("#5a3a2a"));
  p.rect(CX - 1, 8, 2, FLOOR_TOP - 8, C("#3a2418"));
  p.rect(CX - 14, 10, 11, 14, C("#f7c66b")); p.rect(CX + 3, 10, 11, 14, C("#f7c66b"));
  p.glow(CX, 20, 30, C("#ffb35a"), 0.3);
  // 보도 턱
  p.rect(0, FLOOR_TOP - 4, W, 4, C("#4b445e"));
  p.rect(0, FLOOR_TOP - 4, W, 1, C("#6a6382"));
  // 바닥 타일
  for (let y = FLOOR_TOP; y < H; y++)
    for (let x = 0; x < W; x++) {
      const tx = Math.floor((x + (Math.floor((y - FLOOR_TOP) / 12) % 2) * 8) / 16), ty = Math.floor((y - FLOOR_TOP) / 12);
      const gx = (x + (ty % 2) * 8) % 16, gy = (y - FLOOR_TOP) % 12;
      const dx = x - CX, dy = (y - (TY - 4)) * 1.9, d = Math.hypot(dx, dy);
      let c;
      if (d < 104 && d > 92) c = (Math.floor(Math.atan2(dy, dx) * 8) % 2 ? "#4f5672" : "#4a516c");
      else c = hash2(tx, ty) < 0.5 ? "#373c52" : "#3a4058";
      if (gx === 0 || gy === 0) c = "#2a2d3f";
      else if (hash2(x, y) < 0.025) c = "#434a64";
      f.color[y * W + x] = C(c);
    }
  // 잔디 화단 (아래 양 모서리)
  for (const [cx, sx] of [[0, 1], [W, -1]])
    for (let y = H - 60; y < H; y++)
      for (let x = 0; x < 70; x++) {
        const px = cx === 0 ? x : W - 1 - x;
        if (x + (H - y) * 1.1 > 92) continue;
        const edge = x + (H - y) * 1.1 > 88;
        f.color[y * W + px] = C(edge ? "#2a2d3f" : hash2(px, y) < 0.12 ? "#3f7a4c" : (y + x) % 7 === 0 ? "#2f6040" : "#2b5a3c");
      }
  for (let i = 0; i < W * H; i++) { bg[i] = f.color[i]; staticLight[i] = f.light[i]; }
}

// ---------- 소품(높이 정렬되는 스프라이트) ----------
function propSprite(w, h, ox, oy, draw) {
  const f = createFrame(w, h), p = painterFor(f);
  p.place(ox, oy);
  draw(p);
  return { w, h, ox, oy, color: f.color, light: f.light };
}
const lampSpr = propSprite(14, 46, 7, 45, (p) => {
  p.rect(-3, -3, 6, 3, C("#1f1a2a"));
  p.rect(-1, -36, 2, 34, C("#2f2a40")); p.rect(-1, -36, 1, 34, C("#4b4560"));
  p.rect(-4, -42, 8, 7, C("#1f1a2a"));
  p.rect(-3, -41, 6, 5, C("#ffe2a0")); p.rect(-3, -41, 6, 1, C("#fff6da"));
  p.rect(-5, -44, 10, 2, C("#2f2a40"));
});
const benchSpr = propSprite(40, 18, 20, 16, (p) => {
  p.rect(-18, -15, 36, 3, C("#8a5a33")); p.rect(-18, -15, 36, 1, C("#b07a45"));
  p.rect(-18, -11, 36, 2, C("#7a4a2a"));
  p.rect(-19, -7, 38, 4, C("#9a6a3a")); p.rect(-19, -7, 38, 1, C("#c08a50"));
  p.rect(-16, -3, 2, 3, C("#2a2230")); p.rect(14, -3, 2, 3, C("#2a2230"));
  p.rect(-16, -12, 2, 5, C("#2a2230")); p.rect(14, -12, 2, 5, C("#2a2230"));
});
const treeSpr = propSprite(40, 58, 20, 56, (p) => {
  // 작은 크리스마스 트리
  const g = [C("#1f4a34"), C("#2b6a45"), C("#3f8a55")];
  p.rect(-2, -6, 4, 6, C("#5a3a2a"));
  for (let i = 0; i < 4; i++) {
    const y = -12 - i * 10, w = 18 - i * 4;
    for (let r = 0; r < 12; r++) {
      const ww = Math.round(w * (r / 12));
      p.rect(-ww, y - 12 + r, ww * 2 + 1, 1, g[r < 3 ? 2 : r < 8 ? 1 : 0]);
    }
  }
  p.rect(-1, -55, 3, 3, C("#ffd84a")); p.px(0, -56, C("#fff6c0"));
});
const potSpr = propSprite(20, 26, 10, 25, (p) => {
  p.rect(-6, -9, 12, 9, C("#8a4a3a")); p.rect(-7, -10, 14, 2, C("#a85a44"));
  for (let i = 0; i < 7; i++) p.circle(-5 + (i % 4) * 3.4, -14 - Math.floor(i / 4) * 5 - (i % 2) * 2, 3.2, i % 3 ? C("#2f6a44") : C("#3f8a55"));
  p.px(-2, -20, C("#e85a6a")); p.px(3, -16, C("#f2c84b"));
});

const props = [];
const blocks = []; // 발이 들어갈 수 없는 영역 [x0,y0,x1,y1]
function addProp(spr, x, y, block, glow) {
  props.push({ spr, x, y });
  if (block) blocks.push(block);
  if (glow) {
    const p = painterFor({ w: W, h: H, ox: 0, oy: 0, color: bg, light: staticLight });
    p.glow(glow[0], glow[1], glow[2], C(glow[3]), glow[4]);
  }
}
function buildProps() {
  for (const [x, y] of [[Math.round(CX - W * 0.4), 140], [Math.round(CX + W * 0.4), 140], [Math.round(CX - W * 0.4), 312], [Math.round(CX + W * 0.4), 312]]) addProp(lampSpr, x, y, [x - 4, y - 3, x + 4, y + 2], [x, y - 38, 46, "#ffcf80", 0.45]);
  for (const [x, y] of [[Math.round(CX - W * 0.31), 82], [Math.round(CX + W * 0.31), 82], [56, 200], [W - 56, 200]]) addProp(benchSpr, x, y, [x - 20, y - 6, x + 20, y + 2]);
  for (const [x, y] of [[36, 100], [W - 36, 100], [Math.round(CX - W * 0.36), 344], [Math.round(CX + W * 0.36), 344]]) addProp(treeSpr, x, y, [x - 14, y - 6, x + 14, y + 3]);
  for (const [x, y] of [[CX - 110, 262], [CX + 110, 262], [CX - 92, 150], [CX + 92, 150], [CX, 336]]) addProp(potSpr, x, y, [x - 8, y - 4, x + 8, y + 2]);
  // 대형 트리: 위쪽(단상은 없앰)
  addProp(bigTree, CX, TY, null);
  blocks.push({ ell: [CX, TY - 8, 62, 16], tree: true });
}

function blocked(x, y) {
  if (typeof quizSt !== "undefined" && quizSt.q) return x < 12 || x > W - 12 || y < WALL + 16 || y > H - 6;
  if (x < 12 || x > W - 12 || y < FLOOR_TOP + 10 || y > H - 6) return true;
  if (inQR(x, y)) return true;
  if (officeOn) {
    for (const b of OFFICE.blocks) if (x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3]) return true;
    const t = OFFICE.tree; return (((x - t.x) / 62) ** 2 + ((y - t.y + 8) / 16) ** 2 < 1);
  }
  if (x + (H - y) * 1.1 < 96 || W - x + (H - y) * 1.1 < 96) return true; // 화단
  for (const b of blocks) {
    if (b.tree && ceremony?.on) continue;
    if (b.ell) { const [cx, cy, rx, ry] = b.ell; if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1) return true; }
    else if (x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3]) return true;
  }
  return false;
}
function clearPath(x0, y0, x1, y1) {
  const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 4);
  for (let i = 1; i <= n; i++) if (blocked(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n)) return false;
  return true;
}

// ---------- 대사 ----------
const LINES = [
  "올해 고생 많으셨어요!", "건배~! 🥂", "내년에도 잘 부탁해요", "벌써 연말이라니…", "케이크 어디 있어요?",
  "사진 같이 찍어요!", "올해 최고의 순간은?", "경품 추첨 언제 해요?", "와 트리 진짜 크다 🎄", "트리 앞에서 사진 찍어요!", "다들 한 해 수고했어요 👏",
  "2차 가실 분~?", "이 노래 좋다 ♪", "새해 복 많이 받으세요!", "올해 목표 이뤘어요?", "배고파요 🍗",
  "오늘 드레스코드 레드!", "내년엔 더 잘될 거예요", "ㅋㅋㅋㅋㅋ", "소원 빌었어요 ✨", "선물 교환 하죠!",
];
const SIT_LINES = ["두근두근 누가 받을까?", "대표님 멋있어요! 👏", "박수 준비~ 👏👏", "저 상 받고 싶다…", "곧 시작한다!", "조용조용 🤫", "올해 MVP 누구일까?", "사진 찍어야지 📸", "앞에 잘 보여요?", "와 무대 멋지다", "떨린다…", "상품 뭐예요? 🎁", "기대된다 ✨", "누구 상 받을 것 같아요?"];
// 게임 중엔 게임에 맞는 대사만(평소 수다·인사는 쉬게)
const GAME_LINES = {
  quiz: ["O야 X야?", "확실해?", "나 믿고 따라와!", "이거 함정 아냐?", "에라 모르겠다", "50 대 50…", "정답 알 것 같아!", "옆 사람 따라가자", "이번엔 맞힌다!"],
  sync: ["다들 뭐 골랐어?", "눈빛 교환", "이거지!", "제발 같이 골라줘", "우리 팀 믿는다", "말하면 반칙", "싱크로 100% 가자!", "다수결이 정답!", "다들 이거 고르겠지?"],
  race: ["달려!!", "우리 팀 화이팅!", "손가락 터지겠다", "1등 가자!", "숨차…", "더 빨리!", "따라잡아!"],
  cho: ["초성 뭐였지?", "아 입에서 맴돌아", "알 것 같은데…", "힌트 주세요!", "먼저 맞힐 거야", "ㄱ…ㄴ…?", "아 그거!"],
};
const gameLines = () => (quizSt?.q ? GAME_LINES.quiz : syncSt?.s ? GAME_LINES.sync : raceSt?.r ? GAME_LINES.race : choSt?.c ? GAME_LINES.cho : null);
const CEO_LINES = ["여러분 올 한 해 정말 고생 많으셨습니다!", "자, 시상식을 시작하겠습니다 🎤", "모두 박수 한번 주세요 👏", "내년에도 함께 갑시다!", "에헴… 마이크 테스트 🎤", "오늘 다들 멋지네요!"];
const GREET = ["안녕하세요!", "오 반가워요!", "어, 왔어요?", "올해 수고 많았어요!", "여기서 보네요 ㅎㅎ"];
const REPLY = ["네 반가워요 😊", "수고하셨어요~", "건배해요! 🥂", "내년에도 화이팅!", "ㅎㅎ 안녕하세요"];
const rnd = (a, b) => a + Math.random() * (b - a);
const choose = (a) => a[Math.floor(Math.random() * a.length)];

// ---------- 머리 위 이모티콘 (픽셀) ----------
const ICONS = {
  note: { c: "#5a4ad6", rows: ["...##..", "...#.#.", "...#..#", "...#...", ".###...", "####...", ".##...."] },
  question: { c: "#2f6fd4", rows: ["..###..", ".#...#.", ".....#.", "...##..", "...#...", ".......", "...#..."] },
  sweat: { c: "#4ab0e8", rows: ["...#...", "...#...", "..###..", ".#####.", ".##.##.", ".#####.", "..###.."] },
  heart: { c: "#e8456a", rows: [".##.##.", "#######", "#######", ".#####.", "..###..", "...#...", "......."] },
  star: { c: "#e8a820", rows: ["...#...", "...#...", "#######", ".#####.", "..###..", ".##.##.", "##...##"] },
  dots: { c: "#4a4458", rows: [".......", ".......", ".......", "#.#.#..", ".......", ".......", "......."] },
  gift: { c: "#d94f4f", rows: ["..#.#..", "...#...", "#######", "#..#..#", "#######", "#..#..#", "#######"] },
  cheers: { c: "#e8a820", rows: ["#.#.#.#", "#...#..", ".#.#...", "..#..#.", "..#..#.", "..#..#.", ".###.##"] },
};
const ICON_KEYS = Object.keys(ICONS);
const BUBBLE = ["..###########..", ".#...........#.", "#.............#", "#.............#", "#.............#", "#.............#", "#.............#", "#.............#", "#.............#", ".#...........#.", "..#####.######.", "......#.#......", ".......#......."];

function drawIcon(px, py, kind, a) {
  const ink = C("#1c1624"), white = C("#ffffff"), ic = C(ICONS[kind].c);
  const p = painterFor(frame);
  BUBBLE.forEach((row, y) => [...row].forEach((ch, x) => {
    const inside = ch === "." && y > 0 && y < 10 && x > 0 && x < 14 && !((y === 1 || y === 9) && (x < 2 || x > 12));
    if (ch === "#") p.dot(px + x, py + y, ink, a);
    else if (inside) p.dot(px + x, py + y, white, a);
  }));
  // 꼬리 안쪽
  p.dot(px + 7, py + 10, white, a); p.dot(px + 7, py + 11, white, a);
  ICONS[kind].rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === "#") p.dot(px + 4 + x, py + 2 + y, ic, a); }));
}

// ---------- 주민 ----------
const FX = { charmed, sleep, confused, stunned };

class Resident {
  constructor(d, message = "") {
    this.d = d; this.name = d.name; this.style = d.npc ? d.style : styleOf(d.id); this.message = message;
    this.cache = new Map();
    this.actor = actorFor(this.sprite(0, 0, false));
    let x, y;
    do { x = rnd(20, W - 20); y = rnd(FLOOR_TOP + 14, H - 10); } while (blocked(x, y) || (Math.abs(x - CX) < 76 && y < TY + 6 && y > TY - 160) || people.some((o) => Math.hypot(o.x - x, o.y - y) < 18));
    this.x = x; this.y = y;
    this.state = "idle"; this.timer = rnd(0.3, 3); this.dir = 0; this.flip = false; this.t = rnd(0, 9);
    this.speed = rnd(16, 26); this.blinkAt = rnd(1, 4);
    this.fx = []; this.icon = null; this.speech = null; this.chatCool = rnd(3, 10);
  }
  sprite(dir, step, blink) {
    const k = dir * 10 + step + (blink ? 5 : 0);
    let s = this.cache.get(k);
    if (!s) this.cache.set(k, (s = shrinkSpr(renderSprite(quizVis ? { ...this.style, sp: "track" } : this.style, dir, step, blink))));
    return s;
  }
  get busy() { return this.state === "chat" || this.state === "ride" || this.fx.some((f) => f.loop); }
  // prio 1 = 사람이 직접 한 말(채팅·입장 인사·이모티콘), 0 = 저절로 나오는 잡담(자리가 없으면 생략됨 — drawOverlay)
  say(text, dur, prio = 0) { const now = performance.now() / 1000; this.speech = { text, until: now + (dur ?? 2.4 + text.length * 0.09), at: now, prio }; }
  // 게임 대사: 게임 중엔 바로 옆(말풍선 크기만큼)에 말풍선이 떠 있으면 건너뛴다 — 무리 속 말풍선끼리 겹쳐 글자가 안 읽히던 문제. 채팅·입장 한마디는 say 그대로
  sayG(text, dur) { if (gameLines() && people.some((q) => q !== this && q.speech && Math.abs(q.x - this.x) < 180 / S && Math.abs(q.y - this.y) < 50 / S)) return false; this.say(text, dur); return true; }
  pop(kind) { this.icon = { kind: kind ?? choose(ICON_KEYS), t: 0, dur: rnd(1.8, 2.8) }; }
  play(mod, loop, dur) {
    const fx = createFx(mod, { x: Math.round(this.x), y: Math.round(this.y), actor: this.actor, seed: this.d.id * 7 + Math.floor(Math.random() * 99) });
    this.fx.push({ fx, loop, end: loop ? dur : Infinity, age: 0 });
  }
  react() {
    const r = Math.random();
    if (this.state === "ride") { this.say(choose(this.d.rideLines || this.d.lines || LINES)); return; }
    if (this.d.npc && r < 0.6) { this.sayG(choose(gameLines() || this.d.lines)); if (Math.random() < 0.4) this.play(confetti, false); this.hop = 0.7; return; }
    if (gameLines() && !this.d.npc) { if (r < 0.2) this.sayG(choose(gameLines())); return; } // 게임 중엔 대사만(이모지·이펙트 X)
    if (r < 0.34) { const g = gameLines(); this.say(g ? choose(g) : this.message && Math.random() < 0.35 ? this.message : choose(LINES)); }
    else if (r < 0.62) this.pop();
    else if (r < 0.74) { this.play(exclamation, false); }
    else {
      const key = choose(["charmed", "charmed", "confused", "stunned", "sleep"]);
      this.state = "idle"; this.dir = 0;
      this.timer = key === "sleep" ? rnd(4, 6) : rnd(2.4, 3.4);
      this.play(FX[key], true, this.timer);
    }
  }
  pickTarget() {
    const stuck = blocked(this.x, this.y); // 막힌 곳(QR 배지 자리 등)에 들어와 있으면 길 검사 없이 빠져나간다
    for (let i = 0; i < 30; i++) {
      const a = Math.random() * Math.PI * 2, d = rnd(30, 150);
      const tx = this.x + Math.cos(a) * d, ty = this.y + Math.sin(a) * d * 0.7;
      if (!blocked(tx, ty) && (stuck || clearPath(this.x, this.y, tx, ty))) { this.tx = tx; this.ty = ty; return true; }
    }
    return false;
  }
  update(dt, now) {
    this.t += dt; this.chatCool -= dt;
    if (this.hop > 0) this.hop -= dt;
    // 관종 모드에 밀려나는 중
    if (this.shove > 0) {
      this.shove -= dt; const k = Math.min(1, this.shove / 0.5);
      const nx = this.x + this.kx * k * dt, ny = this.y + this.ky * k * dt;
      if (!blocked(nx, ny)) { this.x = nx; this.y = ny; } else this.shove = 0;
    }
    // 👊 퇴장: 빙글빙글 돌며 하늘 저편으로 날아가 사라진다
    if (this.out) {
      const o = this.out; o.t += dt; this.x += this.kx * dt; this.y += this.ky * dt;
      const sp = Math.floor(this.t * 16) % 4; this.dir = [0, 2, 1, 2][sp]; this.flip = sp === 3;
      for (const f of this.fx) { f.age += dt; f.fx.update(dt); }
      if (this.speech && now > this.speech.until) this.speech = null;
      if (o.t > 1.6 || this.x < -60 || this.x > W + 60) { this.out = null; setTimeout(() => removeOut(this), 0); }
      return;
    }
    if (this.swap && this.t >= this.swap.at) { this.setStyle(this.swap.st); this.swap = null; }
    if (this.dance > 0) { this.dance -= dt; this.dir = [0, 2, 1, 2][Math.floor(this.t * 5) % 4]; this.flip = Math.floor(this.t * 5) % 4 === 3; if (this.dance <= 0) { this.dir = 0; this.flip = false; } }
    for (const f of this.fx) {
      f.age += dt; f.fx.update(dt);
      f.fx.options.x = Math.round(this.x); f.fx.options.y = Math.round(this.y);
      if (f.loop && f.age > f.end) f.fx.stop();
    }
    this.fx = this.fx.filter((f) => !f.fx.done());
    if (this.icon && (this.icon.t += dt) > this.icon.dur) this.icon = null;
    if (this.speech && now > this.speech.until) this.speech = null;
    if (this.pending && now > this.pending.at) { this.say(this.pending.text); this.pending = null; }
    if (this.entering !== undefined) {
      this.entering += dt;
      if (this.entering > 1.75) {
        this.entering = undefined;
        this.play(confetti, false); sfx.pop();
        if (this.message) this.say(this.message, 7, 1);
      }
      return;
    }

    // 👊 날리러 달려가는 중
    if (this.dash) {
      const k = this.dash, v = k.who, side = -k.dirX, tx = v.x + side * 11, ty = v.y;
      const dx = tx - this.x, dy = ty - this.y, d = Math.hypot(dx, dy); k.t += dt;
      if (d < 3 || k.t > 1.5 || v.hidden || v.out) { this.dash = null; kickHit(this, v, k.dirX); return; }
      const step = Math.min(d, 260 * dt); this.x += (dx / d) * step; this.y += (dy / d) * step;
      this.state = "walk"; this.dir = Math.abs(dx) > Math.abs(dy) ? 2 : dy < 0 ? 1 : 0; this.flip = dx < 0; this.tx = this.x; this.ty = this.y;
      return;
    }
    if (this.state === "ride") return; // 업혀 가는 중: 위치는 npcRide()가 정한다
    if (this.seat && this.state !== "chat") { this.seatLogic(dt); return; }
    if (this.state === "walk") {
      // 자리(시상식 좌석 등)로 걸어가던 중 자리가 풀리면 목표가 없다 → 그대로 두면 좌표가 NaN이 돼 캐릭터가 사라지고 트리 폭발 때 멈춤
      if (!Number.isFinite(this.tx + this.ty)) { this.tx = this.x; this.ty = this.y; }
      const dx = this.tx - this.x, dy = this.ty - this.y, d = Math.hypot(dx, dy);
      if (d < 1.5) { this.state = "idle"; this.timer = rnd(1.2, 4.5); if (Math.random() < 0.55) this.dir = 0; if (Math.random() < 0.6) this.react(); return; }
      const vx = (dx / d) * this.speed, vy = (dy / d) * this.speed;
      let nx = this.x + vx * dt, ny = this.y + vy * dt;
      // 살짝 서로 비켜가기
      for (const o of people) {
        if (o === this || o.state === "ride") continue;
        const ex = nx - o.x, ey = (ny - o.y) * 1.6, e = Math.hypot(ex, ey);
        if (e > 0 && e < 10) { nx += (ex / e) * 12 * dt; ny += (ey / e) * 8 * dt; }
      }
      if (!blocked(nx, ny) || blocked(this.x, this.y)) { this.x = nx; this.y = ny; } else { this.state = "idle"; this.timer = rnd(0.3, 1); }
      if (Math.abs(vx) > Math.abs(vy) * 0.9) { this.dir = 2; this.flip = vx < 0; } else this.dir = vy > 0 ? 0 : 1;
      if (Math.random() < dt * (this.d.npc ? 0.09 : 0.04)) this.sayG(choose(gameLines() || this.d.lines || LINES));
    } else if (this.state === "chat") {
      if ((this.timer -= dt) <= 0) { this.state = "idle"; this.timer = rnd(0.5, 1.5); }
    } else {
      if ((this.timer -= dt) <= 0 && !this.fx.some((f) => f.loop)) {
        if (this.pickTarget()) this.state = "walk"; else this.timer = rnd(0.5, 1.5);
      }
    }
  }
  /** 시상식 준비: 자리로 걸어가서 앉아(또는 서서) 단상을 본다 */
  seatLogic(dt) {
    const s = this.seat;
    // 경유지(탕비실 출입구 등)를 먼저 지난다
    if (s.via && s.via.length) {
      const v = s.via[0], ex = v.x - this.x, ey = v.y - this.y, e = Math.hypot(ex, ey);
      if (e < 2) { s.via.shift(); return; }
      this.state = "walk"; const sp = this.speed * 1.5;
      this.x += (ex / e) * Math.min(sp * dt, e); this.y += (ey / e) * Math.min(sp * dt, e);
      if (Math.abs(ex) > Math.abs(ey) * 0.9) { this.dir = 2; this.flip = ex < 0; } else this.dir = ey > 0 ? 0 : 1;
      return;
    }
    const dx = s.x - this.x, dy = s.y - this.y, d = Math.hypot(dx, dy);
    if (s.jump && d > 1.5 && d < 40) {
      // 단상 앞에 오면 폴짝 올라간다
      this.x = s.x; this.y = s.y; this.hop = 0.7; this.say(choose(CEO_LINES), 4); return;
    }
    if (d > 1.5) {
      if (this.timer > 0 && this.state !== "walk") { this.timer -= dt; return; } // 감정표현 중엔 잠깐 멈춤
      const tx = s.jump ? s.jx : s.x, ty = s.jump ? s.jy : s.y, ex = tx - this.x, ey = ty - this.y, e = Math.max(0.001, Math.hypot(ex, ey));
      const sp = s.v ? Math.max(s.v, this.speed) : this.speed * (s.flee ? 7 : s.fast ? 4.2 : 1.5);
      if (e < 1.5 && s.jump) { this.x = s.x; this.y = s.y; this.hop = 0.7; this.say(choose(CEO_LINES), 4); return; }
      this.state = "walk";
      this.x += (ex / e) * Math.min(sp * dt, e); this.y += (ey / e) * Math.min(sp * dt, e);
      if (Math.abs(ex) > Math.abs(ey) * 0.9) { this.dir = 2; this.flip = ex < 0; } else this.dir = ey > 0 ? 0 : 1;
      return;
    }
    if (s.flee) { this.zapped = true; this.seat = null; return; }
    if (s.leave) { this.seat = null; this.state = "idle"; this.timer = rnd(0.5, 2); return; }
    this.x = s.x; this.y = s.y;
    if (s.office) {
      if (!s.said) { s.said = true; this.state = s.stand ? "idle" : "sit"; this.dir = s.face ?? 1; this.flip = !!s.flip; this.say(choose(OFFICE_LINES[s.kind].hi), 4); if (s.kind === "coffee" || s.kind === "water") this.react(); }
      s.t = (s.t || 0) + dt;
      if (s.t > s.stay) { // 일어나서 떠난다(탕비실이면 출입구로)
        const inK = s.kind === "bar" || s.kind === "coffee" || s.kind === "water";
        this.seat = inK ? { x: OFFICE.doorOut.x, y: OFFICE.doorOut.y, stand: true, leave: true, via: [{ ...OFFICE.doorIn }] } : null;
        if (!inK) { this.state = "idle"; this.timer = rnd(0.5, 2); this.y += 4; }
        if (Math.random() < 0.5) this.say(choose(OFFICE_LINES[s.kind].bye), 2.6);
        return;
      }
      this.state = s.stand ? "idle" : "sit"; this.dir = s.face ?? 1; this.flip = !!s.flip;
      if (Math.random() < dt * 0.05) this.say(choose(OFFICE_LINES[s.kind].mid), 3.2);
      return;
    }
    if (this.state === "walk") { this.state = s.stand ? "idle" : "sit"; this.timer = 0; if (s.land) { s.land = false; this.hop = 0.5; } } // land: 도착하면 폴짝
    if (this.dance > 0) return;
    if (this.timer > 0) { this.timer -= dt; return; }
    this.state = s.stand ? "idle" : "sit"; this.dir = s.face ?? 1; this.flip = !!s.flip;
    // 게임 중엔 대표님도 게임 대사(예전엔 싱크로율 무리 속에서도 '시상식을 시작하겠습니다'를 자주 말했다)
    const g = gameLines(), ceo = this.d.name === CEO_NAME && !g, lines = ceo ? CEO_LINES : this.d.npc ? this.d.lines : g || SIT_LINES;
    if (Math.random() < dt * (ceo ? 0.12 : this.d.npc ? 0.05 : 0.012)) this.sayG(choose(lines), 3.2);
  }
  /** 복장이 바뀌면 스프라이트·이펙트용 실루엣을 다시 만든다 */
  setStyle(st) {
    this.style = st; this.cache.clear();
    this.actor = actorFor(this.sprite(0, 0, false));
    for (const f of this.fx) f.fx.options.actor = this.actor;
  }
  /** 휴대폰에서 누른 이모티콘을 광장에서 몸으로 보여준다 */
  emote(kind, m) {
    if (this.hidden) return;
    if (this.state === "ride") { if (kind === "cheers") this.play(beer, false); return; }
    this.state = "idle"; this.dir = 0; this.flip = false; this.pending = null;
    const hold = (t) => (this.timer = Math.max(this.timer, t));
    if (kind === "cheers") { this.play(beer, false); sfx.cheers(); this.hop = 0.5; hold(1.9); }
    else if (kind === "wave") { this.say("안녕하세요! 👋", 2.6, 1); this.hop = 0.6; hold(1.6); }
    else if (kind === "heart") { this.play(charmed, true, 2.4); hold(2.4); }
    else if (kind === "party") { this.play(confetti, false); sfx.pop(); this.pop("star"); this.hop = 0.6; hold(2.6); }
    else if (kind === "dance") { this.dance = 2.6; this.pop("note"); hold(2.6); }
    else if (kind === "laugh") { this.say("ㅋㅋㅋㅋㅋ", 2.2, 1); this.pop("sweat"); this.hop = 0.9; hold(1.6); }
    else if (kind === "wow") { this.play(exclamation, false); hold(1.4); }
    else if (kind === "sleepy") { this.play(sleep, true, 3.2); hold(3.2); }
    else if (kind === "focus") { this.say("집중!!! 📢", 2.8, 1); this.hop = 0.9; this.play(confetti, false); hold(2.4); focusBlast(this); }
    else if (kind === "kick") kickStart(this, people.find((p) => p.d.id === m?.target));
  }
  /** 복장 변경: 변신 이펙트를 틀고, 섬광이 가장 밝을 때 새 옷으로 바꾼다 */
  transformTo(st) {
    if (this.hidden) { this.setStyle(st); return; }
    this.state = "idle"; this.dir = 0; this.flip = false; this.dance = 0;
    this.timer = Math.max(this.timer, transform.meta.duration);
    this.play(transform, false); sfx.transform();
    this.swap = { st, at: this.t + transform.SWAP };
  }
  get beering() { return this.fx.some((f) => f.fx.meta === beer.meta); }
  get hidden() {
    const b = this.fx.find((f) => f.fx.meta === respawnBeam.meta);
    return b ? respawnBeam.actorAlpha(b.fx.t) === 0 : false;
  }
  enter() {
    this.state = "idle"; this.dir = 0; this.timer = 4.2;
    this.play(respawnBeam, false);
    this.entering = 0;
  }
  draw() {
    if (this.zapped) return;
    if (this.hidden) { for (const f of this.fx) f.fx.draw(frame, "back"); return; }
    const walking = this.state === "walk";
    const step = walking ? Math.floor(this.t * 7) % 4 : 0;
    const blink = !walking && this.t % this.blinkAt < 0.13;
    const sleeping = this.fx.some((f) => f.fx.meta.name === "Sleep");
    const spr = this.sprite(this.dir, step, blink && !sleeping);
    let bob = walking && step % 2 === 1 ? 1 : 0;
    if (this.hop > 0) bob = Math.round(Math.abs(Math.sin(this.hop * Math.PI * 3)) * 4);
    if (this.dance > 0) bob = Math.round(Math.abs(Math.sin(this.t * Math.PI * 5)) * 3);
    if (this.out) bob = Math.round(this.out.t * this.out.t * 110 + this.out.t * 50);
    const sp = this.style.sp;
    bob += floatOf(sp, this.t);
    if (this.d.hoppy && walking) bob += Math.round(Math.abs(Math.sin(this.t * 9)) * (this.carrying ? 3 : 2));
    this.lastBob = bob;
    if (this.state === "ride") bob = (this.lift || 0) + (this.mount?.lastBob || 0);
    const x0 = Math.round(this.x) - (PW >> 1), y0 = Math.round(this.y) - PH - bob;
    this.spo = sp && sp !== "none" ? { x0, y0, cx: Math.round(this.x), fy: Math.round(this.y), t: this.t, spr, w: PW, h: PH, flip: this.flip, dir: this.dir, seed: Math.abs(this.d.id) } : null;
    // 그림자
    const p = painterFor(frame);
    if (this.state !== "ride" && !this.onStage) for (let dx = -6; dx <= 6; dx++) for (let dy = -1; dy <= 1; dy++) if ((dx / 6.5) ** 2 + dy * dy < 1.2) p.blendPx(Math.round(this.x) + dx, Math.round(this.y) + dy - 1, 0xff1a1222, 0.45);
    for (const f of this.fx) f.fx.draw(frame, "back");
    if (this.spo) drawSpecial(painterFor(frame), this.style.sp, "back", this.spo);
    if (this.state === "sit") {
      // 앉은 모습: 다리를 감추고 몸을 내린다(뒤에서 본 모습)
      blit(spr, PW, PSIT, x0, y0 + 4, this.flip);
      const cut = spr.slice(); cut.fill(0, PW * PSIT); this.last = { spr: cut, x0, y0: y0 + 4, flip: this.flip };
    } else {
      blit(spr, PW, PH, x0, y0, this.flip);
      this.last = { spr, x0, y0, flip: this.flip };
    }
  }
  drawFront() {
    if (this.zapped) return;
    if (this.spo && !this.hidden) drawSpecial(painterFor(frame), this.style.sp, "front", this.spo);
    for (const f of this.fx) f.fx.draw(frame, "front");
    if (this.icon) {
      const u = this.icon.t, rise = u < 0.18 ? Math.round((1 - u / 0.18) * 5) : 0;
      const a = u < 0.12 ? u / 0.12 : u > this.icon.dur - 0.25 ? (this.icon.dur - u) / 0.25 : 1;
      drawIcon(Math.round(this.x) - 7, Math.round(this.y) - PH - 14 + rise, this.icon.kind, a);
    }
  }
}

// 광장 사람 크기 줄이기(18×28 → 15×23): 얼굴(눈·입) 줄은 남기고 머리 위·몸통·다리 줄과 양옆 칸을 뺀다
const DROP_C = new Set([2, 8, 15]), DROP_R = new Set([2, 14, 17, 20, 24]);
const KEEP_C = [...Array(SW).keys()].filter((x) => !DROP_C.has(x)), KEEP_R = [...Array(SH).keys()].filter((y) => !DROP_R.has(y));
const PW = KEEP_C.length, PH = KEEP_R.length, PSIT = KEEP_R.filter((y) => y < 22).length;
function shrinkSpr(spr) {
  const out = new Uint32Array(PW * PH);
  KEEP_R.forEach((sy, y) => KEEP_C.forEach((sx, x) => { out[y * PW + x] = spr[sy * SW + sx]; }));
  return out;
}
function blit(spr, w, h, x0, y0, flip) {
  const C = frame.color;
  for (let y = 0; y < h; y++) {
    const sy = y0 + y; if (sy < 0 || sy >= H) continue;
    for (let x = 0; x < w; x++) {
      const c = spr[y * w + (flip ? w - 1 - x : x)];
      if (!c) continue;
      const sx = x0 + x; if (sx < 0 || sx >= W) continue;
      C[sy * W + sx] = c;
    }
  }
}
function blitProp(pr, fromRow = 0) {
  const s = pr.spr, x0 = pr.x - s.ox, y0 = pr.y - s.oy;
  for (let y = fromRow; y < s.h; y++) for (let x = 0; x < s.w; x++) {
    const c = s.color[y * s.w + x];
    if (!c) continue;
    const sx = x0 + x, sy = y0 + y;
    if (sx >= 0 && sy >= 0 && sx < W && sy < H) frame.color[sy * W + sx] = c;
  }
}

// ---------- 장식: 전구 줄, 눈 ----------
const BULBS = ["#ff5a5a", "#ffd84a", "#5ae08a", "#5ab4ff", "#ff8ad8"].map(C);
function drawGarland(time) {
  const p = painterFor(frame);
  for (let x = 0; x < W; x++) {
    const y = 4 + Math.round(Math.abs(Math.sin((x / W) * Math.PI * 6)) * 6);
    p.put(x, y, C("#1a1522"));
    if (x % 12 === 6) {
      const i = (x / 12) | 0, on = Math.sin(time * 3 + i * 1.7) > -0.4, c = BULBS[i % BULBS.length];
      p.put(x, y + 1, on ? c : 0xff3a3040); p.put(x, y + 2, on ? c : 0xff3a3040);
      if (on) p.glow(x, y + 2, 7, c, 0.3);
    }
  }
}
const flakes = Array.from({ length: 70 }, () => ({ x: Math.random() * W, y: Math.random() * H, v: rnd(8, 18), w: rnd(0, 6) }));
function drawSnow(dt, time) {
  const p = painterFor(frame), white = C("#eef2ff");
  for (const f of flakes) {
    f.y += f.v * dt; f.x += Math.sin(time * 1.3 + f.w) * 6 * dt;
    if (f.y > H) { f.y = -2; f.x = Math.random() * W; }
    p.dot(Math.round(f.x), Math.round(f.y), white, 0.7);
  }
}

// ---------- 텍스트 레이어 (이름·말풍선·현수막) ----------
function pixelBox(c, x, y, w, h, u, fill, ink) {
  c.fillStyle = ink;
  c.fillRect(x + u, y, w - 2 * u, h); c.fillRect(x, y + u, w, h - 2 * u);
  c.fillStyle = fill;
  c.fillRect(x + u, y + u, w - 2 * u, h - 2 * u);
}
function wrap(c, text, maxW, max = 3) {
  if (c.measureText(text).width <= maxW) return [text];
  const out = []; let cur = "";
  for (const word of text.split(/(?<= )/)) {
    if (c.measureText(cur + word).width <= maxW) { cur += word; continue; }
    if (cur) { out.push(cur.trimEnd()); cur = ""; }
    // 한 단어가 너무 길면 글자 단위로 자른다
    for (const ch of [...word]) {
      if (c.measureText(cur + ch).width > maxW && cur) { out.push(cur); cur = ch; } else cur += ch;
    }
  }
  if (cur.trim()) out.push(cur.trimEnd());
  if (out.length <= max) return out;
  // 줄이 넘치면 마지막 줄 끝을 …로(말이 잘린 걸 알 수 있게)
  let l = [...out[max - 1]];
  while (l.length && c.measureText(l.join("") + "…").width > maxW) l.pop();
  return [...out.slice(0, max - 1), l.join("").trimEnd() + "…"];
}
const hitBox = (a, x, y, w, h) => x < a[0] + a[2] && x + w > a[0] && y < a[1] + a[3] && y + h > a[1];
function drawOverlay() {
  const c = octx, u = Math.max(1, Math.round(S / 1.5)), SWp = W * S, SHp = H * S;
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.clearRect(0, 0, ov.width, ov.height);
  c.textAlign = "center"; c.textBaseline = "middle";
  // TV 전체 화면: 글자도 무대 크기에 비례(어느 해상도든 1920×1080과 같은 구도). 그 밖(관리자 PC·휴대폰)은 읽히는 최소 크기 유지
  const big = FULL ? Math.round(S * 6) : S >= 4 ? 22 : S >= 2 ? 15 : 11;
  const small = FULL ? S * 3.7 : S >= 4 ? 15 : S >= 2 ? 11 : 10;
  const nameF = Math.round(small * 1.3), talkF = Math.round(small * 1.5);
  const placed = []; // 말풍선끼리 겹치지 않게 이미 놓인 사각형(현수막·말풍선)
  // 왼쪽 아래 QR 배지가 떠 있으면 그 높이의 글자는 배지 오른쪽으로 비켜 선다
  const qr = qrVis ? QRB : panOn() ? PANB : null, minX = (y) => (qr && y > qr.y0 * S ? qr.x1 * S + 4 : 4);

  // 현수막(퀴즈 운동장·싱크로율 화면에선 숨김 — 싱크로율 질문판·정답판 뒤로 비쳐 글자가 겹쳐 보였다)
  if (!quizVis && !officeOn && !syncSt.vis) {
    // 상단 카드: 파란 판에 큰 글자(광장 폭의 80%를 넘지 않게 글자 크기를 맞춤)
    const t = "2026 유플리트 송년회", cx = CX * S, cy = 30 * S;
    let bf = Math.round(big * 1.5); c.font = `bold ${bf}px Galmuri14, "Apple SD Gothic Neo", sans-serif`;
    const fitW = W * S * 0.8, mw = c.measureText(t).width; if (mw + bf * 2 > fitW) { bf = Math.floor((bf * fitW) / (mw + bf * 2)); c.font = `bold ${bf}px Galmuri14, "Apple SD Gothic Neo", sans-serif`; }
    const tw = c.measureText(t).width + bf * 2, th = bf * 2;
    pixelBox(c, cx - tw / 2, cy - th / 2, tw, th, u * 2, "#0029d2", "#0a1440");
    c.fillStyle = "#ffffff"; fillPixText(c, t, cx, cy + 1, bf);
    placed.push([cx - tw / 2, cy - th / 2, tw, th]);
  }

  // 게임 문제 띠(OX·싱크로율) 밑으로는 잡담 말풍선을 띄우지 않는다(띠가 캔버스 위에 덮여 글자가 잘림)
  if (!rot && (quizVis || syncSt.vis)) {
    const o = ov.getBoundingClientRect();
    for (const el of [$("#quizBar"), $("#syncBar")]) if (el && !el.hidden && el.offsetWidth) { const b = el.getBoundingClientRect(); placed.push([b.left - o.left, b.top - o.top, b.width, b.height]); }
  }

  const list = [...people].sort((a, b) => a.y - b.y);
  // 이름표: 서로 겹치면 양옆으로 벌린다(각자 이름표 폭의 60%까지, 부드럽게 이동)
  c.font = `${nameF}px Galmuri14, "Apple SD Gothic Neo", sans-serif`;
  const tags = [];
  for (const r of list) {
    if (r.hidden || r.zapped || r.state === "ride" || r.state === "sit" || !Number.isFinite(r.x + r.y)) { r.tagDx = undefined; continue; }
    const label = quizVis && !r.d.npc ? `${String(r.d.id + 1).padStart(3, "0")} ${r.name}` : r.name;
    const h = Math.round(nameF * 1.3), y = Math.min((r.y + 3) * S + nameF * 0.6, SHp - h * 0.55); // 맨 아래 줄도 화면 밖으로 안 잘리게
    tags.push({ r, label, x: r.x * S, y, w: c.measureText(label).width + 10, h, dx: 0 });
  }
  for (let k = 0; k < 3; k++) for (let i = 0; i < tags.length; i++) for (let j = i + 1; j < tags.length; j++) {
    const a = tags[i], b = tags[j];
    if (Math.abs(a.y - b.y) >= (a.h + b.h) / 2) continue;
    const ax = a.x + a.dx, bx = b.x + b.dx, o = (a.w + b.w) / 2 + 2 - Math.abs(ax - bx);
    if (o <= 0) continue;
    const sg = ax < bx || (ax === bx && a.r.d.id < b.r.d.id) ? 1 : -1;
    a.dx -= (sg * o) / 2; b.dx += (sg * o) / 2;
  }
  for (const t of tags) {
    const lim = t.w * 0.6, dx = Math.max(-lim, Math.min(lim, t.dx));
    t.r.tagDx = t.r.tagDx === undefined ? dx : t.r.tagDx + (dx - t.r.tagDx) * 0.25;
    const x = (t.fx = Math.max(minX(t.y + t.h / 2) + t.w / 2, Math.min(SWp - t.w / 2 - 2, t.x + t.r.tagDx)));
    c.fillStyle = "rgba(20,14,30,0.72)";
    c.fillRect(Math.round(x - t.w / 2), Math.round(t.y - nameF * 0.62), Math.round(t.w), t.h);
    c.fillStyle = t.r.d.npc ? "#ffd84a" : t.r.style.gender === "M" ? "#a8d4ff" : "#ffc2dc";
    fillPixText(c, t.label, x, t.y + 1, nameF);
  }
  // 말풍선: 사람이 직접 한 말(채팅·입장 인사)을 먼저, 오래된 것부터 자리를 잡는다.
  // 직접 한 말은 다른 말풍선과 겹치면 위로 비켜 쌓고(긴 꼬리), 저절로 나온 잡담은 자리가 없으면 생략한다.
  c.font = `${talkF}px Galmuri14, "Apple SD Gothic Neo", sans-serif`;
  const bubs = list.filter((r) => r.speech && !r.zapped && !r.speech.skip).sort((a, b) => b.speech.prio - a.speech.prio || a.speech.at - b.speech.at), draw = [];
  for (const r of bubs) {
    const sp = r.speech, x = r.x * S, top = (r.y - PH - 4 - (r.state === "ride" ? r.lift + 2 : 0)) * S - (r.icon ? 14 * S : 0) - (r.beering ? 18 * S : 0);
    if (sp.lf !== talkF) { sp.lf = talkF; sp.lines = wrap(c, sp.text, talkF * (sp.prio ? 13 : 11), sp.prio ? 5 : 3); sp.tw = Math.max(...sp.lines.map((l) => c.measureText(l).width)) + talkF * 1.4; }
    const th = talkF * 1.35 * sp.lines.length + talkF * 0.8, tw = sp.tw;
    const by0 = Math.max(2 * u, Math.round(top - th - 6 * u)), X = (f) => Math.round(Math.min(Math.max(x - tw / 2 + f * tw, minX(by0 + th)), SWp - tw - 4));
    let bx = X(0), by = by0;
    if (sp.prio) {
      // 빈자리 찾기: 제자리 → 위로 한 칸씩 쌓기, 말한 사람이 말풍선 폭 안에 남는 만큼 좌우로도(가장 덜 움직이는 자리)
      let best = null;
      for (const f of [0, -0.45, 0.45]) for (let k = 0, cx = X(f), cy = by0, hit; k < 6; k++) {
        if (!(hit = placed.find((p) => hitBox(p, cx, cy, tw, th)))) { const cost = by0 - cy + Math.abs(cx - bx) * 0.8; if (!best || cost < best[2]) best = [cx, cy, cost]; break; }
        if ((cy = Math.round(hit[1] - th - 3 * u)) < 2 * u) break;
      }
      const [tx0, ty0] = best || [bx, by0]; // 어디에도 자리가 없으면 제자리(겹쳐도 말은 보이게)
      sp.ox = sp.ox === undefined ? tx0 - bx : sp.ox + (tx0 - bx - sp.ox) * 0.3; sp.oy = sp.oy === undefined ? ty0 - by0 : sp.oy + (ty0 - by0 - sp.oy) * 0.3;
      bx = Math.round(bx + sp.ox); by = Math.round(by0 + sp.oy);
    } else if (placed.some((p) => hitBox(p, bx, by, tw, th))) { sp.skip = true; continue; }
    placed.push([bx, by, tw, th]);
    draw.push({ sp, bx, by, by0, tw, th, tx: Math.max(bx + 4 * u, Math.min(bx + tw - 4 * u, x)) }); // 꼬리는 말풍선 폭 안에서 말한 사람 쪽
  }
  // 위로 비켜 쌓인 말풍선의 긴 꼬리를 먼저(다른 말풍선 뒤로 지나가게) 그린 뒤 말풍선들을 그린다
  c.fillStyle = "#1c1624";
  for (const d of draw) if (d.by0 - d.by > 4 * u) c.fillRect(Math.round(d.tx - u), d.by + d.th, 2 * u, d.by0 - d.by + 2 * u);
  for (const { sp, bx, by, tw, th, tx } of draw) {
    const fill = sp.prio ? "#fff6d6" : "#ffffff", lh = talkF * 1.35, n = sp.lines.length;
    pixelBox(c, bx, by, tw, th, u * 2, fill, "#1c1624");
    c.fillStyle = "#1c1624";
    c.fillRect(Math.round(tx - 3 * u), by + th - u, 6 * u, 3 * u); c.fillRect(Math.round(tx - u), by + th + 2 * u, 2 * u, 2 * u);
    c.fillStyle = fill; c.fillRect(Math.round(tx - 2 * u), by + th - 2 * u, 4 * u, 3 * u);
    c.fillStyle = "#1c1624";
    sp.lines.forEach((l, i) => fillPixText(c, l, bx + tw / 2, by + th / 2 + 1 + (i - (n - 1) / 2) * lh, talkF));
  }
  ovDbg = { placed, tags, S };
}
let ovDbg = null; // ?debug 점검용: 마지막 프레임의 말풍선·이름표 자리

// ---------- 참석 명단 ----------
let people = [];
// NPC: 산타와 이족보행 루돌프(명단과 무관, 기기마다 혼자 돌아다님)
const NPCS = [
  { id: -1, npc: true, name: "산타", style: { gender: "M", skin: "#f6cfae", hair: "buzz", hairColor: "#f4f1ea", top: "santa", topColor: "#d8323a", top2: "#f6f2ea", bottom: "pants", bottomColor: "#d8323a", shoes: "#23232b", hat: "santa", hatColor: "#d8323a", acc: "none", accColor: "#d8323a", sp: "npcsanta" },
    lines: ["호호호! 메리 크리스마스! 🎅", "올해 착한 일 많이 했나요?", "선물 받을 사람~? 🎁", "호호호호!", "루돌프 어디 갔지?", "다들 한 해 수고 많았어요!", "내년에도 선물 가득! 🎁"] },
  { id: -2, npc: true, hoppy: true, name: "루돌프", style: { gender: "M", skin: "#a8704a", hair: "buzz", hairColor: "#6a4428", top: "long", topColor: "#8a5a33", top2: "#e9d8b8", bottom: "pants", bottomColor: "#7a4a2a", shoes: "#3a2a20", hat: "antler", hatColor: "#8a5a33", acc: "none", accColor: "#8a5a33", sp: "npcdeer" },
    lines: ["코가 빛나서 길 안 잃어요 🔴", "썰매 끄느라 다리 아파요…", "두 발로 걷는 거 처음이에요", "산타 할아버지 기다려요!", "음머? 아니 그건 소…", "반짝반짝 ✨", "당근 있어요? 🥕"] },
];
NPCS[0].rideLines = ["호호호! 편하구나 🎅", "루돌프야 조금만 천천히!", "이랴~ 🦌", "썰매보다 낫구나!"];
NPCS[1].rideLines = ["으쌰 으쌰! 🦌", "할아버지 무거워요…", "꽉 잡으세요!", "코 불빛 켭니다 🔴"];
const [santa, deer] = NPCS.map((d) => { const r = new Resident(d); r.speed = d.hoppy ? 30 : 18; people.push(r); return r; });
// 둘이 마주치면 루돌프가 산타를 업고 잠시 다닌다
const ride = { t: 0, cool: rnd(10, 18) };
function npcRide(dt) {
  if (ride.t > 0) {
    ride.t -= dt;
    santa.x = deer.x; santa.y = deer.y + (deer.dir === 1 ? 0.5 : -0.5);
    santa.dir = deer.dir; santa.flip = deer.flip;
    if (deer.state === "idle" && deer.timer > 1.2) deer.timer = 0.6; // 업고 있을 땐 쉬지 않고 돌아다님
    if (Math.random() < dt * 0.12) (Math.random() < 0.5 ? deer : santa).say(choose((Math.random() < 0.5 ? deer : santa).d.rideLines), 2.2);
    if (ride.t <= 0) {
      santa.state = "idle"; santa.lift = 0; santa.mount = null; deer.carrying = false; deer.speed = 30;
      const side = deer.flip ? 12 : -12;
      santa.x = blocked(deer.x + side, deer.y) ? deer.x - side : deer.x + side; santa.dir = 0; santa.flip = false;
      santa.timer = 2.5; santa.hop = 0.6; santa.say("호호호! 잘 탔다 🎅", 2.6);
      deer.state = "idle"; deer.timer = 2; deer.dir = 0; deer.say("휴… 힘들다 💦", 2.4);
      ride.cool = rnd(25, 40);
    }
    return;
  }
  ride.cool -= dt;
  if (ceremony?.on) return;
  if (ride.cool > 0 || santa.hidden || deer.hidden || santa.busy || deer.busy) return;
  // 가끔 루돌프가 산타 쪽으로 간다
  if (deer.state !== "walk" || Math.random() < dt * 0.3) {
    if (Math.random() < dt * 0.6 && clearPath(deer.x, deer.y, santa.x, santa.y)) { deer.tx = santa.x + (deer.x < santa.x ? -8 : 8); deer.ty = santa.y; deer.state = "walk"; }
  }
  if (Math.hypot(deer.x - santa.x, (deer.y - santa.y) * 1.6) < 16) {
    ride.t = rnd(7, 10); sfx.jingle();
    santa.state = "ride"; santa.lift = 12; santa.mount = deer; santa.speech = null; santa.pending = null;
    deer.carrying = true; deer.speed = 36; deer.state = "idle"; deer.timer = 1.4; deer.dir = 0; deer.flip = false;
    deer.say("할아버지 업히세요! 🦌", 2.4); deer.play(exclamation, false);
    santa.pending = { at: performance.now() / 1000 + 1.2, text: "호호호! 고맙구나 🎅" };
  }
}
const present = new Map(); // id -> { message, at }
const $ = (q) => document.querySelector(q);

function renderLists(highlight) {
  const waiting = ALL.filter((d) => !d.guest && !d.gone).map((d) => d.id).filter((id) => !present.has(id));
  const pres = [...present.entries()].sort((a, b) => b[1].at - a[1].at);
  $("#waitN").textContent = waiting.length;
  $("#presN").textContent = pres.length;
  const m = pres.filter(([id]) => ALL[id].style.gender === "M").length;
  $("#presMF").textContent = `남 ${m} · 여 ${pres.length - m}`;
  $("#qrN").textContent = pres.length ? `지금 ${pres.length}명 참석 중` : "첫 번째로 입장해요!"; // TV 입장 QR 배지
  $("#waitList").innerHTML = !waiting.length ? `<li class="empty">모두 도착했어요 🎉</li>` : sortedByName(waiting).map((id) =>
    `<li><img src="${avatarURL(id, 2, true)}" alt=""><span class="nm ${ALL[id].style.gender}">${ALL[id].name}</span></li>`).join("");
  $("#presList").innerHTML = pres.length ? pres.map(([id, v]) =>
    `<li class="${id === highlight ? "new" : ""}"><img src="${avatarURL(id, 2, true)}" alt=""><div><span class="nm ${ALL[id].style.gender}">${ALL[id].name}</span><p>${esc(v.message)}</p></div></li>`).join("")
    : `<li class="empty">아직 아무도 없어요.<br>${officeOn ? "첫 번째로 출근해 보세요!" : "첫 번째로 입장해 보세요!"}</li>`;
  if (highlight >= 0) $("#presList").scrollTop = 0; // 방금 온 사람이 보이게
  form?.sync();
}
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);


/** 입장: 이름·한마디로 광장에 등장 */
function arrive(id, message, { silent = false, at = Date.now() } = {}) {
  if (!(id >= 0 && id < MAX)) return;
  message = String(message || "").slice(0, 40);
  if (present.has(id)) {
    // 이미 와 있으면 한마디만 갱신
    const v = present.get(id), changed = v.message !== message;
    v.message = message;
    const r = people.find((p) => p.d.id === id);
    if (r) {
      r.message = message;
      const st = styleOf(id);
      if (JSON.stringify(st) !== JSON.stringify(r.swap ? r.swap.st : r.style)) r.transformTo(st);
      if (changed) r.say(message, 6, 1);
    }
    renderLists(id);
    return;
  }
  present.set(id, { message, at });
  const r = new Resident(ALL[id], message);
  people.push(r);
  if (!silent) { r.enter(); announce(id, message); sfx.enter(); }
  if (quizOn()) { r.x = W / 2 + (Math.random() - 0.5) * 60; r.y = H - 24; placeQuiz(r); }
  else if (ceremony.on) setTimeout(() => { if (ceremony.on && !r.seat) { if (r.d.name === CEO_NAME) seatEveryoneOne(r); else { const taken = people.filter((p) => p.seat).map((p) => p.seat); const s = seatsFor(people.length).find((q) => !taken.some((t) => Math.abs(t.x - q.x) < 2 && Math.abs(t.y - q.y) < 2)); if (s) r.seat = { x: s.x, y: s.y }; } } }, silent ? 0 : 4500);
  else if (syncOn()) syncJoin(r); // 싱크로율 중엔 위쪽 무리로
  else r.timer = rnd(0.3, 3);
  renderLists(silent ? -1 : id);
}
function leave(id) {
  const r = people.find((p) => p.d.id === id);
  if (r && r.last && !r.hidden) { dissolve(r); sfx.dust(); }
  present.delete(id);
  people = people.filter((p) => p.d.id !== id);
}
/** 서버의 전체 명단에 맞춘다(처음 접속·재연결·초기화). 새로 생긴 사람은 조용히 추가. */
function applyState(list) {
  const ids = new Set(list.map((a) => a.id));
  for (const id of [...present.keys()]) if (!ids.has(id)) leave(id);
  for (const a of list) {
    if (present.has(a.id)) { const v = present.get(a.id); v.message = a.message; v.at = a.at; const r = people.find((p) => p.d.id === a.id); if (r) { r.message = a.message; r.setStyle(styleOf(a.id)); } }
    else arrive(a.id, a.message, { silent: true, at: a.at });
  }
  renderLists();
}

// 입장 알림 카드 (차례로)
const queue = [];
let showing = false;
function announce(id, message) { queue.push({ id, message }); if (!showing) nextAnnounce(); }
function nextAnnounce() {
  const a = queue.shift();
  const el = $("#announce");
  if (!a) { showing = false; el.classList.remove("on"); return; }
  showing = true;
  el.innerHTML = `<img src="${avatarURL(a.id, 3)}" alt=""><div><b>🎉 <span class="${ALL[a.id].style.gender}">${ALL[a.id].name}</span> 님 입장!</b><p>“${esc(a.message)}”</p></div>`;
  el.classList.remove("on"); void el.offsetWidth; el.classList.add("on");
  setTimeout(nextAnnounce, queue.length ? 2600 : 4200);
}

const SAMPLE_MSG = ["올해 정말 고생 많으셨어요!", "내년에도 잘 부탁드립니다 🙏", "다들 건강하세요!", "올해 최고의 팀이었어요 👏", "새해 복 많이 받으세요", "맛있는 거 먹으러 왔어요 🍗", "내년엔 더 재밌게!", "올 한 해 감사했습니다", "회식 2차 갑니다 🍻", "다들 사랑합니다 ❤️"];
function randomArrivals(n, local = false) {
  const waiting = ALL.filter((d) => !d.guest && !d.gone).map((d) => d.id).filter((id) => !present.has(id));
  for (let i = 0; i < n && waiting.length; i++) {
    const id = waiting.splice(Math.floor(Math.random() * waiting.length), 1)[0];
    setTimeout(() => (local ? arrive(id, choose(SAMPLE_MSG)) : sendJoin(id, choose(SAMPLE_MSG)).catch(() => {})), i * 700);
  }
}

function chats() {
  if (gameLines()) return; // 게임 중엔 마주쳐도 인사 수다 안 함
  for (let i = 0; i < people.length; i++) {
    const a = people[i];
    if (a.state !== "walk" || a.chatCool > 0 || a.seat) continue;
    for (const b of people) {
      if (b === a || b.chatCool > 0 || b.busy || b.seat) continue;
      if (Math.abs(a.x - b.x) < 26 && Math.abs(a.y - b.y) < 8 && Math.abs(a.x - b.x) > 10) {
        for (const [s, o] of [[a, b], [b, a]]) { s.state = "chat"; s.timer = rnd(3.2, 4.2); s.dir = 2; s.flip = o.x < s.x; s.chatCool = rnd(14, 24); }
        a.say(choose(GREET)); b.pending = { at: performance.now() / 1000 + 1.1, text: choose(REPLY) };
        if (Math.random() < 0.25) b.play(exclamation, false);
        break;
      }
    }
  }
}

let last = performance.now();
let hidAcc = 0, raceEl0 = null, choEl0 = null;
// 시상 무대(#show.on)·달리기·초성 퀴즈 화면은 불투명해서 광장이 하나도 안 보인다
function plazaHidden() {
  raceEl0 ||= document.getElementById("raceView"); choEl0 ||= document.getElementById("choView");
  return document.getElementById("show").classList.contains("on") || (raceEl0 && !raceEl0.hidden && !raceEl0.classList.contains("pre")) || (choEl0 && !choEl0.hidden && !choEl0.classList.contains("pre"));
}
// ?fps=30 처럼 주면 그 프레임 수로 제한(약한 기기·송출용)
const FPS_CAP = Math.max(0, +params.get("fps") || (WATCH ? 30 : 0));
function tick(nowMs) {
  if (FPS_CAP && nowMs - last < 1000 / FPS_CAP - 3) { requestAnimationFrame(tick); return; }
  const dt = Math.min(0.05, (nowMs - last) / 1000); last = nowMs;
  const now = nowMs / 1000;
  // 광장이 완전히 가려진 동안(시상 무대·인트로·달리기·초성 퀴즈 화면): 그리기는 쉬고, 움직임만 0.1초마다 이어 간다
  if (plazaHidden()) {
    hidAcc += dt;
    if (hidAcc >= 0.1) { const d = hidAcc / 2; hidAcc = 0; for (let k = 0; k < 2; k++) { for (const r of people) r.update(d, now); npcRide(d); } }
    requestAnimationFrame(tick); return;
  }
  hidAcc = 0;
  for (const r of people) r.update(dt, now);
  npcRide(dt);
  chats();

  frame.color.fill(0); frame.light.set(staticLight);
  const Q = quizVis, SY = !Q && syncSt.vis && syncSt.scene;
  const qv = qrShown() && !Q && !SY; // 입장 QR 배지는 광장 장면에서만
  if (qv !== qrVis) { qrVis = qv; $("#qrBadge").classList.toggle("on", qv); }
  if (Q) frame.light.set(quizScene.light); else if (SY) drawSyncLights(now); else { if (officeOn) frame.light.set(officeScene.light); drawGarland(now); }
  let dollY = 0;
  if (Q && quizSt.drop) {
    const D = quizSt.drop; D.t += dt;
    // 하늘에서 떨어져(가속) 쿵! 한 번 살짝 튀고 멈춤
    const fall = 0.55, t = D.t;
    if (t < fall) dollY = -170 * (1 - (t / fall) ** 2);
    else { if (!D.landed) { D.landed = true; sfx.boom(); shakeStage(true); landDust(); } const b = t - fall; dollY = b < 0.3 ? -Math.sin((b / 0.3) * Math.PI) * 10 : 0; }
    if (t > 1.2) quizSt.drop = null;
  }
  if (Q) drawBigDoll(CX, WALL + 6 + dollY, quizSt.dollFront, quizSt.dollFront && quizSt.q?.phase === "reveal", now);
  if (Q && quizSt.laser) {
    // 굵은 빔 + 빔을 따라 흐르는 연한 물결 + 맞는 순간 터지는 충격파
    const L = quizSt.laser; L.t += dt;
    const p = painterFor(frame), tx = L.r.x, ty = L.r.y - 12, T = 0.6, u = L.t / T;
    const grow = Math.min(1, L.t / 0.08), a = u < 0.7 ? 1 : Math.max(0, 1 - (u - 0.7) / 0.3), wide = 1 + 0.5 * Math.sin(L.t * 60);
    const RED = C("#ff2a2a"), PINK = C("#ff9a9a"), WHITE = C("#fff4f4");
    for (const ex of [CX - 5.5 * DOLL_K, CX + 5.5 * DOLL_K]) {
      const ey = WALL + 6 - (76 - 16.5) * DOLL_K;
      const ex2 = ex + (tx - ex) * grow, ey2 = ey + (ty - ey) * grow, len = Math.hypot(ex2 - ex, ey2 - ey) || 1;
      const nx = -(ey2 - ey) / len, ny = (ex2 - ex) / len;
      p.glowLine(ex, ey, ex2, ey2, 10 * wide, RED, 0.7 * a); p.glowLine(ex, ey, ex2, ey2, 4, PINK, 0.6 * a);
      for (let o = -2; o <= 2; o += 0.5) p.line(ex + nx * o, ey + ny * o, ex2 + nx * o, ey2 + ny * o, Math.abs(o) < 0.8 ? WHITE : RED, a);
      // 연한 물결: 빔 양옆으로 사인파가 눈 → 목표 방향으로 흐른다
      for (let k = 0; k < len; k += 1.5) {
        const f = k / len, w = Math.sin(k * 0.3 - L.t * 40) * 5 * wide;
        p.dot(ex + (ex2 - ex) * f + nx * w, ey + (ey2 - ey) * f + ny * w, PINK, 0.8 * a);
        p.dot(ex + (ex2 - ex) * f - nx * w, ey + (ey2 - ey) * f - ny * w, PINK, 0.35 * a);
      }
      // 에너지 덩어리가 빔을 타고 내려감
      for (let j = 0; j < 3; j++) { const f = (L.t * 3 + j / 3) % 1; p.glow(ex + (ex2 - ex) * f, ey + (ey2 - ey) * f, 4, WHITE, 0.6 * a); }
      p.glow(ex, ey, 7 + 3 * wide, RED, 0.9 * a); // 눈 충전광
    }
    if (grow >= 1) {
      const hit = L.t - 0.08, r = 4 + hit * 70;
      p.ring(tx, ty, r, 3, PINK, Math.max(0, 1 - hit * 2));
      p.ring(tx, ty, r * 0.6, 1.5, WHITE, Math.max(0, 1 - hit * 3));
      p.glow(tx, ty, 26, RED, a); p.glow(tx, ty, 10, WHITE, a);
      if (!L.sparks) L.sparks = Array.from({ length: 14 }, () => { const an = Math.random() * 6.28, v = 40 + Math.random() * 80; return { vx: Math.cos(an) * v, vy: Math.sin(an) * v * 0.7 - 20 }; });
      for (const sp of L.sparks) p.dot(tx + sp.vx * hit, ty + sp.vy * hit + 40 * hit * hit, Math.random() < 0.5 ? WHITE : C("#ffd84a"), Math.max(0, 1 - hit * 2));
    }
    if (L.t > T) quizSt.laser = null;
  }
  const items = [...people.map((r) => ({ y: r.onStage ? 104.5 : r.y, r })), ...(Q || SY ? [] : (officeOn ? officeProps : props).map((p) => ({ y: p.y, p })))];
  items.sort((a, b) => a.y - b.y);
  for (const it of items) {
    if (it.r) it.r.draw();
    else if (it.p) {
      if (it.p.spr === bigTree) {
        const from = treeFromRow();
        if (from >= bigTree.h) continue;
        const sx = tree.shake > 0 ? Math.round(Math.sin(tree.shake * 60)) : 0, pp = sx ? { ...it.p, x: it.p.x + sx } : it.p;
        if (from > 0) blitProp(pp, from);
        else { blitProp(pp); drawTreeLights(painterFor(frame), pp.x, pp.y, now); }
      } else blitProp(it.p);
    }
  }
  for (const it of items) if (it.r) it.r.drawFront();
  // 커튼이 화면을 다 덮고 있으면 광장 그리기는 쉰다(캐릭터 움직임은 계속)
  if (curtain?.covers) { requestAnimationFrame(tick); return; }
  drawTreeFx(dt);
  drawDust(dt);
  if (!Q && !officeOn) drawSnow(dt, now);
  drawStorm(dt);
  composite(frame, img.data, Q ? quizScene.bg : SY ? syncSt.scene.bg : officeOn ? officeScene.bg : bg);
  if (SY && syncSt.hl && syncSt.s?.phase === "reveal") syncSpotlight(img.data, now);
  if (Q && quizSt.hl && quizSt.q?.phase === "reveal") { const Z = quizSt.q.a === "O" ? O_ZONE : X_ZONE; zoneSpotlight(img.data, now, { x: Z.x, y: Z.y, rx: Z.r, ry: Z.r * 0.8 }, quizSt.q.a === "O" ? "#3ad0ff" : "#ff5a7a", quizSt.hlAt); }
  ctx.putImageData(img, 0, 0);
  drawOverlay();
  requestAnimationFrame(tick);
}

// ---------- 이스터에그: 트리를 빠르게 30번 누르면 트리가 터지며 초기화 ----------
const ADMIN_KEY_LS = "songnyeonhoe-admin";
const savedKey = () => { try { return localStorage.getItem(ADMIN_KEY_LS) || ""; } catch { return ""; } };
const saveKey = (k) => { try { k ? localStorage.setItem(ADMIN_KEY_LS, k) : localStorage.removeItem(ADMIN_KEY_LS); } catch {} };
const TAPS_NEEDED = 10, TAP_WINDOW = 5000;
const tree = { taps: [], shake: 0, boom: -1, bits: [], sparks: [], dust: [] };
const treeProp = () => (officeOn ? officeProps : props).find((p) => p.spr === bigTree);
function hitTree(x, y) {
  const p = treeProp(); if (!p || tree.gone) return false;
  const s = p.spr, lx = Math.floor(x - (p.x - s.ox)), ly = Math.floor(y - (p.y - s.oy));
  if (lx < 0 || ly < 0 || lx >= s.w || ly >= s.h) return false;
  // 트리 픽셀 근처면 인정(손가락 오차)
  for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const xx = lx + dx, yy = ly + dy; if (xx >= 0 && yy >= 0 && xx < s.w && yy < s.h && s.color[yy * s.w + xx]) return true; }
  return false;
}
function tapTree(x, y) {
  if (tree.boom >= 0) return;
  const now = performance.now();
  tree.taps = tree.taps.filter((t) => now - t < TAP_WINDOW); tree.taps.push(now);
  tree.shake = 0.25; sfx.treeTap(tree.taps.length);
  tree.sparks.push({ x, y, t: 0, n: tree.taps.length });
  if (tree.taps.length >= TAPS_NEEDED) {
    tree.taps = [];
    setTimeout(askReset, 30);
  }
}
async function askReset() {
  if (!confirm("🎄 트리를 터뜨려서 광장을 초기화할까요?\n모든 기기의 입장 명단과 채팅이 지워져요.")) return;
  let key = savedKey();
  if (!key) { key = (prompt("관리자 코드를 입력하세요.") || "").trim(); if (!key) return; }
  explodeTree();
  setTimeout(async () => {
    try { await resetAll(key); saveKey(key); }
    catch (e) { saveKey(""); alert(e.message === "forbidden" ? "관리자 코드가 맞지 않아요. 초기화되지 않았어요." : "초기화에 실패했어요."); }
  }, 700);
}
function explodeTree() {
  const p = treeProp(), s = p.spr;
  tree.boom = 0; tree.bits = []; sfx.boom(); setTimeout(() => sfx.regrow(), GROW_AT * 1000);
  // 트리 픽셀을 조각내서 사방으로
  for (let n = 0; n < 900; n++) {
    const x = Math.floor(Math.random() * s.w), y = Math.floor(Math.random() * s.h), c = s.color[y * s.w + x];
    if (!c) continue;
    const wx = p.x - s.ox + x, wy = p.y - s.oy + y, cy = p.y - 60;
    const ang = Math.atan2(wy - cy, wx - p.x) + (Math.random() - 0.5) * 0.6, sp = 40 + Math.random() * 150;
    tree.bits.push({ x: wx, y: wy, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 60 - Math.random() * 80, c, life: 1.2 + Math.random() * 1.4, big: Math.random() < 0.18 });
  }
  for (const b of s.bulbs) tree.bits.push({ x: p.x + b.x, y: p.y + b.y, vx: (Math.random() - 0.5) * 260, vy: -120 - Math.random() * 160, c: b.c, life: 2 + Math.random(), big: true, glow: true });
  const st = $("#stage"); st.classList.remove("boom"); void st.offsetWidth; st.classList.add("boom");
  for (const r of people) { if (r.state !== "ride") { r.hop = 0.8; if (Math.random() < 0.5) r.play(exclamation, false); } }
}
function drawTreeFx(dt) {
  const p = painterFor(frame);
  for (const k of tree.sparks) {
    k.t += dt;
    const u = k.t / 0.45;
    sparkleAt(p, k.x, k.y, u, k.n);
  }
  tree.sparks = tree.sparks.filter((k) => k.t < 0.45);
  if (tree.shake > 0) tree.shake -= dt;
  if (tree.boom < 0) return;
  tree.boom += dt;
  const tp = treeProp(), cx = tp.x, cy = tp.y - 60, b = tree.boom;
  // 섬광 + 충격파
  if (b < 0.5) { p.glow(cx, cy, 40 + b * 200, C("#ffffff"), 0.9 * (1 - b / 0.5)); }
  if (b < 0.9) { const R = 10 + b * 320; p.ring(cx, cy + 30, R, 2, C("#fff3c0"), 1 - b / 0.9); p.glowRing(cx, cy + 30, R, 6, C("#ffd84a"), 0.5 * (1 - b / 0.9)); }
  for (const t of tree.bits) {
    t.vy += 260 * dt; t.x += t.vx * dt; t.y += t.vy * dt; t.vx *= 1 - dt * 0.6;
    const a = Math.max(0, 1 - b / t.life);
    if (a <= 0) continue;
    p.dot(Math.round(t.x), Math.round(t.y), t.c, a);
    if (t.big) p.dot(Math.round(t.x) + 1, Math.round(t.y), t.c, a), p.dot(Math.round(t.x), Math.round(t.y) + 1, t.c, a);
    if (t.glow) p.light(t.x, t.y, t.c, 0.6 * a);
  }
  // 다시 자라나는 트리: 아래에서 위로 반짝이 띠가 훑고 올라가며 생긴다
  const g = growOf(b);
  if (g > 0 && g < 1) {
    const s = tp.spr, row = Math.floor(s.h * (1 - g)), wy = tp.y - s.oy + row;
    const xs = [];
    for (let x = 0; x < s.w; x++) for (let dy = 0; dy < 3; dy++) if (s.color[Math.min(s.h - 1, row + dy) * s.w + x]) { xs.push(x); break; }
    if (xs.length) {
      const x0 = tp.x - s.ox + xs[0], x1 = tp.x - s.ox + xs[xs.length - 1];
      for (let x = x0 - 1; x <= x1 + 1; x++) { p.dot(x, wy, C("#fff3c0"), 0.9); p.light(x, wy, C("#ffd84a"), 0.5); p.light(x, wy - 1, C("#5ae08a"), 0.25); }
      for (let i = 0; i < 4; i++) { const x = x0 + Math.random() * (x1 - x0); sparkle(p, x, wy - Math.random() * 4, 1 + Math.round(Math.random() * 2), C("#ffffff"), C("#ffd84a"), 0.3); }
    }
    for (let i = 0; i < 3; i++) tree.dust.push({ x: tp.x + (Math.random() - 0.5) * 70 * (1 - g * 0.8), y: wy, vx: (Math.random() - 0.5) * 20, vy: -20 - Math.random() * 30, c: [C("#ffd84a"), C("#5ae08a"), C("#fff3c0"), C("#ff8ad8")][i], life: 0.6 + Math.random() * 0.5, t: 0, sp: true });
  }
  if (b > GROW_AT + GROW_DUR && b < GROW_AT + GROW_DUR + 0.6) { const u = (b - GROW_AT - GROW_DUR) / 0.6; p.glow(cx, tp.y - tp.spr.oy + 4, 18, C("#ffd84a"), 0.7 * (1 - u)); if (u < 0.3) sparkle(p, cx, tp.y - tp.spr.oy + 4, 6, C("#ffffff"), C("#ffd84a"), 0.4); }
  if (b > GROW_AT + GROW_DUR + 0.6) { tree.boom = -1; tree.bits = []; }
}
const GROW_AT = 2.4, GROW_DUR = 1.8;
const growOf = (b) => (b < GROW_AT ? 0 : Math.min(1, (b - GROW_AT) / GROW_DUR));
// 사람이 가루가 되어 흩어진다(위에서부터 부서져 오른쪽 위로 날림)
function dissolve(r) {
  const { spr, x0, y0, flip } = r.last;
  const pal = [C("#c8bca8"), C("#8a8070"), C("#e8dcc8")];
  for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) {
    const c = spr[y * PW + (flip ? PW - 1 - x : x)];
    if (!c) continue;
    const delay = (y / PH) * 0.9 + Math.random() * 0.5 + (x / PW) * 0.15;
    tree.dust.push({ x: x0 + x, y: y0 + y, vx: 14 + Math.random() * 30, vy: -8 - Math.random() * 22, c, ash: pal[(x + y) % 3], life: 0.9 + Math.random() * 0.8, t: -delay });
  }
}
function drawDust(dt) {
  if (!tree.dust.length) return;
  const p = painterFor(frame);
  for (const d of tree.dust) {
    d.t += dt;
    if (d.t < 0) { p.dot(d.x, d.y, d.c); continue; } // 아직 붙어 있음
    d.x += d.vx * dt; d.y += d.vy * dt; d.vx += (Math.random() - 0.3) * 30 * dt; d.vy -= 6 * dt;
    const u = d.t / d.life, a = Math.max(0, 1 - u);
    const col = d.sp ? d.c : u < 0.25 ? d.c : d.ash;
    p.dot(Math.round(d.x), Math.round(d.y), col, a);
    if (d.sp) p.light(d.x, d.y, d.c, 0.3 * a);
  }
  tree.dust = tree.dust.filter((d) => d.t < d.life);
}
function sparkleAt(p, x, y, u, n) {
  const a = 1 - u, r = 2 + u * 6, c = n >= TAPS_NEEDED - 3 ? C("#ff5a5a") : C("#fff3c0");
  for (let i = 0; i < 6; i++) { const an = (i / 6) * Math.PI * 2; p.dot(Math.round(x + Math.cos(an) * r), Math.round(y + Math.sin(an) * r), c, a); }
  p.glow(x, y, 6, c, 0.4 * a);
}
// 트리 행 중 보이는 시작 줄(0 = 전부, h = 안 보임)
const treeFromRow = () => (tree.gone ? bigTree.h : tree.boom < 0 ? 0 : Math.ceil(bigTree.h * (1 - growOf(tree.boom))));

// ---------- 이스터에그: 단상 뒤 출입문 더블클릭 → 유플리트 사옥 ⇄ 광장 ----------
officeScene = null;
const OFFICE = officeLayout(W, H);
// 사옥 왼쪽 위 LED 스크린: 음악(mp3)을 틀고 화면엔 픽셀 이퀄라이저. 재생 위치는 이 기기에 기억
const TV_SRC = "audio/office.mp3", TV_POS = "songnyeonhoe-mp3pos";
let tvBox = null, tvAudio = null, tvRaf = 0, tvSaved = 0;
function tvPlay() { if (!tvAudio) return; tvAudio.volume = 0.8; tvAudio.muted = false; tvAudio.play().catch(() => { tvAudio.muted = true; tvAudio.play().catch(() => {}); }); }
// 크롬은 사용자 조작 전엔 소리 재생을 막는다 → 막히면 음소거로 돌리다가 화면을 처음 누를 때 소리를 켠다
let tvUnmuted = 0;
addEventListener("pointerdown", () => { if (tvAudio && (tvAudio.muted || tvAudio.paused) && !tvUnmuted) { tvUnmuted = performance.now(); tvPlay(); } }, true);
function tvToggle() {
  if (!tvAudio || performance.now() - tvUnmuted < 400) return;
  if (tvAudio.paused || tvAudio.muted) tvPlay(); else tvAudio.pause();
  sfx.blip();
}
function hitTv(x, y) { const lw = Math.min(110, Math.round(W * 0.22)); return officeOn && x >= 6 && x <= 10 + lw && y >= 3 && y <= 39; }
function setTv(on) {
  cancelAnimationFrame(tvRaf); tvBox?.remove(); tvBox = null;
  if (tvAudio) { try { localStorage.setItem(TV_POS, String(tvAudio.currentTime)); } catch {} tvAudio.pause(); tvAudio.src = ""; tvAudio = null; }
  if (!on) return;
  const lw = Math.min(110, Math.round(W * 0.22)), lh = 32;
  tvBox = document.createElement("div");
  Object.assign(tvBox.style, { position: "absolute", left: 8 * S + "px", top: 5 * S + "px", width: lw * S + "px", height: lh * S + "px", overflow: "hidden", zIndex: 1, pointerEvents: "none" });
  const cv = document.createElement("canvas"); cv.width = lw; cv.height = lh;
  Object.assign(cv.style, { width: "100%", height: "100%", imageRendering: "pixelated" });
  tvBox.appendChild(cv); stage.appendChild(tvBox);
  if (!WATCH) { tvAudio = new Audio(TV_SRC); tvAudio.loop = true; tvAudio.preload = "auto"; }
  if (tvAudio) try { const p = +localStorage.getItem(TV_POS) || 0; if (p > 3) tvAudio.addEventListener("loadedmetadata", () => { tvAudio.currentTime = Math.max(0, p - 2) % (tvAudio.duration || 1e9); }, { once: true }); } catch {}
  tvPlay();
  // 픽셀 이퀄라이저(가벼운 가짜 막대, 15fps)
  const g = cv.getContext("2d"), N = Math.floor((lw - 8) / 4), lv = new Array(N).fill(0);
  let lastT = 0;
  const draw = (t) => {
    tvRaf = requestAnimationFrame(draw);
    if (t - lastT < 66) return; lastT = t;
    const play = WATCH || (tvAudio && !tvAudio.paused && !tvAudio.muted);
    if (tvAudio && t - tvSaved > 3000 && !tvAudio.paused) { tvSaved = t; try { localStorage.setItem(TV_POS, String(tvAudio.currentTime)); } catch {} }
    g.fillStyle = "#0b0a14"; g.fillRect(0, 0, lw, lh);
    for (let i = 0; i < N; i++) {
      const target = play ? (0.25 + 0.75 * Math.abs(Math.sin(t / 260 * (0.6 + (i % 5) * 0.23) + i * 1.7)) * (0.55 + 0.45 * Math.random())) * (1 - i / N * 0.35) : 0.06;
      lv[i] += (target - lv[i]) * 0.5;
      const hgt = Math.max(1, Math.round(lv[i] * (lh - 10)));
      for (let y = 0; y < hgt; y += 2) { const k = y / (lh - 10); g.fillStyle = k > 0.75 ? "#ff5a6a" : k > 0.5 ? "#ffd84a" : "#3ad0ff"; g.fillRect(4 + i * 4, lh - 4 - y, 3, 1); }
    }
    g.fillStyle = play ? "#ffffff" : "#8a8aa0"; g.font = "6px monospace"; g.textBaseline = "top";
    g.fillText(play ? "♪ NOW PLAYING" : tvAudio?.muted ? "▶ CLICK FOR SOUND" : "❚❚ PAUSED", 4, 2);
  };
  tvRaf = requestAnimationFrame(draw);
}
const OFFICE_LINES = {
  sofa: { hi: ["아 푹신하다~", "여기 명당이네요", "잠깐 쉬었다 갈게요 😌", "이 소파 진짜 편해"], mid: ["쿠션 색 예쁘다", "5분만 눈 붙일까…", "여기서 회의해도 되겠다", "올해 진짜 바빴죠?"], bye: ["자, 다시 일하러!", "충전 완료 💪"] },
  bar: { hi: ["간식 뭐 있어요?", "여기 앉아도 되죠?", "오늘 저녁 뭐 먹지?"], mid: ["과자 하나만 먹을게요 🍪", "이 테이블 원목 좋다", "내년 워크숍 어디 가요?", "수다 타임 ☕"], bye: ["잘 먹었습니다!", "이제 들어가 볼게요"] },
  coffee: { hi: ["커피 한 잔 하실 분? ☕", "아아 수혈 중…", "샷 추가 필수"], mid: ["원두 바뀌었나?", "커피 없인 못 살아"], bye: ["카페인 충전 완료!"] },
  desk: { hi: ["메일만 확인하고 갈게요 📧", "PPT 마무리 중…", "잠깐 일 좀 할게요", "야근은 없다!"], mid: ["Ctrl+S 습관…", "피그마 또 멈췄다 😇", "내년 제안서 벌써?", "이거 다음 주 마감이죠?", "모니터 하나 더 있었으면"], bye: ["퇴근각! 🏃", "저장 완료!", "오늘은 여기까지"] },
  water: { hi: ["물 마시러 왔어요 💧", "정수기 물 시원하다"], mid: ["하루 2리터 목표"], bye: ["수분 보충 끝!"] },
};
// 사옥 모드: 몇 초마다 한 명씩 소파·바 테이블·커피머신으로 가서 앉거나 머문다
setInterval(() => {
  if (!officeOn || ceremony?.on || quizVis) return;
  const used = people.filter((p) => p.seat?.office);
  if (used.length >= Math.min(OFFICE.seats.length, Math.ceil(people.length * 0.5))) return;
  const free = OFFICE.seats.filter((q) => !inQR(q.x, q.y) && !used.some((p) => p.seat.x === q.x && p.seat.y === q.y)); // QR 배지 밑 자리는 비움
  const cand = people.filter((p) => !p.seat && !p.d.npc && p.entering === undefined && (p.state === "walk" || p.state === "idle"));
  if (!free.length || !cand.length) return;
  const r = choose(cand), q = choose(free), inK = q.kind === "bar" || q.kind === "coffee" || q.kind === "water";
  const outside = r.x > OFFICE.K.x1 || r.y < OFFICE.K.y0;
  r.seat = { ...q, office: true, stand: !!q.stand, stay: rnd(9, 20), via: inK && outside ? [{ ...OFFICE.doorOut }, { ...OFFICE.doorIn }] : undefined };
  r.timer = 0;
}, 1800);
const officeProps = [{ spr: bigTree, x: OFFICE.tree.x, y: OFFICE.tree.y }];
function toggleOffice() {
  if (!officeScene) officeScene = buildOfficeBg(W, H, CX, FY, FLOOR_TOP);
  sfx.enter?.();
  cv.animate([{ filter: "brightness(1)" }, { filter: "brightness(0)", offset: 0.45 }, { filter: "brightness(0)", offset: 0.55 }, { filter: "brightness(1)" }], { duration: 700, easing: "ease-in-out" });
  setTimeout(() => {
    officeOn = !officeOn;
    for (const r of people) if (r.seat && (r.seat.office || r.seat.leave)) { r.seat = null; r.state = "idle"; r.timer = rnd(0.3, 1.5); }
    // 벽·소파 안에 갇힌 사람은 빈 자리로
    for (const r of people) { if (r.seat) continue; let k = 0; while (blocked(r.x, r.y) && k++ < 200) { r.x = rnd(20, W - 20); r.y = rnd(FLOOR_TOP + 14, H - 10); } }
    document.body.classList.toggle("office", officeOn), $("#presT").textContent = officeOn ? "출근한 사람" : "송년회 참석 중";
    setTrack(officeOn ? "none" : quizOn() ? "quiz" : "carol"); setTv(officeOn);
    $("#waitT").textContent = officeOn ? "아직 출근 전" : "아직 도착 전";
  }, 340);
}
// 화면 좌표 → 광장 좌표(광장 보기에서 90° 돌렸으면 축을 바꿔서)
function toWorld(e) {
  const rect = ov.getBoundingClientRect();
  return rot ? [(e.clientY - rect.top) / S, (rect.right - e.clientX) / S] : [(e.clientX - rect.left) / S, (e.clientY - rect.top) / S];
}
ov.addEventListener("dblclick", (e) => {
  if (WATCH) return;
  const [x, y] = toWorld(e);
  if (Math.abs(x - CX) < 24 && y < FLOOR_TOP + 2 && !quizVis) toggleOffice();
});
// 클릭 → 그 사람이 반응
ov.addEventListener("pointerdown", (e) => {
  const [x, y] = toWorld(e);
  if (hitTv(x, y)) { tvToggle(); return; }
  if (hitTree(x, y)) { tapTree(x, y); return; }
  let best = null, bd = 1e9;
  for (const r of people) { const d = Math.hypot(r.x - x, r.y - 12 - y); if (d < 16 && d < bd) { bd = d; best = r; } }
  if (best) { best.react(); sfx.blip(); }
});
// 관종 모드: 내 주변 사람들이 충격파에 우르르 밀려난다
function focusBlast(me) {
  sfx.boom?.();
  const R = 70;
  for (let i = 0; i < 48; i++) { const a = (i / 48) * Math.PI * 2; tree.dust.push({ x: me.x + Math.cos(a) * 6, y: me.y + Math.sin(a) * 3, vx: Math.cos(a) * 150, vy: Math.sin(a) * 75, c: C(i % 2 ? "#ffd84a" : "#fff3c0"), ash: C("#e8d6b0"), life: 0.5, t: 0, sp: true }); }
  for (const r of people) {
    if (r === me || r.hidden || r.seat || r.state === "ride" || r.entering !== undefined) continue;
    const dx = r.x - me.x, dy = (r.y - me.y) * 1.6, d = Math.hypot(dx, dy);
    if (d > R) continue;
    const ux = d < 1 ? (Math.random() - 0.5) : dx / d, uy = d < 1 ? (Math.random() - 0.5) : dy / d / 1.6, f = 260 * (1 - d / R * 0.6);
    r.kx = ux * f; r.ky = uy * f; r.shove = 0.5; r.hop = 0.6;
    r.state = "idle"; r.pending = null; r.timer = Math.max(r.timer, 1.4); r.dir = 0; r.flip = ux < 0;
    setTimeout(() => { if (!r.hidden) { r.play(stunned, true, 1.2); if (Math.random() < 0.5) r.say(choose(["으악!", "왜 밀어요 😵", "헉", "네 집중!!", "관종이다 ㅋㅋ", "아이고"]), 1.8); } }, 120 + Math.random() * 200);
  }
}
// 👊 한 명 날리기: 대상 옆으로 달려가서 반대편으로 날려 보낸다
function kickStart(me, v) {
  if (!v || v === me || v.hidden || v.out || me.dash) { if (v && !v.out) launchOut(v, 1); else me.say("어디 갔지? 🤔", 2); return; }
  if (me.seat && !quizOn()) me.seat = null;
  me.say(choose(["거기 서! 👊", "각오해라!", "잠깐 이리 와봐요", "너로 정했다!"]), 1.6, 1);
  // 날아갈 쪽: 공간이 넉넉한 쪽(둘 다 넓으면 때리는 사람 반대쪽)
  const room = (s) => { let k = 0; while (k < 160 && !blocked(v.x + s * (k + 6), v.y)) k += 6; return k; };
  const rr = room(1), rl = room(-1), away = v.x >= me.x ? 1 : -1;
  const dirX = rr >= 120 && rl >= 120 ? away : rr >= rl ? 1 : -1, tx = v.x - dirX * 11;
  if (!clearPath(me.x, me.y, tx, v.y) && !blocked(tx, v.y)) { me.play(confetti, false); me.x = tx; me.y = v.y; } // 길이 막혔으면 순간이동
  me.dash = { who: v, t: 0, dirX };
}
function kickHit(me, v, ux) {
  me.state = "idle"; me.dir = 2; me.flip = v.x < me.x; me.timer = Math.max(me.timer, 1.6); me.hop = 0.5;
  me.say(choose(["에잇! 👊", "날아가라~!", "하앗!", "홈런!! ⚾"]), 1.8, 1);
  if (v.out) return;
  sfx.boom?.(); shakeStage();
  for (let i = 0; i < 20; i++) { const a = (Math.random() - 0.5) * 1.6 + (ux > 0 ? 0 : Math.PI); tree.dust.push({ x: v.x, y: v.y - 12, vx: Math.cos(a) * rnd(60, 160), vy: Math.sin(a) * rnd(40, 100), c: C(i % 2 ? "#ffd84a" : "#ffffff"), ash: C("#e8d6b0"), life: 0.4, t: 0, sp: true }); }
  launchOut(v, ux);
}
function launchOut(v, ux) {
  if (v.hidden || v.state === "ride") { leave(v.d.id); renderLists(); return; }
  v.seat = null; v.dash = null; v.dance = 0; v.pending = null; v.entering = undefined; v.shove = 0;
  v.state = "idle"; v.kx = ux * 330; v.ky = rnd(-30, 10); v.out = { t: 0 };
  v.say(choose(["으아아아~ 😵‍💫", "다시 올 거야아~", "이렇게 끝나다니!", "나 아직 못 먹었는데~"]), 2, 1);
}
// 서버가 퇴장 처리한 사람: 날리러 오는 중이면 맞고 날아가게 두고, 아니면 바로 날린다
function kickOut(id) {
  const v = people.find((p) => p.d.id === id);
  if (!v) { present.delete(id); renderLists(); return; }
  if (v.out || people.some((p) => p.dash?.who === v)) return;
  launchOut(v, v.x < W / 2 ? -1 : 1);
}
function removeOut(r) {
  if (!people.includes(r)) return;
  present.delete(r.d.id); people = people.filter((p) => p !== r); renderLists();
}
function cheersAll() {
  for (const r of people) setTimeout(() => r.emote("cheers"), Math.random() * 700);
}
let online = false;
document.getElementById("cheers").addEventListener("click", () => { if (online) sendCheers().catch(cheersAll); else cheersAll(); });

// 입장 팝업
let form = null;
const modal = $("#modal");
function openModal() { modal.classList.add("on"); form.reset(); form.sync(); setTimeout(() => form.focus(), 50); }
function closeModal() { modal.classList.remove("on"); }
$("#joinBtn").addEventListener("click", openModal);
// 소리: 버튼으로 켜고 끈다. 전에 켜 뒀으면 첫 클릭 때 자동으로 다시 켠다(브라우저 정책상 클릭이 필요).
const sndBtn = $("#sound");
const paintSnd = () => (sndBtn.textContent = soundOn() ? "🔊 소리 끄기" : "🔇 음악·효과음 켜기");
sndBtn.addEventListener("click", async () => { await setSound(!soundOn()); paintSnd(); });
if (!WATCH) addEventListener("pointerdown", async function first(e) { removeEventListener("pointerdown", first); if (e.target !== sndBtn && !soundOn()) { await setSound(true); paintSnd(); } });
paintSnd();
modal.addEventListener("pointerdown", (e) => { if (e.target === modal) closeModal(); });
$("#modalClose").addEventListener("click", closeModal);
addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });
// 관리자 버튼은 ?admin 으로 열었을 때만
const isAdmin = params.has("admin");
for (const b of ["#rand5", "#reset"]) $(b).hidden = !isAdmin;
$("#rand5").addEventListener("click", () => randomArrivals(5));
$("#reset").addEventListener("click", async () => {
  const key = prompt("모든 기기의 참석 명단을 비웁니다. 관리자 코드를 입력하세요.");
  if (!key) return;
  try { await resetAll(key.trim()); saveKey(key.trim()); } catch (e) { alert(e.message === "forbidden" ? "관리자 코드가 맞지 않아요." : "초기화에 실패했어요."); }
});

buildBackground();
buildProps();
form = mountEntry($("#modalBody"), { lock: false, entries: () => present });
// ---------- 실시간 채팅(보기 전용) ----------
let chatItems = [];
function renderChat(newCid) {
  const ul = $("#chatList");
  ul.innerHTML = chatItems.length ? chatItems.map((m) => chatItemHTML(m)).join("") : `<li class="empty">아직 대화가 없어요.<br>휴대폰에서 입장해 첫 인사를 남겨 보세요 👋</li>`;
  if (newCid) ul.querySelector(`[data-cid="${newCid}"]`)?.classList.add("new");
  ul.scrollTop = ul.scrollHeight;
  $("#chatN").textContent = chatItems.length ? `${chatItems.length}개` : "";
}
function onEmote(m) {
  chatItems.push(m); if (chatItems.length > 150) chatItems.shift();
  renderChat();
  people.find((p) => p.d.id === m.who)?.emote(m.kind, m);
  if (m.kind !== "cheers" && m.kind !== "focus" && m.kind !== "kick") sfx.blip();
}
function onChat(m) {
  chatItems.push(m); if (chatItems.length > 150) chatItems.shift();
  renderChat(m.cid); sfx.chat();
  // 광장의 그 캐릭터가 말풍선으로 말한다
  const r = people.find((p) => p.d.id === m.who);
  if (r && !r.hidden) r.say(m.text, 3 + Math.min(m.text.length, 60) * 0.12, 1);
}

// ---------- 시상식: 빨간 커튼 무대 (어드민 컨트롤러가 재생) ----------
const showEl = $("#show"), showCard = showEl.querySelector(".sh-card");
const curtain = createCurtain(showEl.querySelector(".curtain"));
const credits = createCredits(showEl); // 🎬 엔딩 크레딧 화면(전사자 명단은 staff.js)
let showCur = null, showChain = Promise.resolve();
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const HAPPY = ["감사합니다! 🙏", "제가요?! 😆", "와 대박!", "팀원들 덕분이에요!", "내년에도 열심히!", "기분 최고 ✨", "상금은요? 💰", "엄마 나 상 받았어!", "꺅! 🎉", "눈물 날 것 같아요 🥹", "다 같이 받은 상이에요!", "사랑합니다 💖"];
const HAPPY_EMO = ["🎉", "✨", "💖", "👍", "😆", "🏆", "👏", "🥳"];
// 후보(아직 수상 전): 기대·긴장하는 말
const CAND = ["두근두근… 💓", "제발 제발 🤞", "혹시… 저일까요?", "떨려서 손에 땀이…", "누가 받아도 축하해요!", "후보도 영광이에요 ✨", "심장 터질 것 같아요", "기대돼요!", "제 이름 불러 주세요 🙏", "숨 참는 중… 😳", "다들 잘했어요 👏", "긴장된다…"];
const CAND_EMO = ["🤞", "🙏", "😳", "💓", "✨", "👀", "😬"];
// 수상자 걷기 애니메이션 상태
let walkers = [], walkRaf = 0;
function spriteImage(st, dir, step, cache) {
  const k = dir * 10 + step;
  if (cache.has(k)) return cache.get(k);
  const spr = renderSprite(st, dir, step, false), img = new ImageData(SW, SH);
  for (let i = 0; i < spr.length; i++) { const v = spr[i]; if (!v) continue; img.data[i * 4] = v & 255; img.data[i * 4 + 1] = (v >>> 8) & 255; img.data[i * 4 + 2] = (v >>> 16) & 255; img.data[i * 4 + 3] = 255; }
  cache.set(k, img); return img;
}
// 여러 줄이면 가장 긴 줄 기준으로 글자 크기
const fitL = (t, max, w) => Math.min(max, w / Math.max(1, ...String(t).split("\n").map((l) => [...l].length))).toFixed(2) + "cqw";
// 공로상 설명 타이틀: 두 줄까지만. 나눠 쓴 줄(\n)은 줄마다 한 줄에 다 들어가게, 안 나눈 긴 문장은 두 줄로 나뉠 만큼만 글자를 줄인다(최대 max cqw, 폭 w cqw)
const dtMeasure = document.createElement("canvas").getContext("2d");
function fitDt(t, max = 4.2, w = 84) {
  dtMeasure.font = `900 100px ${getComputedStyle(document.body).fontFamily}`;
  const ls = String(t).split("\n"), em = (s) => dtMeasure.measureText(s).width / 100 || [...s].length;
  const need = ls.length > 1 ? Math.max(...ls.map(em)) : em(ls[0]) / 1.8; // 한 줄짜리는 균형 있게 두 줄로 나뉠 여유(1.8)
  return Math.min(max, (w / need) * 0.97).toFixed(2) + "cqw";
}
function fillShow(sh) {
  const ids = sh.people.filter((id) => ALL[id]), n = ids.length, two = n > 8;
  // 9명 이상은 인트로(castWalk)처럼 두 줄: 뒷줄·앞줄을 번갈아 나눠 반 칸씩 엇갈려 세운다(한 줄에 몰리고 몇 명만 아래로 떨어지던 문제)
  const ph = two ? (n <= 16 ? 10 : n <= 24 ? 8 : 6) : n <= 6 ? 10 : 8, pf = two ? (n <= 16 ? 1.35 : n <= 24 ? 1.2 : 1.05) : n <= 6 ? 1.4 : 1.3;
  showCard.style.setProperty("--ph", ph + "cqh"); showCard.style.setProperty("--pf", pf + "cqw");
  const fit = (t, max, w) => Math.min(max, w / Math.max(1, [...String(t)].length)).toFixed(2) + "cqw";
  const ppHTML = (id) => `<div class="pp" data-id="${id}"><div class="bub"></div><div class="emo"></div><canvas width="${SW}" height="${SH}"></canvas><b>${esc(ALL[id].name)}${ALL[id].rank ? `<small>${ALL[id].rank}</small>` : ""}</b></div>`;
  const front = ids.filter((_, i) => i % 2 === 0), back = ids.filter((_, i) => i % 2 === 1);
  const pplHTML = two
    ? `<div class="ppl two${back.length === front.length ? " even" : ""}" style="--slot:${Math.min(11, 80 / front.length).toFixed(2)}cqw"><div class="pr bk">${back.map(ppHTML).join("")}</div><div class="pr fr">${front.map(ppHTML).join("")}</div></div>`
    : `<div class="ppl">${ids.map(ppHTML).join("")}</div>`;
  if (sh.kind === "special") {
    // ⭐ 특별상: mm-0 상 이름 상자(애니메이션이 없을 때) / mm-1 상 이름 + 수상자(② 공개·③ 축하에서, 애니메이션이 걷힌 뒤)
    showCard.innerHTML = `
    <div class="mm mm-0"><div class="chips"><span class="chip">특별상</span></div><div class="lk"><div class="lk-big">${esc(sh.title)}</div></div></div>
    <div class="mm mm-1"><div class="chips"><span class="chip">특별상</span></div><div class="mm-proj" style="font-size:${fit(sh.title, 6, 80)}">${esc(sh.title)}</div>${pplHTML}</div>`;
    walkers = []; cancelAnimationFrame(walkRaf); walkRaf = 0; return;
  }
  if (sh.kind === "longsvc") {
    // 🎖 장기근속상: ① "3년 장기근속상"(작은 칩 없이 상 이름만) ② 같은 제목 + 상금 + 수상자 ③ 칩(N년 장기근속상) + 설명 타이틀 + 설명
    const bigT = sh.years && !sh.title.includes(sh.years) ? `${sh.years} ${sh.title}` : sh.title;
    showCard.innerHTML = `
    <div class="mm mm-0"><div class="lk"><div class="lk-big">${esc(bigT)}</div></div></div>
    <div class="mm mm-1"><div class="mm-proj" style="font-size:${fit(bigT, 5, 60)}">${esc(bigT)}</div>${sh.prize ? `<div class="sh-prize ls-prize">상금 : ${esc(sh.prize)}</div>` : ""}${pplHTML}</div>
    <div class="mm mm-2 pin"><div class="chips"><span class="chip">${esc(bigT)}</span></div>${sh.descTitle ? `<div class="mm-dt dt-fix" style="font-size:${fitDt(sh.descTitle)}">${esc(sh.descTitle)}</div>` : sh.desc ? "" : `<div class="mm-dt" style="font-size:${fitDt(bigT)}">${esc(bigT)}</div>`}${sh.desc ? `<p class="mm-desc${sh.desc.length > 200 ? " long" : ""}">${esc(sh.desc)}</p>` : ""}</div>`;
    walkers = []; cancelAnimationFrame(walkRaf); walkRaf = 0; return;
  }
  // ① 프로젝트 공로상(작게) + 상 이름 ② 상 이름(작게) + 프로젝트 + 수상자
  // ③ 파란 칩(프로젝트명)은 무대 위 빨간 휘장에 고정, 설명 타이틀(최대 두 줄)·설명은 정해진 높이에서부터 아래로(.pin)
  showCard.innerHTML = `
    <div class="mm mm-0"><div class="chips"><span class="chip">프로젝트 공로상</span></div><div class="lk"><div class="lk-big">${esc(sh.title)}</div></div></div>
    <div class="mm mm-1"><div class="chips"><span class="chip">${esc(sh.title)}</span></div>${sh.sub ? `<div class="mm-proj" style="font-size:${fit(sh.sub, 6, 80)}">${esc(sh.sub)}</div>` : ""}
      ${pplHTML}</div>
    <div class="mm mm-2 pin"><div class="chips"><span class="chip">${esc(sh.sub || "프로젝트 공로상")}</span></div>
      ${sh.descTitle ? `<div class="mm-dt dt-fix" style="font-size:${fitDt(sh.descTitle)}">${esc(sh.descTitle)}</div>` : sh.desc ? "" : `<div class="mm-dt" style="font-size:${fitDt(sh.title)}">${esc(sh.title)}</div>`}${sh.desc ? `<p class="mm-desc${sh.desc.length > 200 ? " long" : ""}">${esc(sh.desc)}</p>` : ""}</div>`;
  walkers = []; cancelAnimationFrame(walkRaf); walkRaf = 0;
}
// ---------- 시상 배경: 픽셀아트 무대(트러스 조명·무빙 라이트·LED 월·커튼·마루·관객석) ----------
const PIX_COLS = ["#0029d2", "#2f5bff", "#22d3ee", "#ff3fb4", "#39ff7a", "#ffffff"];
const pixCv = showEl.querySelector(".sh-pix"), stageBg = createStage(pixCv);
// 새로 켤 때는 불이 꺼진 무대에서 시작해 커튼이 열릴 즈음 조명이 차례로 켜진다
// 선물 뽑기는 무대 대신 뽑기 마스터(대표님 픽셀)가 카운터 뒤에 선다
const giftMaster = createGiftMaster(showEl);
// 📺 LUCKY DRAW 상품 광고 + ⭐ 특별 보상 미스터리 박스(giftads.js)
const giftAds = createGiftAds(showEl);
function startPix() { giftAds.stop(); giftMaster.stop(); stageBg.start(); stageBg.powerOn(380); }
function stopPix() { giftAds.stop(); giftMaster.stop(); stageBg.stop(); }
// 수상자 입장 모션: 사람마다 제각각(덤블링·깡충·옆돌기·앞구르기·질주 후 미끄럼 정지·빙글빙글·하늘에서 착지·문워크·백덤블링).
// 목록을 섞어 왼쪽부터 차례로 나눠 주므로 옆 사람끼리는 겹치지 않는다. 끝나면 모두 자기 자리에 정면으로 선다.
const ENTRANCES = { tumble: 1.15, hop: 1.1, cartwheel: 1.1, roll: 1.15, dash: 0.9, spin: 1, drop: 1, moon: 1.15, backflip: 1.35 }; // 값 = 입장 시간 배수
const enClamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v), enSeg = (u, a, b) => enClamp((u - a) / (b - a)); // enSeg: u가 a~b 구간을 지나는 정도(0→1)
const enOut = (k) => 1 - (1 - k) ** 3, enIn = (k) => k * k, enIO = (k) => k * k * (3 - 2 * k);
const enSquash = (k, amt = 0.28) => { const s = Math.sin(Math.PI * enClamp(k)) * amt; return [1 + s * 0.6, 1 - s]; }; // 착지 순간 납작해졌다 돌아옴
// 진행도 u(0→1)일 때의 자세: x(자리 기준 px)·y(위가 -)·r(회전°)·sx·sy(늘림)·dir(0 정면·1 뒤·2 옆)·step(걸음)·flip(좌우 반전)·trail/burst(먼지)
function enterPose(w, u, t) {
  const D = w.from, s = D < 0 ? 1 : -1, h = w.h;
  const P = { x: D * (1 - u), y: 0, r: 0, sx: 1, sy: 1, dir: 2, step: Math.floor(t * 12) % 4, flip: s < 0 };
  const front = () => { P.dir = 0; P.step = 0; P.flip = false; };
  switch (w.mv) {
    case "tumble": { // 달려오다 앞으로 공중제비 두 바퀴(덤블링) → 착지
      const a = enSeg(u, 0, 0.4), b = enSeg(u, 0.4, 0.88);
      P.x = D * (u < 0.4 ? 1 - a * 0.45 : 0.55 * (1 - b));
      if (u >= 0.4 && u < 0.88) { const k = (b * 2) % 1; P.y = -Math.sin(Math.PI * k) * h * 0.55; P.r = s * 720 * b; P.step = 0; P.sx = P.sy = 0.9; }
      if (u >= 0.88) { front(); [P.sx, P.sy] = enSquash(enSeg(u, 0.88, 1)); P.burst = true; }
      break;
    }
    case "hop": { // 깡충깡충 크게 뛰어 들어와 자리에 착지
      const n = Math.abs(D) > w.cw * 0.3 ? 4 : 3, a = enSeg(u, 0, 0.88), k = (a * n) % 1, near = Math.min(k, 1 - k);
      P.x = D * (1 - a);
      if (u < 0.88) { P.y = -Math.sin(Math.PI * k) * h * 0.5; P.step = near > 0.15 ? 1 : 0; if (near < 0.1) { const q = 1 - near / 0.1; P.sx = 1 + 0.1 * q; P.sy = 1 - 0.16 * q; } }
      else { front(); [P.sx, P.sy] = enSquash(enSeg(u, 0.88, 1)); }
      break;
    }
    case "cartwheel": { // 옆돌기: 정면 모습 그대로 바퀴처럼 돌며 들어온다(머리가 바닥을 스치듯)
      const a = enSeg(u, 0, 0.9), turns = Math.max(1, Math.min(4, Math.round(Math.abs(D) / (h * 2.6))));
      P.x = D * (1 - a); front();
      P.r = s * 360 * turns * a; P.y = -Math.abs(Math.sin(Math.PI * turns * a)) * h * 0.08;
      if (u >= 0.9) [P.sx, P.sy] = enSquash(enSeg(u, 0.9, 1), 0.15);
      break;
    }
    case "roll": { // 뛰어오다 몸을 공처럼 말아 앞구르기 → 톡 튀어 일어선다
      const a = enSeg(u, 0, 0.32), b = enSeg(u, 0.32, 0.84);
      P.x = D * (u < 0.32 ? 1 - a * 0.35 : 0.65 * (1 - b));
      if (u >= 0.32 && u < 0.84) { const k = 1 - 0.38 * Math.min(1, b / 0.1, (1 - b) / 0.1); P.sx = P.sy = k; P.r = s * 720 * enIO(b); P.y = h * 0.06 * (1 - k) / 0.38; P.step = 0; }
      if (u >= 0.84) { front(); P.y = -Math.sin(Math.PI * enSeg(u, 0.84, 1)) * h * 0.3; }
      break;
    }
    case "dash": { // 몸을 앞으로 기울이고 전력 질주 → 끼익, 뒤로 젖히며 미끄러져 멈춤(먼지)
      const a = enSeg(u, 0, 0.5), b = enSeg(u, 0.5, 1);
      P.x = D * (u < 0.5 ? 1 - a * 0.82 : 0.18 * (1 - enOut(b)));
      if (u < 0.5) { P.step = Math.floor(t * 20) % 4; P.r = s * 12; }
      else { P.step = 0; P.r = -s * 18 * (1 - b) ** 1.5; P.trail = b < 0.6; if (b > 0.85) front(); }
      break;
    }
    case "spin": { // 빙글빙글(옆·앞·옆·뒤) 돌며 통통 튀어 들어온다
      const a = enSeg(u, 0, 0.9), f = Math.floor(t * 11) % 4;
      P.x = D * (1 - a); P.y = -Math.abs(Math.sin(Math.PI * 3 * a)) * h * 0.2; P.step = 0; P.dir = [2, 0, 2, 1][f]; P.flip = f === 2;
      if (u >= 0.9) front();
      break;
    }
    case "drop": { // 하늘에서 한 바퀴 돌며 뚝 → 쿵 착지(납작·먼지) → 통 튀었다 선다
      P.x = 0; front();
      if (u < 0.5) { const a = enSeg(u, 0, 0.5); P.y = w.sky * (1 - enIn(a)); P.r = s * 360 * a; }
      else if (u < 0.62) { [P.sx, P.sy] = enSquash(enSeg(u, 0.5, 0.62), 0.4); P.burst = true; }
      else if (u < 0.84) P.y = -Math.sin(Math.PI * enSeg(u, 0.62, 0.84)) * h * 0.35;
      else { P.y = -Math.sin(Math.PI * enSeg(u, 0.84, 1)) * h * 0.08; }
      break;
    }
    case "moon": { // 문워크: 뒤를 보고 걷는 척 미끄러져 들어와서 → 빙그르 돌아 정면
      const a = enSeg(u, 0, 0.84), c = enSeg(u, 0.84, 1);
      P.x = D * (1 - a); P.flip = s > 0; P.step = 3 - (Math.floor(t * 7) % 4);
      if (u >= 0.84) { P.y = -Math.sin(Math.PI * c) * h * 0.2; P.step = 0; if (c < 0.35) P.dir = 1; else if (c < 0.7) P.flip = s < 0; else front(); }
      break;
    }
    case "backflip": { // 걸어 들어와 자리에서 움찔(웅크림) → 제자리 백덤블링 → 착지
      const a = enSeg(u, 0, 0.5), c = enSeg(u, 0.6, 0.88);
      P.x = D * (1 - a);
      if (u >= 0.5 && u < 0.6) { front(); const k = enSeg(u, 0.5, 0.6); P.sx = 1 + 0.1 * k; P.sy = 1 - 0.2 * k; }
      else if (u >= 0.6 && u < 0.88) { P.step = 0; P.y = -Math.sin(Math.PI * c) * h * 0.85; P.r = -s * 360 * enIO(c); P.sx = P.sy = 0.92; }
      else if (u >= 0.88) { front(); [P.sx, P.sy] = enSquash(enSeg(u, 0.88, 1)); P.burst = true; }
      break;
    }
  }
  return P;
}
// 발밑 먼지(픽셀 조각): 줄(.ppl) 안에 발 위치 기준으로 잠깐 띄웠다 지운다
function puffDust(w, n, x) {
  const host = w.el.parentElement; if (!host) return;
  const fx = w.el.offsetLeft + w.el.offsetWidth / 2 + x, fy = w.el.offsetTop + w.cv.offsetHeight, back = w.from < 0 ? -1 : 1;
  for (let i = 0; i < n; i++) {
    const d = document.createElement("i"); d.className = "sh-dust";
    const dx = n > 1 ? (i % 2 ? 1 : -1) * (0.8 + Math.random() * 2.6) : back * (0.6 + Math.random() * 1.6);
    d.style.cssText = `left:${(fx + (Math.random() - 0.5) * w.h * 0.25).toFixed(1)}px;top:${fy.toFixed(1)}px;--dx:${dx.toFixed(2)}cqh`;
    host.appendChild(d); setTimeout(() => d.remove(), 650);
  }
}
// 말풍선 자리 잡기: 무대 양끝을 넘으면 안쪽으로 밀어 넣고, 이미 떠 있는 다른 말풍선과 겹치면 false(띄우지 않음)
function bubFits(w, text) {
  const b = w.bub; b.textContent = text; b.style.marginLeft = "";
  const s = showEl.getBoundingClientRect(), pad = s.width * 0.01; let r = b.getBoundingClientRect();
  const dx = r.left < s.left + pad ? s.left + pad - r.left : r.right > s.right - pad ? s.right - pad - r.right : 0;
  if (dx) { b.style.marginLeft = dx.toFixed(1) + "px"; r = b.getBoundingClientRect(); }
  return !walkers.some((o) => { if (o === w || !o.bub.classList.contains("on")) return false; const q = o.bub.getBoundingClientRect(); return r.left < q.right + pad && q.left < r.right + pad && r.top < q.bottom && q.top < r.bottom; });
}
// 수상자들이 저마다 다른 동작으로 들어와 자기 자리(일정한 간격)에 서고, 기뻐하며 대사·이모티콘을 반복한다
function startWalkers(quiet = false, say = HAPPY, emo = HAPPY_EMO) {
  const cardR = showCard.getBoundingClientRect(), topY = showEl.getBoundingClientRect().top;
  const els = [...showCard.querySelectorAll(".pp")];
  const deck = Object.keys(ENTRANCES);
  for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
  walkers = els.map((el, i) => {
    const cv = el.querySelector("canvas"); el.style.transform = ""; cv.style.transform = "";
    const r = el.getBoundingClientRect(), cx = r.left + r.width / 2 - cardR.left, fromLeft = cx < cardR.width / 2;
    const dist = fromLeft ? cx + r.width : cardR.width - cx + r.width;
    const id = +el.dataset.id, mv = (el.dataset.mv = deck[i % deck.length]);
    return { el, cv, id, st: styleOf(id), cache: new Map(), g: cv.getContext("2d"), bub: el.querySelector(".bub"), emo: el.querySelector(".emo"),
      mv, h: cv.offsetHeight, cw: cardR.width, sky: -(cv.getBoundingClientRect().bottom - topY + 20),
      x: fromLeft ? -dist : dist, from: fromLeft ? -dist : dist, delay: 0.15 + i * Math.min(0.28, 2.2 / Math.max(1, els.length)),
      dur: mv === "drop" ? 1.9 : Math.max(1.5, Math.min(3, (1.3 + Math.abs(dist) / cardR.width * 1.4) * ENTRANCES[mv])),
      t: 0, arrived: false, next: 1 + Math.random() * 2, hop: 0, frameKey: "", tf: "" };
  });
  let last = performance.now();
  const tick = (ms) => {
    const dt = Math.min(0.05, (ms - last) / 1000); last = ms;
    for (const w of walkers) {
      w.t += dt;
      const u = enClamp((w.t - w.delay) / w.dur);
      let P, bob = 0;
      if (u < 1) {
        P = enterPose(w, u, w.t);
        if (P.trail && w.t - (w.puffAt || 0) > 0.06) { w.puffAt = w.t; puffDust(w, 1, P.x); }
        if (P.burst && !w.burst) { w.burst = true; puffDust(w, 6, P.x); }
      } else {
        P = { x: 0, y: 0, r: 0, sx: 1, sy: 1, dir: 0, step: 0, flip: false };
        if (!w.arrived) { w.arrived = true; w.el.classList.add("here"); w.next = 0.4 + Math.random() * 1.2; }
        // 기쁨 루프: 폴짝 + 대사 또는 이모티콘
        w.next -= dt;
        const party = showEl.classList.contains("s2");
        if (w.next <= 0 && !(quiet && !w.el.classList.contains("win"))) {
          // 후보 화면은 말풍선을 한 번에 하나만. 그 밖에도 이미 떠 있는 옆 말풍선과 겹치면 이번엔 이모티콘으로
          const busy = say === CAND && walkers.some((o) => o !== w && o.bub.classList.contains("on"));
          // 두 줄로 선 화면의 앞줄은 말풍선이 뒷줄 이름표를 가리므로 이모티콘만
          if (!busy && !w.el.closest(".pr.fr") && Math.random() < 0.5 && bubFits(w, choose(say))) { w.bub.classList.add("on"); clearTimeout(w.bt); w.bt = setTimeout(() => w.bub.classList.remove("on"), 1800); }
          else { w.emo.textContent = choose(emo); w.emo.classList.remove("on"); void w.emo.offsetWidth; w.emo.classList.add("on"); }
          w.next = party ? 0.9 + Math.random() * 1.2 : 2.2 + Math.random() * 2.8;
        }
      }
      if (w.hop > 0) { w.hop -= dt; bob = -Math.round(Math.abs(Math.sin((0.55 - w.hop) / 0.55 * Math.PI)) * 4); }
      w.x = P.x;
      w.el.style.transform = `translate(${P.x.toFixed(1)}px, ${(P.y + (bob ? bob * (w.el.offsetHeight / 40) : 0)).toFixed(1)}px)`;
      w.el.classList.add("go");
      const key = P.dir * 10 + P.step;
      if (key !== w.frameKey) {
        w.frameKey = key;
        const img = spriteImage(w.st, P.dir, P.step, w.cache);
        w.g.clearRect(0, 0, SW, SH); w.g.putImageData(img, 0, 0);
      }
      // 회전·늘림은 캔버스에(가운데 기준 회전, 납작해질 땐 발이 바닥에 붙도록 아래로 보정)
      const tf = u < 1 ? `translateY(${((1 - P.sy) * w.h / 2).toFixed(1)}px) rotate(${P.r.toFixed(1)}deg) scale(${(P.flip ? -P.sx : P.sx).toFixed(3)},${P.sy.toFixed(3)})` : "";
      if (tf !== w.tf) { w.tf = tf; w.cv.style.transform = tf; }
    }
    walkRaf = requestAnimationFrame(tick);
  };
  walkRaf = requestAnimationFrame(tick);
  // 걸어 나오는 동안 발소리 느낌으로 박수
  setTimeout(() => sfx.applause(3), 400);
}
function stepClass(step) {
  const prev = ["s0", "s1", "s2", "s3"].find((c) => showEl.classList.contains(c));
  showEl.classList.remove("s0", "s1", "s2", "s3"); showEl.classList.add("s" + step);
  // 단계가 바뀌면: 빛줄기가 화면을 한 번 훑고, LED 가운데서 빛 고리가 퍼진다(울림)
  if (prev && prev !== "s" + step) { sweep(); stageBg.pulse(step === 2 ? "#ffd84a" : "#2f5bff", step === 2 ? 2 : 1); }
  stageBg.setMood(step === 2 && !showEl.classList.contains("up") ? "party" : "idle");
}
function sweep() { const el = showEl.querySelector(".sh-sweep"); if (!el) return; el.classList.remove("go"); void el.offsetWidth; el.classList.add("go"); }
function confettiRain() {
  const box = showEl.querySelector(".sh-conf"), cols = PIX_COLS;
  box.innerHTML = Array.from({ length: 90 }, () => `<i style="left:${Math.random() * 100}%;background:${choose(cols)};animation-duration:${(2.2 + Math.random() * 2).toFixed(2)}s;animation-delay:${(Math.random() * 1.2).toFixed(2)}s"></i>`).join("");
  setTimeout(() => (box.innerHTML = ""), 5000);
}
async function closeCurtain() {
  sfx.curtain(); showEl.classList.add("closed");
  const done = curtain.close();
  // 가운데서 거의 만나면 다음 단계로(완전히 멈출 때까지 기다리지 않음)
  for (let i = 0; i < 60 && !curtain.closedEnough; i++) await wait(50);
  flushLeaves(); // 게임에서 넘어올 때: 커튼이 덮은 뒤 게임 화면 정리
  await Promise.race([done, wait(250)]);
  closeIntro(); // 이전 메뉴의 인트로 장면은 커튼이 닫힌 뒤 걷는다
  credits.stop(); // 엔딩 크레딧도 커튼 뒤에서 걷는다
}
function openCurtain() { sfx.curtain(); showEl.classList.remove("closed"); return curtain.open(); }
async function doShow(sh) {
  const isNew = sh && (!showCur || showCur.sid !== sh.sid);
  if (!sh) {
    if (!showCur) return;
    showCur = null;
    await closeCurtain();
    cancelAnimationFrame(walkRaf); walkRaf = 0; walkers = [];
    stopRace(); stopPix(); showEl.classList.remove("on", "s0", "s1", "s2", "s3", "up", "mt"); showCard.innerHTML = "";
    await wait(300); openCurtain();
    return;
  }
  if (sh.kind === "upleaders") return doUpl(sh, isNew);
  if (sh.kind === "gift") return doGift(sh, isNew);
  if (sh.kind === "credits") return doCredits(sh, isNew);
  if (sh.kind === "ranking") return doRanking(sh, isNew);
  if (sh.kind === "cover") {
    if (!isNew) return;
    showCur = { ...sh, step: 0 };
    await closeCurtain();
    stopRace(); cancelAnimationFrame(walkRaf); walkRaf = 0; walkers = [];
    showEl.classList.remove("up", "s1", "s2", "s3");
    showCard.innerHTML = `<div class="mm mm-0"><div class="chips"><span class="chip">2026 UPPY AWARD</span></div><div class="lk"><div class="lk-big">${esc(sh.title)}</div></div></div>`;
    stepClass(0); showEl.classList.add("on", "mt"); startPix();
    sfx.drumroll(0.5); await wait(450);
    openCurtain(); await wait(500); sfx.fanfare();
    return;
  }
  if (isNew) {
    showCur = { ...sh, step: 0 };
    await closeCurtain();
    stopRace(); showEl.classList.remove("up", "s3");
    fillShow(sh); stepClass(0); showEl.classList.add("on", "mt"); startPix();
    // 시작 애니메이션: 시상 프레임 안(커튼 뒤)에서 시작 → 커튼이 열리며 보임 → 마지막 장면이 ① 화면(상 이름 대신). 다음(②)으로 넘어갈 때 걷힌다.
    if (sh.intro && !(sh.step > 0)) { let go; playIntro(sh.intro, sh, new Promise((r) => (go = r))); await wait(250); const op = openCurtain(); for (let i = 0; i < 80 && !curtain.openEnough; i++) await wait(30); go(); await op; return; }
    sfx.drumroll(0.5); await wait(450);
    openCurtain(); await wait(500); sfx.fanfare();
    if (sh.step > 0) await wait(900);
    else return;
  }
  // ⭐ 특별상: ① 애니메이션(마지막 장면 반복) → ② 공개(그 장면 안으로 수상자 입장·이름) → ③ 축하(무대 + 수상자 + 꽃가루)
  if (sh.kind === "special") {
    const introOn = !!document.querySelector(".intro.on"), prev = showCur.step ?? 0;
    showCur = sh;
    if (sh.step === prev && !isNew) return;
    if (introOn && sh.step === 1) { revealIntro(true); sfx.drumroll(0.8); setTimeout(() => { sfx.fanfare(); sfx.applause(3); }, 1000); return; }
    if (introOn && sh.step === 0) { revealIntro(false); return; }
    if (introOn) { stageBg.powerOn(120); closeIntro(); }
    stepClass(sh.step === 0 ? 0 : 1);
    if (sh.step === 0) { cancelAnimationFrame(walkRaf); walkRaf = 0; walkers = []; return; }
    if (!walkers.length) { sfx.drumroll(0.7); await wait(80); startWalkers(); }
    if (sh.step === 2 && prev < 2) setTimeout(() => { sfx.fanfare(); sfx.applause(3); confettiRain(); stageBg.setMood("party"); stageBg.pulse("#ffd84a", 2); for (const id of sh.people) people.find((p) => p.d.id === id)?.emote("party"); }, 600);
    return;
  }
  // 인트로가 걷히면: 잠깐 어두워진 무대에 조명이 차례로 다시 켜진다
  if (sh.step > 0) { if (document.querySelector(".intro.on")) stageBg.powerOn(120); closeIntro(); }
  const prev = showCur.step ?? 0;
  showCur = sh;
  if (sh.step === prev && !isNew) return;
  stepClass(sh.step);
  // 수상자 등장은 ② 단계에서만(애니메이션이 있는 공로상은 ①에서 바로 ③으로 건너뛴다)
  if (sh.step === 1 && prev < 1) { sfx.drumroll(0.7); await wait(80); startWalkers(); if (sh.kind === "longsvc") { setTimeout(() => coinBurst(showCard.querySelector(".ls-prize")), 600); setTimeout(() => { sfx.fanfare(); sfx.applause(3); confettiRain(); stageBg.setMood("party"); stageBg.pulse("#39ff7a", 2); for (const id of sh.people) people.find((p) => p.d.id === id)?.emote("party"); }, 1400); } }
  if (sh.step === 0 && prev > 0) setTimeout(() => coinBurst(showCard.querySelector(".up-i .sh-prize")), 400);
  if (sh.step === 0) { cancelAnimationFrame(walkRaf); walkRaf = 0; walkers = []; showCard.querySelectorAll(".pp").forEach((e) => { e.classList.remove("here"); e.style.transform = ""; }); }
  if (sh.step === 2) { sfx.fanfare(); sfx.applause(3); confettiRain(); for (const id of sh.people) people.find((p) => p.d.id === id)?.emote("party"); }
}
// ---------- 🥇 최종 순위: ① 시상식 무대 + 빈 시상대(물음표) → ② 공개: 3등 → 2등 → (두근두근) → 1등 테이블 팀원이 차례로 시상대에 뛰어오름, 4등부터는 아래 격자 ----------
let rankT = [];
function rankingRows() {
  const byT = new Map();
  // (?debug 미리보기만 window.__rkTables로 테이블 배정을 주입할 수 있다)
  for (const [nm, t] of Object.entries((params.has("debug") && window.__rkTables) || allTables())) { const d = ALL.find((x) => x.name === nm && !x.gone && !x.guest); if (!d) continue; if (!byT.has(t)) byT.set(t, []); byT.get(t).push(d.id); }
  for (const t of Object.keys(scoreSt)) if (!byT.has(t)) byT.set(t, []);
  const rows = [...byT.entries()].map(([t, ids]) => ({ t, ids, pts: scoreSt[t] || 0 }));
  rows.sort((a, b) => b.pts - a.pts || String(a.t).localeCompare(String(b.t), "ko", { numeric: true }));
  rows.forEach((r, i) => (r.rank = i && r.pts === rows[i - 1].pts ? rows[i - 1].rank : i + 1)); // 동점은 같은 등수
  return rows;
}
// 12/18 고도화: 입체 시상대(윗면+앞면) · 원형 'N등' 메달 · 이름판(테이블+점수)은 메달 아래 따로 · 공개 전엔 어둡게 덮고 '?'
//   색·높이는 자리(가운데/왼쪽/오른쪽)가 아니라 실제 등수로(동점이면 같은 메달·같은 높이) · 1등 뒤엔 금빛 햇살 · 4위부터는 점수판 패널
function rankingHTML(sh) {
  const rows = rankingRows(), top = [rows[1], rows[0], rows[2]];
  const col = (r, place) => {
    if (!r) return `<div class="rk-col p${place} m${place} none"><div class="rk-team"></div><div class="rk-top"></div><div class="rk-block"><u>-</u></div></div>`;
    const m = Math.min(3, r.rank), ids = r.ids.slice(0, 10), back = ids.filter((_, i) => i % 2 === 1), front = ids.filter((_, i) => i % 2 === 0);
    const av = (arr, row) => arr.map((id, i) => `<img class="rk-av ${row}" style="--i:${i};--n:${arr.length};--d:${(i * 0.09 + (row === "b" ? 0.05 : 0)).toFixed(2)}s" alt="" src="${avatarURL(id, 3)}">`).join("");
    return `<div class="rk-col p${place} m${m}" data-pts="${r.pts}" data-rank="${r.rank}"><div class="rk-rays"></div><div class="rk-team">${m === 1 ? `<div class="rk-crown">👑</div>` : ""}${av(back, "b")}${av(front, "f")}</div>
      <div class="rk-top"></div><div class="rk-block"><div class="rk-medal"><em>${r.rank}<small>등</small></em></div><div class="rk-plate"><b>${esc(tableLabel(r.t))}</b><span><i>0</i>점</span></div><u>?</u></div></div>`;
  };
  const rest = rows.slice(3), cols = rest.length <= 4 ? Math.max(1, rest.length) : Math.min(5, Math.ceil(rest.length / 2)); // 4개까지 한 줄, 그 위로는 두 줄(최대 5칸)
  return `<div class="rk"><div class="rk-head"><span class="chip">2026 UPPY AWARD</span><div class="rk-title">${esc(sh.title || "최종 순위")}</div><small>TABLE GAME · FINAL</small></div>
    <div class="rk-pod">${col(top[0], 2)}${col(top[1], 1)}${col(top[2], 3)}</div>
    ${rest.length ? `<div class="rk-rest" style="--cols:${cols}"><div class="rk-rh">${rest[0].rank}위 ~ ${rest[rest.length - 1].rank}위</div><div class="rk-grid">${rest.map((r, i) => `<div class="rk-cell" style="--d:${(i * 0.07).toFixed(2)}s"><b>${r.rank}</b><span>${esc(cols >= 5 ? tableLabel(r.t).replace(/\s*테이블$/, "") : tableLabel(r.t))}</span><i>${r.pts}<small>점</small></i></div>`).join("")}</div></div>` : ""}</div>`; // 5칸이면 '테이블'은 떼고
}
function rankCount(col, ms = 900) { const el = col?.querySelector(".rk-plate i"), to = +(col?.dataset.pts || 0); if (!el) return; const t0 = performance.now(); const f = (now) => { const u = Math.min(1, (now - t0) / ms); el.textContent = Math.round(to * (1 - (1 - u) ** 3)); if (u < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }
function rankReveal(instant) {
  rankT.forEach(clearTimeout); rankT = [];
  const root = showCard.querySelector(".rk"); if (!root) return;
  const at = (ms, f) => (instant ? f() : rankT.push(setTimeout(f, ms)));
  const up = (places, big) => { for (const pl of places) { const c = root.querySelector(`.rk-col.p${pl}`); if (!c) continue; c.classList.add("on"); rankCount(c, instant ? 1 : big ? 1300 : 900); } if (!instant) { stageBg.pulse(big ? "#ffd84a" : "#2f5bff", big ? 2 : 1); sweep(); } };
  // 같은 등수(동점)는 한꺼번에: 낮은 등수 묶음부터 → 마지막 묶음(1등)은 두근두근 뒤에
  const byRank = new Map();
  for (const pl of [3, 2, 1]) { const c = root.querySelector(`.rk-col.p${pl}:not(.none)`); if (!c) continue; const k = +c.dataset.rank; if (!byRank.has(k)) byRank.set(k, []); byRank.get(k).push(pl); }
  const groups = [...byRank.entries()].sort((a, b) => b[0] - a[0]).map((x) => x[1]), last = groups.pop() || [];
  root.classList.add("go");
  groups.forEach((g, i) => at(groups.length === 1 ? 900 : 300 + i * 1600, () => { sfx.pop(); up(g); }));
  at(3300, () => { root.classList.add("tense"); sfx.drumroll(1.4); });
  at(4900, () => { root.classList.remove("tense"); up(last, true); sfx.fanfare(); sfx.applause(3); confettiRain(); stageBg.setMood("party"); });
  at(6300, () => root.classList.add("rest"));
}
async function doRanking(sh, isNew) {
  if (isNew) {
    showCur = { ...sh };
    await closeCurtain();
    stopRace(); cancelAnimationFrame(walkRaf); walkRaf = 0; walkers = []; rankT.forEach(clearTimeout); rankT = [];
    showEl.classList.remove("up", "s1", "s2", "s3");
    showCard.innerHTML = rankingHTML(sh); stepClass(0); showEl.classList.add("on", "mt"); startPix();
    sfx.drumroll(0.5); await wait(450); openCurtain(); await wait(500);
    if (sh.step > 0) rankReveal(true); else sfx.fanfare();
    return;
  }
  const prev = showCur?.step || 0; showCur = { ...sh };
  if ((sh.step || 0) === prev) return;
  if (sh.step > 0) { showCard.innerHTML = rankingHTML(sh); rankReveal(false); } // 공개 순간의 점수로 다시 그린다
  else { rankT.forEach(clearTimeout); rankT = []; showCard.innerHTML = rankingHTML(sh); stageBg.setMood("idle"); }
}
// ---------- 올해의 유플리더스: 오프닝 → 상 소개 → 레이스(막판 역전) → 축하 ----------
function uplHTML(sh) {
  const cands = [sh.winner, ...(sh.rivals || [])].filter((id) => ALL[id]); // 고른 순서 그대로
  // ① 상 소개(어떤 사람에게 주는 상인지) ② 후보 등장 ③ 상 이름 + 상 설명 타이틀(+상금)
  // ③은 공로상·장기근속상 마지막 장과 같은 .pin: 칩(상 이름)은 빨간 휘장에 고정, 설명 타이틀·설명은 정해진 높이에서 아래로
  // ③ 설명 타이틀은 공로상처럼 두 줄까지(fitDt, 최대 4.9cqw) — 긴 문구가 네 줄로 꺾이며 설명을 맨 앞 조명 줄까지 밀어내지 않게
  return `<div class="up-p up-i"><div class="chips"><span class="chip">올해의 유플리더스</span></div><div class="lk"><div class="lk-big">${esc(sh.title)}</div></div>${sh.desc ? `<p class="mm-desc up-why${sh.desc.length > 200 ? " long" : ""}">${esc(sh.desc)}</p>` : ""}${sh.prizeOn && sh.prize ? `<div class="sh-prize">상금 : ${esc(sh.prize)}</div>` : ""}</div>
    <div class="up-p up-0"><div class="chips"><span class="chip">올해의 유플리더스</span><span class="chip hu">후보 ${cands.length}명</span></div><div class="up-big">${esc(sh.title)}</div><div class="ppl up-c${cands.length > 6 ? " many" : ""}">${cands.map((id) => `<div class="pp" data-id="${id}"><div class="bub"></div><div class="emo"></div><canvas width="${SW}" height="${SH}"></canvas><b>${esc(ALL[id].name)}${ALL[id].rank ? `<small>${ALL[id].rank}</small>` : ""}</b></div>`).join("")}</div></div>
    <div class="up-p up-1 pin"><div class="chips"><span class="chip">${esc(sh.title)}</span></div>
      ${sh.descTitle ? `<div class="mm-dt dt-fix" style="font-size:${fitDt(sh.descTitle, 4.9)}">${esc(sh.descTitle)}</div>` : sh.quote ? "" : `<div class="mm-dt" style="font-size:${fitDt(sh.title, 4.9)}">${esc(sh.title)}</div>`}${sh.quote ? `<p class="mm-desc">${esc(sh.quote)}</p>` : ""}</div>`;
}
// 후보들이 걸어 나와 줄지어 서면 → 스포트라이트가 사람들 사이를 오가다 수상자에서 멈춤 → 나머지 퇴장, 수상자 확대
let spotRaf = 0;
function stopRace() { cancelAnimationFrame(spotRaf); spotRaf = 0; }
async function startSpotlight(sh) {
  stopRace();
  const panel = showCard.querySelector(".up-2");
  showCard.style.setProperty("--ph", "20cqh"); showCard.style.setProperty("--pf", "2cqw");
  panel.classList.remove("done", "dark");
  startWalkers(true);
  const els = [...panel.querySelectorAll(".up-c .pp")];
  if (els.length < 2) { await wait(2200); return revealWinner(sh); }
  await wait(1000 + els.length * 300 + 1600);
  if (!showCur || showCur.sid !== sh.sid || showCur.step !== 2) return;
  panel.classList.add("dark"); sfx.drumroll(3.2); stageBg.setMood("dark");
  const pr = panel.getBoundingClientRect(), cone = panel.querySelector(".cone");
  const pos = (el) => { const r = el.querySelector("canvas").getBoundingClientRect(); return [r.left + r.width / 2 - pr.left, r.bottom - pr.top]; };
  const winIx = els.findIndex((e) => +e.dataset.id === sh.winner);
  const hops = 6 + els.length;
  const seq = []; let cur = Math.floor(Math.random() * els.length);
  for (let i = 0; i < hops - 1; i++) { let nx; do nx = Math.floor(Math.random() * els.length); while (nx === cur); seq.push(nx); cur = nx; }
  if (seq[seq.length - 1] === winIx) seq.push((winIx + 1) % els.length);
  seq.push(winIx);
  const [, fy] = pos(els[0]);
  cone.style.height = `calc(${fy + 4}px + 9cqh)`;
  cone.style.opacity = 1;
  // 원뿔 조명이 줄 위를 부드럽게 좌우로 훑다가 점점 느려지며 수상자에서 멈춘다
  const xs = els.map((e) => pos(e)[0]), lo = Math.min(...xs) - 10, hi = Math.max(...xs) + 10, mid = (lo + hi) / 2, amp = (hi - lo) / 2;
  const wx = xs[winIx], T = 14000;
  els.forEach((e) => (e.style.transition = "none"));
  cone.style.transition = "none";
  await new Promise((done) => {
    const t0 = performance.now(); let ph = Math.random() * 6.28, lastT = t0;
    const sm = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
    const step = (ms) => {
      if (!showCur || showCur.step !== 2) return done();
      const u = Math.min(1, (ms - t0) / T), dt = (ms - lastT) / 1000; lastT = ms;
      ph += dt * (1.0 - 0.75 * u); // 천천히, 갈수록 더 느려짐
      const sweep = mid + amp * Math.sin(ph), k = sm(0.72, 1, u);
      const cxNow = sweep * (1 - k) + wx * k;
      cone.style.transform = `translateX(${cxNow.toFixed(1)}px)`;
      // 빛 안에 들어온 사람만 밝게(빛의 폭에 따라 부드럽게)
      els.forEach((e, i) => { const l = Math.max(0, 1 - Math.abs(xs[i] - cxNow) / (cone.offsetWidth * 0.5)); e.style.filter = `brightness(${(0.25 + 1.15 * Math.min(1, l * 1.4)).toFixed(2)})`; });
      if (u < 1) requestAnimationFrame(step); else setTimeout(done, 700);
    };
    requestAnimationFrame(step);
  });
  if (!showCur || showCur.step !== 2) return;
  // 쾅! 수상자만 남기
  sfx.fanfare(); panel.classList.add("hit"); stageBg.pulse("#ffd84a", 3);
  // 최종 포커스: 빛이 좁아지며 수상자만 환하게
  cone.style.transition = "transform .6s cubic-bezier(.22,1,.36,1)"; cone.style.transform = `translateX(${wx}px) scaleX(.72)`;
  els.forEach((e, i) => { e.style.transition = "opacity .8s, filter .6s"; if (i !== winIx) { e.style.filter = "brightness(.15)"; e.classList.add("lose"); } else { e.style.filter = "brightness(1.35)"; e.classList.add("win", "lit"); } });
  await wait(1500);
  revealWinner(sh);
}
function revealWinner(sh) {
  const panel = showCard.querySelector(".up-2");
  stopRace(); cancelAnimationFrame(walkRaf); walkRaf = 0; walkers = [];
  drawSpr(showCard.querySelector(".up-frame canvas"), sh.winner, 0, 0, new Map());
  panel.classList.add("done"); stageBg.setMood("party"); sweep();
  sfx.applause(3);
  people.find((p) => p.d.id === sh.winner)?.emote("party");
}
// 픽셀 동전 스프라이트(10×10, 4프레임 회전)
const COIN_URL = (() => {
  const c = document.createElement("canvas"); c.width = 40; c.height = 10; const g = c.getContext("2d");
  const O = "#5a3a08", D = "#c8941a", M = "#ffd84a", L = "#fff3b0";
  const frames = [
    ["...OOOO...", "..OMMMMO..", ".OMLLMMDO.", "OMLMMMMDDO", "OMLMDDMMDO", "OMMMDDMMDO", "OMMMMMMDDO", ".OMMMMDDO.", "..ODDDDO..", "...OOOO..."],
    ["....OOO...", "...OMMMO..", "...OLMDO..", "..OLMMDDO.", "..OLMMMDO.", "..OMMMMDO.", "..OMMMDDO.", "...OMMDO..", "...ODDDO..", "....OOO..."],
    ["....OO....", "....OMO...", "....OLO...", "....OMO...", "....OMO...", "....OMO...", "....OMO...", "....ODO...", "....ODO...", "....OO...."],
    ["...OOO....", "..OMMMO...", "..ODMLO...", ".ODDMMLO..", ".ODMMMLO..", ".ODMMMMO..", ".ODDMMMO..", "..ODMMO...", "..ODDDO...", "...OOO...."],
  ];
  frames.forEach((rows, f) => rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === ".") return; g.fillStyle = { O, D, M, L }[ch]; g.fillRect(f * 10 + x, y, 1, 1); })));
  return c.toDataURL();
})();
// 상금이 나올 때 동전이 분수처럼 솟았다가 중력으로 떨어져 바닥에서 통통 튄다
function coinBurst(el) {
  if (!el) return;
  showEl.style.setProperty("--coin", `url(${COIN_URL})`);
  const host = showEl, hr = host.getBoundingClientRect(), er = el.getBoundingClientRect();
  const ox = er.left + er.width / 2 - hr.left, oy = er.top - hr.top, floor = hr.height * 0.96, U = hr.width / 100; // U = 1cqw
  const box = document.createElement("div"); box.className = "coins"; host.appendChild(box);
  const coins = []; let spawned = 0, last = performance.now(), t = 0;
  const N = 34, G = 95 * U;
  sfx.coins();
  const tick = (ms) => {
    const dt = Math.min(0.033, (ms - last) / 1000); last = ms; t += dt;
    // 0.55초 동안 줄줄이 뿜어 올림
    while (spawned < N && spawned < (t / 0.55) * N) {
      const i = document.createElement("i"); box.appendChild(i);
      coins.push({ el: i, x: ox + (Math.random() - 0.5) * 2 * U, y: oy, vx: (Math.random() - 0.5) * 70 * U, vy: -(58 + Math.random() * 30) * U, life: 0, b: 0 });
      spawned++;
      if (spawned % 8 === 0) sfx.coins();
    }
    for (const c of coins) {
      c.life += dt; c.vy += G * dt; c.x += c.vx * dt; c.y += c.vy * dt;
      if (c.y > floor && c.vy > 0) { c.y = floor; c.vy *= -0.42; c.vx *= 0.7; c.b++; }
      const a = c.life > 2.2 ? Math.max(0, 1 - (c.life - 2.2) / 0.5) : 1;
      c.el.style.transform = `translate(${c.x.toFixed(1)}px, ${c.y.toFixed(1)}px)`; c.el.style.opacity = a;
    }
    if (t < 3) requestAnimationFrame(tick); else box.remove();
  };
  requestAnimationFrame(tick);
}
function drawSpr(cv, id, dir, step, cache) {
  const img = spriteImage(styleOf(id), dir, step, cache);
  const g = cv.getContext("2d"); g.clearRect(0, 0, SW, SH); g.putImageData(img, 0, 0);
}
// ---------- 🎁 선물 뽑기: 선물 목록 + 번호 상자, 연 번호는 비활성 ----------
// 픽셀 선물 상자(빨간 상자 + 파란 리본·나비매듭). 왼쪽은 그늘, 오른쪽은 밝게
const GIFT_PX = [
  "....lBB...Bll...",
  "...lBRRB.BRRBl..",
  "...BRllBBBllRB..",
  "....BbRbbbRbB...",
  ".LLRRRbbbbbRRLL.",
  "LRRRRRRbbBRRRRRL",
  "rrrrrRRbbBRRRRRR",
  ".drrrrRbnBRRRRR.",
  ".ddrrrrbnBRRRRR.",
  ".ddrrrrbnBRRRRR.",
  ".ddrrrrbnBRRRRR.",
  ".ddrrrrbnBRRRRR.",
  ".ddrrrrbnBRRRRR.",
  "..ddrrrbnBRRRR..",
];
const GIFT_PAL = { R: "#e0203a", r: "#b81a46", d: "#7a1e3a", L: "#ff6a6a", B: "#5aa0f0", b: "#3a70c8", n: "#1f3f8a", l: "#b8dcff" };
const giftBoxURL = (() => { const c = document.createElement("canvas"); c.width = 16; c.height = GIFT_PX.length; const g = c.getContext("2d"); GIFT_PX.forEach((row, y) => [...row].forEach((ch, x) => { if (GIFT_PAL[ch]) { g.fillStyle = GIFT_PAL[ch]; g.fillRect(x, y, 1, 1); } })); return c.toDataURL(); })();
const giftSrc = (sid, g) => giftURL(sid, g);
// 번호가 드러나지 않게 섞어 보여 준다(같은 메뉴는 늘 같은 순서)
const giftMix = (sid, gs) => gs.map((g) => [g, Math.sin(sid * 97.13 + g.n * 12.9898) * 43758.5453 % 1]).sort((a, b) => a[1] - b[1]).map((x) => x[0]);
function giftHTML(sh) {
  const gs = (sh.gifts || []).filter((g) => typeof g === "object"), op = new Set(sh.opened || []), N = gs.length;
  // 12/17 사용자 요청: 목록이 화면을 꽉 채우게 — 무대 실제 비율(16:9·16:10)로 칸 수를 정해 사진이 가장 크게 나오게 하고(12개면 6칸×2줄),
  //   칸은 남는 폭·높이를 다 채우는 직사각형(사진은 흰 바탕에 contain). 단위는 cqh로 맞춰 계산(1cqw = A cqh)
  const R = stage.getBoundingClientRect(), A = R.width && R.height ? R.width / R.height : 16 / 9, GW = 95, GH = 74, GAP = 1.4;
  let cols = 1, best = -1, cw = 0, ch = 0;
  for (let c = 1; c <= Math.min(8, Math.max(1, N)); c++) { const r = Math.ceil(N / c), w = (GW * A - (c - 1) * GAP) / c, h = (GH - (r - 1) * GAP) / r, sz = Math.min(w, h * 0.8); if (sz > best + 0.01) { best = sz; cols = c; cw = w; ch = h; } }
  const rows = Math.ceil(N / cols);
  // 정사각형 틀 안에 선물(사진 + 이름), 번호는 모서리 배지. 열린 선물은 흐리게. 세 줄 이상이면 무대 아래 끝에 닿지 않게 줄당 높이를 조금 줄인다
  return `<div class="mm mm-0 gift"><div class="chips"><span class="chip">2026 UPPY AWARD</span></div><div class="g-title">${esc(sh.title)}</div>
    <div class="g-tiles g-fill" style="grid-template-columns:repeat(${cols},1fr);grid-template-rows:repeat(${rows},1fr);width:${GW}cqw;height:${GH}cqh;gap:${GAP}cqh;--gt:${Math.min(cw, ch).toFixed(2)}cqh">${giftMix(sh.sid, gs).map((g) => `<div class="g-tile${op.has(g.n) ? " off" : ""}">${g.v ? `<img alt="" src="${giftSrc(sh.sid, g)}">` : `<span class="g-ph"><img alt="" src="${giftBoxURL}"></span>`}<b>${esc(g.name)}</b></div>`).join("")}</div></div>
    <div class="g-pop" hidden></div>`;
}
// 🎁 LUCKY DRAW 시작 애니메이션: 대표님이 한가운데서 상자를 열면 선물 칸이 상자 입구에서 촤라라락 흩어져(포물선·회전) 제자리에 앉고,
//   제목이 마지막에 내려앉는다. 대표님은 던지자마자 상자를 닫고 아래로 → 목록만 남는다. 도중에 번호를 열면(reveal) 그쪽이 이어받는다
async function giftIntro(sh) {
  let n = 0, total = 0;
  const at0 = showCur?.lastAt ?? null, cut = () => showCur?.sid !== sh.sid || (showCur?.lastAt ?? null) !== at0; // 인트로 도중에 번호를 열거나 초기화하면 그쪽이 이어받는다
  const done = await giftMaster.intro({ burst(box) {
    const g = showCard.querySelector(".gift"); if (!g) return;
    const R = showEl.getBoundingClientRect(), bx = R.left + box.x * R.width, by = R.top + box.y * R.height;
    const tiles = [...g.querySelectorAll(".g-tile")], order = tiles.map((_, i) => i).sort(() => Math.random() - 0.5);
    n = tiles.length; const step = Math.min(0.09, 1.1 / Math.max(1, n));
    tiles.forEach((t, i) => {
      const r = t.getBoundingClientRect(), dx = bx - (r.left + r.width / 2), dy = by - (r.top + r.height / 2);
      const v = { fx: dx, fy: dy, mx: dx * 0.45 + (Math.random() - 0.5) * R.width * 0.08, my: dy * 0.45 - R.height * (0.16 + Math.random() * 0.14) };
      for (const k in v) t.style.setProperty("--" + k, v[k].toFixed(1) + "px");
      t.style.setProperty("--r", ((Math.random() < 0.5 ? -1 : 1) * (200 + Math.random() * 340)).toFixed(0) + "deg");
      t.style.setProperty("--d", (order[i] * step).toFixed(2) + "s");
    });
    total = n * step + 1.6; g.style.setProperty("--td", (total + 0.9).toFixed(2) + "s"); // 제목은 대표님이 다 내려간 뒤 내려앉는다(머리가 제목 뒤로 비치지 않게)
    g.classList.add("gi"); showEl.classList.remove("gm-go"); sfx.scatter(n); confettiRain();
  } });
  if (!done || cut()) return;
  setTimeout(() => { if (!cut()) sfx.jingle(); }, (total + 1) * 1000);
  await wait(1500); // 선물이 흩어지는 동안 대표님은 활짝 웃으며 조금 더 머문다
  if (cut()) return;
  await giftMaster.rest(true);
}
// 광고 모델: 지금 광장에 있는 사람 중 한 명(번호를 연 시각으로 골라서 화면마다 같은 사람) + 뒤에 설 사람들
let raceBest = (() => { try { return JSON.parse(localStorage.getItem("songnyeonhoe-racebest") || "null"); } catch { return null; } })();
function worldShot() {
  try {
    const w = $("#world"); if (!w || !w.width) return null;
    const c = document.createElement("canvas"); c.width = w.width; c.height = w.height; const x = c.getContext("2d"); x.drawImage(w, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height).data; let lit = 0; for (let i = 3; i < d.length; i += 4 * 97) if (d[i] && d[i - 1] + d[i - 2] + d[i - 3] > 40) lit++;
    return lit > 20 ? c : null;
  } catch { return null; }
}
function adCast(sh, off = 0) {
  const ps = people.filter((p) => !p.d.npc).sort((a, b) => a.d.id - b.d.id);
  const k = ps.length ? (Math.floor((sh.lastAt || sh.at || 0) / 7) + off * 5) % ps.length : -1, pick = ps[k], rest = ps.filter((p) => p !== pick);
  const crowd = [...new Set(Array.from({ length: Math.min(8, rest.length) }, (_, i) => rest[(k * 7 + i * 13) % rest.length]))].map((p) => p.style);
  return { model: pick ? { name: pick.name, style: pick.style } : null, crowd, race: raceBest, snapshot: worldShot };
}
const giftSpecial = (sh) => (sh?.special?.name ? { name: sh.special.name, photo: giftSrc(sh.sid, { n: 0, v: sh.special.v }) } : null);
// ⭐ 특별 보상 단계: 0 선물 목록 → 1 미스터리 박스 → 2 공개(박스가 깨지고 아이패드 광고 → 마지막 카드)
async function giftStep(sh, from) {
  const sp = giftSpecial(sh), to = sh.step || 0;
  if (!sp || to === 0) { giftAds.stop(); showCard.innerHTML = giftHTML(sh); showEl.classList.remove("gm-go"); return; }
  showEl.classList.add("gm-go"); // 목록은 숨긴다
  if (to === 1) { giftAds.mystery(sp, { instant: from === 2 }); return; }
  if (from !== 1) { giftAds.final(sp); return; }
  await giftAds.openMystery(sp, adCast(sh), {
    burst() { shakeStage(true); sfx.fanfare(); sfx.applause(3); confettiRain(); },
    final() { sfx.fanfare(); sfx.applause(4); confettiRain(); },
  });
}
async function doGift(sh, isNew) {
  if (isNew) {
    showCur = { ...sh };
    await closeCurtain();
    stopRace(); cancelAnimationFrame(walkRaf); walkRaf = 0; walkers = [];
    showEl.classList.remove("up", "s1", "s2", "s3");
    showCard.innerHTML = giftHTML(sh); stepClass(0); stopPix(); giftMaster.start(); showEl.classList.add("on", "mt", "gm-go"); // 목록은 숨긴 채 시작
    const sp = giftSpecial(sh); if (sh.step > 0 && sp) sh.step === 2 ? giftAds.final(sp) : giftAds.mystery(sp, { instant: true }); // 새로고침: 미스터리 박스·마지막 카드 그대로
    sfx.drumroll(0.5); await wait(450); openCurtain(); await wait(350);
    if (!(sh.step > 0) && showCur?.sid === sh.sid) await giftIntro(sh); // 12/18: 새로고침해도(이미 연 번호가 있어도) 대표님 인트로는 늘 나온다
    return;
  }
  const prev = showCur; showCur = { ...sh };
  // ↺ 전부 닫기(서버 reset: last 없이 lastAt만 바뀌고 opened가 빈다) → 대표님 시작 인트로를 처음부터 다시
  if (!sh.last && sh.lastAt && sh.lastAt !== prev?.lastAt && !(sh.opened || []).length) {
    giftAds.stop(); showCard.innerHTML = giftHTML(sh); stepClass(0); giftMaster.start(); showEl.classList.add("gm-go");
    return giftIntro(sh);
  }
  if ((sh.step || 0) !== (prev?.step || 0)) return giftStep(sh, prev?.step || 0);
  if (sh.last && sh.lastAt !== prev?.lastAt) {
    giftAds.stop();
    // 📺 12/17 사용자 요청: 번호를 열면 대표님 모션 없이 바로 그 상품 광고(약 7초) → 목록. 마지막 2개를 함께 열면 광고 두 편을 이어서.
    //   실제 사진이 나오는 아웃트로에서 팡파르·박수·꽃가루. 광고를 끈 메뉴(ads:false)만 아래 대표님 연출
    if (sh.ads !== false) {
      const find = (n) => (sh.gifts || []).find((x) => x.n === n) || { name: "" }, stale = () => showCur?.sid !== sh.sid || showCur?.lastAt !== sh.lastAt;
      for (const [i, n] of (sh.last2 ? [sh.last, sh.last2] : [sh.last]).entries()) {
        const g = find(n);
        if (!(await giftAds.play({ n, name: g.name, photo: giftSrc(sh.sid, g) }, { ...adCast(sh, i), onOutro() { sfx.fanfare(); sfx.applause(2); confettiRain(); } }))) return;
        if (stale()) return;
      }
      showCard.innerHTML = giftHTML(showCur); showEl.classList.remove("gm-go"); giftAds.hide();
      return;
    }
    // 뽑기 마스터가 상자를 꺼내 손바닥 위에 → 살짝 열었다 닫기 두 번 → 안경 번쩍 → 두근두근 → 활짝! 선물은 상자에서 튀어나와 오른쪽에
    const pop = showCard.querySelector(".g-pop"), two = !!sh.last2;
    const find = (n) => (sh.gifts || []).find((x) => x.n === n) || { name: "" };
    const gs = two ? [[find(sh.last), sh.last], [find(sh.last2), sh.last2]] : [[find(sh.last), sh.last]];
    pop.hidden = false; pop.className = "g-pop gm-pop" + (two ? " two" : ""); pop.innerHTML = "";
    // g-pop은 #show 전체를 덮으므로 마스터 캔버스 비율을 그대로 %로 쓴다
    const at = giftMaster.anchors(two), px = (f) => f * 100, py = px;
    await giftMaster.reveal(gs.map((x) => x[1]), {
      burst() {
        sfx.boom(); shakeStage(true); sfx.fanfare(); sfx.applause(2); confettiRain();
        // 선물 카드는 상자 입구에서 작게 튀어나와 오른쪽 자리로 날아가 선다(--fx/--fy = 상자까지 거리)
        const B = at.box;
        pop.innerHTML = `<div class="gm-flash" style="left:${px(B.x).toFixed(2)}%;top:${py(B.y).toFixed(2)}%"></div>` + gs.map(([x, n], i) => { const c = at.cards[i];
          return `<div class="gm-card${x.v ? "" : " txt"}" style="left:${px(c.x).toFixed(2)}%;top:${py(c.y).toFixed(2)}%;--fx:${((B.x - c.x) * 100).toFixed(2)}cqw;--fy:${((B.y - c.y) * 100).toFixed(2)}cqh;animation-delay:${i * 0.12}s"><div class="g-num">${n}번</div>${x.v ? `<img class="g-photo" alt="" src="${giftSrc(sh.sid, x)}">` : ""}<div class="gm-name">${esc(x.name)}</div></div>`; }).join("");
      },
    });
    if (showCur?.sid !== sh.sid || showCur?.lastAt !== sh.lastAt) return;
    await wait(1100); pop.classList.add("gm-out");
    await wait(350);
    if (showCur?.sid !== sh.sid || showCur?.lastAt !== sh.lastAt) return;
    await giftMaster.rest();
    if (showCur?.sid !== sh.sid) return;
    showCard.innerHTML = giftHTML(showCur); showEl.classList.remove("gm-go"); // 대표님이 내려가면 목록만 다시
    return;
  }
  showCard.innerHTML = giftHTML(showCur);
}
// ---------- 🎬 엔딩 크레딧: ① 상영 ② 타이틀 복귀(NEW GAME 잠금 해제) ③ NEW GAME (화면은 credits.js) ----------
async function doCredits(sh, isNew) {
  if (!isNew) { showCur = { ...sh }; return credits.step(sh); }
  showCur = { ...sh };
  await closeCurtain();
  stopRace(); cancelAnimationFrame(walkRaf); walkRaf = 0; walkers = []; stopPix();
  showEl.classList.remove("up", "mt", "s0", "s1", "s2", "s3"); showCard.innerHTML = "";
  showEl.classList.add("on"); credits.start(sh);
  sfx.drumroll(0.5); await wait(450); openCurtain();
}
async function doUpl(sh, isNew) {
  if (isNew) {
    showCur = { ...sh, step: 0 };
    await closeCurtain();
    stopRace(); cancelAnimationFrame(walkRaf); walkRaf = 0; walkers = [];
    showEl.classList.remove("s0", "s1", "s2", "s3", "mt"); showEl.classList.add("up", "on"); startPix();
    // 후보가 7명 이상이면 한 줄에 들어가게 사람도 작게
    showCard.style.setProperty("--ph", [sh.winner, ...(sh.rivals || [])].filter((id) => ALL[id]).length > 6 ? "13cqh" : "16cqh"); showCard.style.setProperty("--pf", "1.6cqw");
    showCard.innerHTML = uplHTML(sh); stepClass(0);
    sfx.drumroll(0.5); await wait(450);
    openCurtain(); await wait(300); sfx.fanfare(); setTimeout(() => coinBurst(showCard.querySelector(".up-i .sh-prize")), 900);
    if (sh.step === 0) return;
    await wait(700);
  }
  const prev = isNew ? 0 : showCur.step ?? 0;
  showCur = sh;
  if (sh.step === prev && !isNew) return;
  stepClass(sh.step);
  // 후보 단계에 들어올 때 걸어 나오고, 상 소개로 되돌아가면 다시 숨긴다
  if (sh.step >= 1 && prev < 1) { sfx.drumroll(0.6); startWalkers(false, CAND, CAND_EMO); }
  if (sh.step === 0 && prev > 0) setTimeout(() => coinBurst(showCard.querySelector(".up-i .sh-prize")), 400);
  if (sh.step === 0) { cancelAnimationFrame(walkRaf); walkRaf = 0; walkers = []; showCard.querySelectorAll(".up-c .pp").forEach((e) => { e.classList.remove("here", "go"); e.style.transform = ""; }); }
  if (sh.step === 2) sfx.fanfare();
}
function applyShow(sh) { if (document.body.classList.contains("awarding") !== !!sh) { document.body.classList.toggle("awarding", !!sh); resize(); } if (sh && officeOn) { officeOn = false; setTv(false); for (const r of people) if (r.seat?.office || r.seat?.leave) r.seat = null; document.body.classList.toggle("office", officeOn), $("#presT").textContent = "송년회 참석 중"; $("#waitT").textContent = "아직 도착 전"; } setTrack(sh ? (sh.kind === "credits" ? "ending" : "award") : quizOn() ? "quiz" : "carol"); if (!sh || sh.sid !== showCur?.sid) giftAds.stop(); showChain = showChain.then(() => doShow(sh)).catch(() => {}); }

// ---------- 기본 메뉴: OX 퀴즈 ----------
var quizSt = { q: null, votes: {}, dollFront: false };
let quizScene = null;
function quizOn() { return !!quizSt?.q; }
// 화면에 운동장을 그리는지(폭풍 전환 중간에 바뀜)
var quizVis = false;
const storm = { t: -1, to: false, parts: [] };
function startStorm(to) {
  storm.t = 0; storm.to = to; storm.swapped = false;
  storm.parts = Array.from({ length: 220 }, () => ({ x: -Math.random() * W, y: Math.random() * H, v: 260 + Math.random() * 420, l: 6 + Math.random() * 30, c: choose(["#e8d6b0", "#c9a46c", "#ffffff", "#9a8a70", "#6fbf55"]) }));
  sfx.dust(); sfx.boom(); shakeStage();
}
function drawStorm(dt) {
  if (storm.t < 0) return;
  storm.t += dt;
  const T = 1.8, u = storm.t / T, p = painterFor(frame);
  // 왼쪽에서 오른쪽으로 쓸고 가는 모래바람 띠: 띠가 지나간 자리부터 새 배경
  const front = -120 + u * (W + 240);
  if (!storm.swapped && u > 0.5) {
    storm.swapped = true; flushLeaves(); quizVis = storm.to;
    if (storm.to) quizSt.drop = { t: 0, landed: false };
    for (const r of people) { r.cache.clear(); r.actor = actorFor(r.sprite(0, 0, false)); }
  }
  for (let x = Math.max(0, Math.floor(front - 120)); x < Math.min(W, front + 40); x++) {
    const k = 1 - Math.abs(x - front + 40) / 120;
    if (k > 0) for (let y = 0; y < H; y += 2) p.blendPx(x, y + ((x + y) & 1), 0xff6a5a40, Math.min(0.85, k * 0.9));
  }
  for (const q of storm.parts) {
    q.x += q.v * dt * 1.6; q.y += Math.sin(q.x / 30) * 0.6;
    if (q.x > W + 40) continue;
    p.rect(Math.round(q.x), Math.round(q.y), Math.round(q.l), 1, C(q.c), 0.85);
  }
  if (u >= 1) storm.t = -1;
}
function landDust() {
  for (let i = 0; i < 70; i++) { const a = Math.PI + Math.random() * Math.PI; tree.dust.push({ x: CX + (Math.random() - 0.5) * 30, y: WALL + 6, vx: Math.cos(a) * (40 + Math.random() * 90), vy: Math.sin(a) * (10 + Math.random() * 30), c: C(choose(["#e8d6b0", "#c9a46c", "#f4ead4"])), ash: C("#d8c49a"), life: 0.6 + Math.random() * 0.6, t: 0 }); }
}
function shakeStage(big) { const st = $("#stage"); st.classList.remove("hit", "boom"); void st.offsetWidth; st.classList.add(big ? "boom" : "hit"); }
const QUIZ_LINES = ["이거 O 아니야?", "X 같은데…", "무궁화 꽃이…", "살려줘요", "확실해!", "아 몰라 찍자", "옆사람 따라가야지", "두근두근", "정답 뭐야??"];
function spotIn(zone) { for (let i = 0; i < 40; i++) { const a = Math.random() * 6.28, d = Math.sqrt(Math.random()) * (zone.r - 14); const x = zone.x + Math.cos(a) * d, y = zone.y + Math.sin(a) * d * 0.8; if (y > WALL + 20 && y < H - 8) return { x, y }; } return { x: zone.x, y: zone.y }; }
function middleSpot() { return { x: W / 2 + (Math.random() - 0.5) * 70, y: WALL + 34 + Math.random() * (H - WALL - 48) }; }
function placeQuiz(r) {
  // 산타·루돌프는 인형 오른쪽에 나란히(왼쪽 자리는 문제판 바로 밑이라 말풍선이 판 뒤로 숨었다)
  if (r.d.npc) { r.seat = { x: r.d.id === -1 ? CX + 52 : CX + 98, y: WALL + 22, stand: true, face: 0 }; return; }
  const v = quizSt.votes[r.d.id];
  if (!v) { r.seat = null; if (r.state === "sit") r.state = "idle"; r.timer = Math.random() * 1.5; return; } // 안 고른 사람은 운동장을 자유롭게 돌아다님
  const s = v === "O" ? spotIn(O_ZONE) : spotIn(X_ZONE);
  if ((quizSt.q?.out || []).includes(r.d.id) && quizSt.q?.phase !== "reveal") { r.zapped = true; r.seat = null; return; }
  r.seat = { x: s.x, y: s.y, stand: true, face: 1, fast: true, v: Math.hypot(s.x - r.x, s.y - r.y) / 2.4 }; r.timer = 0; r.state = "walk";
}
// 🚫 이번 문제 무효: '이번 문제는 무효' 배너 + (운영자가 공개 뒤에 눌렀으면) 쓰러지거나 도망간 사람을 운동장으로 다시 불러온다
function quizVoidShow(restore) {
  if (!quizOn() || quizSt.q.phase !== "reveal") return;
  stage.querySelectorAll(".syncpop.qvoid").forEach((e) => e.remove());
  syncPop(`<div class="sa-box" style="--c:#ffd84a"><small>🚫 운영진 판정</small><div class="sa-ans">무효!</div><small>이번 문제는 무효 · 탈락한 사람 모두 부활!</small></div>`, 3600, "ans qvoid");
  sfx.boom(); setTimeout(() => sfx.fanfare(), 500);
  if (restore) { quizSt.laser = null; for (const r of people) { if (r.d.npc || (quizSt.q.out || []).includes(r.d.id)) continue; if (r.zapped) { r.zapped = false; r.x = W / 2 + (Math.random() - 0.5) * 80; r.y = H - 20; } placeQuiz(r); } }
  for (const r of people) if (!r.d.npc && !r.zapped && !(quizSt.q.out || []).includes(r.d.id) && Math.random() < 0.5) r.sayG(choose(["휴~ 살았다", "무효다!", "살았다아", restore ? "돌아왔다!" : "다 틀렸어?!"]), 2);
}
// 📊 중간 점수판(컨트롤러 '점수판'): 게임 시작 때 등수 → 지금 등수. 닫거나 다음으로 넘어가면 걷힌다
function boardToggle(on, was, title, startScores) {
  if (on && !was) showRanking(title + " · 중간 점수", startScores || {}, { ...scoreSt });
  if (!on && was) clearRanking();
}
function applyQuiz(q, votes) {
  const was = quizOn(), prevIdx = quizSt.q?.idx, prevPhase = quizSt.q?.phase, prevVoid = !!quizSt.q?.void, prevBoard = !!quizSt.q?.board;
  quizSt.q = q && q.on ? q : null; quizSt.votes = votes || {};
  if (quizOn() && !quizScene) quizScene = buildQuizBg(W, H);
  if (quizOn() !== was) {
    if (quizOn()) startStorm(true);
    if (quizOn()) {
      setTrack("quiz");
      for (const r of people) { r.speech = null; r.seat = null; r.state = "idle"; r.timer = 4; r.dir = 0;
        // 담장 위(운동장 밖)에 있던 사람은 전환되는 순간 운동장 안으로 내린다
        if (r.y < WALL + 20) { r.y = WALL + 22 + Math.random() * 40; r.x = Math.max(20, Math.min(W - 20, r.x)); } }
      // 인형이 떨어진 뒤: 모두 어리둥절 → 잠시 뒤 준비 광장(가운데)으로
      setTimeout(() => { if (!quizOn()) return; for (const r of people) { r.dir = 0; r.state = "idle"; r.timer = 3; r.play(FX.confused, true, 2.2); if (Math.random() < 0.45) r.sayG(choose(["뭐야?!", "저게 뭐야…", "어디야 여기?", "헉 인형이…", "???"]), 2); } }, 1500);
      setTimeout(() => { if (!quizOn()) return; for (const r of people) placeQuiz(r); }, 3900); setTimeout(() => { if (quizOn()) $("#quizBar").hidden = false; }, 900); }
    else {
      clearTimeout(rankTimer); // 곧 뜰 OX 결과판(드럼롤 1.3초 뒤)도 취소 — 바로 다음 게임을 켜면 그 화면을 가리던 문제
      // 나갈 땐 트랜지션 없이: 다음 게임·시상의 시작 트랜지션(커튼)이 덮을 때, 없으면 잠시 뒤 바로 전환
      onLeave(() => { if (quizOn()) return; quizVis = false; for (const r of people) { r.cache.clear(); r.actor = actorFor(r.sprite(0, 0, false)); }
      setTrack("carol"); $("#quizBar").hidden = true; quizSt.laser = null; stage.querySelectorAll(".syncpop.rank, .syncpop.ans").forEach((e) => e.remove());
      for (const r of people) r.zapped = false;
      for (const r of people) { r.seat = null; r.state = "idle"; r.timer = Math.random() * 2; let k = 0; while (blocked(r.x, r.y) && k++ < 80) { r.y += 2; if (r.y > H - 10) { r.y = FLOOR_TOP + 20; r.x = 40 + Math.random() * (W - 80); } } }
      if (ceremony?.on) seatEveryone();
      });
      return;
    }
  }
  if (!quizOn()) return;
  const Qn = quizSt.q;
  boardToggle(!!Qn.board, prevBoard, "OX 퀴즈", Qn.startScores);
  // 새 문제: 모두 가운데로, 인형은 뒤돌아 노래
  if (!was) quizSt.dollFront = false;
  else if (Qn.idx !== prevIdx || (Qn.phase === "ask" && prevPhase !== "ask")) {
    quizSt.dollFront = false;
    for (const r of people) { if (r.zapped && !(Qn.out || []).includes(r.d.id)) { r.zapped = false; r.x = W / 2 + (Math.random() - 0.5) * 60; r.y = H - 20; } placeQuiz(r); r.fx = r.fx.filter((f) => !f.loop); }
    sfx.drumroll(0.6);
  }
  if (Qn.phase !== "award") stage.querySelectorAll(".syncpop.ans").forEach((e) => e.remove());
  if (Qn.phase === "award" && prevPhase !== "award") quizAward(Qn);
  if (Qn.phase === "end" && prevPhase !== "end") showRanking("OX 퀴즈 결과", Qn.startScores || {}, { ...(Qn.endScores || scoreSt) });
  if (Qn.phase !== "reveal") quizSt.hl = false;
  if (Qn.phase === "reveal" && prevPhase === "reveal" && Qn.void && !prevVoid) { quizSt.voidShown = true; quizVoidShow(true); }
  if (Qn.phase === "reveal" && prevPhase !== "reveal") quizSt.voidShown = false;
  if (Qn.phase === "reveal" && prevPhase !== "reveal") {
    // 공개: 드럼롤 → 고른 쪽으로 우르르(약 2.4초) → 정답 쪽만 밝게+빛기둥, 인형 돌아봄 → 기존 레이저 연출
    quizSt.hl = false; sfx.drumroll(1.2);
    setTimeout(() => { if (quizOn()) for (const r of people) placeQuiz(r); }, 200); // 이미 자리에 있으니 빠진 사람만 정리
    setTimeout(() => { if (!quizOn() || quizSt.q.phase !== "reveal") return; quizSt.hl = true; quizSt.hlAt = performance.now(); quizSt.dollFront = true; sfx.boom(); renderQuizBar(); }, 1400);
    setTimeout(() => {
      // 전원 오답 → 이번 문제는 무효(서버가 아무도 탈락시키지 않음): 레이저·도망 대신 '무효' 안내와 안도
      if (!quizOn() || quizSt.q.phase !== "reveal") return;
      if (quizSt.q.void) { if (!quizSt.voidShown) { quizSt.voidShown = true; quizVoidShow(false); } return; }
      const losers = [];
      for (const r of people) {
        if (r.d.npc) continue;
        const v = quizSt.votes[r.d.id];
        if ((quizSt.q.out || []).includes(r.d.id) && !v && r.zapped) continue; // 이미 탈락한 사람
        if (v === Qn.a) continue; else { losers.push(r); r.sayG(v ? "헉…!" : "앗 안 골랐다…", 2); }
      }
      { const Z = Qn.a === "O" ? O_ZONE : X_ZONE; let pick = null, bd = 1e9; for (const r of people) { if (r.d.npc || quizSt.votes[r.d.id] !== Qn.a) continue; const d = Math.hypot(r.x - Z.x, r.y - Z.y); if (d < bd) { bd = d; pick = r; } } pick?.emote("party"); } // 폭죽은 정답 쪽 한 번만
      if (!losers.length) sfx.fanfare();
      // 오답자가 있으면: 화면이 빨갛게 경보 → 영희 얼굴 컷인(필살기) → 그다음 레이저·도망
      const D = losers.length ? dollCutIn() : 0;
      // 인형 눈 레이저: 몇 명만 맞고(가루), 나머지는 비명 지르며 화면 밖으로 도망
      losers.sort(() => Math.random() - 0.5);
      const nZap = Math.min(losers.length, Math.max(1, Math.round(losers.length * 0.35)), 5);
      losers.slice(0, nZap).forEach((r, i) => setTimeout(() => {
        if (!quizOn() || r.zapped || quizSt.q?.void) return; // 그새 운영자가 무효로 했으면 쏘지 않는다
        quizSt.laser = { r, t: 0 }; sfx.laser(); r.speech = null;
        setTimeout(() => { if (r.last) dissolve(r); r.zapped = true; sfx.dust(); sfx.boom(); shakeStage(true); }, 160);
      }, D + 700 + i * 520));
      setTimeout(() => losers.slice(nZap).forEach((r) => {
        if (!quizOn() || r.zapped || quizSt.q?.void) return;
        // 가장 가까운 화면 가장자리로 전력질주
        // 사방으로 흩어져 도망: 왼쪽·오른쪽·아래·담장 넘어 위쪽 중 무작위(가까운 쪽 가중)
        const opts = [{ x: -40, y: r.y + (Math.random() - 0.5) * 120, w: 1.5 - r.x / W }, { x: W + 40, y: r.y + (Math.random() - 0.5) * 120, w: 0.5 + r.x / W }, { x: r.x + (Math.random() - 0.5) * 220, y: H + 40, w: 0.8 }, { x: r.x + (Math.random() - 0.5) * 260, y: -40, w: 0.7 }];
        let k = Math.random() * opts.reduce((a, o) => a + o.w, 0), ex = opts[0];
        for (const o of opts) { if ((k -= o.w) <= 0) { ex = o; break; } }
        r.seat = { x: ex.x, y: ex.y, stand: true, fast: true, flee: true }; r.timer = 0; r.state = "walk"; r.fx = r.fx.filter((f) => !f.loop);
        r.speed = Math.max(r.speed, 26); r.sayG(choose(["도망쳐!!", "살려줘요", "으아아악", "엄마!!"]), 1.6);
      }), D + 500);
    }, 2300);
  }
  renderQuizBar();
}
// ---------- 광장 영희: 40×78로 그린 뒤 DOLL_K배로 키워 찍는다 ----------
const DOLL_K = 1.6;
// 고개 돌리기: 뒤(0) ↔ 정면(1)을 0.36초에 걸쳐 4단계로 돌아본다. 숨쉬기 2초 주기
let dollTurn = 0, dollLastT = 0;
function drawBigDoll(cx, footY, front, eyes, t) {
  const dt = Math.min(0.1, Math.max(0, t - dollLastT)); dollLastT = t;
  dollTurn = front ? Math.min(1, dollTurn + dt / 0.36) : Math.max(0, dollTurn - dt / 0.36);
  const turn = Math.round(dollTurn * 3), sp = dollSprite(turn, eyes && turn === 3, Math.floor(t / 1) % 2);
  const x0 = Math.round(cx - sp.w / 2), y0 = Math.round(footY - 77 * DOLL_K), Cc = frame.color;
  // 모래 위 그림자(가운데 진하게)
  const p = painterFor(frame);
  for (let i = -30; i <= 30; i++) for (let k = 0; k < 4; k++) { const a = 0.32 * (1 - Math.abs(i) / 32) * (1 - k / 4); if (a > 0) p.blendPx(cx + i, Math.round(footY) + 1 + k - 1, 0xff1a120c, a); }
  for (let y = 0; y < sp.h; y++) {
    const sy = y0 + y; if (sy < 0 || sy >= H) continue;
    for (let x = 0; x < sp.w; x++) { const c = sp.buf[y * sp.w + x]; if (!c) continue; const sx = x0 + x; if (sx >= 0 && sx < W) Cc[sy * W + sx] = c; }
  }
  if (eyes && turn === 3) for (const ex of [-5.5, 5.5]) p.light(cx + ex * DOLL_K, footY - (76 - 16.5) * DOLL_K, C("#ff3030"), 1.4);
}
// ---------- 영희 필살기 컷인 ----------
let dollFaceURL = null;
// 컷인 얼굴 = 광장 영희(빨간 눈)의 머리 부분을 그대로 잘라 크게
function dollFace() {
  if (dollFaceURL) return dollFaceURL;
  const sp = dollSprite(3, true, 0), X0 = 4, Y0 = 0, w = 56, h = 50;
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  const g = cv.getContext("2d"), img = g.createImageData(w, h), buf = new Uint32Array(img.data.buffer);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) buf[y * w + x] = sp.buf[(Y0 + y) * sp.w + X0 + x];
  g.putImageData(img, 0, 0);
  return (dollFaceURL = cv.toDataURL());
}
function dollCutIn() {
  const el = document.createElement("div"); el.className = "cutin";
  el.innerHTML = `<div class="ci-red"></div><div class="ci-band"><div class="ci-lines"></div><img alt="" src="${dollFace()}"></div><div class="ci-txt">오답자 발견!!</div>`;
  stage.appendChild(el);
  sfx.alarm(); shakeStage(true); setTimeout(() => sfx.boom(), 450);
  setTimeout(() => el.classList.add("out"), 1500);
  setTimeout(() => el.remove(), 1900);
  return 1600;
}
function onVote(m) {
  if (!quizOn() || m.idx !== quizSt.q.idx) return;
  quizSt.votes[m.id] = m.pick;
  const r = people.find((p) => p.d.id === m.id); if (r) { placeQuiz(r); if (Math.random() < 0.4) r.sayG(choose(QUIZ_LINES), 2); }
  renderQuizBar();
}
function renderQuizBar() {
  const q = quizSt.q, el = $("#quizBar"); if (!q) return;
  const c = { O: 0, X: 0 }; Object.values(quizSt.votes).forEach((v) => c[v]++);
  if (q.phase === "end") { el.innerHTML = `<b>🏁 OX 퀴즈 끝!</b><span>모두 수고했어요</span>`; return; }
  if (q.phase === "ready") { el.innerHTML = `<small>OX QUIZ</small><b>곧 시작합니다!</b><span>휴대폰을 준비해 주세요 📱</span>`; return; }
  el.innerHTML = `<small>Q${q.idx + 1}${q.total ? ` / ${q.total}` : ""}</small><b>${esc(q.q)}</b>${q.phase === "reveal" && quizSt.hl ? `<i class="ans ${q.a === "O" ? "o" : "x"}">정답 ${q.a === "O" ? "⭕" : "❌"}</i>` : ""}${LOCAL ? "" : `<span>⭕ ${c.O} · ❌ ${c.X}</span>`}${q.phase === "reveal" && quizSt.hl && q.void ? `<em class="qvoid">🚫 이번 문제 무효 · 모두 생존</em>` : ""}${q.phase === "reveal" && quizSt.hl && q.exp ? `<p class="qexp">${esc(q.exp)}</p>` : ""}`;
}

// ---------- 🔤 초성 퀴즈: 큰 초성 타일 + 맞힌 순서(테이블·이름) ----------
var choSt = { c: null, seen: 0 };
function applyCho(c) {
  const el = $("#choView"), was = choSt.c;
  choSt.c = c && c.on ? c : null;
  if (!choSt.c) { clearRanking(); if (was) onLeave(() => { if (choSt.c) return; el.hidden = true; choSt.bg?.stop(); choSt.bg = null; el.innerHTML = ""; setTrack("carol"); }); return; }
  if (!was) { setTrack("quiz"); el.classList.add("pre"); transit("cho", () => { el.classList.remove("pre"); choSt.bg?.powerOn(0); }); }
  el.hidden = false;
  // 퀴즈쇼 스튜디오 배경(픽셀아트 무대, 남색 커튼)은 그대로 두고 안쪽 내용만 바꾼다
  if (!el.querySelector(".cv-in")) { el.innerHTML = `<canvas class="cv-bg"></canvas><div class="cv-in"></div>`; choSt.bg = createStage(el.querySelector(".cv-bg"), { theme: "studio" }); choSt.bg.start(); choSt.bg.powerOn(was ? 0 : 9e9); }
  const box = el.querySelector(".cv-in");
  const k = choSt.c, sv = k.solved || [], lad = k.pts || []; // lad: 등수별 점수표(서버가 보냄, 1등 +300 … 5등 +100)
  boardToggle(!!k.board, !!was?.board, "초성 퀴즈", k.startScores);
  const head = `<div class="cv-head"><small>INITIAL QUIZ</small><b>🔤 초성 퀴즈</b>${k.idx >= 0 ? `<span>Q${k.idx + 1} / ${k.total}</span>` : ""}</div>`;
  if (k.phase === "ready") { box.innerHTML = `${head}<div class="cv-mid"><div class="cv-tiles">${[..."ㅊㅅㅋㅈ"].map((c) => `<i>${c}</i>`).join("")}</div><p>초성을 보고 폰에 정답을 입력하세요!<br>먼저 맞힌 ${lad.length ? `${lad.length}개 테이블에 점수` : "순서대로 기록돼요"} · 테이블마다 한 번만</p>${lad.length ? `<div class="cv-lad">${lad.map((p, i) => `<span><b>${i + 1}등</b><u class="cv-pts">+${p}</u></span>`).join("")}</div>` : ""}</div>`; return; }
  if (k.phase === "end") { box.innerHTML = `${head}<div class="cv-mid"><div class="cv-ans">초성 퀴즈 끝!</div></div>`; if (!stage.querySelector(".syncpop.rank")) showRanking("초성 퀴즈 결과", k.startScores || {}, { ...(k.endScores || scoreSt) }); return; }
  const newQ = el.dataset.q !== String(k.idx) || el.dataset.p !== k.phase;
  el.dataset.q = String(k.idx); el.dataset.p = k.phase;
  if (newQ) {
    const cs = [...(k.cho || "")], sp = cs.filter((c) => c === " ").length; // 칸 수(--n)·띄어쓰기(--s): 긴 정답(예: 새해 복 많이 받으세요)도 화면 안에 들어가게 칸 크기를 줄인다
    box.innerHTML = `${head}<div class="cv-mid"><div class="cv-tiles${k.phase === "reveal" ? " rev" : ""}" style="--n:${Math.max(1, cs.length - sp)};--s:${sp}">${[...(k.cho || "")].map((c, i) => c === " " ? `<i class="sp"></i>` : `<i style="animation-delay:${i * 0.08}s"><span>${esc(c)}</span>${k.phase === "reveal" ? `<em>${esc([...(k.answer || "")][i] || "")}</em>` : ""}</i>`).join("")}</div>
      ${k.hint && k.phase === "ask" ? `<p class="cv-hint">💡 ${esc(k.hint)}</p>` : ""}${k.phase === "reveal" ? `<div class="cv-ans">정답 · ${esc(k.answer || "")}</div>` : ""}</div><ol class="cv-solved"></ol>`;
    choSt.seen = 0;
    if (k.phase === "reveal") { sfx.fanfare(); choSt.bg?.pulse("#ffd84a", 2); choSt.bg?.setMood("party"); } else { sfx.drumroll(0.5); choSt.bg?.pulse(); choSt.bg?.setMood("idle"); }
  }
  const ol = el.querySelector(".cv-solved");
  if (ol) {
    // 점수 받는 1~5등 칸은 문제 푸는 동안 '?'로 미리 비워 두고 맞힐 때마다 채운다(남은 보상이 보이게). 6등부터는 점수 없이 순서만
    const row = (x, i) => `<li class="${i < choSt.seen ? "" : "new"}${lad.length && i >= lad.length ? " nr" : ""}"><b>${i + 1}<small>등</small></b><img alt="" src="${avatarURL(x.id, 2, true)}"><span>${esc(ALL[x.id]?.name || "")}</span><i>${x.t ? esc(tableLabel(x.t)) : ""}</i>${x.pts ? `<u class="cv-pts">+${x.pts}</u>` : ""}<em>${(x.at / 1000).toFixed(1)}초</em></li>`;
    const n = Math.max(k.phase === "ask" ? lad.length : 0, Math.min(sv.length, 8));
    ol.innerHTML = Array.from({ length: n }, (_, i) => (sv[i] ? row(sv[i], i) : `<li class="slot"><b>${i + 1}<small>등</small></b><s>?</s><u class="cv-pts">+${lad[i]}</u></li>`)).join("") + (sv.length > 8 ? `<li class="more">외 ${sv.length - 8}명 정답</li>` : "");
    if (sv.length > choSt.seen) { sfx.pop(); const r = people.find((p) => p.d.id === sv[sv.length - 1].id); r?.emote("party"); }
    choSt.seen = sv.length;
  }
}

// ---------- 🏆 테이블 점수판: 게임 중엔 오른쪽 채팅 대신 보여 준다 ----------
var scoreSt = {}, scorePrev = {};
function scoreVis() {
  const on = !!(quizSt?.q || syncSt?.s || raceSt?.r || choSt?.c);
  if (document.body.classList.contains("scoring") !== on) { document.body.classList.toggle("scoring", on); resize(); }
  const sy = on; if (document.body.classList.contains("syncing") !== sy) { document.body.classList.toggle("syncing", sy); resize(); } // 게임 중엔 오른쪽 점수판을 뺀다(게임마다 마무리에 등수 화면이 따로 나옴)
  if (on) renderScoreboard();
}
function renderScoreboard() {
  const box = $("#scoreList"); if (!box) return;
  const ts = [...new Set([...Object.values(allTables()), ...Object.keys(scoreSt)])];
  const rows = ts.map((t) => [t, scoreSt[t] || 0]).sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0]), "ko", { numeric: true }));
  const max = Math.max(100, ...rows.map((r) => r[1]));
  box.innerHTML = rows.length ? rows.map(([t, v], i) => `<li class="${v > (scorePrev[t] || 0) ? "up" : ""}${i === 0 && v > 0 ? " top" : ""}"><b>${i + 1}</b><span>${esc(tableLabel(t))}</span><div class="sb"><i style="width:${(v / max) * 100}%"></i></div><em>${v}</em></li>`).join("") : `<li class="none">테이블 배정이 없어요</li>`;
  if (rows.some(([t, v]) => v > (scorePrev[t] || 0)) && Object.keys(scorePrev).length) sfx.coins?.();
  scorePrev = { ...scoreSt };
}

// ---------- 게임 전환 효과: 화면을 덮었다가(가운데서 장면 교체) 걷힌다 ----------
// 게임을 나갈 때의 정리(배경 복귀 등)는 바로 하지 않고 모아 뒀다가, 다음 시작 트랜지션이 화면을 덮는 순간 처리한다.
// 0.7초 안에 아무것도 시작하지 않으면(그냥 끝낸 경우) 트랜지션 없이 바로 처리.
let leaves = [], leaveT = 0;
function onLeave(fn) { leaves.push(fn); clearTimeout(leaveT); leaveT = setTimeout(flushLeaves, 700); }
// 게임에서 광장으로 돌아올 땐 인사 수다 대기시간을 흩어 둔다: 게임 중 모두 쿨이 끝나 있어서, 무리 지어 있던 사람들이 한꺼번에 인사해 말풍선이 겹겹이 쌓였다
function flushLeaves() { clearTimeout(leaveT); const f = leaves; leaves = []; f.forEach((x) => x()); if (f.length && !gameLines()) for (const r of people) r.chatCool = Math.max(r.chatCool, rnd(6, 30)); }
function transit(kind, swap) {
  const el = document.createElement("div"); el.className = "trans " + kind;
  el.innerHTML = kind === "sync" ? `<div class="tb"></div><div class="tb b2"></div><b data-t="SYNC TEST">SYNC TEST</b>` : kind === "cho" ? `<div class="tt">${"ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ".split("").map((c, i) => `<i style="animation-delay:${(i % 7) * 0.04}s">${c}</i>`).join("")}</div><b>초성 퀴즈</b>` : `<div class="tc"></div><b>READY?</b>`;
  stage.appendChild(el);
  if (kind === "sync") { sfx.blip(); setTimeout(() => sfx.boom(), 380); } else { sfx.drumroll(0.6); setTimeout(() => sfx.pop(), 450); }
  setTimeout(() => { flushLeaves(); swap?.(); }, 560);
  setTimeout(() => el.remove(), 1400);
}
// ---------- 🔗 싱크로율 테스트: 어두운 스튜디오 + 보기마다 빛나는 원, 모두 같은 답을 고르면 성공 ----------
// 질문 중엔 원을 비워 두고 모두 위쪽에 모여 웅성웅성(누가 뭘 골랐는지 안 새게) → 공개 때 각자 고른 원으로 우르르
const SYNC_COLORS = ["#ff5a7a", "#3ad0ff", "#ffd84a", "#5ae08a"];
var syncSt = { s: null, votes: {}, scene: null, k: 0 };
function syncOn() { return !!syncSt.s; }
// 정답 = 가장 많이 고른 답(동점이면 모두). 예전 서버 형식(best 하나)도 읽고, 아무도 안 골랐으면 없음
function syncBests(s) { return Array.isArray(s?.bests) ? s.bests : s?.best >= 0 && s.counts?.[s.best] ? [s.best] : []; }
// 보기 원: 무대 폭을 보기 수만큼 나눠 크게(원이 클수록 공개 때 덜 뭉친다)
function syncZones(k) { const g = (W - 12) / k, rx = Math.round(Math.min(74, g / 2 - 6)), ry = Math.round(rx * 0.5); return Array.from({ length: k }, (_, i) => ({ x: Math.round(6 + g * (i + 0.5)), y: 258, rx, ry })); }
function buildSyncScene(k) {
  const out = new Uint32Array(W * H), Z = syncZones(k), cols = SYNC_COLORS.map((h) => { const c = C(h); return [c & 255, (c >>> 8) & 255, (c >>> 16) & 255]; });
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, c = bg[i];
    let r = (c & 255) * 0.22 + 10, g = ((c >>> 8) & 255) * 0.2 + 8, b = ((c >>> 16) & 255) * 0.26 + 26;
    if (y > FLOOR_TOP && ((x + 4) % 24 === 0 || (y - FLOOR_TOP) % 16 === 0)) { r += 10; g += 8; b += 22; } // 스튜디오 바닥 격자
    for (let z = 0; z < Z.length; z++) {
      const d = ((x - Z[z].x) / Z[z].rx) ** 2 + ((y - Z[z].y) / Z[z].ry) ** 2;
      if (d < 1) { const [cr, cg, cb] = cols[z], k2 = d > 0.8 ? 0.95 : 0.22 + 0.1 * (1 - d); r = r * (1 - k2) + cr * k2; g = g * (1 - k2) + cg * k2; b = b * (1 - k2) + cb * k2; }
    }
    out[i] = (255 << 24) | (Math.min(255, b) << 16) | (Math.min(255, g) << 8) | Math.min(255, r);
  }
  return { bg: out, zones: Z };
}
function drawSyncLights(now) {
  const p = painterFor(frame), s = syncSt.s || { phase: "" }, Z = syncSt.scene.zones, B = s.phase === "reveal" && syncSt.hl ? syncBests(s) : [];
  Z.forEach((z, i) => { const best = B.includes(i), a = best ? 0.9 + 0.2 * Math.sin(now * 8) : 0.35 + 0.1 * Math.sin(now * 2 + i); p.light(z.x, z.y, C(SYNC_COLORS[i]), a); if (best) p.glow(z.x, z.y - 10, 60, C(SYNC_COLORS[i]), 0.25); });
}
// 모이는 띠: 질문판 바로 아래(머리·말풍선이 판에 안 가리게) ~ 원 위쪽(발·이름표가 원에 안 닿게)
function syncBand() {
  const Z = syncSt.scene.zones, y1 = Math.min(...Z.map((z) => z.y - z.ry)) - 12;
  const bar = $("#syncBar"), wr = cv.getBoundingClientRect(), k = wr.height / H;
  const bb = bar && !bar.hidden && k > 0 ? (bar.getBoundingClientRect().bottom - wr.top) / k : 70;
  // 룰 설명 중(아직 아무도 안 고름): 큰 룰 판 뒤로 숨지 않게 판 아래~원 위까지 넓게 선다(질문이 나오면 위쪽 띠로)
  if (k > 0 && !bar.hidden && bar.querySelector(".sy-rules")) return { x0: 16, x1: W - 16, y0: Math.min(H - 90, bb + 50), y1: H - 26 };
  // 맨 윗줄: 발 y에서 머리(27)+한 줄 말풍선(작은 화면 기준 약 21)만큼 판 아래로 내려 말풍선이 질문판 뒤로 숨지 않게.
  // 단 질문이 세 줄이라 띠가 64보다 얇아지면 무리 간격(이름표 겹침)을 먼저 지킨다(예전처럼 판 아래 34까지)
  return { x0: 16, x1: W - 16, y0: Math.min(y1 - 36, Math.max(FLOOR_TOP + 30, bb + 34, Math.min(bb + 50, y1 - 64))), y1 };
}
// 무리 자리: 엇갈린 격자(이름표·얼굴이 서로 덜 가리게). 사람이 많으면 띠를 꽉 채우고, 적으면 가운데에 옹기종기
function syncCrowd() {
  if (!syncSt.scene) return;
  const crowd = people.filter((r) => !r.zapped && r.state !== "ride"), n = crowd.length; if (!n) return;
  const b = syncBand(), bw = b.x1 - b.x0, bh = b.y1 - b.y0, cy = (b.y0 + b.y1) / 2;
  const sp = Math.max(0.6, Math.min(1.15, Math.sqrt((bw * bh * 0.8) / (n * 360)))), dx = 24 * sp, dy = 15 * sp, pts = [];
  for (let row = 0; b.y1 - row * dy >= b.y0; row++) for (let j = -Math.ceil(bw / dx); j <= Math.ceil(bw / dx); j++) {
    const x = CX + (row % 2 ? dx / 2 : 0) + j * dx, y = b.y1 - row * dy;
    if (x >= b.x0 && x <= b.x1) pts.push({ x, y, d: (x - CX) ** 2 + ((y - cy) * 1.6) ** 2 });
  }
  const use = pts.sort((a, c) => a.d - c.d).slice(0, n);
  while (use.length < n) use.push({ x: rnd(b.x0, b.x1), y: rnd(b.y0, b.y1) }); // 그래도 모자라면 빈틈에
  use.sort((a, c) => a.x - c.x);
  // 산타·루돌프는 무리 양 끝, 나머지는 왼쪽 사람부터 왼쪽 자리로(오가는 길이 덜 엉키게)
  crowd.filter((r) => r.d.npc).forEach((r, i) => crowdSeat(r, i % 2 ? use.pop() : use.shift()));
  crowd.filter((r) => !r.d.npc).sort((a, c) => a.x - c.x).forEach((r, i) => crowdSeat(r, use[i]));
}
function crowdSeat(r, p) {
  const x = p.x + rnd(-3, 3), y = p.y + rnd(-2, 2);
  r.seat = { x, y, hx: x, hy: y, stand: true, crowd: true, face: 0, fast: true };
  if (r.state === "sit") r.state = "idle";
  r.timer = rnd(0, 0.4); // 한꺼번에 출발하지 않게 살짝 엇갈려
}
// 게임 중에 들어온 사람: 무리 안 빈 곳으로
function syncJoin(r) { if (!syncSt.scene) return; const b = syncBand(); crowdSeat(r, { x: rnd(b.x0 + 10, b.x1 - 10), y: rnd(b.y0, b.y1) }); }
// 웅성웅성: 무리 안에서 한두 걸음씩, 옆 사람과 눈빛 교환, 가끔 들썩
setInterval(() => {
  if (!syncOn() || !syncSt.vis) return;
  for (const r of people) {
    if (!r.seat && !r.zapped && r.state !== "ride" && r.entering === undefined) { syncJoin(r); continue; } // 자리 없이 돌아다니면(산타가 루돌프에서 내림 등) 원에 들어가지 않게 무리로
    const s = r.seat; if (!s?.crowd || r.state === "walk" || r.timer > 0 || Math.random() > 0.08) continue;
    const u = Math.random();
    if (u < 0.45) { s.x = s.hx + rnd(-5, 5); s.y = s.hy + rnd(-2.5, 2.5); s.fast = false; }
    else if (u < 0.85) { let o = null, bd = 1e9; for (const q of people) { if (q === r || !q.seat?.crowd) continue; const d = Math.abs(q.x - r.x) + Math.abs(q.y - r.y) * 2; if (d < bd) { bd = d; o = q; } } s.face = 2; s.flip = !!o && o.x < r.x; }
    else { s.face = 0; s.flip = false; r.hop = 0.45; }
  }
}, 250);
// 공개: 원 안엔 해바라기 배치로 고르게. 원이 차면 남는 사람은 그 원 뒤(위쪽, 무리가 비운 자리)에 줄지어 선다
const syncCap = (z) => Math.max(4, Math.floor((Math.PI * z.rx * z.ry * 0.9) / 180)); // 원 안에 설 수 있는 사람 수
function syncZoneSpots(z, n, gap) {
  const cap = syncCap(z), m = Math.min(n, cap), R = Math.max(0.35, Math.min(0.95, Math.sqrt((m * 180) / (Math.PI * z.rx * z.ry))));
  const out = Array.from({ length: m }, (_, j) => { const rr = Math.sqrt((j + 0.5) / m) * R, a = j * 2.39996; return { x: z.x + Math.cos(a) * rr * z.rx, y: z.y + Math.sin(a) * rr * z.ry * (Math.sin(a) > 0 ? 0.85 : 1) }; });
  const per = Math.max(2, Math.floor((gap - 8) / 20)), top = FLOOR_TOP + 30;
  for (let j = 0; out.length < n; j++) { const row = Math.floor(j / per), col = j % per, y = z.y - z.ry - 6 - row * 13; out.push({ x: z.x + (col - (per - 1) / 2) * 20 + (row % 2 ? 10 : 0) + rnd(-2, 2), y: Math.max(top, y) + rnd(-1.5, 1.5) }); }
  return out;
}
// 무리에서 각자 고른 원으로 우르르: 들썩 → 조금씩 엇갈려 출발 → 약 2초 안에 도착하면 폴짝
function syncToZones() {
  const Z = syncSt.scene.zones, gap = Z.length > 1 ? Z[1].x - Z[0].x : W / 2;
  Z.forEach((z, i) => {
    const g = people.filter((r) => !r.d.npc && !r.zapped && r.state !== "ride" && syncSt.votes[r.d.id] === i); if (!g.length) return;
    // 앞자리(원 안 아래쪽)부터, 가로 위치가 가까운 사람을 채운다(길이 덜 엉키게)
    const pts = syncZoneSpots(z, g.length, gap).sort((a, c) => c.y - a.y), left = new Set(g);
    pts.forEach((p) => {
      let r = null, bd = 1e9; for (const q of left) { const d = Math.abs(q.x - p.x) + Math.abs(q.y - p.y) * 0.5; if (d < bd) { bd = d; r = q; } } left.delete(r);
      const wait = rnd(0, 0.6);
      r.seat = { x: p.x, y: p.y, stand: true, face: 0, fast: true, land: true, v: Math.hypot(p.x - r.x, p.y - r.y) / (1.9 - wait) };
      r.state = "idle"; r.timer = wait; r.hop = 0.35;
      if (Math.random() < 0.06) r.sayG(choose(["가자!", "여기다!", "우르르~", "나 믿지?", "같이 가요!"]), 1.6);
    });
  });
  // 안 고른 사람·산타·루돌프: 위쪽 무리 자리에 남으면 정답판에 가려진다 → 원 바로 위 두 줄로(사람이 넘쳐 뒷줄이 생기는 원 위는 비움)
  const b = syncBand(), full = Z.filter((z, i) => people.filter((r) => syncSt.votes[r.d.id] === i).length > syncCap(z));
  const rest = people.filter((r) => !r.zapped && r.state !== "ride" && (r.d.npc || syncSt.votes[r.d.id] === undefined)).sort((a, c) => a.x - c.x), spots = [];
  for (const y of [b.y1 - 2, b.y1 - 15]) for (let x = b.x0 + 10; x <= b.x1 - 10; x += 22) if (!full.some((z) => Math.abs(x - z.x) < z.rx)) spots.push({ x: x + (y < b.y1 - 2 ? 11 : 0), y });
  rest.forEach((r) => { let k = -1, bd = 1e9; spots.forEach((p, j) => { const d = Math.abs(p.x - r.x) + (p.y < b.y1 - 2 ? 40 : 0); if (d < bd) { bd = d; k = j; } }); if (k >= 0) crowdSeat(r, spots.splice(k, 1)[0]); });
}
// 게임이 끝나 광장으로 돌아갈 때, 스튜디오에선 안 보이던 소품(트리·벤치 등) 자리에 서 있었으면 가까운 빈 곳으로
function syncUnstick(r) {
  if (!blocked(r.x, r.y)) return;
  for (let d = 4; d <= 120; d += 4) for (let a = 0; a < 6.28; a += 0.5) { const x = r.x + Math.cos(a) * d, y = r.y + Math.sin(a) * d * 0.7; if (!blocked(x, y)) { r.x = x; r.y = y; return; } }
}
function applySync(s, votes) {
  const was = syncOn(), prevIdx = syncSt.s?.idx, prevPhase = syncSt.s?.phase, prevBoard = !!syncSt.s?.board;
  syncSt.s = s && s.on ? s : null; syncSt.votes = votes || {};
  const bar = $("#syncBar"), lab = $("#syncLabels");
  if (!syncSt.s) { clearTimeout(rankTimer); stage.querySelectorAll(".syncpop.ans, .syncpop.rank").forEach((e) => e.remove()); }
  if (!syncSt.s) { if (was) onLeave(() => { syncSt.vis = false; bar.hidden = true; lab.innerHTML = ""; lab.dataset.k = ""; for (const r of people) { r.seat = null; r.state = "idle"; syncUnstick(r); } setTrack("carol"); }); return; }
  const k = Math.max(2, (s.opts || []).length || 2);
  if (!syncSt.scene || syncSt.k !== k) { syncSt.scene = buildSyncScene(k); syncSt.k = k; }
  if (!was) transit("sync", () => { syncSt.vis = true; renderSyncBar(); syncCrowd(); });
  if (!was) { setTrack("quiz"); for (const r of people) { r.seat = null; r.state = "idle"; r.timer = 1; } }
  if (s.phase !== "reveal") { syncSt.hl = false; stage.querySelectorAll(".syncpop.ans").forEach((e) => e.remove()); }
  renderSyncBar(); // 질문판을 먼저 그려야 무리 자리(질문판 아래)를 잴 수 있다
  if (s.idx !== prevIdx || (s.phase === "ask" && prevPhase !== "ask")) { syncCrowd(); sfx.drumroll(0.5); }
  if (s.phase === "reveal" && prevPhase !== "reveal") syncReveal(s);
  if (s.phase === "end" && prevPhase !== "end") syncFinal(s);
  else boardToggle(!!s.board, prevBoard, "싱크로율 테스트", s.startScores);
}
function onSvote(m) {
  if (!syncOn() || m.idx !== syncSt.s.idx) return;
  syncSt.votes[m.id] = m.pick;
  // 고르면 제자리에서 폴짝(무엇을 골랐는지는 공개 전까지 안 보임)
  const r = people.find((p) => p.d.id === m.id); if (r) { r.hop = 0.5; if (Math.random() < 0.35) r.sayG(choose(["이거지!", "다들 이거 고르겠지?", "눈빛 교환", "믿는다…", "당연히 이거"]), 1.8); }
  renderSyncBar();
}
function renderSyncBar() {
  const s = syncSt.s, bar = $("#syncBar"), lab = $("#syncLabels"); if (!s) return;
  const noLab = () => { lab.innerHTML = ""; lab.dataset.k = ""; };
  bar.hidden = !syncSt.vis; if (!syncSt.vis) { noLab(); return; }
  const c = (s.opts || []).map(() => 0); Object.values(syncSt.votes).forEach((v) => { if (c[v] !== undefined) c[v]++; });
  if (s.phase === "ready") { bar.innerHTML = `<small>SYNC TEST</small><b>🔗 싱크로율 테스트</b>
    <ol class="sy-rules"><li><em>1</em><div>질문이 나오면 <u>폰으로 답을 골라요</u><small>정답은 없어요. <u>가장 많은 사람이 고른 답</u>이 정답! (동점이면 모두 정답)</small></div></li>
    <li><em>2</em><div>공개! <u>고른 답 자리로 우르르</u> 모여요</div></li>
    <li><em>3</em><div>정답 자리에 선 <u>한 사람마다</u> 우리 테이블 <strong>+100점</strong><small>답이 동점이면 모두 정답 · 말하면 반칙! 눈빛만 OK 🤫</small></div></li></ol>`; noLab(); return; }
  if (s.phase === "end") { bar.innerHTML = `<small>FINAL</small><b>우리 팀 싱크로율</b>`; noLab(); return; }
  const answered = Object.keys(syncSt.votes).length;
  bar.innerHTML = `<small>Q${s.idx + 1} / ${s.total}${s.phase === "ask" ? ` · ${answered}명 답함` : ""}</small><b>${esc(s.q)}</b>`;
  // 보기 이름표: 원 아래, 이웃 이름표와 안 겹치는 폭 안에서 두 줄까지. 모두 같은 글자 크기·높이(내용이 바뀔 때만 다시 맞춤)
  const Z = syncSt.scene.zones, show = s.phase === "reveal" && syncSt.hl, B = show ? syncBests(s) : [];
  const g = Z.length > 1 ? Z[1].x - Z[0].x : W * 0.4, mw = (Math.min(g * 0.94, W * 0.42) / W) * 100, mn = (Math.min(g * 0.94, Z[0].rx * 1.5) / W) * 100;
  const html = Z.map((z, i) => `<div class="sl${B.includes(i) ? " best" : ""}" style="max-width:${mw.toFixed(2)}%;min-width:${mn.toFixed(2)}%;left:${(z.x / W) * 100}%;top:${((z.y + z.ry + 6) / H) * 100}%;--c:${SYNC_COLORS[i]}"><b><span>${esc(s.opts[i] || "")}</span></b><i>${show ? `${s.counts?.[i] ?? c[i]}명` : "?"}</i></div>`).join("");
  if (lab.dataset.k !== html) { lab.innerHTML = html; lab.dataset.k = html; fitSyncLabels(lab); }
}
// 글자 맞춤: 단어 단위로만 줄바꿈(keep-all)·줄 길이는 고르게(balance). 정한 줄 수 안에 드는 가장 큰 크기로 모두 같게
// els: 글자를 <span> 하나로 감싼 상자들. more: 함께 확인할 조건(예: 나란히 놓은 줄이 넘치지 않기)
function fitLines(els, max, min, lines, more) {
  const ok = (e) => { const t = e.firstElementChild, cs = getComputedStyle(e), lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.25; return Math.round(t.offsetHeight / lh) <= lines && t.offsetWidth <= e.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) + 1; };
  for (let f = max; f > min - 0.05; f -= 0.1) { for (const e of els) e.style.fontSize = f.toFixed(2) + "cqw"; if (els.every(ok) && (!more || more())) return true; }
  return false;
}
function fitSyncLabels(lab) {
  const bs = [...lab.querySelectorAll(".sl b")]; if (!bs.length) return;
  if (!fitLines(bs, 2.4, 1.4, 2) && !fitLines(bs, 1.6, 1.1, 3)) bs.forEach((b) => (b.style.overflowWrap = "anywhere"));
  // 상자 크기도 모두 같게(가장 큰 것 기준)
  const h = Math.max(...bs.map((b) => b.offsetHeight)), ch = stage.clientHeight; if (ch) bs.forEach((b) => (b.style.minHeight = ((h / ch) * 100).toFixed(2) + "cqh"));
  const w = Math.max(...bs.map((b) => b.parentNode.offsetWidth)), lw = lab.clientWidth; if (lw) bs.forEach((b) => (b.parentNode.style.width = ((w / lw) * 100).toFixed(2) + "%"));
}
if (document.fonts && document.fonts.status !== "loaded") document.fonts.ready.then(() => { const lab = $("#syncLabels"); if (lab?.dataset.k) { lab.dataset.k = ""; renderSyncBar(); } });
// 공개 답: 두 줄 안에서 가장 크게(동점이면 나란히 같은 크기). 점수 받은 테이블이 많아 원을 가리면 테이블만 칩으로 줄이고 글자도 줄인다
function fitSyncAns(box) {
  const as = [...box.querySelectorAll(".sa-ans")], row = box.querySelector(".sa-anss"), sb = box.querySelector(".sa-box"); if (!as.length) return;
  const wr = cv.getBoundingClientRect(), lim = wr.top + (Math.min(...syncSt.scene.zones.map((z) => z.y - z.ry)) - 4) * (wr.height / H);
  const fits = () => row.scrollWidth <= row.clientWidth + 1, low = () => sb.getBoundingClientRect().bottom <= lim;
  if (!fitLines(as, 6, 2.6, 2, fits) && !fitLines(as, 2.8, 1.8, 3, fits)) { as.forEach((e) => (e.style.overflowWrap = "anywhere")); return; }
  if (low()) return;
  sb.classList.add("compact");
  if (!low()) fitLines(as, parseFloat(as[0].style.fontSize), 2.6, 2, () => fits() && low());
}
function syncPop(html, ms = 3200, cls = "") {
  const el = document.createElement("div"); el.className = "syncpop" + (cls ? " " + cls : ""); el.innerHTML = html; stage.appendChild(el);
  setTimeout(() => el.classList.add("out"), ms); setTimeout(() => el.remove(), ms + 400);
  return el;
}
function syncReveal(s) {
  // 정답 공개: 드럼롤 → 무리에서 각자 고른 원으로 우르르 → 다 모이면 최다 답(동점이면 모두) 강조 + 점수 받은 테이블
  syncSt.hl = false; renderSyncBar();
  sfx.drumroll(1.2);
  const live = () => syncOn() && syncSt.s.idx === s.idx && syncSt.s.phase === "reveal";
  setTimeout(() => { if (!live()) return; syncToZones(); sfx.pop?.(); }, 500);
  setTimeout(() => {
    if (!live()) return;
    syncSt.hl = true; syncSt.hlAt = performance.now(); renderSyncBar(); sfx.boom();
    const B = syncBests(s), cnt = (i) => s.counts?.[i] ?? 0, gain = s.gain || {}, byT = {};
    // 정답에 선 사람을 테이블별로 모으고, 점수 받은 테이블만 보여 준다
    for (const [id, v] of Object.entries(syncSt.votes)) if (B.includes(v) && ALL[id]) { const t = allTables()[ALL[id].name] || ""; (byT[t] ||= []).push(ALL[id].name); }
    const keys = Object.keys(byT).filter((t) => gain[t]).sort((a, b) => (a === "") - (b === "") || gain[b] - gain[a] || a.localeCompare(b, "ko", { numeric: true })); // 많이 받은 테이블부터
    const rows = keys.map((t) => `<div class="sa-row win"><b>${t ? esc(tableLabel(t)) : "테이블 없음"} <i>+${gain[t]}</i></b><span>${byT[t].sort((a, b) => a.localeCompare(b, "ko")).map(esc).join(" · ")}</span></div>`).join("");
    const head = !B.length ? "아무도 고르지 않았어요" : (B.length > 1 ? `동점! 정답이 ${B.length}개 · 각 ${cnt(B[0])}명` : `가장 많이 고른 답 · ${cnt(B[0])}명`) + " · 1명당 +100";
    const box = syncPop(`<div class="sa-box"><small>${head}</small>${B.length ? `<div class="sa-anss">${B.map((i) => `<div class="sa-ans" style="--c:${SYNC_COLORS[i]}"><span>${esc(s.opts?.[i] || "")}</span></div>`).join("")}</div>` : ""}<div class="sa-rows${keys.length > 6 ? " many" : ""}">${rows}</div></div>`, 60000, "ans");
    fitSyncAns(box);
    sfx.fanfare();
    const said = {}; // 말풍선은 다른 답 구역마다 2명만(바로 옆에 말풍선이 있으면 다른 사람이)
    for (const r of people) { const v = syncSt.votes[r.d.id]; if (v === undefined || B.includes(v)) continue; r.play(FX.confused, true, 2); if ((said[v] || 0) < 2 && r.sayG(choose(["헉 나만?", "아니 왜…", "배신이야", "다음엔 맞춘다"]), 2)) said[v] = (said[v] || 0) + 1; }
    // 폭죽은 정답 구역마다 한가운데 사람 한 명에게서 한 번만
    for (const i of B) { const z = syncSt.scene.zones[i]; let pick = null, bd = 1e9; for (const r of people) { if (syncSt.votes[r.d.id] !== i) continue; const d = Math.hypot(r.x - z.x, r.y - z.y); if (d < bd) { bd = d; pick = r; } } pick?.emote("party"); }
  }, 3000);
}
// 정답 구역만 밝게(동점이면 여러 곳), 나머지는 어둡게 + 위에서 내려오는 부드러운 빛기둥(경계는 모두 그러데이션)
function syncSpotlight(d, now) {
  const Z = syncSt.scene.zones, L = syncBests(syncSt.s).filter((i) => Z[i]).map((i) => ({ z: Z[i], c: SYNC_COLORS[i] }));
  if (L.length) zonesSpotlight(d, now, L, syncSt.hlAt);
}
function zoneSpotlight(d, now, z, hexc, hlAt) { zonesSpotlight(d, now, [{ z, c: hexc }], hlAt); }
function zonesSpotlight(d, now, L, hlAt) {
  const t = Math.min(1, (performance.now() - hlAt) / 450), flick = 0.92 + 0.08 * Math.sin(now * 6);
  const P = L.map(({ z, c: hexc }) => { const c = C(hexc), cr = c & 255, cg = (c >>> 8) & 255, cb = (c >>> 16) & 255; return { z, tr: (255 + cr) / 2, tg: (255 + cg) / 2, tb: (255 + cb) / 2, bw: z.rx * 0.55, bot: z.y + z.ry, vy: 0 }; }); // 살짝 물든 흰빛
  for (let y = 0; y < H; y++) {
    for (const p of P) p.vy = y < p.bot ? Math.min(1, (y + 20) / (p.bot * 0.6)) * (y > p.z.y ? 1 - (y - p.z.y) / (p.bot - p.z.y) : 1) : 0; // 위는 서서히 나타나고 바닥에서 사라짐
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      let keep = 0, a = 0, tr = 0, tg = 0, tb = 0;
      for (const p of P) {
        const z = p.z, dx = x - z.x, dy = y - z.y, e = Math.sqrt((dx * dx) / (z.rx * z.rx) + (dy * dy) / (z.ry * z.ry));
        const hx = dx / p.bw, beam = Math.exp(-hx * hx * 1.6) * p.vy;
        keep = Math.max(keep, e < 1 ? 1 : e > 1.6 ? 0 : 1 - (e - 1) / 0.6, beam * 0.9); // 구역 밖으로 갈수록 서서히 어둡게
        const aa = t * flick * Math.min(0.85, beam * 0.62 + (e < 1 ? (1 - e) * 0.3 : 0));
        if (aa > a) { a = aa; tr = p.tr; tg = p.tg; tb = p.tb; }
      }
      const dim = 1 - 0.72 * t * (1 - keep);
      let r = d[i] * dim, g = d[i + 1] * dim, b = d[i + 2] * dim;
      if (a > 0.004) { r += (tr - r) * a; g += (tg - g) * a; b += (tb - b) * a; }
      d[i] = r; d[i + 1] = g; d[i + 2] = b;
    }
  }
}
function syncFinal(s) { showRanking("싱크로율 테스트 결과", s.startScores || {}, { ...(s.endScores || scoreSt) }); }
// OX 마무리 ①: 끝까지 살아남은 사람의 테이블 +100
function quizAward(q) {
  const gain = q.gain || {}, alive = q.alive || {}, keys = Object.keys(gain).sort((a, b) => a.localeCompare(b, "ko", { numeric: true }));
  const rows = keys.map((t) => `<div class="sa-row win"><b>${esc(tableLabel(t))} <i>+100</i></b><span>${(alive[t] || []).filter((id) => ALL[id]).map((id) => esc(ALL[id].name)).sort((a, b) => a.localeCompare(b, "ko")).join(" · ")}</span></div>`).join("");
  sfx.drumroll(1); setTimeout(() => { sfx.fanfare(); }, 1000);
  for (const r of people) if (!r.d.npc && !(q.out || []).includes(r.d.id)) r.hop = 0.8;
  stage.querySelectorAll(".syncpop.ans").forEach((e) => e.remove());
  syncPop(`<div class="sa-box" style="--c:#ffd84a"><small>끝까지 살아남은 테이블 · ${keys.length}팀</small><div class="sa-ans">생존 +100</div><div class="sa-rows${keys.length > 6 ? " many" : ""}">${rows || `<div class="sa-row"><span>살아남은 테이블이 없어요</span></div>`}</div></div>`, 600000, "ans");
}
const rkN = (i) => `${i + 1}<small>등</small>`; // 순위판 등수 표기: '1등'(등은 작게)
// 게임 마무리 공통: 현재 테이블 등수. 게임 전 등수에서 지금 등수로 줄이 움직이고 점수가 올라간다
// 등수판 걷기: 드럼롤 뒤 곧 뜰 등수판까지 취소 — 다시 달리기(대기·카운트다운)로 돌아올 때 지난 결과판이 남아 있던 문제
var rankTimer = 0;
function clearRanking() { clearTimeout(rankTimer); rankTimer = 0; rankLive = null; stage.querySelectorAll(".syncpop.rank").forEach((e) => e.remove()); }
// 지금 떠 있는 등수판: 컨트롤러에서 점수를 더하면(+100 등) 다시 그리지 않고 그 자리에서 줄을 옮기고 숫자를 올린다(폰과 같이 실시간)
var rankLive = null;
function showRanking(title, before, after, quick) {
  const ts = [...new Set([...Object.values(allTables()), ...Object.keys(after), ...Object.keys(before)])].filter(Boolean);
  const order = (sc) => [...ts].sort((a, b) => (sc[b] || 0) - (sc[a] || 0) || a.localeCompare(b, "ko", { numeric: true }));
  const o0 = order(before), o1 = order(after);
  // 1~3등: 가로로 긴 큰 줄 · 4등부터: 격자 칸(테이블 이름 위, 점수 크게 아래). 가로는 %, 세로는 cqh
  const n = ts.length, rest = Math.max(0, n - 3), BIG = 11, GAP = 2, GV = 1.4, GH = 1.4;
  const C = rest <= 3 ? 3 : rest <= 12 ? 4 : rest <= 20 ? 5 : 6, ROWS = Math.ceil(rest / C);
  // 칸 줄 전체 높이 36cqh 안에서: 16:9에선 제목(cqw 글자)이 높아져 42로는 19테이블 이상(칸 4줄)이 화면 아래로 잘렸다(3줄까지는 그대로)
  const CH = ROWS ? Math.min(11, Math.max(6, (36 - (ROWS - 1) * GV) / ROWS)) : 0, CW = (100 - (C - 1) * GH) / C;
  const pos = (r) => (r < 3 ? [0, r * BIG, 100, BIG] : [((r - 3) % C) * (CW + GH), 3 * BIG + GAP + Math.floor((r - 3) / C) * (CH + GV), CW, CH]);
  const place = (el, r) => { const [x, y, w, h] = pos(r); el.style.left = x + "%"; el.style.top = y + "cqh"; el.style.width = w + "%"; el.style.height = h + "cqh"; };
  const listH = rest ? 3 * BIG + GAP + ROWS * CH + (ROWS - 1) * GV : n * BIG;
  const rk = (o, t) => o.indexOf(t);
  const rows = ts.map((t) => { const r0 = rk(o0, t), r1 = rk(o1, t), d = r0 - r1, gain = (after[t] || 0) - (before[t] || 0), [x, y, w, h] = pos(r0);
    return `<div class="rk-row${r0 < 3 ? " big" : " cell"}" data-t="${esc(t)}" data-at="${r0}" style="left:${x}%;top:${y}cqh;width:${w}%;height:${h}cqh">
      <b class="rk-n">${rkN(r0)}</b><span class="rk-t"><span class="lg">${esc(tableLabel(t))}</span><span class="sh">${esc(/^\d+$/.test(t) ? t + "번" : String(t).replace(/\s*테이블$/, ""))}</span></span>${gain ? `<i class="rk-g">+${gain}</i>` : ""}<em class="rk-d ${d > 0 ? "up" : d < 0 ? "dn" : ""}">${d > 0 ? `▲${d}` : d < 0 ? `▼${-d}` : ""}</em><strong class="rk-v">${before[t] || 0}</strong></div>`; }).join("");
  if (!quick) sfx.drumroll(1.2);
  clearTimeout(rankTimer); rankLive = null;
  rankTimer = setTimeout(() => {
    stage.querySelectorAll(".syncpop.rank").forEach((e) => e.remove());
    const box = syncPop(`<div class="rk-box"><small>${esc(title)}</small><div class="rk-h">현재 테이블 등수</div><div class="rk-list" style="height:${listH}cqh;--ch:${CH};--cw:${(CW * 0.772).toFixed(2)}">${rows}</div></div>`, 600000, "rank");
    // 줄을 aft 점수 순서로 옮기고 숫자를 지금 보이는 값에서 새 값까지 올린다(+점수 배지·▲▼는 게임 시작 때와 비교)
    const apply = (aft) => {
      const o = order(aft); let moved = false;
      box.querySelectorAll(".rk-row").forEach((el) => {
        const t = el.dataset.t, to = o.indexOf(t), num = el.querySelector(".rk-v"), v0 = +num.textContent || 0, v1 = aft[t] || 0, g = v1 - (before[t] || 0), d = rk(o0, t) - to;
        if (+el.dataset.at !== to) moved = true; el.dataset.at = to;
        place(el, to); el.classList.toggle("big", to < 3); el.classList.toggle("cell", to >= 3); el.classList.toggle("r1", to === 0); el.classList.toggle("r2", to === 1); el.classList.toggle("r3", to === 2); el.classList.add("go"); el.querySelector(".rk-n").innerHTML = rkN(to);
        el.classList.toggle("first", to === 0 && v1 > 0);
        let gi = el.querySelector(".rk-g"); if (g > 0) { if (!gi) { gi = document.createElement("i"); gi.className = "rk-g"; el.querySelector(".rk-d").before(gi); } gi.textContent = "+" + g; } else gi?.remove();
        const de = el.querySelector(".rk-d"); de.className = "rk-d " + (d > 0 ? "up" : d < 0 ? "dn" : ""); de.textContent = d > 0 ? `▲${d}` : d < 0 ? `▼${-d}` : "";
        if (v1 !== v0) { const st = performance.now(), tk = (el._tk = (el._tk || 0) + 1); const tick = (now) => { if (el._tk !== tk) return; const k = Math.min(1, (now - st) / 900); num.textContent = Math.round(v0 + (v1 - v0) * k); if (k < 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick); }
      });
      return moved;
    };
    setTimeout(() => {
      if (!box.isConnected) return;
      const moved = apply(after); rankLive = { box, title, before, ts, apply };
      if (quick) return;
      if (moved) sfx.whoosh?.(); setTimeout(() => { sfx.fanfare(); sfx.applause(2); }, 1000);
    }, quick ? 30 : 1400);
  }, quick ? 0 : 1300);
}
// 점수가 바뀌었을 때(scores 신호): 등수판이 떠 있으면 그 자리에서 반영. 테이블 구성이 바뀌었으면 드럼롤 없이 다시 그린다
function rankRefresh() {
  const L = rankLive; if (!L || !L.box.isConnected) return;
  const ts = [...new Set([...Object.values(allTables()), ...Object.keys(scoreSt), ...Object.keys(L.before)])].filter(Boolean);
  if (ts.length !== L.ts.length || ts.some((t) => !L.ts.includes(t))) return showRanking(L.title, L.before, { ...scoreSt }, true);
  if (L.apply({ ...scoreSt })) sfx.whoosh?.();
}

// ---------- 🏃 테이블 달리기: 테이블마다 한 레인, 평균 터치 수만큼 달려 나간다 ----------
var raceSt = { r: null, tick: 0, ended: "" };
const RACE_GLIDE = 5; // 달리는 중 주자가 새 자리까지 가는 시간(초) = 폰이 걸음을 모아 보내는 간격
// 픽셀 흙먼지 한 덩이(9×8, 밝은 윗면·그늘진 아랫면)
const DUST_PX = ["...aaa...", ".aabbaa..", "abbbbbaa.", "abbbbbbba", "acbbbbbba", "accbbbcca", ".acccccc.", "..aaaaa.."];
const DUST_URL = (() => { const pal = { a: "#c9a77c", b: "#f4e6cc", c: "#e0c49c" }, c = document.createElement("canvas"); c.width = 9; c.height = 8; const g = c.getContext("2d"); DUST_PX.forEach((row, y) => [...row].forEach((ch, x) => { if (pal[ch]) { g.fillStyle = pal[ch]; g.fillRect(x, y, 1, 1); } })); return c.toDataURL(); })();
function raceLanes() {
  const tb = allTables(), byT = new Map();
  for (const [nm, t] of Object.entries(tb)) { if (!byT.has(t)) byT.set(t, []); const d = ALL.find((x) => x.name === nm); if (d) byT.get(t).push(d.id); }
  return [...byT.entries()].sort((a, b) => (/^\d+$/.test(a[0]) && /^\d+$/.test(b[0]) ? a[0] - b[0] : a[0].localeCompare(b[0], "ko", { numeric: true }))).map(([t, ids]) => ({ t, rep: ids.find((i) => present.has(i)) ?? ids[0] }));
}
function applyRace(r) {
  const el = $("#raceView"), was = raceSt.r;
  el.style.setProperty("--dust", `url(${DUST_URL})`);
  raceSt.r = r && r.on ? r : null;
  clearInterval(raceSt.tick);
  if (!raceSt.r) { clearRanking(); if (was) onLeave(() => { if (raceSt.r) return; el.hidden = true; el.innerHTML = ""; setTrack("carol"); }); return; }
  if (!was) { setTrack("quiz"); el.classList.add("pre"); transit("race", () => el.classList.remove("pre")); }
  const lanes = raceLanes();
  // 2.5D 경기장: 위는 관중석, 아래로 갈수록 넓어지는 원근 트랙(SVG 1000×560 좌표)
  const n = Math.max(1, lanes.length), TY0 = 205, TY1 = 548, Y = (t) => TY0 + (TY1 - TY0) * t, XL = (t) => 230 - 210 * t, XR = (t) => 770 + 210 * t;
  if (!el.dataset.built || el.dataset.built !== lanes.map((l) => l.t).join("|") || !was) {
    el.dataset.built = lanes.map((l) => l.t).join("|");
    // 하늘·관중석·광고판·잔디·트랙 바닥은 픽셀아트 캔버스(stadium.js)가 그리고, SVG는 선·글자·결승선만
    const flags = Array.from({ length: 9 }, (_, i) => `<g transform="translate(${70 + i * 107},22)"><rect x="0" y="0" width="2" height="34" fill="#ddd"/><rect x="2" y="0" width="22" height="14" fill="${["#ff3a4a", "#2f6ad8", "#ffd84a", "#1fae5a", "#111"][i % 5]}"/></g>`).join("");
    let track = "";
    for (let i = 0; i <= n; i++) { const t = i / n; track += `<line x1="${XL(t)}" y1="${Y(t)}" x2="${XR(t)}" y2="${Y(t)}" stroke="#fff" stroke-opacity=".85" stroke-width="${1 + t * 2.5}"/>`; }
    const sx = (t) => XL(t) + (XR(t) - XL(t)) * 0.07, fx = (t) => XL(t) + (XR(t) - XL(t)) * 0.93;
    track += `<line x1="${sx(0)}" y1="${Y(0)}" x2="${sx(1)}" y2="${Y(1)}" stroke="#fff" stroke-width="5"/>`;
    for (let k = 0; k < 24; k++) { const t0 = k / 24, t1 = (k + 1) / 24; track += `<polygon points="${fx(t0)},${Y(t0)} ${fx(t0) + 9 + 9 * t0},${Y(t0)} ${fx(t1) + 9 + 9 * t1},${Y(t1)} ${fx(t1)},${Y(t1)}" fill="${k % 2 ? "#111" : "#fff"}"/>`; }
    // 레인 번호: 출발선에 선 아래 레인 사람(원근 때문에 왼쪽으로 비켜 서고 키가 두세 레인)에 가려 안 보이던 문제 → 사람 위 층에 테두리 글자로
    const labs = lanes.map((l, i) => { const t = (i + 0.5) / n; return `<text x="${sx(t) - 18 - 18 * t}" y="${Y(t) + 5 + 3 * t}" font-size="${12 + 12 * t}" fill="#fff" stroke="#0a1840" stroke-width="${3 + 2 * t}" stroke-linejoin="round" paint-order="stroke" text-anchor="end" font-family="Galmuri14">${esc(String(l.t))}</text>`; }).join("");
    el.innerHTML = `<div class="rv-cam"><canvas class="rv-cv"></canvas><svg class="rv-bg" viewBox="0 0 1000 560" preserveAspectRatio="none">${flags}
        <rect x="380" y="6" width="240" height="44" fill="#000" stroke="#ffd84a" stroke-width="2"/>
        ${track}</svg>
      <div class="rv-board"><small>TABLE RACE</small><span class="rv-time"></span></div>
      <div class="rv-runners">${lanes.map((l, i) => `<div class="rv-run" data-t="${esc(l.t)}" style="--s:${(0.5 + 0.55 * ((i + 0.5) / n)).toFixed(3)};top:${((Y((i + 1) / n) - 3) / 560 * 100).toFixed(2)}%;z-index:${i + 1}"><span class="rv-dust" style="animation-delay:${-(i * 0.13) % 0.6}s"><i></i><i></i><i></i><i></i></span><img alt="" src="${avatarURL(l.rep, 3)}" style="animation-delay:${-(i % 4) * 0.07}s"></div>`).join("")}</div><svg class="rv-lab" viewBox="0 0 1000 560" preserveAspectRatio="none">${labs}</svg></div>
      <div class="rv-fx">${Array.from({ length: 16 }, (_, k) => `<i style="top:${(8 + ((k * 37) % 84)).toFixed(0)}%;width:${18 + ((k * 23) % 30)}%;animation-duration:${(0.32 + ((k * 7) % 5) * 0.06).toFixed(2)}s;animation-delay:${(-((k * 13) % 10) * 0.05).toFixed(2)}s"></i>`).join("")}</div>
      <div class="rv-live"><b>●</b> LIVE <span></span></div><div class="rv-flash"></div>
      <div class="rv-cd"></div><div class="rv-end" hidden></div><div class="rv-rule" hidden></div><div class="rv-prac" hidden>🧪 연습 판 · 점수 없음</div>`;
    raceSt.stadium = mountStadium(el.querySelector(".rv-cv"), { TY0, TY1, XL, XR });
  }
  raceSt.geo = { n, Y, XL, XR };
  raceSt.stadium?.phase(r.phase);
  el.hidden = false;
  const r2 = raceSt.r, tot = r2.totals || {}, pl = r2.players || {};
  const avg = (t) => (tot[t] || 0) / Math.max(1, pl[t] || 0), top = Math.max(0, ...lanes.map((l) => avg(l.t))), goal = Math.max(120, top);
  const order = lanes.map((l) => l.t).sort((a, b) => avg(b) - avg(a));
  raceSt.order = order.filter((t) => avg(t) > 0);
  // 역전: 달리는 중 1등이 바뀌면 배너 + 카메라가 새 선두로 컷
  if (r2.phase === "run" && raceSt.order[0] && raceSt.lead && raceSt.lead !== raceSt.order[0]) raceFlash(`🔥 역전! ${tableLabel(raceSt.order[0])} 선두`, "lead", raceSt.order[0]);
  raceSt.lead = r2.phase === "run" ? raceSt.order[0] || "" : "";
  if (!raceCam.raf) raceCam.raf = requestAnimationFrame(raceCamLoop);
  el.querySelectorAll(".rv-run").forEach((rn, i) => {
    const t = rn.dataset.t, p = Math.min(1, avg(t) / goal), tt = (i + 0.5) / n, x = XL(tt) + (XR(tt) - XL(tt)) * (0.07 + 0.86 * p);
    // 폰은 걸음을 5초마다 모아 보낸다(joinform flush) → 달리는 동안은 새 자리까지 5초에 걸쳐 같은 빠르기로 달려가게(다음 묶음이 올 즈음 도착해 멈춤 없이 이어 달림)
    // 결과가 나오면 남은 거리를 짧게 마저 달려 멈추고, 대기 중엔 바로 출발선에
    rn.style.transition = r2.phase === "run" ? `left ${RACE_GLIDE}s linear` : r2.phase === "end" ? "left 1.4s cubic-bezier(.2,.7,.3,1)" : "none";
    rn.style.left = (x / 10).toFixed(2) + "%";
    rn.classList.toggle("lead", avg(t) > 0 && order[0] === t);
  });
  const cd = el.querySelector(".rv-cd"), tm = el.querySelector(".rv-time"), end = el.querySelector(".rv-end");
  end.hidden = r2.phase !== "end";
  // 대기 중엔 경기장 위에 규칙 설명판, 연습 판이면 달리는 동안·결과에 '연습 판' 표시
  const rule = el.querySelector(".rv-rule"); rule.hidden = r2.phase !== "ready";
  el.querySelector(".rv-prac").hidden = !r2.practice || r2.phase === "ready";
  if (r2.phase === "ready") rule.innerHTML = `<small>TABLE RACE${r2.practice ? " · 🧪 연습 판" : " · 🏁 본게임"}</small><b>🏃 테이블 달리기</b>
    <ol><li><em>1</em><div>폰에 뜬 <u>왼발 · 오른발</u>을 번갈아 누르면 한 걸음<small>같은 발을 연달아 누르면 안 쳐져요</small></div></li>
    <li><em>2</em><div>출발 신호가 나오면 <u>20초</u> 동안 최대한 빨리!</div></li>
    <li><em>3</em><div><u>테이블 1인 평균 걸음 수</u>로 순위가 정해져요${r2.practice ? `<small>지금은 연습 판 — 점수는 없어요. 손 풀기!</small>` : `<small>1·2·3등 테이블 <strong>+300 · +200 · +100</strong></small>`}</div></li></ol>`;
  if (r2.phase !== "end" || !r2.showRank) clearRanking(); // 결과판은 끝난 판에서 '등수' 누를 때만 — 다시 달리면 걷는다
  if (r2.phase !== "run") el.classList.remove("running", "last");
  if (r2.phase === "ready") { tm.textContent = "출발 대기"; cd.textContent = ""; return; }
  if (r2.phase === "end") {
    tm.textContent = "FINISH";
    if (r2.showRank && !stage.querySelector(".syncpop.rank")) showRanking("테이블 달리기 결과", r2.startScores || {}, { ...(r2.endScores || scoreSt) });
    if (raceSt.ended !== String(r2.startAt)) {
      raceSt.ended = String(r2.startAt);
      const m = r2.mvp && ALL[r2.mvp.id];
      if (r2.mvp?.n > 0) { raceBest = { name: m?.name || "", n: r2.mvp.n }; try { localStorage.setItem("songnyeonhoe-racebest", JSON.stringify(raceBest)); } catch {} } // 📺 애플워치 광고에 쓰는 달리기 MVP 걸음 수
      end.classList.toggle("many", order.length > 3);
      end.innerHTML = `<small>${r2.practice ? "🧪 연습 판 결과 · 점수 없음" : "🏅 최종 순위"}</small><div class="rv-pod">${order.slice(0, 3).map((t, i) => `<div class="p${i + 1}"><b>${["🥇", "🥈", "🥉"][i]}</b><span>${esc(tableLabel(t))}</span><small class="rv-avg"><b>${avg(t).toFixed(1)}</b>걸음<br>1인 평균 · ${pl[t] || 0}명 참여</small>${r2.gain?.[t] ? `<u class="cv-pts">+${r2.gain[t]}</u>` : ""}</div>`).join("")}</div>${order.length > 3 ? `<div class="rv-rest">${order.slice(3).map((t, i) => `<div style="animation-delay:${(0.5 + i * 0.06).toFixed(2)}s"><b>${i + 4}위</b><span>${esc(tableLabel(t).replace(/\s*테이블$/, ""))}</span><i>${avg(t).toFixed(1)}<small>걸음</small></i></div>`).join("")}</div>` : ""}${m ? `<em>⚡ 손가락 MVP ${esc(m.name)}</em>` : ""}`;
      sfx.fanfare(); sfx.applause(3); confettiRain();
    }
    return;
  }
  // 카운트다운 → 달리기
  // 카운트다운·GO는 경기(startAt)마다 한 번씩만: 걸음 합계가 올 때마다 applyRace가 다시 불려도 GO!·효과음이 반복되지 않게
  if (raceSt.cdKey !== r2.startAt) { raceSt.cdKey = r2.startAt; raceSt.cdN = -1; }
  const upd = () => {
    let lastN = raceSt.cdN;
    const now = raceNow();
    if (now < r2.startAt) { const n = Math.ceil((r2.startAt - now) / 1000); cd.textContent = n > 3 ? "준비" : n; cd.className = "rv-cd on"; if (n !== lastN && n <= 3) { raceSt.cdN = n; sfx.pop(); } tm.textContent = "20.0초"; }
    else if (now <= r2.endAt) { el.classList.add("running"); if (lastN !== 0) { raceSt.cdN = 0; cd.textContent = "GO!"; cd.className = "rv-cd on go"; sfx.boom(); setTimeout(() => (cd.className = "rv-cd"), 700); } tm.textContent = ((r2.endAt - now) / 1000).toFixed(1) + "초";
      const last = r2.endAt - now <= 5000; el.classList.toggle("last", last); if (last && raceSt.last5 !== r2.startAt) { raceSt.last5 = r2.startAt; raceFlash("⏱ 마지막 5초!", "last"); } }
    else { tm.textContent = "집계 중…"; cd.className = "rv-cd"; el.classList.remove("running", "last"); }
  };
  upd(); raceSt.tick = setInterval(upd, 100);
}

// 🎥 달리기 중계 카메라: 정해진 컷 순서(출발선 → 와이드 → 선두 추적 → 트랙 낮은 앵글 → 1·2등 접전 → 무리 따라가기 → 결승선)로 '컷'이 바뀌고,
// 컷 안에서는 주자를 부드럽게 따라간다. 역전·출발 땐 흔들림. 장면 레이어(.rv-cam)만 움직이고 시계·카운트다운·결과는 고정
var raceCam = { raf: 0, shot: "", cur: null, shake: 0, over: null };
function raceFlash(text, kind, lead) {
  const f = $("#raceView .rv-flash"); if (!f) return;
  f.textContent = text; f.className = "rv-flash " + kind; void f.offsetWidth; f.classList.add("on");
  clearTimeout(raceCam.flashT); raceCam.flashT = setTimeout(() => f.classList.remove("on"), 1700);
  if (kind === "lead") { raceCam.over = { until: raceNow() + 2400, t: lead }; raceCam.shake = 1; sfx.pop(); }
  else sfx.blip?.();
}
function raceCamLoop() {
  const el = $("#raceView"), cam = el?.querySelector(".rv-cam"), r = raceSt.r;
  if (!r || el.hidden || !cam) { raceCam.raf = 0; raceCam.cur = null; raceCam.shot = ""; if (cam) cam.style.transform = ""; return; }
  raceCam.raf = requestAnimationFrame(raceCamLoop);
  const Wv = cam.clientWidth, Hv = cam.clientHeight; if (!Wv) return;
  const now = raceNow(), e = now - r.startAt, { n, Y, XL, XR } = raceSt.geo, runs = [...cam.querySelectorAll(".rv-run")];
  const at = (t) => { const rn = runs.find((x) => x.dataset.t === t); return rn ? [rn.offsetLeft / Wv, (rn.offsetTop - rn.offsetHeight * 0.45) / Hv] : null; };
  const lineX = (f) => (XL(0.5) + (XR(0.5) - XL(0.5)) * f) / 1000, midY = Y(0.55) / 560;
  const pack = () => { const ps = runs.map((x) => x.offsetLeft / Wv); return ps.reduce((a, b) => a + b, 0) / Math.max(1, ps.length); };
  const ord = raceSt.order || [];
  // 컷 정하기: [이름, 초점 x·y(화면 비율), 배율, 기울기(도), 눕힘(도), 속도선 세기]
  let shot;
  if (r.phase !== "run" || e > r.endAt - r.startAt + 400) shot = ["WIDE", 0.5, 0.5, 1, 0, 0, 0];
  else if (e < 0) shot = ["START", lineX(0.07) + 0.06, midY - 0.04, 1.35 + 0.35 * Math.min(1, -e / 3500), 0, 0, 0];
  else if (raceCam.over && now < raceCam.over.until && at(raceCam.over.t)) { const [x, y] = at(raceCam.over.t); shot = ["LEADER", x + 0.05, y, 2.3, -3, 0, 1]; }
  else {
    const k = e < 2600 ? 0 : e < 5800 ? 1 : e < 8800 ? 2 : e < 11800 ? 3 : e < 14800 ? 4 : 5;
    const lead = ord[0] && at(ord[0]), sec = ord[1] && at(ord[1]);
    if (k === 0 || (!lead && k < 5)) shot = ["WIDE", 0.5, 0.52, 1.02 + 0.08 * Math.min(1, e / 2600), 0, 0, 0.35];
    else if (k === 1) shot = ["LEADER", lead[0] + 0.06, lead[1], 2.2, -3.5, 0, 1];
    else if (k === 2) shot = ["TRACK", lead[0] + 0.04, 0.6, 1.45, 0, 24, 0.8];
    else if (k === 3 && sec) { const dx = Math.abs(lead[0] - sec[0]), dy = Math.abs(lead[1] - sec[1]); shot = ["BATTLE", (lead[0] + sec[0]) / 2 + 0.03, (lead[1] + sec[1]) / 2, Math.max(1.4, Math.min(2.2, 0.55 / Math.max(dx + 0.12, (dy + 0.12) * 1.6))), 2.5, 0, 0.9]; }
    else if (k <= 4) shot = ["PACK", pack() + 0.07, midY, 1.55, 0, 8, 0.7];
    else if (lead && lead[0] > lineX(0.93) - 0.3) shot = ["FINISH", lineX(0.93) - 0.06, midY - 0.02, 1.75, 0, 0, 0.6];
    else shot = lead ? ["LEADER", lead[0] + 0.06, lead[1], 2.2, -3.5, 0, 1] : ["WIDE", 0.5, 0.52, 1.1, 0, 0, 0.35]; // 선두가 결승선 근처가 아니면 빈 결승선 대신 선두를 잡는다
  }
  const [name, fx, fy, s, rot, tilt, spd] = shot;
  // 컷이 바뀌면 바로 그 자리로(방송 컷), 같은 컷이면 부드럽게 따라감
  if (name !== raceCam.shot || !raceCam.cur) { raceCam.cur = { fx, fy, s, rot, tilt }; if (raceCam.shot === "START" && name !== "START") raceCam.shake = 1; raceCam.shot = name; el.querySelector(".rv-live span").textContent = { WIDE: "CAM 1 · 와이드", START: "CAM 2 · 출발선", LEADER: "CAM 3 · 선두", TRACK: "CAM 4 · 트랙", BATTLE: "CAM 5 · 접전", PACK: "CAM 6 · 추격", FINISH: "CAM 7 · 결승선" }[name]; }
  else { const c = raceCam.cur, a = 0.08; c.fx += (fx - c.fx) * a; c.fy += (fy - c.fy) * a; c.s += (s - c.s) * a; c.rot += (rot - c.rot) * a; c.tilt += (tilt - c.tilt) * a; }
  const c = raceCam.cur, S = c.s * (1 + Math.abs(c.rot) * 0.012 + c.tilt * 0.004); // 기울이면 가장자리가 비지 않게 조금 더 당김
  let tx = (0.5 - c.fx) * Wv * S, ty = (0.5 - c.fy) * Hv * S;
  const mx = ((S - 1) * Wv) / 2, my = ((S - 1) * Hv) / 2; tx = Math.max(-mx, Math.min(mx, tx)); ty = Math.max(-my, Math.min(my, ty));
  const sh = raceCam.shake; raceCam.shake *= 0.9; if (raceCam.shake < 0.02) raceCam.shake = 0;
  const jx = sh ? (Math.random() - 0.5) * Wv * 0.02 * sh : 0, jy = sh ? (Math.random() - 0.5) * Hv * 0.03 * sh : 0;
  cam.style.transform = `translate(${(tx + jx).toFixed(1)}px, ${(ty + jy).toFixed(1)}px) perspective(${(Hv * 1.6).toFixed(0)}px) rotateX(${c.tilt.toFixed(2)}deg) scale(${S.toFixed(4)}) rotate(${(c.rot + (sh ? (Math.random() - 0.5) * 1.2 * sh : 0)).toFixed(2)}deg)`;
  el.style.setProperty("--spd", el.classList.contains("running") ? spd : 0);
}

// ---------- 기본 메뉴: 시상식 준비 모드 ----------
const CEO_NAME = "최근화";
var ceremony = { on: false };
function seatsFor(n) {
  const out = [];
  for (let y = 146; y <= 344 && out.length < n + 40; y += 19) {
    const row = [];
    for (let x = CX - 230; x <= CX + 230; x += 17) if (!blocked(x, y) && !blocked(x - 6, y) && !blocked(x + 6, y)) row.push({ x: x + ((y / 19) % 2 ? 8 : 0) * 0, y });
    row.sort((a, b) => Math.abs(a.x - CX) - Math.abs(b.x - CX));
    out.push(...row);
  }
  return out;
}
function vanishTree() {
  const p = treeProp(), s = p.spr;
  tree.gone = true;
  for (let n = 0; n < 700; n++) {
    const x = Math.floor(Math.random() * s.w), y = Math.floor(Math.random() * s.h), c = s.color[y * s.w + x];
    if (!c) continue;
    tree.dust.push({ x: p.x - s.ox + x, y: p.y - s.oy + y, vx: (Math.random() - 0.5) * 30, vy: -20 - Math.random() * 40, c, life: 0.8 + Math.random() * 1.2, t: -(1 - y / s.h) * 0.2 - Math.random() * 0.8, sp: true });
  }
  sfx.dust();
}
function seatEveryone() {
  const crowd = people.filter((r) => !r.d.npc && r.d.name !== CEO_NAME);
  crowd.sort(() => Math.random() - 0.5);
  const seats = seatsFor(crowd.length);
  crowd.forEach((r, i) => { const s = seats[i] || seats[seats.length - 1]; r.seat = { x: s.x, y: s.y }; r.state = "idle"; r.timer = Math.random() * 1.2; r.speech = null; });
  const ceo = people.find((r) => r.d.name === CEO_NAME);
  if (ceo) { ceo.seat = { x: CX - 26, y: 98, jump: true, jx: CX - 26, jy: 116, stand: true, face: 0 }; ceo.timer = 0; }
  const [sa, de] = people.filter((r) => r.d.npc);
  if (ride.t > 0) ride.t = 0.001;
  if (sa) sa.seat = { x: CX - 70, y: 124, stand: true, face: 0 };
  if (de) de.seat = { x: CX + 70, y: 124, stand: true, face: 0 };
}
function seatEveryoneOne(r) { r.seat = { x: CX - 26, y: 98, jump: true, jx: CX - 26, jy: 116, stand: true, face: 0 }; }
function setCeremony(on) {
  if (on && officeOn) { officeOn = false; setTv(false); setTrack("carol"); for (const r of people) if (r.seat?.office || r.seat?.leave) r.seat = null; document.body.classList.toggle("office", officeOn), $("#presT").textContent = "송년회 참석 중"; $("#waitT").textContent = "아직 도착 전"; }
  if (on === ceremony.on) return;
  ceremony.on = on;
  if (on) {
    vanishTree();
    seatEveryone();
  } else {
    for (const r of people) { if (r.seat) { r.seat = null; r.onStage = false; if (r.state === "sit") r.state = "idle"; r.timer = Math.random() * 2; r.hop = 0.5; } }
    // 단상 위 사람은 내려온다
    const ceo = people.find((r) => r.d.name === CEO_NAME);
    if (ceo && ceo.y < 112) { ceo.y = 118; ceo.hop = 0.6; }
    // 트리 자리에 앉아 있던 사람은 바깥으로 밀어낸다
    for (const r of people) {
      let k = 0;
      while (blocked(r.x, r.y) && k++ < 60) { const an = Math.atan2(r.y - (TY - 8), r.x - CX) || 0; r.x += Math.cos(an) * 3; r.y += Math.sin(an) * 1.6 + (k > 30 ? 2 : 0); }
    }
    tree.gone = false; tree.bits = []; tree.boom = GROW_AT; sfx.regrow();
    ride.cool = rnd(10, 20);
  }
}
// 단상 위에 있는지(그리기 순서·그림자용)
setInterval(() => { for (const r of people) r.onStage = !!(r.seat && r.seat.jump && r.y < 108); }, 200);

// ---------- 명단 자동 스크롤 ----------
function autoScroll(el) {
  let dir = 1, hold = 2.5, hover = false, acc = 0;
  el.addEventListener("pointerenter", () => (hover = true));
  el.addEventListener("pointerleave", () => (hover = false));
  let last = performance.now();
  const step = (now) => {
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    const max = el.scrollHeight - el.clientHeight;
    if (!hover && max > 4) {
      if (hold > 0) hold -= dt;
      else {
        acc += dt * 22 * dir; // 초당 22px
        const whole = Math.trunc(acc); acc -= whole;
        el.scrollTop += whole;
        if (dir > 0 && el.scrollTop >= max - 1) { dir = -1; hold = 2.5; }
        else if (dir < 0 && el.scrollTop <= 0) { dir = 1; hold = 2.5; }
      }
    }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
autoScroll($("#presList"));
autoScroll($("#waitList"));

// 실시간 연결: 명단 동기화 + 입장/건배 신호 (위치는 화면마다 랜덤)
connectLive({
  state: applyState,
  join: (e) => arrive(e.id, e.message, { at: e.at }),
  update: (e) => arrive(e.id, e.message),
  cheers: cheersAll,
  chatlog: (items) => { chatItems = items.slice(-150); renderChat(); },
  reset: () => { if (tree.boom < 0) explodeTree(); },
  chat: onChat,
  emote: onEmote,
  out: kickOut,
  show: (sh) => { applyShow(sh); ctlPC?.onShow(sh); },
  mode: (m) => { setCeremony(m === "ceremony"); ctlPC?.onMode(m); },
  office: (on) => { if (!!on !== officeOn) toggleOffice(); },
  reload: () => location.reload(), music: (play) => { setMusic(play); if (!tvAudio) return; if (play) tvPlay(); else tvAudio.pause(); },
  quiz: (q, v) => { applyQuiz(q, v); ctlPC?.onQuiz(q, v); scoreVis(); },
  sync: (q, v) => { applySync(q, v); ctlPC?.onSync(q, v); scoreVis(); },
  race: (r) => { applyRace(r); ctlPC?.onRace(r); scoreVis(); },
  cho: (c) => { applyCho(c); ctlPC?.onCho(c); scoreVis(); },
  scores: (sc) => { scoreSt = sc || {}; renderScoreboard(); ctlPC?.onScores(sc); rankRefresh(); },
  svote: (m) => { onSvote(m); ctlPC?.onSvote(m); },
  vote: (m) => { onVote(m); ctlPC?.onVote(m); },
  status: (on) => { online = on; const el = $("#live"); el.textContent = on ? "● 실시간 연결됨" : "○ 연결 중…"; el.className = on ? "on" : ""; },
});
renderLists();
if (params.get("arrive")) setTimeout(() => randomArrivals(+params.get("arrive"), true), 400);
// 테스트용(서버에 아무것도 보내지 않음): ?debug 로 열면 콘솔에서 광장 캐릭터를 직접 움직일 수 있다
startPixmoji();
// 관리자 PC 컨트롤러(왼쪽 칸)
var ctlPC = null;
if (ADMINPC) {
  // 왼쪽 칸: [🎮 컨트롤러] [⚙️ 설정(관리자 페이지)] 탭
  const L = document.querySelector(".col.left"), tabs = document.createElement("div"), dock = document.createElement("div"), set = document.createElement("div");
  tabs.id = "dockTabs"; tabs.innerHTML = `<button class="on" data-t="ctl">🎮 컨트롤러</button><button data-t="set">⚙️ 설정</button>`;
  dock.id = "ctlDock"; set.id = "setDock"; set.hidden = true;
  L.append(tabs, dock, set);
  ctlPC = mountController({ entries: () => present, dock });
  tabs.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    tabs.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b));
    const isSet = b.dataset.t === "set"; dock.hidden = isSet; set.hidden = !isSet;
    if (isSet && !set.firstChild) set.innerHTML = `<iframe src="admin.html" title="설정"></iframe>`;
  });
}
// ⏱ 게임 제한시간: OX(10초)·싱크로율·초성(20초) 문제를 푸는 동안 오른쪽 위에 타이머(10초 또는 절반 남으면 붉게)
mountStageTimer(stage, () => quizSt.q || syncSt.s || choSt.c, raceNow);
if (params.has("debug")) window.__plaza = { get people() { return people; }, styleOf, ride, explode: () => explodeTree(), leaveAll: () => { for (const id of [...present.keys()]) leave(id); }, show: (sh) => applyShow(sh), quiz: (q, v) => applyQuiz(q, v), vote: onVote, race: (r) => { applyRace(r); scoreVis(); }, scores: (sc) => { scoreSt = sc || {}; renderScoreboard(); rankRefresh(); }, sync: (q, v) => { applySync(q, v); scoreVis(); }, cho: (c) => { applyCho(c); scoreVis(); }, get qs() { return quizSt; }, ceremony: (on) => setCeremony(on), office: () => toggleOffice(), get ov() { return ovDbg; }, arrive: (id, m) => arrive(id, m || ""), emote: (m) => onEmote(m), out: (id) => kickOut(id), get present() { return present; } };
(document.fonts?.ready ?? Promise.resolve()).then(() => requestAnimationFrame(tick));

// 입장 QR: 이미지 대신 캔버스에 직접 그린다(TV·크롬캐스트 브라우저 호환). q = 흰 여백 칸 수
function drawQR(c, q = 3, px = 256) {
  if (!c) return;
  const n = QR.length, k = Math.floor(px / (n + q * 2));
  c.width = c.height = k * (n + q * 2);
  const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.fillStyle = "#000";
  QR.forEach((row, y) => { for (let x = 0; x < n; x++) if (row[x] === "1") g.fillRect((x + q) * k, (y + q) * k, k, k); });
}
drawQR(document.getElementById("qrc"));
// TV 전체 화면 배지: 몇 m 떨어져서도 찍히게 크게(화면 높이의 약 17%), 4K에서도 또렷하게 큰 캔버스로
if (QRB) {
  const b = $("#qrBadge");
  Object.assign(b.style, { left: (QRB.x0 / W) * 100 + "%", top: (QRB.y0 / H) * 100 + "%", width: ((QRB.x1 - QRB.x0) / W) * 100 + "%", height: ((QRB.y1 - QRB.y0) / H) * 100 + "%" });
  drawQR(b.querySelector("canvas"), 2, 480);
}

// 미리보기: ?intro=together
{ const k = new URLSearchParams(location.search).get("intro"), pv = INTROS[k]?.preview; if (k) setTimeout(() => playIntro(k, { title: pv?.title || "오래, 곁에 있어 주어서", sub: pv?.sub || "케이뱅크 웹앱연간운영대행", people: [] }), 800); }
// 미리보기: ?syncdemo — 가짜 투표로 싱크로율 공개 연출만 재생(서버·점수 영향 없음)
if (params.has("syncdemo")) setTimeout(() => {
  const ids = people.filter((r) => !r.d.npc).map((r) => r.d.id), votes = {};
  ids.forEach((id, i) => (votes[id] = i % 5 < 3 ? 1 : i % 2 ? 0 : 2));
  const q = { on: true, idx: 0, total: 3, phase: "ask", q: "회식 메뉴는?", opts: ["삼겹살", "회", "치킨"] };
  applySync({ ...q, idx: -1, phase: "ready", q: "", opts: [] }, {}); // 룰 설명 먼저
  setTimeout(() => applySync(q, votes), 5000);
  setTimeout(() => { const c = [0, 0, 0]; Object.values(votes).forEach((v) => c[v]++); const gain = {}; for (const [id, v] of Object.entries(votes)) { const t = v === 1 && ALL[id] && allTables()[ALL[id].name]; if (t) gain[t] = (gain[t] || 0) + 100; } // 서버와 같은 규칙: 정답 1명당 +100(점수는 안 넣음)
    applySync({ ...q, phase: "reveal", counts: c, best: 1, gain, rate: Math.round((c[1] / ids.length) * 100) }, votes);
    // 마무리 등수: 지금 점수를 게임 전으로 보고, 아래쪽 테이블에 +300을 줘서 순위가 바뀌는 걸 보여 준다(데모 전용)
    setTimeout(() => { const st = { ...scoreSt }, ts = [...new Set(Object.values(allTables()))].sort((a, b) => (st[a] || 0) - (st[b] || 0)), en = { ...st };
      ts.slice(0, 2).forEach((t) => (en[t] = (en[t] || 0) + 300)); for (const t in gain) en[t] = (en[t] || 0) + 100;
      applySync({ ...q, phase: "end", startScores: st, endScores: en }, votes); }, 7000); }, 8000);
}, 2500);
// 미리보기: ?quizdemo — 가짜 투표로 OX 공개 연출만 재생(서버 영향 없음)
if (params.has("quizdemo")) setTimeout(() => {
  const ids = people.filter((r) => !r.d.npc).map((r) => r.d.id), votes = {};
  ids.forEach((id, i) => { if (i % 9) votes[id] = i % 3 ? "O" : "X"; });
  const q = { on: true, idx: 0, total: 3, phase: "ask", q: "산타는 루돌프보다 키가 크다", out: [] };
  applyQuiz({ ...q, idx: -1, phase: "ready" }, {});
  setTimeout(() => applyQuiz(q, votes), 5000);
  setTimeout(() => { const out = ids.filter((id) => votes[id] !== "O"); applyQuiz({ ...q, phase: "reveal", a: "O", out }, votes); }, 9000);
  setTimeout(() => { const out = ids.filter((id) => votes[id] !== "O"), alive = {}, gain = {}; for (const id of ids) { if (out.includes(id)) continue; const t = allTables()[ALL[id]?.name]; if (t) { gain[t] = 100; (alive[t] ||= []).push(id); } } applyQuiz({ ...q, phase: "award", a: "O", out, gain, alive }, votes); }, 15000);
  setTimeout(() => { const st = { ...scoreSt }, en = { ...st }; [...new Set(Object.values(allTables()))].slice(-3).forEach((t) => (en[t] = (en[t] || 0) + 400)); applyQuiz({ ...q, phase: "end", startScores: st, endScores: en }, votes); }, 21000);
}, 2500);
// 미리보기: ?transdemo — OX → (서버처럼 끝 신호 직후) 싱크로율 시작 → 그냥 종료. 나갈 땐 트랜지션 없이 다음 시작 트랜지션이 덮는지 확인용
if (params.has("transdemo")) setTimeout(() => {
  applyQuiz({ on: true, idx: -1, total: 1, phase: "ready", q: "", out: [] }, {});
  setTimeout(() => { applyQuiz(null, {}); applySync({ on: true, idx: -1, total: 1, phase: "ready", q: "", opts: [] }, {}); scoreVis(); }, 7000);
  setTimeout(() => { applySync(null, {}); scoreVis(); }, 13000);
}, 2000);
// 미리보기: ?rankdemo=12 — 게임 결과 순위판만(테이블 수 지정, 서버·점수 영향 없음). 게임 전 점수 → 몇 테이블이 점수를 얻어 순위가 바뀐다
if (params.has("rankdemo")) setTimeout(() => {
  const n = Math.max(1, Math.min(30, +params.get("rankdemo") || 12)), before = {}, after = {};
  for (let i = 1; i <= n; i++) { before[i] = ((i * 37) % 9) * 100; after[i] = before[i] + (i % 3 === 0 ? 300 : i % 4 === 0 ? 100 : 0); }
  showRanking("OX 퀴즈 결과", before, after);
}, 1500);
// 미리보기: ?racedemo — 달리기 결과 화면(평균 걸음 수)만
if (params.has("racedemo")) setTimeout(() => { const ts = [...new Set(Object.values(allTables()))].slice(0, 6); const n = Date.now(); const totals = {}, players = {}; ts.forEach((t, i) => { players[t] = 4 + (i % 4); totals[t] = Math.round(players[t] * (150 - i * 12)); }); applyRace({ on: true, phase: "end", dur: 20000, startAt: n - 25000, endAt: n - 4000, totals, players, gain: { [ts[0]]: 300, [ts[1]]: 200, [ts[2]]: 100 } }); scoreVis(); }, 2500);
