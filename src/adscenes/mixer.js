// 8 테팔 무선 미니 믹서기: 뚜껑이 톡 → 올해의 말들이 층층이 쌓이고(마지막 '최종_진짜최종'은 너무 길어 입구에 낌)
//    → 뚜껑 쾅 → 위이잉 소용돌이 → 띵! 분홍 스무디 → (컷) 모델이 들이켜고 "캬!"
import { VH, clamp, lerp, eo, ei, blinkAt, mix, prodImg } from "../adkit.js";

// ---------- 이 장면 전용 도구 ----------
function scr(E, x, y) { const c = E.cam, z = Math.max(1, c.z || 1), W = E.W; if (z <= 1.001) return [x, y]; const hw = W / 2 / z, hh = VH / 2 / z, cx = clamp(c.x, hw, W - hw), cy = clamp(c.y, hh, VH - hh); return [(x - cx) * z + W / 2, (y - cy) * z + VH / 2]; }
function band(d, x, y0, y1, w, c0, c1, n) { for (let i = 0; i < n; i++) { const a = Math.round(y0 + ((y1 - y0) * i) / n), b = Math.round(y0 + ((y1 - y0) * (i + 1)) / n); d.R(x, a, w, b - a, mix(c0, c1, n > 1 ? i / (n - 1) : 0)); } }
const backOut = (k) => { k = clamp(k); const s = 1.9; return 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2); };
const SM_TOP = "#ffc4a6", SM_BOT = "#ff7f9c"; // 스무디 색(복숭아 → 베리)

// 뚜껑(은색 캡 + 세이지 몸통 + 끈) 부분만 / 컵 부분만 그린다. h 스프라이트 52×86: 0~41행 = 뚜껑, 42~85행 = 투명 컵
function lidPart(E, P, x, top, dx, dy, rot) {
  const g = E.g; g.save(); g.translate(Math.round(x + 19 + dx), Math.round(top + 21 + dy)); if (rot) g.rotate(rot);
  g.drawImage(P.im, 0, 0, 52, 42, -19, -21, 52, 42); g.drawImage(P.im, 36, 42, 16, 5, 17, 21, 16, 5); g.restore();
}
// 한 번만 만들어 두는 작은 캔버스(손에 든 믹서기)
function cv(E, k, w, h) { let c = E[k]; if (!c) { c = E[k] = document.createElement("canvas"); c.width = w; c.height = h; } return c; }

