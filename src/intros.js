// 공로상 인트로 애니메이션 — 템플릿 구조(사용법은 INTRO_TEMPLATE.md)
//
//   인트로 1개 = 장면(SCENES: 배경 애니메이션) + 타이틀 등장(공통) + 수상자 등장(공통) + 데이터
//
//   defineIntro({
//     label: "드롭다운에 보일 이름",
//     scene: "seasons",                                 // SCENES 안의 장면 이름
//     title: { color, glow, shadow, sub },             // (선택) 타이틀 색 — 없으면 기본(따뜻한 흰색)
//     cast:  { ground: 84, at: 3900, walk: 1500, from: "sides" },  // (선택) 수상자 서는 땅 높이·입장 시각(ms)·걷는 시간·들어오는 방향
//   })
//
//   상 이름(sh.title)·프로젝트명(sh.sub)·수상자(sh.people)는 관리자 화면에서 고른 공로상 데이터가 그대로 들어온다.
//   새 인트로를 만들 때는 보통 장면 함수만 새로 짜고, 타이틀·사람 등장은 데이터로 정한다.
//   메뉴의 intro 값으로 골라 커튼 앞에 재생하고, INTROS에 넣으면 관리자 드롭다운에 자동으로 뜬다.
import { renderSprite, SW, SH } from "./characters.js";
import { ALL } from "./joinform.js";
import { AWARD_SCENES_1 } from "./awardscenes1.js";
import { AWARD_SCENES } from "./awardscenes.js";
import { AWARD_SCENES_2 } from "./awardscenes2.js";
import { SCENE_FARTRIP } from "./scene_fartrip.js";
import { SCENE_BRIDGEHEAD } from "./scene_bridgehead.js";

// 모든 장면은 192×108 픽셀 캔버스에 그린다(화면에 꽉 차게 pixelated로 키움)
export const W = 192, H = 108;
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = (t) => (t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t));
export const mix = (c1, c2, t) => `rgb(${c1.map((v, i) => Math.round(lerp(v, c2[i], t))).join(",")})`;

function spriteCanvas(st, dir = 0, step = 0) {
  const spr = renderSprite(st, dir, step, false), c = document.createElement("canvas");
  c.width = SW; c.height = SH; const g = c.getContext("2d"), img = g.createImageData(SW, SH);
  for (let i = 0; i < spr.length; i++) { const v = spr[i]; if (!v) continue; img.data[i * 4] = v & 255; img.data[i * 4 + 1] = (v >>> 8) & 255; img.data[i * 4 + 2] = (v >>> 16) & 255; img.data[i * 4 + 3] = 255; }
  g.putImageData(img, 0, 0); return c;
}

function overlay(host) {
  const el = document.createElement("div");
  el.className = "intro";
  el.innerHTML = `<style>
    .intro { position: absolute; inset: 0; background: #0b0814; display: flex; align-items: center; justify-content: center; opacity: 0; transition: opacity .35s; }
    .intro.on { opacity: 1; }
    .intro canvas { width: 100%; height: 100%; object-fit: cover; image-rendering: pixelated; }
    .intro .it { position: absolute; isolation: isolate; left: 0; right: 0; top: 0; padding: 7cqh 0 12cqh; text-align: center; font-family: Galmuri14, "Apple SD Gothic Neo", sans-serif; color: var(--tc, #fff6dc); font-size: 7cqw; letter-spacing: 0; line-height: 1.15; text-shadow: 0 .08em 0 var(--ts, #3a2410), 0 0 .5em var(--tg, #ffb44a88); opacity: 0; transform: translateY(.3em); transition: opacity .6s, transform .6s; }
    .intro .it.on { opacity: 1; transform: none; }
    /* 딤: 화면 맨 위부터 붙어서, 끝선 없이 부드럽게 아래로 번지며 내려온다 */
    @property --dp { syntax: "<percentage>"; inherits: false; initial-value: -40%; }
    .intro .it::before { content: ""; position: absolute; left: 0; right: 0; top: -2em; bottom: 0; z-index: -1; background: linear-gradient(#0b0814dd 60%, #0b081400);
      -webkit-mask-image: linear-gradient(#000 var(--dp), #0000 calc(var(--dp) + 40%)); mask-image: linear-gradient(#000 var(--dp), #0000 calc(var(--dp) + 40%)); transition: --dp .9s ease-out; }
    .intro .it.on::before { --dp: 100%; }
    .intro .it .pj { display: block; font-size: .5em; color: var(--sc, #fff); margin-bottom: .5em; letter-spacing: .02em; }
    .intro .it .aw { display: inline-block; opacity: 0; transform: scale(.7); transition: opacity .5s, transform .6s cubic-bezier(.22,1.4,.36,1); }
    .intro .it.t2 .aw { opacity: 1; transform: none; }
    .intro .nm { position: absolute; transform: translate(-50%, .3em); font-family: Galmuri11, Galmuri14, "Apple SD Gothic Neo", sans-serif; color: #111; background: #fff; padding: .15em .4em; white-space: nowrap; box-shadow: .15em .15em 0 #000; opacity: 0; transition: opacity .4s, transform .4s; }
    .intro .nm.on { opacity: 1; transform: translate(-50%, 0); }
    .intro .nm.bk { transform: translate(-50%, calc(-100% - .3em)); }
    .intro .nm.bk.on { transform: translate(-50%, -100%); }
    .intro .it small { display: block; font-size: .38em; color: #ffd84a; margin-top: .5em; letter-spacing: .08em; }
  </style><canvas width="${W}" height="${H}"></canvas><div class="it"></div>`;
  host.insertBefore(el, host.querySelector(".curtain"));
  requestAnimationFrame(() => el.classList.add("on"));
  return el;
}

