// 🎁 선물 뽑기 마스터: 시상 무대 대신, 카운터 뒤에 앉은 대표님(사용자가 만든 픽셀 GIF 16프레임)이 상자를 꺼내
//   들자마자 머리 위로 번쩍 들어 흔들고(두근두근) → 활짝 열면 선물이 상자에서 튀어나와 오른쪽에 크게 뜬다.
// 화면은 높이 420px(폭은 화면 비율대로) 캔버스: 벽·전구·카운터는 2배 픽셀, 대표님은 단순화한 시트를 3배로.
//   const gm = createGiftMaster(showEl); gm.start(); gm.stop();
//   await gm.reveal([n1, n2?], { burst() {} })  — 뚜껑이 열리는 순간 burst()를 부른다. gm.anchors(two) → 상자 입구·카드 자리(화면 비율)
//   await gm.rest() — 상자를 내려놓고 아래로 내려간다(그다음 목록을 새로 그리고 host의 gm-go를 떼면 목록이 다시 뜬다)
import { sfx } from "./audio.js";
import { SHEET, HEAD, HK, K, SW, SH, FW, FH, TAG_X, TAG_Y, OPEN, GLASS, RAISE, RSW, RSH, RY, RTAG } from "./giftmaster_sheet.js";
const TILT = 110, EXT = 120; // 머리 위로 들 때 카메라를 올리는 정도(원본 px), 그만큼 벽을 위로 더 그려 둔다

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const rgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const pk = (h) => { const [r, g, b] = rgb(h); return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; };
const ramp = (...h) => h.map(pk);
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const BULBS = ["#ff5a7a", "#ffd84a", "#39ff7a", "#5aa0f0", "#ff9a3a"];
const H = 420, CT = 340, COVER = 12; // 카운터 윗면 y, 스프라이트 아래쪽이 카운터에 가려지는 높이
const SY = CT + COVER - FH; // 스프라이트 위쪽 y
const REST = 0.26, SHOW = 0.26, MID = 0.5; // 대표님 가운데(화면 폭 비율). 목록 화면에서는 숨어 있다가 뽑을 때 아래에서 올라온다(시작 애니메이션은 한가운데)
const IDLE = [0]; // 단순화 시트는 대기 프레임이 거의 같아서 0번 하나로
// 얼굴은 원본을 줄인 그대로 둔다(덧그리면 다른 사람이 됨). 렌즈 가운데(작은 픽셀 좌표)에 반짝임만, 활짝 열 때 볼만 살짝 붉게
const LENS_C = [[74, 30], [90, 31]], CHEEK = [[64, 40], [65, 40], [66, 40], [94, 40], [95, 40], [96, 40], [65, 41], [95, 41]]; // 머리 시트(HK배) 좌표

