//  11 하만카돈 스피커: 조용한 밤 광장(풀벌레 소리만) → 모델이 볼륨을 '딱 한 칸' 올린다 → 저음 '둥'이 퍼지며 닿는 곳마다 불이 켜지고 사람들이 뛴다
//     → 카메라가 물러나며 광장 전체가 한 박자로 → 마지막 큰 박에 다 같이 점프 + 꽃가루
import { VH, clamp, lerp, eo, blinkAt, shade, mix, prodImg } from "../adkit.js";

const DROP = 1.0, SPB = 0.5; // CF 음악(pop, 120bpm) 박자에 맞춘 '둥'
const PAL = ["#ff5a8a", "#5ad8ff", "#ffd84a", "#7dff9a"];
const rng = (seed) => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
// 카메라가 확대된 동안 글자(DOM)를 그림 위치에 맞추기
function scr(E, x, y) {
  const c = E.cam, z = Math.max(1, c.z || 1); if (z <= 1.001) return [x, y];
  const hw = E.W / 2 / z, hh = VH / 2 / z, cx = clamp(c.x, hw, E.W - hw), cy = clamp(c.y, hh, VH - hh);
  return [(x - cx) * z + E.W / 2, (y - cy) * z + VH / 2];
}
// 말풍선 꼬리(캔버스) — DOM 말풍선 바로 아래
function tail(d, x, y, dir = 1) { d.poly([[x - 4, y], [x + 3, y], [x + dir * 6, y + 7]], "#1c1624"); d.poly([[x - 2, y - 1], [x + 2, y - 1], [x + dir * 5, y + 4]], "#fffaf0"); }
// 만세 팔(소매 + 손): up 0..1, wave = 좌우 엇박
function arms(d, st, x, feet, s, up, wave = 0) {
  if (up <= 0.02) return;
  const top = shade(st.topColor || "#3a6bd8", -0.05), skin = st.skin || "#f3c9a4", w = s > 1 ? 3 : 1;
  for (const sd of [-1, 1]) {
    const k = clamp(up + sd * wave * 0.35), sx = x + sd * 5.5 * s, sy = feet - 13 * s;
    const ex = sx + sd * (1 + 2.5 * k) * s, ey = sy - (2 + 8 * k) * s;
    d.line(sx, sy, ex, ey, top, 1, w); d.R(ex - (s > 1 ? 2 : 0), ey - (s > 1 ? 3 : 1), s > 1 ? 4 : 1, s > 1 ? 4 : 1, skin);
  }
}