// ── 공통 ① 타이틀 등장: 프로젝트명이 먼저 뜨고, subDelay(ms) 뒤 상 이름이 통통 튀어 들어온다 ──
// opts: { color, shadow, glow, sub(프로젝트명 색), subDelay(기본 900), fallback(상 이름이 없을 때) }
export function titleCard(el, sh, opts = {}) {
  const tx = el.querySelector(".it");
  if (opts.color) tx.style.setProperty("--tc", opts.color);
  if (opts.shadow) tx.style.setProperty("--ts", opts.shadow);
  if (opts.glow) tx.style.setProperty("--tg", opts.glow);
  if (opts.sub) tx.style.setProperty("--sc", opts.sub);
  // 상 이름이 길면 한 줄(화면 폭 90%)에 들어가게 글자 크기를 줄인다(한글 1칸, 공백·문장부호 0.55칸으로 어림)
  const aw = sh?.title || opts.fallback || "";
  const em = [...String(aw)].reduce((a, c) => a + (/[ㄱ-힣一-鿿]/.test(c) ? 1 : 0.55), 0);
  const fit = Math.min(1, 90 / 7 / Math.max(1, em));
  const big = `${sh?.sub ? `<span class="pj">${sh.sub}</span>` : ""}<span class="aw"${fit < 1 ? ` style="font-size:${fit.toFixed(3)}em"` : ""}>${aw}</span>`;
  const subDelay = opts.subDelay ?? 900;
  // ms: 인트로 시계(커튼이 열린 순간 0)
  return (ms) => {
    if (ms > 0 && !tx.dataset.s) { tx.dataset.s = "1"; tx.className = "it"; tx.innerHTML = big; requestAnimationFrame(() => tx.classList.add("on")); }
    if (ms > subDelay && tx.dataset.s === "1") { tx.dataset.s = "2"; tx.classList.add("t2"); }
  };
}

