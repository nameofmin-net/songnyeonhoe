//  12 블루벤트 음식물 처리기: 회식 뒤 음식물 더미 + 냄새·파리 → 뚜껑 열고 쏙쏙 → 닫고 위잉 → 냄새·파리가 빨려 들어가 사라진다
import { VH, BAYER, SW, SH, clamp, lerp, eo, ei, bounce, NOTE, QMARK, blinkAt, walkStep, shade, mix, tools, DEF_STYLE } from "../adkit.js";
import { duckBgm } from "../audio.js";

function foodItem(d, k, x, y) {
  if (k === "leg") { d.ell(x - 2, y, 4, 3, "#a8642e"); d.ell(x - 3, y - 1, 2, 1, "#c88a4a"); d.R(x + 1, y, 5, 2, "#efe3c8"); d.R(x + 5, y - 1, 2, 4, "#efe3c8"); }
  else if (k === "bone") { d.R(x - 4, y, 8, 2, "#efe3c8"); d.R(x - 5, y - 1, 2, 4, "#efe3c8"); d.R(x + 4, y - 1, 2, 4, "#efe3c8"); }
  else if (k === "pizza") { d.poly([[x - 5, y - 3], [x + 5, y - 3], [x, y + 4]], "#f0b44a"); d.R(x - 5, y - 4, 11, 2, "#c27a2a"); d.P(x - 1, y - 1, "#d83a2a"); d.P(x + 2, y - 2, "#d83a2a"); }
  else if (k === "peel") { d.R(x - 4, y, 3, 2, "#ff9a2a"); d.R(x - 1, y - 2, 3, 2, "#ff9a2a"); d.R(x + 2, y, 3, 2, "#f08a1a"); }
  else d.ell(x, y, 4, 2, "#5aa83a");
}