export default {
  dur: 4.7, copy: "볼륨 한 칸에,\n광장 전체가.", bed: "pop", tint: "#3a1f6a",
  init(E) {
    const { W } = E, cx = W / 2, r = rng(11);
    E.beats = []; for (let b = DROP; b < 4.6; b += SPB) E.beats.push(+b.toFixed(2));
    E.SX = cx; E.SB = 172; // 스피커 아래 가운데
    // 먼 건물(창문은 첫 '둥'의 파동이 지나가면 켜진다)
    E.bld = []; for (let x = -6; x < W + 10;) { const w = 18 + Math.floor(r() * 22), h = 18 + Math.floor(r() * 34); if (Math.abs(x + w / 2 - W * 0.13) > 22) { const wins = []; for (let wy = 92 - h + 5; wy < 88; wy += 6) for (let wx = x + 3; wx < x + w - 3; wx += 5) if (r() < 0.62) wins.push([wx, wy, Math.floor(r() * 4), r()]); E.bld.push({ x, w, h, wins }); } x += w + 2 + Math.floor(r() * 6); }
    E.stars = Array.from({ length: 34 }, () => [Math.floor(r() * W), Math.floor(r() * 54), r() * 6]);
    // 줄 전구(두 줄로 늘어진 캐노피)
    E.bulbs = []; for (const [y0, sag] of [[10, 18], [4, 12]]) for (let x = 4; x < W; x += 11) { const u = x / W; E.bulbs.push([x, Math.round(y0 + sag * 4 * u * (1 - u)), E.bulbs.length % 4]); }
    // 사람들: 뒷줄(작게) · 가운데 줄 · 모델(스피커 바로 뒤)
    const cr = E.crowd;
    E.back = [0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9].map((u, i) => ({ st: cr[(i + 3) % cr.length], x: Math.round(W * u + (i % 2 ? 4 : -3)), feet: 104, s: 1, seed: i + 7 }));
    E.mid = [0.07, 0.2, 0.33, 0.67, 0.8, 0.93].map((u, i) => ({ st: cr[i % cr.length], x: Math.round(W * u), feet: 132 + (i % 2) * 4, s: 2, seed: i }));
    E.back = E.back.filter((_, i) => i % 2 === 0 || i === 3);
    E.mx = cx - 2; E.mfeet = 146; E.BTN = [cx - 18, E.SB - 36]; // 스피커 윗면 버튼(스프라이트 기준)
    // 소리
    E.at(0, () => E.bedDuck(true)); // CF 음악은 init 뒤에 시작되므로 첫 프레임에 끈다(조용한 광장)
    [0.12, 0.19, 0.26, 0.5, 0.57, 0.64].forEach((t) => E.at(t, () => E.fx.tone({ f: 4300, f2: 4100, dur: 0.035, vol: 0.05, type: "sine" }))); // 풀벌레
    E.T("q", "광장이 너무 조용하다…", W / 2, 24, "ga-cap"); E.at(0.6, () => E.out("q"));
    E.at(0.22, () => { const [x, y] = scr(E, W * 0.36 + 6, 70); E.T("z", "z", x, y, "ga-z"); });
    E.at(0.64, () => { E.T("vol", "볼륨 ■□□□□□□□", W / 2, 22, "ga-chip"); E.fx.blip(); });
    E.at(0.8, () => { const el = E.T("vol", "볼륨 ■■□□□□□□", W / 2, 22, "ga-chip"); el.innerHTML = '볼륨 ■<b style="font-weight:normal;color:#ffd84a">■</b>□□□□□□'; E.fx.click(); });
    E.at(1.75, () => E.out("vol"));
    E.at(DROP, () => {
      E.bedDuck(false); E.shake = 5; E.flash = DROP; E.fx.noise({ dur: 0.9, vol: 0.22, type: "highpass", f: 5200 }); E.fx.whoosh(); E.out("z");
      for (let k = 0; k < 34; k++) { const a = -Math.PI * (0.1 + 0.8 * Math.random()); E.parts.push({ x: E.SX + (Math.random() - 0.5) * 40, y: E.SB - 40, vx: Math.cos(a) * (40 + Math.random() * 110), vy: Math.sin(a) * (60 + Math.random() * 90), g: 90, l: 1.6 + Math.random() * 0.8, s: 2, c: PAL[k % 4] }); }
    });
    E.beats.forEach((b, i) => E.at(b, () => {
      E.fx.thump(); if (i) E.shake = Math.max(E.shake, i === 6 ? 4 : 1.6);
      for (let k = 0; k < 2; k++) E.parts.push({ x: E.SX + (k ? 30 : -30) + (Math.random() - 0.5) * 10, y: E.SB - 44, vx: (k ? 1 : -1) * (14 + Math.random() * 18), vy: -36 - Math.random() * 20, g: -6, l: 1.3, kind: "note", c: PAL[(i + k) % 4] });
    }));
    E.at(2.55, () => { E.T("hey", "이게 한 칸이라고?!", W * 0.25, 54, "ga-bub"); E.fx.chat(); }); E.at(3.75, () => E.out("hey"));
    E.at(4.0, () => { E.fx.firework(); for (let k = 0; k < 60; k++) E.parts.push({ x: Math.random() * W, y: -4 - Math.random() * 30, vx: (Math.random() - 0.5) * 30, vy: 30 + Math.random() * 40, g: 18, l: 2.2, s: 2, c: PAL[k % 4] }); });
  },
  draw(E, t) {
    const { W, d, g } = E, cx = W / 2, beats = E.beats;
    const party = clamp((t - DROP) / 0.25), lb = beats.filter((b) => b <= t).pop() ?? -9, bi = beats.indexOf(lb), e = clamp(1 - (t - lb) / 0.16); // e: 박 직후 1 → 0
    const col = PAL[(bi + 4) % 4], RS = 300;
    const reach = (x, y) => DROP + (Math.abs(x - E.SX) + Math.abs(y - E.SB) * 1.4) / RS; // 첫 파동이 닿는 시각
    // 카메라: 스피커와 모델을 가까이 잡고 있다가, 첫 '둥'에 천천히 물러나 광장 전체를 보여 준다
    const zk = eo((t - DROP - 0.05) / 1.0); E.cam = { z: lerp(1.3, 1, zk), x: lerp(cx + 8, cx, zk), y: lerp(122, VH / 2, zk) };
    // 하늘
    for (let y = 0; y < 92; y++) d.R(0, y, W, 1, mix("#07061a", "#1d1446", Math.floor((y / 92) * 7) / 7));
    for (const [x, y, ph] of E.stars) d.P(x, y, "#cfd6ff", 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(t * 2.3 + ph)));
    // 먼 건물 + 창문
    for (const b of E.bld) {
      d.R(b.x, 92 - b.h, b.w, b.h, "#130f2e"); d.R(b.x, 92 - b.h, b.w, 1, "#221c4a");
      for (const [wx, wy, ci, rr] of b.wins) {
        const on = t >= reach(wx, wy) + rr * 0.25;
        if (!on) { d.R(wx, wy, 2, 2, "#1e1a40"); continue; }
        const c = rr < 0.55 ? "#ffd27a" : PAL[(ci + bi + 4) % 4]; d.R(wx, wy, 2, 2, c, rr < 0.55 ? 0.85 : 0.6 + 0.4 * e);
      }
    }
    // 트리(왼쪽 뒤): 파동이 지나가면 전구가 켜진다
    const TX = Math.round(W * 0.13), TB = 96, treeOn = t >= reach(TX, 70);
    for (let i = 0; i < 4; i++) { const ty = TB - 14 - i * 12, hw = 18 - i * 4; d.poly([[TX, ty - 14], [TX - hw, ty + 4], [TX + hw, ty + 4]], i % 2 ? "#163a26" : "#1a4530"); }
    d.R(TX - 2, TB - 6, 4, 6, "#2a1a12");
    for (let i = 0; i < 16; i++) { const yy = TB - 12 - (i % 8) * 6 - Math.floor(i / 8) * 3, hw = (18 - ((TB - 12 - yy) / 12) * 4) * 0.8, xx = TX + Math.round(Math.sin(i * 2.3) * hw * 0.8); d.P(xx, yy, treeOn ? PAL[(i + bi + 4) % 4] : "#2f4a3a", treeOn ? 0.75 + 0.25 * e : 1); }
    d.sparkle(TX, TB - 62, treeOn ? 2 + Math.round(e) : 1, treeOn ? "#ffd84a" : "#6a6a50", treeOn ? 1 : 0.6);
    // 바닥: 원근 타일
    for (let y = 92; y < VH; y++) d.R(0, y, W, 1, mix("#1a1738", "#221e48", (y - 92) / 88));
    for (let k = 1; k < 9; k++) d.R(0, Math.round(92 + 88 * Math.pow(k / 9, 1.7)), W, 1, "#2a2556", 0.7);
    for (let i = -9; i <= 9; i++) d.line(cx + i * 10, 92, cx + i * 46, VH, "#2a2556", 0.55);
    // 조명 빛기둥(파티가 시작되면 좌우로 훑는다) + 바닥 빛 웅덩이
    if (party > 0) for (let i = 0; i < 4; i++) {
      const x0 = W * (0.1 + i * 0.27), sw = Math.sin(t * 1.7 + i * 1.9) * 46, x1 = x0 + sw + (i < 2 ? 24 : -24), c = PAL[(i + bi + 4) % 4], a = party * (0.07 + e * 0.08);
      d.poly([[x0 - 3, -2], [x0 + 3, -2], [x1 + 20, 150], [x1 - 20, 150]], c, a); d.poly([[x0 - 1, -2], [x0 + 1, -2], [x1 + 6, 150], [x1 - 6, 150]], c, a * 0.9);
      d.ell(x1, 150, 24, 5, c, a * 1.6); d.ell(x1, 150, 12, 2, "#ffffff", a * 0.8);
    }
    // 줄 전구
    for (const [x, y, k] of E.bulbs) {
      const on = t >= reach(x, y + 120);
      if (x > 0) d.P(x - 6, y - 1, "#3a3456"); // 전선 느낌
      if (!on) { d.R(x, y, 2, 2, "#3a3550"); continue; }
      const c = PAL[(k + bi + 4) % 4]; d.R(x - 1, y - 1, 4, 4, c, 0.18 + 0.2 * e); d.R(x, y, 2, 2, mix(c, "#ffffff", 0.35));
    }
    // 바닥 파동(박마다 색 바뀌는 원)
    for (const [i, b] of beats.entries()) { const r = (t - b) * RS; if (r > 4 && r < W) { const a = (i ? 0.55 : 0.9) * (1 - r / W); d.ringE(E.SX, E.SB - 4, r, r * 0.26, PAL[(i + 4) % 4], a); } }
    // 사람 하나 그리기: 첫 파동에 화들짝 → 그 뒤엔 박마다 점프 + 만세
    const person = (p, model) => {
      const t0 = model ? DROP + 0.04 : reach(p.x, p.feet); let hop = 0;
      for (const b of beats) { const ph = t - b - (t0 - DROP); if (ph >= 0 && ph < 0.34) hop = Math.max(hop, Math.sin((Math.PI * ph) / 0.34) * (b === beats[6] ? 1.6 : b === DROP ? 1.25 : 1)); }
      const s = p.s, y = p.feet - Math.round(hop * (s > 1 ? 9 : 4)), up = clamp((t - t0 - 0.35) / 0.2);
      d.ell(p.x, p.feet, Math.round(7 * s * (1 - hop * 0.25)), Math.max(1, s), "#000", 0.35);
      d.chr(p.st, p.x, y, { s, blink: (blinkAt(t, p.seed) && !hop) || (!model && t < DROP && p.seed === 2), a: p.a ?? 1 });
      arms(d, p.st, p.x, y, s, up * (0.65 + 0.35 * hop), Math.sin(t * 6 + p.seed));
      if (!model && t >= t0 && t < t0 + 0.4 && s > 1) { const k = (t - t0) / 0.4; d.R(p.x + 10, y - 62 - k * 4, 2, 5, "#ffffff", 1 - k); d.R(p.x + 10, y - 55 - k * 4, 2, 2, "#ffffff", 1 - k); } // 화들짝 !
    };
    for (const p of E.back) person({ ...p, a: 0.78 }, false);
    for (const p of E.mid) person(p, false);
    // 첫 '둥' 전: 광장 전체가 어둡고, 모델과 스피커에만 가로등 한 줄기(파티 중엔 옅게 남는다)
    const dim = 1 - clamp((t - DROP) / 0.35);
    if (dim < 1) d.poly([[E.mx - 5, -2], [E.mx + 5, -2], [E.mx + 30, 160], [E.mx - 30, 160]], "#fff0c8", 0.06 * (1 - dim));
    if (dim > 0) {
      d.R(0, 0, W, VH, "#04030c", 0.5 * dim);
      d.poly([[E.mx - 6, 40], [E.mx + 6, 40], [E.mx + 44, 176], [E.mx - 44, 176]], "#ffe2a8", 0.07 * dim);
      d.ell(E.mx, 170, 46, 7, "#ffe2a8", 0.1 * dim); d.ell(E.mx, 170, 30, 4, "#ffe2a8", 0.08 * dim);
    }
    // 모델(스피커 바로 뒤): 손을 뻗어 + 버튼을 딱 한 번
    const M = { st: E.model.style, x: E.mx, feet: E.mfeet, s: 2, seed: 3 };
    person(M, true);
    if (t > 0.38 && t < DROP) {
      const st = M.st, k1 = eo((t - 0.38) / 0.24), k2 = clamp((t - 0.66) / 0.1) - clamp((t - 0.86) / 0.12);
      const sx = M.x - 11, sy = M.feet - 26, hx = lerp(sx - 2, E.BTN[0], k1), hy = lerp(sy + 8, E.BTN[1] + lerp(-5, 1, k2), k1);
      d.line(sx, sy, hx, hy, shade(st.topColor || "#3a6bd8", -0.05), 1, 3); d.R(hx - 2, hy - 2, 4, 4, st.skin || "#f3c9a4");
    }
    // 스피커(실제 상품 스프라이트) — 첫 '둥' 직전에 숨을 들이켰다가, 박마다 눌렸다 튄다
    const P = prodImg("speaker", "s");
    let sy = 1, sx = 1;
    if (t > 0.82 && t < DROP) { const k = eo((t - 0.82) / 0.18); sy = 1 - 0.08 * k; sx = 1 + 0.05 * k; }
    else if (lb > 0) { const k = t - lb, amp = (lb === DROP ? 1.6 : bi === 6 ? 1.4 : 1) * Math.exp(-k * 9) * Math.cos(k * 26); sy = 1 - 0.09 * amp; sx = 1 + 0.06 * amp; }
    if (party > 0) { for (let i = 3; i >= 1; i--) d.ell(E.SX, E.SB - 1, 30 + i * 9, 3 + i * 2, col, (0.05 + e * 0.09) * party); }
    d.ell(E.SX, E.SB, Math.round(38 * sx), 4, "#000", 0.55);
    if (P) {
      const w = Math.round(P.w * sx), h = Math.round(P.h * sy);
      g.drawImage(P.im, Math.round(E.SX - w / 2), E.SB - h, w, h);
      if (party > 0 && e > 0) { // 박마다 가장자리에 색 반사(림 라이트)
        d.R(E.SX - w / 2 + 6, E.SB - h + 12, 2, h - 20, col, 0.5 * e); d.R(E.SX + w / 2 - 7, E.SB - h + 6, 2, h - 18, col, 0.35 * e);
      }
      if (t > 0.78 && t < 1.05) { const k = (t - 0.78) / 0.27; d.sparkle(E.BTN[0], E.BTN[1], Math.round(4 * (1 - k)) + 1, "#ffffff", 1 - k * 0.6); } // + 버튼
      // 소리 결(양옆으로 퍼지는 호)
      if (party > 0) for (let k = 0; k < 3; k++) { const ph = ((t - lb) * 2.2 + k / 3) % 1; for (const sd of [-1, 1]) for (let j = -4; j <= 4; j++) { const rr = 40 + ph * 26, an = j * 0.12; d.P(E.SX + sd * (rr * Math.cos(an)), E.SB - 22 + rr * Math.sin(an) * 0.7, col, (1 - ph) * 0.8); } }
    }
    // 말풍선 꼬리
    if (t > 2.6 && t < 3.75) tail(d, W * 0.25, 61, -1);
    // 첫 '둥' 섬광
    if (E.flash && t - E.flash < 0.2) d.R(0, 0, W, VH, "#ffffff", 0.55 * (1 - (t - E.flash) / 0.2));
    d.vignette(0.5);
  },
};
