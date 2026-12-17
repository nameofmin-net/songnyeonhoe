//  1 미니츄 라벨프린터: 야근하는 사무실, 옆자리 동료의 잔소리 말풍선이 하나씩 뜬다 → 모델이 프린터를 '톡' → 말풍선이 프린터로 빨려 들어가
//     라벨이 되어 지이익 → 모니터엔 '최종 아님', 머그컵엔 '내 컵' → 세 번째 잔소리를 끊고 '올해 수고함'이 모델 이마에 착 → 발그레
import { VH, clamp, lerp, eo, ei, blinkAt, shade, mix, prodImg } from "../adkit.js";

const rng = (seed) => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
function scr(E, x, y) {
  const c = E.cam, z = Math.max(1, c.z || 1); if (z <= 1.001) return [x, y];
  const hw = E.W / 2 / z, hh = VH / 2 / z, cx = clamp(c.x, hw, E.W - hw), cy = clamp(c.y, hh, VH - hh);
  return [(x - cx) * z + E.W / 2, (y - cy) * z + VH / 2];
}
// 실제 상품 스프라이트(큰 것)를 부드럽게 줄여 책상 크기로 — 한 번만
let SMALL = null;
function printerCv(w) {
  if (SMALL && SMALL.width === w) return SMALL;
  const P = prodImg("label", "h"); if (!P) return null;
  const h = Math.round((P.h * w) / P.w), c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d");
  x.imageSmoothingEnabled = true; x.imageSmoothingQuality = "high"; x.drawImage(P.im, 0, 0, w, h);
  const im = x.getImageData(0, 0, w, h); for (let i = 3; i < im.data.length; i += 4) im.data[i] = im.data[i] > 110 ? 255 : 0; x.putImageData(im, 0, 0); // 가장자리 반투명 없애 픽셀처럼
  return (SMALL = c);
}
const HEART = [".#.#.", "#####", "#####", ".###.", "..#.."];

