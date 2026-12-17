//  2 메타 퀘스트 3S: 헤드셋을 쓰는 순간 광장이 위에서부터 격자 세계로 → 날아오는 블록을 깨부순다
import { VH, BAYER, SW, SH, clamp, lerp, eo, ei, bounce, NOTE, QMARK, blinkAt, walkStep, shade, mix, tools, DEF_STYLE } from "../adkit.js";
import { duckBgm } from "../audio.js";

export default {
  dur: 4.3, copy: "지금 계신 이 광장,\n다음엔 안에서.",
  init(E) {
    const { W } = E; E.cubes = [2.05, 2.55, 3.0, 3.45].map((hit, i) => ({ hit, side: i % 2 ? 1 : -1, done: false }));
    E.at(0.15, () => E.fx.whoosh()); E.at(0.95, () => E.fx.scan());
    E.at(1.15, () => E.T("ld", "LOADING NEW WORLD…", W / 2, 16, "ga-chip")); E.at(1.95, () => E.out("ld"));
    E.cubes.forEach((c, i) => E.at(c.hit, () => { c.done = true; E.fx.laser(); E.shake = 1.5; const x = W / 2 + c.side * 22, y = 100;
      for (let k = 0; k < 22; k++) E.parts.push({ x, y, vx: (Math.random() - 0.5) * 160, vy: (Math.random() - 0.8) * 120, g: 160, l: 0.7, s: 2, c: ["#2f6bff", "#7af0ff", "#ffffff"][k % 3] });
      E.T("p" + i, "+100", x + c.side * 14, y - 20, "ga-pts"); }));
  },
  draw(E, t) {
    const { W, d } = E, cx = W / 2, sy = clamp((t - 0.95) / 0.8) * (VH + 4), feet = 172, s = 3;
    // 광장(아래)
    for (let y = 0; y < 96; y++) d.R(0, y, W, 1, "#0d0c24");
    for (let y = 96; y < VH; y++) d.R(0, y, W, 1, (y >> 3) % 2 ? "#1f2a24" : "#223028");
    E.crowd.slice(0, 4).forEach((st, i) => d.chr(st, W * [0.12, 0.27, 0.73, 0.88][i], 112, { s: 1, blink: blinkAt(t, i) }));
    d.poly([[W * 0.82, 40], [W * 0.82 - 16, 96], [W * 0.82 + 16, 96]], "#1f6b3a");
    // 격자 세계(위에서부터 스캔)
    if (sy > 0) {
      E.g.save(); E.g.beginPath(); E.g.rect(0, 0, W, sy); E.g.clip();
      for (let y = 0; y < 80; y++) d.R(0, y, W, 1, y < 50 ? "#03041a" : y < 70 ? "#071040" : "#0b1a66");
      for (let y = 80; y < VH; y++) d.R(0, y, W, 1, "#02030f");
      for (let i = -12; i <= 12; i++) d.line(cx + i * 5, 80, cx + i * 70, VH, "#2f6bff", 0.75);
      for (let k = 0; k < 9; k++) { const f = ((k + (t * 1.6) % 1) / 9), y = 80 + Math.pow(f, 2.2) * 100; d.R(0, y, W, 1, "#2f6bff", 0.4 + f * 0.5); }
      for (let i = 0; i < 26; i++) d.P((i * 97.3) % W, (i * 31.7) % 70, "#7af0ff", 0.4 + 0.4 * Math.sin(t * 3 + i));
      E.g.restore();
      d.R(0, sy - 1, W, 2, "#e6f6ff"); d.R(0, sy - 3, W, 2, "#7af0ff", 0.4);
    }
    // 날아오는 블록
    for (const c of E.cubes) {
      if (c.done || t < c.hit - 0.75) continue;
      const p = ei((t - (c.hit - 0.75)) / 0.75), sz = Math.round(4 + p * 18), x = cx + c.side * (70 * (1 - p) + 22) - sz / 2, y = 82 + p * 14 - sz / 2;
      d.R(x, y, sz, sz, "#1a3cc8"); d.R(x, y, sz, Math.max(1, sz / 4), "#6fa0ff"); d.R(x, y, Math.max(1, sz / 5), sz, "#2f6bff"); d.R(x, y, sz, 1, "#bfe6ff"); d.R(x + sz - 1, y, 1, sz, "#bfe6ff");
    }
    // 모델 + 헤드셋 + 컨트롤러(블록을 칠 때 휘두름)
    const sw = E.cubes.reduce((m, c) => (t >= c.hit && t < c.hit + 0.25 ? c.side * (1 - (t - c.hit) / 0.25) : m), 0);
    d.chr(E.model.style, cx, feet, { s, blink: blinkAt(t) && t < 0.9, rot: sw * 0.08 });
    const eyeY = feet - (SH - 9) * s, hy = lerp(eyeY - 46, eyeY, eo(t / 0.9));
    d.R(cx - 15, hy - 1, 30, 2, "#5a5a66");
    d.rr(cx - 13, hy - 6, 26, 12, 4, "#f1f1f4"); d.R(cx - 11, hy + 4, 22, 2, "#c9c9d2");
    for (const [ox, oy] of [[-7, -1], [-3, 2], [4, -1], [7, 2]]) d.R(cx + ox - 1, hy + oy - 1, 2, 2, "#1d1d24");
    if (t > 1.75) for (const sd of [-1, 1]) { const hx = cx + sd * 19 + (sw * sd > 0 ? sw * 8 : 0), hy2 = feet - 40 - (sw * sd > 0 ? 8 : 0); d.rr(hx - 4, hy2 - 3, 8, 7, 3, "#f1f1f4"); d.R(hx - 1, hy2 + 3, 2, 6, "#e0e0e6"); }
  },
};
