//  3 미니츄 라벨프린터: 라벨이 지이익 나와 모니터·머그컵·모델 이마에 차례로 붙는다
import { VH, BAYER, SW, SH, clamp, lerp, eo, ei, bounce, NOTE, QMARK, blinkAt, walkStep, shade, mix, tools, DEF_STYLE } from "../adkit.js";
import { duckBgm } from "../audio.js";

export default {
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
};
