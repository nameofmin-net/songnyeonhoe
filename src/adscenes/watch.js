//  9 애플워치 SE3: ◀◀ 아까 광장을 뛰던 장면(빛바랜 리플레이, 발 디딜 때마다 손목이 깜빡) → 휙 → 손목 클로즈업(모델 피부색, 10:09)
//     → 톡톡 진동 → 달리기 MVP 걸음 수가 0부터 올라간다(달리기 기록이 있을 때만) → 링 세 개가 닫히며 축하 불꽃
import { VH, clamp, lerp, eo, ei, blinkAt, walkStep, shade, mix } from "../adkit.js";

const CUT = 1.1; // 리플레이 → 손목
const rng = (seed) => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
function scr(E, x, y) {
  const c = E.cam, z = Math.max(1, c.z || 1); if (z <= 1.001) return [x, y];
  const hw = E.W / 2 / z, hh = VH / 2 / z, cx = clamp(c.x, hw, E.W - hw), cy = clamp(c.y, hh, VH - hh);
  return [(x - cx) * z + E.W / 2, (y - cy) * z + VH / 2];
}
const WALKER = ["..#..", ".###.", "..#..", ".###.", "#.#.#", "..#..", ".#.#.", ".#..#", "#...."];

export default {
  dur: 4.8, copy: "아까 그 걸음,\n손목은 다 셌습니다.", bed: "groove", tint: "#5a1a2a",
  init(E) {
    const { W } = E, r = rng(9), n = E.race?.n | 0;
    E.WX = Math.round(W / 2 + 6); E.WY = 88; E.hap = -9; E.steps = n > 0 ? n : 0;
    E.ringT = E.steps ? 2.95 : 1.75; E.done = E.ringT + (E.steps ? 1.0 : 1.3);
    E.bokeh = Array.from({ length: 14 }, () => [r() * W, 10 + r() * 150, 5 + Math.floor(r() * 9), ["#ffcf6a", "#ff6a5a", "#6aff9a", "#ffe6b0", "#6ac8ff"][Math.floor(r() * 5)], r() * 6]);
    E.bld = Array.from({ length: 12 }, (_, i) => [i * 34 + Math.floor(r() * 10), 20 + Math.floor(r() * 30)]);
    // ① 리플레이
    E.T("rp", E.steps ? "◀◀ 아까 그 달리기" : "◀◀ 아까 광장에서", W / 2, 18, "ga-chip");
    E.fx.tone({ f: 1500, f2: 300, dur: 0.28, vol: 0.05, type: "sawtooth", cut: 2400 }); // 되감기
    for (let i = 0; i < 7; i++) E.at(0.08 + i * 0.13, () => E.fx.tone({ f: 120, f2: 70, dur: 0.06, vol: 0.18, type: "sine" }));
    E.at(CUT - 0.14, () => { E.fx.whoosh(); E.out("rp"); });
    // ② 손목 클로즈업 → 진동
    E.at(CUT, () => { const [x, y] = scr(E, E.WX, E.WY - 6); E.T("clk", "10:09", x, y, "ga-clk"); });
    E.at(CUT + 0.3, () => { E.hap = E.tt; E.fx.haptic(); });
    E.at(CUT + 0.5, () => E.out("clk"));
    // ③ 걸음 수(달리기 기록이 있을 때만 — 숫자는 실제 기록 그대로)
    if (E.steps) {
      E.at(CUT + 0.55, () => { E.T("who", E.race.name ? `달리기 MVP · ${E.race.name}` : "달리기 MVP", W / 2, 16, "ga-cap"); E.T("sn", "0", E.WX, E.WY + 4, "ga-wnum"); E.T("sl", "걸음", E.WX, E.WY + 22, "ga-wsm").style.fontSize = "2.2cqw"; });
      for (let i = 0; i < 14; i++) E.at(CUT + 0.6 + i * 0.065, () => E.fx.tick());
      E.at(CUT + 1.52, () => { E.fx.tone({ f: 1318, dur: 0.25, vol: 0.12, type: "triangle" }); const el = E.txt.get("sn"); if (el) { el.style.transition = "transform .12s"; el.style.transform = "translate(-50%, -50%) scale(1.3)"; setTimeout(() => { el.style.transform = "translate(-50%, -50%) scale(1)"; }, 130); } });
      E.at(E.ringT - 0.1, () => ["sn", "sl", "who"].forEach((k) => E.out(k)));
    } else E.at(CUT + 0.55, () => E.T("who", "오늘 활동", W / 2, 16, "ga-cap"));
    // ④ 링이 닫힌다
    E.at(E.ringT, () => E.fx.tone({ f: 330, f2: 660, dur: 0.9, vol: 0.05, type: "triangle", a: 0.2 }));
    E.at(E.done, () => {
      E.fx.chime(); E.hap = E.tt; E.fx.haptic(); E.out("who"); E.shake = 1.5;
      const [x, y] = scr(E, E.WX, E.WY + 27); E.T("ok", "목표 달성 ✓", x, y, "ga-wok").style.fontSize = "2.2cqw";
      for (let k = 0; k < 26; k++) { const a = (k / 26) * Math.PI * 2; E.parts.push({ x: E.WX, y: E.WY - 6, vx: Math.cos(a) * (60 + (k % 3) * 25), vy: Math.sin(a) * (60 + (k % 3) * 25), g: 40, l: 0.7, kind: "spark", c: ["#ff2d55", "#a6ff00", "#00e0ff"][k % 3] }); }
    });
    E.at(E.done + 0.35, () => E.fx.applause?.(1.2));
  },
  draw(E, t) {
    const { W, d, g, WX, WY } = E, cx = W / 2, st = E.model.style, skin = st.skin || "#f3c9a4", top = st.topColor || "#3a6bd8";
    // ---------- ① 리플레이: 광장을 달리는 모델(빛바랜 색 + 주사선) ----------
    if (t < CUT) {
      E.cam = { z: 1, x: cx, y: VH / 2 };
      const sx = t * 260; // 배경이 흐른다
      for (let y = 0; y < 96; y++) d.R(0, y, W, 1, mix("#1a1430", "#3a2a4a", y / 96));
      for (const [x, h] of E.bld) { const xx = ((x - sx * 0.25) % (W + 40) + W + 40) % (W + 40) - 20; d.R(xx, 96 - h, 26, h, "#2a2040"); for (let y = 96 - h + 4; y < 92; y += 6) d.R(xx + 4, y, 2, 2, "#ffd27a", 0.6); }
      for (let y = 96; y < VH; y++) d.R(0, y, W, 1, mix("#3a3048", "#4a3a50", (y - 96) / 84));
      for (let x = -((sx * 1.0) % 24); x < W; x += 24) d.R(x, 140, 12, 2, "#5a4a60");
      // 구경하는 사람들(빠르게 지나간다)
      for (let i = 0; i < 5; i++) { const xx = (((i * 77 - sx * 0.6) % (W + 60)) + W + 60) % (W + 60) - 30; d.chr(E.crowd[i % E.crowd.length], xx, 112, { s: 1, blink: blinkAt(t, i) }); }
      // 모델 달리기(옆모습) + 손목 깜빡
      const step = Math.floor(t * 14) % 4, bob = step % 2 ? -3 : 0, mx = cx - 16, feet = 166 + bob;
      for (let k = 0; k < 6; k++) d.R(mx - 40 - k * 14, 110 + k * 9, 22 - k * 2, 1, "#ffffff", 0.35); // 속도선
      d.ell(mx, 167, 18, 3, "#000", 0.3);
      d.chr(st, mx, feet, { s: 3, dir: 2, step, rot: 0.08 });
      const hx = mx + (step % 2 ? 4 : -4), hy = feet - 26, blinkOn = Math.floor(t * 14) % 2 === 0;
      d.R(hx - 2, hy, 5, 3, "#1d2433"); if (blinkOn) { d.R(hx - 1, hy, 3, 2, "#a6ff00"); d.sparkle(hx, hy, 2, "#a6ff00", 0.8); }
      { const ph = (t * 14 / 2) % 1; d.ringE(hx, hy + 1, 2 + ph * 9, 2 + ph * 7, "#a6ff00", 0.6 * (1 - ph)); } // 걸음마다 손목이 '하나' 센다
      if (step % 2 === 0 && Math.floor(t * 28) % 2 === 0) for (let k = 0; k < 2; k++) E.parts.push({ x: mx - 10, y: 165, vx: -40 - Math.random() * 30, vy: -10 - Math.random() * 10, g: 30, l: 0.35, s: 2, c: "#8a7a80" });
      // 리플레이 느낌: 빛바랜 색 + 주사선 + 끝에 흰 휙
      d.R(0, 0, W, VH, "#a07850", 0.18);
      for (let y = (Math.floor(t * 60) % 3); y < VH; y += 3) d.R(0, y, W, 1, "#000", 0.12);
      if (t > CUT - 0.16) { const k = (t - (CUT - 0.16)) / 0.16; for (let i = 0; i < 14; i++) d.R(0, i * 13 + ((i * 7) % 5), W, 2 + Math.round(k * 6), "#ffffff", k); }
      d.vignette(0.55);
      return;
    }
    // ---------- ② 손목 클로즈업 ----------
    const ct = t - CUT;
    const zk = eo((t - E.ringT) / 1.6); E.cam = { z: lerp(1, 1.15, zk), x: WX, y: lerp(VH / 2, WY, zk) };
    // 배경: 밤 광장 불빛이 흐릿하게(보케)
    for (let y = 0; y < VH; y++) d.R(0, y, W, 1, mix("#140e22", "#2a1a34", Math.floor((y / VH) * 6) / 6));
    for (const [x, y, rr, c, ph] of E.bokeh) { const xx = x + Math.sin(t * 0.4 + ph) * 4; d.disc(xx, y, rr, c, 0.1); d.disc(xx, y, rr - 2, c, 0.08); }
    // 팔 → 손목 → 손등(주먹): 위아래 둥근 음영, 손등엔 힘줄·마디
    const ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
    const half = (x) => 52 + 7 * ss(WX - 20, WX - 90, x) + 8 * ss(WX + 40, WX + 92, x), cyA = (x) => WY + 2 + (x - WX) * 0.075;
    const S0 = shade(skin, 0.14), S1 = shade(skin, -0.07), S2 = shade(skin, -0.15), S3 = shade(skin, -0.26);
    const XF = W - 40; // 주먹 끝(마디)
    for (let x = -2; x < XF; x++) {
      const hh = half(x), y0 = Math.round(cyA(x) - hh), H = Math.round(hh * 2), b1 = y0 + Math.round(H * 0.07), b2 = y0 + Math.round(H * 0.5), b3 = y0 + Math.round(H * 0.74), b4 = y0 + Math.round(H * 0.9);
      d.R(x, y0 + H, 1, 7, "#000", 0.25);
      d.R(x, y0, 1, b1 - y0, S0); d.R(x, b1, 1, b2 - b1, skin); d.R(x, b2, 1, b3 - b2, S1); d.R(x, b3, 1, b4 - b3, S2); d.R(x, b4, 1, y0 + H - b4, S3);
      if (x & 1) { d.P(x, b1, S0); d.P(x, b2, skin); d.P(x, b3, S1); d.P(x, b4, S2); } else { d.P(x, b1 - 1, skin); d.P(x, b2 - 1, S1); d.P(x, b3 - 1, S2); d.P(x, b4 - 1, S3); }
      d.P(x, y0, shade(skin, -0.35)); d.P(x, y0 + H - 1, shade(skin, -0.45));
    }
    { // 주먹: 손가락 마디 네 개가 둥글게
      const hh = half(XF), y0 = cyA(XF) - hh, step = (hh * 2) / 4, r = Math.round(step / 2);
      for (let k = 0; k < 4; k++) { const yk = Math.round(y0 + step * (k + 0.5)), tone = [S0, skin, S1, S2][k]; d.ell(XF, yk, r + 4, r, shade(skin, -0.4)); d.ell(XF - 1, yk, r + 3, r - 1, tone); d.ell(XF - 3, yk - Math.round(r / 3), r - 2, Math.max(1, r - 5), mix(tone, "#ffffff", 0.12)); if (k) d.R(XF - 2, Math.round(y0 + step * k), r + 6, 1, shade(skin, -0.4)); }
      d.R(XF - 14, Math.round(y0) + 4, 1, Math.round(hh * 2) - 8, S1, 0.5); // 손등 끝 주름
    }
    // 소매(왼쪽)
    const SLV = Math.round(W * 0.15);
    for (let x = -2; x < SLV; x++) { const hh = half(x) + 5, y0 = Math.round(cyA(x) - hh), H = Math.round(hh * 2); d.R(x, y0, 1, H, top); d.R(x, y0, 1, 3, shade(top, 0.18)); d.R(x, y0 + H - 12, 1, 12, shade(top, -0.25)); }
    d.R(SLV - 3, Math.round(cyA(SLV) - half(SLV) - 5), 3, Math.round(half(SLV) * 2 + 10), shade(top, -0.35));
    // 진동: 시계만 덜덜 + 양옆에 떨림 선
    const hk = t - E.hap, buzz = hk >= 0 && hk < 0.4, jx = buzz ? (Math.floor(hk * 50) % 2 ? 1 : -1) : 0, X = WX + jx;
    // 밴드(미드나이트): 팔 위아래 가장자리에서 뒤로 감긴다
    const aT = Math.round(cyA(X) - half(X)), aB = Math.round(cyA(X) + half(X));
    for (const [y0, y1] of [[aT - 2, WY - 34], [WY + 34, aB + 2]]) { d.R(X - 21, y0, 42, y1 - y0, "#1b2232"); d.R(X - 21, y0, 3, y1 - y0, "#121826"); d.R(X + 18, y0, 3, y1 - y0, "#121826"); d.R(X - 7, y0, 11, y1 - y0, "#232c40"); }
    d.R(X - 21, aT - 2, 42, 2, "#0d121c"); d.R(X - 21, aB, 42, 2, "#0d121c");
    d.R(X - 22, WY + 44, 44, 4, "#141a28"); d.R(X - 22, WY + 44, 44, 1, "#2a344c"); // 고리
    d.rr(X - 2, WY + 50, 4, 4, 2, "#0b0f18");
    // 케이스(스타라이트) + 크라운·버튼
    d.ell(X + 3, WY + 40, 30, 4, "#000", 0.25);
    d.rr(X - 31, WY - 40, 62, 80, 14, "#cdbfa8"); d.rr(X - 31, WY - 41, 61, 79, 14, "#eadfcb"); d.rr(X - 29, WY - 39, 56, 4, 3, "#fbf4e6");
    d.rr(X - 28, WY - 37, 56, 74, 12, "#060608");
    d.rr(X + 29, WY - 19, 6, 13, 2, "#dccfb8"); for (let y = WY - 17; y < WY - 7; y += 2) d.R(X + 33, y, 2, 1, "#a8997e"); d.R(X + 29, WY - 19, 6, 1, "#f4ead8");
    d.rr(X + 30, WY + 3, 3, 13, 1, "#d6c8af");
    if (buzz) for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) { const ex = X + sd * (40 + k * 5); d.R(ex, WY - 8 + k * 2 - 4, 1, 12 - k * 2, "#ffffff", 0.7 - k * 0.2); }
    // 화면
    const SX = X - 24, SY = WY - 33, SW2 = 48, SH2 = 66;
    g.save(); g.beginPath(); g.rect(SX, SY, SW2, SH2); g.clip();
    const faceOff = clamp((ct - 0.45) / 0.15); // 시계 화면이 위로 밀려 올라간다
    if (faceOff < 1) {
      const oy = -faceOff * SH2;
      for (let i = 0; i < 5; i++) d.R(SX + 6 + i * 4, SY + 5 + oy, 3, 2, "#c8303a"); // 날짜 줄
      for (let i = 0; i < 3; i++) { d.ringE(SX + 10 + i * 14, SY + 54 + oy, 4, 4, "#c8303a", 0.9); d.disc(SX + 10 + i * 14, SY + 54 + oy, 1, "#ff4a3a"); }
    }
    if (faceOff > 0 && E.steps && t < E.ringT) {
      const oy = (1 - faceOff) * SH2;
      d.bmp(WALKER, SX + SW2 / 2 - 5, SY + 8 + oy, 2, "#a6ff00");
      const p = clamp((t - (CUT + 0.6)) / 0.9); d.R(SX + 8, SY + SH2 - 8 + oy, SW2 - 16, 2, "#1e3a10"); d.R(SX + 8, SY + SH2 - 8 + oy, Math.round((SW2 - 16) * eo(p)), 2, "#a6ff00");
    }
    // 링
    if (t > E.ringT) {
      const p = clamp((t - E.ringT) / (E.done - E.ringT)), ry = WY - 6, spin = t > E.done ? (t - E.done) * 5 : 0, fin = t > E.done ? clamp(1 - (t - E.done) / 0.3) : 0;
      [[21, "#ff2d55", 1], [15, "#a6ff00", 0.9], [9, "#00e0ff", 0.8]].forEach(([r, c, sp]) => {
        d.arc(X, ry, r, 5, 0, Math.PI * 2, shade(c, -0.72));
        const q = eo(clamp(p / sp)); d.arc(X, ry, r, 5, 0, Math.PI * 2 * q, fin > 0 ? mix(c, "#ffffff", fin * 0.6) : c);
        if (q > 0.02 && q < 1) { const a = Math.PI * 2 * q; d.disc(X + Math.sin(a) * (r - 2.5), ry - Math.cos(a) * (r - 2.5), 2, mix(c, "#ffffff", 0.3)); }
        if (spin) { const a = spin * (1 + r / 20); d.sparkle(X + Math.sin(a) * (r - 2), ry - Math.cos(a) * (r - 2), 2, "#ffffff", 0.9); }
      });
    }
    g.restore();
    // 유리 반사(사선 하이라이트가 천천히)
    g.save(); g.beginPath(); g.rect(SX - 3, SY - 3, SW2 + 6, SH2 + 6); g.clip(); const gx = SX - 30 + ((t * 22) % 130); d.poly([[gx, SY - 3], [gx + 6, SY - 3], [gx - 30, SY + SH2 + 3], [gx - 36, SY + SH2 + 3]], "#ffffff", 0.06); g.restore();
    // DOM 글자를 카메라에 맞춰 따라가게
    if (E.steps && t < E.ringT) {
      const el = E.txt.get("sn"); if (el) { el.textContent = Math.round(E.steps * eo(clamp((t - (CUT + 0.6)) / 0.9))).toLocaleString(); const [x, y] = scr(E, X, WY + 4); el.style.left = (x / W) * 100 + "%"; el.style.top = (y / VH) * 100 + "%"; if (el.textContent.length > 4) el.style.fontSize = "3.6cqw"; }
    }
    const ok = E.txt.get("ok"); if (ok) { const [x, y] = scr(E, X, WY + 27); ok.style.left = (x / W) * 100 + "%"; ok.style.top = (y / VH) * 100 + "%"; }
    // 컷 직후 흰 섬광
    if (ct < 0.14) d.R(0, 0, W, VH, "#ffffff", 0.8 * (1 - ct / 0.14));
    d.vignette(0.5);
  },
};
