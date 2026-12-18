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
import { ALL, styleOf } from "./joinform.js";
import { AWARD_SCENES_1 } from "./awardscenes1.js";
import { AWARD_SCENES } from "./awardscenes.js";
import { AWARD_SCENES_2 } from "./awardscenes2.js";
import { SCENE_FARTRIP } from "./scene_fartrip.js";
import { SCENE_BRIDGEHEAD } from "./scene_bridgehead.js";
import { SCENE_BACKSTAGE } from "./scene_backstage.js";
import { SCENE_FUN } from "./scene_fun.js";
import { SCENE_CRUSH } from "./scene_crush.js";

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
    /* ⭐ 특별상(storyCard): 장면 문구 한 줄 / 마지막 공개(상 이름 + 수상자) */
    .intro .it.cap { font-size: 3.7cqw; line-height: 1.45; padding: 8cqh 7cqw 12cqh; color: #fff; word-break: keep-all; white-space: pre-line; }
    .intro .it.rev { padding-top: 3.5cqh; } .intro .it.rev .pj { margin-bottom: .2em; }
    .intro .it.rev .wn { display: block; margin-top: .2em; font-size: .56em; color: #ffd84a; opacity: 0; transform: translateY(.4em); transition: opacity .5s .5s, transform .5s .5s; }
    .intro .it.rev.t3 .wn { opacity: 1; transform: none; }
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

// ── ⭐ 특별상 글자: ① 상 이름 → ② 장면마다 문구 한 줄(메뉴 '문구'의 줄 순서) → ③ 수상자와 상 이름 공개 ──
// opts: { titleOut(상 이름이 사라지는 ms), beats([문구1 ms, 문구2 ms, …]), reveal(수상자 입장 ms), card(공개 글자 ms, 기본 reveal + 500), chip(기본 "특별상"), lines(미리보기 문구),
//         captions(false면 문구 없이 '특별상'·상 이름을 처음부터 끝까지 위에 고정하고, 공개 때 수상자 줄만 그 아래에 나타난다) }
// 문구 줄이 장면 수보다 많으면 남는 줄은 마지막 장면에 이어 붙인다.
export function storyCard(el, sh, opts = {}) {
  const tx = el.querySelector(".it");
  if (opts.color) tx.style.setProperty("--tc", opts.color);
  if (opts.shadow) tx.style.setProperty("--ts", opts.shadow);
  if (opts.glow) tx.style.setProperty("--tg", opts.glow);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const aw = esc(sh?.title || opts.fallback || ""), chip = esc(opts.chip ?? "특별상");
  const lines = String(sh?.desc || opts.lines || "").split("\n").map((l) => l.trim()).filter(Boolean);
  // 두 줄로 꺾을 자리: 가운데에 가까운 띄어쓰기, 쉼표·연결 어미(~라, ~러, ~면 …) 뒤를 고르고 붙어 있어야 할 말(~과·와·의 뒤, ~에 대한) 사이는 피한다
  const brk = (s) => {
    const ch = [...s]; if (ch.length <= 18) return s;
    let best = -1, bs = 1e9;
    ch.forEach((c, i) => { if (c !== " " || i < 4 || i > ch.length - 5) return; const p = ch[i - 1];
      const sc = Math.abs(i - ch.length / 2) - (p === "," ? 6 : "는은라러면며고서에로니".includes(p) ? 4 : 0) + ("과와의".includes(p) ? 4 : 0) + (/^(대한|대해|관한|위한|따라)/.test(ch.slice(i + 1, i + 3).join("")) ? 8 : 0);
      if (sc < bs) { bs = sc; best = i; } });
    return best < 0 ? s : ch.slice(0, best).join("") + "\n" + ch.slice(best + 1).join("");
  };
  const beats = opts.beats || [], caps = beats.map((_, i) => brk((i < beats.length - 1 ? lines[i] : lines.slice(i).join(" ")) || ""));
  const who = (sh?.people || []).filter((id) => ALL[id]).map((id) => `${ALL[id].name}${ALL[id].rank ? " " + ALL[id].rank : ""}`).join(" · ");
  const T_OUT = opts.titleOut ?? 2600, CARD = () => (opts.rv ? opts.rv() : opts.reveal ?? 99999) + (opts.cardDelay ?? 500);
  const CAP = opts.captions !== false;
  const keyAt = (ms) => { if (ms >= CARD()) return "r"; if (!CAP || ms < T_OUT) return "t"; let k = ""; beats.forEach((b, i) => { if (ms >= b && caps[i]) k = "c" + i; }); return k; };
  const full = `<span class="pj">${chip}</span><span class="aw">${aw}</span>${who ? `<span class="wn">${esc(who)}</span>` : ""}`;
  const html = (k) => (k === "t" ? (CAP ? `<span class="pj">${chip}</span><span class="aw">${aw}</span>` : full) : k === "r" ? full : k ? esc(caps[+k.slice(1)]) : "");
  let cur = null, swap = 0;
  return (ms) => {
    const k = keyAt(ms); if (k === cur) return;
    if (!CAP && k === "r" && cur === "t") { cur = k; tx.classList.add("t3"); return; } // 상 이름은 그대로, 수상자 줄만
    if (!CAP && k === "t" && cur === "r") { cur = k; tx.classList.remove("t3"); return; } // 공개 되돌리기
    const first = cur === null; cur = k; clearTimeout(swap);
    tx.classList.remove("on", "t2");
    swap = setTimeout(() => {
      tx.className = "it" + (k.startsWith("c") ? " cap" : k === "r" || !CAP ? " rev" : ""); tx.innerHTML = html(k);
      if (!k) return;
      requestAnimationFrame(() => { tx.classList.add("on"); if (!k.startsWith("c")) setTimeout(() => tx.classList.add("t2", ...(k === "r" ? ["t3"] : [])), k === "t" ? 900 : 250); else tx.classList.add("t2"); });
    }, first ? 0 : 320);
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
  let AT = opts.at ?? 0; // 특별상은 공개 버튼을 누를 때 정해진다(setAt)
  const GY = opts.ground ?? 84, WALKD = opts.walk ?? 1500, CX = opts.cx ?? 96, STG = opts.stagger ?? 6;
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
    const st = styleOf(id); // 광장에서 바꾼 옷(서버 저장분)을 그대로
    const org = opts.originOf?.(x, back ? 0 : rows === 2 ? 12 : 0); // (선택) 사람마다 튀어나오는 자리(pop)
    return { front: spriteCanvas(st), walk: [0, 1, 2, 3].map((s) => spriteCanvas(st, 2, s)), i, id,
      x, y: back ? 0 : rows === 2 ? 12 : 0, back, fromL, name: ALL[id].name, dur: WALKD, delay: 0, ox: org?.x, oy: org?.y };
  });
  // 입장 순서(지연)와 한 사람 입장 시간
  const per = Math.min(170, 1300 / Math.max(1, n));
  if (ENTER === "walk" || ENTER === "run" || ENTER === "hop") wk.forEach((w) => { w.delay = (from === "sides" ? Math.abs(w.x - CX) : w.fromL ? W - w.x : w.x) * STG; });
  else if (ENTER === "march") {
    // 같은 속도로 한 줄: 먼 자리(앞사람)부터 출발, 앞사람과 14px 간격
    const sx = (w) => (w.fromL ? offX - SW - 4 : W - offX + 4), v = (visW + SW) / WALKD;
    [...wk].sort((a, b) => (a.fromL ? b.x - a.x : a.x - b.x)).forEach((w, r) => { w.delay = (r * 14) / v; w.dur = Math.abs(w.x - sx(w)) / v; });
  } else if (ENTER === "pop" && opts.popGap) {
    [...wk].sort((a, b) => a.x - b.x).forEach((w, r) => { w.delay = r * opts.popGap; });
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
    // 발밑 이름표가 화면 아래로 넘치면(사람이 많아 두 줄로 엇갈리거나 땅이 낮은 장면: 항해사 11명·햇살 15명) 넘친 만큼만 위로 당긴다. 엇갈린 두 줄은 간격(1.7em) 그대로
    const tp = ((fy - offY) / visH) * 100, odd = stag && i % 2;
    d.style.cssText = `left:${((w.x - offX) / visW) * 100}%;top:${w.back ? `${tp}%` : `min(calc(${tp}% + ${odd ? 1.7 : 0}em), calc(100% - ${odd || !stag ? 1.9 : 3.6}em))`};font-size:${nmSize}cqw`;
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
  opts.onSlots?.(wk.map((w) => ({ x: w.x, y: w.y, delay: w.delay, i: w.i, back: w.back }))); // (선택) 장면이 사람 자리·순서를 알아야 할 때(예: 사람마다 꽃 한 송이)
  return {
    n, offX, visW,
    // 모두 서서 이름표까지 뜨는 데 걸리는 시간(인트로 길이 계산용)
    get end() { return AT + endT + 300 + 90 * n; },
    setAt(v) { AT = v; },
    draw(g, ms) {
      for (const w of wk) {
        const t = ms - AT - w.delay, r = Math.min(1, Math.max(0, t / w.dur)); if (t <= 0) { if (w.el.classList.contains("on")) w.el.classList.remove("on"); continue; }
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
            const ox = w.ox ?? OX, oy = w.oy ?? OY;
            x = Math.round(lerp(ox, w.x, r)); foot = lerp(oy, gy, e) - Math.sin(r * Math.PI) * 20;
            shadow(g, x, gy, r);
            const im = w.front, ww = Math.round(SW * s), hh = Math.round(SH * s);
            g.drawImage(im, x - Math.round(ww / 2), Math.round(foot) - hh + 1, ww, hh);
            if (r < 0.3) { g.fillStyle = `rgba(255,240,180,${1 - r / 0.3})`; for (let k = 0; k < 6; k++) { const a = k * 1.047 + w.i; g.fillRect(Math.round(ox + Math.cos(a) * r * 30), Math.round(oy + Math.sin(a) * r * 20), 1, 1); } }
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
    // 같은 자리의 큰 나무 한 그루(굵은 줄기·갈라지는 가지·덩어리마다 빛과 그늘이 있는 수관) + 먼 언덕의 집 두 채 + 나무 곁 벤치
    // 봄(분홍 꽃, 꽃잎이 날림·제목) → 여름(짙은 초록, 해·구름) → 가을(바깥 잎부터 물들고 떨어져 발밑에 쌓임)
    // → 겨울밤(잎이 다 지고 맨가지에 눈이 쌓임, 달·별·눈) → 가지에 건 전구 줄을 따라 불씨가 달려가며 하나씩 켜지고 집 창에도 불 → 수상자 입장
    const GY = 84, TX = 96;
    const SW1 = [2200, 2550], SW2 = [3050, 3450], SW3 = [3900, 4500], LIT = 4750, LITD = 760, BLOOM = LIT + LITD;
    const cl = (t) => (t < 0 ? 0 : t > 1 ? 1 : t), mixA = (a, b, t) => a.map((v, i) => lerp(v, b[i], t)), rgb = (c) => `rgb(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])})`;
    const light = (g, fn) => { g.globalCompositeOperation = "lighter"; fn(); g.globalCompositeOperation = "source-over"; };
    const P = (g, c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
    let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const hsh = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
    // 계절 팔레트: 0 봄 · 1 여름 · 2 가을 · 3 겨울밤
    const S = [
      { sky: [[150, 200, 240], [255, 214, 226], [255, 240, 228]], far: [176, 208, 172], near: [126, 186, 110], gr: [[132, 198, 100], [104, 168, 82]], leaf: [[184, 70, 122], [230, 122, 168], [255, 178, 207], [255, 236, 242]] },
      { sky: [[66, 146, 232], [136, 200, 250], [214, 240, 255]], far: [110, 168, 140], near: [72, 148, 78], gr: [[82, 160, 70], [60, 128, 56]], leaf: [[26, 76, 40], [44, 118, 54], [84, 166, 66], [154, 214, 104]] },
      { sky: [[110, 86, 156], [244, 148, 104], [255, 212, 144]], far: [186, 140, 116], near: [184, 122, 62], gr: [[178, 142, 74], [150, 112, 56]], leaf: [[128, 40, 20], [196, 74, 28], [240, 138, 42], [255, 204, 98]] },
      { sky: [[8, 12, 36], [30, 36, 84], [64, 68, 124]], far: [86, 96, 140], near: [196, 206, 230], gr: [[226, 234, 248], [190, 202, 228]], leaf: [[0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]] },
    ];
    const phase = (ms) => ms < SW1[0] ? 0 : ms < SW1[1] ? ease((ms - SW1[0]) / (SW1[1] - SW1[0])) : ms < SW2[0] ? 1 : ms < SW2[1] ? 1 + ease((ms - SW2[0]) / (SW2[1] - SW2[0])) : ms < SW3[0] ? 2 : ms < SW3[1] ? 2 + ease((ms - SW3[0]) / (SW3[1] - SW3[0])) : 3;
    const pal = (f, fn) => { const i = Math.min(2, Math.floor(f)); return mixA(fn(S[i]), fn(S[i + 1]), f - i); };
    // 언덕 능선 2겹
    const ridgeF = Array.from({ length: W }, (_, x) => Math.round(62 + 3 * Math.sin(x * 0.045 + 1) + 2 * Math.sin(x * 0.11)));
    const ridgeN = Array.from({ length: W }, (_, x) => Math.round(73 + 3 * Math.sin(x * 0.06 + 2.2) + 1.5 * Math.sin(x * 0.15)));
    const HOUSES = [[26, 0], [170, 1]].map(([x, k]) => [x, ridgeN[x] - 1, k]);
    // 가지(줄기 꼭대기에서 갈라짐): [x0,y0,x1,y1,굵기] — x는 나무 가운데 기준
    const BR = [
      [0, 62, -13, 50, 3], [-13, 50, -24, 43, 2], [-24, 43, -33, 40, 1], [-13, 50, -15, 39, 2], [-15, 39, -19, 31, 1],
      [0, 62, 13, 51, 3], [13, 51, 25, 45, 2], [25, 45, 34, 42, 1], [13, 51, 16, 40, 2], [16, 40, 21, 32, 1],
      [0, 62, 1, 44, 3], [1, 44, -1, 33, 2], [-1, 33, -3, 26, 1], [1, 44, 7, 35, 1],
      [-2, 67, -19, 60, 2], [-19, 60, -30, 58, 1], [2, 66, 19, 61, 2], [19, 61, 31, 60, 1],
    ];
    for (const b of BR) { b[1] += 3; b[3] += 3; } // 나무 전체를 3px 내려 타이틀과 덜 겹치게
    for (const b of BR.slice()) if (b[4] === 1) { const dx = b[2] - b[0], dy = b[3] - b[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l; for (const s of [-1, 1]) BR.push([b[2], b[3], b[2] + Math.round((ux * 0.6 - s * uy * 0.8) * 4), b[3] + Math.round((uy * 0.6 + s * ux * 0.8) * 4) - 1, 1]); }
    const BPX = new Map(); // 가지 픽셀(위쪽 면은 밝게, 눈은 위쪽에 쌓임)
    for (const [x0, y0, x1, y1, th] of BR) { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)); for (let i = 0; i <= n; i++) { const x = Math.round(TX + lerp(x0, x1, i / n)), y = Math.round(lerp(y0, y1, i / n)); for (let a = 0; a < th; a++) for (let b = 0; b < th; b++) { const k = (x + a - (th >> 1)) * 1000 + y + b - (th >> 1); if (!BPX.has(k) || BPX.get(k) < th) BPX.set(k, th); } } }
    const BRANCH = [...BPX.keys()].map((k) => [Math.floor(k / 1000), k % 1000]);
    const BSET = new Set(BPX.keys()), SNOWB = BRANCH.filter(([x, y]) => !BSET.has(x * 1000 + y - 1));
    // 수관: 덩어리마다 왼쪽 위가 밝고 오른쪽 아래가 어둡다(뒤 덩어리 먼저, 앞 덩어리가 덮음)
    const CL = [[-8, 30, 8], [9, 31, 8], [0, 34, 12], [-15, 37, 11], [15, 38, 11], [-28, 46, 9], [28, 47, 9], [0, 46, 12], [-18, 52, 10], [18, 53, 10], [-32, 55, 7], [32, 56, 7], [-7, 57, 9], [8, 58, 9]];
    const LV = new Map();
    CL.forEach(([cx, cy, r], ci) => {
      const ch = hsh(ci + 3);
      for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
        const d = Math.hypot(x, y * 1.1) / r; if (d > 1 - rnd() * 0.22) continue;
        const lit = (-x * 0.6 - y) / r; let tone = lit > 0.5 && d < 0.78 ? 3 : lit > 0.1 ? 2 : lit > -0.5 ? 1 : 0;
        if (d > 0.82 && y > 0) tone = 0; if (rnd() < 0.1) tone = Math.max(0, tone - 1);
        const X = TX + cx + x, Y = cy + y + 3, E = Math.min(1, Math.hypot((cx + x) / 40, (cy + y - 45) / 24));
        LV.set(X * 1000 + Y, [X, Y, tone, ch, E, rnd(), rnd()]);
      }
    });
    const LEAVES = [...LV.values()];
    // 잎이 떨어지는 시각(가을 → 겨울): 바깥·무작위부터
    for (const l of LEAVES) l.push(0.5 * hsh(l[3] * 97 + 11) + 0.3 * (1 - l[4]) + 0.2 * l[6]); // 덩어리째 + 바깥부터
    const BOUT = new Set(BRANCH.filter(([x, y]) => !LV.has(x * 1000 + y)).map(([x, y]) => x * 1000 + y)); // 수관 밖으로 삐져나온 잔가지(잎철엔 숨김)
    const FALLERS = LEAVES.filter((l, i) => i % 21 === 0 && l[7] < 0.75).map((l) => ({ x: l[0], y: l[1], t: SW3[0] + l[7] * (SW3[1] - SW3[0]), c: l[2], ph: l[5] * 6 }));
    const PILE = Array.from({ length: 70 }, (_, i) => { const a = rnd() * 6.283, r = Math.sqrt(rnd()); return [TX + Math.cos(a) * r * 42, GY + 2 + Math.abs(Math.sin(a)) * r * 6, i / 70, rnd()]; });
    const TUFT = Array.from({ length: 30 }, (_, i) => [(i * 29 + 5) % W, GY + 4 + ((i * 7) % 18)]);
    const FLOWER = Array.from({ length: 22 }, (_, i) => [(i * 41 + 11) % W, GY + 3 + ((i * 13) % 20), i % 3]);
    const DRIFT = Array.from({ length: 9 }, (_, i) => [(i * 23 + 7) % W, GY + 6 + ((i * 11) % 16), 6 + (i % 3) * 3]);
    // 전구 줄 2가닥(가지 사이에 늘어짐) — 한 가닥처럼 아래 줄 왼→오, 위 줄 오→왼 순서로 켜진다
    const sag = (pts) => { const out = []; for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; for (let x = x0; x < x1; x++) { const t = (x - x0) / (x1 - x0); out.push([TX + x, Math.round(lerp(y0, y1, t) + Math.sin(t * Math.PI) * 3.2) + 3]); } } return out; };
    const WIRE1 = sag([[-35, 57], [-18, 53], [0, 51], [18, 53], [35, 57]]), WIRE2 = sag([[-30, 45], [-15, 40], [0, 37], [15, 40], [30, 45]]).reverse();
    const WIRE = [...WIRE1, ...WIRE2], BULBS = WIRE.filter((_, i) => i % 4 === 2).map(([x, y], i, a) => ({ x, y: y + 1, t: LIT + (i / a.length) * LITD, c: i % 4 }));
    const BC = ["#ffd36a", "#ffb04a", "#fff0c0", "#ff9a72"];
    const PARTS = Array.from({ length: 70 }, (_, i) => [hsh(i) * W, hsh(i + 70) * H, 0.6 + hsh(i + 140) * 0.8, i]);
    let f = 0;
    return {
      cast: { ground: GY, at: LIT + 550, walk: 1500, from: "sides" },
      back(g, ms) {
        f = phase(ms);
        const wint = cl(f - 2), night = ease(cl((ms - SW3[0]) / (SW3[1] - SW3[0] + 200))), bloom = ease((ms - BLOOM) / 600);
        // 하늘
        const sk = g.createLinearGradient(0, 0, 0, GY), sc = [0, 1, 2].map((j) => pal(f, (s) => s.sky[j]));
        sk.addColorStop(0, rgb(sc[0])); sk.addColorStop(0.6, rgb(sc[1])); sk.addColorStop(1, rgb(sc[2])); g.fillStyle = sk; g.fillRect(0, 0, W, H);
        // 여름 해 · 구름 / 겨울 달 · 별
        const sumW = cl(1 - Math.abs(f - 1) * 1.6);
        if (sumW > 0) { g.globalAlpha = sumW; light(g, () => { const rg = g.createRadialGradient(30, 44, 2, 30, 44, 18); rg.addColorStop(0, "rgba(255,240,180,.6)"); rg.addColorStop(1, "rgba(255,240,180,0)"); g.fillStyle = rg; g.fillRect(10, 24, 40, 40); }); for (let y = -4; y <= 4; y++) { const w = Math.round(Math.sqrt(20 - y * y)); P(g, y < -1 ? "#fffbe0" : "#ffe680", 30 - w, 44 + y, w * 2 + 1, 1); } g.globalAlpha = 1; }
        const cloudA = cl(1 - Math.abs(f - 1.2) * 1.3);
        if (cloudA > 0) { g.globalAlpha = cloudA; for (const [cx, cy, s] of [[150, 40, 1], [62, 50, 0.7]]) { const x = cx + ms * 0.004; for (const [dx, dy, r] of [[0, 0, 5], [6, -2, 6], [12, 0, 5], [6, 2, 5]]) { const R = r * s; for (let y = -R; y <= R; y++) { const w = Math.sqrt(R * R - y * y); P(g, y < -R * 0.3 ? "#ffffff" : "#e6f0fa", x + dx * s - w, cy + dy * s + y, Math.round(w * 2), 1); } } } g.globalAlpha = 1; }
        if (night > 0.2) { for (let i = 0; i < 40; i++) P(g, `rgba(255,250,224,${(night - 0.2) * (0.45 + 0.4 * Math.sin(ms / 340 + i * 1.7))})`, (i * 47 + 13) % W, (i * 23 + 5) % 58); }
        if (night > 0) { g.globalAlpha = night; light(g, () => { const rg = g.createRadialGradient(32, 44, 2, 32, 44, 14); rg.addColorStop(0, "rgba(220,230,255,.35)"); rg.addColorStop(1, "rgba(220,230,255,0)"); g.fillStyle = rg; g.fillRect(16, 28, 32, 32); }); for (let y = -4; y <= 4; y++) { const w = Math.round(Math.sqrt(20 - y * y)); P(g, "#f4f2dc", 32 - w, 44 + y, w * 2 + 1, 1); } for (let y = -4; y <= 4; y++) { const w = Math.round(Math.sqrt(14 - y * y)); if (w > 0) P(g, rgb(sc[1]), 34 - w + 1, 43 + y, w * 2, 1); } g.globalAlpha = 1; }
        // 먼 언덕 → 가까운 언덕 + 집
        const farC = rgb(pal(f, (s) => s.far)), nearC = pal(f, (s) => s.near);
        g.fillStyle = farC; for (let x = 0; x < W; x++) g.fillRect(x, ridgeF[x], 1, GY - ridgeF[x]);
        g.fillStyle = rgb(nearC); for (let x = 0; x < W; x++) g.fillRect(x, ridgeN[x], 1, GY - ridgeN[x]);
        g.fillStyle = rgb(mixA(nearC, [255, 255, 255], 0.25)); for (let x = 0; x < W; x++) g.fillRect(x, ridgeN[x], 1, 1);
        const winOn = (i) => ms > BLOOM + 120 + i * 160;
        for (const [hx, hy, k] of HOUSES) {
          const wall = mixA([236, 222, 196], [120, 120, 160], night * 0.7), roof = mixA(k ? [150, 70, 50] : [80, 90, 140], [236, 240, 250], wint);
          P(g, "rgba(0,0,0,.18)", hx - 5, hy + 1, 12, 1);
          P(g, rgb(wall), hx - 4, hy - 5, 9, 6); P(g, rgb(mixA(wall, [0, 0, 0], 0.25)), hx + 3, hy - 5, 2, 6);
          for (let j = 0; j < 4; j++) P(g, rgb(roof), hx - 5 + j, hy - 6 - j, 11 - j * 2, 1);
          P(g, rgb(mixA(roof, [0, 0, 0], 0.3)), hx - 5, hy - 6, 11, 1);
          P(g, "#5a3a2a", hx - 3, hy - 3, 2, 4);
          const on = winOn(k); P(g, on ? "#ffd270" : rgb(mixA([120, 140, 170], [30, 34, 60], night)), hx + 1, hy - 3, 2, 2);
          if (on) light(g, () => P(g, "rgba(255,190,90,.35)", hx - 0, hy - 4, 4, 4));
        }
        // 땅: 봄 꽃 · 여름 풀 · 가을 낙엽 · 겨울 눈 더미
        const gr0 = pal(f, (s) => s.gr[0]), gr1 = pal(f, (s) => s.gr[1]);
        P(g, rgb(gr0), 0, GY, W, H - GY); P(g, rgb(gr1), 0, GY, W, 1);
        g.fillStyle = rgb(gr1); for (const [x, y] of TUFT) { g.fillRect(x, y, 1, 1); g.fillRect(x + 2, y, 1, 1); g.fillRect(x + 1, y - 1, 1, 1); }
        const springW = cl(1 - f * 1.5);
        if (springW > 0) { g.globalAlpha = springW; for (const [x, y, k] of FLOWER) { P(g, ["#ffffff", "#ffd2e4", "#ffe26a"][k], x, y); P(g, "#fff8b0", x + 1, y); } g.globalAlpha = 1; }
        if (wint > 0) { g.globalAlpha = wint; for (const [x, y, w] of DRIFT) { P(g, "#ffffff", x - w / 2, y, w, 1); P(g, "#d6deef", x - w / 2 + 1, y + 1, w - 1, 1); } g.globalAlpha = 1; }
        // 나무 그림자(여름엔 짙고 넓게, 밤엔 따뜻한 빛 웅덩이)
        const shA = 0.12 + 0.14 * cl(1 - Math.abs(f - 1));
        P(g, `rgba(20,30,10,${shA})`, TX - 34, GY + 1, 68, 2); P(g, `rgba(20,30,10,${shA * 0.7})`, TX - 26, GY + 3, 52, 1);
        // 가을 낙엽 더미(겨울엔 눈에 덮인다)
        const pileN = cl((f - 1.5) / 1.3), pileA = 1 - cl((ms - SW3[0] - 350) / 450);
        if (pileN > 0 && pileA > 0) { g.globalAlpha = pileA; for (const [x, y, k, c] of PILE) if (k < pileN) P(g, c < 0.4 ? "#c84a1c" : c < 0.75 ? "#e88a2a" : "#f6c050", x, y, 2, 1); g.globalAlpha = 1; }
        // 벤치(나무 곁, 같은 자리)
        { const bx = 122, by = GY - 5, wood = rgb(mixA([150, 98, 56], [90, 70, 80], night * 0.6)), dk = rgb(mixA([96, 60, 34], [50, 40, 56], night * 0.6));
          P(g, "rgba(0,0,0,.2)", bx - 1, GY, 17, 1); P(g, dk, bx + 1, by + 2, 1, 3); P(g, dk, bx + 13, by + 2, 1, 3);
          P(g, wood, bx, by - 3, 15, 1); P(g, wood, bx, by - 1, 15, 1); P(g, dk, bx + 1, by - 3, 1, 3); P(g, dk, bx + 13, by - 3, 1, 3); P(g, wood, bx - 1, by + 1, 17, 1); P(g, dk, bx - 1, by + 2, 17, 1);
          if (wint > 0.3) { g.globalAlpha = cl((wint - 0.3) / 0.5); P(g, "#ffffff", bx - 1, by, 17, 1); P(g, "#ffffff", bx, by - 4, 15, 1); g.globalAlpha = 1; } }
        // 줄기: 아래로 갈수록 굵고 뿌리가 퍼짐, 왼쪽 밝음 · 오른쪽 그늘 · 나무껍질 결
        for (let y = 61; y < GY; y++) {
          const t = (y - 61) / (GY - 61), w = Math.round(lerp(6, 9, t) + (y > GY - 4 ? (y - (GY - 4)) * 2 : 0)), x0 = TX - (w >> 1);
          P(g, "#6a4428", x0, y, w, 1); P(g, "#8e6442", x0, y, 2, 1); P(g, "#3e2616", x0 + w - 2, y, 2, 1);
          if (hsh(y * 3) < 0.35) P(g, "#4e321c", x0 + 2 + Math.floor(hsh(y) * (w - 4)), y, 1, 2);
        }
        // 가지
        const bareA = cl((f - 2.1) / 0.5);
        for (const [x, y] of BRANCH) { const out = BOUT.has(x * 1000 + y); if (out && bareA <= 0) continue; if (out) g.globalAlpha = bareA; P(g, BPX.get(x * 1000 + y) > 1 ? "#5e3c22" : "#4e3220", x, y); g.globalAlpha = 1; }
        for (const [x, y] of SNOWB) if (BPX.get(x * 1000 + y) > 1) P(g, "#7e5636", x, y);
        // 잎: 봄→여름은 덩어리째 번지듯, 여름→가을은 바깥 잎부터, 가을→겨울은 하나씩 떨어져 사라진다
        for (const l of LEAVES) {
          const [x, y, tone, ch, E, r1, , fall] = l; let c;
          if (f < 1) c = (f > 0.62 * ch + 0.38 * r1 ? S[1] : S[0]).leaf[tone];
          else if (f < 2) c = (f - 1 > 0.7 * (1 - E) + 0.3 * r1 ? S[2] : S[1]).leaf[tone];
          else { if (f - 2 > fall) continue; c = S[2].leaf[tone]; }
          P(g, rgb(c), x, y);
        }
        // 맨가지에 쌓이는 눈
        const snowB = cl((ms - SW3[1] + 300) / 500);
        if (snowB > 0) for (const [x, y] of SNOWB) if (hsh(x * 7 + y) < snowB * 0.9) P(g, "#f4f8ff", x, y - 1);
        // 겨울밤 푸른 어둠(땅·나무에도)
        if (night > 0) { P(g, `rgba(14,18,52,${0.32 * night * (1 - 0.6 * bloom)})`, 0, 52, W, GY - 52); P(g, `rgba(14,18,52,${0.14 * night * (1 - 0.6 * bloom)})`, 0, GY, W, H - GY); }
        // 전구 줄: 전선 → 불씨가 달리며 하나씩 켜짐 → 따뜻한 빛
        if (ms > SW3[1]) {
          const wa = cl((ms - SW3[1]) / 250);
          g.globalAlpha = wa; for (const [x, y] of WIRE) P(g, "#2a2230", x, y); g.globalAlpha = 1;
          for (const b of BULBS) { const on = ms >= b.t; P(g, on ? BC[b.c] : "#4a4050", b.x, b.y, 2, 2); P(g, on ? "#fffbe8" : "#6a6070", b.x, b.y); }
        }
        if (bloom > 0) light(g, () => {
          const rg = g.createRadialGradient(TX, 50, 6, TX, 50, 70); rg.addColorStop(0, `rgba(255,170,80,${0.3 * bloom})`); rg.addColorStop(1, "rgba(255,170,80,0)"); g.fillStyle = rg; g.fillRect(TX - 70, 0, 140, H);
          const rg2 = g.createRadialGradient(TX, GY + 4, 2, TX, GY + 4, 50); rg2.addColorStop(0, `rgba(255,190,110,${0.28 * bloom})`); rg2.addColorStop(1, "rgba(255,190,110,0)"); g.fillStyle = rg2; g.fillRect(TX - 50, GY - 6, 100, 30);
        });
      },
      front(g, ms) {
        // 날리는 것: 봄 꽃잎 · 가을 잎 · 겨울 눈(앞쪽 몇 송이는 크게)
        const spring = cl(1 - f * 1.4), autumn = cl(1 - Math.abs(f - 2) * 1.6), snow = cl((ms - SW3[0] - 200) / 500);
        for (const [x0, y0, v, i] of PARTS) {
          const y = (y0 + ms * 0.018 * v) % H, x = (x0 + Math.sin(ms / 420 + i) * 4 - ms * 0.007 * v + W * 4) % W, flip = Math.floor(ms / 180 + i) % 2;
          if (spring > hsh(i + 5)) { P(g, "#ffc2d8", x, y, flip ? 2 : 1, flip ? 1 : 2); P(g, "#fff0f6", x, y); }
          else if (autumn > hsh(i + 9) && i % 2) { P(g, i % 3 ? "#e8782a" : "#c8401c", x, y, flip ? 2 : 1, flip ? 1 : 2); }
          else if (snow > hsh(i + 11)) P(g, "#ffffff", x, y, i % 9 === 0 ? 2 : 1, i % 9 === 0 ? 2 : 1);
        }
        // 가지에서 떨어지는 잎(가을 → 겨울)
        for (const p of FALLERS) {
          const t = ms - p.t; if (t < 0 || t > 750) continue;
          const k = t / 750, y = lerp(p.y, GY + 2, k * k * 0.6 + k * 0.4), x = p.x + Math.sin(k * 9 + p.ph) * 3 + k * 4;
          const fl = Math.floor(t / 120) % 2; P(g, rgb(S[2].leaf[Math.max(1, p.c)]), x, y, 2, 2); P(g, rgb(S[2].leaf[0]), x + fl, y + 1);
        }
        // 전구 빛 + 불씨
        if (ms > LIT) light(g, () => {
          for (const b of BULBS) { const t = ms - b.t; if (t < 0) continue; const tw = 0.75 + 0.25 * Math.sin(ms / 300 + b.x * 0.9), pop = t < 120 ? 1 - t / 120 : 0; P(g, `rgba(255,190,90,${0.32 * tw + 0.5 * pop})`, b.x - 1, b.y - 1, 4, 4); if (pop) P(g, `rgba(255,255,255,${pop})`, b.x, b.y); }
          const run = (ms - LIT) / LITD; if (run < 1) { const b = BULBS[Math.min(BULBS.length - 1, Math.floor(run * BULBS.length))]; P(g, "rgba(255,255,240,.9)", b.x, b.y - 1); P(g, "rgba(255,220,150,.5)", b.x - 2, b.y - 2, 5, 3); }
        });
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
  ...SCENE_BACKSTAGE,
  ...SCENE_FUN,
  ...SCENE_CRUSH,
};
const hexRGB = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

// ── 템플릿: 장면 + 타이틀 + 수상자 → 인트로 1개 ──
export function defineIntro(spec) {
  return {
    label: spec.label,
    kind: spec.kind, // "special"이면 특별상 메뉴의 애니메이션 목록에만 뜬다
    preview: spec.preview, // 미리보기(?intro=키, introlab.html)용 상 이름·프로젝트명·수상자 이름
    play(host, sh, start) {
      return new Promise((done) => {
        const el = overlay(host), cv = el.querySelector("canvas"), g = cv.getContext("2d");
        g.imageSmoothingEnabled = false;
        const scene = SCENES[spec.scene]({ W, H });
        // ⭐ 특별상(story): 마지막 장면(story.hold)에 머물며 반복하다가, 관리자가 '공개'를 누르면(revealIntro) 그때 수상자가 들어온다
        const story = scene.story, st = { rv: Infinity }; // rv: 공개 시각(인트로 시계)
        const cast = castWalk(el, host, sh, { ...scene.cast, ...spec.cast, prop: scene.prop, ...(story ? { at: Infinity } : {}) });
        // 장면에 story(특별상 흐름)가 있으면 상 이름 → 장면 문구 → 수상자 공개, 없으면 공로상 타이틀
        const title = scene.story ? storyCard(el, sh, { ...scene.title, ...spec.title, ...scene.story, rv: () => st.rv, fallback: spec.fallbackTitle, lines: spec.preview?.desc })
          : titleCard(el, sh, { ...scene.title, ...spec.title, fallback: spec.fallbackTitle });
        const durOf = () => spec.dur ?? scene.dur ?? cast.end;
        let fin = false, T0 = Infinity, last = 0; // start가 끝나야 시계가 돈다(그 전엔 첫 장면에 멈춤)
        if (story) current = {
          // 일찍 눌러도 이야기가 끝난(hold) 뒤에 공개한다
          reveal() { if (st.rv !== Infinity) return; st.rv = Math.max(last, story.hold ?? 0); cast.setAt(st.rv + (story.castDelay ?? 0)); fin = false; },
          unreveal() { st.rv = Infinity; cast.setAt(Infinity); },
        };
        Promise.resolve(start).then(() => { T0 = performance.now(); });
        const frame = (now) => {
          const DUR = durOf(), ms = Math.min(Math.max(0, now - T0), DUR + 100000); last = ms;
          if (now >= T0) title(ms);
          scene.back(g, ms, st);
          cast.draw(g, ms);
          scene.front?.(g, ms, st);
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
  citymap: defineIntro({ label: "1 지도 그리다 도시를 지었네 — 지도에서 도시로", scene: "citymap", cast: { enter: "hop" }, fallbackTitle: "지도 그리다 도시를 지었네",
    preview: { no: 1, title: "지도 그리다 도시를 지었네", sub: "케이뱅크 SPA 채널개편", names: ["황혜신", "이범진", "조규영", "김대환", "고유진", "백은숙"] } }),
  umbrella: defineIntro({ label: "2 서로의 우산이 된 두 사람 — 빗속 두 우산", scene: "umbrella", fallbackTitle: "서로의 우산이 된 두 사람",
    preview: { no: 2, title: "서로의 우산이 된 두 사람", sub: "신한은행 SOL 인도네시아 앱 개편", names: ["윤기욱", "구수영"] } }),
  warmth: defineIntro({ label: "3 온기를 건네는 사람 — 언 로봇에 온기", scene: "warmth", fallbackTitle: "온기를 건네는 사람",
    preview: { no: 3, title: "온기를 건네는 사람", sub: "KB스타뱅킹 sLLM 자연어 기반 AI 서비스 구축", names: ["성나혜"] } }),
  hammer: defineIntro({ label: "4 망치질 만렙 — 무너진 벽, 다시 쌓기", scene: "hammer", cast: { enter: "run", pose: "cheer" }, fallbackTitle: "망치질 만렙",
    preview: { no: 4, title: "망치질 만렙", sub: "현진시닝 통합장례 서비스 인프라 구축", names: ["김강석", "박진우", "최철원", "조윤서", "최용찬", "김영조", "김해욱"] } }),
  cinema: defineIntro({ label: "5 우리의 첫 상영작 — 극장 카운트다운·무대인사", scene: "cinema", cast: { enter: "walk", pose: "bow" }, fallbackTitle: "우리의 첫 상영작",
    preview: { no: 5, title: "우리의 첫 상영작", sub: "CGV 채널 운영", names: ["오현", "김민영", "이지원", "조혜은"] } }),
  blocks: defineIntro({ label: "6 차곡차곡, 완성의 힘 — 한 칸씩 쌓는 화면", scene: "blocks", cast: { enter: "drop" }, fallbackTitle: "차곡차곡, 완성의 힘",
    preview: { no: 6, title: "차곡차곡, 완성의 힘", sub: "미래에셋증권 모바일웹 리뉴얼 개발", names: ["양정민", "박수지", "왕혜민", "허세광"] } }),
  fartrip: defineIntro({ label: "7 가장 먼 출장 — 화면 너머 서울·베트남", scene: "fartrip", cast: { enter: "beam", color: "150,215,255" }, fallbackTitle: "가장 먼 출장",
    preview: { no: 7, title: "가장 먼 출장", sub: "신한은행 베트남 기업인터넷뱅킹 구축", names: ["조성환", "주상창", "박제경", "노수빈", "배혜지", "조안나"] } }),
  lanterns: defineIntro({ label: "8 믿음을 남긴 사람들 — 밤마다 켜는 등불", scene: "lanterns", cast: { enter: "beam", color: "255,210,140" }, fallbackTitle: "믿음을 남긴 사람들",
    preview: { no: 8, title: "믿음을 남긴 사람들", sub: "2026년 KB손해보험 운영", names: ["이유주", "오사랑", "박희준"] } }),
  sandtower: defineIntro({ label: "9 모래가 빌딩이 되기까지 — 모래알이 빌딩으로", scene: "sandtower", cast: { enter: "sand" }, fallbackTitle: "모래가 빌딩이 되기까지",
    preview: { no: 9, title: "모래가 빌딩이 되기까지", sub: "2026년 KB국민은행 UX 연간운영", names: ["정수경", "김여진", "장다현", "최명신", "김수정", "이유미", "박수아", "이래영", "최세열", "김승권", "김수호"] } }),
  happyend: defineIntro({ label: "10 해피엔딩 예약 — 번개 네 번 뒤 무지개", scene: "happyend", cast: { enter: "walk", pose: "cheer" }, fallbackTitle: "해피엔딩 예약",
    preview: { no: 10, title: "해피엔딩 예약", sub: "케이뱅크 여신시스템 구축", names: ["천정열", "정영제", "김정경", "이진영", "강한구"] } }),
  together: defineIntro({ label: "11 오래, 곁에 있어 주어서 — 사계절 나무", scene: "seasons", fallbackTitle: "오래, 곁에 있어 주어서",
    preview: { no: 11, title: "오래, 곁에 있어 주어서", sub: "2026 케이뱅크 연간운영", names: ["서성원", "안준상", "최관영", "장명수", "김민정"] } }),
  voyage: defineIntro({ label: "12 어쩌다 항해사 — 별 항로와 큰 배", scene: "voyage", cast: { enter: "march" }, fallbackTitle: "어쩌다 항해사",
    preview: { no: 12, title: "어쩌다 항해사", sub: "KB국민은행 코어현대화뱅킹 구축", names: ["이희업", "양종식", "박민수", "박준영", "이재연", "이성남", "김수연", "남희숙", "신상현", "김태호", "이호성"] } }),
  opendoor: defineIntro({ label: "13 오늘, 문을 엽니다 — 리본 끊고 열리는 문", scene: "opendoor", cast: { enter: "door", origin: { x: 96, y: 83 } }, fallbackTitle: "오늘, 문을 엽니다",
    preview: { no: 13, title: "오늘, 문을 엽니다", sub: "케이뱅크 기업뱅킹 고도화", names: ["김범석", "김승환", "송지오", "김영경", "이효민", "최정욱", "남승헌"] } }),
  storybook: defineIntro({ label: "14 다시 피어날 이야기 — 실험실 플라스크", scene: "labflask", cast: { enter: "pop" }, fallbackTitle: "다시 피어날 이야기",
    preview: { no: 14, title: "다시 피어날 이야기", sub: "넥스트랩", names: ["김은서", "최민우", "송규호"] } }),
  bridgehead: defineIntro({ label: "15 교두보를 세운 사람들 — 낯선 땅에 첫발", scene: "bridgehead", cast: { enter: "chute" }, fallbackTitle: "교두보를 세운 사람들",
    preview: { no: 15, title: "교두보를 세운 사람들", sub: "U NAD", names: ["박진우", "정승훈", "임형조"] } }),
  thaw: defineIntro({ label: "16 언 땅을 깨우는 햇살 — 눈 녹고 새싹·숲", scene: "thaw", cast: { enter: "rise" }, fallbackTitle: "언 땅을 깨우는 햇살",
    preview: { no: 16, title: "언 땅을 깨우는 햇살", sub: "SAFE U Div.", names: ["한아름", "김홍규", "정승일", "조용준", "오정훈", "이동현", "최유림", "김해욱", "이강록", "이정환", "김주리", "김지현", "염정호", "김양희", "유준하"] } }),
  backstage: defineIntro({ label: "17 무대 뒤의 조명 — 무대를 비추던 조명이 돌아서 무대 뒤를", scene: "backstage", cast: { enter: "beam", color: "255,230,180", pose: "bow" }, fallbackTitle: "무대 뒤의 조명",
    preview: { no: 17, title: "무대 뒤의 조명", sub: "경영전략실", names: ["장아나", "김도연", "김민지", "최준서"] } }),
  // ⭐ 특별상: 상 이름 → 메뉴 '문구'를 한 줄씩 장면에 맞춰 → 마지막에 수상자·상 이름 공개(장면의 story)
  commute: defineIntro({ kind: "special", label: "⭐ 도시 횡단 여행자상 — 매일 아침 도시를 가로지르는 출근 여행", scene: "commute", fallbackTitle: "도시 횡단 여행자상",
    preview: { no: 17, title: "도시 횡단 여행자상", sub: "특별상", names: ["최정욱"], desc: "이분의 하루는 출근이 아니라 여행으로 시작됩니다.\n매일 아침 도시 하나를 가로질러 회사에 도착하셨습니다.\n1년 동안 오간 거리를 더하면, 지구 반 바퀴쯤은 돌고 계실 겁니다." } }),
  heartchat: defineIntro({ kind: "special", label: "⭐ 희로애락 함께했상 — 대화방의 가장 빠른 축하·위로", scene: "heartchat", fallbackTitle: "희로애락 함께했상",
    preview: { no: 18, title: "희로애락 함께했상", sub: "특별상", names: ["오정훈"], desc: "이분은 동료에 대한 사랑과 관심이 넘쳐나는 분입니다.\n기쁜 날엔 가장 먼저 축하를, 슬픈 날엔 가장 먼저 위로를 건네셨습니다.\n2026년 한 해, 잔디 수다방과 경조사 댓글창의 터줏대감!" } }),
  firepower: defineIntro({ kind: "special", label: "⭐ 화력 만렙상 — 한파를 쫓아낸 불꽃", scene: "firepower", fallbackTitle: "화력 만렙상",
    preview: { no: 19, title: "화력 만렙상", sub: "특별상", names: ["정찬민"], desc: "올 겨울 우리나라에 추위가 오지 못하는 이유가 있습니다.\n이분이 계셨기 때문입니다.\n2026년 한해 동안 식지 않은 열정으로 끊임없이 화를 내시는 분이 계십니다." } }),
  crush: defineIntro({ kind: "special", label: "⭐ 내적 친밀도 최상 — 짝사랑 러브레터 투표함", scene: "crush", fallbackTitle: "내적 친밀도 최상",
    preview: { no: 20, title: "내적 친밀도 최상", sub: "특별상", names: ["남희숙", "이성남"], desc: "귀하는 남다른 매력과 친근한 아우라로\n수많은 동료들에게 일방적인 짝사랑과 설렘을 안겨주었으며,\n사내 투표에서 '가장 친해지고 싶은 동료' 최다 득표를 기록하였기에 이 상을 드립니다." } }),
  // 템플릿 예시: 장면만 바꾸고 타이틀·수상자 등장은 그대로
  sunrise: defineIntro({ label: "새해 첫 해 — 해돋이 (예시)", scene: "sunrise", fallbackTitle: "새해 첫 해처럼" }),
};
// 지금 재생 중인 특별상 인트로(공개 대기)
let current = null;
/** ⭐ 특별상: 마지막 장면에서 기다리는 인트로에 수상자를 공개한다(false면 되돌림). 공개할 인트로가 없으면 false */
export function revealIntro(on = true) { if (!current || !document.querySelector(".intro.on")) return false; on ? current.reveal() : current.unreveal(); return true; }
export function closeIntro() {
  current = null;
  document.querySelectorAll(".intro").forEach((el) => { el.classList.remove("on"); setTimeout(() => el.remove(), 380); });
}
export const playIntro = (key, sh, start, host = document.querySelector("#show")) => (INTROS[key] ? INTROS[key].play(host, sh, start) : Promise.resolve());
