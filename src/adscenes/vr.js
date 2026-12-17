//  5 메타 퀘스트 3S: 저녁 광장에서 실제 헤드셋을 들어 보다가 → 쓰는 순간 '딸깍' → 광장이 위에서부터 네온 격자 세계로 다시 그려진다(친구들은 홀로그램)
//     → 지평선에서 날아오는 블록을 컨트롤러로 베고 → 마지막 금색 큰 블록을 두 손으로 내리쳐 PERFECT
import { VH, clamp, lerp, eo, ei, blinkAt, shade, mix, prodImg, tools } from "../adkit.js";

const HITS = [[2.0, -1], [2.42, 1], [2.84, -1], [3.26, 1]], BIG = 3.92;
const rng = (seed) => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
function scr(E, x, y) {
  const c = E.cam, z = Math.max(1, c.z || 1); if (z <= 1.001) return [x, y];
  const hw = E.W / 2 / z, hh = VH / 2 / z, cx = clamp(c.x, hw, E.W - hw), cy = clamp(c.y, hh, VH - hh);
  return [(x - cx) * z + E.W / 2, (y - cy) * z + VH / 2];
}
// 실제 상품 스프라이트를 덩어리(헤드셋·왼손·오른손 컨트롤러)로 나눈다 — 한 번만
let PARTS = null;
function parts() {
  if (PARTS) return PARTS;
  const P = prodImg("vr", "s"); if (!P) return null;
  const c = document.createElement("canvas"); c.width = P.w; c.height = P.h; const x = c.getContext("2d"); x.drawImage(P.im, 0, 0);
  const im = x.getImageData(0, 0, P.w, P.h), A = (i) => im.data[i * 4 + 3] > 40, lab = new Int16Array(P.w * P.h).fill(-1), comps = [];
  for (let i = 0; i < P.w * P.h; i++) {
    if (!A(i) || lab[i] >= 0) continue;
    const id = comps.length, st = [i], px = []; lab[i] = id;
    while (st.length) { const j = st.pop(); px.push(j); const jx = j % P.w, jy = (j / P.w) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = jx + dx, ny = jy + dy; if (nx < 0 || ny < 0 || nx >= P.w || ny >= P.h) continue; const n = ny * P.w + nx; if (A(n) && lab[n] < 0) { lab[n] = id; st.push(n); } } }
    comps.push(px);
  }
  comps.sort((a, b) => b.length - a.length);
  const cut = (px) => { let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1; for (const j of px) { const jx = j % P.w, jy = (j / P.w) | 0; x0 = Math.min(x0, jx); x1 = Math.max(x1, jx); y0 = Math.min(y0, jy); y1 = Math.max(y1, jy); }
    const o = document.createElement("canvas"); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1; const ox = o.getContext("2d"), od = ox.createImageData(o.width, o.height);
    for (const j of px) { const jx = j % P.w, jy = (j / P.w) | 0, k = ((jy - y0) * o.width + (jx - x0)) * 4; for (let q = 0; q < 4; q++) od.data[k + q] = im.data[j * 4 + q]; }
    ox.putImageData(od, 0, 0); return o; };
  const big = comps.filter((p) => p.length > 30), head = cut(big[0]), rest = big.slice(1, 3).map((p) => ({ cv: cut(p), x: p.reduce((s, j) => s + (j % P.w), 0) / p.length })).sort((a, b) => a.x - b.x);
  return (PARTS = { head, L: rest[0]?.cv, R: rest[1]?.cv });
}
// 홀로그램 실루엣(스타일마다 한 번 만들어 둔다)
const holoCache = new WeakMap();
function holo(E, st, x, feet, s, c, a, dir = 0, flip = false) {
  let m = holoCache.get(st); if (!m) holoCache.set(st, (m = {}));
  let cv = m[dir];
  if (!cv) {
    cv = m[dir] = document.createElement("canvas"); cv.width = 18; cv.height = 28; const hx = cv.getContext("2d");
    tools(hx, 18).chr(st, 9, 28, { s: 1, dir }); hx.globalCompositeOperation = "source-atop"; hx.fillStyle = c; hx.globalAlpha = 0.72; hx.fillRect(0, 0, 18, 28);
  }
  const g = E.g; g.save(); g.globalAlpha = a; g.translate(Math.round(x), Math.round(feet)); if (flip) g.scale(-1, 1); g.drawImage(cv, -9 * s, -28 * s, 18 * s, 28 * s); g.restore();
}

