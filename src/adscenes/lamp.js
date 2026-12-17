// 4 루메나 무드등: 깜깜한 사무실, 모니터 파란빛만 얼굴에 → 딸깍(모니터 끔, 화면이 한 줄로 접히며 꺼짐) → 1초 어둠
//    → 딸깍(무드등) 따뜻한 빛이 방을 채우며 숨어 있던 방이 드러남 → 모델이 돌아앉고 동료들이 빛 안으로 모인다
import { VH, clamp, lerp, eo, blinkAt, walkStep, mix, prodImg } from "../adkit.js";

const SC = 3;
// ---------- 이 장면 전용 도구 ----------
function scr(E, x, y) { const c = E.cam, z = Math.max(1, c.z || 1), W = E.W; if (z <= 1.001) return [x, y]; const hw = W / 2 / z, hh = VH / 2 / z, cx = clamp(c.x, hw, W - hw), cy = clamp(c.y, hh, VH - hh); return [(x - cx) * z + W / 2, (y - cy) * z + VH / 2]; }
function rows(c, cx, cy, rx, ry) { cx = Math.round(cx); cy = Math.round(cy); rx = Math.max(1, Math.round(rx)); ry = Math.max(1, Math.round(ry)); for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry)))); c.rect(cx - w, cy + y, w * 2 + 1, 1); } }
function light(E, amb, ambA, ls) {
  const { W } = E, G = E.g; let L = E._lc; if (!L) { L = E._lc = document.createElement("canvas"); L.width = W; L.height = VH; }
  const c = L.getContext("2d");
  c.globalCompositeOperation = "source-over"; c.globalAlpha = 1; c.clearRect(0, 0, W, VH); c.fillStyle = amb; c.globalAlpha = ambA; c.fillRect(0, 0, W, VH);
  c.globalCompositeOperation = "destination-out"; c.fillStyle = "#000";
  for (const l of ls) { if (!(l.k > 0.01)) continue; const n = l.n || 4, al = 1 - Math.pow(1 - Math.min(0.98, l.k), 1 / n); for (let i = 0; i < n; i++) { const f = 1 - i / n; c.globalAlpha = al; c.beginPath(); rows(c, l.x, l.y, l.rx * f, l.ry * f); c.fill(); } }
  c.globalCompositeOperation = "source-over"; c.globalAlpha = 1;
  G.drawImage(L, 0, 0);
  G.globalCompositeOperation = "screen";
  for (const l of ls) { if (!l.c || !(l.ca > 0.005)) continue; const n = l.n || 4; G.fillStyle = l.c; for (let i = 1; i < n; i++) { const f = 1 - i / n; G.globalAlpha = l.ca / n; G.beginPath(); rows(G, l.x, l.y, l.rx * f, l.ry * f); G.fill(); } }
  G.globalCompositeOperation = "source-over"; G.globalAlpha = 1;
}
function band(d, x, y0, y1, w, c0, c1, n) { for (let i = 0; i < n; i++) { const a = Math.round(y0 + ((y1 - y0) * i) / n), b = Math.round(y0 + ((y1 - y0) * (i + 1)) / n); d.R(x, a, w, b - a, mix(c0, c1, n > 1 ? i / (n - 1) : 0)); } }
// 켜진 갓: 실제 스프라이트 위쪽(갓 부분)만 따뜻한 색을 입힌 사본
function lampLit(E) {
  if (E._lit) return E._lit; const P = prodImg("lamp", "s"); if (!P) return null;
  const c = document.createElement("canvas"); c.width = P.w; c.height = P.h; const x = c.getContext("2d");
  x.drawImage(P.im, 0, 0); x.globalCompositeOperation = "source-atop";
  x.fillStyle = "#fff1c8"; x.globalAlpha = 0.55; x.fillRect(0, 0, P.w, 19); x.fillStyle = "#ffd590"; x.globalAlpha = 0.35; x.fillRect(0, 19, P.w, P.h - 19);
  x.fillStyle = "#ffffff"; x.globalAlpha = 0.45; x.fillRect(4, 12, P.w - 8, 6);
  return (E._lit = { c, w: P.w, h: P.h });
}