// ── 공통 ② 수상자 등장: 정해진 입장 모션으로 들어와 땅(ground) 위에 나란히 선다. 서면 이름표 ──
// opts: { ground(서는 땅 y, 기본 84), at(입장 시작 ms), walk(입장 한 사람 시간 ms, 기본 1500), from("sides"|"left"|"right"), cx(줄 가운데 x, 기본 96),
//         stagger(사람 간 지연 계수, 기본 6), prop(사람마다 드는 소품 그리기),
//         enter(입장 모션, 아래 ENTERS), origin({x,y}: pop·door가 나오는 곳), color(beam 빛 색 "r,g,b"), pose(선 뒤 동작 "hop"|"bow"|"cheer"|"still") }
// ENTERS
//   walk  양옆에서 걸어 들어옴(기본)          run   뛰어 들어옴 + 흙먼지
//   march 한쪽에서 한 줄로 발맞춰 행진          hop   깡충깡충 뛰며 들어옴
//   drop  하늘에서 툭 떨어져 착지(찌그러짐)    chute 낙하산으로 천천히 내려와 착지
//   rise  땅속에서 쑥 솟아오름(새싹처럼)       beam  빛기둥 속에서 위부터 나타남(color)
//   sand  모래알이 모여 사람이 됨              pop   origin(책 등)에서 튀어나와 포물선으로 자리에
//   door  origin(문)에서 나와 걸어서 자리로
// 캔버스는 object-fit: cover라 시상 영역이 16:9보다 좁으면 좌우가 잘린다 → 실제 보이는 폭(visW) 안에 배치
export const ENTERS = ["walk", "run", "march", "hop", "drop", "chute", "rise", "beam", "sand", "pop", "door"];
export function castWalk(el, host, sh, opts = {}) {
  const GY = opts.ground ?? 84, AT = opts.at ?? 0, WALKD = opts.walk ?? 1500, CX = opts.cx ?? 96, STG = opts.stagger ?? 6;
  const ENTER = ENTERS.includes(opts.enter) ? opts.enter : "walk";
  const from = ENTER === "march" ? (opts.from === "right" ? "right" : "left") : opts.from || "sides";
  const OX = opts.origin?.x ?? CX, OY = opts.origin?.y ?? GY - 20;
  const POSE = opts.pose || (opts.prop ? "still" : ENTER === "run" || ENTER === "hop" ? "cheer" : "hop");
  const ids = (sh?.people || []).filter((id) => ALL[id]);
  const pool = Object.keys(ALL).map(Number);
  const pick = ids.length ? ids : [pool[3 % pool.length], pool[8 % pool.length]]; // 미리보기: 아무나 둘
  const hr = host.getBoundingClientRect(), hw = hr.width || W, hh = hr.height || H, sc = Math.max(hw / W, hh / H);
  const visW = hw / sc, visH = hh / sc, offX = (W - visW) / 2, offY = (H - visH) / 2, use = visW - 20;
  const n = pick.length;
  // 한 줄에 서면 너무 붙을 때(간격 < 12)는 두 줄: 뒷줄(땅 위쪽)과 앞줄(아래쪽)을 엇갈려 세운다
  const rows = n > 1 && use / (n - 1) < 12 ? 2 : 1, nFront = Math.ceil(n / rows), nBack = n - nFront;
  const gap = Math.min(26, use / Math.max(1, nFront - 1 + (rows === 2 ? 0.5 : 0)));
  const hash = (k) => { const s = Math.sin(k * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const wk = pick.map((id, i) => {
    const back = rows === 2 && i % 2 === 1, k = rows === 2 ? i >> 1 : i, cnt = back ? nBack : nFront;
    const x = Math.round(CX - (gap * (cnt - 1)) / 2 + k * gap);
    const fromL = from === "left" ? true : from === "right" ? false : x < CX;
    return { front: spriteCanvas(ALL[id].style), walk: [0, 1, 2, 3].map((s) => spriteCanvas(ALL[id].style, 2, s)), i, id,
      x, y: back ? 0 : rows === 2 ? 12 : 0, back, fromL, name: ALL[id].name, dur: WALKD, delay: 0 };
  });
  // 입장 순서(지연)와 한 사람 입장 시간
  const per = Math.min(170, 1300 / Math.max(1, n));
  if (ENTER === "walk" || ENTER === "run" || ENTER === "hop") wk.forEach((w) => { w.delay = (from === "sides" ? Math.abs(w.x - CX) : w.fromL ? W - w.x : w.x) * STG; });
  else if (ENTER === "march") {
    // 같은 속도로 한 줄: 먼 자리(앞사람)부터 출발, 앞사람과 14px 간격
    const sx = (w) => (w.fromL ? offX - SW - 4 : W - offX + 4), v = (visW + SW) / WALKD;
    [...wk].sort((a, b) => (a.fromL ? b.x - a.x : a.x - b.x)).forEach((w, r) => { w.delay = (r * 14) / v; w.dur = Math.abs(w.x - sx(w)) / v; });
  } else if (ENTER === "door" || ENTER === "pop") {
    [...wk].sort((a, b) => Math.abs(b.x - OX) - Math.abs(a.x - OX)).forEach((w, r) => { w.delay = r * per * (ENTER === "pop" ? 1.2 : 1.6); });
  } else [...wk].sort((a, b) => hash(a.i + 1) - hash(b.i + 1)).forEach((w, r) => { w.delay = r * per; });
  // 모래: 사람 픽셀마다 모이는 순서(아래 → 위, 약간 무작위)
  if (ENTER === "sand") for (const w of wk) {
    const d = w.front.getContext("2d").getImageData(0, 0, SW, SH).data; w.px = [];
    for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) { const o = (y * SW + x) * 4; if (d[o + 3]) w.px.push([x, y, `rgb(${d[o]},${d[o + 1]},${d[o + 2]})`, 0.72 * (1 - y / SH) + 0.28 * hash(x * 31 + y * 7 + w.i)]); }
  }
  wk.sort((a, b) => a.y - b.y); // 뒷줄 먼저 그린다
  // 이름표: 사람 발밑(캔버스 좌표 → %), 자리에 서면 나타난다
  // 사람이 많아 간격이 좁으면 이름표를 위·아래 두 줄로 엇갈려 겹치지 않게 한다. 두 줄이면 뒷줄 이름은 머리 위, 앞줄 이름은 발밑
  const stag = rows === 1 && gap < 17, nmSize = Math.min(2.2, (((stag || rows === 2) ? gap * 2 : gap) * sc / hw) * 100 * 0.2).toFixed(2);
  wk.forEach((w, i) => {
    const d = document.createElement("div"); d.className = "nm"; d.textContent = w.name;
    const fy = w.back ? GY + w.y - SH - 1 : GY + w.y + 3;
    d.style.cssText = `left:${((w.x - offX) / visW) * 100}%;top:calc(${((fy - offY) / visH) * 100}% + ${stag && i % 2 ? 1.7 : 0}em);font-size:${nmSize}cqw`;
    if (w.back) d.classList.add("bk");
    el.appendChild(d); w.el = d;
  });
  const put = (g, im, x, foot, flip, a = 1, sy = 0) => {
    if (a <= 0) return; if (a < 1) g.globalAlpha = a;
    const X = Math.round(x), Y = Math.round(foot) - SH + 1 + sy, h = SH - sy, ww = SW + (sy > 2 ? 2 : 0);
    if (flip) { g.save(); g.scale(-1, 1); g.drawImage(im, -X - ww / 2, Y, ww, h); g.restore(); } else g.drawImage(im, X - ww / 2, Y, ww, h);
    if (a < 1) g.globalAlpha = 1;
  };
  const shadow = (g, x, gy, a = 1) => { g.fillStyle = `rgba(0,0,0,${0.2 * a})`; g.fillRect(Math.round(x) - 7, gy, 14, 2); };
  const CANOPY = ["#ff5a5a", "#ffd84a", "#5ad0ff", "#8aff8a", "#ff9ad8", "#ffffff"];
  const BEAM = opts.color || "160,220,255";
  const endT = Math.max(...wk.map((w) => w.delay + w.dur));
  return {
    n, offX, visW,
    // 모두 서서 이름표까지 뜨는 데 걸리는 시간(인트로 길이 계산용)
    end: AT + endT + 300 + 90 * n,
    draw(g, ms) {
      for (const w of wk) {
        const t = ms - AT - w.delay, r = Math.min(1, Math.max(0, t / w.dur)); if (t <= 0) continue;
        const gy = GY + w.y, stand = r >= 1 ? t - w.dur : -1, flip = !w.fromL;
        const sx = w.fromL ? offX - SW - 4 : W - offX + 4;
        let x = w.x, foot = gy, lift = 0;
        if (r < 1) {
          if (ENTER === "walk" || ENTER === "run" || ENTER === "march" || ENTER === "door") {
            const x0 = ENTER === "door" ? OX : sx, e = ENTER === "march" ? r : ENTER === "run" ? 1 - (1 - r) ** 3 : 1 - (1 - r) ** 2;
            x = Math.round(lerp(x0, w.x, e));
            const fps = ENTER === "run" ? 70 : ENTER === "march" ? 130 : 110, st = Math.floor((ENTER === "march" ? ms : ms + w.i * 37) / fps) % 4; lift = st % 2;
            const fl = ENTER === "door" ? w.x < OX : flip;
            const a = ENTER === "door" ? Math.min(1, r * 5) : 1;
            shadow(g, x, gy, a); put(g, w.walk[st], x, gy - lift, fl, a);
            if (ENTER === "run" && r < 0.85) { g.fillStyle = "rgba(220,200,170,.55)"; const b = fl ? 1 : -1; for (let k = 1; k <= 3; k++) if ((Math.floor(ms / 70) + k) % 3) g.fillRect(x + b * (4 + k * 3), gy - (k % 2), 2 - (k > 2), 1); }
          } else if (ENTER === "hop") {
            x = Math.round(lerp(sx, w.x, r)); lift = Math.round(Math.abs(Math.sin(r * Math.PI * 4)) * 8);
            shadow(g, x, gy, 1 - lift / 12); put(g, lift > 1 ? w.front : w.walk[1], x, gy - lift, flip);
          } else if (ENTER === "drop") {
            foot = lerp(offY - 4, gy, r * r); shadow(g, x, gy, r); put(g, w.front, x, foot, false);
          } else if (ENTER === "chute") {
            foot = lerp(offY - 6, gy, r); x = Math.round(w.x + Math.sin(r * Math.PI * 3 + w.i) * 4 * (1 - r));
            shadow(g, x, gy, r * 0.8);
            // 낙하산: 줄 → 사람 → 덮개(돔)
            const top = Math.round(foot) - SH - 9, col = CANOPY[w.i % CANOPY.length];
            g.fillStyle = "#e8e0d0"; for (let k = 0; k < 8; k++) { const f = k / 8; g.fillRect(Math.round(lerp(x - 7, x - 3, f)), top + 4 + k, 1, 1); g.fillRect(Math.round(lerp(x + 7, x + 3, f)), top + 4 + k, 1, 1); }
            put(g, w.front, x, foot, false);
            for (let yy = 0; yy < 5; yy++) { const hw = [4, 6, 7, 8, 8][yy]; g.fillStyle = col; g.fillRect(x - hw, top + yy, hw * 2 + 1, 1); }
            g.fillStyle = "#ffffff55"; g.fillRect(x - 5, top + 1, 4, 1);
            g.fillStyle = "#0002"; for (let k = -8; k <= 8; k += 4) g.fillRect(x + k, top + 3, 1, 2);
          } else if (ENTER === "rise") {
            const off = Math.round(SH * (1 - ease(r)));
            g.save(); g.beginPath(); g.rect(0, 0, W, gy + 1); g.clip(); put(g, w.front, x, gy + off, false); g.restore();
            g.fillStyle = "#6a4a2a"; for (let k = 0; k < 6; k++) { const s = hash(k + w.i * 9), fx = x - 6 + Math.round(s * 12), fy = gy - Math.round(Math.sin(Math.min(1, r * 1.6) * Math.PI) * (2 + s * 5)); if (r < 0.8) g.fillRect(fx, fy, 1, 1); }
            g.fillStyle = "#3a2a1a"; g.fillRect(x - 6, gy, 13, 1);
          } else if (ENTER === "beam") {
            const rv = Math.min(1, r * 1.35), cut = Math.round(SH * ease(rv));
            g.save(); g.beginPath(); g.rect(0, gy - SH + 1, W, cut); g.clip(); put(g, w.front, x, gy, false, 0.4 + 0.6 * rv); g.restore();
            if (rv < 1) { g.fillStyle = `rgba(${BEAM},.95)`; g.fillRect(x - 7, gy - SH + 1 + cut, 15, 1); }
          } else if (ENTER === "sand") {
            const gp = gy - SH + 1, x0 = x - SW / 2;
            for (const [px, py, c, th] of w.px) {
              if (th < r) { g.fillStyle = c; g.fillRect(x0 + px, gp + py, 1, 1); }
              else if (th < r + 0.3) { const f = (th - r) / 0.3; g.fillStyle = "#e8c88a"; g.fillRect(Math.round(x0 + px + (hash(px * 7 + py) - 0.5) * 10 * f), Math.round(gp + py + f * (gy - gp - py)), 1, 1); }
            }
            shadow(g, x, gy, r);
          } else if (ENTER === "pop") {
            const e = ease(r), s = 0.45 + 0.55 * Math.min(1, r * 1.6);
            x = Math.round(lerp(OX, w.x, r)); foot = lerp(OY, gy, e) - Math.sin(r * Math.PI) * 20;
            shadow(g, x, gy, r);
            const im = w.front, ww = Math.round(SW * s), hh = Math.round(SH * s);
            g.drawImage(im, x - Math.round(ww / 2), Math.round(foot) - hh + 1, ww, hh);
            if (r < 0.3) { g.fillStyle = `rgba(255,240,180,${1 - r / 0.3})`; for (let k = 0; k < 6; k++) { const a = k * 1.047 + w.i; g.fillRect(Math.round(OX + Math.cos(a) * r * 30), Math.round(OY + Math.sin(a) * r * 20), 1, 1); } }
          }
        } else {
          // 선 다음: 착지 연출 + 자세
          let sq = 0;
          if (ENTER === "drop" && stand < 160) sq = 3;
          if (ENTER === "chute" && stand < 500) { // 낙하산이 옆으로 접히며 사라짐
            const f = stand / 500, col = CANOPY[w.i % CANOPY.length]; g.globalAlpha = 1 - f;
            g.fillStyle = col; g.fillRect(Math.round(x + 4 + f * 8), Math.round(gy - SH - 4 + f * (SH + 2)), 12, 2 + Math.round(f * 1));
            g.globalAlpha = 1;
          }
          if (POSE === "bow" && stand > 250 && stand < 950) sq = Math.round(Math.sin(((stand - 250) / 700) * Math.PI) * 3);
          if (POSE === "cheer") lift = Math.max(0, Math.round(Math.sin(ms / 170 + w.i * 0.9) * 3));
          else if (POSE === "hop") lift = ms > AT + endT + 500 && Math.floor(ms / 260 + w.x) % 6 === 0 ? 1 : 0;
          shadow(g, x, gy); put(g, w.front, x, gy - lift, false, 1, sq);
          if (ENTER === "drop" && stand < 360) { g.fillStyle = `rgba(230,220,200,${1 - stand / 360})`; for (const s of [-1, 1]) for (let k = 0; k < 3; k++) g.fillRect(x + s * (6 + Math.round(stand / 40) + k * 2), gy - k, 1, 1); }
          if (ENTER === "beam" && stand < 600) { g.save(); g.globalCompositeOperation = "lighter"; g.fillStyle = `rgba(${BEAM},${0.5 * (1 - stand / 600)})`; g.fillRect(x - 6, 0, 13, gy); g.restore(); }
          if (!w.el.classList.contains("on")) w.el.classList.add("on");
        }
        if (ENTER === "beam" && r < 1) { // 빛기둥: 위에서 내려와 사람 자리를 감싼다
          const a = Math.min(1, r * 3); g.save(); g.globalCompositeOperation = "lighter";
          g.fillStyle = `rgba(${BEAM},${0.42 * a})`; g.fillRect(x - 6, 0, 13, gy); g.fillStyle = `rgba(${BEAM},${0.5 * a})`; g.fillRect(x - 2, 0, 5, gy);
          g.fillStyle = `rgba(${BEAM},${0.6 * a})`; g.fillRect(x - 8, gy - 1, 17, 2); g.restore();
        }
        // (선택) 사람마다 드는 소품: 장면의 prop(g, p)가 사람 위에 그린다
        opts.prop?.(g, { x, foot: (r < 1 ? foot : gy) - lift, ms, r, fromL: w.fromL, i: w.i, n, cx: CX, stand });
      }
    },
  };
}

// ── 장면(배경 애니메이션) ──
// 장면 함수: (ctx) => ({ back(g, ms), front?(g, ms), cast?: { ground, at, walk, from }, title?: { … }, dur? })
//   ctx = { W, H, rnd() }. back은 사람 뒤(하늘·땅·소품), front는 사람 앞(떨어지는 잎·빛).
//   cast/title/dur을 돌려주면 장면이 정한 기본값으로 쓰이고, defineIntro의 데이터가 그 위를 덮는다.
export const SCENES = {
  // [사계절 나무] 봄에 제목 → 나무가 사계절을 돈다 → 겨울밤 불이 켜지면 수상자 입장
  seasons() {
    const S = [
      { sky: [[255, 196, 214], [255, 236, 220]], leaf: ["#c9567f", "#ff94bd", "#ffd3e4"], fall: "#ffd0e2", ground: ["#7fbf6a", "#5f9f50"] }, // 봄
      { sky: [[110, 190, 255], [200, 236, 255]], leaf: ["#2b6332", "#4a9a45", "#8ccc5c"], fall: null, ground: ["#4f9f48", "#3c8038"] },        // 여름
      { sky: [[255, 150, 90], [255, 214, 150]], leaf: ["#9a3a1c", "#dc6a28", "#f6b446"], fall: "#e8862e", ground: ["#a8884a", "#8a6c38"] },    // 가을
      { sky: [[40, 44, 90], [96, 102, 160]], leaf: ["#8c9cbc", "#d4def0", "#ffffff"], fall: "#ffffff", ground: ["#e8eef8", "#c8d2e6"] },      // 겨울
    ];
    // 0~TITLE: 첫 장면(봄)에 프로젝트명·상 이름 → 사계절 SEASON → 불빛 → (TITLE+SEASON+700-2000)부터 수상자 입장
    const GY = 84, TX = 134, TITLE = 2200, SEASON = 3000;
    // 수관: 둥근 덩어리 여러 개를 겹쳐 한 번만 계산 → 픽셀마다 톤·교체 순서
    let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const clumps = [[0, 34, 15], [-13, 39, 11], [13, 39, 11], [-8, 25, 10], [8, 24, 11], [0, 17, 9], [-19, 45, 8], [19, 45, 8], [-3, 46, 10], [10, 49, 7], [-11, 50, 7]];
    const leaves = [], seen = new Set();
    for (let ci = clumps.length - 1; ci >= 0; ci--) {
      const [cx, cy, r] = clumps[ci];
      for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
        const d = Math.hypot(x, y * 1.1) + rnd() * 1.6; if (d > r) continue;
        const X = TX + cx + x, Y = cy + y, key = X * 1000 + Y; if (seen.has(key)) continue; seen.add(key);
        const lit = (-x * 0.6 - y) / r, edge = d / r;
        let tone = lit > 0.45 ? 2 : lit < -0.35 || (edge > 0.82 && y > 0) ? 0 : 1;
        if (rnd() < 0.08) tone = Math.max(0, tone - 1);
        leaves.push([X, Y, tone, rnd()]);
      }
    }
    const bulbs = leaves.filter((p, i) => i % 23 === 0 && p[2] !== 0).slice(0, 26);
    const parts = []; for (let i = 0; i < 60; i++) parts.push([(i * 37) % W, (i * 53) % H, 0.6 + (i % 5) * 0.2, i]);
    const tufts = []; for (let i = 0; i < 26; i++) tufts.push([(i * 29 + 5) % W, GY + 3 + ((i * 7) % 18)]);
    let si = 0, k = 0, a = S[0], b = S[0], cur = S[0];
    return {
      cast: { ground: GY, at: TITLE + SEASON + 700 - 2000, walk: 1500, from: "sides" },
      back(g, ms) {
        const f = Math.min(Math.max(0, ms - TITLE), SEASON) / SEASON * 3.999;
        si = Math.floor(f); k = ease((f - si) * 2 - 1); a = S[si]; b = S[Math.min(3, si + 1)]; cur = k > 0.5 ? b : a;
        // 하늘
        const sk = g.createLinearGradient(0, 0, 0, GY);
        sk.addColorStop(0, mix(a.sky[0], b.sky[0], k)); sk.addColorStop(1, mix(a.sky[1], b.sky[1], k));
        g.fillStyle = sk; g.fillRect(0, 0, W, H);
        if (si === 3) { g.fillStyle = "#fff8d0"; for (let i = 0; i < 14; i++) if ((i + Math.floor(ms / 300)) % 5) g.fillRect((i * 41) % W, (i * 17) % 40, 1, 1); }
        // 땅(잔디 결)
        g.fillStyle = cur.ground[0]; g.fillRect(0, GY, W, H - GY);
        g.fillStyle = cur.ground[1]; g.fillRect(0, GY, W, 1); for (const [x, y] of tufts) { g.fillRect(x, y, 1, 1); g.fillRect(x + 2, y, 1, 1); g.fillRect(x + 1, y - 1, 1, 1); }
        // 나무 그림자 + 줄기(땅에서 올라와 뿌리가 퍼짐)
        g.fillStyle = "#0002"; g.fillRect(TX - 22, GY + 1, 44, 2); g.fillRect(TX - 15, GY + 3, 30, 1);
        g.fillStyle = "#5e3c22"; g.fillRect(TX - 3, 46, 7, GY - 46); g.fillRect(TX - 5, GY - 4, 11, 4); g.fillRect(TX - 7, GY - 1, 15, 1);
        g.fillRect(TX - 9, 48, 7, 2); g.fillRect(TX - 10, 46, 2, 3); g.fillRect(TX + 4, 44, 7, 2); g.fillRect(TX + 10, 42, 2, 3);
        g.fillStyle = "#3e2614"; g.fillRect(TX + 2, 46, 2, GY - 46); g.fillRect(TX + 4, GY - 3, 2, 3);
        g.fillStyle = "#7a5232"; g.fillRect(TX - 2, 52, 1, 6); g.fillRect(TX - 1, 66, 1, 5);
        // 잎: 픽셀마다 교체 순서가 달라 계절이 번지듯 바뀐다
        for (const [x, y, t, r] of leaves) { g.fillStyle = (r < k ? b : a).leaf[t]; g.fillRect(x, y, 1, 1); }
      },
      front(g, ms) {
        // 떨어지는 것
        const fc = cur.fall;
        if (fc) { g.fillStyle = fc; for (const [px, py, v, i] of parts) { const y = (py + ms * 0.02 * v) % H, x = (px + Math.sin(ms / 400 + i) * 4 - ms * 0.008 * v + W) % W; g.fillRect(Math.round(x), Math.round(y), si === 3 ? 1 : 2, 1); } }
        // 마지막: 따뜻한 불빛 + 전구
        if (ms > TITLE + SEASON) {
          const t = ease((ms - TITLE - SEASON) / 700);
          g.fillStyle = `rgba(255,190,90,${0.22 * t})`; g.fillRect(0, 0, W, H);
          const LC = ["#ffd84a", "#ff6a7a", "#7fe0ff", "#9aff8a"];
          bulbs.forEach(([x, y], i) => { if (i / bulbs.length > t) return; g.fillStyle = LC[(i + Math.floor(ms / 250)) % 4]; g.fillRect(x, y, 2, 2); });
        }
      },
    };
  },

  // [새해 첫 해] 새벽 산등성이 → 해가 떠오르며 하늘이 밝아지고 빛줄기가 퍼진다 → 햇살 속으로 수상자 입장
  sunrise() {
    const GY = 86, SUN_X = 96, RISE0 = 900, RISE = 3200;
    let seed = 3; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    // 산 능선 3겹(멀수록 옅게)
    const ridge = (base, amp, fq, ph) => Array.from({ length: W }, (_, x) => Math.round(base - amp * (0.55 * Math.sin(x * fq + ph) + 0.3 * Math.sin(x * fq * 2.3 + ph * 1.7) + 0.15 * Math.sin(x * fq * 5.1))));
    const R = [ridge(66, 9, 0.035, 1.2), ridge(74, 7, 0.05, 2.6), ridge(80, 4, 0.08, 0.4)];
    const stars = Array.from({ length: 40 }, () => [Math.floor(rnd() * W), Math.floor(rnd() * 50), rnd()]);
    const birds = [[30, 50, 0], [44, 46, 1.3], [52, 53, 2.1]];
    const SKY = [[[16, 20, 54], [60, 44, 96]], [[255, 140, 110], [255, 214, 150]], [[120, 190, 255], [255, 236, 200]]];
    let k = 0;
    return {
      cast: { ground: GY, at: RISE0 + RISE - 600, walk: 1500, from: "sides" },
      title: { color: "#fffaf0", shadow: "#5a2a10", glow: "#ffb07088" },
      back(g, ms) {
        k = ease((ms - RISE0) / RISE);
        const p = k < 0.5 ? k * 2 : (k - 0.5) * 2, A = SKY[k < 0.5 ? 0 : 1], B = SKY[k < 0.5 ? 1 : 2];
        const sk = g.createLinearGradient(0, 0, 0, GY); sk.addColorStop(0, mix(A[0], B[0], p)); sk.addColorStop(1, mix(A[1], B[1], p));
        g.fillStyle = sk; g.fillRect(0, 0, W, H);
        // 별은 해가 뜰수록 사라진다
        for (const [x, y, r] of stars) if (r > k * 1.4) { g.fillStyle = `rgba(255,250,220,${(1 - k * 1.6) * (0.5 + 0.5 * Math.sin(ms / 300 + r * 9))})`; g.fillRect(x, y, 1, 1); }
        // 해: 능선 뒤에서 떠오름 + 빛줄기(회전하는 방사선)
        const sy = Math.round(lerp(86, 52, k)), sr = 11;
        g.globalCompositeOperation = "lighter";
        for (let i = 0; i < 12; i++) {
          const an = i / 12 * 6.283 + ms / 4000, a2 = an + 0.12;
          g.fillStyle = `rgba(255,220,150,${0.10 * k})`; g.beginPath(); g.moveTo(SUN_X, sy); g.lineTo(SUN_X + Math.cos(an) * 160, sy + Math.sin(an) * 160); g.lineTo(SUN_X + Math.cos(a2) * 160, sy + Math.sin(a2) * 160); g.closePath(); g.fill();
        }
        const halo = g.createRadialGradient(SUN_X, sy, 0, SUN_X, sy, 46); halo.addColorStop(0, `rgba(255,230,170,${0.5 * Math.max(0.2, k)})`); halo.addColorStop(1, "rgba(255,230,170,0)");
        g.fillStyle = halo; g.fillRect(SUN_X - 46, sy - 46, 92, 92);
        g.globalCompositeOperation = "source-over";
        // 해 원반: 가운데가 가장 밝은 3톤(픽셀마다 거리로 톤을 고름)
        for (let y = -sr; y <= sr; y++) for (let x = -sr; x <= sr; x++) { const d = Math.hypot(x + 0.5, y + 0.5) / sr; if (d > 1) continue; g.fillStyle = d < 0.45 ? "#fffbe0" : d < 0.78 ? "#ffe48a" : "#ffb84e"; g.fillRect(SUN_X + x, sy + y, 1, 1); }
        // 능선(먼 산 → 가까운 산), 해가 뜨면 테두리에 빛
        const RC = [["#3a2f62", "#a07aa8"], ["#2a2350", "#7a5a88"], ["#1a1638", "#4a3a62"]];
        R.forEach((r, i) => { g.fillStyle = mix([...hexRGB(RC[i][0])], [...hexRGB(RC[i][1])], k * 0.6); for (let x = 0; x < W; x++) g.fillRect(x, r[x], 1, GY - r[x]); g.fillStyle = `rgba(255,200,140,${0.5 * k})`; for (let x = 0; x < W; x++) g.fillRect(x, r[x], 1, 1); });
        // 땅: 눈 덮인 언덕(해가 뜨면 분홍빛)
        g.fillStyle = mix([200, 210, 235], [255, 232, 220], k); g.fillRect(0, GY, W, H - GY);
        g.fillStyle = mix([160, 172, 210], [240, 200, 190], k); g.fillRect(0, GY, W, 1); for (let i = 0; i < 24; i++) g.fillRect((i * 37 + 11) % W, GY + 4 + ((i * 7) % 16), 2, 1);
        // 새 떼
        if (k > 0.45) { g.fillStyle = "#3a2f52"; for (const [bx, by, ph] of birds) { const x = Math.round((bx + ms * 0.01) % (W + 20)) - 10, y = by + Math.round(Math.sin(ms / 300 + ph) * 2), f = Math.floor(ms / 180 + ph) % 2; g.fillRect(x - 2, y - f, 2, 1); g.fillRect(x + 1, y - f, 2, 1); g.fillRect(x, y, 1, 1); } }
      },
      front(g) {
        // 햇살이 사람들 위로 살짝 번짐
        if (k > 0.6) { g.fillStyle = `rgba(255,200,140,${0.12 * (k - 0.6) / 0.4})`; g.fillRect(0, 0, W, H); }
      },
    };
  },
  // 2026 프로젝트별 공로상 1~5 장면(awardscenes1.js)
  ...AWARD_SCENES_1,

  // 2026 프로젝트별 공로상 장면(awardscenes.js)
  ...AWARD_SCENES,

  // 2026 프로젝트별 공로상 11~15 장면(awardscenes2.js)
  ...AWARD_SCENES_2,

  // v3 엑셀: 10 가장 먼 출장 · 15 교두보를 세운 사람들(U NAD)
  ...SCENE_FARTRIP,
  ...SCENE_BRIDGEHEAD,
};
const hexRGB = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