export default {
  dur: 4.7, copy: "말로 하면 잔소리,\n붙이면 정리.", bed: "cute", tint: "#5a3a1e",
  init(E) {
    const { W } = E, DY = 128, r = rng(1);
    E.DY = DY; const k = W / 288; E.cw = Math.round(30 * k); E.monX = Math.round(96 * k); E.mugX = Math.round(148 * k); E.prX = Math.round(196 * k); E.mo = Math.round(246 * k); E.moFeet = 157;
    E.slot = [E.prX - 2, DY - 40];
    E.snow = Array.from({ length: 26 }, () => [r() * 92, r() * 60, 6 + r() * 8, r() * 6]);
    E.city = Array.from({ length: 12 }, (_, i) => [i * 8 + Math.floor(r() * 4), 16 + Math.floor(r() * 26), r()]);
    // 잔소리 → 라벨: [말풍선, 말한 시각, 빨려 드는 시각, 라벨 글, 붙을 곳 x, y, 기울기]
    E.L = [
      { bub: "이거 최종이에요?", say: 0.15, suck: 1.0, txt: "최종 아님", tx: E.monX + 4, ty: 88, rot: -6, bx: E.cw + 58, by: 24 },
      { bub: "이 컵 누구 거예요?", say: 0.6, suck: 1.62, txt: "내 컵", tx: E.mugX, ty: DY - 10, rot: 6, bx: E.cw + 74, by: 45 },
      { bub: null, say: 0, suck: 2.62, txt: "올해 수고함", tx: E.mo, ty: E.moFeet - 66, rot: -4 },
    ];
    for (const L of E.L) { L.pr = L.suck + 0.25; L.fly = L.pr + 0.36; L.land = L.fly + 0.38; }
    E.L[2].pr = 2.72; E.L[2].fly = 3.18; E.L[2].land = 3.6;
    E.L.forEach((L, i) => {
      if (L.bub) E.at(L.say, () => { E.T("b" + i, L.bub, L.bx, L.by, "ga-bub"); E.fx.chat(); });
      if (L.bub) E.at(L.suck, () => { const el = E.txt.get("b" + i); if (el) { el.style.animation = "none"; el.style.transition = "opacity .2s"; } E.fx.tone({ f: 900, f2: 200, dur: 0.22, vol: 0.12, type: "triangle" }); });
      E.at(L.pr, () => E.fx.zip());
      E.at(L.fly, () => E.fx.tone({ f: 500, f2: 1100, dur: 0.12, vol: 0.08, type: "square", cut: 2200 }));
      E.at(L.land, () => { E.fx.pop(); E.fx.plop(); E.shake = i === 2 ? 2 : 1; L.hit = E.tt; });
    });
    E.at(0.92, () => E.fx.click());
    E.at(2.45, () => { E.T("b3", "그리고 그…", 80, 32, "ga-bub"); E.fx.chat(); });
    E.at(3.6, () => { const el = E.txt.get("b3"); el?.classList.add("pop"); setTimeout(() => E.out("b3"), 260); E.fx.chime(); });
    E.at(3.75, () => { for (let k = 0; k < 10; k++) E.parts.push({ x: E.mo + (Math.random() - 0.5) * 40, y: E.moFeet - 70, vx: (Math.random() - 0.5) * 30, vy: -20 - Math.random() * 20, g: 0, l: 0.9, kind: "spark", c: k % 2 ? "#ffd84a" : "#ffffff" }); });
  },
  draw(E, t) {
    const { W, d, g, DY } = E;
    // 카메라: 마지막 라벨이 붙을 때 모델 쪽으로 살짝 다가간다
    const zk = eo((t - 3.45) / 0.9); E.cam = { z: lerp(1, 1.18, zk), x: lerp(W / 2, E.mo - 40, zk), y: lerp(VH / 2, 96, zk) };
    // 벽
    for (let y = 0; y < DY; y++) d.R(0, y, W, 1, mix("#262a4a", "#30335a", y / DY));
    for (let x = 0; x < W; x += 36) d.R(x, 0, 1, DY, "#2a2e52");
    // 창밖(눈 오는 밤의 도시)
    const WX = Math.round(W * 0.6), WY = 10, WW = Math.round(W * 0.34), WH = 58;
    d.R(WX - 3, WY - 3, WW + 6, WH + 6, "#1b1d36"); for (let y = 0; y < WH; y++) d.R(WX, WY + y, WW, 1, mix("#0c1030", "#1f2a5a", y / WH));
    for (const [x, h, rr] of E.city) { d.R(WX + x, WY + WH - h, 7, h, "#141a3a"); for (let y = WY + WH - h + 3; y < WY + WH - 2; y += 4) if ((x + y) % 3) d.P(WX + x + 2 + ((y >> 2) % 3), y, rr > 0.5 ? "#ffd27a" : "#9ab8ff", 0.8); }
    for (const [x, y, sp, ph] of E.snow) { const yy = (y + t * sp) % WH, xx = ((x / 92) * WW + Math.sin(t * 1.3 + ph) * 2 + WW) % WW; d.P(WX + xx, WY + yy, "#ffffff", 0.8); }
    d.R(WX + WW / 2 - 1, WY, 2, WH, "#1b1d36"); d.R(WX, WY + WH / 2, WW, 2, "#1b1d36");
    d.R(WX - 4, WY + WH + 3, WW + 8, 3, "#3a3d66");
    // 달력(12월) + 시계
    d.R(14, 16, 30, 30, "#f3efe3"); d.R(14, 16, 30, 7, "#e0203a"); d.R(27, 13, 4, 4, "#8a8aa0");
    for (let i = 0; i < 20; i++) d.R(17 + (i % 5) * 5, 26 + Math.floor(i / 5) * 5, 3, 3, i === 17 ? "#e0203a" : "#c9c2ae");
    const CX = 150, CY = 22; d.disc(CX, CY, 9, "#f3efe3"); d.disc(CX, CY, 7, "#ffffff"); const ca = t * 2; d.line(CX, CY, CX + Math.sin(ca) * 6, CY - Math.cos(ca) * 6, "#e0203a"); d.line(CX, CY, CX + 3, CY - 3, "#1c1624"); d.line(CX, CY, CX, CY - 5, "#1c1624");
    // 사람들(책상 뒤): 동료(왼쪽, 모델 쪽으로 몸을 기울임) · 모델(오른쪽)
    const nag = t < 3.6, lean = nag ? 0.1 + 0.03 * Math.sin(t * 9) : 0.02;
    d.chr(E.crowd[0], E.cw, 150, { s: 3, dir: 2, rot: lean, pivot: 6, blink: blinkAt(t, 2) });
    if (t > 3.62) { const k = clamp((t - 3.62) / 0.6); d.R(E.cw + 20, 150 - 74 + k * 8, 3, 5, "#7ac8ff", 1 - k); } // 동료 식은땀
    const blush = clamp((t - 3.62) / 0.25);
    d.chr(E.model.style, E.mo, E.moFeet, { s: 3, blink: blinkAt(t) || (t > 0.6 && t < 0.75) || (t > 3.62 && t < 3.8) });
    if (blush > 0) for (const sd of [-1, 1]) d.R(E.mo + sd * 11 - 3, E.moFeet - 50, 6, 2, "#ff7a8a", 0.8 * blush);
    if (t < 0.9 && t > 0.3) { const k = (t * 1.2) % 1; d.R(E.mo + 20, E.moFeet - 76 + k * 9, 3, 4, "#7ac8ff", 1 - k); } // 모델 식은땀(잔소리 중)
    // 스탠드 불빛(책상 위 따뜻한 빛 웅덩이)
    const LX = E.prX; d.poly([[LX - 6, 16], [LX + 6, 16], [LX + 46, DY + 2], [LX - 46, DY + 2]], "#ffe2a8", 0.06); d.poly([[LX - 4, 16], [LX + 4, 16], [LX + 26, DY + 2], [LX - 26, DY + 2]], "#ffe2a8", 0.05);
    // 책상
    d.R(0, DY, W, 4, "#b07a46"); d.R(0, DY, W, 1, "#d09a62"); d.R(0, DY + 4, W, VH, "#5a3620"); d.R(0, DY + 4, W, 2, "#3a2210");
    for (let y = DY + 9; y < VH; y += 7) d.R(0, y, W, 1, "#62402a", 0.6);
    for (let x = 12; x < W; x += 72) { d.rr(x, DY + 12, 56, 30, 2, "#4e2e1a"); d.R(x + 1, DY + 12, 54, 1, "#6e4a30"); d.R(x + 22, DY + 24, 12, 3, "#c9a46a"); d.R(x + 22, DY + 26, 12, 1, "#8a6a3a"); }
    d.ell(LX, DY + 1, 52, 3, "#ffe2a8", 0.14); d.ell(LX, DY + 1, 30, 2, "#ffe2a8", 0.14);
    // 천장 펜던트 조명
    d.R(LX - 1, 0, 2, 9, "#15151c"); d.poly([[LX - 9, 17], [LX + 9, 17], [LX + 4, 9], [LX - 4, 9]], "#2a2a33"); d.R(LX - 8, 16, 16, 1, "#fff3c8"); d.ell(LX, 18, 7, 2, "#fff3c8", 0.5);
    // 모니터(파일 '최종', '최종_진짜', '최종_진짜_최종'…)
    const MX = E.monX; d.R(MX - 5, DY - 14, 10, 14, "#2a2a33"); d.R(MX - 16, DY - 2, 32, 2, "#2a2a33");
    d.ell(MX, 88, 52, 36, "#5f86d6", 0.06);
    d.rr(MX - 38, 62, 76, 54, 3, "#15151c"); d.R(MX - 35, 65, 70, 47, "#2b4a8c");
    d.R(MX - 35, 65, 70, 6, "#5f86d6"); d.R(MX + 29, 66, 4, 4, "#e0203a");
    for (let i = 0; i < 6; i++) { const fx = MX - 30 + (i % 3) * 23, fy = 76 + Math.floor(i / 3) * 18; d.R(fx, fy, 10, 12, "#eef2ff"); d.R(fx + 7, fy, 3, 3, "#9ab0e0"); d.R(fx + 1, fy + 14, 8 + (i % 3) * 4, 1, "#cfe0ff"); }
    d.R(MX - 38, 72, 7, 7, "#ffe066"); d.R(MX + 32, 98, 7, 7, "#ff9ad0"); // 포스트잇
    // 키보드 · 마우스
    d.R(E.monX - 26, DY - 3, 52, 3, "#1f1f28"); for (let i = 0; i < 12; i++) d.R(E.monX - 24 + i * 4, DY - 3, 3, 1, "#3a3a48"); d.rr(E.monX + 32, DY - 3, 6, 3, 1, "#1f1f28");
    // 머그컵 + 김
    const UX = E.mugX; d.ell(UX, DY, 11, 1, "#000", 0.25); d.rr(UX - 9, DY - 21, 18, 21, 2, "#f6f3ea"); d.R(UX - 9, DY - 21, 18, 2, "#d9d3c2"); d.R(UX - 8, DY - 20, 16, 1, "#6a4228"); d.ringE(UX + 11, DY - 11, 3, 5, "#f6f3ea"); d.R(UX + 4, DY - 18, 2, 16, "#ffffff", 0.5); d.R(UX - 9, DY - 4, 18, 4, "#e4ded0");
    for (let i = 0; i < 3; i++) { const ph = ((t * 0.8 + i / 3) % 1); d.R(UX - 4 + i * 4 + Math.round(Math.sin(t * 4 + i) * 1.5), DY - 24 - ph * 14, 1, 2, "#ffffff", 0.5 * (1 - ph)); }
    // 프린터(실제 상품): 잔소리를 삼킬 때 꿀꺽(눌림), 라벨이 나올 때 덜덜
    const PW = 46, pc = printerCv(PW);
    let psx = 1, psy = 1, pj = 0;
    for (const L of E.L) { const k = t - L.pr; if (k > -0.12 && k < 0) { psy = 1 - 0.1 * eo((k + 0.12) / 0.12); psx = 1 + 0.06 * eo((k + 0.12) / 0.12); } else if (k >= 0 && k < 0.15) { const q = k / 0.15; psy = 1 + 0.08 * Math.sin(Math.PI * q) - 0.1 * (1 - q) * 0; psx = 1 - 0.04 * Math.sin(Math.PI * q); } if (k >= 0 && k < L.fly - L.pr) pj = Math.floor(t * 40) % 2 ? 1 : 0; }
    d.ell(E.prX, DY, 26, 2, "#000", 0.4);
    if (pc) {
      const w = Math.round(pc.width * psx), h = Math.round(pc.height * psy), x0 = Math.round(E.prX - w / 2) + pj, y0 = DY + 1 - h;
      // 라벨 띠: 슬롯에서 지이익 올라온다
      for (const L of E.L) {
        const k = (t - L.pr) / (L.fly - L.pr);
        if (k > 0 && k < 1) { const hh = Math.round(eo(k) * 18), lw = L.txt.length > 4 ? 16 : 12, sx = E.prX - 2 - lw / 2 + pj; d.R(sx, y0 + 6 - hh, lw, hh, "#ffffff"); d.R(sx + lw - 1, y0 + 6 - hh, 1, hh, "#d8d8d8"); for (let j = 2; j < hh - 1; j += 3) d.R(sx + 2, y0 + 6 - hh + j, Math.min(lw - 4, 4 + ((j * 7) % 6)), 1, "#1c1624"); }
      }
      g.drawImage(pc, x0, y0, w, h);
      // 버튼(누를 때 빛)
      const pk = t - 0.92; if (pk > 0 && pk < 0.5) d.ringE(E.prX - 4 + pj, y0 + Math.round(h * 0.5), 5 + pk * 10, 3 + pk * 5, "#ffd84a", 1 - pk * 2);
    }
    // 모델의 손: 프린터 버튼을 톡
    if (t > 0.7 && t < 1.15) { const k = eo((t - 0.7) / 0.18) - eo((t - 0.98) / 0.17), hx = lerp(E.mo - 18, E.prX - 4, k), hy = lerp(E.moFeet - 34, DY - 22 + (t > 0.86 && t < 0.98 ? 3 : 0), k); d.line(E.mo - 16, E.moFeet - 38, hx, hy, shade(E.model.style.topColor || "#3a6bd8", -0.05), 1, 4); d.R(hx - 3, hy - 3, 5, 5, E.model.style.skin || "#f3c9a4"); }
    // 말풍선: 동료 쪽 꼬리 + 빨려 들어가기
    E.L.forEach((L, i) => {
      if (!L.bub || t < L.say) return;
      const el = E.txt.get("b" + i); if (!el) return;
      if (t < L.suck && i === E.L.filter((q) => q.bub && t >= q.say && t < q.suck).length - 1 + (t >= E.L[0].suck ? 1 : 0)) { d.poly([[L.bx - 24, L.by + 5], [L.bx - 15, L.by + 5], [E.cw + 22, 66]], "#1c1624"); d.poly([[L.bx - 22, L.by + 4], [L.bx - 17, L.by + 4], [E.cw + 22, 64]], "#fffaf0"); }
      if (t < L.suck) return;
      const k = clamp((t - L.suck) / 0.25), q = ei(k), x = lerp(L.bx, E.slot[0], q), y = lerp(L.by, E.slot[1], q) - Math.sin(Math.PI * k) * 10;
      E.T("b" + i, L.bub, x, y, "ga-bub"); el.style.transform = `translate(-50%, -50%) scale(${(1 - q * 0.85).toFixed(3)}) rotate(${(q * 200).toFixed(0)}deg)`;
      if (k >= 1 && !L.gone) { L.gone = true; el.style.opacity = "0"; E.out("b" + i); }
      if (k > 0.1 && k < 1) for (let j = 0; j < 3; j++) d.P(lerp(x, E.slot[0], 0.3 + j * 0.2), lerp(y, E.slot[1], 0.3 + j * 0.2), "#fffaf0", 0.6);
    });
    if (t > 2.47 && t < 3.6) { d.poly([[60, 37], [69, 37], [E.cw + 22, 66]], "#1c1624"); d.poly([[62, 36], [67, 36], [E.cw + 22, 64]], "#fffaf0"); }
    // 라벨: 슬롯 → 포물선으로 날아가 → 착!(눌렸다 펴짐)
    const z = E.cam.z;
    E.L.forEach((L, i) => {
      if (t < L.fly) return;
      const f = clamp((t - L.fly) / (L.land - L.fly)), sx = E.slot[0], sy = E.slot[1] - 14;
      const wx = lerp(sx, L.tx, eo(f)), wy = lerp(sy, L.ty, f) - Math.sin(Math.PI * f) * (i === 2 ? 40 : 28), [x, y] = scr(E, wx, wy);
      const el = E.T("lb" + i, L.txt, x, y, "ga-lbl"); el.style.transition = "none";
      let rot = L.rot, scx = 1, scy = 1;
      if (f < 1) { rot = lerp(-200, L.rot, eo(f)); scx = scy = 0.5 + 0.5 * f; }
      else { const k = t - L.land; if (k < 0.18) { const q = k / 0.18, a = Math.exp(-q * 3) * Math.cos(q * 9); scx = 1 + 0.25 * a; scy = 1 - 0.2 * a; } }
      el.style.transform = `translate(-50%, -50%) rotate(${rot.toFixed(1)}deg) scale(${(scx * z).toFixed(3)}, ${(scy * z).toFixed(3)})`;
      if (f >= 1 && t - L.land < 0.22) { const k = (t - L.land) / 0.22; for (let j = 0; j < 6; j++) { const a = (j / 6) * Math.PI * 2, r0 = 10 + k * 10; d.line(L.tx + Math.cos(a) * r0, L.ty + Math.sin(a) * r0 * 0.6, L.tx + Math.cos(a) * (r0 + 4), L.ty + Math.sin(a) * (r0 + 4) * 0.6, "#ffffff", 1 - k); } }
    });
    // 하트(마지막)
    if (t > 3.7) for (let k = 0; k < 3; k++) { const ph = clamp((t - 3.7 - k * 0.22) / 0.9); if (ph > 0 && ph < 1) d.bmp(HEART, E.mo - 30 + k * 14, E.moFeet - 92 - ph * 20 - (k % 2) * 6, 2, "#ff5a8a", Math.sin(Math.PI * ph)); }
    d.vignette(0.42);
  },
};