export default {
  dur: 4.6, copy: "최종_진짜최종,\n전부 갈아 넣었습니다.", bed: "groove", tint: "#2f7a70",
  init(E) {
    const { W } = E;
    E.CT = 152; E.BC = Math.round(W * 0.45); E.BX = E.BC - 19; E.TOP = E.CT + 3 - 86; E.MOUTH = E.TOP + 42; E.LH = 6.6;
    E.layers = []; // { c, t } 들어간 순서대로(아래부터)
    const words = [["야근", "#ff6a6a"], ["급건", "#c39bff"], ["수정요청", "#7ee08a"], ["피드백", "#ffb84a"], ["최종_진짜최종", "#6ad0ff"]];
    E.words = words.map(([w, c], i) => ({ w, c, t0: 0.18 + i * 0.17, x0: E.BC + [-34, 30, -14, 26, 4][i], r0: [-14, 10, -6, 12, -4][i], st: 0, stuck: i === 4 }));
    E.splash = [];
    let s = 5; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    E.motes = Array.from({ length: 12 }, () => ({ x: rnd(), y: rnd(), p: rnd() * 6 }));

    E.at(0.12, () => { E.fx.click(); E.fx.tone({ f: 380, f2: 980, dur: 0.12, vol: 0.12, type: "triangle" }); });
    E.at(1.46, () => { E.fx.tone({ f: 1250, f2: 1450, dur: 0.07, vol: 0.05, type: "square", cut: 3000 }); E.fx.tone({ f: 1250, f2: 1450, t: 0.1, dur: 0.07, vol: 0.05, type: "square", cut: 3000 }); });
    E.at(1.66, () => { E.fx.click(); E.fx.noise({ dur: 0.12, vol: 0.45, type: "lowpass", f: 420 }); E.fx.tone({ f: 150, f2: 60, dur: 0.18, vol: 0.4 }); E.shake = 3; });
    E.at(1.78, () => { E.fx.buzz(0.82); E.fx.tone({ f: 200, f2: 560, dur: 0.82, vol: 0.05, type: "sawtooth", a: 0.1, cut: 1700 }); });
    E.at(2.62, () => E.fx.chime());
    E.at(2.95, () => E.fx.whoosh());
    E.at(3.33, () => E.fx.slurp());
    [3.5, 3.64].forEach((z) => E.at(z, () => E.fx.tone({ f: 300, f2: 170, dur: 0.09, vol: 0.18 })));
    E.at(3.95, () => {
      E.fx.pop(); E.fx.tone({ f: 990, f2: 1480, dur: 0.16, vol: 0.12, type: "triangle" }); E.shake = 2;
      E.T("ka", "캬!", E.MX2 + 50, 58, "ga-bub").style.fontSize = "4.4cqw";
      for (let k = 0; k < 16; k++) { const a = Math.random() * Math.PI * 2, v = 50 + Math.random() * 70; E.parts.push({ x: E.MX2, y: 96, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, g: 60, l: 0.6 + Math.random() * 0.4, kind: k % 2 ? "spark" : undefined, s: 2, c: k % 3 ? "#ffe98a" : "#ffffff" }); }
    });
    E.MX2 = Math.round(W * 0.42);
  },
  draw(E, t) {
    if (t < 2.95) shotA(E, t); else shotB(E, t);
    // 컷 전환 플래시
    if (t > 2.95 && t < 3.08) E.d.R(0, 0, E.W, VH, "#ffffff", 0.75 * (1 - (t - 2.95) / 0.13));
  }
};