export default {
  dur: 4.5, copy: "치킨 뼈는 넣고,\n냄새는 뺐습니다.",
  init(E) {
    const { W } = E, CT = 150; E.CT = CT; E.dx = W * 0.56; E.px = W * 0.22;
    E.items = ["leg", "pizza", "peel", "bone", "leaf", "leg"].map((k, i) => ({ k, x0: E.px - 20 + i * 8, y0: CT - 5 - (i % 2) * 6 - (i === 2 || i === 3 ? 6 : 0), t0: 1.05 + i * 0.14 }));
    E.flies = [0, 1, 2].map((i) => ({ ph: i * 2.1, r: 13 + i * 5, sp: 5 + i }));
    E.at(0.05, () => E.fx.fly(2.4));
    E.at(0.35, () => E.T("ug", "윽… 이 냄새", W * 0.84, 62, "ga-bub")); E.at(1.4, () => E.out("ug"));
    E.at(0.95, () => E.fx.click());
    E.items.forEach((o) => E.at(o.t0 + 0.32, () => E.fx.plop()));
    E.at(1.98, () => { E.fx.click(); E.fx.buzz(1.1); });
    E.at(3.15, () => { E.fx.chime(); for (let k = 0; k < 12; k++) E.parts.push({ x: E.dx, y: E.CT - 40, vx: Math.cos(k) * 60, vy: Math.sin(k) * 50 - 20, g: 30, l: 0.7, kind: "spark", c: k % 2 ? "#bfffd8" : "#ffffff" }); });
    E.at(3.35, () => E.T("ok", "어? 냄새가 없네", W * 0.84, 62, "ga-bub"));
  },
  draw(E, t) {
    const { W, d, CT, dx, px } = E, clean = clamp((t - 2.0) / 1.1), top = CT - 58, bw = 40;
    for (let y = 0; y < CT; y++) d.R(0, y, W, 1, mix("#1f2a33", "#26394a", clean * (y / CT)));
    for (let y = 10; y < CT; y += 14) d.R(0, y, W, 1, "#253340"); for (let x = 10; x < W; x += 20) d.R(x, 0, 1, CT, "#253340");
    d.chr(E.model.style, W * 0.84, 158, { blink: blinkAt(t) || (t < 1.4 && t > 0.3) });
    if (t > 0.3 && t < 1.4) d.R(W * 0.84 - 2, 158 - 39, 4, 3, E.model.style.skin || "#f3c9a4"); // 코 막기(손)
    d.R(0, CT, W, 3, "#e4dccb"); d.R(0, CT + 3, W, VH, "#6b5d4a");
    // 접시 + 음식물 더미(아직 안 넣은 것만) → 뚜껑이 열리면 포물선으로 쏙
    d.ell(px, CT - 1, 30, 3, "#f2eee4"); d.R(px - 30, CT - 1, 60, 1, "#cfc8b8");
    for (const o of E.items) {
      let x = o.x0, y = o.y0; const k = (t - o.t0) / 0.32;
      if (k >= 1) continue; if (k > 0) { x = lerp(o.x0, dx, k); y = lerp(o.y0, top - 6, k) - Math.sin(Math.PI * k) * 34; }
      foodItem(d, o.k, x, y);
    }
    // 냄새: 초록 물결이 더미(→ 넣은 뒤엔 기기)에서 오르다가, 돌기 시작하면 기기로 빨려 들어가며 사라진다
    const src = t < 1.8 ? px : dx;
    for (let c = 0; c < 3; c++) for (let j = 0; j < 14; j++) {
      const y = CT - 12 - j * 4 - ((t * 14) % 4), bx = src - 12 + c * 12 + Math.sin(j * 0.7 + t * 4 + c) * 3, x = lerp(bx, dx, clean * clamp(j / 10));
      const a = (1 - clean) * (1 - j / 14) * (t < 1.8 ? 0.85 : 0.5); if (a > 0.04) d.R(x, y, 2, 1, "#8fd14f", a);
    }
    // 파리: 더미 주위를 돌다가 기기 쪽으로 빨려 들어간다
    for (const f of E.flies) {
      const pull = clamp((t - 2.0) / 0.7); if (pull >= 1) continue;
      const cx = lerp(px, dx, pull), cy = lerp(CT - 26, top + 4, pull), r = f.r * (1 - pull), an = t * f.sp + f.ph, x = cx + Math.cos(an) * r, y = cy + Math.sin(an * 1.3) * r * 0.5;
      d.R(x, y, 2, 2, "#15151a"); if (Math.floor(t * 30 + f.ph) % 2) { d.P(x - 1, y - 1, "#cfe0ff", 0.8); d.P(x + 2, y - 1, "#cfe0ff", 0.8); }
    }
    // 기기(블루벤트 ID): 흰 몸통 + 왼쪽 주름 옆면 + 까만 손잡이·화면
    const jx = t > 2.0 && t < 3.1 ? (Math.floor(t * 28) % 2 ? 1 : -1) : 0, X = dx + jx;
    d.ell(dx, CT, 24, 2, "#000", 0.3); if (clean >= 1) d.glow(X, top + 28, 44, "#bfffd8", 0.3, 40);
    d.rr(X - bw / 2, top, bw, 58, 3, "#ecebe6"); d.R(X - bw / 2, top + 2, 8, 55, "#c9c8c2"); for (let x = 1; x < 8; x += 2) d.R(X - bw / 2 + x, top + 3, 1, 53, "#aeada6");
    d.R(X + 4, top + 1, 9, 40, "#1e1e22"); d.R(X + 5, top + 25, 7, 10, "#0a0a0c");
    if (t > 1.98) { d.R(X + 6, top + 27, 5, 2, "#5aff8a"); d.R(X + 6, top + 31, Math.max(1, Math.round(5 * clean)), 1, "#5aff8a"); }
    const open = t > 0.95 && t < 1.98 ? eo(Math.min(1, (t - 0.95) / 0.2, (1.98 - t) / 0.15)) : 0;
    E.g.save(); E.g.translate(X - bw / 2 - 2, top); E.g.rotate(-open * 0.9); d.rr(0, -5, bw + 4, 6, 2, "#f6f5f0"); d.R(0, 0, bw + 4, 1, "#d8d7d0"); E.g.restore();
  },
};