export default {
  dur: 4.6, copy: "모니터 끄고,\n이거 켜고.", bed: "chill", tint: "#5a3a26",
  init(E) {
    const { W } = E;
    E.DY = 124; E.MX = Math.round(W * 0.4); E.F = 182; E.LX = Math.round(W * 0.74);
    E.win = { x: Math.round(W * 0.79), y: 16, w: Math.round(W * 0.17), h: 54 };
    // 동료 셋: 양옆에서 걸어 들어와 빛 안에 선다
    const C = E.crowd;
    E.walk = [
      { st: C[0], x0: -24, x1: Math.round(W * 0.2), t0: 1.95, t1: 2.75, F: 180 },
      { st: C[1], x0: W + 24, x1: Math.round(W * 0.585), t0: 2.15, t1: 3.05, F: 184 },
      { st: C[2], x0: W + 24, x1: Math.round(W * 0.88), t0: 2.5, t1: 3.2, F: 178 },
    ];
    let s = 3; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    E.motes = Array.from({ length: 16 }, () => ({ x: rnd(), y: rnd(), p: rnd() * 6, v: 0.4 + rnd() * 0.6 }));
    E.cityLit = Array.from({ length: 18 }, () => ({ x: Math.floor(rnd() * E.win.w), y: 24 + Math.floor(rnd() * 26), c: rnd() < 0.7 ? "#ffd98a" : "#9fc4ff" }));
    E.at(0.05, () => E.fx.typing(0.7));
    E.at(0.82, () => { E.fx.click(); E.fx.tone({ f: 1400, f2: 60, dur: 0.28, vol: 0.06 }); E.T("c1", "딸깍", E.MX, 46, "ga-cap"); });
    E.at(1.2, () => E.out("c1"));
    E.at(1.38, () => { E.fx.click(); E.T("c2", "딸깍", E.LX, 66, "ga-cap"); });
    E.at(1.42, () => E.fx.warm());
    E.at(2.05, () => E.out("c2"));
    [2.05, 2.3, 2.5, 2.72, 2.9, 3.1].forEach((z) => E.at(z, () => { E.fx.tone({ f: 150, f2: 90, dur: 0.06, vol: 0.12 }); E.fx.noise({ dur: 0.04, vol: 0.08, type: "lowpass", f: 900 }); })); // 발소리
    E.at(3.2, () => E.fx.chime());
  },
  draw(E, t) {
    const { W, d, DY, MX, F, LX, win } = E, G = E.g, P = prodImg("lamp", "s");
    const monOn = t < 0.82, off = clamp((t - 0.82) / 0.3); // 모니터 꺼지는 정도
    const lampK = t >= 1.38 ? eo((t - 1.38) / 0.85) : 0, lampOn = t >= 1.38;
    const cz = eo((t - 2.2) / 2.0); E.cam = { z: 1 + 0.12 * cz, x: lerp(W / 2, W * 0.52, cz), y: lerp(VH / 2, 104, cz) };

    // ── 벽·창·선반·액자(빛이 켜지면 드러난다)
    band(d, 0, 0, DY, W, "#3a2c3a", "#4a3846", 6);
    for (let x = 0; x < W; x += 16) d.R(x, 0, 1, DY, "#33283a", 0.6);
    band(d, win.x, win.y, win.y + win.h, win.w, "#0a0d2a", "#1c2456", 5);
    for (let i = 0; i < 4; i++) { const bx = win.x + i * Math.round(win.w / 4), bh = 14 + ((i * 7) % 12); d.R(bx, win.y + win.h - bh, Math.round(win.w / 4) - 1, bh, "#10143a"); }
    for (const c of E.cityLit) d.P(win.x + c.x, win.y + c.y, c.c, 0.8);
    d.disc(win.x + win.w - 9, win.y + 10, 4, "#fff3c4"); d.disc(win.x + win.w - 7, win.y + 9, 3, "#1a2050");
    d.R(win.x - 3, win.y - 3, win.w + 6, 3, "#5a4650"); d.R(win.x - 3, win.y + win.h, win.w + 6, 3, "#5a4650"); d.R(win.x - 3, win.y, 3, win.h, "#5a4650"); d.R(win.x + win.w, win.y, 3, win.h, "#5a4650"); d.R(win.x + Math.round(win.w / 2), win.y, 2, win.h, "#5a4650");
    d.R(win.x - 5, win.y + win.h + 3, win.w + 10, 2, "#6a5460"); // 창틀
    // 왼쪽 책장
    const b0 = Math.round(W * 0.03), b1 = Math.round(W * 0.21);
    d.R(b0, 14, b1 - b0, DY - 14, "#4a3226"); d.R(b0 + 2, 16, b1 - b0 - 4, DY - 18, "#2e1e18");
    [30, 56, 82, 108].forEach((y, r) => { d.R(b0 + 2, y, b1 - b0 - 4, 2, "#5a3e2e"); let x = b0 + 3; let i = r * 3; while (x < b1 - 6) { const w = 3 + (i % 3), h = 12 + ((i * 5) % 9); d.R(x, y - h, w, h, ["#c8644a", "#4a7aa8", "#e0b44a", "#5a9a6a", "#a85a8a", "#e8e0d0"][i % 6]); x += w + 1; i++; } });
    // 액자(따뜻한 노을 그림)
    const fx = Math.round(W * 0.56), fy = 20; d.R(fx - 1, fy - 1, 34, 26, "#c8a070"); band(d, fx + 2, fy + 2, fy + 22, 30, "#ffb070", "#a85070", 4); d.disc(fx + 20, fy + 14, 4, "#ffe0a0"); d.R(fx + 2, fy + 17, 30, 5, "#5a3050");

    // ── 책상(벽에 붙은 긴 책상)
    const k0 = Math.round(W * 0.08), k1 = Math.round(W * 0.94);
    d.R(k0, DY, k1 - k0, 5, "#8a6040"); d.R(k0, DY, k1 - k0, 1, "#a8784e"); d.R(k0, DY + 5, k1 - k0, 18, "#5a3c28"); d.R(k0, DY + 5, k1 - k0, 1, "#3a2618");
    d.R(k0 + 4, DY + 23, 4, VH - DY - 23, "#3a2618"); d.R(k1 - 8, DY + 23, 4, VH - DY - 23, "#3a2618");
    // 바닥
    band(d, 0, DY + 23, VH, W, "#3a2a26", "#4a362e", 4);
    for (let y = DY + 28; y < VH; y += 9) d.R(0, y, W, 1, "#33241f");
    d.ell(W * 0.5, VH - 6, W * 0.42, 14, "#7a3e46"); d.ell(W * 0.5, VH - 6, W * 0.38, 11, "#8a4a50");
    // 책상 위: 펜꽂이 · 머그 · 화분 · 키보드
    const px = Math.round(W * 0.18); d.R(px, DY - 10, 8, 10, "#5a7aa8"); d.R(px + 1, DY - 15, 1, 5, "#ffd84a"); d.R(px + 4, DY - 14, 1, 4, "#e05a4a"); d.R(px + 6, DY - 13, 1, 3, "#ffffff");
    const mgx = Math.round(W * 0.57); d.rr(mgx - 5, DY - 10, 10, 10, 2, "#e8e0d0"); d.R(mgx - 5, DY - 7, 10, 2, "#c86a4a"); d.ringE(mgx + 6, DY - 5, 2, 3, "#e8e0d0");
    const plx = Math.round(W * 0.89); d.R(plx - 5, DY - 9, 10, 9, "#b86a4a"); for (const [ox, oy] of [[-5, -16], [0, -20], [5, -15], [-2, -12], [3, -11]]) d.ell(plx + ox, DY - 9 + oy + 6, 3, 5, "#3f8a52");
    d.R(MX - 20, DY - 3, 40, 3, "#2a2a33"); for (let x = MX - 19; x < MX + 19; x += 3) d.P(x, DY - 3, "#4a4a58");
    // 모니터(높은 스탠드) — 화면은 조명 뒤에 그린다
    d.R(MX - 9, DY - 2, 18, 2, "#22222a"); d.R(MX - 2, 96, 4, DY - 98, "#2a2a33");
    d.rr(MX - 33, 54, 66, 44, 2, "#15151c");
    // 무드등(실제 상품) — 꺼져 있을 땐 그대로, 켜지면 조명 뒤에 따뜻한 사본을 얹는다
    if (P) { d.ell(LX, DY + 1, 20, 2, "#000", 0.3); d.prod("lamp", LX, DY + 1); }

    // ── 사람들
    const ppl = [];
    for (const w of E.walk) {
      if (t < w.t0) continue; const k = clamp((t - w.t0) / (w.t1 - w.t0)), x = lerp(w.x0, w.x1, eo(k) * 0.3 + k * 0.7), moving = k < 1;
      ppl.push({ y: w.F, f: () => d.chr(w.st, x, w.F + (moving ? 0 : Math.round(Math.sin(t * 2.2 + w.x1) * 0.6)), { s: SC, dir: moving ? 2 : 0, flip: moving && w.x1 < w.x0, step: moving ? walkStep(t) : 0, blink: blinkAt(t, w.x1) || (!moving && t > 3.6 && t < 3.75) }) });
    }
    const turnDir = t < 1.55 ? 1 : t < 2.3 ? 2 : 0, typing = t < 0.8 ? Math.floor(t * 10) % 2 : 0;
    const chair = () => { d.rr(MX - 21, F - 46, 42, 28, 5, "#24202c"); d.rr(MX - 19, F - 44, 38, 24, 4, "#2e2838"); d.R(MX - 2, F - 18, 4, 14, "#1c1a22"); d.R(MX - 14, F - 4, 28, 3, "#1c1a22"); };
    ppl.push({ y: F, f: () => { if (turnDir === 0) chair(); d.chr(E.model.style, MX, F - typing, { s: SC, dir: turnDir, blink: turnDir === 0 && (blinkAt(t, 3) || t > 3.3 && t < 3.5) }); if (turnDir !== 0) chair(); } });
    ppl.sort((a, b) => a.y - b.y).forEach((p) => p.f());

    // ── 조명: 모니터(파랑) → 어둠 → 무드등(따뜻함)
    const mk = monOn ? 0.9 * (1 - 0.06 * (Math.floor(t * 11) % 2)) : 0.9 * (1 - off);
    const ls = [
      { x: MX, y: 92, rx: 84, ry: 62, k: mk, n: 5, c: "#3a6bff", ca: 0.16 * (monOn ? 1 : 1 - off) },
      { x: win.x + win.w / 2, y: win.y + win.h / 2, rx: win.w * 0.8, ry: win.h * 0.8, k: 0.5, n: 3, c: "#5a6aff", ca: 0.04 },
      { x: LX, y: 96, rx: 175 * lampK, ry: 112 * lampK, k: 0.9 * lampK, n: 6, c: "#ff9a40", ca: 0.2 * lampK },
      { x: LX, y: 96, rx: 50 * lampK, ry: 40 * lampK, k: 0.6 * lampK, n: 3, c: "#ffd590", ca: 0.18 * lampK },
    ];
    light(E, "#06040c", lampOn ? lerp(0.9, 0.8, lampK) : lerp(0.82, 0.92, off), ls);

    // ── 빛 위에 얹는 것들
    // 모니터 화면: 하얀 문서(눈부심) → 한 줄로 접혀 꺼짐
    const sx0 = MX - 31, sy0 = 56, sw = 62, sh = 40;
    if (monOn) {
      d.R(sx0, sy0, sw, sh, "#dfe8ff"); d.R(sx0, sy0, sw, 5, "#3a6bff");
      const sc = Math.floor(t * 8) % 4;
      for (let y = sy0 + 8 - sc; y < sy0 + sh - 2; y += 4) if (y > sy0 + 6) d.R(sx0 + 4, y, 20 + ((y * 7) % 30), 1, "#8a9ac8");
      d.R(sx0 + 40, sy0 + 10, 16, 12, "#b8c8f0");
    } else if (t < 1.15) {
      const k = clamp((t - 0.82) / 0.12), h = Math.max(1, Math.round(sh * (1 - k))), k2 = clamp((t - 0.94) / 0.14), w = Math.max(2, Math.round(sw * (1 - k2)));
      d.R(sx0, sy0, sw, sh, "#07070c"); d.R(MX - w / 2, sy0 + sh / 2 - h / 2, w, h, "#ffffff", 1 - clamp((t - 1.05) / 0.1));
      if (t > 1.0) d.disc(MX, sy0 + sh / 2, 2, "#ffffff", 1 - clamp((t - 1.05) / 0.1));
    } else { d.R(sx0, sy0, sw, sh, "#09090f"); d.R(sx0 + 3, sy0 + 2, 14, 1, "#1e1a26"); d.R(sx0 + 3, sy0 + 4, 8, 1, "#1e1a26"); }
    d.P(MX + 30, 96, monOn ? "#5aff8a" : "#ff6040");
    // 무드등: 켜지면 갓이 빛나고, 아래로 따뜻한 빛 원뿔
    const lit = lampLit(E);
    if (lit && lampOn) {
      const fl = t < 1.48 ? (Math.floor(t * 40) % 2 ? 0.6 : 1) : 1;
      G.globalAlpha = fl * clamp((t - 1.38) / 0.08); G.drawImage(lit.c, Math.round(LX - lit.w / 2), DY + 1 - lit.h); G.globalAlpha = 1;
      G.globalCompositeOperation = "screen";
      d.poly([[LX - 18, DY + 1 - lit.h + 18], [LX + 18, DY + 1 - lit.h + 18], [LX + 34, DY + 1], [LX - 34, DY + 1]], "#ffcf80", 0.16 * lampK);
      d.ell(LX, DY + 1 - lit.h + 10, 30, 16, "#ffd590", 0.12 * lampK); d.ell(LX, DY + 1 - lit.h + 10, 24, 12, "#ffe8b8", 0.12 * lampK);
      G.globalCompositeOperation = "source-over";
    }
    // 따뜻한 빛 속 먼지 · 머그 김
    if (lampK > 0) {
      for (const m of E.motes) { const ph = (t * 0.1 * m.v + m.p) % 1, x = LX - 90 + m.x * 180 + Math.sin(t * m.v + m.p) * 6, y = 130 - ph * 110; const dd = Math.hypot((x - LX) / 175, (y - 96) / 112); if (dd < lampK) d.P(x, y, "#ffe6b0", 0.8 * Math.sin(Math.PI * ph)); }
      for (let i = 0; i < 6; i++) { const ph = (t * 0.6 + i / 6) % 1; d.P(Math.round(W * 0.57) + Math.round(Math.sin(t * 3 + i * 2) * 2), DY - 12 - ph * 16, "#ffffff", 0.45 * (1 - ph) * lampK); }
    }
    // 다 모이면: 작은 하트·반짝이가 등 위로
    if (t > 3.2) for (let i = 0; i < 3; i++) { const ph = (t * 0.45 + i / 3) % 1, x = LX - 20 + i * 20 + Math.sin(t * 2 + i) * 3, y = 80 - ph * 50; d.sparkle(x, y, Math.round(Math.sin(Math.PI * ph) * 2), "#ffe0b0", Math.sin(Math.PI * ph)); }
    d.vignette(0.35);
  },
};
