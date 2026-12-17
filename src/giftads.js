// 📺 LUCKY DRAW 상품 광고 + ⭐ 특별 보상 미스터리 박스
//   한 개씩 열면 선물 카드가 선 뒤 약 7초짜리 픽셀 광고가 무대를 덮는다(상품마다 다른 장면 → 실제 사진 + 카피 + "※ 실제 상품이 더 좋습니다").
//   모델은 지금 광장에 있는 사람 중 한 명(main.js가 lastAt으로 골라서 화면마다 같은 사람).
//   const ads = createGiftAds(showEl)
//   await ads.play({ n, name, photo }, { model: { name, style }, crowd: [style…], race: { name, n } })  → 끝까지 봤으면 true (덮은 채로 멈춤 → ads.hide())
//   ads.mystery(special, { instant })  — 미스터리 박스 장면(계속 떠 있음)
//   await ads.openMystery(special, ctx, { burst() {} })  — 박스가 깨지며 열리고 → 특별 광고 → 마지막 카드(계속 떠 있음)
//   ads.final(special) — 마지막 카드 바로 보여 주기(새로고침했을 때)
//   ads.stop() — 다 지우기
import { adfx, duckBgm } from "./audio.js";
import { renderSprite, SW, SH } from "./characters.js";

const VH = 180;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, k) => a + (b - a) * k;
const eo = (k) => 1 - Math.pow(1 - clamp(k), 3); // ease-out
const ei = (k) => Math.pow(clamp(k), 2.2); // ease-in
const bounce = (k) => { k = clamp(k); const n = 7.5625, d = 2.75; if (k < 1 / d) return n * k * k; if (k < 2 / d) return n * (k -= 1.5 / d) * k + 0.75; if (k < 2.5 / d) return n * (k -= 2.25 / d) * k + 0.9375; return n * (k -= 2.625 / d) * k + 0.984375; };
const DEF_STYLE = { gender: "M", skin: "#f3c9a4", hair: "short", hairColor: "#2a1d16", top: "hoodie", topColor: "#3a6bd8", top2: "#ffffff", bottom: "pants", bottomColor: "#2b2f45", shoes: "#23232b", hat: "none", hatColor: "#d8323a", acc: "none", accColor: "#222", sp: "none" };

// ---------- 상품 → 장면 (이름으로 먼저 찾고, 못 찾으면 엑셀 번호) ----------
const BY_NAME = [[/아이패드|ipad/i, "ipad"], [/갤럭시|galaxy/i, "galaxy"], [/애플\s*워치|apple\s*watch|워치\s*se/i, "watch"], [/스피커|하만|speaker/i, "speaker"], [/퀘스트|quest|vr/i, "vr"], [/라벨|프린터|미니츄/i, "label"],
  [/춘식|쿠션|노랑별/i, "star"], [/믹서|테팔|블렌더/i, "mixer"], [/무드등|루메나|램프|조명/i, "lamp"], [/헤드폰|소니|노이즈|노캔/i, "phones"], [/생과방|전통차|찻|차\s*세트|티\s*세트/i, "tea"], [/음식물|처리기|블루벤트/i, "food"], [/가습기|코드나인/i, "humid"], [/워치|시계/i, "watch"]];
// 엑셀 v2(12/17) 번호
const BY_NUM = { 1: "label", 2: "galaxy", 3: "humid", 4: "lamp", 5: "vr", 6: "tea", 7: "phones", 8: "mixer", 9: "watch", 10: "star", 11: "speaker", 12: "food" };
export function sceneFor(g) { for (const [re, k] of BY_NAME) if (re.test(g?.name || "")) return k; return BY_NUM[g?.n] || "gift"; }

const CSS = `
#show .ga { position: absolute; inset: 0; display: none; overflow: hidden; background: #05040c; opacity: 1; transition: opacity .4s; container-type: size; }
#show .ga.on { display: block; animation: gaShow .35s ease-out; }
@keyframes gaShow { from { opacity: 0; } }
#show .ga.hide { opacity: 0; }
#show.ga-on .gm-plate, #show.ga-on .gm-tag { visibility: hidden; }
#show .ga-cv { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; }
#show .ga-l { position: absolute; inset: 0; pointer-events: none; }
#show .ga-t { position: absolute; transform: translate(-50%, -50%); white-space: nowrap; line-height: 1.15; text-align: center; color: #fff; transition: opacity .3s, transform .3s; }
#show .ga-t.out { opacity: 0; }
#show .ga-badge { position: absolute; left: 2.2cqw; top: 3.4cqh; display: flex; gap: .8cqw; align-items: center; font-size: 2cqw; color: #fff; text-shadow: .25cqw .25cqw 0 #000; z-index: 2; }
#show .ga-badge b { background: #ffd84a; color: #1c1624; padding: .5cqh .8cqw .6cqh; font-weight: normal; box-shadow: .3cqw .3cqw 0 #0008; }
#show .ga-model { position: absolute; left: 2.2cqw; bottom: 3.6cqh; font-size: 2.1cqw; color: #fff; text-shadow: .25cqw .25cqw 0 #000, 0 0 1cqw #000; z-index: 2; transition: opacity .3s; }
#show .ga-model u { text-decoration: none; color: #ffd84a; }
#show .ga-bub { background: #fffaf0; color: #1c1624; padding: .9cqh 1.2cqw 1cqh; font-size: 2.5cqw; box-shadow: 0 0 0 .25cqw #1c1624, .4cqw .4cqw 0 #0008; animation: gaIn .25s cubic-bezier(.3,1.6,.5,1) both; }
#show .ga-bub.pop { animation: gaPop .25s ease-in forwards; }
#show .ga-cap { font-size: 2.6cqw; color: #e8e2ff; text-shadow: .25cqw .25cqw 0 #000; animation: gaIn .3s ease-out both; }
#show .ga-chip { font-size: 2.1cqw; padding: .6cqh 1cqw .7cqh; background: #0029d2; color: #fff; box-shadow: .3cqw .3cqw 0 #000a; animation: gaIn .25s ease-out both; }
#show .ga-lbl { font-size: 1.9cqw; padding: .5cqh .7cqw .6cqh; background: #fff; color: #1c1624; box-shadow: 0 0 0 .18cqw #1c1624, .25cqw .25cqw 0 #0006; }
#show .ga-word { font-size: 2.3cqw; padding: .5cqh .8cqw .6cqh; color: #1c1624; box-shadow: 0 0 0 .2cqw #1c1624, .3cqw .3cqw 0 #0007; }
#show .ga-word.gone { opacity: 0; transform: translate(-50%, -20%) scale(.3); transition: opacity .25s, transform .25s; }
#show .ga-clk { font-size: 5.6cqw; color: #ff4a3a; letter-spacing: -.1cqw; }
#show .ga-wsm { font-size: 1.7cqw; color: #c9d2e0; }
#show .ga-wnum { font-size: 4.6cqw; color: #a6ff3a; }
#show .ga-wok { font-size: 1.8cqw; color: #a6ff3a; animation: gaIn .3s cubic-bezier(.3,1.6,.5,1) both; }
#show .ga-pts { font-size: 3cqw; color: #7af0ff; text-shadow: .3cqw .3cqw 0 #0029d2; animation: gaUp .8s ease-out forwards; }
#show .ga-z { font-size: 3cqw; color: #cfe0ff; text-shadow: .25cqw .25cqw 0 #0029d2; animation: gaZ 1.6s ease-out forwards; }
#show .ga-date { font-size: 2.1cqw; color: #d9dde6; }
#show .ga-yr { font-size: 5.4cqw; color: #ffd84a; text-shadow: .35cqw .35cqw 0 #0029d2, 0 0 2cqw #ffb800; animation: gaIn .35s cubic-bezier(.3,1.8,.5,1) both; }
#show .ga-live { font-size: 2cqw; color: #fff; background: #e0203a; padding: .5cqh .9cqw .6cqh; }
#show .ga-dim { position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 50%, #0b0a1acc 0, #05040cf2 75%); opacity: 0; transition: opacity .45s; }
#show .ga.outro .ga-dim { opacity: 1; }
#show .ga.outro .ga-model { opacity: 0; }
#show .ga-ph { position: absolute; left: 29%; top: 50%; width: 50cqh; height: 50cqh; transform: translate(-50%, -50%); background: #fff; box-shadow: 0 0 0 .8cqh #fff, 1cqw 1cqw 0 #0009; animation: gaPh .6s cubic-bezier(.25,1.4,.45,1) both; }
#show .ga-ph img { width: 100%; height: 100%; object-fit: contain; display: block; }
#show .ga-ph.px { background: #12102a; box-shadow: 0 0 0 .8cqh #ffd84a, 1cqw 1cqw 0 #0009; }
#show .ga-ph.px img { image-rendering: pixelated; }
#show .ga-copy { position: absolute; left: 67%; top: 44%; width: 52cqw; transform: translate(-50%, -50%); text-align: center; font-size: 4.6cqw; line-height: 1.3; color: #ffd84a; white-space: pre-line; word-break: keep-all; text-shadow: .4cqw .4cqw 0 #0029d2, 0 0 2cqw #000; animation: gaCopy .5s .25s ease-out both; }
#show .ga-nm { position: absolute; left: 66%; top: 64%; transform: translate(-50%, -50%); font-size: 2.2cqw; color: #fff; white-space: nowrap; text-shadow: .25cqw .25cqw 0 #000; animation: gaCopy .5s .45s ease-out both; }
#show .ga-nm b { display: inline-block; font-weight: normal; background: #ffd84a; color: #1c1624; padding: .2cqh .6cqw .3cqh; margin-right: .8cqw; }
#show .ga.nophoto .ga-copy, #show .ga.nophoto .ga-nm { left: 50%; }
#show .ga-stamp { position: absolute; right: 4cqw; bottom: 7cqh; padding: .8cqh 1.2cqw 1cqh; border: .35cqw solid #ff5a6a; color: #ff5a6a; font-size: 2cqw; transform: rotate(-7deg); background: #1c0a14cc; animation: gaStamp .35s 1.05s cubic-bezier(.3,1.5,.5,1) both; }
#show .ga-flash { position: absolute; inset: 0; background: #fff; animation: gaFlash .7s ease-out forwards; pointer-events: none; }
#show .ga-mchip { left: 50%; top: 9%; font-size: 2.3cqw; padding: .7cqh 1.2cqw .8cqh; background: #ffd84a; color: #1c1624; box-shadow: .3cqw .3cqw 0 #000a; }
#show .ga-mtitle { left: 50%; top: 22%; font-size: 7cqw; color: #ffd84a; letter-spacing: .3cqw; text-shadow: .5cqw .5cqw 0 #5a1ea8, 0 0 3cqw #b060ff; animation: gaIn .5s .2s cubic-bezier(.3,1.6,.5,1) both; }
#show .ga-msub { left: 50%; top: 92%; font-size: 2.4cqw; color: #e6dcff; text-shadow: .25cqw .25cqw 0 #000; animation: gaIn .5s .6s ease-out both; }
#show .ga-fin { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2.4cqh; animation: gaCopy .6s ease-out both; }
#show .ga-fin .ga-mchip { position: static; transform: none; }
#show .ga-fin .ga-ph { position: relative; left: auto; top: auto; transform: none; width: 46cqh; height: 46cqh; }
#show .ga-fin .fn { font-size: 5.6cqw; color: #ffd84a; text-shadow: .45cqw .45cqw 0 #0029d2, 0 0 2cqw #000; text-align: center; word-break: keep-all; }
#show .ga-fin .fs { font-size: 2.4cqw; color: #fff; text-shadow: .25cqw .25cqw 0 #000; }
@keyframes gaIn { from { opacity: 0; transform: translate(-50%, -50%) scale(.4); } }
@keyframes gaPop { to { opacity: 0; transform: translate(-50%, -50%) scale(1.5); } }
@keyframes gaUp { 0% { opacity: 0; transform: translate(-50%, -30%); } 20% { opacity: 1; } 100% { opacity: 0; transform: translate(-50%, -160%); } }
@keyframes gaZ { 0% { opacity: 0; transform: translate(-50%, 0) scale(.5); } 25% { opacity: 1; } 100% { opacity: 0; transform: translate(10%, -260%) scale(1.3); } }
@keyframes gaPh { from { opacity: 0; transform: translate(-50%, -50%) scale(.2) rotate(-10deg); } }
@keyframes gaCopy { from { opacity: 0; transform: translate(-50%, -30%); } }
@keyframes gaStamp { from { opacity: 0; transform: rotate(-7deg) scale(2.4); } }
@keyframes gaFlash { from { opacity: 1; } to { opacity: 0; } }
#show .ga-fin .ga-ph { animation: none; }
`;

