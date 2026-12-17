//  ⭐ 아이패드: 지금 보고 있던 광장이 → 쭉 줌아웃하면 아이패드 화면 안 → 펜슬이 반짝 별을 그린다
import { VH, BAYER, SW, SH, clamp, lerp, eo, ei, bounce, NOTE, QMARK, blinkAt, walkStep, shade, mix, tools, DEF_STYLE } from "../adkit.js";
import { duckBgm } from "../audio.js";

// 아이패드 광고용: #world를 못 쓰면 직접 그린 작은 광장
function plazaCanvas(E) {
  const c = document.createElement("canvas"); c.width = E.W; c.height = VH; const x = c.getContext("2d"), d = tools(x, E.W), W = E.W;
  for (let y = 0; y < VH; y++) d.R(0, y, W, 1, y < 70 ? "#0d0c24" : (y >> 3) % 2 ? "#1f2a24" : "#223028");
  d.R(W * 0.3, 12, W * 0.4, 14, "#e0203a"); d.poly([[W / 2, 28], [W / 2 - 22, 96], [W / 2 + 22, 96]], "#1f6b3a"); d.sparkle(W / 2, 30, 3, "#ffd84a");
  [E.model.style, ...E.crowd].slice(0, 9).forEach((st, i) => d.chr(st, W * (0.08 + (i % 5) * 0.21), 120 + Math.floor(i / 5) * 40, { s: 1 }));
  return c;
}

export default {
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
};