// ── 템플릿: 장면 + 타이틀 + 수상자 → 인트로 1개 ──
export function defineIntro(spec) {
  return {
    label: spec.label,
    preview: spec.preview, // 미리보기(?intro=키, introlab.html)용 상 이름·프로젝트명·수상자 이름
    play(host, sh, start) {
      return new Promise((done) => {
        const el = overlay(host), cv = el.querySelector("canvas"), g = cv.getContext("2d");
        g.imageSmoothingEnabled = false;
        const scene = SCENES[spec.scene]({ W, H });
        const cast = castWalk(el, host, sh, { ...scene.cast, ...spec.cast, prop: scene.prop });
        const title = titleCard(el, sh, { ...scene.title, ...spec.title, fallback: spec.fallbackTitle });
        const DUR = spec.dur ?? scene.dur ?? cast.end;
        let fin = false, T0 = Infinity; // start가 끝나야 시계가 돈다(그 전엔 첫 장면에 멈춤)
        Promise.resolve(start).then(() => { T0 = performance.now(); });
        const frame = (now) => {
          const ms = Math.min(Math.max(0, now - T0), DUR + 100000);
          if (now >= T0) title(ms);
          scene.back(g, ms);
          cast.draw(g, ms);
          scene.front?.(g, ms);
          // 끝나면 마지막 장면을 그대로 고정(움직이는 장식은 계속). 다음 단계에서 closeIntro()로 걷는다.
          if (ms >= DUR && !fin) { fin = true; done(); }
          if (el.isConnected) requestAnimationFrame(frame);
        };
        requestAnimationFrame(frame);
      });
    },
  };
}

