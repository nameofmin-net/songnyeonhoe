//  10 갤럭시워치 9: 베젤을 돌리면 시곗바늘이 빨리 돌아 자정 → 2027 폭죽
import { VH, BAYER, SW, SH, clamp, lerp, eo, ei, bounce, NOTE, QMARK, blinkAt, walkStep, shade, mix, tools, DEF_STYLE } from "../adkit.js";
import { duckBgm } from "../audio.js";

export default {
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
};