const CSS = `
#show .gm-cv { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; opacity: 0; transition: opacity .4s; }
#show.gm.on .gm-cv { opacity: 1; }
#show.gm .sh-pix { display: none; }
#show .gm-plate { position: absolute; transform: translateX(-50%); padding: .9cqh 1.6cqw 1.1cqh; background: #ffd84a; color: #2a1606; font-size: 2.3cqw; line-height: 1; white-space: nowrap; box-shadow: inset 0 -.5cqh 0 #c8941a, 0 .5cqh 0 #000a; opacity: 0; transition: opacity .3s, left .5s; z-index: 2; }
#show.gm.gm-go .gm-plate { opacity: 1; transition-delay: .45s; }
#show.gm.gm-go .gm-plate.off { opacity: 0; transition-delay: 0s; }
#show .gm-tag { position: absolute; z-index: 2; transform: translate(-50%, -50%) rotate(-7deg); padding: .35cqh .55cqw .45cqh; background: #fffaf0; color: #1c1624; font-size: 1.9cqw; line-height: 1; white-space: nowrap; box-shadow: 0 0 0 .2cqw #1c1624, .3cqw .3cqw 0 #0006; pointer-events: none; }
#show .gm-tag[hidden] { display: none; }
#show .gm-tag.shake { animation: gmTag .09s linear infinite; }
@keyframes gmTag { 0%, 100% { transform: translate(-50%, -50%) rotate(-7deg); } 25% { transform: translate(-58%, -50%) rotate(-11deg); } 75% { transform: translate(-42%, -50%) rotate(-3deg); } }
#show.gm .gift { position: absolute; inset: 0; justify-content: center; padding-top: 0; transition: opacity .35s; animation: gmFade .45s ease-out; }
#show.gm.gm-go .gift { opacity: 0; }
#show.gm .g-tile b { font-size: calc(var(--gt) * .135); padding: .6cqh .5cqw; }
@keyframes gmFade { from { opacity: 0; } }
#show.gm .g-pop { background: none; }
#show .gm-pop { transition: opacity .35s; }
#show .gm-pop.gm-out { opacity: 0; }
/* 상자에서 작게 튀어나와 오른쪽 자리로 날아가 크게 선다 */
#show .gm-card { position: absolute; transform: translate(-50%, 0); display: flex; flex-direction: column; align-items: center; gap: 1.6cqh; animation: gmFly .75s cubic-bezier(.25,1.25,.4,1) both; }
@keyframes gmFly { 0% { opacity: 0; transform: translate(calc(-50% + var(--fx)), var(--fy)) scale(.06); } 18% { opacity: 1; } 100% { opacity: 1; transform: translate(-50%, 0); } }
#show .gm-card .g-photo { width: 40cqh; height: 40cqh; animation: none; }
#show .gm-card .g-num { font-size: 2.8cqw; padding: .5cqh 1.3cqw; }
#show .gm-card .gm-name { max-width: 52cqw; text-align: center; font-size: 4.6cqw; line-height: 1.15; color: #ffd84a; word-break: keep-all; text-shadow: .4cqw .4cqw 0 #0029d2, 0 0 2cqw #000; }
#show .gm-card.txt .gm-name { font-size: 6.4cqw; }
#show .gm-pop.two .gm-card .g-photo { width: 30cqh; height: 30cqh; }
#show .gm-pop.two .gm-card .gm-name { max-width: 23cqw; font-size: 3.4cqw; }
#show .gm-pop.two .gm-card.txt .gm-name { font-size: 4.4cqw; }
#show .gm-flash { position: absolute; width: 60cqh; height: 60cqh; transform: translate(-50%, -50%); border-radius: 50%; background: radial-gradient(circle, #fff 0, #fff8c8 25%, #ffd84a55 50%, transparent 70%); animation: gmFlash .7s ease-out forwards; pointer-events: none; }
@keyframes gmFlash { 0% { opacity: 1; transform: translate(-50%, -50%) scale(.2); } 35% { opacity: 1; } 100% { opacity: 0; transform: translate(-50%, -50%) scale(2.6); } }
`;

