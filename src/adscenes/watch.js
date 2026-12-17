//  4 애플워치 SE3: 손목 클로즈업(모델 피부색) → 10:09 → 진동 → 아까 달리기 걸음 수 → 링 세 개가 닫힌다
import { VH, BAYER, SW, SH, clamp, lerp, eo, ei, bounce, NOTE, QMARK, blinkAt, walkStep, shade, mix, tools, DEF_STYLE } from "../adkit.js";
import { duckBgm } from "../audio.js";

export default {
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
};