// ---------- 픽셀 도구 ----------
const sprCache = new WeakMap();
function spr(style, dir = 0, step = 0, blink = false) {
  let m = sprCache.get(style); if (!m) sprCache.set(style, (m = new Map()));
  const k = dir * 10 + step + (blink ? 5 : 0); let c = m.get(k); if (c) return c;
  const a = renderSprite(style, dir, step, blink); c = document.createElement("canvas"); c.width = SW; c.height = SH;
  const x = c.getContext("2d"), im = x.createImageData(SW, SH);
  for (let i = 0; i < a.length; i++) { const v = a[i]; if (!v) continue; im.data[i * 4] = v & 255; im.data[i * 4 + 1] = (v >>> 8) & 255; im.data[i * 4 + 2] = (v >>> 16) & 255; im.data[i * 4 + 3] = 255; }
  x.putImageData(im, 0, 0); m.set(k, c); return c;
}
const NOTE = ["..##", "..#.#", "..#..", "..#..", "###..", "###.."];
const QMARK = [".###.", "#...#", "....#", "...#.", "..#..", "..#..", ".....", "..#.."];

function tools(g, W) {
  const R = (x, y, w, h, c, a = 1) => { g.globalAlpha = a; g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); g.globalAlpha = 1; };
  const P = (x, y, c, a = 1) => R(x, y, 1, 1, c, a);
  const ell = (cx, cy, rx, ry, c, a = 1) => { for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry)))); R(cx - w, cy + y, w * 2 + 1, 1, c, a); } };
  const disc = (cx, cy, r, c, a = 1) => ell(cx, cy, r, r, c, a);
  const rr = (x, y, w, h, r, c, a = 1) => { x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); r = Math.min(r, w / 2, h / 2); for (let i = 0; i < h; i++) { const dy = i < r ? r - i - 0.5 : i >= h - r ? i - (h - r) + 0.5 : 0; const ins = dy ? Math.round(r - Math.sqrt(Math.max(0, r * r - dy * dy))) : 0; R(x + ins, y + i, w - ins * 2, 1, c, a); } };
  const ringE = (cx, cy, rx, ry, c, a = 1) => { const n = Math.max(24, Math.round((rx + ry) * 2)); for (let i = 0; i < n; i++) { const an = (i / n) * Math.PI * 2; R(cx + Math.cos(an) * rx - 1, cy + Math.sin(an) * ry - 1, 2, 2, c, a); } };
  const arc = (cx, cy, r, th, a0, a1, c) => { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.hypot(x, y); if (d > r || d < r - th) continue; let an = Math.atan2(x, -y); if (an < 0) an += Math.PI * 2; if (an >= a0 && an <= a1) P(cx + x, cy + y, c); } };
  const line = (x0, y0, x1, y1, c, a = 1, s = 1) => { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) R(x0 + ((x1 - x0) * i) / n - (s >> 1), y0 + ((y1 - y0) * i) / n - (s >> 1), s, s, c, a); };
  const poly = (pts, c, a = 1) => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } g.globalAlpha = a; g.fillStyle = c; for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) { let ins = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if (yi > y + 0.5 !== yj > y + 0.5 && x + 0.5 < ((xj - xi) * (y + 0.5 - yi)) / (yj - yi) + xi) ins = !ins; } if (ins) g.fillRect(x, y, 1, 1); } g.globalAlpha = 1; };
  const starPts = (cx, cy, R1, r1, rot = 0, n = 5) => Array.from({ length: n * 2 }, (_, i) => { const r = i % 2 ? r1 : R1, an = rot - Math.PI / 2 + (i * Math.PI) / n; return [cx + Math.cos(an) * r, cy + Math.sin(an) * r]; });
  const glow = (cx, cy, r, c, amt = 1, ry = r) => { g.fillStyle = c; for (let y = -ry; y <= ry; y++) for (let x = -r; x <= r; x++) { const k = 1 - Math.hypot(x / r, y / ry); if (k > 0 && k * amt > BAYER[(((y + 64) & 3) * 4) + ((x + 64) & 3)]) g.fillRect(Math.round(cx + x), Math.round(cy + y), 1, 1); } };
  const bmp = (rows, x, y, s, c, a = 1) => rows.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === "#") R(x + i * s, y + j * s, s, s, c, a); }));
  const sparkle = (x, y, s, c = "#fff", a = 1) => { s = Math.round(s); for (let k = -s; k <= s; k++) { const al = a * (1 - Math.abs(k) / (s + 1)); R(x + k, y, 1, 1, c, al); R(x, y + k, 1, 1, c, al); } };
  // 캐릭터: 발 = (x, feet), s배. rot은 골반(pivot) 기준 회전
  const chr = (style, x, feet, o = {}) => {
    const s = o.s || 2, c = spr(style || DEF_STYLE, o.dir || 0, o.step || 0, !!o.blink);
    g.save(); g.translate(Math.round(x), Math.round(feet));
    if (o.rot) { const py = -(o.pivot ?? 12) * s; g.translate(0, py); g.rotate(o.rot); g.translate(0, -py); }
    if (o.flip) g.scale(-1, 1);
    g.globalAlpha = o.a ?? 1; g.drawImage(c, (-SW * s) / 2, -SH * s, SW * s, SH * s); g.restore(); g.globalAlpha = 1;
  };
  return { R, P, ell, disc, rr, ringE, arc, line, poly, starPts, glow, bmp, sparkle, chr };
}
const blinkAt = (t, seed = 0) => (t + seed * 1.37) % 2.9 < 0.13;
const walkStep = (t) => Math.floor(t * 9) % 4;

