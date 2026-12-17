//  5 춘식이 노랑별 쿠션: 야근하다 엎드리면 별이 날아와 머리 밑으로 쏙 → Zzz
import { VH, BAYER, SW, SH, clamp, lerp, eo, ei, bounce, NOTE, QMARK, blinkAt, walkStep, shade, mix, tools, DEF_STYLE } from "../adkit.js";
import { duckBgm } from "../audio.js";

function drawStarPillow(E, x, y, sq = 1) {
  const { d } = E; const pts = E.d.starPts(x, y, 15, 8, -0.12).map(([px, py]) => [px, y + (py - y) * sq]);
  d.poly(pts.map(([px, py]) => [px + 1, py + 1]), "#c99a1a"); d.poly(pts, "#ffd94a");
  d.R(x - 5, y, 2, 2, "#3a2a1a"); d.R(x + 4, y, 2, 2, "#3a2a1a"); d.R(x - 9, y + 3, 3, 2, "#ff9aa0"); d.R(x + 7, y + 3, 3, 2, "#ff9aa0"); d.R(x - 1, y + 3, 3, 2, "#ffffff");
  d.poly([[x - 13, y - 7], [x + 1, y - 13], [x - 19, y - 23]], "#8fd3f0"); d.R(x - 14, y - 9, 12, 2, "#ffffff"); d.disc(x - 19, y - 23, 2, "#ffffff");
}

export default {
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
};
