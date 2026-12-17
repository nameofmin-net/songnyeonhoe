//  9 생과방 전통차: 먹선 산 + 보자기 매듭이 스르륵 풀리고 찻잔에 김(가야금)
import { VH, BAYER, SW, SH, clamp, lerp, eo, ei, bounce, NOTE, QMARK, blinkAt, walkStep, shade, mix, tools, DEF_STYLE } from "../adkit.js";
import { duckBgm } from "../audio.js";

export default {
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
};