// ---------- 장면들 ----------
// 장면 = { dur, copy, init(E), draw(E, t) }. 좌표는 높이 180 캔버스(폭 E.W). 글자는 E.T(key, text, x, y, cls)
const SCENES = {
  // 1 하만카돈 스피커: 조용한 광장 → 저음 '둥'의 파동이 닿는 사람마다 점프 → 다 같이 박자
  speaker: {
    dur: 4.3, copy: "볼륨 한 칸에,\n광장 전체가.",
    init(E) {
      const { W } = E, arr = E.crowd.slice(0, 6); arr.splice(Math.floor(arr.length / 2), 0, E.model.style);
      E.cast = arr.map((st, i) => ({ st, x: W * (0.1 + (0.8 * (i + 0.5)) / arr.length), seed: i }));
      E.beats = [1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0];
      E.T("q", "광장이 너무 조용하다…", W / 2, 22, "ga-cap"); E.at(0.95, () => E.out("q"));
      E.beats.forEach((b, i) => E.at(b, () => { E.fx.thump(); E.shake = i < 2 ? 3 : 2; for (let k = 0; k < 2; k++) E.parts.push({ x: W / 2 + (Math.random() - 0.5) * 50, y: 136, vx: (Math.random() - 0.5) * 30, vy: -40 - Math.random() * 30, g: -4, l: 1.4, kind: "note", c: ["#ffd84a", "#7af0ff", "#ff7ab0"][(i + k) % 3] }); }));
      E.at(2.0, () => E.T("bb", "♪ BASS BOOST", W / 2, 18, "ga-chip"));
    },
    draw(E, t) {
      const { W, d } = E, cx = W / 2, RS = 170;
      const lb = E.beats.filter((b) => b <= t).pop() ?? -9, e = clamp(1 - (t - lb) / 0.14), party = t >= 2.0;
      for (let y = 0; y < 100; y++) d.R(0, y, W, 1, y < 50 ? "#0b0a1e" : "#100f2a");
      // 무대 조명: 박자마다 색이 바뀌는 빛기둥
      if (party) { const cols = ["#ff5a7a", "#5aa0f0", "#ffd84a", "#39ff7a"], k = E.beats.indexOf(lb); for (let i = 0; i < 4; i++) { const x0 = W * (0.12 + i * 0.25); d.poly([[x0 - 4, 0], [x0 + 4, 0], [x0 + 30 * (i % 2 ? -1 : 1) + 18, 140], [x0 + 30 * (i % 2 ? -1 : 1) - 18, 140]], cols[(i + k + 8) % 4], 0.12 + e * 0.12); } }
      for (let y = 100; y < VH; y++) d.R(0, y, W, 1, "#1b1a3a");
      for (let y = 104; y < VH; y += 10) d.R(0, y, W, 1, "#24224a");
      for (let x = 0; x < W; x += 24) d.line(cx + (x - cx) * 0.6, 100, cx + (x - cx) * 1.6, VH, "#24224a");
      // 파동
      for (const b of E.beats) { const r = (t - b) * RS; if (r > 0 && r < W * 0.75) d.ringE(cx, 152, r, r * 0.4, "#ffd84a", 0.9 * (1 - r / (W * 0.75))); }
      for (const c of E.cast) {
        let hop = 0; const dist = Math.abs(c.x - cx);
        for (const b of E.beats) { const ph = t - b - dist / RS; if (ph >= 0 && ph < 0.32) hop = Math.max(hop, Math.sin((Math.PI * ph) / 0.32)); }
        d.chr(c.st, c.x, 128 - hop * 12, { blink: blinkAt(t, c.seed) && !hop });
      }
      // 스피커(검은 캡슐 + 패브릭 점)
      const w = 74 * (1 + 0.08 * e), h = 26 * (1 - 0.12 * e), x0 = cx - w / 2, y0 = 160 - h;
      if (e > 0) d.glow(cx, 158, 60, "#ffd84a", e * 0.6, 14);
      d.ell(cx, 161, w / 2 + 2, 4, "#000", 0.5);
      d.rr(x0, y0, w, h, h / 2, "#17171d");
      for (let y = y0 + 4; y < y0 + h - 3; y += 3) for (let x = x0 + 6; x < x0 + w - 6; x += 3) d.P(x, y, "#2c2c36");
      d.rr(x0 + 3, y0 + 1, w - 6, 2, 1, "#34343f");
      d.R(cx - 7, y0 + h - 7, 14, 1, "#8a8a96");
      for (let i = 0; i < 5; i++) d.R(cx - 14 + i * 7, y0 + 2, 2, 1, "#5a5a66");
    },
  },
  // 2 메타 퀘스트 3S: 헤드셋을 쓰는 순간 광장이 위에서부터 격자 세계로 → 날아오는 블록을 깨부순다
  vr: {
    dur: 4.3, copy: "지금 계신 이 광장,\n다음엔 안에서.",
    init(E) {
      const { W } = E; E.cubes = [2.05, 2.55, 3.0, 3.45].map((hit, i) => ({ hit, side: i % 2 ? 1 : -1, done: false }));
      E.at(0.15, () => E.fx.whoosh()); E.at(0.95, () => E.fx.scan());
      E.at(1.15, () => E.T("ld", "LOADING NEW WORLD…", W / 2, 16, "ga-chip")); E.at(1.95, () => E.out("ld"));
      E.cubes.forEach((c, i) => E.at(c.hit, () => { c.done = true; E.fx.laser(); E.shake = 1.5; const x = W / 2 + c.side * 22, y = 100;
        for (let k = 0; k < 22; k++) E.parts.push({ x, y, vx: (Math.random() - 0.5) * 160, vy: (Math.random() - 0.8) * 120, g: 160, l: 0.7, s: 2, c: ["#2f6bff", "#7af0ff", "#ffffff"][k % 3] });
        E.T("p" + i, "+100", x + c.side * 14, y - 20, "ga-pts"); }));
    },
    draw(E, t) {
      const { W, d } = E, cx = W / 2, sy = clamp((t - 0.95) / 0.8) * (VH + 4), feet = 172, s = 3;
      // 광장(아래)
      for (let y = 0; y < 96; y++) d.R(0, y, W, 1, "#0d0c24");
      for (let y = 96; y < VH; y++) d.R(0, y, W, 1, (y >> 3) % 2 ? "#1f2a24" : "#223028");
      E.crowd.slice(0, 4).forEach((st, i) => d.chr(st, W * [0.12, 0.27, 0.73, 0.88][i], 112, { s: 1, blink: blinkAt(t, i) }));
      d.poly([[W * 0.82, 40], [W * 0.82 - 16, 96], [W * 0.82 + 16, 96]], "#1f6b3a");
      // 격자 세계(위에서부터 스캔)
      if (sy > 0) {
        g2(E).save(); E.g.beginPath(); E.g.rect(0, 0, W, sy); E.g.clip();
        for (let y = 0; y < 80; y++) d.R(0, y, W, 1, y < 50 ? "#03041a" : y < 70 ? "#071040" : "#0b1a66");
        for (let y = 80; y < VH; y++) d.R(0, y, W, 1, "#02030f");
        for (let i = -12; i <= 12; i++) d.line(cx + i * 5, 80, cx + i * 70, VH, "#2f6bff", 0.75);
        for (let k = 0; k < 9; k++) { const f = ((k + (t * 1.6) % 1) / 9), y = 80 + Math.pow(f, 2.2) * 100; d.R(0, y, W, 1, "#2f6bff", 0.4 + f * 0.5); }
        for (let i = 0; i < 26; i++) d.P((i * 97.3) % W, (i * 31.7) % 70, "#7af0ff", 0.4 + 0.4 * Math.sin(t * 3 + i));
        E.g.restore();
        d.R(0, sy - 1, W, 2, "#e6f6ff"); d.R(0, sy - 3, W, 2, "#7af0ff", 0.4);
      }
      // 날아오는 블록
      for (const c of E.cubes) {
        if (c.done || t < c.hit - 0.75) continue;
        const p = ei((t - (c.hit - 0.75)) / 0.75), sz = Math.round(4 + p * 18), x = cx + c.side * (70 * (1 - p) + 22) - sz / 2, y = 82 + p * 14 - sz / 2;
        d.R(x, y, sz, sz, "#1a3cc8"); d.R(x, y, sz, Math.max(1, sz / 4), "#6fa0ff"); d.R(x, y, Math.max(1, sz / 5), sz, "#2f6bff"); d.R(x, y, sz, 1, "#bfe6ff"); d.R(x + sz - 1, y, 1, sz, "#bfe6ff");
      }
      // 모델 + 헤드셋 + 컨트롤러(블록을 칠 때 휘두름)
      const sw = E.cubes.reduce((m, c) => (t >= c.hit && t < c.hit + 0.25 ? c.side * (1 - (t - c.hit) / 0.25) : m), 0);
      d.chr(E.model.style, cx, feet, { s, blink: blinkAt(t) && t < 0.9, rot: sw * 0.08 });
      const eyeY = feet - (SH - 9) * s, hy = lerp(eyeY - 46, eyeY, eo(t / 0.9));
      d.R(cx - 15, hy - 1, 30, 2, "#5a5a66");
      d.rr(cx - 13, hy - 6, 26, 12, 4, "#f1f1f4"); d.R(cx - 11, hy + 4, 22, 2, "#c9c9d2");
      for (const [ox, oy] of [[-7, -1], [-3, 2], [4, -1], [7, 2]]) d.R(cx + ox - 1, hy + oy - 1, 2, 2, "#1d1d24");
      if (t > 1.75) for (const sd of [-1, 1]) { const hx = cx + sd * 19 + (sw * sd > 0 ? sw * 8 : 0), hy2 = feet - 40 - (sw * sd > 0 ? 8 : 0); d.rr(hx - 4, hy2 - 3, 8, 7, 3, "#f1f1f4"); d.R(hx - 1, hy2 + 3, 2, 6, "#e0e0e6"); }
    },
  },
  // 3 미니츄 라벨프린터: 라벨이 지이익 나와 모니터·머그컵·모델 이마에 차례로 붙는다
  label: {
    dur: 4.3, copy: "말로 하면 잔소리,\n붙이면 정리.",
    init(E) {
      const { W } = E, DY = 124; E.DY = DY; E.px = W * 0.6; E.mx = W * 0.2; E.ux = W * 0.42; E.mo = W * 0.84;
      E.tg = [[E.mx, 86, "최종 아님", -6], [E.ux + 1, DY - 9, "내 컵", 6], [E.mo, 128 - 44, "올해 수고함", -4]];
      E.prints = [0.3, 1.4, 2.5];
      E.prints.forEach((p, i) => { E.at(p, () => E.fx.zip()); E.at(p + 0.85, () => { E.fx.pop(); E.shake = 1; }); });
      E.at(3.05, () => E.T("ex", "!", E.mo + 14, 66, "ga-bub")); E.at(3.6, () => E.out("ex"));
    },
    draw(E, t) {
      const { W, d, DY } = E;
      for (let y = 0; y < DY; y++) d.R(0, y, W, 1, y % 14 === 0 ? "#22254a" : "#1d2042");
      d.rr(W * 0.36, 22, 34, 26, 2, "#f3efe3"); d.R(W * 0.36, 22, 34, 6, "#e0203a"); for (let i = 0; i < 12; i++) d.R(W * 0.36 + 4 + (i % 6) * 5, 32 + Math.floor(i / 6) * 6, 3, 3, i === 9 ? "#e0203a" : "#c9c2ae");
      d.chr(E.model.style, E.mo, 128, { blink: blinkAt(t) || (t > 3.05 && t < 3.25) });
      if (t > 3.1) { d.R(E.mo - 9, 128 - 36, 3, 2, "#ff7a8a", 0.6); d.R(E.mo + 6, 128 - 36, 3, 2, "#ff7a8a", 0.6); }
      d.R(0, DY, W, 5, "#8a5a32"); d.R(0, DY + 5, W, VH, "#4a2c16"); for (let x = 30; x < W; x += 52) d.R(x, DY + 5, 1, VH, "#3a2210");
      // 모니터
      const mx = E.mx; d.R(mx - 4, DY - 10, 8, 10, "#2a2a33"); d.R(mx - 12, DY - 2, 24, 2, "#2a2a33");
      d.rr(mx - 32, 62, 64, 46, 3, "#15151c"); d.R(mx - 29, 65, 58, 38, "#2b4a8c");
      for (let i = 0; i < 5; i++) d.R(mx - 25, 70 + i * 6, 20 + ((i * 13) % 26), 2, "#5f86d6");
      // 머그컵
      const ux = E.ux; d.rr(ux - 7, DY - 17, 14, 17, 2, "#f6f3ea"); d.R(ux - 7, DY - 17, 14, 2, "#d9d3c2"); d.ringE(ux + 9, DY - 9, 3, 4, "#f6f3ea");
      for (let i = 0; i < 3; i++) d.P(ux - 3 + i * 3 + Math.round(Math.sin(t * 4 + i) * 1.2), DY - 22 - ((t * 10 + i * 4) % 8), "#ffffff", 0.5);
      // 프린터
      const px = E.px, py = DY - 28; d.ell(px, DY, 20, 2, "#000", 0.35);
      d.rr(px - 18, py, 36, 28, 5, "#fbf6d8"); d.rr(px - 18, py + 16, 36, 12, 4, "#f2e79a"); d.R(px - 12, py + 4, 24, 2, "#3a3420");
      d.ringE(px, py + 21, 4, 3, "#fffbe6"); d.P(px, py + 21, "#d8cf90");
      for (const [i, p] of E.prints.entries()) {
        const k = (t - p) / 0.45;
        if (k > 0 && k < 1.9) { const h = Math.round(clamp(k) * 16), lift = k > 1 ? (k - 1) * 30 : 0; d.R(px - 7, py + 4 - h - lift, 14, h, "#ffffff"); for (let j = 0; j < h - 4; j += 3) d.R(px - 5, py + 6 - h - lift + j, 6 + ((j * 7) % 5), 1, "#1c1624"); }
        // 라벨: 슬롯 위 → 포물선 → 붙는다(붙은 뒤엔 살짝 기울어 그대로)
        const [tx, ty, txt, rot] = E.tg[i], f = clamp((t - p - 0.45) / 0.4);
        if (t > p + 0.45) {
          const x = lerp(px, tx, eo(f)), y = lerp(py - 22, ty, f) - Math.sin(Math.PI * f) * 30;
          const el = E.T("lb" + i, txt, x, y, "ga-lbl"); el.style.transform = `translate(-50%, -50%) rotate(${(f < 1 ? f * 360 + rot : rot).toFixed(0)}deg) scale(${f < 1 ? 0.6 + f * 0.4 : 1})`;
        }
      }
    },
  },
  // 4 애플워치 SE3: 손목 클로즈업(모델 피부색) → 10:09 → 진동 → 아까 달리기 걸음 수 → 링 세 개가 닫힌다
  watch: {
    dur: 4.4, copy: "아까 그 걸음,\n손목은 다 셌습니다.",
    init(E) {
      const { W } = E, WX = W / 2, WY = 90; E.WX = WX; E.WY = WY; E.hap = -9;
      const n = E.race?.n | 0; E.steps = n > 0 ? n : 0; const r0 = E.steps ? 1.95 : 1.0;
      E.ringT = r0;
      E.T("clk", "10:09", WX, WY, "ga-clk");
      E.at(0.75, () => { E.out("clk"); E.hap = E.tt; E.fx.haptic(); });
      if (E.steps) {
        E.at(0.85, () => { E.T("s0", E.race.name ? `달리기 MVP ${E.race.name}` : "테이블 달리기", WX, WY - 18, "ga-wsm"); E.T("sn", "0", WX, WY + 2, "ga-wnum"); E.T("sl", "걸음", WX, WY + 20, "ga-wsm"); });
        for (let i = 0; i < 12; i++) E.at(0.9 + i * 0.07, () => E.fx.tick());
        E.at(1.85, () => ["s0", "sn", "sl"].forEach((k) => E.out(k)));
      } else E.at(0.85, () => E.T("s0", "오늘 활동", WX, WY - 22, "ga-wsm"));
      E.at(r0 + 1.15, () => { E.fx.chime(); E.hap = E.tt; E.fx.haptic(); E.out("s0"); E.T("ok", "목표 달성 ✓", WX, WY + 24, "ga-wok"); for (let k = 0; k < 14; k++) E.parts.push({ x: WX, y: WY - 4, vx: Math.cos(k) * 70, vy: Math.sin(k) * 70, g: 30, l: 0.6, kind: "spark", c: ["#ff2d55", "#a6ff00", "#00e0ff"][k % 3] }); });
    },
    draw(E, t) {
      const { W, d, WX, WY } = E, skin = E.model.style.skin || "#f3c9a4", top = E.model.style.topColor || "#3a6bd8";
      if (E.steps && t > 0.85 && t < 1.85) { const el = E.txt.get("sn"); if (el) el.textContent = Math.round(E.steps * eo((t - 0.85) / 0.8)).toLocaleString(); }
      for (let y = 0; y < VH; y++) d.R(0, y, W, 1, y < 60 ? "#1a1222" : y < 120 ? "#21162a" : "#2a1c30");
      d.glow(WX, WY, 90, "#3a2448", 0.8, 70);
      // 팔(조금 기울어진 띠) + 소매
      for (let x = -4; x < W + 4; x++) { const y0 = 66 + (x - WX) * 0.08, h = 50; d.R(x, y0, 1, h, skin); d.R(x, y0 + h - 7, 1, 7, shade(skin, -0.12)); d.R(x, y0, 1, 2, shade(skin, 0.08)); }
      for (let x = -4; x < W * 0.16; x++) { const y0 = 62 + (x - WX) * 0.08; d.R(x, y0, 1, 58, top); d.R(x, y0 + 52, 1, 6, shade(top, -0.2)); }
      const hk = t - E.hap, jx = hk >= 0 && hk < 0.35 ? (Math.floor(hk * 40) % 2 ? 1 : -1) : 0, X = WX + jx;
      d.R(X - 20, 0, 40, VH, "#1d2433"); for (let y = 140; y < VH; y += 9) d.R(X - 1, y, 2, 3, "#0f1420");
      d.rr(X - 31, WY - 39, 62, 78, 13, "#e6d7bf"); d.rr(X - 31, WY - 39, 62, 3, 3, "#f5ead8"); d.rr(X - 28, WY - 36, 56, 72, 11, "#08080a");
      d.rr(X + 30, WY - 16, 5, 11, 2, "#d9c8ad"); d.R(X + 31, WY - 14, 3, 1, "#b8a888"); d.rr(X + 30, WY + 2, 3, 12, 1, "#d9c8ad");
      // 링
      if (t > E.ringT) {
        const p = clamp((t - E.ringT) / 1.1), cy = WY - 4;
        [[22, "#ff2d55", 1], [16, "#a6ff00", 0.92], [10, "#00e0ff", 0.84]].forEach(([r, c, sp]) => { d.arc(X, cy, r, 5, 0, Math.PI * 2, shade(c, -0.7)); d.arc(X, cy, r, 5, 0, Math.PI * 2 * eo(clamp(p / sp)), c); });
      }
    },
  },
  // 5 춘식이 노랑별 쿠션: 야근하다 엎드리면 별이 날아와 머리 밑으로 쏙 → Zzz
  star: {
    dur: 4.4, copy: "오늘 밤은\n별 베고 주무세요.",
    init(E) {
      const { W } = E; E.DY = 126; E.mx = W * 0.46; E.sx = E.mx + 17; E.sy = E.DY - 11; E.mon = W * 0.8;
      E.at(0.05, () => E.fx.typing(0.9)); E.T("ty", "타닥타닥…", E.mx, 52, "ga-cap"); E.at(1.0, () => E.out("ty"));
      E.at(1.4, () => E.fx.whoosh()); E.at(2.0, () => { E.fx.plop(); E.fx.pop(); E.shake = 1; });
      E.at(2.2, () => E.fx.lullaby()); E.at(2.7, () => E.fx.click());
      [2.35, 2.85, 3.35, 3.85].forEach((z, i) => E.at(z, () => E.T("z" + i, i % 2 ? "z" : "Z", E.sx + 6, E.sy - 18, "ga-z")));
    },
    draw(E, t) {
      const { W, d, DY, mx } = E, off = t > 2.7;
      for (let y = 0; y < DY; y++) d.R(0, y, W, 1, "#121433");
      // 창문 밤하늘 + 달
      d.R(W * 0.05, 18, W * 0.28, 70, "#0a0b22"); d.disc(W * 0.27, 34, 7, "#fff3c4"); d.disc(W * 0.27 + 3, 32, 6, "#0a0b22");
      for (let i = 0; i < 14; i++) d.P(W * 0.05 + ((i * 37.7) % (W * 0.28)), 20 + ((i * 23.3) % 66), "#fff", 0.4 + 0.5 * Math.abs(Math.sin(t * 2 + i)));
      d.R(W * 0.05, 52, W * 0.28, 2, "#2a2c55"); d.R(W * 0.05 + W * 0.14, 18, 2, 70, "#2a2c55");
      // 모니터 빛
      if (!off) d.glow(E.mon, DY - 30, 70, "#3a6bff", 0.35, 50);
      const slump = eo((t - 1.0) / 0.35) * 0.85 + (t > 2.0 && t < 2.25 ? Math.sin((t - 2.0) * 25) * 0.06 : 0);
      const o = { dir: 2, step: 0, blink: t > 1.1 || blinkAt(t), rot: slump, pivot: 12 };
      const typing = t < 1.0 ? (Math.floor(t * 12) % 2) : 0;
      d.chr(E.model.style, mx, 152 - typing, o);
      d.R(0, DY, W, 4, "#6a4426"); d.R(0, DY + 4, W, VH, "#3a2414");
      d.R(E.mon - 3, DY - 8, 6, 8, "#2a2a33"); d.rr(E.mon - 22, DY - 40, 44, 32, 2, "#15151c"); d.R(E.mon - 19, DY - 37, 38, 26, off ? "#0c0d18" : "#2b4a8c");
      if (!off) for (let i = 0; i < 4; i++) d.R(E.mon - 15, DY - 33 + i * 5, 12 + ((i * 11) % 18), 2, "#5f86d6");
      // 별(날아오기 → 착지)
      const f = clamp((t - 1.4) / 0.6);
      if (t > 1.4) {
        const sx = lerp(W + 20, E.sx, eo(f)), sy = lerp(-20, E.sy, f) - Math.sin(Math.PI * f) * 10, sq = t > 2.0 && t < 2.2 ? 1 - (t - 2.0) * 1.5 : 1;
        if (f < 1) for (let k = 1; k < 8; k++) d.sparkle(lerp(W + 20, E.sx, eo(f - k * 0.03)), lerp(-20, E.sy, f - k * 0.03), 2, "#ffe98a", 0.7 - k * 0.08);
        drawStarPillow(E, sx, sy, sq);
      }
      if (off) d.R(0, 0, W, VH, "#05061a", 0.28);
    },
  },
  // 6 테팔 미니 믹서기: 올해의 말들이 컵에 쏟아져 → 위잉 → 스무디 → 모델이 마시고 "캬!"
  mixer: {
    dur: 4.3, copy: "최종_진짜최종,\n전부 갈아 넣었습니다.",
    init(E) {
      const { W } = E; E.cx = W * 0.44; E.layers = [];
      E.words = [["야근", "#ff6a6a"], ["피드백", "#ffb84a"], ["최종_최종", "#6ad0ff"], ["급건", "#b48aff"], ["수정요청", "#7ef08a"]].map(([w, c], i) => ({ w, c, t0: 0.1 + i * 0.24, x: E.cx + [-26, 22, -10, 28, -2][i], in: false }));
      E.words.forEach((o, i) => { const el = E.T("w" + i, o.w, o.x, -10, "ga-word"); el.style.background = o.c; });
      E.at(1.45, () => E.fx.plop()); E.at(1.6, () => E.fx.buzz(1.2)); E.at(3.3, () => E.fx.slurp());
      E.at(3.5, () => { E.T("ka", "캬!", E.cx + 40, 84, "ga-bub"); E.fx.pop(); for (let k = 0; k < 10; k++) E.parts.push({ x: E.cx + 44, y: 84, vx: (Math.random() - 0.3) * 80, vy: -60 - Math.random() * 40, g: 120, l: 0.7, kind: "spark", c: "#ffe98a" }); });
    },
    draw(E, t) {
      const { W, d, cx } = E, CT = 158;
      for (let y = 0; y < CT; y++) d.R(0, y, W, 1, "#16303a");
      for (let y = 8; y < CT; y += 16) d.R(0, y, W, 1, "#1d3c47"); for (let x = 8; x < W; x += 16) d.R(x, 0, 1, CT, "#1d3c47");
      d.R(0, CT, W, 3, "#e4dccb"); d.R(0, CT + 3, W, VH, "#8a7d68");
      // 말 블록이 떨어져 컵으로
      for (const [i, o] of E.words.entries()) {
        if (o.in) continue; const k = t - o.t0; if (k < 0) continue;
        const y = -10 + 160 * k * k * 1.4, tgtY = 96;
        const x = lerp(o.x, cx, clamp((y - 20) / 76));
        if (y >= tgtY) { o.in = true; E.layers.push(o.c); E.fx.plop(); E.txt.get("w" + i)?.classList.add("gone"); continue; }
        E.T("w" + i, o.w, x, y, "ga-word");
      }
      const bl = clamp((t - 1.6) / 1.2), jx = t > 1.6 && t < 2.8 ? (Math.floor(t * 30) % 2 ? 1 : -1) : 0, X = cx + jx;
      // 컵: 아래 세이지색 몸통 + 투명 컵 + 은색 뚜껑
      const top = 98, mid = 132, bot = CT, w = 32;
      d.ell(X, bot, 20, 2, "#000", 0.3);
      const fill = Math.min(E.layers.length, 5) * 6.6;
      for (let y = mid - 1; y > mid - 1 - fill; y--) {
        const li = Math.floor((mid - 1 - y) / 6.6), base = E.layers[li] || "#fff";
        let c = base;
        if (bl > 0) { const sw = Math.sin((y * 0.5) + t * 18) * 0.5 + 0.5; c = mix(mix(base, E.layers[(li + 1) % E.layers.length] || base, sw * (1 - bl)), mix("#ff9ab0", "#ffc48a", (mid - y) / 34), bl); }
        if (t > 3.2) { const sip = clamp((t - 3.2) / 0.6) * fill * 0.5; if (y < mid - 1 - fill + sip) continue; }
        d.R(X - w / 2 + 2, y, w - 4, 1, c, 0.92);
      }
      d.R(X - w / 2, top, 1, mid - top, "#d8eef0", 0.8); d.R(X + w / 2 - 1, top, 1, mid - top, "#d8eef0", 0.8); d.R(X - w / 2 + 3, top + 3, 2, mid - top - 8, "#ffffff", 0.35);
      d.rr(X - w / 2, mid, w, bot - mid, 3, "#7fa595"); for (let y = mid + 2; y < bot - 2; y += 3) d.line(X - w / 2 + 2, y, X - w / 2 + 8, y + 5, "#6b9283");
      for (let y = mid + 2; y < bot - 2; y += 3) d.line(X + 2, y, X + 8, y + 5, "#6b9283");
      d.R(X - 2, mid + 5, 4, 2, "#e8f0ec"); d.R(X - 1, mid + 9, 2, 2, "#e8f0ec");
      // 뚜껑: 1.45초에 탁 닫힘, 마실 땐 열림
      const lidOn = t > 1.45 && t < 3.15, ly = lidOn ? top - 9 : t > 3 ? CT - 9 : top - 30 + Math.sin(t * 3) * 2, lx = lidOn ? X : t > 3 ? X - 44 : X + 26;
      d.rr(lx - w / 2 - 1, ly, w + 2, 9, 2, "#c9ccd2"); d.R(lx - w / 2, ly, w, 2, "#eceef2"); d.ringE(lx + w / 2 + 4, ly + 10, 4, 7, "#7fa595");
      if (bl > 0 && bl < 1) for (let k = 0; k < 3; k++) d.P(X - 10 + Math.random() * 20, mid - 4 - Math.random() * fill, "#ffffff", 0.8);
      // 모델: 오른쪽에서 걸어와 마신다
      if (t > 2.75) { const k = clamp((t - 2.75) / 0.45), x = lerp(W + 20, cx + 40, k); d.chr(E.model.style, x, CT, { dir: 2, flip: true, step: k < 1 ? walkStep(t) : 0, blink: blinkAt(t) || t > 3.5 }); }
    },
  },
  // 7 루메나 무드등: 모니터 파란빛만 남은 어둠 → 딸깍, 따뜻한 빛이 퍼지고 사람들이 그 빛 안으로 모인다
  lamp: {
    dur: 4.4, copy: "모니터 끄고,\n이거 켜고.",
    init(E) {
      const { W } = E; E.lx = W * 0.54; E.mon = W * 0.13;
      E.walk = [{ st: E.model.style, x0: E.mon + 4, x1: E.lx - 30, t0: 1.35, t1: 2.2 }, ...E.crowd.slice(0, 3).map((st, i) => ({ st, x0: i === 2 ? -16 : W + 16, x1: E.lx + [32, 56, -56][i], t0: 1.7 + i * 0.25, t1: 2.7 + i * 0.25 }))];
      E.at(0.05, () => E.fx.typing(0.8)); E.at(1.0, () => { E.fx.click(); E.fx.warm(); }); E.at(1.25, () => E.fx.click());
      E.dark = document.createElement("canvas"); E.dark.width = W; E.dark.height = VH;
    },
    draw(E, t) {
      const { W, d, lx } = E, FY = 118;
      for (let y = 0; y < FY; y++) d.R(0, y, W, 1, "#2a2440"); for (let y = FY; y < VH; y++) d.R(0, y, W, 1, "#3a3150");
      for (let x = 10; x < W; x += 40) d.R(x, 30, 22, 30, "#3a3358");
      d.rr(W * 0.62, 100, 70, 22, 6, "#5a4a78"); d.rr(W * 0.62 + 4, 92, 62, 14, 5, "#6a5a8a");
      // 모니터 책상
      d.R(E.mon - 22, 128, 44, 4, "#5a4030"); d.R(E.mon - 20, 132, 3, 20, "#3a2a20"); d.R(E.mon + 17, 132, 3, 20, "#3a2a20");
      d.rr(E.mon - 16, 104, 32, 22, 2, "#15151c"); d.R(E.mon - 14, 106, 28, 17, t < 1.25 ? "#3a6bff" : "#0c0d18");
      for (const w of E.walk) {
        const k = clamp((t - w.t0) / (w.t1 - w.t0)), x = lerp(w.x0, w.x1, k), moving = k > 0 && k < 1;
        if (w.st === E.model.style && t < w.t0) d.chr(w.st, x, 156, { dir: 1, blink: false });
        else if (t > w.t0 || w.st === E.model.style) d.chr(w.st, x, 160, { dir: moving ? 2 : 0, flip: moving && w.x1 < w.x0, step: moving ? walkStep(t) : 0, blink: blinkAt(t, w.x1) });
      }
      // 무드등
      const on = t > 1.0, ly = 160;
      d.ell(lx, ly, 10, 2, "#000", 0.4); d.poly([[lx - 7, ly], [lx + 7, ly], [lx + 3, ly - 20], [lx - 3, ly - 20]], on ? "#d8f0e0" : "#7a9a88");
      d.rr(lx - 19, ly - 32, 38, 13, 6, on ? "#e8f8ee" : "#8aa898"); d.R(lx - 18, ly - 21, 36, 2, on ? "#bfe0cc" : "#6a8878"); if (on) d.R(lx - 12, ly - 30, 10, 2, "#ffffff");
      // 어둠 + 빛(디더)
      const lr = on ? eo((t - 1.0) / 0.9) * 105 : 0, mr = t < 1.25 ? 46 : t < 1.5 ? 46 * (1 - (t - 1.25) / 0.25) : 0;
      const dg = E.dark.getContext("2d"), im = dg.createImageData(W, VH), px = new Uint32Array(im.data.buffer);
      for (let y = 0; y < VH; y++) for (let x = 0; x < W; x++) {
        const a = lr ? 1 - Math.hypot(x - lx, (y - (ly - 24)) * 1.3) / lr : 0, b = mr ? 1 - Math.hypot(x - E.mon, (y - 115) * 1.2) / mr : 0, L = Math.max(a * 1.25, b * 0.9);
        const dark = 0.9 * (1 - clamp(L)); const lv = Math.floor(dark * 4 + BAYER[((y & 3) * 4) + (x & 3)]) / 4;
        if (lv > 0) px[y * W + x] = ((Math.round(lv * 235) << 24) | (b > a ? 0x1a0a04 : 0x0a0408)) >>> 0;
      }
      dg.putImageData(im, 0, 0); E.g.drawImage(E.dark, 0, 0);
      if (lr) d.glow(lx, ly - 26, Math.round(lr * 0.7), "#ffcf8a", 0.3, Math.round(lr * 0.55));
      if (mr) d.glow(E.mon, 112, Math.round(mr), "#3a6bff", 0.25, Math.round(mr * 0.8));
      if (t > 2.9) for (let k = 0; k < 3; k++) { const ph = (t * 0.6 + k / 3) % 1; d.sparkle(lx - 30 + k * 30, 120 - ph * 50, 1, "#ffe0b0", 1 - ph); }
    },
  },
  // 8 소니 노캔 헤드폰: 말풍선 폭탄 → 헤드폰을 쓰는 순간 전부 터지고 소리가 뚝 → 잔잔한 음악만
  phones: {
    dur: 4.4, copy: "\"잠깐 통화돼요?\"\n이제 안 들립니다.",
    init(E) {
      const { W } = E, B = [["이거 오늘까지 가능?", 0.2, 0.2], ["잠깐 통화돼요?", 0.8, 0.17], ["☎ 따르릉", 0.13, 0.48], ["회의 5분 전!", 0.86, 0.45], ["급한 건데요…", 0.22, 0.76], ["수정 하나만…", 0.79, 0.74], ["메일 보셨어요?", 0.5, 0.1], ["타닥타닥타닥", 0.66, 0.9]];
      E.bubs = B.map(([s, x, y], i) => ({ s, x: x * W, y: y * VH, t: 0.1 + i * 0.2 }));
      E.bubs.forEach((b, i) => E.at(b.t, () => { E.T("b" + i, b.s, b.x, b.y, "ga-bub"); E.shake = 0.8; i === 2 ? E.fx.ring() : E.fx.chat(); }));
      E.at(0.1, () => E.fx.typing(1.8)); E.at(1.0, () => E.fx.ring());
      E.at(1.85, () => E.fx.whoosh());
      E.at(2.15, () => { E.fx.pop(); duckBgm(true); E.ducked = true; E.bubs.forEach((_, i) => E.txt.get("b" + i)?.classList.add("pop")); });
      E.at(2.7, () => E.fx.calm());
      E.at(E.dur + 0.8, () => { duckBgm(false); E.ducked = false; });
    },
    draw(E, t) {
      const { W, d } = E, cx = W / 2, feet = 176, s = 3, calm = clamp((t - 2.15) / 0.5);
      for (let y = 0; y < 118; y++) d.R(0, y, W, 1, "#20233f");
      for (let x = 6; x < W; x += 44) { d.R(x, 14, 32, 40, "#2c3160"); d.R(x + 15, 14, 2, 40, "#20233f"); }
      for (let y = 118; y < VH; y++) d.R(0, y, W, 1, "#2a2c48");
      for (const x of [W * 0.12, W * 0.32, W * 0.68, W * 0.88]) { d.R(x - 18, 108, 36, 3, "#5a4030"); d.rr(x - 9, 92, 18, 14, 1, "#15151c"); d.R(x - 7, 94, 14, 10, t < 2.15 ? (Math.floor(t * 6 + x) % 2 ? "#ff5a5a" : "#3a6bff") : "#2b4a8c"); }
      const shake = t < 2.15 && t > 0.3 ? (Math.floor(t * 18) % 2 ? 1 : -1) : 0;
      d.chr(E.model.style, cx + shake, feet, { s, blink: blinkAt(t) || t > 2.4 });
      const headTop = feet - (SH - 1) * s, eyeY = feet - (SH - 9) * s;
      if (t > 0.8 && t < 2.15) { const k = (t * 1.5) % 1; d.R(cx + 20, headTop + 10 + k * 8, 3, 4, "#7ac8ff", 1 - k); }
      // 헤드폰
      if (t > 1.85) {
        const k = eo((t - 1.85) / 0.3), dy = (1 - k) * -70;
        d.arc(cx, eyeY - 6 + dy, 24, 4, Math.PI * 1.5, Math.PI * 2, "#1c1c22"); d.arc(cx, eyeY - 6 + dy, 24, 4, 0, Math.PI * 0.5, "#1c1c22");
        for (const sd of [-1, 1]) { d.rr(cx + sd * 23 - 6, eyeY - 6 + dy, 12, 17, 5, "#1c1c22"); d.rr(cx + sd * 23 - 4, eyeY - 3 + dy, 8, 11, 3, "#3a3a44"); }
      }
      if (calm > 0) { d.R(0, 0, W, VH, "#1a2a6a", calm * 0.35); if (t > 2.6) for (let k = 0; k < 4; k++) { const ph = ((t - 2.6) * 0.35 + k / 4) % 1; d.bmp(NOTE, cx - 60 + k * 36 + Math.sin(t + k) * 5, 110 - ph * 90, 2, "#cfe0ff", Math.sin(Math.PI * ph)); } }
    },
  },
  // 9 생과방 전통차: 먹선 산 + 보자기 매듭이 스르륵 풀리고 찻잔에 김(가야금)
  tea: {
    dur: 4.5, copy: "급한 건 내년에.\n오늘은 차 한 잔.",
    init(E) {
      const { W } = E; E.at(0.1, () => E.fx.gayageum()); E.at(2.9, () => E.T("hu", "후~", W * 0.2 + 14, 70, "ga-bub")); E.at(3.8, () => E.out("hu"));
      E.petals = Array.from({ length: 9 }, (_, i) => ({ x0: Math.random() * W * 0.6, y0: -10 - Math.random() * 30, t0: i * 0.45, sp: 18 + Math.random() * 10 }));
    },
    draw(E, t) {
      const { W, d } = E, cx = W / 2 + 8, TY = 132;
      for (let y = 0; y < TY; y++) for (let x = 0; x < W; x += 4) d.R(x, y, 4, 1, ((x * 7 + y * 13) % 23) < 2 ? "#e6d6b4" : "#efe2c4");
      d.disc(W * 0.8, 34, 10, "#d8553f");
      const mtn = (x, k) => 70 + Math.sin(x * 0.03 + k) * 16 + Math.sin(x * 0.011 + k * 2) * 20;
      for (let x = 0; x < W; x++) { const y1 = mtn(x, 0) + 10, y2 = mtn(x, 2.1) + 34; for (let y = Math.round(y1); y < TY; y++) d.P(x, y, y < y1 + 3 && BAYER[((y & 3) * 4) + (x & 3)] > 0.5 ? "#d8cbb0" : "#c9bba0"); for (let y = Math.round(y2); y < TY; y++) d.P(x, y, y < y2 + 3 && BAYER[((y & 3) * 4) + (x & 3)] > 0.5 ? "#b9ad97" : "#a99c84"); }
      d.chr(E.model.style, W * 0.2, 150, { blink: blinkAt(t) || (t > 2.9 && t < 3.6) });
      d.R(0, TY, W, 4, "#7a5233"); d.R(0, TY + 4, W, VH, "#5a3a22");
      // 보자기
      const u = eo((t - 0.6) / 0.9);
      if (u > 0) d.poly([[cx - 26 - u * 22, TY + 1], [cx, TY - 4], [cx + 26 + u * 22, TY + 1], [cx, TY + 6 + u * 4]], "#c79f73");
      if (u > 0.25) {
        d.rr(cx - 24, TY - 18, 48, 18, 2, "#f3ead6"); d.R(cx - 24, TY - 18, 48, 2, "#ffffff");
        ["#6a9a4a", "#b8423a", "#8a5a30", "#d8a83a"].forEach((c, i) => { d.R(cx - 20 + i * 11, TY - 14, 9, 10, c); d.R(cx - 20 + i * 11, TY - 14, 9, 2, shade(c, 0.25)); });
      }
      if (u < 1) {
        const h = Math.round(30 * (1 - u)); d.rr(cx - 28, TY - h, 56, h, 6, "#c79f73"); d.R(cx - 28, TY - h + Math.round(h * 0.4), 56, 1, "#a77c52");
        if (u < 0.6) { const k = 1 - u / 0.6; d.ell(cx - 8, TY - h - 4 * k, Math.round(7 * k), Math.round(4 * k), "#b0855a"); d.ell(cx + 8, TY - h - 4 * k, Math.round(7 * k), Math.round(4 * k), "#b0855a"); d.disc(cx, TY - h, Math.round(4 * k), "#8f6340"); }
      }
      // 찻잔 + 김
      const tx = cx + 52; d.ell(tx, TY, 12, 2, "#e8e4da"); d.rr(tx - 8, TY - 11, 16, 10, 3, "#bcd8c4"); d.R(tx - 8, TY - 11, 16, 2, "#7a5a32");
      if (t > 1.6) for (let k = 0; k < 3; k++) for (let j = 0; j < 14; j++) { const y = TY - 14 - j * 2 - ((t * 12) % 2), x = tx - 4 + k * 4 + Math.sin(j * 0.5 + t * 3 + k) * 2; d.P(x, y, "#ffffff", clamp((t - 1.6) * 2) * (1 - j / 14) * 0.7); }
      for (const p of E.petals) { const k = t - p.t0; if (k < 0) continue; const x = p.x0 + k * p.sp * 1.4, y = p.y0 + k * p.sp + Math.sin(k * 3) * 4; d.R(x, y, 2, 2, "#f2a0b4"); d.P(x + 1, y, "#ffd0dc"); }
    },
  },
  // 10 갤럭시워치 9: 베젤을 돌리면 시곗바늘이 빨리 돌아 자정 → 2027 폭죽
  galaxy: {
    dur: 4.3, copy: "베젤 한 바퀴면,\n2027.",
    init(E) {
      const { W } = E; E.WX = W / 2; E.WY = 88;
      E.T("dt", "12.31", E.WX, E.WY + 20, "ga-date");
      let tt = 0.4; for (let i = 0; tt < 2.25; i++) { const k = (tt - 0.4) / 1.85; E.at(tt, () => E.fx.tick()); tt += lerp(0.2, 0.035, k); }
      E.at(2.3, () => { E.fx.chime(); E.out("dt"); E.T("yr", "2027", E.WX, E.WY + 2, "ga-yr"); });
      [2.45, 2.85, 3.25].forEach((b, i) => E.at(b, () => { E.fx.firework(); const x = E.WX + [-70, 72, -40][i], y = [40, 46, 140][i], c = ["#ffd84a", "#ff5a7a", "#7af0ff"][i]; for (let k = 0; k < 30; k++) { const a = (k / 30) * Math.PI * 2, v = 50 + Math.random() * 30; E.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 40, l: 0.9, s: 2, c }); } }));
    },
    draw(E, t) {
      const { W, d, WX, WY } = E, skin = E.model.style.skin || "#f3c9a4";
      for (let y = 0; y < VH; y++) d.R(0, y, W, 1, y < 90 ? "#0b0d1e" : "#0f1226");
      d.glow(WX, WY, 80, "#1c2a5a", 0.9, 80);
      d.R(WX - 19, 0, 38, 60, "#1b1f29"); d.R(WX - 19, 120, 38, 60, "#1b1f29"); for (let y = 4; y < 50; y += 6) { d.P(WX - 15, y, "#2c3240"); d.P(WX + 14, y, "#2c3240"); }
      d.disc(WX, WY, 47, "#2b303c"); d.disc(WX, WY, 44, "#151821");
      const p = ei((t - 0.4) / 1.85), bez = p * Math.PI * 1.2;
      for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2 + bez; d.R(WX + Math.sin(a) * 45.5 - 1, WY - Math.cos(a) * 45.5 - 1, 2, 2, "#4a5262"); }
      d.disc(WX, WY, 38, "#07080c");
      for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; d.line(WX + Math.sin(a) * 31, WY - Math.cos(a) * 31, WX + Math.sin(a) * 36, WY - Math.cos(a) * 36, "#d9dde6", 1, i % 3 ? 1 : 2); }
      const after = t > 2.3, mA = after ? 0 : (50 / 60) * Math.PI * 2 + p * (Math.PI * 2 * 3 + (10 / 60) * Math.PI * 2), hA = after ? 0 : ((23 + 50 / 60) / 12) * Math.PI * 2 + p * ((10 / 60) / 12) * Math.PI * 2;
      if (!after || t < 2.5) { d.line(WX, WY, WX + Math.sin(hA) * 18, WY - Math.cos(hA) * 18, "#e8ecf2", 1, 3); d.line(WX, WY, WX + Math.sin(mA) * 28, WY - Math.cos(mA) * 28, "#e8ecf2", 1, 2); d.line(WX, WY, WX + Math.sin(mA * 2.3) * 30, WY - Math.cos(mA * 2.3) * 30, "#ff4a3a"); d.disc(WX, WY, 2, "#ff4a3a"); }
      // 손가락(모델 피부색): 베젤을 따라 돈다
      if (t > 0.2 && t < 2.6) {
        const a = 2.2 - bez * 0.9, fx = WX + Math.sin(a) * 47, fy = WY - Math.cos(a) * 47, ox = Math.sin(a) * 1.0, oy = -Math.cos(a) * 1.0;
        for (let k = 0; k < 46; k += 2) d.disc(fx + ox * k + 10 * (k / 46), fy + oy * k + 6 * (k / 46), 6, skin);
        d.disc(fx + ox * 2, fy + oy * 2, 3, shade(skin, 0.15));
      }
    },
  },
  // 12 블루벤트 음식물 처리기: 회식 뒤 음식물 더미 + 냄새·파리 → 뚜껑 열고 쏙쏙 → 닫고 위잉 → 냄새·파리가 빨려 들어가 사라진다
  food: {
    dur: 4.5, copy: "치킨 뼈는 넣고,\n냄새는 뺐습니다.",
    init(E) {
      const { W } = E, CT = 150; E.CT = CT; E.dx = W * 0.56; E.px = W * 0.22;
      E.items = ["leg", "pizza", "peel", "bone", "leaf", "leg"].map((k, i) => ({ k, x0: E.px - 20 + i * 8, y0: CT - 5 - (i % 2) * 6 - (i === 2 || i === 3 ? 6 : 0), t0: 1.05 + i * 0.14 }));
      E.flies = [0, 1, 2].map((i) => ({ ph: i * 2.1, r: 13 + i * 5, sp: 5 + i }));
      E.at(0.05, () => E.fx.fly(2.4));
      E.at(0.35, () => E.T("ug", "윽… 이 냄새", W * 0.84, 62, "ga-bub")); E.at(1.4, () => E.out("ug"));
      E.at(0.95, () => E.fx.click());
      E.items.forEach((o) => E.at(o.t0 + 0.32, () => E.fx.plop()));
      E.at(1.98, () => { E.fx.click(); E.fx.buzz(1.1); });
      E.at(3.15, () => { E.fx.chime(); for (let k = 0; k < 12; k++) E.parts.push({ x: E.dx, y: E.CT - 40, vx: Math.cos(k) * 60, vy: Math.sin(k) * 50 - 20, g: 30, l: 0.7, kind: "spark", c: k % 2 ? "#bfffd8" : "#ffffff" }); });
      E.at(3.35, () => E.T("ok", "어? 냄새가 없네", W * 0.84, 62, "ga-bub"));
    },
    draw(E, t) {
      const { W, d, CT, dx, px } = E, clean = clamp((t - 2.0) / 1.1), top = CT - 58, bw = 40;
      for (let y = 0; y < CT; y++) d.R(0, y, W, 1, mix("#1f2a33", "#26394a", clean * (y / CT)));
      for (let y = 10; y < CT; y += 14) d.R(0, y, W, 1, "#253340"); for (let x = 10; x < W; x += 20) d.R(x, 0, 1, CT, "#253340");
      d.chr(E.model.style, W * 0.84, 158, { blink: blinkAt(t) || (t < 1.4 && t > 0.3) });
      if (t > 0.3 && t < 1.4) d.R(W * 0.84 - 2, 158 - 39, 4, 3, E.model.style.skin || "#f3c9a4"); // 코 막기(손)
      d.R(0, CT, W, 3, "#e4dccb"); d.R(0, CT + 3, W, VH, "#6b5d4a");
      // 접시 + 음식물 더미(아직 안 넣은 것만) → 뚜껑이 열리면 포물선으로 쏙
      d.ell(px, CT - 1, 30, 3, "#f2eee4"); d.R(px - 30, CT - 1, 60, 1, "#cfc8b8");
      for (const o of E.items) {
        let x = o.x0, y = o.y0; const k = (t - o.t0) / 0.32;
        if (k >= 1) continue; if (k > 0) { x = lerp(o.x0, dx, k); y = lerp(o.y0, top - 6, k) - Math.sin(Math.PI * k) * 34; }
        foodItem(d, o.k, x, y);
      }
      // 냄새: 초록 물결이 더미(→ 넣은 뒤엔 기기)에서 오르다가, 돌기 시작하면 기기로 빨려 들어가며 사라진다
      const src = t < 1.8 ? px : dx;
      for (let c = 0; c < 3; c++) for (let j = 0; j < 14; j++) {
        const y = CT - 12 - j * 4 - ((t * 14) % 4), bx = src - 12 + c * 12 + Math.sin(j * 0.7 + t * 4 + c) * 3, x = lerp(bx, dx, clean * clamp(j / 10));
        const a = (1 - clean) * (1 - j / 14) * (t < 1.8 ? 0.85 : 0.5); if (a > 0.04) d.R(x, y, 2, 1, "#8fd14f", a);
      }
      // 파리: 더미 주위를 돌다가 기기 쪽으로 빨려 들어간다
      for (const f of E.flies) {
        const pull = clamp((t - 2.0) / 0.7); if (pull >= 1) continue;
        const cx = lerp(px, dx, pull), cy = lerp(CT - 26, top + 4, pull), r = f.r * (1 - pull), an = t * f.sp + f.ph, x = cx + Math.cos(an) * r, y = cy + Math.sin(an * 1.3) * r * 0.5;
        d.R(x, y, 2, 2, "#15151a"); if (Math.floor(t * 30 + f.ph) % 2) { d.P(x - 1, y - 1, "#cfe0ff", 0.8); d.P(x + 2, y - 1, "#cfe0ff", 0.8); }
      }
      // 기기(블루벤트 ID): 흰 몸통 + 왼쪽 주름 옆면 + 까만 손잡이·화면
      const jx = t > 2.0 && t < 3.1 ? (Math.floor(t * 28) % 2 ? 1 : -1) : 0, X = dx + jx;
      d.ell(dx, CT, 24, 2, "#000", 0.3); if (clean >= 1) d.glow(X, top + 28, 44, "#bfffd8", 0.3, 40);
      d.rr(X - bw / 2, top, bw, 58, 3, "#ecebe6"); d.R(X - bw / 2, top + 2, 8, 55, "#c9c8c2"); for (let x = 1; x < 8; x += 2) d.R(X - bw / 2 + x, top + 3, 1, 53, "#aeada6");
      d.R(X + 4, top + 1, 9, 40, "#1e1e22"); d.R(X + 5, top + 25, 7, 10, "#0a0a0c");
      if (t > 1.98) { d.R(X + 6, top + 27, 5, 2, "#5aff8a"); d.R(X + 6, top + 31, Math.max(1, Math.round(5 * clean)), 1, "#5aff8a"); }
      const open = t > 0.95 && t < 1.98 ? eo(Math.min(1, (t - 0.95) / 0.2, (1.98 - t) / 0.15)) : 0;
      E.g.save(); E.g.translate(X - bw / 2 - 2, top); E.g.rotate(-open * 0.9); d.rr(0, -5, bw + 4, 6, 2, "#f6f5f0"); d.R(0, 0, bw + 4, 1, "#d8d7d0"); E.g.restore();
    },
  },
  // 3 코드나인 듀얼 스윙 가습기: 바싹 마른 사막 사무실 → 딸깍, 고개를 좌우로 흔들며 두 줄 미스트 → 벽·화분이 촉촉하게
  humid: {
    dur: 4.5, copy: "건조한 건\n회의 하나로 충분합니다.",
    init(E) {
      const { W } = E; E.DY = 134; E.hx = W * 0.5;
      E.cracks = Array.from({ length: 7 }, (_, i) => { const x0 = (i * 53.7) % W, y0 = 20 + ((i * 37) % 90); return Array.from({ length: 6 }, (_, k) => [x0 + k * 6 + ((i + k) % 3) * 3, y0 + k * 4 + ((i * k) % 4)]); });
      E.at(0.05, () => E.fx.whoosh());
      E.at(0.3, () => E.T("kk", "콜록… 목이 칼칼", W * 0.82, 56, "ga-bub")); E.at(1.3, () => E.out("kk"));
      E.at(1.1, () => { E.fx.click(); E.fx.mist(2.8); });
      E.at(3.25, () => { E.T("ok", "촉촉~", W * 0.82, 56, "ga-bub"); E.fx.chime(); });
    },
    draw(E, t) {
      const { W, d, DY, hx } = E, h = clamp((t - 1.3) / 1.8);
      for (let y = 0; y < DY; y++) d.R(0, y, W, 1, mix(mix("#c98f4e", "#e0b678", y / DY), mix("#1b3346", "#27475c", y / DY), h));
      if (h < 1) { d.disc(W * 0.86, 26, 15, "#ffcf5a", (1 - h) * 0.9); d.glow(W * 0.86, 26, 40, "#ffe08a", (1 - h) * 0.5); for (const c of E.cracks) for (let k = 1; k < c.length; k++) d.line(c[k - 1][0], c[k - 1][1], c[k][0], c[k][1], "#7a5630", (1 - h) * 0.7); }
      // 회전초가 굴러간다
      if (t < 1.4) { const x = lerp(-20, W + 20, t / 1.4), y = DY - 9 - Math.abs(Math.sin(t * 9)) * 6; d.ringE(x, y, 7, 7, "#8a6a3a"); for (let k = 0; k < 4; k++) { const a = t * 12 + k * 0.8; d.line(x - Math.cos(a) * 6, y - Math.sin(a) * 6, x + Math.cos(a) * 6, y + Math.sin(a) * 6, "#a07a44"); } }
      d.chr(E.model.style, W * 0.82, 150, { blink: blinkAt(t) || (t > 0.3 && t < 1.3 && Math.floor(t * 6) % 2) || t > 3.25 });
      d.R(0, DY, W, 4, mix("#a8743e", "#8a5a32", h)); d.R(0, DY + 4, W, VH, mix("#6a4420", "#4a2c16", h));
      // 화분: 시들었다가 일어선다
      const px = W * 0.2, droop = 1 - h, leaf = mix("#9a7a3a", "#3aa84a", h);
      d.rr(px - 7, DY - 11, 14, 11, 2, "#b8573a"); d.R(px - 8, DY - 12, 16, 2, "#c8673a");
      let lx = px, ly = DY - 12; for (let k = 0; k < 20; k++) { lx = px + droop * (k * k) / 24; ly = DY - 12 - k * (1 - droop * 0.35); d.R(lx, ly, 2, 1, leaf); }
      d.ell(lx + 2, ly, 4, 2, leaf); d.ell(px - 4 + droop * 4, DY - 22 + droop * 6, 4, 2, leaf);
      // 가습기: 받침 + U자 거치대 + 기울어진 원통(위 금색 캡에 구멍 두 개)
      const a = t > 1.1 ? Math.sin(((t - 1.1) * Math.PI * 2) / 1.6) * 0.5 : 0.35, PX = hx, PY = DY - 24;
      d.ell(hx, DY - 1, 13, 3, "#f2f2f4"); d.R(hx - 12, DY - 2, 24, 1, "#d6d6dc");
      d.line(hx - 15, PY, hx - 10, DY - 3, "#f2f2f4", 1, 2); d.line(hx + 15, PY, hx + 10, DY - 3, "#f2f2f4", 1, 2);
      E.g.save(); E.g.translate(PX, PY); E.g.rotate(a);
      d.rr(-9, -28, 18, 42, 4, "#f6f6f8"); d.R(-8, -6, 16, 18, "#dbe7ee"); d.R(-6, -4, 2, 14, "#ffffff", 0.7); d.rr(-9, -30, 18, 7, 3, "#e3c3a2"); d.R(-5, -29, 3, 2, "#3a3036"); d.R(2, -29, 3, 2, "#3a3036");
      E.g.restore(); d.R(hx - 16, PY - 1, 4, 3, "#e8e8ec"); d.R(hx + 12, PY - 1, 4, 3, "#e8e8ec");
      // 미스트 두 줄(구멍 방향으로 뿜어 오르며 퍼진다)
      if (t > 1.1 && t < E.dur + 2) for (const ox of [-3.5, 3.5]) {
        const sx = PX + ox * Math.cos(a) - -30 * Math.sin(a), sy = PY + ox * Math.sin(a) + -30 * Math.cos(a), vx = Math.sin(a) * 36, vy = -Math.cos(a) * 36;
        if (Math.random() < 0.6) E.parts.push({ x: sx, y: sy, vx: vx * (0.7 + Math.random() * 0.6) + (Math.random() - 0.5) * 14, vy: vy * (0.7 + Math.random() * 0.6) - 4, g: -8, l: 1.4, l0: 1.4, r: 1, kind: "mist" });
      }
      if (h > 0.85) ["#ff6a6a", "#ffd84a", "#6ad0ff"].forEach((c, i) => { const r = 36 - i * 3; d.arc(hx, PY - 14, r, 2, Math.PI * 1.55, Math.PI * 2, c); d.arc(hx, PY - 14, r, 2, 0, Math.PI * 0.45, c); });
    },
  },
  // ⭐ 아이패드: 지금 보고 있던 광장이 → 쭉 줌아웃하면 아이패드 화면 안 → 펜슬이 반짝 별을 그린다
  ipad: {
    dur: 4.8, copy: "지금 보신 송년회,\n전부 이 화면 안에.",
    init(E) {
      const { W } = E; E.snap = E.snapshot?.() || plazaCanvas(E);
      E.T("lv", "● LIVE  2026 U PLEAT 송년회", W - 54, 12, "ga-live"); E.at(1.0, () => { E.out("lv"); E.fx.whoosh(); });
      E.at(2.5, () => E.fx.scribble()); E.at(3.6, () => E.fx.chime());
      E.path = Array.from({ length: 6 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI * 4) / 5; return [Math.cos(a), Math.sin(a)]; });
    },
    draw(E, t) {
      const { W, d } = E, cx = W / 2, z = eo((t - 1.0) / 1.3);
      const sw = W * 0.5, sh = Math.round(sw * 0.68), sx = lerp(0, cx - sw / 2, z), sy = lerp(0, 84 - sh / 2, z), w = lerp(W, sw, z), h = lerp(VH, sh, z);
      for (let y = 0; y < VH; y++) d.R(0, y, W, 1, y < 140 ? "#241c36" : "#5a3c26");
      d.glow(cx, 70, 120, "#3a2c58", 0.8, 70); d.R(0, 140, W, 2, "#7a5434");
      const b = Math.round(z * 6);
      if (z > 0) { d.ell(cx, sy + h + b + 4, (w + b * 2) / 2, 3, "#000", 0.35 * z); d.rr(sx - b - 1, sy - b - 1, w + b * 2 + 2, h + b * 2 + 2, 6 * z + 1, "#b9bdc6"); d.rr(sx - b, sy - b, w + b * 2, h + b * 2, 5 * z + 1, "#16171c"); d.P(sx + w / 2, sy - b / 2 - 0.5, "#3a3d48"); }
      E.g.drawImage(E.snap, 0, 0, E.snap.width, E.snap.height, Math.round(sx), Math.round(sy), Math.round(w), Math.round(h));
      // 펜슬: 화면 위에 노란 별을 그린다
      if (t > 2.4) {
        const p = clamp((t - 2.4) / 1.1), n = E.path.length - 1, scx = sx + w * 0.68, scy = sy + h * 0.42, r = h * 0.28;
        let last = null;
        for (let i = 0; i <= n * p; i += 0.05) { const j = Math.min(n - 1, Math.floor(i)), f = i - j, [x0, y0] = E.path[j], [x1, y1] = E.path[j + 1], x = scx + lerp(x0, x1, f) * r, y = scy + lerp(y0, y1, f) * r; d.R(x - 1, y - 1, 2, 2, "#ffd84a"); last = [x, y]; }
        if (p >= 1) d.glow(scx, scy, Math.round(r * 1.3), "#ffd84a", 0.35 * (1 + Math.sin(t * 6)) / 2);
        if (last && t < 3.9) { const [x, y] = last; d.line(x, y, x + 34, y - 30, "#f4f4f6", 1, 3); d.line(x, y, x + 4, y - 4, "#9a9aa6", 1, 2); }
      }
    },
  },
  // 이름을 모르는 선물: 상자에서 반짝
  gift: {
    dur: 3.0, copy: "올해 수고한 당신에게,\n딱 맞는 선물.",
    init(E) { E.at(1.2, () => { E.fx.pop(); for (let k = 0; k < 24; k++) E.parts.push({ x: E.W / 2, y: 100, vx: (Math.random() - 0.5) * 160, vy: -80 - Math.random() * 80, g: 160, l: 1, s: 2, c: ["#ffd84a", "#ff5a7a", "#7af0ff"][k % 3] }); }); },
    draw(E, t) { const { W, d } = E, cx = W / 2, j = t < 1.2 ? Math.sin(t * 30) * t : 0; for (let y = 0; y < VH; y++) d.R(0, y, W, 1, "#14102a"); d.glow(cx, 110, 70, "#ffd84a", t > 1.2 ? 0.5 : 0.2, 50); d.chr(E.model.style, cx - 50, 160, { blink: blinkAt(t) }); d.rr(cx - 16 + j, 120, 32, 30, 2, "#e0203a"); d.R(cx - 3 + j, 120, 6, 30, "#5aa0f0"); if (t < 1.2) d.R(cx - 18 + j, 114, 36, 8, "#b81a46"); },
  },
};
const g2 = (E) => E.g;
function shade(hex, k) { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255; const f = (v) => Math.round(clamp(k < 0 ? v * (1 + k) : v + (255 - v) * k, 0, 255)); return "#" + [f(r), f(g), f(b)].map((v) => v.toString(16).padStart(2, "0")).join(""); }
function mix(a, b, k) { const p = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; const A = p(a), B = p(b); return "#" + A.map((v, i) => Math.round(lerp(v, B[i], clamp(k))).toString(16).padStart(2, "0")).join(""); }
function foodItem(d, k, x, y) {
  if (k === "leg") { d.ell(x - 2, y, 4, 3, "#a8642e"); d.ell(x - 3, y - 1, 2, 1, "#c88a4a"); d.R(x + 1, y, 5, 2, "#efe3c8"); d.R(x + 5, y - 1, 2, 4, "#efe3c8"); }
  else if (k === "bone") { d.R(x - 4, y, 8, 2, "#efe3c8"); d.R(x - 5, y - 1, 2, 4, "#efe3c8"); d.R(x + 4, y - 1, 2, 4, "#efe3c8"); }
  else if (k === "pizza") { d.poly([[x - 5, y - 3], [x + 5, y - 3], [x, y + 4]], "#f0b44a"); d.R(x - 5, y - 4, 11, 2, "#c27a2a"); d.P(x - 1, y - 1, "#d83a2a"); d.P(x + 2, y - 2, "#d83a2a"); }
  else if (k === "peel") { d.R(x - 4, y, 3, 2, "#ff9a2a"); d.R(x - 1, y - 2, 3, 2, "#ff9a2a"); d.R(x + 2, y, 3, 2, "#f08a1a"); }
  else d.ell(x, y, 4, 2, "#5aa83a");
}
function drawStarPillow(E, x, y, sq = 1) {
  const { d } = E; const pts = E.d.starPts(x, y, 15, 8, -0.12).map(([px, py]) => [px, y + (py - y) * sq]);
  d.poly(pts.map(([px, py]) => [px + 1, py + 1]), "#c99a1a"); d.poly(pts, "#ffd94a");
  d.R(x - 5, y, 2, 2, "#3a2a1a"); d.R(x + 4, y, 2, 2, "#3a2a1a"); d.R(x - 9, y + 3, 3, 2, "#ff9aa0"); d.R(x + 7, y + 3, 3, 2, "#ff9aa0"); d.R(x - 1, y + 3, 3, 2, "#ffffff");
  d.poly([[x - 13, y - 7], [x + 1, y - 13], [x - 19, y - 23]], "#8fd3f0"); d.R(x - 14, y - 9, 12, 2, "#ffffff"); d.disc(x - 19, y - 23, 2, "#ffffff");
}
// 아이패드 광고용: #world를 못 쓰면 직접 그린 작은 광장
function plazaCanvas(E) {
  const c = document.createElement("canvas"); c.width = E.W; c.height = VH; const x = c.getContext("2d"), d = tools(x, E.W), W = E.W;
  for (let y = 0; y < VH; y++) d.R(0, y, W, 1, y < 70 ? "#0d0c24" : (y >> 3) % 2 ? "#1f2a24" : "#223028");
  d.R(W * 0.3, 12, W * 0.4, 14, "#e0203a"); d.poly([[W / 2, 28], [W / 2 - 22, 96], [W / 2 + 22, 96]], "#1f6b3a"); d.sparkle(W / 2, 30, 3, "#ffd84a");
  [E.model.style, ...E.crowd].slice(0, 9).forEach((st, i) => d.chr(st, W * (0.08 + (i % 5) * 0.21), 120 + Math.floor(i / 5) * 40, { s: 1 }));
  return c;
}

