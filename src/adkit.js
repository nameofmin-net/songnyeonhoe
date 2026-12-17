// 📺 광고 장면 공통 도구: 상수·이징·색·픽셀 그리기(tools)·캐릭터 스프라이트
import { renderSprite, SW, SH } from "./characters.js";
export { SW, SH };
import { PROD } from "./adsprites.js";

// 실제 상품 사진을 줄인 픽셀 스프라이트(adsprites.js): key = 장면 이름(speaker·vr·label·watch·star·mixer·lamp·phones·tea·galaxy·food·humid·ipad)
//   size "s" = 장면 안(높이 약 44), "h" = 상품 컷(높이 약 84). 아직 안 불러왔으면 null
const prodCache = {};
export function prodImg(key, size = "s") {
  const p = PROD[key]?.[size]; if (!p) return null;
  const k = key + ":" + size; let c = prodCache[k];
  if (!c) { const im = new Image(); im.src = p.u; c = prodCache[k] = { im, w: p.w, h: p.h }; }
  return c.im.complete && c.im.naturalWidth ? c : null;
}
for (const k in PROD) { prodImg(k, "s"); prodImg(k, "h"); } // 미리 불러 둔다

export const VH = 180;
export const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, k) => a + (b - a) * k;
export const eo = (k) => 1 - Math.pow(1 - clamp(k), 3); // ease-out
export const ei = (k) => Math.pow(clamp(k), 2.2); // ease-in
export const bounce = (k) => { k = clamp(k); const n = 7.5625, d = 2.75; if (k < 1 / d) return n * k * k; if (k < 2 / d) return n * (k -= 1.5 / d) * k + 0.75; if (k < 2.5 / d) return n * (k -= 2.25 / d) * k + 0.9375; return n * (k -= 2.625 / d) * k + 0.984375; };
export const DEF_STYLE = { gender: "M", skin: "#f3c9a4", hair: "short", hairColor: "#2a1d16", top: "hoodie", topColor: "#3a6bd8", top2: "#ffffff", bottom: "pants", bottomColor: "#2b2f45", shoes: "#23232b", hat: "none", hatColor: "#d8323a", acc: "none", accColor: "#222", sp: "none" };

// ---------- 픽셀 도구 ----------
export const sprCache = new WeakMap();
export function spr(style, dir = 0, step = 0, blink = false) {
  let m = sprCache.get(style); if (!m) sprCache.set(style, (m = new Map()));
  const k = dir * 10 + step + (blink ? 5 : 0); let c = m.get(k); if (c) return c;
  const a = renderSprite(style, dir, step, blink); c = document.createElement("canvas"); c.width = SW; c.height = SH;
  const x = c.getContext("2d"), im = x.createImageData(SW, SH);
  for (let i = 0; i < a.length; i++) { const v = a[i]; if (!v) continue; im.data[i * 4] = v & 255; im.data[i * 4 + 1] = (v >>> 8) & 255; im.data[i * 4 + 2] = (v >>> 16) & 255; im.data[i * 4 + 3] = 255; }
  x.putImageData(im, 0, 0); m.set(k, c); return c;
}
export const NOTE = ["..##", "..#.#", "..#..", "..#..", "###..", "###.."];
export const QMARK = [".###.", "#...#", "....#", "...#.", "..#..", "..#..", ".....", "..#.."];