export function createGiftMaster(host) {
  if (!document.getElementById("gm-css")) { const s = document.createElement("style"); s.id = "gm-css"; s.textContent = CSS; document.head.appendChild(s); }
  const sheet = new Image(); sheet.src = SHEET;
  const headImg = new Image(); headImg.src = HEAD;
  const raiseImg = new Image(); raiseImg.src = RAISE;
  const cv = document.createElement("canvas"); cv.className = "gm-cv";
  const plate = document.createElement("div"); plate.className = "gm-plate"; plate.textContent = "🎁 뽑기 마스터";
  const tag = document.createElement("div"); tag.className = "gm-tag"; tag.hidden = true;
  const card = host.querySelector(".sh-card"); host.insertBefore(cv, card); host.insertBefore(plate, card); host.insertBefore(tag, card);
  const g = cv.getContext("2d");
  let W = 746, bgCv = null, ctCv = null, spotCv = null, raf = 0, last = 0, run = 0;
  const T = () => performance.now() / 1000;
  const st = { raise: null, tilt: 0, tiltT: 0, face: "smile", show: 0, showT: 0, x: REST, tx: REST, frame: 0, seq: null, idle: true, spot: 0.5, spotT: 0.5, party: 0, glint: -9, glow: 0, beam: 0, sparks: [], tagText: "", tagShow: false };

  // ---------- 고정 레이어(반 해상도로 그리고 2배로 키움 → 원본 픽셀보다 굵은 배경 픽셀) ----------
  function layer(w, h, fn) {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const x = c.getContext("2d"), im = x.createImageData(w, h), px = new Uint32Array(im.data.buffer);
    for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) { const v = fn(i, y, BAYER[(y & 3) * 4 + (i & 3)]); if (v) px[y * w + i] = v; }
    x.putImageData(im, 0, 0); return c;
  }
  // 면은 깨끗하게, 단계가 바뀌는 경계에서만 디더
  const pick = (pal, lam, d) => { const f = clamp(lam) * (pal.length - 1), i = Math.floor(f), fr = f - i; return pal[Math.min(pal.length - 1, i + (fr > 0.68 ? 1 : fr < 0.32 ? 0 : (fr - 0.32) / 0.36 > d ? 1 : 0))]; };
  const wireY = (x) => (10 + Math.abs(Math.sin((x / (W / 2)) * Math.PI * 3)) * 9); // 반 해상도 x → 전선 y
  function build() {
    const cw = cv.clientWidth || 16, ch = cv.clientHeight || 9;
    W = Math.max(420, Math.min(1000, Math.round((H * cw) / ch))) & ~1;
    cv.width = W; cv.height = H; g.imageSmoothingEnabled = false;
    const w = W / 2, h = H / 2, ct = CT / 2;
    // 벽: 남색, 아래로 살짝 밝게 + 창문 빛 사선(원본 사진의 그 빛), 위에 늘어진 전선
    const wall = ramp("#07061a", "#0c0b26", "#121236", "#1a1c4a", "#24285e");
    bgCv = layer(w, h + EXT / 2, (x, yy, d) => {
      const y = yy - EXT / 2; // 위쪽 EXT만큼은 카메라를 올릴 때만 보이는 벽
      if (Math.abs(y - wireY(x)) < 0.6) return pk("#2a2236");
      let lam = 0.18 + (y / ct) * 0.32;
      const u = x + y * 0.9;
      for (const [a, ww] of [[w * 0.62, 48], [w * 0.86, 26], [w * 0.32, 16]]) { const k = 1 - Math.abs(u - a) / ww; if (k > 0) lam += 0.3 * Math.min(1, k * 2.2); }
      return pick(wall, lam, d);
    });
    // 카운터(호두나무, 대표님 의자 색): 윗면 → 금색 띠 → 세로 판재 앞판
    const wood = ramp("#1e0f08", "#38200f", "#57331a", "#7a4a26", "#a06a3a");
    ctCv = layer(w, h, (x, y, d) => {
      if (y < ct) return 0;
      if (y < ct + 4) return pick(wood, 0.6 + (y - ct) * 0.1 + Math.sin(x * 0.21 + y) * 0.06, d);
      if (y === ct + 4) return pk("#c8941a");
      if (y === ct + 5) return pk("#7a5410");
      const pl = x % 46, edge = pl === 0 ? -0.3 : pl === 1 ? 0.12 : 0;
      return pick(wood, 0.36 + edge + Math.sin(y * 0.5 + x * 0.09 + Math.sin(x * 0.3) * 2) * 0.07 - (y - ct) * 0.004, d);
    });
    // 스포트라이트 원뿔(따뜻한 빛, 디더 단계)
    const sw = 150;
    spotCv = layer(sw, ct + 4, (x, y, d) => {
      const hw = 22 + y * 0.42, k = 1 - Math.abs(x + 0.5 - sw / 2) / hw; if (k <= 0) return 0;
      const a = Math.min(1, k * 2.2) * (0.45 + 0.55 * y / ct), lv = Math.floor(a * 4 + d); if (lv <= 0) return 0;
      return ((Math.round(lv * 0.07 * 255) << 24) | (160 << 16) | (226 << 8) | 255) >>> 0;
    });
    plateAt();
  }
  const sx = () => Math.round((st.x * W - FW / 2) / 2) * 2;
  function plateAt() { plate.style.left = (st.tx * 100).toFixed(2) + "%"; plate.style.top = (((CT + 26) / H) * 100).toFixed(2) + "%"; }
  function block(x, y, s, c, a = 1) { g.globalAlpha = a; g.fillStyle = c; g.fillRect(Math.round(x / 2) * 2, Math.round(y / 2) * 2, s, s); g.globalAlpha = 1; }
  function star(x, y, s, c) { s = Math.round(s); for (let k = -s; k <= s; k++) { const a = 1 - (Math.abs(k) / (s + 1)) * 0.6; block(x + k * 2, y, 2, c, a); block(x, y + k * 2, 2, c, a); } block(x, y, 2, "#fff"); }

  // ---------- 한 프레임 ----------
  function draw() {
    const t = T(), dt = Math.min(0.05, t - (last || t)); last = t;
    if (!bgCv || (cv.clientWidth && Math.abs(W / H - cv.clientWidth / cv.clientHeight) > 0.03)) build();
    st.x += (st.tx - st.x) * Math.min(1, dt * 6);
    st.spot += (st.spotT - st.spot) * Math.min(1, dt * 4);
    st.tilt += (st.tiltT - st.tilt) * Math.min(1, dt * 10); const L = Math.round(st.tilt / 2) * 2;
    st.show += (st.showT - st.show) * Math.min(1, dt * 7); if (Math.abs(st.showT - st.show) < 0.002) st.show = st.showT;
    // 목록 화면: 대표님·카운터는 화면 아래로 내려가 있다가 뽑을 때 올라온다
    const up = st.show, dy = Math.round(((1 - up) * (H - SY + 8)) / 2) * 2, cdy = Math.round(((1 - up) * (H - CT + 4)) / 2) * 2;
    // 프레임: 순서가 걸려 있으면 그걸, 아니면 대기 미소를 천천히
    if (st.seq) {
      const q = st.seq, i = Math.floor((t - q.at) / q.dt);
      if (i >= q.f.length) { st.frame = q.f[q.f.length - 1]; st.seq = null; q.done(); } else st.frame = q.f[i];
    } else if (st.idle) st.frame = IDLE[Math.floor(t / 0.22) % IDLE.length];
    const X = sx(), cx = st.x * W;
    g.drawImage(bgCv, 0, L - EXT, W, H + EXT);
    g.save(); g.translate(0, L); // 카메라를 올리면 벽 말고는 모두 아래로
    // 전구: 천천히 깜빡이고, 열린 뒤에는 색이 빠르게 돈다
    for (let i = 0, n = Math.ceil(W / 34); i < n; i++) {
      const x = 8 + i * 34, wy = wireY(x / 2) * 2 + 2;
      const on = Math.sin(t * (st.party ? 9 : 1.6) + i * 1.3) > -0.3, c = BULBS[(i + (st.party ? Math.floor(t * 6) : 0)) % BULBS.length];
      block(x, wy, 4, c, on ? 1 : 0.35); block(x, wy + 4, 4, c, on ? 0.85 : 0.2); if (on) block(x - 2, wy + 2, 8, c, 0.18);
    }
    const spx = Math.round(cx / 2) * 2 - 150;
    g.globalAlpha = Math.min(1, st.spot) * up; g.drawImage(spotCv, spx, 0, 300, CT + 8);
    if (st.spot > 1) { g.globalAlpha = (st.spot - 1) * up; g.drawImage(spotCv, spx, 0, 300, CT + 8); }
    g.globalAlpha = 1;
    // 상자 뒤 빛(살짝 열 때·두근두근 동안 부풀었다 줄었다)
    if (st.glow > 0) {
      const ox = X + OPEN.x, oy = SY + OPEN.y + 24, r = 50 + Math.sin(t * 14) * 6 * st.glow;
      for (let y = -r; y <= r; y += 2) for (let x = -r; x <= r; x += 2) { const k = 1 - Math.hypot(x, y * 1.2) / r; if (k > 0 && k * st.glow > BAYER[(((y >> 1) & 3) * 4) + ((x >> 1) & 3)] * 0.9) block(ox + x, oy + y, 2, "#ffd84a", 0.22); }
    }
    if (st.raise !== null && raiseImg.complete && up > 0) { g.drawImage(raiseImg, st.raise * RSW, 0, RSW, RSH, X, SY + dy + RY, RSW * K, RSH * K); if (headImg.complete) g.drawImage(headImg, X, SY + dy, headImg.width * HK, headImg.height * HK); face(X, t, dy); }
    else if (sheet.complete && sheet.naturalWidth && up > 0) { g.drawImage(sheet, st.frame * SW, 0, SW, SH, X, SY + dy, FW, FH); if (headImg.complete) g.drawImage(headImg, X, SY + dy, headImg.width * HK, headImg.height * HK); face(X, t, dy); }
    if (up > 0) g.drawImage(ctCv, 0, cdy, W, H);
    // 열린 상자에서 솟는 빛줄기
    if (st.beam > 0) {
      const ox = X + OPEN.x, top = SY + OPEN.y;
      for (let y = 0; y < top; y += 2) {
        const w = 10 + (top - y) * 0.22, fl = 0.75 + Math.sin(t * 20 + y * 0.2) * 0.25;
        const lean = (top - y) * 0.75; // 선물이 날아가는 오른쪽 위로 기울여 얼굴을 덮지 않게
        for (let x = -w; x <= w; x += 2) { const a = st.beam * (1 - Math.abs(x) / w) * fl * (0.35 + 0.65 * y / top); if (a > 0.05) block(ox + lean + x, y, 2, "#fff6c8", Math.min(0.7, a)); }
      }
    }
    // 반짝이: 안경(씨익 순간 — 렌즈를 사선 빛이 훑고 옆에 별), 상자에서 튀는 별
    const gk = t - st.glint;
    if (gk >= 0 && gk < 0.75) star(X + GLASS.x + 16, SY + GLASS.y - 14, gk < 0.2 ? (gk / 0.2) * 5 : 5 * (1 - (gk - 0.2) / 0.55), "#ffffff");
    st.sparks = st.sparks.filter((p) => (p.l -= dt) > 0);
    for (const p of st.sparks) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 120 * dt; star(p.x, p.y, Math.min(3, p.l * 5), p.c); }
    // 번호표: 상자 앞면에 붙어 프레임마다 따라간다
    g.restore();
    const [tx, ty] = st.raise !== null ? RTAG[st.raise] : [TAG_X, TAG_Y[st.frame]], show = st.tagShow && ty !== undefined;
    tag.hidden = !show;
    if (show) { tag.style.left = (((X + tx) / W) * 100).toFixed(2) + "%"; tag.style.top = (((SY + ty + L) / H) * 100).toFixed(2) + "%"; if (tag.textContent !== st.tagText) tag.textContent = st.tagText; }
  }
  // 얼굴 효과: 씨익 순간 렌즈를 사선 빛이 훑고, 활짝 열면 볼이 살짝 붉어진다
  function face(X, t, dy = 0) {
    const P = (x, y, c, a = 1) => { g.globalAlpha = a; g.fillStyle = c; g.fillRect(X + x * HK, SY + dy + y * HK, HK, HK); g.globalAlpha = 1; };
    if (st.face === "laugh") for (const [x, y] of CHEEK) P(x, y, "#ff7a7a", 0.45);
    const gk = t - st.glint;
    if (gk >= 0 && gk < 0.3) { const p = Math.round(-5 + (gk / 0.3) * 10); for (const [cx, cy] of LENS_C) for (let i = -4; i <= 4; i++) for (const w of [0, 1]) { const x = cx + p + i + w, y = cy - i; if (Math.hypot(x - cx, y - cy) <= 4) P(x, y, "#ffffff", 0.85); } }
  }
  function loop() { draw(); raf = requestAnimationFrame(loop); }
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const play = (f, ms = 140) => new Promise((done) => { st.seq = { f, dt: ms / 1000, at: T(), done }; });
  const range = (a, b) => { const r = []; for (let i = a; a <= b ? i <= b : i >= b; i += a <= b ? 1 : -1) r.push(i); return r; };
  function burst(n, sp, ox = OPEN.x, oy = OPEN.y) {
    const X = sx();
    return Array.from({ length: n }, (_, k) => ({ x: X + ox + (Math.random() - 0.5) * 30, y: SY + oy, vx: (Math.random() - 0.2) * sp * 1.6, vy: -sp * (0.5 + Math.random()), l: 0.5 + Math.random() * 0.7, c: ["#ffd84a", "#ffffff", "#ff5a7a", "#5aa0f0"][k % 4] }));
  }

  return {
    start() {
      st.seq?.done(); run++; Object.assign(st, { raise: null, tilt: 0, tiltT: 0, face: "smile", show: 0, showT: 0, x: REST, tx: REST, frame: 0, seq: null, idle: true, spot: 0.5, spotT: 0.5, party: 0, glow: 0, beam: 0, sparks: [], tagShow: false });
      host.classList.add("gm"); host.classList.remove("gm-go"); tag.classList.remove("shake");
      cancelAnimationFrame(raf); bgCv = null; build(); loop();
    },
    stop() { st.seq?.done(); st.seq = null; run++; cancelAnimationFrame(raf); raf = 0; tag.hidden = true; host.classList.remove("gm", "gm-go"); },
    get on() { return !!raf; },
    // 상자 입구(뚜껑 열린 프레임 기준)와 선물 카드 자리, 화면 비율 0~1
    anchors(two) {
      const X = SHOW * W - FW / 2;
      return { box: { x: (X + OPEN.x) / W, y: (SY + OPEN.y) / H }, cards: two ? [{ x: 0.6, y: 0.16 }, { x: 0.85, y: 0.16 }] : [{ x: 0.7, y: 0.1 }] }; // 카드는 위쪽 가운데 기준
    },
    async reveal(nums, hooks = {}) {
      const my = ++run, live = () => my === run;
      st.tagText = nums[1] ? `${nums[0]}·${nums[1]}번` : `${nums[0]}번`; st.sparks = []; st.beam = 0; st.glow = 0;
      host.classList.add("gm-go");
      // ⓪ 목록이 사라지고 대표님이 카운터와 함께 아래에서 쑥 올라온다
      st.tx = st.x = SHOW; st.frame = 0; st.idle = true; st.showT = 1; st.spotT = 0.9; plateAt(); plate.classList.remove("off"); sfx.enter();
      await wait(650); if (!live()) return;
      // ① 상자를 꺼내 들고 → 바로 머리 위로
      st.idle = false; sfx.pop();
      await play(range(4, 6), 110); st.tagShow = true; await play(range(7, 10), 110); if (!live()) return;
      // ② 두근두근: 상자를 머리 위로 번쩍 들어 좌우로 흔든다(카메라가 살짝 위로 따라간다)
      sfx.drumroll(1.5); st.spotT = 1.25; st.tiltT = TILT; plate.classList.add("off");
      await wait(140); if (!live()) return; // 카메라가 먼저 올라가야 상자가 화면 위로 잘리지 않는다
      st.raise = 0; tag.classList.add("shake"); sfx.pop();
      for (let i = 0; i < 11; i++) { st.raise = i & 1; if (i % 3 === 1) st.sparks.push(...burst(5, 70, 145, -120)); await wait(125); if (!live()) return; }
      st.raise = null; st.tiltT = 0; tag.classList.remove("shake"); plate.classList.remove("off");
      await wait(380); if (!live()) return;
      // ③ 활짝! 뚜껑이 열리고 빛기둥 + 별, 선물은 상자에서 튀어나와 오른쪽으로
      st.glow = 0; st.party = 1; st.face = "laugh";
      const open = play(range(11, 15), 90);
      await wait(150); if (!live()) return;
      st.beam = 1; st.sparks.push(...burst(26, 160)); hooks.burst?.();
      await open; await wait(2400); if (!live()) return;
      st.beam = 0.35;
    },
    // 🎁 LUCKY DRAW 시작: 목록이 숨은 채 대표님이 한가운데 아래에서 올라와 상자를 꺼내 머리 위로 흔들고 → 활짝 열면
    //   hooks.burst(box)를 부른다(box = 상자 입구, 화면 비율 0~1 — 여기서 선물 칸이 촤라라락 흩어진다). 끝까지 갔으면 true
    async intro(hooks = {}) {
      const my = ++run, live = () => my === run;
      st.tagShow = false; st.sparks = []; st.beam = 0; st.glow = 0; tag.classList.remove("shake");
      host.classList.add("gm-go");
      // 12/17 사용자 요청: 대표님이 더 오래 보이게 — 올라와 미소·안경 반짝으로 인사 → 상자를 천천히 꺼내 → 머리 위로 오래 흔들고 → 내려 잠깐 뜸 → 활짝
      st.tx = st.x = MID; st.frame = 0; st.idle = true; st.showT = 1; st.spotT = 0.9; plateAt(); plate.classList.remove("off"); sfx.enter();
      await wait(1000); if (!live()) return false;
      st.glint = T(); st.spotT = 1.05; sfx.pop(); // 씨익(안경 반짝)
      await wait(1000); if (!live()) return false;
      st.idle = false; sfx.pop();
      await play(range(4, 6), 170); st.glow = 0.6; await play(range(7, 10), 170); if (!live()) return false;
      await wait(450); st.glow = 0; if (!live()) return false;
      sfx.drumroll(2); st.spotT = 1.25; st.tiltT = TILT; plate.classList.add("off");
      await wait(160); if (!live()) return false;
      st.raise = 0; sfx.pop();
      for (let i = 0; i < 15; i++) { st.raise = i & 1; if (i % 3 === 1) st.sparks.push(...burst(5, 70, 145, -120)); await wait(130); if (!live()) return false; }
      st.raise = null; st.tiltT = 0;
      await wait(380); if (!live()) return false;
      st.glow = 1; st.glint = T(); await wait(520); if (!live()) return false; // 가슴께로 내려 잠깐 뜸 — 상자 뒤 빛이 부푼다
      st.glow = 0; st.party = 1; st.face = "laugh";
      const open = play(range(11, 15), 95);
      await wait(140); if (!live()) return false;
      st.beam = 1; st.sparks.push(...burst(34, 190));
      const X = sx(); hooks.burst?.({ x: (X + OPEN.x) / W, y: (SY + OPEN.y) / H });
      await open; return live();
    },
    // 목록 화면으로: 뚜껑 닫고 상자를 내려놓은 뒤 다시 미소(stay면 그 자리에서 그대로 내려간다)
    async rest(stay = false) {
      const my = ++run;
      st.raise = null; st.tiltT = 0; st.face = "smile"; if (!stay) st.tx = REST; st.spotT = 0.5; st.party = 0; st.beam = 0; st.glow = 0; st.tagShow = false; tag.classList.remove("shake");
      await play([...range(15, 10), ...range(9, 5), 0], 80); if (my !== run) return;
      st.idle = true; st.showT = 0; plate.classList.add("off"); // 다시 아래로 내려간다(목록은 부르는 쪽이 새로 그린 뒤 gm-go를 뗀다)
      await wait(420);
    },
  };
}