// ───────── 컷 1: 조리대 위 믹서기(상품 클로즈업) ─────────
function shotA(E, t) {
    const { W, d, CT, BC, BX, TOP, MOUTH, LH } = E, G = E.g, P = prodImg("mixer", "h");
    const blend = clamp((t - 1.8) / 0.8), spin = t > 1.8 && t < 2.6, done = t >= 2.6;
    const cz = eo((t - 1.8) / 0.7); E.cam = { z: 1 + 0.18 * cz, x: lerp(W / 2, BC + 4, cz), y: lerp(VH / 2, TOP + 52, cz) };
    // 벽: 복숭아색 + 은은한 서브웨이 타일
    band(d, 0, 0, CT, W, "#ffdcbc", "#f4bd96", 7);
    for (let y = 10; y < CT; y += 12) { d.R(0, y, W, 1, "#eeb48d", 0.45); for (let x = ((y / 12) % 2) * 12; x < W; x += 24) d.R(x, y - 11, 1, 11, "#eeb48d", 0.3); }
    // 창문(왼쪽 위): 맑은 하늘 + 화분 잎
    const wx = Math.round(W * 0.04), wy = 12, ww = Math.round(W * 0.24), wh = 66;
    d.R(wx - 3, wy - 3, ww + 6, wh + 6, "#fff6ea"); band(d, wx, wy, wy + wh, ww, "#9fdcff", "#e6f7ff", 5);
    d.ell(wx + ww * 0.3, wy + 18, 10, 3, "#ffffff", 0.9); d.ell(wx + ww * 0.36, wy + 15, 6, 3, "#ffffff", 0.9); d.ell(wx + ww * 0.75, wy + 34, 8, 2, "#ffffff", 0.8);
    d.R(wx + Math.round(ww / 2) - 1, wy, 2, wh, "#fff6ea"); d.R(wx, wy + 30, ww, 2, "#fff6ea"); d.R(wx - 5, wy + wh + 3, ww + 10, 3, "#ffffff"); d.R(wx - 5, wy + wh + 6, ww + 10, 1, "#d89a72");
    // 창가 화분
    d.R(wx + 6, wy + wh - 6, 10, 9, "#d86a4a"); d.R(wx + 5, wy + wh - 7, 12, 2, "#e8805e");
    for (const [ox, oy, c] of [[-3, -14, "#3f9a5a"], [3, -17, "#4fb06a"], [8, -12, "#3f9a5a"], [0, -9, "#5ac078"]]) d.ell(wx + 11 + ox, wy + wh - 7 + oy + 4, 3, 5, c);
    // 선반 + 유리병(레몬·딸기·민트)
    const s0 = Math.round(W * 0.68), s1 = Math.round(W * 0.97);
    d.R(s0, 60, s1 - s0, 4, "#c98e5e"); d.R(s0, 64, s1 - s0, 1, "#a86e44"); d.R(s0 + 6, 64, 2, 5, "#a86e44"); d.R(s1 - 8, 64, 2, 5, "#a86e44");
    [["#ffd84a", "#f2c030"], ["#ff6a7a", "#e0405a"], ["#7ad08a", "#4faa64"]].forEach(([c, c2], i) => { const jx = s0 + 6 + i * 22, jh = 20 - (i % 2) * 4; d.rr(jx, 60 - jh, 16, jh, 3, "#eaf6f4", 0.85); d.R(jx + 2, 60 - jh + 6, 12, jh - 8, c); for (let k = 0; k < 4; k++) d.disc(jx + 4 + (k % 2) * 6, 60 - jh + 9 + Math.floor(k / 2) * 5, 2, c2); d.R(jx + 1, 60 - jh - 3, 14, 4, i === 1 ? "#d8505a" : "#5a9a8a"); d.R(jx + 3, 60 - jh + 3, 1, jh - 6, "#ffffff", 0.6); });
    // 햇살 줄기(창문 → 오른쪽 아래)
    for (const [o, w2] of [[0, 16], [26, 10], [44, 7]]) d.poly([[wx + 6 + o, wy + wh], [wx + 6 + o + w2, wy + wh], [wx + 70 + o + w2 * 2, CT], [wx + 70 + o, CT]], "#fffbe6", 0.13);
    // 떠다니는 먼지(햇살 속)
    for (const m of E.motes) { const ph = (t * 0.12 + m.p) % 1, x = wx + 20 + m.x * 90 + ph * 20, y = wy + wh + m.y * 60 - ph * 10; d.P(x, y, "#ffffff", 0.7 * Math.sin(Math.PI * ph)); }

    // 조리대: 밝은 상판 + 청록 수납장
    d.R(0, CT, W, 6, "#fff3e2"); d.R(0, CT, W, 1, "#ffffff"); d.R(0, CT + 6, W, 2, "#d9c4a6");
    d.R(0, CT + 8, W, VH - CT - 8, "#2f6b66");
    for (let x = -10; x < W; x += 58) { d.R(x + 4, CT + 12, 50, VH - CT - 12, "#3a7c76"); d.R(x + 6, CT + 14, 46, VH - CT - 14, "#2f6b66"); d.R(x + 26, CT + 17, 6, 2, "#e6d4ae"); }
    // 조리대 소품: 서류 더미(올해의 말들이 나온 곳) · 머그
    const px0 = Math.round(W * 0.1); for (let i = 0; i < 6; i++) d.R(px0 + ((i * 3) % 4) - 1, CT - 2 - i * 2, 30, 2, i % 2 ? "#e8e2d4" : "#fbf8f0"); d.R(px0 + 4, CT - 13, 3, 3, "#ff6a6a"); d.R(px0 + 22, CT - 14, 6, 2, "#4a4a5a");
    const mgx = Math.round(W * 0.8), mj = spin && Math.floor(t * 24) % 3 === 0 ? -1 : 0;
    d.ell(mgx, CT + 2, 9, 2, "#000", 0.12); d.rr(mgx - 7, CT - 13 + mj, 14, 15, 2, "#ffffff"); d.R(mgx - 7, CT - 8 + mj, 14, 3, "#2f9a8e"); d.ringE(mgx + 9, CT - 6 + mj, 3, 4, "#ffffff"); d.R(mgx - 6, CT - 12 + mj, 12, 1, "#e9e2d8");

    if (!P) return;
    // ── 믹서기 상태
    // 뚜껑: 톡 열림(0.12) → 옆에서 둥실 → 들썩(준비) → 쾅(1.66)
    let ldx = 0, ldy = 0, lr = 0;
    if (t >= 0.12 && t < 1.52) { const k = backOut((t - 0.12) / 0.32); ldx = 38 * k; ldy = -36 * k + Math.sin(t * 5) * 2 * clamp((t - 0.44) * 4); lr = 0.32 * k + Math.sin(t * 4) * 0.03; }
    else if (t >= 1.52 && t < 1.6) { const k = eo((t - 1.52) / 0.08); ldx = lerp(38, 4, k); ldy = lerp(-36 + Math.sin(1.52 * 5) * 2, -50, k); lr = lerp(0.32, -0.05, k); }
    else if (t >= 1.6 && t < 1.66) { const k = ei((t - 1.6) / 0.06); ldx = lerp(4, 0, k); ldy = lerp(-50, 0, k); lr = lerp(-0.05, 0, k); }
    const slam = t >= 1.66 ? Math.exp(-(t - 1.66) * 16) * Math.cos((t - 1.66) * 40) : 0;
    const jx = spin ? Math.round((Math.random() - 0.5) * 2.4) : 0, jy = spin ? (Math.floor(t * 30) % 2 ? -1 : 0) : 0;
    const X = BX + jx, sq = 0.06 * slam; // 쾅 하고 살짝 눌림
    d.ell(BC + jx, CT + 3, 24, 2, "#5a3a2a", 0.25);
    // 컵(아래 44행) — 눌림은 세로로 살짝
    G.save(); G.translate(X, CT + 3 + jy); G.scale(1 + sq * 0.5, 1 - sq); G.drawImage(P.im, 0, 42, 37, 44, 0, -44, 37, 44); G.restore();
    const top = TOP + jy + Math.round(sq * 86);
    // 내용물
    const n = E.layers.length, bottom = TOP + 79 + jy, lx0 = X + 4, lx1 = X + 33;
    let h = 0; for (const L of E.layers) h += LH * clamp((t - L.t) / 0.12);
    if (done) h = n * LH * 0.93; // 갈고 나면 공기가 빠져 살짝 줄어든다
    if (h > 0) {
      const surf = bottom - h, whirl = spin ? Math.sin(Math.PI * clamp((t - 1.8) / 0.8)) : 0, mixK = clamp((blend - 0.25) / 0.6);
      for (let x = lx0; x <= lx1; x++) {
        const dx = x - (lx0 + lx1) / 2;
        let sy = surf + (spin ? Math.max(0, 7 - Math.abs(dx) * 0.45) * whirl : 0);
        const newest = E.layers[n - 1]; if (newest && !spin && !done) sy += Math.round(Math.sin(dx * 0.5 + t * 22) * 2 * Math.exp(-(t - newest.t) * 6));
        if (done) sy += Math.round(Math.sin(dx * 0.4 + t * 9) * 1.2 * Math.exp(-(t - 2.6) * 4));
        sy = Math.round(sy);
        for (let y = sy; y <= bottom; y++) {
          const hb = bottom - y; let c;
          if (n === 0) break;
          const disp = spin ? Math.sin(x * 0.33 + t * 26 + hb * 0.15) * 9 * whirl + t * 60 * whirl : 0;
          let li = Math.floor((hb + disp) / LH); li = ((li % n) + n) % n; if (!spin && !done) li = Math.min(n - 1, Math.floor(hb / LH));
          c = E.layers[li].c;
          const smooth = mix(SM_BOT, SM_TOP, clamp(hb / (h + 1)));
          if (mixK > 0) c = mix(c, smooth, mixK);
          if (done && y - sy < 3) c = mix(smooth, "#ffe6dc", 0.6); // 거품
          d.R(x, y, 1, 1, c, 0.93);
        }
      }
      if (done) for (let i = 0; i < 5; i++) { const ph = (t * 0.8 + i * 0.21) % 1; d.P(lx0 + 4 + ((i * 7) % 24), bottom - 2 - ph * (h - 4), "#ffffff", 0.7 * (1 - ph)); }
      if (done) for (let i = 0; i < 6; i++) d.P(lx0 + 3 + i * 5, Math.round(surf) + 1, "#ffffff", 0.8);
      if (spin) for (let k = 0; k < 6; k++) d.R(lx0 + Math.random() * 28, surf + 4 + Math.random() * (h - 6), 2, 1, E.layers[k % n].c, 0.9);
    }
    // 유리 반사(세로 하이라이트)
    d.R(X + 6, MOUTH + jy + 3, 2, 34, "#ffffff", 0.55); d.R(X + 9, MOUTH + jy + 6, 1, 20, "#ffffff", 0.35); d.R(X + 31, MOUTH + jy + 4, 1, 30, "#ffffff", 0.3);
    // 뚜껑
    lidPart(E, P, X, top, ldx, ldy, lr);
    // 전원 표시등(갈 때)
    if (t > 1.72 && t < 2.62) { const lx = X + 19 + 0, ly = top + 6; d.disc(lx, ly, 4, "#9fffd0", 0.25); d.R(lx - 1, ly - 1, 3, 2, "#d8fff0"); }
    // 진동 선
    if (spin) for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) { const x = BC + sd * (28 + k * 5) + (sd > 0 ? 12 : 0), y = TOP + 30 + k * 14 + (Math.floor(t * 20) % 2) * 2; d.R(x, y, 1, 6, "#ffffff", 0.75); d.R(x + sd, y + 1, 1, 4, "#ffffff", 0.5); }
    // 띵! — 빛이 한 번 훑는다
    if (t > 2.62) E.d.shine("mixer", BX + 26, CT + 3, (t - 2.62) / 0.3, { size: "h", bw: 8 });

    // ── 말 블록(글자는 DOM) 떨어지기
    for (const [i, o] of E.words.entries()) {
      if (o.st === 2) continue; const k = t - o.t0; if (k < 0) continue;
      let y = -12 + 0.5 * 640 * k * k, x = lerp(o.x0, BC + (o.stuck ? 2 : 0), clamp(k / 0.6)), rot = o.r0 * (1 - clamp(k / 0.6));
      const rim = MOUTH - 7;
      if (o.stuck && y >= rim) { y = rim; rot = Math.sin(t * 30) * 4 * clamp(1.62 - t); if (t >= 1.62) { y = rim + (t - 1.62) * 120; } }
      if (!o.stuck && y >= MOUTH - 2) { o.st = 2; E.layers.push({ c: o.c, t }); E.fx.plop(); E.txt.get("w" + i)?.classList.add("gone"); for (let j = 0; j < 6; j++) E.parts.push({ x: BC + (Math.random() - 0.5) * 20, y: MOUTH + 2, vx: (Math.random() - 0.5) * 70, vy: -50 - Math.random() * 50, g: 260, l: 0.45, s: 2, c: o.c }); continue; }
      if (o.stuck && t >= 1.66) { o.st = 2; E.layers.push({ c: o.c, t }); E.txt.get("w" + i)?.classList.add("gone"); for (let j = 0; j < 8; j++) E.parts.push({ x: BC + (Math.random() - 0.5) * 34, y: MOUTH, vx: (Math.random() - 0.5) * 110, vy: -30 - Math.random() * 40, g: 200, l: 0.5, s: 2, c: j % 2 ? o.c : "#ffffff" }); continue; }
      const [sx, sy] = scr(E, x, y), el = E.T("w" + i, o.w, sx, sy, "ga-word"); el.style.background = o.c; el.style.rotate = rot.toFixed(1) + "deg";
      if (!o.st) o.st = 1;
    }
    d.vignette(0.18);
}