export function tools(g, W) {
  const R = (x, y, w, h, c, a = 1) => { g.globalAlpha = a; g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); g.globalAlpha = 1; };
  const P = (x, y, c, a = 1) => R(x, y, 1, 1, c, a);
  const ell = (cx, cy, rx, ry, c, a = 1) => { for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry)))); R(cx - w, cy + y, w * 2 + 1, 1, c, a); } };
  const disc = (cx, cy, r, c, a = 1) => ell(cx, cy, r, r, c, a);
  const rr = (x, y, w, h, r, c, a = 1) => { x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); r = Math.min(r, w / 2, h / 2); for (let i = 0; i < h; i++) { const dy = i < r ? r - i - 0.5 : i >= h - r ? i - (h - r) + 0.5 : 0; const ins = dy ? Math.round(r - Math.sqrt(Math.max(0, r * r - dy * dy))) : 0; R(x + ins, y + i, w - ins * 2, 1, c, a); } };
  const ringE = (cx, cy, rx, ry, c, a = 1) => { const n = Math.max(24, Math.round((rx + ry) * 2)); for (let i = 0; i < n; i++) { const an = (i / n) * Math.PI * 2; R(cx + Math.cos(an) * rx - 1, cy + Math.sin(an) * ry - 1, 2, 2, c, a); } };
  const arc = (cx, cy, r, th, a0, a1, c) => { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.hypot(x, y); if (d > r || d < r - th) continue; let an = Math.atan2(x, -y); if (an < 0) an += Math.PI * 2; if (an >= a0 && an <= a1) P(cx + x, cy + y, c); } };
  const line = (x0, y0, x1, y1, c, a = 1, s = 1) => { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) R(x0 + ((x1 - x0) * i) / n - (s >> 1), y0 + ((y1 - y0) * i) / n - (s >> 1), s, s, c, a); };
  const poly = (pts, c, a = 1) => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } g.globalAlpha = a; g.fillStyle = c; for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) { let ins = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if (yi > y + 0.5 !== yj > y + 0.5 && x + 0.5 < ((xj - xi) * (y + 0.5 - yi)) / (yj - yi) + xi) ins = !ins; } if (ins) g.fillRect(x, y, 1, 1); } g.globalAlpha = 1; };
  const starPts = (cx, cy, R1, r1, rot = 0, n = 5) => Array.from({ length: n * 2 }, (_, i) => { const r = i % 2 ? r1 : R1, an = rot - Math.PI / 2 + (i * Math.PI) / n; return [cx + Math.cos(an) * r, cy + Math.sin(an) * r]; });
  const glow = (cx, cy, r, c, amt = 1, ry = r) => { g.fillStyle = c; for (let y = -ry; y <= ry; y++) for (let x = -r; x <= r; x++) { const k = 1 - Math.hypot(x / r, y / ry); if (k > 0 && k * amt > BAYER[(((y + 64) & 3) * 4) + ((x + 64) & 3)]) g.fillRect(Math.round(cx + x), Math.round(cy + y), 1, 1); } };
  const bmp = (rows, x, y, s, c, a = 1) => rows.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === "#") R(x + i * s, y + j * s, s, s, c, a); }));
  const sparkle = (x, y, s, c = "#fff", a = 1) => { s = Math.round(s); for (let k = -s; k <= s; k++) { const al = a * (1 - Math.abs(k) / (s + 1)); R(x + k, y, 1, 1, c, al); R(x, y + k, 1, 1, c, al); } };
  // 캐릭터: 발 = (x, feet), s배. rot은 골반(pivot) 기준 회전
  const chr = (style, x, feet, o = {}) => {
    const s = o.s || 2, c = spr(style || DEF_STYLE, o.dir || 0, o.step || 0, !!o.blink);
    g.save(); g.translate(Math.round(x), Math.round(feet));
    if (o.rot) { const py = -(o.pivot ?? 12) * s; g.translate(0, py); g.rotate(o.rot); g.translate(0, -py); }
    if (o.flip) g.scale(-1, 1);
    g.globalAlpha = o.a ?? 1; g.drawImage(c, (-SW * s) / 2, -SH * s, SW * s, SH * s); g.restore(); g.globalAlpha = 1;
  };
  // 상품 스프라이트: 아래 가운데 = (x, bottom). o.s 배율(정수 권장) · o.a 투명도 · o.flip 좌우 · o.size "s"|"h" · o.rot 회전(라디안, 바닥 기준). 그린 영역 반환
  const prod = (key, x, bottom, o = {}) => {
    const P = prodImg(key, o.size || "s"); if (!P) return null;
    const s = o.s || 1, w = P.w * s, h = P.h * s;
    g.save(); g.globalAlpha = o.a ?? 1; g.translate(Math.round(x), Math.round(bottom)); if (o.rot) g.rotate(o.rot); if (o.flip) g.scale(-1, 1);
    g.drawImage(P.im, Math.round(-w / 2), -h, w, h); g.restore(); g.globalAlpha = 1;
    return { x: x - w / 2, y: bottom - h, w, h };
  };
  // 상품 위로 사선 빛이 한 번 훑고 지나간다(k: 0→1). 스프라이트 모양 안에서만 보인다
  const shine = (key, x, bottom, k, o = {}) => {
    const P = prodImg(key, o.size || "s"); if (!P || k <= 0 || k >= 1) return;
    const s = o.s || 1, w = P.w * s, h = P.h * s, c = shineCv(w, h), x2 = c.getContext("2d");
    x2.clearRect(0, 0, w, h); x2.imageSmoothingEnabled = false; x2.globalCompositeOperation = "source-over"; x2.drawImage(P.im, 0, 0, w, h);
    x2.globalCompositeOperation = "source-in"; x2.fillStyle = "rgba(0,0,0,0)"; x2.clearRect(0, 0, 0, 0);
    const bx = -h + (w + h * 2) * k; x2.fillStyle = `rgba(255,255,255,${o.a ?? 0.75})`; x2.beginPath(); x2.moveTo(bx, 0); x2.lineTo(bx + (o.bw || 7), 0); x2.lineTo(bx + (o.bw || 7) - h, h); x2.lineTo(bx - h, h); x2.closePath(); x2.fill();
    g.drawImage(c, Math.round(x - w / 2), Math.round(bottom - h));
  };
  // 가장자리를 어둡게(CF 조명 느낌)
  const vignette = (a = 0.5, col = "0,0,0") => { const r = g.createRadialGradient(W / 2, VH / 2, VH * 0.35, W / 2, VH / 2, W * 0.75); r.addColorStop(0, `rgba(${col},0)`); r.addColorStop(1, `rgba(${col},${a})`); g.fillStyle = r; g.fillRect(0, 0, W, VH); };
  return { R, P, ell, disc, rr, ringE, arc, line, poly, starPts, glow, bmp, sparkle, chr, prod, shine, vignette };
}
const shineCvs = {}; function shineCv(w, h) { const k = w + "x" + h; let c = shineCvs[k]; if (!c) { c = shineCvs[k] = document.createElement("canvas"); c.width = w; c.height = h; } return c; }
export const blinkAt = (t, seed = 0) => (t + seed * 1.37) % 2.9 < 0.13;
export const walkStep = (t) => Math.floor(t * 9) % 4;

export function shade(hex, k) { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255; const f = (v) => Math.round(clamp(k < 0 ? v * (1 + k) : v + (255 - v) * k, 0, 255)); return "#" + [f(r), f(g), f(b)].map((v) => v.toString(16).padStart(2, "0")).join(""); }
export function mix(a, b, k) { const p = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; const A = p(a), B = p(b); return "#" + A.map((v, i) => Math.round(lerp(v, B[i], clamp(k))).toString(16).padStart(2, "0")).join(""); }
