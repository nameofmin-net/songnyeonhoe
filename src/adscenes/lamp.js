//  7 루메나 무드등: 모니터 파란빛만 남은 어둠 → 딸깍, 따뜻한 빛이 퍼지고 사람들이 그 빛 안으로 모인다
import { VH, BAYER, SW, SH, clamp, lerp, eo, ei, bounce, NOTE, QMARK, blinkAt, walkStep, shade, mix, tools, DEF_STYLE } from "../adkit.js";
import { duckBgm } from "../audio.js";

export default {
  dur: 4.4, copy: "모니터 끄고,\n이거 켜고.",
  init(E) {
    const { W } = E; E.lx = W * 0.54; E.mon = W * 0.13;
    E.walk = [{ st: E.model.style, x0: E.mon + 4, x1: E.lx - 30, t0: 1.35, t1: 2.2 }, ...E.crowd.slice(0, 3).map((st, i) => ({ st, x0: i === 2 ? -16 : W + 16, x1: E.lx + [32, 56, -56][i], t0: 1.7 + i * 0.25, t1: 2.7 + i * 0.25 }))];
    E.at(0.05, () => E.fx.typing(0.8)); E.at(1.0, () => { E.fx.click(); E.fx.warm(); }); E.at(1.25, () => E.fx.click());
    E.dark = document.createElement("canvas"); E.dark.width = W; E.dark.height = VH;
  },
  draw(E, t) {
    const { W, d, lx } = E, FY = 118;
    for (let y = 0; y < FY; y++) d.R(0, y, W, 1, "#2a2440"); for (let y = FY; y < VH; y++) d.R(0, y, W, 1, "#3a3150");
    for (let x = 10; x < W; x += 40) d.R(x, 30, 22, 30, "#3a3358");
    d.rr(W * 0.62, 100, 70, 22, 6, "#5a4a78"); d.rr(W * 0.62 + 4, 92, 62, 14, 5, "#6a5a8a");
    // 모니터 책상
    d.R(E.mon - 22, 128, 44, 4, "#5a4030"); d.R(E.mon - 20, 132, 3, 20, "#3a2a20"); d.R(E.mon + 17, 132, 3, 20, "#3a2a20");
    d.rr(E.mon - 16, 104, 32, 22, 2, "#15151c"); d.R(E.mon - 14, 106, 28, 17, t < 1.25 ? "#3a6bff" : "#0c0d18");
    for (const w of E.walk) {
      const k = clamp((t - w.t0) / (w.t1 - w.t0)), x = lerp(w.x0, w.x1, k), moving = k > 0 && k < 1;
      if (w.st === E.model.style && t < w.t0) d.chr(w.st, x, 156, { dir: 1, blink: false });
      else if (t > w.t0 || w.st === E.model.style) d.chr(w.st, x, 160, { dir: moving ? 2 : 0, flip: moving && w.x1 < w.x0, step: moving ? walkStep(t) : 0, blink: blinkAt(t, w.x1) });
    }
    // 무드등
    const on = t > 1.0, ly = 160;
    d.ell(lx, ly, 10, 2, "#000", 0.4); d.poly([[lx - 7, ly], [lx + 7, ly], [lx + 3, ly - 20], [lx - 3, ly - 20]], on ? "#d8f0e0" : "#7a9a88");
    d.rr(lx - 19, ly - 32, 38, 13, 6, on ? "#e8f8ee" : "#8aa898"); d.R(lx - 18, ly - 21, 36, 2, on ? "#bfe0cc" : "#6a8878"); if (on) d.R(lx - 12, ly - 30, 10, 2, "#ffffff");
    // 어둠 + 빛(디더)
    const lr = on ? eo((t - 1.0) / 0.9) * 105 : 0, mr = t < 1.25 ? 46 : t < 1.5 ? 46 * (1 - (t - 1.25) / 0.25) : 0;
    const dg = E.dark.getContext("2d"), im = dg.createImageData(W, VH), px = new Uint32Array(im.data.buffer);
    for (let y = 0; y < VH; y++) for (let x = 0; x < W; x++) {
      const a = lr ? 1 - Math.hypot(x - lx, (y - (ly - 24)) * 1.3) / lr : 0, b = mr ? 1 - Math.hypot(x - E.mon, (y - 115) * 1.2) / mr : 0, L = Math.max(a * 1.25, b * 0.9);
      const dark = 0.9 * (1 - clamp(L)); const lv = Math.floor(dark * 4 + BAYER[((y & 3) * 4) + (x & 3)]) / 4;
      if (lv > 0) px[y * W + x] = ((Math.round(lv * 235) << 24) | (b > a ? 0x1a0a04 : 0x0a0408)) >>> 0;
    }
    dg.putImageData(im, 0, 0); E.g.drawImage(E.dark, 0, 0);
    if (lr) d.glow(lx, ly - 26, Math.round(lr * 0.7), "#ffcf8a", 0.3, Math.round(lr * 0.55));
    if (mr) d.glow(E.mon, 112, Math.round(mr), "#3a6bff", 0.25, Math.round(mr * 0.8));
    if (t > 2.9) for (let k = 0; k < 3; k++) { const ph = (t * 0.6 + k / 3) % 1; d.sparkle(lx - 30 + k * 30, 120 - ph * 50, 1, "#ffe0b0", 1 - ph); }
  },
};