export function createGiftAds(host) {
  if (!document.getElementById("ga-css")) { const s = document.createElement("style"); s.id = "ga-css"; s.textContent = CSS; document.head.appendChild(s); }
  const root = document.createElement("div"); root.className = "ga";
  root.innerHTML = `<canvas class="ga-cv"></canvas><div class="ga-l"></div><div class="ga-dim"></div><div class="ga-o"></div>`;
  host.insertBefore(root, host.querySelector(".sh-sweep") || null);
  const cv = root.querySelector(".ga-cv"), layer = root.querySelector(".ga-l"), outL = root.querySelector(".ga-o"), g = cv.getContext("2d");
  let run = 0, raf = 0, E = null;
  const now = () => performance.now() / 1000;

  function size() { const r = host.getBoundingClientRect(), a = r.width && r.height ? r.width / r.height : 16 / 9; const W = Math.max(240, Math.min(420, Math.round(VH * a))) & ~1; cv.width = W; cv.height = VH; g.imageSmoothingEnabled = false; return W; }
  function env(ctx = {}) {
    const W = size(), txt = new Map();
    const e = {
      g, W, cx: W / 2, txt, parts: [], ev: [], shake: 0, tt: 0, fx: adfx, d: tools(g, W),
      model: ctx.model?.style ? ctx.model : { name: ctx.model?.name || "", style: DEF_STYLE }, crowd: (ctx.crowd || []).filter(Boolean), race: ctx.race || null, snapshot: ctx.snapshot,
      at(t, fn) { e.ev.push([t, fn]); },
      T(k, s, x, y, cls = "") { let el = txt.get(k); if (!el) { el = document.createElement("div"); layer.appendChild(el); txt.set(k, el); el.className = "ga-t " + cls; } if (el.textContent !== s) el.textContent = s; el.style.left = ((x / W) * 100).toFixed(2) + "%"; el.style.top = ((y / VH) * 100).toFixed(2) + "%"; return el; },
      out(k) { const el = txt.get(k); if (!el) return; el.classList.add("out"); txt.delete(k); setTimeout(() => el.remove(), 350); },
    };
    while (e.crowd.length < 6) e.crowd.push(e.crowd.length ? e.crowd[e.crowd.length % Math.max(1, e.crowd.length)] : DEF_STYLE);
    return e;
  }
  function clear() { layer.innerHTML = ""; outL.innerHTML = ""; root.classList.remove("outro", "nophoto", "hide"); }
  function show() { root.classList.add("on"); root.classList.remove("hide"); host.classList.add("ga-on"); }
  function frame(E, sc, t, dt) {
    for (const ev of E.ev) if (!ev[2] && t >= ev[0]) { ev[2] = 1; ev[1](); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, E.W, VH);
    E.shake = Math.max(0, E.shake - dt * 10); if (E.shake > 0) g.translate(Math.round((Math.random() - 0.5) * E.shake * 2), Math.round((Math.random() - 0.5) * E.shake * 2));
    sc.draw(E, t);
    E.parts = E.parts.filter((p) => (p.l -= dt) > 0);
    for (const p of E.parts) {
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.g || 0) * dt; const a = Math.min(1, p.l * 2.5);
      if (p.kind === "mist") { p.vx *= 0.97; p.vy *= 0.97; E.d.disc(p.x, p.y, Math.round(p.r + (1 - p.l / p.l0) * 6), "#ffffff", a * 0.11); } else if (p.kind === "note") E.d.bmp(NOTE, p.x, p.y, 1, p.c, a); else if (p.kind === "spark") E.d.sparkle(p.x, p.y, 2, p.c, a); else E.d.R(p.x, p.y, p.s || 1, p.s || 1, p.c, a);
    }
  }
  // 장면 하나를 돌린다: 장면(dur) → 아웃트로(카피·실제 사진·도장). hold면 아웃트로 뒤에도 그대로 둔다
  function playScene(key, gift, ctx, opts = {}) {
    const my = ++run, sc = SCENES[key] || SCENES.gift; cancelAnimationFrame(raf);
    if (!opts.keep) clear();
    E = env(ctx); E.dur = sc.dur; E.tt = 0; show();
    layer.insertAdjacentHTML("beforeend", `<div class="ga-badge"><b>AD</b>${opts.special ? "SPECIAL REWARD" : gift.n ? `잠깐 광고 · ${gift.n}번 선물` : "잠깐 광고"}</div>` + (E.model.name ? `<div class="ga-model">모델 <u>${esc(E.model.name)}</u></div>` : ""));
    sc.init?.(E);
    const OUT = opts.outro ?? 3.0, t0 = now(); let last = t0;
    return new Promise((res) => {
      const step = () => {
        if (my !== run) { if (E?.ducked) duckBgm(false); return res(false); }
        const n = now(), t = n - t0, dt = Math.min(0.05, n - last); last = n; E.tt = t;
        frame(E, sc, Math.min(t, sc.dur + OUT + 0.4), dt);
        if (t >= sc.dur && !E.outro) { E.outro = true; outro(gift, sc, opts); ctx.onOutro?.(); }
        if (t >= sc.dur + OUT) { if (E.ducked) { duckBgm(false); E.ducked = false; } return res(true); }
        raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    });
  }
  function outro(gift, sc, opts) {
    root.classList.add("outro"); root.classList.toggle("nophoto", !gift.photo && !gift.pixel);
    const src = gift.photo || gift.pixel || "";
    outL.innerHTML = (src ? `<div class="ga-ph${gift.photo ? "" : " px"}"><img alt="" src="${src}"></div>` : "") +
      `<div class="ga-copy" style="font-size:${Math.min(4.6, 44 / Math.max(...sc.copy.split("\n").map((l) => [...l].length))).toFixed(2)}cqw">${esc(sc.copy)}</div><div class="ga-nm">${gift.n ? `<b>${gift.n}번</b>` : opts.special ? "<b>★</b>" : ""}${esc(gift.name || "")}</div><div class="ga-stamp">※ 실제 상품이 더 좋습니다</div>`;
    adfx.coins();
  }
  // 픽셀 아이패드(사진이 없을 때 마지막 카드용)
  function ipadPixel() {
    const c = document.createElement("canvas"); c.width = 64; c.height = 64; const x = c.getContext("2d"), d = tools(x, 64);
    d.rr(6, 14, 52, 38, 4, "#b9bdc6"); d.rr(7, 15, 50, 36, 3, "#16171c"); for (let y = 0; y < 30; y++) d.R(10, 18 + y, 44, 1, mix("#3a6bff", "#b060ff", y / 30)); d.sparkle(40, 28, 3, "#ffd84a"); d.P(32, 16, "#3a3d48");
    d.line(48, 50, 58, 40, "#f4f4f6", 1, 2); return c.toDataURL();
  }

  // ---------- ⭐ 미스터리 박스 ----------
  const M = { on: false, t0: 0, open: -1, lid: null, lock: null, cracks: [], beam: 0, fin: false };
  function mysteryDraw(E, t) {
    const { W, d } = E, cx = W / 2, et = t - M.t0, ot = M.open >= 0 ? t - M.open : -1;
    for (let y = 0; y < VH; y++) d.R(0, y, W, 1, y < 150 ? "#07040f" : "#0e0a18");
    d.glow(cx, 104, 110, "#3a1a6a", 0.55 + 0.15 * Math.sin(t * 2) + (ot > 0 ? Math.min(0.4, ot * 0.2) : 0), 80);
    if (Math.sin(t * 0.9) > 0.995 && ot < 0) d.R(0, 0, W, VH, "#b9a0ff", 0.12);
    d.poly([[cx - 6, -2], [cx + 6, -2], [cx + 48, 152], [cx - 48, 152]], "#c9b8ff", 0.07);
    const drop = M.instant ? 1 : bounce((et - 0.15) / 1.0), by = lerp(-120, 0, drop) + (drop >= 1 && ot < 0 ? Math.round(Math.sin(t * 2) * 2) : 0);
    const rattle = ot < 0 ? ((et % 2.8) > 2.5 ? 1.5 : 0) : Math.min(3, ot * 1.4), jx = rattle ? Math.round((Math.random() - 0.5) * rattle * 2) : 0;
    const X = cx + jx, BY = 150 + by, bw = 84, bh = 64, top = BY - bh;
    d.ell(cx, 152, 56, 5, "#000", 0.5);
    // 사슬(위에서 매달려 내려온다 — 열 때 끊어진다)
    if (ot < 0.2 || ot < 0) for (let y = top - 12; y > -10; y -= 7) { d.ringE(X, y, 2, 3, (y / 7) % 2 ? "#8a8a9a" : "#5a5a6a"); }
    // 상자
    d.rr(X - bw / 2 - 2, top - 2, bw + 4, bh + 4, 3, "#ffd84a"); d.rr(X - bw / 2, top, bw, bh, 2, "#22123e"); d.R(X - bw / 2 + 3, top + 3, bw - 6, bh - 6, "#2c1850");
    d.R(X - bw / 2, top + 12, bw, 2, "#a87a12");
    const pulse = 0.6 + 0.4 * Math.sin(t * 3); d.glow(X, top + 38, 28, "#ffd84a", 0.35 * pulse, 22); d.bmp(QMARK, X - 10, top + 20, 4, "#ffd84a");
    // 균열(열기 시작하면 점점 늘어난다)
    if (ot >= 0) { const n = Math.floor(clamp(ot / 2.2) * M.cracks.length); for (let i = 0; i < n; i++) { const [a, b2, c2, e2] = M.cracks[i]; d.line(X + a, top + b2, X + c2, top + e2, "#fff6c8"); } }
    // 뚜껑
    const lt = ot >= 2.6 ? ot - 2.6 : -1;
    if (lt < 0) { d.rr(X - bw / 2 - 4, top - 10, bw + 8, 10, 2, "#2c1850"); d.R(X - bw / 2 - 4, top - 10, bw + 8, 2, "#ffd84a"); d.R(X - bw / 2 - 4, top - 2, bw + 8, 2, "#ffd84a"); }
    else { const ly = top - 10 - lt * 260, rot = lt * 3; E.g.save(); E.g.translate(X, ly + 5); E.g.rotate(rot); d.rr(-bw / 2 - 4, -5, bw + 8, 10, 2, "#2c1850"); d.R(-bw / 2 - 4, -5, bw + 8, 2, "#ffd84a"); E.g.restore(); }
    // 자물쇠
    if (ot < 2.3) { d.arc(X, top - 3, 5, 2, Math.PI * 1.5, Math.PI * 2, "#e0b030"); d.arc(X, top - 3, 5, 2, 0, Math.PI * 0.5, "#e0b030"); d.rr(X - 6, top - 2, 12, 10, 2, "#ffcc33"); d.R(X - 1, top + 2, 2, 4, "#5a3a08"); }
    else { const lk = ot - 2.3; d.rr(X - 6 + lk * 60, top - 2 - lk * 90 + lk * lk * 300, 12, 10, 2, "#ffcc33"); }
    if (lt >= 0) { const bw2 = 18 + lt * 40; for (let y = 0; y < top; y += 2) { const w = bw2 + (top - y) * 0.25; d.R(X - w, y, w * 2, 2, "#fff6c8", Math.min(0.75, (1 - lt * 0.3)) * (0.4 + 0.6 * y / top)); } }
    if (Math.random() < 0.35) E.parts.push({ x: cx + (Math.random() - 0.5) * 120, y: 150, vx: 0, vy: -14 - Math.random() * 18, g: 0, l: 2.2, c: "#9a6aff" });
  }
  function mysteryLoop(my) {
    let last = now();
    const step = () => {
      if (my !== run) return;
      const n = now(), dt = Math.min(0.05, n - last); last = n;
      for (const ev of E.ev) if (!ev[2] && n - M.base >= ev[0]) { ev[2] = 1; ev[1](); }
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, E.W, VH);
      E.shake = Math.max(0, E.shake - dt * 10); if (E.shake > 0) g.translate(Math.round((Math.random() - 0.5) * E.shake * 2), Math.round((Math.random() - 0.5) * E.shake * 2));
      if (M.fin) finalDraw(E, n - M.base); else mysteryDraw(E, n - M.base);
      E.parts = E.parts.filter((p) => (p.l -= dt) > 0);
      for (const p of E.parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.g || 0) * dt; const a = Math.min(1, p.l * 1.5); if (p.kind === "spark") E.d.sparkle(p.x, p.y, 2, p.c, a); else E.d.R(p.x, p.y, p.s || 1, p.s || 1, p.c, a); }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }
  function finalDraw(E, t) {
    const { W, d } = E, cx = W / 2;
    for (let y = 0; y < VH; y++) d.R(0, y, W, 1, "#0b0720");
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2 + t * 0.25; d.poly([[cx, 92], [cx + Math.cos(a) * 400, 92 + Math.sin(a) * 400], [cx + Math.cos(a + 0.12) * 400, 92 + Math.sin(a + 0.12) * 400]], i % 2 ? "#ffd84a" : "#b060ff", 0.08); }
    d.glow(cx, 92, 90, "#ffd84a", 0.35, 70);
    if (Math.random() < 0.3) E.parts.push({ x: Math.random() * W, y: Math.random() * VH, vx: 0, vy: -6, g: 0, l: 0.8, kind: "spark", c: Math.random() < 0.5 ? "#ffd84a" : "#ffffff" });
  }
  function mysteryDom(sp) {
    clear(); layer.innerHTML = `<div class="ga-t ga-mchip">★ SPECIAL REWARD</div><div class="ga-t ga-mtitle">MYSTERY BOX</div><div class="ga-t ga-msub">모든 뽑기 끝… 아직 하나 남았습니다</div>`;
  }
  function finalDom(sp) {
    clear(); const src = sp.photo || ipadPixel();
    layer.innerHTML = `<div class="ga-fin"><div class="ga-t ga-mchip">★ SPECIAL REWARD</div><div class="ga-ph${sp.photo ? "" : " px"}"><img alt="" src="${src}"></div><div class="fn">${esc(sp.name || "특별 보상")}</div><div class="fs">축하합니다!</div></div>`;
  }
  function startMystery(sp, instant) {
    const my = ++run; cancelAnimationFrame(raf); E = env({}); show(); mysteryDom(sp);
    M.base = now(); M.t0 = 0; M.open = -1; M.fin = false; M.instant = instant;
    M.cracks = Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2, r0 = 7 + (i % 3) * 5, r1 = Math.min(38, r0 + 12 + Math.random() * 20); return [Math.cos(a) * r0, 38 + Math.sin(a) * r0 * 0.7, Math.cos(a) * r1, 38 + Math.sin(a) * r1 * 0.7]; }).sort(() => Math.random() - 0.5);
    if (!instant) { E.at(0.15, () => adfx.chain()); E.at(1.0, () => { adfx.boom(); E.shake = 4; for (let k = 0; k < 30; k++) E.parts.push({ x: E.W / 2 + (Math.random() - 0.5) * 80, y: 150, vx: (Math.random() - 0.5) * 120, vy: -Math.random() * 50, g: 120, l: 0.8, s: 2, c: "#5a4a7a" }); }); }
    let k = 0; const rat = () => { if (my !== run || M.open >= 0) return; adfx.rumble(0.3); k++; setTimeout(rat, 2800); }; setTimeout(rat, instant ? 2500 : 3300);
    mysteryLoop(my); return my;
  }
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  return {
    sceneFor,
    get busy() { return !!raf; },
    play(gift, ctx = {}) { return playScene(sceneFor(gift), gift, ctx); },
    // 덮은 채 멈춘 광고를 걷어낸다(뒤에 목록을 다시 그린 다음 부른다)
    hide() { cancelAnimationFrame(raf); raf = 0; run++; root.classList.add("hide"); host.classList.remove("ga-on"); setTimeout(() => { if (root.classList.contains("hide")) { root.classList.remove("on"); clear(); } }, 420); },
    stop() { run++; cancelAnimationFrame(raf); raf = 0; if (E?.ducked) duckBgm(false); root.classList.remove("on", "hide"); host.classList.remove("ga-on"); clear(); M.fin = false; },
    mystery(sp, { instant = false } = {}) { startMystery(sp, instant); },
    final(sp) { const my = startMystery(sp, true); M.fin = true; finalDom(sp); return my; },
    async openMystery(sp, ctx = {}, hooks = {}) {
      if (!E || M.open >= 0 || !root.classList.contains("on")) startMystery(sp, true);
      const my = run; M.open = now() - M.base; adfx.drumroll(2.3);
      const at = (s) => new Promise((r) => setTimeout(r, s * 1000)), live = () => my === run;
      for (let i = 0; i < 5; i++) setTimeout(() => live() && adfx.crack(), 400 + i * 380);
      await at(2.3); if (!live()) return false; adfx.pop(); E.shake = 3;
      await at(0.3); if (!live()) return false;
      adfx.boom(); E.shake = 6; layer.querySelectorAll(".ga-t").forEach((el) => el.classList.add("out")); outL.innerHTML = `<div class="ga-flash"></div>`; hooks.burst?.();
      await at(1.1); if (!live()) return false;
      outL.innerHTML = `<div class="ga-flash"></div>`;
      const pr = playScene("ipad", { name: sp.name, photo: sp.photo, pixel: sp.photo ? "" : ipadPixel() }, ctx, { special: true, outro: 3.2 }), mine = run;
      if (!(await pr) || run !== mine) return false;
      const m2 = ++run; E = env({}); M.base = now(); M.fin = true; finalDom(sp); hooks.final?.(); mysteryLoop(m2); return true;
    },
  };
}
