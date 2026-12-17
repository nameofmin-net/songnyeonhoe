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
  dur: 4.9, copy: "지금 보신 송년회,\n전부 이 화면 안에.", bed: "pop", tint: "#1d2c52",
  init(E) {
    const { W } = E; E.snap = E.snapshot?.() || plazaCanvas(E);
    E.T("lv", "● LIVE  2026 U PLEAT 송년회", W - 54, 12, "ga-live"); E.at(1.0, () => { E.out("lv"); E.fx.whoosh(); });
    E.at(2.45, () => E.fx.scribble()); E.at(3.0, () => E.fx.scribble());
    E.at(3.55, () => { E.fx.chime(); E.shake = 1; for (let k = 0; k < 22; k++) { const a = (k / 22) * Math.PI * 2; E.parts.push({ x: E.sx0, y: E.sy0, vx: Math.cos(a) * (40 + (k % 3) * 18), vy: Math.sin(a) * (40 + (k % 3) * 18), g: 20, l: 0.8, kind: "spark", c: k % 2 ? "#ffd84a" : "#ffffff" }); } });
    E.path = Array.from({ length: 6 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI * 4) / 5; return [Math.cos(a), Math.sin(a)]; });
    E.city = Array.from({ length: 26 }, (_, i) => [((i * 53.3) % 1) * 0 + ((i * 37) % 100) / 100, 0.2 + ((i * 61) % 100) / 160, ["#ffcf6a", "#ffe9a8", "#9ec8ff", "#ff9a7a"][i % 4], (i * 0.7) % 6.28]);
  },
  draw(E, t) {
    const { W, d } = E, G = E.g, cx = W / 2, z = eo((t - 1.0) / 1.3), DESK = 140;
    const sw = Math.round(W * 0.5), sh = Math.round(sw * 0.69), sx = lerp(0, cx - sw / 2, z), sy = lerp(0, 82 - sh / 2, z), w = lerp(W, sw, z), h = lerp(VH, sh, z);
    // 밤 방: 벽 → 창(도시 불빛 보케) → 책상
    for (let y = 0; y < DESK; y++) d.R(0, y, W, 1, mix("#161229", "#2a2140", y / DESK));
    const wx = Math.round(W * 0.06), ww = Math.round(W * 0.26);
    d.R(wx, 14, ww, 62, "#0a1030"); for (const [fx, fy, c, ph] of E.city) { const a = 0.45 + 0.4 * Math.sin(t * 1.3 + ph); d.disc(wx + 3 + fx * (ww - 6), 14 + fy * 62 * 0.9, 1, c, a); }
    d.R(wx + ww / 2 - 1, 14, 2, 62, "#2a2140"); d.R(wx, 44, ww, 2, "#2a2140"); d.R(wx - 2, 12, ww + 4, 2, "#3a3058"); d.R(wx - 2, 76, ww + 4, 3, "#3a3058");
    // 스탠드: 오른쪽 위에서 따뜻한 빛
    const lx = Math.round(W * 0.95); d.line(lx, DESK, lx - 6, 70, "#2b2b33", 1, 2); d.line(lx - 6, 70, lx - 24, 58, "#2b2b33", 1, 2); d.poly([[lx - 34, 54], [lx - 16, 54], [lx - 20, 62], [lx - 30, 62]], "#3a3a44");
    d.glow(lx - 25, 96, 44, "#ffcf8a", 0.28, 40); d.R(lx - 14, DESK - 2, 20, 2, "#2b2b33");
    // 책상(나뭇결)
    d.R(0, DESK, W, VH - DESK, "#5a3a24"); d.R(0, DESK, W, 2, "#8a5c38"); for (let k = 0; k < 6; k++) d.R((k * 47) % W, DESK + 6 + (k * 7) % 30, 30 + (k * 13) % 40, 1, "#4a2e1c");
    // 머그(김)
    const mx = Math.round(W * 0.14); d.rr(mx - 7, DESK - 15, 14, 15, 2, "#e8e2d6"); d.R(mx - 7, DESK - 15, 14, 2, "#cfc6b4"); d.ringE(mx + 9, DESK - 8, 3, 4, "#e8e2d6");
    for (let k = 0; k < 3; k++) for (let j = 0; j < 10; j++) d.P(mx - 3 + k * 3 + Math.round(Math.sin(j * 0.6 + t * 3 + k) * 1.5), DESK - 18 - j * 2 - ((t * 10) % 2), "#ffffff", 0.45 * (1 - j / 10));
    // 아이패드 에어(블루): 알루미늄 테두리 + 검은 베젤 + 유리 반사
    const b = Math.round(z * 5);
    if (z > 0) {
      d.ell(cx, sy + h + b + 5, (w + b * 2) / 2 + 2, 3, "#000", 0.4 * z);
      d.rr(sx - b - 2, sy - b - 2, w + b * 2 + 4, h + b * 2 + 4, 7 * z + 1, "#9fbcda"); d.rr(sx - b - 2, sy - b - 2, w + b * 2 + 4, 2, 2, "#cfe2f4");
      d.rr(sx - b, sy - b, w + b * 2, h + b * 2, 5 * z + 1, "#0d0e12"); d.P(sx + w / 2, sy - Math.max(1, b / 2) - 0.5, "#2a3a52");
    }
    G.drawImage(E.snap, 0, 0, E.snap.width, E.snap.height, Math.round(sx), Math.round(sy), Math.round(w), Math.round(h));
    if (z > 0) { d.R(sx, sy, w, h, "#3a2c58", 0.12 * z); d.glow(sx + w * 0.85, sy + h * 0.15, Math.round(w * 0.35), "#ffcf8a", 0.12 * z, Math.round(h * 0.3)); }
    // 유리 반사가 한 번 지나간다
    if (t > 1.9 && t < 2.7) { const k = (t - 1.9) / 0.8, bx = sx - h + (w + h * 2) * k; G.save(); G.beginPath(); G.rect(sx, sy, w, h); G.clip(); d.poly([[bx, sy], [bx + 10, sy], [bx + 10 - h, sy + h], [bx - h, sy + h]], "#ffffff", 0.22); d.poly([[bx + 14, sy], [bx + 17, sy], [bx + 17 - h, sy + h], [bx + 14 - h, sy + h]], "#ffffff", 0.16); G.restore(); }
    // 펜슬: 화면 위에 노란 별을 그린다 → 다 그리면 반짝 터지고 숨 쉬듯 빛난다
    const scx = sx + w * 0.68, scy = sy + h * 0.42, r = h * 0.27; E.sx0 = scx; E.sy0 = scy;
    if (t > 2.4) {
      const p = clamp((t - 2.4) / 1.1), n = E.path.length - 1; let last = null;
      for (let i = 0; i <= n * p; i += 0.04) { const j = Math.min(n - 1, Math.floor(i)), f = i - j, [x0, y0] = E.path[j], [x1, y1] = E.path[j + 1], x = scx + lerp(x0, x1, f) * r, y = scy + lerp(y0, y1, f) * r; d.R(x - 1, y - 1, 2, 2, "#ffd84a"); last = [x, y]; }
      if (p >= 1) { const pu = 0.5 + 0.5 * Math.sin(t * 6); d.glow(scx, scy, Math.round(r * 1.4), "#ffd84a", 0.3 + 0.15 * pu); d.sparkle(scx, scy - r - 4, Math.round(2 + pu * 2), "#ffffff", 0.9); }
      if (last && t < 3.75) {
        const [x, y] = last, a = -0.85; // 펜슬(흰 몸통 · 납작한 면 · 회색 촉)
        d.line(x + 3, y - 3, x + 3 + Math.cos(a) * 44, y - 3 + Math.sin(a) * 44, "#f4f4f6", 1, 4); d.line(x + 5, y - 4, x + 5 + Math.cos(a) * 42, y - 4 + Math.sin(a) * 42, "#d6d6de", 1, 1);
        d.line(x, y, x + 4, y - 4, "#8a8a96", 1, 2); d.P(x, y, "#2a2a33");
      }
    }
    // 마지막: 별 쪽으로 살짝 다가간다(한 번)
    const pz = eo((t - 3.7) / 1.1); E.cam = { z: 1 + 0.12 * pz, x: lerp(cx, scx, pz * 0.6), y: lerp(VH / 2, scy, pz * 0.5) };
    d.vignette(0.35);
  },
};