// ── 인트로 목록(관리자 드롭다운) — 새 인트로는 여기에 한 줄 추가 ──
export const INTROS = {
  // ── 2026 프로젝트별 공로상(엑셀 2026 탭 번호) ──
  cinema: defineIntro({ label: "1 우리의 첫 상영작 — 극장 카운트다운·무대인사", scene: "cinema", cast: { enter: "walk", pose: "bow" }, fallbackTitle: "우리의 첫 상영작",
    preview: { no: 1, title: "우리의 첫 상영작", sub: "CGV 채널 운영", names: ["오현", "김민영", "이지원", "조혜은"] } }),
  umbrella: defineIntro({ label: "2 서로의 우산이 된 두 사람 — 빗속 두 우산", scene: "umbrella", fallbackTitle: "서로의 우산이 된 두 사람",
    preview: { no: 2, title: "서로의 우산이 된 두 사람", sub: "신한은행 SOL 인도네시아 앱 개편", names: ["윤기욱", "구수영"] } }),
  lanterns: defineIntro({ label: "3 믿음을 남긴 사람들 — 밤마다 켜는 등불", scene: "lanterns", cast: { enter: "beam", color: "255,210,140" }, fallbackTitle: "믿음을 남긴 사람들",
    preview: { no: 3, title: "믿음을 남긴 사람들", sub: "2026년 KB손해보험 운영", names: ["이유주", "오사랑", "박희준"] } }),
  blocks: defineIntro({ label: "4 차곡차곡, 완성의 힘 — 한 칸씩 쌓는 화면", scene: "blocks", cast: { enter: "drop" }, fallbackTitle: "차곡차곡, 완성의 힘",
    preview: { no: 4, title: "차곡차곡, 완성의 힘", sub: "미래에셋증권 모바일웹 리뉴얼 개발", names: ["양정민", "박수지", "왕혜민", "허세광"] } }),
  citymap: defineIntro({ label: "5 지도 그리다 도시를 지었네 — 지도에서 도시로", scene: "citymap", cast: { enter: "hop" }, fallbackTitle: "지도 그리다 도시를 지었네",
    preview: { no: 5, title: "지도 그리다 도시를 지었네", sub: "케이뱅크 SPA 채널개편", names: ["황혜신", "이범진", "조규영", "김대환", "고유진", "백은숙", "강한구"] } }),
  warmth: defineIntro({ label: "6 온기를 건네는 사람 — 언 로봇에 온기", scene: "warmth", fallbackTitle: "온기를 건네는 사람",
    preview: { no: 6, title: "온기를 건네는 사람", sub: "KB스타뱅킹 sLLM 자연어 기반 AI 서비스 구축", names: ["성나혜"] } }),
  sandtower: defineIntro({ label: "7 모래가 빌딩이 되기까지 — 모래알이 빌딩으로", scene: "sandtower", cast: { enter: "sand" }, fallbackTitle: "모래가 빌딩이 되기까지",
    preview: { no: 7, title: "모래가 빌딩이 되기까지", sub: "2026년 KB국민은행 UX 연간운영", names: ["정수경", "김여진", "장다현", "최명신", "김수정", "이유미", "박수아", "이래영", "최세열", "김승권", "김수호"] } }),
  // 8 케이뱅크(기존 인트로)
  together: defineIntro({ label: "8 오래, 곁에 있어 주어서 — 사계절 나무", scene: "seasons", fallbackTitle: "오래, 곁에 있어 주어서",
    preview: { no: 8, title: "오래, 곁에 있어 주어서", sub: "2026 케이뱅크 연간운영", names: ["서성원", "안준상", "최관영", "장명수", "김민정"] } }),
  hammer: defineIntro({ label: "9 망치질 만렙 — 무너진 벽, 다시 쌓기", scene: "hammer", cast: { enter: "run", pose: "cheer" }, fallbackTitle: "망치질 만렙",
    preview: { no: 9, title: "망치질 만렙", sub: "현진시닝 통합장례 서비스 인프라 구축", names: ["김강석", "박진우", "최철원", "조윤서", "최용찬", "김영조", "김해욱"] } }),
  fartrip: defineIntro({ label: "10 가장 먼 출장 — 화면 너머 서울·베트남", scene: "fartrip", cast: { enter: "beam", color: "150,215,255" }, fallbackTitle: "가장 먼 출장",
    preview: { no: 10, title: "가장 먼 출장", sub: "신한은행 베트남 기업인터넷뱅킹 구축", names: ["조성환", "주상창", "박제경", "노수빈", "배혜지", "조안나"] } }),
  voyage: defineIntro({ label: "11 어쩌다 항해사 — 별 항로와 큰 배", scene: "voyage", cast: { enter: "march" }, fallbackTitle: "어쩌다 항해사",
    preview: { no: 11, title: "어쩌다 항해사", sub: "KB국민은행 코어현대화뱅킹 구축", names: ["이희업", "양종식", "박민수", "박준영", "이재연", "이성남", "김수연", "남희숙", "신상현", "김태호", "이호성"] } }),
  happyend: defineIntro({ label: "12 해피엔딩 예약 — 번개 네 번 뒤 무지개", scene: "happyend", cast: { enter: "walk", pose: "cheer" }, fallbackTitle: "해피엔딩 예약",
    preview: { no: 12, title: "해피엔딩 예약", sub: "케이뱅크 여신시스템 구축", names: ["천정열", "정영제", "김정경", "이진영", "강한구"] } }),
  opendoor: defineIntro({ label: "13 오늘, 문을 엽니다 — 리본 끊고 열리는 문", scene: "opendoor", cast: { enter: "door", origin: { x: 96, y: 83 } }, fallbackTitle: "오늘, 문을 엽니다",
    preview: { no: 13, title: "오늘, 문을 엽니다", sub: "케이뱅크 기업뱅킹 고도화", names: ["김범석", "김승환", "송지오", "김영경", "이효민", "최정욱", "남승헌"] } }),
  storybook: defineIntro({ label: "14 다시 피어날 이야기 — 책에서 다시 피는 꽃", scene: "storybook", cast: { enter: "pop" }, fallbackTitle: "다시 피어날 이야기",
    preview: { no: 14, title: "다시 피어날 이야기", sub: "넥스트랩", names: ["김은서", "최민우", "송규호"] } }),
  bridgehead: defineIntro({ label: "15 교두보를 세운 사람들 — 낯선 땅에 첫발", scene: "bridgehead", cast: { enter: "chute" }, fallbackTitle: "교두보를 세운 사람들",
    preview: { no: 15, title: "교두보를 세운 사람들", sub: "U NAD", names: ["박진우", "정승훈", "임형조"] } }),
  thaw: defineIntro({ label: "16 언 땅을 깨우는 햇살 — 눈 녹고 새싹·숲", scene: "thaw", cast: { enter: "rise" }, fallbackTitle: "언 땅을 깨우는 햇살",
    preview: { no: 16, title: "언 땅을 깨우는 햇살", sub: "세이프유", names: ["한아름", "김홍규", "정승일", "조용준", "오정훈", "이동현", "최유림", "김해욱", "이강록", "이정환", "김주리", "김지현", "염정호", "김양희", "유준하"] } }),
  // 템플릿 예시: 장면만 바꾸고 타이틀·수상자 등장은 그대로
  sunrise: defineIntro({ label: "새해 첫 해 — 해돋이 (예시)", scene: "sunrise", fallbackTitle: "새해 첫 해처럼" }),
};
export function closeIntro() {
  document.querySelectorAll(".intro").forEach((el) => { el.classList.remove("on"); setTimeout(() => el.remove(), 380); });
}
export const playIntro = (key, sh, start, host = document.querySelector("#show")) => (INTROS[key] ? INTROS[key].play(host, sh, start) : Promise.resolve());