export default {
  dur: 4.7, copy: "지금 계신 이 광장,\n다음엔 안에서.", bed: "tech", tint: "#16207a",
  init(E) {
    const { W } = E, cx = W / 2, r = rng(5);
    E.FEET = 174; E.S = 3; E.EYE = E.FEET - 54;
    E.stars = Array.from({ length: 40 }, () => [Math.floor(r() * W), Math.floor(r() * 80), r() * 6]);
    E.bld = []; for (let x = -4; x < W;) { const w = 16 + Math.floor(r() * 20), h = 12 + Math.floor(r() * 26); E.bld.push([x, w, h, r()]); x += w + 1 + Math.floor(r() * 4); }
    E.mtn = Array.from({ length: 9 }, (_, i) => [i * (W / 8) - 10 + r() * 16, 10 + r() * 22]);
    E.friends = [{ st: E.crowd[0], x: Math.round(W * 0.12), feet: 150, s: 2, dir: 2 }, { st: E.crowd[1], x: Math.round(W * 0.88), feet: 150, s: 2, dir: 2, flip: true }, { st: E.crowd[2], x: Math.round(W * 0.3), feet: 108, s: 1 }, { st: E.crowd[3], x: Math.round(W * 0.7), feet: 108, s: 1 }, { st: E.crowd[4], x: Math.round(W * 0.6), feet: 104, s: 1 }];
    E.cubes = HITS.map(([hit, sd], i) => ({ hit, sd, i, cut: false }));
    E.combo = 0;
    // 소리·글자
    E.at(0.14, () => E.fx.tone({ f: 1568, dur: 0.5, vol: 0.05, type: "sine" }));
    E.at(1.6, () => { E.fx.tone({ f: 660, f2: 1320, dur: 0.15, vol: 0.08, type: "square", cut: 3000 }); for (const sd of [-1, 1]) for (let k = 0; k < 8; k++) E.parts.push({ x: cx + sd * 16, y: E.FEET - 24, vx: (Math.random() - 0.5) * 50, vy: -20 - Math.random() * 30, g: 0, l: 0.45, kind: "spark", c: "#7af0ff" }); });
    E.at(0.45, () => E.fx.whoosh());
    E.at(0.8, () => { E.fx.click(); E.fx.tone({ f: 880, f2: 1320, dur: 0.18, vol: 0.12, type: "triangle", t: 0.05 }); E.shake = 1; });
    E.at(0.95, () => { E.fx.scan(); E.T("ld", "새 세계 불러오는 중 0%", cx, 16, "ga-chip"); });
    E.at(1.85, () => { E.out("ld"); E.fx.tone({ f: 523, dur: 0.12, vol: 0.12, type: "square", cut: 2400 }); E.fx.tone({ f: 784, t: 0.1, dur: 0.22, vol: 0.12, type: "square", cut: 2400 }); });
    E.cubes.forEach((c) => {
      E.at(c.hit - 0.75, () => E.fx.tone({ f: 300, f2: 900, dur: 0.6, vol: 0.04, type: "sawtooth", cut: 1600 }));
      E.at(c.hit, () => {
        c.cut = true; E.combo++; E.fx.laser(); E.fx.noise({ dur: 0.12, vol: 0.25, type: "highpass", f: 3000 }); E.shake = 1.8;
        const x = cx + c.sd * 38, y = 116, col = c.sd < 0 ? "#ff3a8a" : "#3a8aff";
        for (let k = 0; k < 18; k++) E.parts.push({ x, y, vx: c.sd * (30 + Math.random() * 90), vy: (Math.random() - 0.7) * 120, g: 150, l: 0.6 + Math.random() * 0.3, s: 2, c: [col, "#7af0ff", "#ffffff"][k % 3] });
        const [sx, sy] = scr(E, x + c.sd * 10, y - 18); E.T("p" + c.i, "+100", sx, sy, "ga-pts");
        E.T("cb", `COMBO ×${E.combo}`, W - 46, 18, "ga-chip");
      });
    });
    E.at(BIG - 0.8, () => E.fx.tone({ f: 200, f2: 700, dur: 0.75, vol: 0.06, type: "sawtooth", cut: 1400 }));
    E.at(BIG, () => {
      E.fx.boom(); E.fx.laser(); E.shake = 5; E.flash = BIG; E.combo++; E.T("cb", `COMBO ×${E.combo}`, W - 46, 18, "ga-chip");
      for (let k = 0; k < 46; k++) { const a = Math.random() * Math.PI * 2, v = 50 + Math.random() * 140; E.parts.push({ x: cx, y: 70, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, g: 120, l: 0.8 + Math.random() * 0.5, s: 2, c: ["#ffd84a", "#fff3b0", "#7af0ff", "#ffffff"][k % 4] }); }
    });
    E.at(BIG + 0.1, () => { E.T("pf", "PERFECT!", cx, 30, "ga-yr"); E.fx.fanfare(); });
  },
  draw(E, t) {
    const { W, d, g } = E, cx = W / 2, FEET = E.FEET, S = E.S, EYE = E.EYE, HZ = 86;
    const scanY = Math.round(clamp((t - 0.95) / 0.8) * (VH + 6)), vr = scanY > 0;
    // 카메라: 게임이 시작되면 아주 천천히 다가간다
    const zk = eo((t - 1.9) / 2.6); E.cam = { z: lerp(1, 1.12, zk), x: cx, y: lerp(VH / 2, 112, zk) };
    const lastHit = Math.max(...E.cubes.filter((c) => c.cut).map((c) => c.hit), t >= BIG ? BIG : -9), he = clamp(1 - (t - lastHit) / 0.25);
    // ---------- 광장(지금 계신 곳) ----------
    const plaza = () => {
      for (let y = 0; y < 92; y++) d.R(0, y, W, 1, mix("#121034", "#2e2a62", Math.floor((y / 92) * 6) / 6));
      for (const [x, y, ph] of E.stars) if (y < 60) d.P(x, y, "#d8dcff", 0.3 + 0.3 * Math.sin(t * 2 + ph));
      for (const [x, w, h, rr] of E.bld) { d.R(x, 92 - h, w, h, "#1b1942"); if (rr > 0.4) for (let wy = 92 - h + 4; wy < 88; wy += 6) d.R(x + 3 + Math.floor(rr * 6), wy, 2, 2, "#ffcf7a", 0.7); }
      const TX = Math.round(W * 0.8); for (let i = 0; i < 4; i++) { const ty = 80 - i * 11, hw = 17 - i * 4; d.poly([[TX, ty - 13], [TX - hw, ty + 4], [TX + hw, ty + 4]], i % 2 ? "#1d5a36" : "#237042"); } d.R(TX - 2, 84, 4, 8, "#3a2416"); d.sparkle(TX, 31, 2, "#ffd84a");
      for (let i = 0; i < 10; i++) d.P(TX + Math.round(Math.sin(i * 2.1) * (4 + (i % 4) * 3)), 44 + (i % 4) * 11, ["#ff5a5a", "#ffd84a", "#5ad8ff"][i % 3]);
      for (let y = 92; y < VH; y++) d.R(0, y, W, 1, mix("#2b2a4a", "#363456", (y - 92) / 88));
      for (let k = 1; k < 8; k++) d.R(0, Math.round(92 + 88 * Math.pow(k / 8, 1.6)), W, 1, "#25244a", 0.8);
      for (let i = -8; i <= 8; i++) d.line(cx + i * 12, 92, cx + i * 50, VH, "#25244a", 0.6);
      const LX = Math.round(W * 0.2); d.ell(LX, 150, 30, 6, "#ffd88a", 0.12); d.R(LX - 1, 70, 2, 80, "#15142a"); d.rr(LX - 4, 64, 8, 7, 2, "#15142a"); d.R(LX - 3, 69, 6, 2, "#ffe7a8"); d.ell(LX, 72, 18, 10, "#ffe7a8", 0.08);
      for (const f of E.friends) { d.ell(f.x, f.feet, 6 * f.s, f.s, "#000", 0.3); d.chr(f.st, f.x, f.feet, { s: f.s, blink: blinkAt(t, f.x), dir: f.dir || 0, flip: f.flip }); }
    };
    // ---------- VR 세계(같은 광장을 네온 격자로 다시 그린 것) ----------
    const world = () => {
      for (let y = 0; y < HZ; y++) d.R(0, y, W, 1, mix("#03031a", "#1a0c4a", Math.floor((y / HZ) * 6) / 6));
      for (const [x, y, ph] of E.stars) d.P(x, y, "#9ff6ff", 0.3 + 0.5 * (0.5 + 0.5 * Math.sin(t * 4 + ph)));
      // 와이어 행성
      const PX = Math.round(W * 0.2), PY = 30; d.ringE(PX, PY, 15, 15, "#ff3ad0", 0.5); d.ringE(PX, PY, 15, 5, "#ff3ad0", 0.3); d.ringE(PX, PY, 6, 15, "#ff3ad0", 0.25); d.ringE(PX, PY, 26, 5, "#7af0ff", 0.35);
      // 지평선: 와이어 산 + 빛 띠
      for (let i = 0; i < E.mtn.length - 1; i++) { const [x0, h0] = E.mtn[i], [x1] = E.mtn[i + 1]; const mx = (x0 + x1) / 2; d.line(x0, HZ, mx, HZ - h0, "#7a4aff", 0.7); d.line(mx, HZ - h0, x1, HZ, "#7a4aff", 0.7); }
      d.R(0, HZ - 3, W, 3, "#ff3ad0", 0.25); d.R(0, HZ - 1, W, 1, "#ffb0f0", 0.9);
      // 바닥 격자(앞으로 흘러온다)
      for (let y = HZ; y < VH; y++) d.R(0, y, W, 1, mix("#0a0630", "#02020c", (y - HZ) / 40));
      for (let i = -14; i <= 14; i++) d.line(cx + i * 6, HZ, cx + i * 52, VH, "#2f6bff", 0.55);
      for (let k = 0; k < 10; k++) { const f = (k + ((t * 1.4) % 1)) / 10, y = Math.round(HZ + Math.pow(f, 2.3) * (VH - HZ)); d.R(0, y, W, 1, "#3a8aff", 0.25 + f * 0.55); }
      // 트리도 네온 선으로
      const TX = Math.round(W * 0.8); for (let i = 0; i < 4; i++) { const ty = 80 - i * 11, hw = 17 - i * 4; d.line(TX, ty - 13, TX - hw, ty + 4, "#39ff9a", 0.8); d.line(TX, ty - 13, TX + hw, ty + 4, "#39ff9a", 0.8); d.line(TX - hw, ty + 4, TX + hw, ty + 4, "#39ff9a", 0.5); }
      d.sparkle(TX, 31, 2 + Math.round(he * 2), "#fff3b0");
      // 떠오르는 빛 알갱이
      for (let i = 0; i < 18; i++) { const ph = (t * 0.35 + i * 0.137) % 1; d.P((i * 61.7) % W, VH - ph * (VH - HZ + 20), "#7af0ff", Math.sin(Math.PI * ph) * 0.8); }
      // 친구들 = 홀로그램(블록을 깰 때마다 같이 뛴다)
      for (const f of E.friends) {
        const hop = Math.round((t > BIG ? Math.abs(Math.sin((t - BIG) * 8 + f.x)) : Math.sin(Math.PI * clamp((t - lastHit) / 0.3))) * (f.s > 1 ? 5 : 3) * (lastHit > 0 ? 1 : 0));
        d.ell(f.x, f.feet, 6 * f.s, f.s, "#7af0ff", 0.25);
        holo(E, f.st, f.x, f.feet - hop, f.s, "#7af0ff", 0.55, f.dir || 0, f.flip);
        for (let y = f.feet - 28 * f.s; y < f.feet; y += 2) d.R(f.x - 9 * f.s, y - hop, 18 * f.s, 1, "#02020c", 0.35);
      }
    };
    plaza();
    if (vr) {
      g.save(); g.beginPath(); g.rect(0, 0, W, scanY); g.clip(); world(); g.restore();
      if (scanY < VH + 4) { // 스캔선 + 그 아래 부서지는 픽셀
        d.R(0, scanY - 2, W, 2, "#e6f6ff"); d.R(0, scanY - 5, W, 3, "#7af0ff", 0.45); d.R(0, scanY, W, 3, "#7af0ff", 0.2);
        for (let x = 0; x < W; x += 4) { const hsh = Math.sin(x * 12.9898 + Math.floor(t * 30) * 78.233) * 43758.5453 % 1; if (Math.abs(hsh) < 0.35) d.R(x, scanY + 2 + Math.floor(Math.abs(hsh) * 20), 3, 3, "#2f6bff", 0.7); }
      }
    }
    // LOADING %
    if (t > 0.95 && t < 1.85) { const el = E.txt.get("ld"); if (el) el.textContent = `새 세계 불러오는 중 ${Math.min(100, Math.round(eo((t - 0.95) / 0.8) * 100))}%`; }
    // ---------- 날아오는 블록 ----------
    const cube = (x, y, sz, col, a = 1, arrow = true) => {
      sz = Math.max(2, Math.round(sz)); const x0 = Math.round(x - sz / 2), y0 = Math.round(y - sz / 2), dp = Math.max(1, Math.round(sz / 5));
      d.R(x0 - 2, y0 - 2, sz + 4 + dp, sz + 4, col, 0.18 * a);
      d.poly([[x0, y0], [x0 + dp, y0 - dp], [x0 + sz + dp, y0 - dp], [x0 + sz, y0]], mix(col, "#ffffff", 0.45), a); // 윗면
      d.poly([[x0 + sz, y0], [x0 + sz + dp, y0 - dp], [x0 + sz + dp, y0 + sz - dp], [x0 + sz, y0 + sz]], shade(col, -0.35), a); // 옆면
      d.R(x0, y0, sz, sz, col, a); d.R(x0, y0, sz, 1, mix(col, "#ffffff", 0.7), a); d.R(x0, y0, 1, sz, mix(col, "#ffffff", 0.4), a);
      if (arrow && sz >= 8) { const m = Math.round(sz / 2), aw = Math.round(sz / 3); for (let k = 0; k < aw; k++) d.R(x0 + m - aw + k, y0 + Math.round(sz * 0.35) + k, (aw - k) * 2, 1, "#ffffff", a * 0.95); }
    };
    if (vr) for (const c of E.cubes) {
      const col = c.sd < 0 ? "#ff3a8a" : "#3a8aff", T0 = c.hit - 0.8;
      if (!c.cut && t > T0) {
        const p = ei((t - T0) / 0.8), x = lerp(cx + c.sd * 8, cx + c.sd * 38, p), y = lerp(HZ + 2, 116, p), sz = lerp(3, 22, p);
        for (let k = 1; k <= 3; k++) { const q = ei((t - T0 - k * 0.04) / 0.8); if (q > 0) d.R(lerp(cx + c.sd * 8, cx + c.sd * 38, q) - 1, lerp(HZ + 2, 116, q), 2, 2, col, 0.35 / k); } // 꼬리
        cube(x, y, sz, col);
      } else if (c.cut && t < c.hit + 0.5) { // 반으로 갈라져 날아간다
        const k = (t - c.hit) / 0.5, x = cx + c.sd * 38, y = 116;
        for (const hs of [-1, 1]) { g.save(); g.translate(Math.round(x + hs * k * 26), Math.round(y - k * 20 + hs * k * 18 + k * k * 30)); g.rotate(hs * k * 1.6); g.beginPath(); g.rect(hs < 0 ? -16 : 0, -16, 16, 32); g.clip(); cube(0, 0, 22, col, 1 - k * 0.6, false); g.restore(); }
        if (k < 0.3) d.line(x - 16, y + 14, x + 16, y - 14, "#ffffff", 1 - k / 0.3, 2);
        d.ringE(x, y, 8 + k * 40, 6 + k * 26, col, (1 - k) * 0.7);
      }
    }
    // 마지막 금색 큰 블록: 지평선에서 날아와 머리 위에 멈칫 → 두 손으로 내리친다
    const BY = 68, BS = 28; // 머리(꼭대기 y≈96) 바로 위에서 잡는다
    if (vr && t > BIG - 0.9 && t < BIG + 0.7) {
      if (t < BIG) { const p = eo((t - (BIG - 0.9)) / 0.7), wob = Math.sin(t * 40) * (p >= 1 ? 1 : 0); d.ell(cx, lerp(HZ, BY, p), Math.round(lerp(4, 26, p)), Math.round(lerp(3, 22, p)), "#ffd84a", 0.12 * p); d.ell(cx, lerp(HZ, BY, p), Math.round(lerp(3, 20, p)), Math.round(lerp(2, 18, p)), "#ffd84a", 0.12 * p); cube(cx + wob, lerp(HZ, BY, p), lerp(4, BS, p), "#ffc81a"); }
      else { const k = (t - BIG) / 0.7; for (const hs of [-1, 1]) { g.save(); g.translate(Math.round(cx + hs * (4 + k * 90)), Math.round(BY + k * 14 + k * k * 70)); g.rotate(hs * k * 1.4); g.beginPath(); g.rect(hs < 0 ? -20 : 0, -20, 20, 40); g.clip(); cube(0, 0, BS, "#ffc81a", 1 - k * 0.6, false); g.restore(); } d.ringE(cx, BY + 6, 10 + k * 130, 6 + k * 50, "#ffd84a", 0.6 * (1 - k)); if (k < 0.25) d.R(cx - 1, BY - 30, 3, 70, "#ffffff", 1 - k / 0.25); }
    }
    // ---------- 모델 ----------
    // 팔: 쉬는 자리 → (블록 직전) 뒤로 젖혔다가 → 베고 → 돌아온다
    const swing = (sd) => {
      let hx = cx + sd * 16, hy = FEET - 24, ang = sd * 0.25, trail = 0;
      const evs = E.cubes.filter((c) => c.sd === sd).map((c) => c.hit).concat([BIG]);
      for (const h of evs) {
        const k = t - h;
        const big = h === BIG, pre = big ? 0.3 : 0.18;
        const upX = cx + sd * (big ? 9 : 34), upY = big ? FEET - 82 : FEET - 74, upA = big ? sd * -0.1 : sd * -0.6;
        if (k > -pre && k <= -0.04) { const q = eo((k + pre) / (pre - 0.04)); hx = lerp(hx, upX, q); hy = lerp(hy, upY, q); ang = lerp(ang, upA, q); }
        else if (k > -0.04 && k <= 0.08) { const q = (k + 0.04) / 0.12; hx = lerp(upX, cx + sd * (big ? 12 : 26), q); hy = lerp(upY, FEET - 30, q); ang = lerp(upA, sd * 0.9, q); trail = 1; }
        else if (k > 0.08 && (k < 0.35 || big)) {
          const q = eo((k - 0.08) / 0.27), tx = big ? cx + sd * 25 : hx, ty = big ? FEET - 79 - Math.abs(Math.sin((k - 0.3) * 9)) * 2 * (k > 0.3 ? 1 : 0) : hy, ta = big ? sd * -0.35 : ang;
          hx = lerp(cx + sd * (big ? 12 : 26), tx, q); hy = lerp(FEET - 30, ty, q); ang = lerp(sd * 0.9, ta, q); trail = Math.max(0, 1 - q * 3);
        }
      }
      return { hx, hy, ang, trail };
    };
    const st = E.model.style, top = shade(st.topColor || "#3a6bd8", -0.05), skin = st.skin || "#f3c9a4";
    const holding = t < 0.8, lean = vr ? (t - lastHit < 0.2 ? 0.04 : 0) : 0;
    d.ell(cx, FEET, 24, 3, vr ? "#7af0ff" : "#000", vr ? 0.25 : 0.35);
    d.chr(st, cx, FEET, { s: S, blink: (blinkAt(t) && t < 0.7) });
    const PR = parts();
    // 상품 들고 보기(실제 스프라이트) → 들어 올려 쓰기
    if (holding && PR) {
      const dip = t > 0.42 && t < 0.55 ? eo((t - 0.42) / 0.13) * 3 : 0, up = eo((t - 0.52) / 0.26), hy = lerp(FEET - 22 + dip, EYE + 6, up), hw = PR.head.width, hh = PR.head.height;
      for (const sd of [-1, 1]) { const ax = cx + sd * (hw / 2 - 2); d.line(cx + sd * 15, FEET - 38, ax, hy - 4, top, 1, 4); d.R(ax - 2, hy - 7, 5, 5, skin); }
      g.drawImage(PR.head, Math.round(cx - hw / 2 + 2), Math.round(hy - hh + 6));
      if (t > 0.12 && t < 0.42) { const k = (t - 0.12) / 0.3, bx = Math.round(cx - hw / 2 + 2 + (hw + hh) * k - hh); g.save(); g.beginPath(); g.rect(cx - hw / 2 + 2, hy - hh + 6, hw, hh); g.clip(); d.poly([[bx, hy - hh + 6], [bx + 6, hy - hh + 6], [bx + 6 - hh, hy + 6], [bx - hh, hy + 6]], "#ffffff", 0.55); g.restore(); }
    } else {
      // 쓴 헤드셋(정면): 흰 몸체 + 양쪽 세 점 센서 + 회색 끈
      const hy = EYE + 1;
      d.R(cx - 20, hy - 3, 40, 3, "#55555f");
      d.rr(cx - 18, hy - 8, 36, 15, 5, "#f4f4f6"); d.rr(cx - 17, hy + 3, 34, 4, 3, "#d4d4dc"); d.R(cx - 13, hy - 7, 26, 1, "#ffffff");
      d.R(cx - 15, hy + 7, 30, 1, "#26262e");
      for (const sd of [-1, 1]) for (const [ox, oy] of [[-2, -2], [2, -2], [0, 2]]) d.R(cx + sd * 8 + ox - 1, hy + oy - 1, 2, 2, "#1d1d24");
      if (t < 0.95) d.rr(cx - 19, hy - 9, 38, 17, 5, "#ffffff", (0.95 - t) / 0.15); // 딸깍 섬광
      const gk = ((t * 0.7) % 1) * 60 - 10; if (gk > -2 && gk < 38) d.line(cx - 18 + gk, hy - 7, cx - 18 + gk - 5, hy + 5, "#ffffff", 0.5); // 렌즈 반사
      // 컨트롤러(실제 스프라이트) + 팔 + 휘두른 자국
      if (PR && t >= 1.6) for (const sd of [-1, 1]) {
        const sw = swing(sd), cv = sd < 0 ? PR.L : PR.R; if (!cv) continue;
        const shx = cx + sd * 14, shy = FEET - 38, ex = (shx + sw.hx) / 2 + sd * 5, ey = (shy + sw.hy) / 2 + 2; // 팔꿈치는 바깥으로 살짝
        if (sw.trail > 0) for (let k = 0; k < 7; k++) { const a = -1.2 + k * 0.35; d.R(sw.hx + sd * Math.cos(a) * 18 - sd * 10, sw.hy - 12 + Math.sin(a) * 22, 3, 3, sd < 0 ? "#ff7ab0" : "#7ab0ff", sw.trail * (0.2 + k * 0.1)); }
        d.line(shx, shy, ex, ey, top, 1, 5); d.line(ex, ey, sw.hx, sw.hy, top, 1, 4); d.line(ex, ey, sw.hx, sw.hy, shade(top, -0.18), 1, 1); d.R(sw.hx - 2, sw.hy - 2, 5, 5, skin); d.R(sw.hx - 2, sw.hy + 2, 5, 1, shade(skin, -0.2));
        g.save(); g.translate(Math.round(sw.hx), Math.round(sw.hy)); g.rotate(sw.ang); g.drawImage(cv, Math.round(-cv.width / 2), Math.round(-cv.height * 0.7)); g.restore();
      }
    }
    if (E.flash && t - E.flash < 0.22) d.R(0, 0, W, VH, "#fff6c8", 0.6 * (1 - (t - E.flash) / 0.22));
    d.vignette(vr ? 0.55 : 0.4);
  },
};