// ───────── 컷 2: 모델이 들이켜고 "캬!" ─────────
function shotB(E, t) {
    const { W, d } = E, G = E.g, k0 = t - 2.95, MX = E.MX2, F = 178, S = 4, CT2 = 150, st = E.model.style;
    E.cam = { z: 1, x: W / 2, y: VH / 2 };
    // 배경: 같은 부엌, 창문이 머리 뒤로
    band(d, 0, 0, CT2, W, "#ffdcbc", "#f4bd96", 7);
    for (let y = 10; y < CT2; y += 12) d.R(0, y, W, 1, "#eeb48d", 0.4);
    const wx = MX - 50, wy = 14, ww = 100, wh = 84;
    d.R(wx - 4, wy - 4, ww + 8, wh + 8, "#fff6ea"); band(d, wx, wy, wy + wh, ww, "#9fdcff", "#e6f7ff", 6);
    d.ell(wx + 24, wy + 20, 12, 3, "#ffffff"); d.ell(wx + 30, wy + 17, 7, 3, "#ffffff"); d.ell(wx + 78, wy + 44, 9, 2, "#ffffff", 0.8);
    d.R(wx + ww / 2 - 1, wy, 2, wh, "#fff6ea"); d.R(wx, wy + 40, ww, 2, "#fff6ea");
    const ka = t >= 3.95 ? eo((t - 3.95) / 0.25) : 0;
    // "캬!" 순간: 머리 뒤로 햇살이 터진다
    if (ka > 0) { for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2 + t * 0.6, r0 = 30, r1 = 30 + 130 * ka; d.poly([[MX + Math.cos(a) * r0, 96 + Math.sin(a) * r0], [MX + Math.cos(a) * r1, 96 + Math.sin(a) * r1], [MX + Math.cos(a + 0.12) * r1, 96 + Math.sin(a + 0.12) * r1]], i % 2 ? "#fff3a8" : "#ffffff", 0.35); } d.disc(MX, 96, Math.round(40 * ka), "#fff8d8", 0.35); }
    // 선반 한쪽(오른쪽)
    d.R(W - 70, 58, 70, 4, "#c98e5e"); d.rr(W - 60, 40, 14, 18, 3, "#eaf6f4", 0.85); d.R(W - 58, 46, 10, 10, "#ffd84a"); d.rr(W - 40, 44, 14, 14, 3, "#eaf6f4", 0.85); d.R(W - 38, 49, 10, 7, "#ff6a7a");

    // 마시는 동작 단계
    const up = eo((t - 3.1) / 0.25), down = eo((t - 3.8) / 0.15), drink = t > 3.35 && t < 3.8;
    const lift = up * (1 - down), gulp = drink ? (Math.floor(t * 7) % 2) : 0;
    // 모델(앞모습)
    const hop = ka > 0 ? Math.round(Math.sin(Math.PI * clamp((t - 3.95) / 0.3)) * 4) : 0;
    d.chr(st, MX, F - gulp - hop, { s: S, dir: 0, blink: (t > 3.3) || blinkAt(t) });
    const fy = F - gulp - hop, col = (c) => MX - 36 + c * S, row = (r) => fy - (28 - r) * S;
    // 캬! 얼굴: 벌린 입 + 스무디 콧수염 + 볼 홍조
    if (t > 3.82) { d.R(col(5), row(11) - 1, S * 8, 3, "#ff8fa8"); d.R(col(6), row(11) + 1, S * 6, 1, "#ff6f90"); }
    if (ka > 0) { d.R(col(7), row(12), S * 4, S + 2, "#5a1a2a"); d.R(col(8), row(12) + 3, S * 2, 3, "#ff7a8a"); d.R(col(4), row(10) + 2, S, 3, "#ff9aa8"); d.R(col(13), row(10) + 2, S, 3, "#ff9aa8"); }
    // 조리대(앞)
    d.R(0, CT2, W, 6, "#fff3e2"); d.R(0, CT2, W, 1, "#ffffff"); d.R(0, CT2 + 6, W, 2, "#d9c4a6"); d.R(0, CT2 + 8, W, VH - CT2 - 8, "#2f6b66");
    for (let x = -20; x < W; x += 58) { d.R(x + 4, CT2 + 12, 50, VH - CT2 - 12, "#3a7c76"); d.R(x + 6, CT2 + 14, 46, VH - CT2 - 14, "#2f6b66"); }

    // 손에 든 믹서기(작은 스프라이트 + 스무디)
    const Ps = prodImg("mixer", "s"); if (!Ps) return;
    const bc = cv(E, "_bc", 28, 46), bx = bc.getContext("2d"); bx.clearRect(0, 0, 28, 46); bx.drawImage(Ps.im, 0, 0);
    const rotB = lerp(0, -2.25, lift), lvl = 18 * (1 - 0.75 * clamp((t - 3.35) / 0.45));
    const tilted = Math.abs(rotB) > 1.2;
    for (let y = 0; y < Math.round(lvl); y++) { const yy = tilted ? 23 + y : 41 - y; bx.globalAlpha = 0.92; bx.fillStyle = mix(SM_BOT, SM_TOP, tilted ? 1 - y / 18 : y / 18); bx.fillRect(2, yy, 16, 1); }
    bx.globalAlpha = 0.6; bx.fillStyle = "#ffffff"; bx.fillRect(4, 24, 1, 16); bx.globalAlpha = 1;
    // 위치: 조리대 위(가슴 앞) → 입
    const restX = MX + 28, restY = CT2 - 46, mouthX = col(9), mouthY = row(12) - 1;
    const ax = lerp(restX + 9, mouthX, lift), ay = lerp(restY + 1, mouthY, lift) - gulp - hop;
    // 팔(어깨 → 팔꿈치 → 손) — 병 뒤에서 받친다
    const shX = col(14), shY = row(15) + 2, hx = lerp(restX + 9, mouthX + 14, lift), hy = lerp(restY + 26, mouthY - 10, lift) - gulp - hop, ex = shX + lerp(6, 17, lift), ey = shY + lerp(17, 3, lift);
    const sleeve = st.topColor || "#3a6bd8", skin = st.skin || "#f3c9a4";
    G.save(); G.translate(Math.round(ax), Math.round(ay)); G.rotate(rotB); G.drawImage(bc, -9, -1); G.restore();
    for (const [a, b, c2, e2] of [[shX, shY, ex, ey], [ex, ey, hx, hy]]) d.line(a, b, c2, e2, "#1c1624", 1, 9);
    for (const [a, b, c2, e2] of [[shX, shY, ex, ey], [ex, ey, hx, hy]]) { d.line(a, b, c2, e2, sleeve, 1, 7); d.line(a - 1, b - 1, c2 - 1, e2 - 1, mix(sleeve, "#ffffff", 0.25), 1, 2); }
    d.R(hx - 4, hy - 4, 9, 8, "#1c1624"); d.R(hx - 3, hy - 3, 7, 6, skin); d.R(hx - 3, hy - 3, 7, 1, mix(skin, "#ffffff", 0.3));
    // 반짝이(캬 뒤)
    if (ka > 0) for (let i = 0; i < 6; i++) { const ph = (t * 1.3 + i * 0.37) % 1, a = i * 1.1; d.sparkle(MX + Math.cos(a) * 52, 96 + Math.sin(a) * 40, Math.round(Math.sin(Math.PI * ph) * 3), "#ffffff", Math.sin(Math.PI * ph)); }
    d.vignette(0.18);
  }
