//  1 하만카돈 스피커: 조용한 광장 → 저음 '둥'의 파동이 닿는 사람마다 점프 → 다 같이 박자
import { VH, BAYER, SW, SH, clamp, lerp, eo, ei, bounce, NOTE, QMARK, blinkAt, walkStep, shade, mix, tools, DEF_STYLE } from "../adkit.js";
import { duckBgm } from "../audio.js";

export default {
  dur: 4.3, copy: "볼륨 한 칸에,\n광장 전체가.",
  init(E) {
    const { W } = E, arr = E.crowd.slice(0, 6); arr.splice(Math.floor(arr.length / 2), 0, E.model.style);
    E.cast = arr.map((st, i) => ({ st, x: W * (0.1 + (0.8 * (i + 0.5)) / arr.length), seed: i }));
    E.beats = [1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0];
    E.T("q", "광장이 너무 조용하다…", W / 2, 22, "ga-cap"); E.at(0.95, () => E.out("q"));
    E.beats.forEach((b, i) => E.at(b, () => { E.fx.thump(); E.shake = i < 2 ? 3 : 2; for (let k = 0; k < 2; k++) E.parts.push({ x: W / 2 + (Math.random() - 0.5) * 50, y: 136, vx: (Math.random() - 0.5) * 30, vy: -40 - Math.random() * 30, g: -4, l: 1.4, kind: "note", c: ["#ffd84a", "#7af0ff", "#ff7ab0"][(i + k) % 3] }); }));
    E.at(2.0, () => E.T("bb", "♪ BASS BOOST", W / 2, 18, "ga-chip"));
  },
  draw(E, t) {
    const { W, d } = E, cx = W / 2, RS = 170;
    const lb = E.beats.filter((b) => b <= t).pop() ?? -9, e = clamp(1 - (t - lb) / 0.14), party = t >= 2.0;
    for (let y = 0; y < 100; y++) d.R(0, y, W, 1, y < 50 ? "#0b0a1e" : "#100f2a");
    // 무대 조명: 박자마다 색이 바뀌는 빛기둥
    if (party) { const cols = ["#ff5a7a", "#5aa0f0", "#ffd84a", "#39ff7a"], k = E.beats.indexOf(lb); for (let i = 0; i < 4; i++) { const x0 = W * (0.12 + i * 0.25); d.poly([[x0 - 4, 0], [x0 + 4, 0], [x0 + 30 * (i % 2 ? -1 : 1) + 18, 140], [x0 + 30 * (i % 2 ? -1 : 1) - 18, 140]], cols[(i + k + 8) % 4], 0.12 + e * 0.12); } }
    for (let y = 100; y < VH; y++) d.R(0, y, W, 1, "#1b1a3a");
    for (let y = 104; y < VH; y += 10) d.R(0, y, W, 1, "#24224a");
    for (let x = 0; x < W; x += 24) d.line(cx + (x - cx) * 0.6, 100, cx + (x - cx) * 1.6, VH, "#24224a");
    // 파동
    for (const b of E.beats) { const r = (t - b) * RS; if (r > 0 && r < W * 0.75) d.ringE(cx, 152, r, r * 0.4, "#ffd84a", 0.9 * (1 - r / (W * 0.75))); }
    for (const c of E.cast) {
      let hop = 0; const dist = Math.abs(c.x - cx);
      for (const b of E.beats) { const ph = t - b - dist / RS; if (ph >= 0 && ph < 0.32) hop = Math.max(hop, Math.sin((Math.PI * ph) / 0.32)); }
      d.chr(c.st, c.x, 128 - hop * 12, { blink: blinkAt(t, c.seed) && !hop });
    }
    // 스피커(검은 캡슐 + 패브릭 점)
    const w = 74 * (1 + 0.08 * e), h = 26 * (1 - 0.12 * e), x0 = cx - w / 2, y0 = 160 - h;
    if (e > 0) d.glow(cx, 158, 60, "#ffd84a", e * 0.6, 14);
    d.ell(cx, 161, w / 2 + 2, 4, "#000", 0.5);
    d.rr(x0, y0, w, h, h / 2, "#17171d");
    for (let y = y0 + 4; y < y0 + h - 3; y += 3) for (let x = x0 + 6; x < x0 + w - 6; x += 3) d.P(x, y, "#2c2c36");
    d.rr(x0 + 3, y0 + 1, w - 6, 2, 1, "#34343f");
    d.R(cx - 7, y0 + h - 7, 14, 1, "#8a8a96");
    for (let i = 0; i < 5; i++) d.R(cx - 14 + i * 7, y0 + 2, 2, 1, "#5a5a66");
  },
};
