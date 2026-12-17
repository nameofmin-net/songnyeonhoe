//  2 갤럭시워치 9: ① 밤 11시 송년회, 창밖 야경 앞에서 "올해 언제 끝나…" → ② 손목 클로즈업: 손가락이 베젤을 툭 튕기면
//  베젤이 관성으로 한 바퀴 돌고 분침도 같이 한 바퀴(1시간) → 12시에 딸깍(정적) → 12.31 → 01.01 → ③ 2027 + 불꽃놀이·꽃가루·환호
import { VH, clamp, lerp, eo, ei, blinkAt, shade, mix, tools } from "../adkit.js";

const hs = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const eio = (k) => { k = clamp(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
function layer(w, h, fn) { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); x.imageSmoothingEnabled = false; fn(tools(x, w), x); return c; }
function scr(E, x, y) { const c = E.cam, z = Math.max(1, c.z || 1); if (z <= 1.001) return [x, y]; const hw = E.W / 2 / z, hh = VH / 2 / z, cx = clamp(c.x, hw, E.W - hw), cy = clamp(c.y, hh, VH - hh); return [(x - cx) * z + E.W / 2, (y - cy) * z + VH / 2]; }

const CUT = 1.0, PRESS = 1.36, REL = 1.58, STOP = 2.72, BOOM = 2.98, CUT2 = 3.78;
const TAU = Math.PI * 2;
// 베젤(=분침) 진행도 0→1(한 바퀴): 손가락으로 1/4 끌고 → 놓으면 관성으로 돌다가 12시에서 살짝 넘쳤다 제자리
function spin(t) { if (t < PRESS) return 0; if (t < REL) return 0.25 * ei((t - PRESS) / (REL - PRESS)); if (t < STOP) return 0.25 + 0.75 * eo((t - REL) / (STOP - REL)); const k = t - STOP; return 1 + 0.014 * Math.sin(k * 42) * Math.exp(-k * 14); }

export default {
  dur: 4.85, copy: "베젤 한 바퀴면,\n2027.", bed: "tech", tint: "#3b4d8c",
  init(E) {
    const { W } = E, WX = Math.round(W / 2), WY = 89, R = 42; Object.assign(E, { WX, WY, R });
    const st = E.model.style, skin = st.skin || "#f3c9a4", sleeve = st.topColor || "#3a6bd8";
    // ── 컷 A: 송년회 밤(창밖 야경)
    E.room = layer(W, VH, (d) => {
      for (let y = 0; y < VH; y++) d.R(0, y, W, 1, mix("#161c3c", "#0c1028", y / VH));
      const wx0 = Math.round(W * 0.06), wx1 = Math.round(W * 0.62), wy0 = 20, wy1 = 112;
      for (let y = wy0; y < wy1; y++) d.R(wx0, y, wx1 - wx0, 1, mix("#0b1236", "#2a2f6a", (y - wy0) / (wy1 - wy0)));
      for (let i = 0; i < 40; i++) d.P(wx0 + hs(i) * (wx1 - wx0), wy0 + hs(i + 40) * 50, "#cfd8ff", 0.4 + hs(i + 80) * 0.6);
      d.disc(wx0 + 30, wy0 + 18, 7, "#fff3c8"); d.disc(wx0 + 33, wy0 + 16, 6, "#2a2f6a", 0.9);
      for (let x = wx0; x < wx1; ) { const bw = 10 + Math.round(hs(x) * 16), bh = 30 + Math.round(hs(x + 3) * 40); d.R(x, wy1 - bh, bw, bh, "#1a2250"); x += bw + 1; }
      for (let x = wx0 - 4; x < wx1; ) { const bw = 12 + Math.round(hs(x + 9) * 14), bh = 18 + Math.round(hs(x + 7) * 34); d.R(x, wy1 - bh, bw, bh, "#10163a"); for (let yy = wy1 - bh + 3; yy < wy1 - 2; yy += 4) for (let xx = x + 2; xx < x + bw - 2; xx += 3) if (hs(xx * 3 + yy) < 0.38) d.R(xx, yy, 1, 2, hs(xx + yy) < 0.5 ? "#ffd27a" : "#ffeab0", 0.85); x += bw; }
      E.WIN = [wx0, wy0, wx1, wy1];
      d.R(wx0 - 3, wy0 - 3, wx1 - wx0 + 6, 3, "#2b3260"); d.R(wx0 - 3, wy1, wx1 - wx0 + 6, 4, "#2b3260"); d.R(wx0 - 3, wy0, 3, wy1 - wy0, "#2b3260"); d.R(wx1, wy0, 3, wy1 - wy0, "#2b3260"); d.R(Math.round((wx0 + wx1) / 2) - 1, wy0, 2, wy1 - wy0, "#2b3260"); d.R(wx0 - 3, wy1, wx1 - wx0 + 6, 1, "#4a5290");
      d.R(0, 150, W, VH - 150, "#1a1630"); d.R(0, 150, W, 1, "#2e2850"); for (let x = 0; x < W; x += 24) d.R(x, 151, 1, VH, "#221d3c");
      for (let i = 0; i < 30; i++) d.R(hs(i + 900) * W, 153 + hs(i + 901) * 26, 2, 1, ["#ff5a6a", "#ffd84a", "#6ad8ff", "#8aff8a"][i % 4], 0.6);
    });
    // 창 안 건물+창틀만(컷 C에서 불꽃 위에 다시 덮는다)
    E.city = layer(W, VH, (d) => {
      const [wx0, wy0, wx1, wy1] = E.WIN;
      for (let x = wx0 - 4; x < wx1; ) { const bw = 12 + Math.round(hs(x + 9) * 14), bh = 18 + Math.round(hs(x + 7) * 34); d.R(Math.max(wx0, x), wy1 - bh, bw - Math.max(0, wx0 - x), bh, "#10163a"); for (let yy = wy1 - bh + 3; yy < wy1 - 2; yy += 4) for (let xx = x + 2; xx < x + bw - 2; xx += 3) if (xx >= wx0 && hs(xx * 3 + yy) < 0.38) d.R(xx, yy, 1, 2, hs(xx + yy) < 0.5 ? "#ffd27a" : "#ffeab0", 0.85); x += bw; }
      d.R(wx0 - 3, wy0 - 3, wx1 - wx0 + 6, 3, "#2b3260"); d.R(wx0 - 3, wy1, wx1 - wx0 + 6, 4, "#2b3260"); d.R(wx0 - 3, wy0, 3, wy1 - wy0, "#2b3260"); d.R(wx1, wy0, 3, wy1 - wy0, "#2b3260"); d.R(Math.round((wx0 + wx1) / 2) - 1, wy0, 2, wy1 - wy0, "#2b3260"); d.R(wx0 - 3, wy1, wx1 - wx0 + 6, 1, "#4a5290");
    });
    // ── 컷 B: 손목(모델 피부·소매색) + 줄. 왼쪽은 손등(손가락 마디), 가운데 손목이 잘록, 오른쪽 소매
    const sx = Math.round(W * 0.86), sm = (k) => { k = clamp(k); return k * k * (3 - 2 * k); };
    const prof = (x, xs, ys) => { if (x <= xs[0]) return ys[0]; for (let i = 1; i < xs.length; i++) if (x <= xs[i]) return lerp(ys[i - 1], ys[i], sm((x - xs[i - 1]) / (xs[i] - xs[i - 1]))); return ys[ys.length - 1]; };
    const XS = [0, WX - 74, WX - 40, WX + 40, sx], top = (x) => Math.round(prof(x, XS, [47, 55, 45, 43, 39])), bot = (x) => Math.round(prof(x, XS, [137, 127, 135, 137, 141]));
    E.arm = layer(W, VH, (d) => {
      for (let x = 0; x < sx + 3; x++) {
        const a = top(x), b = bot(x), h = b - a;
        d.R(x, a, 1, h, skin); d.R(x, a + 1, 1, 3, shade(skin, 0.26)); d.R(x, a + 4, 1, Math.round(h * 0.26), shade(skin, 0.1));
        d.R(x, a + Math.round(h * 0.68), 1, Math.round(h * 0.2), shade(skin, -0.09)); d.R(x, a + Math.round(h * 0.88), 1, h - Math.round(h * 0.88), shade(skin, -0.2));
        d.P(x, a, shade(skin, -0.42)); d.P(x, b, shade(skin, -0.5)); d.R(x, b + 1, 1, 2, "#000000", 0.3);
      }
      // 손등: 손가락 마디 4개 + 힘줄
      for (let i = 0; i < 4; i++) { const y = 64 + i * 17; d.ell(3, y, 4, 6, shade(skin, 0.07)); d.ell(3, y - 2, 2, 2, shade(skin, 0.18)); d.line(9, y + 1, WX - 84, 78 + i * 8, shade(skin, 0.05)); if (i) d.R(0, y - 9, 4, 1, shade(skin, -0.1)); }
      d.ell(sx - 20, top(sx - 20) + 9, 10, 4, shade(skin, 0.18), 0.85); d.ell(sx - 22, top(sx - 20) + 8, 4, 1, shade(skin, 0.32)); // 손목뼈
      // 소매(커프스 골지 + 주름)
      const st0 = top(sx) - 7, sb0 = bot(sx) + 7;
      for (let x = sx; x < W; x++) { const a = st0 - Math.round((x - sx) * 0.12), b = sb0 + Math.round((x - sx) * 0.12); d.R(x, a, 1, b - a, sleeve); d.R(x, a, 1, 4, shade(sleeve, 0.22)); d.R(x, b - 9, 1, 9, shade(sleeve, -0.22)); d.P(x, a, shade(sleeve, -0.5)); d.P(x, b, shade(sleeve, -0.5)); }
      d.R(sx, st0 + 1, 7, sb0 - st0 - 1, shade(sleeve, -0.1)); d.R(sx, st0 + 1, 7, 3, shade(sleeve, 0.12)); d.R(sx + 3, st0 + 4, 1, sb0 - st0 - 12, shade(sleeve, -0.2));
      d.R(sx - 1, st0, 1, sb0 - st0 + 1, shade(sleeve, -0.5)); d.R(sx + 7, st0, 1, sb0 - st0, shade(sleeve, -0.34));
      d.poly([[sx + 9, st0 + 14], [sx + 26, st0 + 30], [sx + 30, st0 + 52], [sx + 12, st0 + 36]], shade(sleeve, -0.13));
      d.poly([[sx + 10, sb0 - 34], [sx + 34, sb0 - 22], [sx + 40, sb0 - 12], [sx + 14, sb0 - 20]], shade(sleeve, -0.16));
      d.poly([[sx + 12, st0 + 8], [sx + 34, st0 + 16], [sx + 36, st0 + 22], [sx + 14, st0 + 14]], shade(sleeve, 0.14));
      // 줄(위아래로 손목을 감는다)
      for (const [y0, y1, dn] of [[top(WX) - 4, WY - R + 10, 0], [WY + R - 10, bot(WX) + 4, 1]]) {
        d.R(WX - 17, y0, 34, y1 - y0, "#262b34"); d.R(WX - 17, y0, 2, y1 - y0, "#3c4350"); d.R(WX + 15, y0, 2, y1 - y0, "#191c22");
        d.R(WX - 17, dn ? y1 - 4 : y0, 34, 4, "#16181d"); d.R(WX - 17, dn ? y1 - 4 : y0 + 3, 34, 1, "#3c4350");
      }
    });
    // ── 시계: 케이스 + 다이얼(정적인 부분)
    E.case = layer(W, VH, (d) => {
      d.disc(WX + 2, WY + 3, R + 2, "#000000", 0.35);
      d.disc(WX, WY, R + 1, "#1a1d23"); d.disc(WX - 1, WY - 1, R, "#4c5462"); d.disc(WX, WY, R - 1, "#2c313a");
      d.R(WX + R - 1, WY - 22, 4, 9, "#2c313a"); d.R(WX + R - 1, WY + 13, 4, 9, "#2c313a"); d.R(WX + R + 2, WY - 21, 1, 7, "#5a6270"); d.R(WX + R + 2, WY + 14, 1, 7, "#5a6270");
      d.disc(WX, WY, R - 4, "#111318");
      d.disc(WX, WY, R - 9, "#06070a"); for (let r = 30; r > 0; r -= 6) d.disc(WX, WY - 2, r, "#0a0c12", 0.35);
      for (let i = 0; i < 60; i++) { const a = (i / 60) * TAU, big = i % 15 === 0, mid = i % 5 === 0, r0 = big ? R - 17 : mid ? R - 14 : R - 12, s = big ? 3 : mid ? 2 : 1; if (!mid && i % 1) continue; d.line(WX + Math.sin(a) * r0, WY - Math.cos(a) * r0, WX + Math.sin(a) * (R - 11), WY - Math.cos(a) * (R - 11), mid ? "#e8ecf2" : "#4a5060", 1, s); }
      d.poly([[WX - 26, WY - 26], [WX - 14, WY - 33], [WX + 6, WY - 8], [WX - 6, WY - 2]], "#ffffff", 0.05);
    });
    // 손가락(왼쪽을 가리키는 굵은 검지, 끝 = (2, 14)): 손톱·마디 주름·명암
    E.finger = layer(112, 30, (d) => {
      const sk = skin, dk = shade(sk, -0.45);
      for (let x = 2; x < 112; x++) { const r = x < 13 ? Math.round(Math.sqrt(Math.max(0, 121 - (13 - x) * (13 - x)))) : 11 + Math.round((x - 13) * 0.025); d.R(x, 14 - r, 1, r * 2 + 1, sk); d.R(x, 15 - r, 1, 3, shade(sk, 0.24)); d.R(x, 18 - r, 1, 3, shade(sk, 0.1)); d.R(x, 14 + r - 6, 1, 4, shade(sk, -0.12)); d.R(x, 14 + r - 2, 1, 2, shade(sk, -0.24)); d.P(x, 14 - r, dk); d.P(x, 14 + r, dk); }
      d.rr(4, 7, 15, 14, 4, shade(sk, -0.3)); d.rr(5, 8, 13, 12, 4, mix(sk, "#ffd8d4", 0.55)); d.R(5, 10, 2, 8, "#fff6f0"); d.rr(14, 10, 4, 8, 2, mix(sk, "#ffffff", 0.55)); d.R(8, 9, 6, 1, "#ffffff", 0.7);
      for (const kx of [40, 44, 72]) { for (let y = 7; y < 22; y++) d.P(kx + Math.round(Math.abs(y - 14) * 0.18), y, shade(sk, -0.24)); for (let y = 8; y < 21; y++) d.P(kx + 1 + Math.round(Math.abs(y - 14) * 0.18), y, shade(sk, 0.14)); }
    });
    // 소리: 베젤 눈금 24칸마다 틱(빨라졌다 느려진다)
    for (let k = 1; k <= 24; k++) { let tt = PRESS; while (tt < STOP && spin(tt) < k / 24) tt += 0.004; if (tt < STOP) E.at(tt, () => E.fx.tick()); }
    E.at(0.12, () => { E.fx.chat(); E.fx.noise({ dur: 0.9, vol: 0.05, f: 600, q: 0.5 }); });
    E.at(CUT, () => E.fx.whoosh());
    E.at(CUT + 0.08, () => E.fx.tick()); E.at(CUT + 0.3, () => E.fx.tick());
    E.at(PRESS - 0.04, () => { E.fx.haptic(); E.fx.click(); });
    E.at(REL, () => E.fx.tone({ f: 900, f2: 1800, dur: 0.12, vol: 0.1, type: "triangle" }));
    E.at(STOP, () => { E.fx.click(); E.fx.haptic(); E.bedDuck(true); E.shake = 1; });
    E.at(STOP + 0.12, () => { E.out("dt"); E.fx.blip(); });
    E.at(BOOM, () => { E.bedDuck(false); E.fx.firework(); E.fx.chime(); E.fx.applause(1.6); E.shake = 3; });
    E.fw = [[BOOM, 0.62, 22, "#ffd84a"], [BOOM + 0.12, 0.88, 26, "#ff5a8a"], [BOOM + 0.42, 0.34, 18, "#7af0ff"]];
    E.at(BOOM + 0.42, () => E.fx.firework());
    // 컷 C: 창 안 불꽃 [시작, x(창 안 비율), y, 색, 크기]
    E.fwC = [[CUT2 - 0.2, 0.3, 44, "#ffd84a", 30], [CUT2 + 0.05, 0.72, 38, "#ff5a8a", 26], [CUT2 + 0.32, 0.5, 52, "#7af0ff", 34], [CUT2 + 0.55, 0.15, 40, "#b48cff", 24], [CUT2 + 0.75, 0.86, 50, "#ffd84a", 28]];
    E.at(CUT2, () => { E.out("yr"); E.out("d2"); E.fx.pop(); E.fx.firework(); });
    E.at(CUT2 + 0.32, () => E.fx.firework()); E.at(CUT2 + 0.7, () => E.fx.firework());
  },
  draw(E, t) {
    const { W, d, WX, WY, R } = E, g = E.g;
    if (t < CUT) return shotA(E, t);
    if (t >= CUT2) return shotC(E, t);
    // ── 컷 B
    const f = spin(t), bz = f * TAU, k = eio((t - PRESS) / (STOP - PRESS));
    E.cam = { z: 1 + 0.12 * k, x: WX, y: WY };
    const boom = t >= BOOM, bk = boom ? clamp((t - BOOM) / 0.5) : 0;
    for (let y = 0; y < VH; y++) d.R(0, y, W, 1, mix(mix("#0c1030", "#1c1440", y / VH), "#2a1a50", bk * 0.6));
    // 보케(파티 조명)
    for (let i = 0; i < 16; i++) { const c = ["#ffcf6a", "#ff7aa8", "#6ad8ff", "#b48cff"][i % 4], r = 4 + Math.round(hs(i + 5) * 9), x = (hs(i) * (W + 40) + Math.sin(t * 0.4 + i) * 6) - 20, y = ((hs(i + 20) * 200 - t * (3 + (i % 3))) % 200 + 200) % 200 - 10, a = (0.12 + hs(i + 30) * 0.12) * (1 + bk * 1.2); d.disc(x, y, r, c, a); d.disc(x, y, r - 2, c, a * 0.5); }
    // 불꽃(배경, 팔 뒤)
    for (const [t0, fx, fy, c] of E.fw) { const tt = t - t0; if (tt < 0 || tt > 1.3) continue; const x0 = W * fx, y0 = fy; if (tt < 0.1) d.disc(x0, y0, Math.round(7 - tt * 50), "#ffffff", 0.9); for (let i = 0; i < 34; i++) { const a = (i / 34) * TAU + t0, v = 62 + (i % 3) * 12, r = v * tt * (1 - tt * 0.35); for (let j = 0; j < 3; j++) { const rr = Math.max(0, r - j * 3), x = x0 + Math.cos(a) * rr, y = y0 + Math.sin(a) * rr + 18 * tt * tt; d.R(x, y, j ? 1 : 2, j ? 1 : 2, j ? mix(c, "#ffffff", 0.4) : c, (1 - tt / 1.3) * (1 - j * 0.3)); } } }
    // 흐릿한 전구 줄(컷 A와 같은 방)
    for (let j = 0; j < 14; j++) { const x = 6 + j * 22 - ((t * 4) % 22), y = 12 + Math.sin(((x % 140) / 140) * Math.PI) * 12, c = ["#ff5a6a", "#ffd84a", "#6ad8ff", "#8aff8a"][j % 4], on = 0.5 + 0.5 * Math.sin(t * 4 + j * 1.9); d.disc(x, y, 3, c, (0.14 + 0.16 * on) * (1 + bk)); d.P(x, y, mix(c, "#ffffff", 0.5), 0.4 * on); }
    g.drawImage(E.arm, 0, 0);
    // 불꽃 빛이 팔 윗선에 닿는다
    for (const [t0, fx, , c] of E.fw) { const tt = t - t0; if (tt >= 0 && tt < 0.6) d.R(W * fx - 40, 46, 80, 2, c, 0.5 * (1 - tt / 0.6)); }
    g.drawImage(E.case, 0, 0);
    // 회전 베젤: 홈 60개 + 5분 점 + 12시 삼각
    for (let i = 0; i < 60; i++) { const a = (i / 60) * TAU + bz, r = R - 2; d.R(WX + Math.sin(a) * r - 0.5, WY - Math.cos(a) * r - 0.5, 1, 1, i % 2 ? "#5a6270" : "#16181d"); if (i % 5 === 0) { const r2 = R - 6; d.R(WX + Math.sin(a) * r2 - 1, WY - Math.cos(a) * r2 - 1, 2, 2, i === 0 ? "#ff7a3a" : "#8a92a2"); } }
    if (t > PRESS && t < STOP + 0.2) { const sp = Math.min(1, Math.abs(spin(t) - spin(t - 0.03)) * 30); for (let i = 0; i < 3; i++) d.arc(WX, WY, R - 1 - i, 1, ((bz - 0.6 * sp + i * 2.1) % TAU + TAU) % TAU, ((bz + i * 2.1) % TAU + TAU) % TAU, "#c9d2e0"); }
    // 바늘: 23시 → 분침이 베젤과 함께 한 바퀴 → 24시
    if (!boom) {
      const hA = ((23 + f) / 12) * TAU, mA = f * TAU, vel = Math.abs(spin(t) - spin(t - 0.04));
      for (let j = 4; j >= 1; j--) { const ga = mA - vel * TAU * j * 0.5; if (vel > 0.004) d.line(WX, WY, WX + Math.sin(ga) * 28, WY - Math.cos(ga) * 28, "#8a96aa", 0.12 * (5 - j)); }
      d.line(WX + 1, WY + 1, WX + 1 + Math.sin(hA) * 17, WY + 1 - Math.cos(hA) * 17, "#000000", 0.5, 3);
      d.line(WX, WY, WX + Math.sin(hA) * 17, WY - Math.cos(hA) * 17, "#e8ecf2", 1, 3); d.line(WX, WY, WX + Math.sin(hA) * 13, WY - Math.cos(hA) * 13, "#9aa4b4");
      d.line(WX, WY, WX + Math.sin(mA) * 29, WY - Math.cos(mA) * 29, "#f4f6fa", 1, 2);
      if (vel > 0.01) { d.ringE(WX, WY, 26, 26, "#ff6a2a", 0.18); d.ringE(WX, WY, 18, 18, "#ff6a2a", 0.12); }
      else { const sA = (Math.floor(t) / 60) * TAU + (t > STOP ? 0 : 0); d.line(WX - Math.sin(sA) * 6, WY + Math.cos(sA) * 6, WX + Math.sin(sA) * 31, WY - Math.cos(sA) * 31, "#ff6a2a"); }
      d.disc(WX, WY, 2, "#ff6a2a"); d.P(WX, WY, "#ffd0b0");
      if (t > STOP && t < STOP + 0.25) { const q = (t - STOP) / 0.25; d.ringE(WX, WY, R - 10 + q * 6, R - 10 + q * 6, "#ffffff", 0.6 * (1 - q)); }
    } else {
      d.disc(WX, WY, R - 10, "#0b1a3a", 0.6 * bk); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU + t * 0.8, r = R - 14; const ph = (t * 2 + i * 0.3) % 1; d.sparkle(WX + Math.sin(a) * r, WY - Math.cos(a) * r, Math.round(1 + Math.sin(Math.PI * ph) * 2), i % 2 ? "#ffd84a" : "#7af0ff", Math.sin(Math.PI * ph)); }
    }
    // 손가락: 들어와 1시 방향을 누르고(살짝 눌림) → 4시 쪽으로 튕기고 → 오른쪽 위로 빠진다
    if (t > CUT + 0.1 && t < REL + 0.45) {
      const a0 = 0.95, a1 = 2.35, inK = eo((t - CUT - 0.1) / 0.24), outK = clamp((t - REL) / 0.4);
      const a = t < PRESS ? a0 : lerp(a0, a1, ei((t - PRESS) / (REL - PRESS))), tipR = R + 4 - (t > PRESS - 0.06 && t < PRESS + 0.04 ? 1 : 0);
      let tx = WX + Math.sin(a) * tipR, ty = WY - Math.cos(a) * tipR; const dir = -0.55 + (a - a0) * 0.45;
      tx += (1 - inK) * 90 + ei(outK) * 70; ty -= (1 - inK) * 60 + ei(outK) * 90;
      g.save(); g.translate(Math.round(tx), Math.round(ty)); g.rotate(dir); g.drawImage(E.finger, -2, -14); g.restore();
      if (t > PRESS - 0.04 && t < PRESS + 0.1) d.ringE(tx - 2, ty, 4, 4, "#ffffff", 0.6);
    }
    // 꽃가루(맨 앞)
    if (boom) for (let i = 0; i < 46; i++) { const tt = t - BOOM - hs(i + 300) * 0.5; if (tt < 0) continue; const x = hs(i) * W + Math.sin(tt * 5 + i) * 5, y = -6 + tt * (40 + hs(i + 9) * 30), c = ["#ffd84a", "#ff5a8a", "#7af0ff", "#a6ff3a", "#ffffff"][i % 5]; if (y > VH) continue; const fl = Math.floor(tt * 8 + i) % 2; d.R(x, y, fl ? 2 : 1, fl ? 1 : 2, c); }
    if (t > BOOM && t < BOOM + 0.12) d.R(0, 0, W, VH, "#ffffff", 0.5 * (1 - (t - BOOM) / 0.12));
    for (const [t0, , , c] of E.fw) { const tt = t - t0; if (tt > 0 && tt < 0.3) d.R(0, 0, W, VH, c, 0.1 * (1 - tt / 0.3)); }
    d.vignette(0.5);
    // DOM: 날짜 → 2027 (카메라 따라감)
    if (t < STOP + 0.12) { const [x, y] = scr(E, WX, WY + 19); E.T("dt", "12.31", x, y, "ga-date"); }
    else if (t < CUT2) { const [x, y] = scr(E, WX, WY + 19), el = E.T("d2", "01.01", x, y, "ga-date"); if (!el.style.animation) el.style.animation = "gaIn .3s cubic-bezier(.3,1.8,.5,1) both"; }
    if (boom && t < CUT2) { const [x, y] = scr(E, WX, WY - 3); E.T("yr", "2027", x, y, "ga-yr"); }
  },
};

// 컷 A: 창밖 야경 + 동료들 + 모델 "올해 언제 끝나…"
function shotA(E, t) {
  const { W, d } = E, g = E.g;
  E.cam = { z: 1, x: W / 2, y: VH / 2 };
  g.drawImage(E.room, 0, 0);
  for (let i = 0; i < 6; i++) { const x = W * 0.06 + 8 + hs(i + 60) * W * 0.5, y = 70 + hs(i + 61) * 30; if (Math.sin(t * 3 + i * 2) > 0.6) d.R(x, y, 1, 2, "#ffeab0"); }
  // 전구 줄
  for (let i = 0; i < 2; i++) for (let x = 0; x < W; x += 2) { const y = 10 + i * 4 + Math.sin(((x % 96) / 96) * Math.PI) * 9; d.P(x, y, "#2a2a3a"); }
  for (let j = 0; j < 24; j++) { const x = 4 + j * 12, i = j % 2, y = 11 + i * 4 + Math.sin((((x - 0) % 96) / 96) * Math.PI) * 9, c = ["#ff5a6a", "#ffd84a", "#6ad8ff", "#8aff8a"][j % 4], on = Math.sin(t * 5 + j * 1.7) > -0.3; d.R(x - 1, y + 1, 2, 3, on ? c : shade(c, -0.5)); if (on) d.disc(x, y + 2, 4, c, 0.18); }
  // 벽시계: 밤 11시
  const kx = Math.round(W * 0.82), ky = 42; d.disc(kx + 1, ky + 1, 13, "#000", 0.3); d.disc(kx, ky, 13, "#3a3f5a"); d.disc(kx, ky, 11, "#e8e4d8");
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; d.P(kx + Math.sin(a) * 9, ky - Math.cos(a) * 9, "#5a5a6a"); }
  d.line(kx, ky, kx - 3, ky - 5, "#22222a", 1, 2); d.line(kx, ky, kx, ky - 9, "#22222a"); const sa = Math.floor(t * 2) * 0.1; d.line(kx, ky, kx + Math.sin(sa) * 9, ky - Math.cos(sa) * 9, "#d8323a"); d.P(kx, ky, "#d8323a");
  // 동료들: 둘은 마주 보고 수다, 하나는 창밖 구경 · 가운데 칵테일 테이블
  const tx = Math.round(W * 0.215); d.ell(tx, 149, 9, 2, "#000", 0.35); d.R(tx - 1, 126, 2, 23, "#5a5f7a"); d.ell(tx, 148, 6, 1, "#5a5f7a"); d.ell(tx, 125, 11, 2, "#8a90b0"); d.ell(tx, 124, 11, 1, "#b4bad6");
  for (const [gx, c] of [[tx - 5, "#ffcf5a"], [tx + 4, "#ff8aa8"]]) { d.R(gx - 1, 116, 3, 6, c, 0.85); d.R(gx - 1, 116, 3, 1, "#ffffff", 0.7); d.R(gx, 122, 1, 2, "#cfd8ff"); }
  d.ell(W * 0.12, 149, 10, 2, "#000", 0.35); d.chr(E.crowd[0], W * 0.12, 148, { dir: 2, blink: blinkAt(t, 1) });
  d.ell(W * 0.31, 149, 10, 2, "#000", 0.35); d.chr(E.crowd[1], W * 0.31, 148, { dir: 2, flip: true, blink: blinkAt(t, 2) });
  d.ell(W * 0.49, 149, 10, 2, "#000", 0.35); d.chr(E.crowd[2], W * 0.49, 148, { dir: 1 });
  for (let i = 0; i < 3; i++) if (Math.floor(t * 6 + i) % 3 === 0) d.R(W * 0.215 - 4 + i * 4, 92 + (i % 2), 2, 2, "#ffffff", 0.8); // 수다 점점점
  d.ell(W * 0.76, 161, 13, 2, "#000", 0.4);
  d.chr(E.model.style, W * 0.76, 160, { blink: blinkAt(t) || (t > 0.4 && t < 0.62) });
  // 하품 김
  if (t > 0.45 && t < 0.95) { const k = (t - 0.45) / 0.5; d.disc(W * 0.76 + 12 + k * 8, 114 - k * 10, 2 + Math.round(k * 2), "#cfd8ff", 0.35 * (1 - k)); }
  d.vignette(0.45);
  if (t >= 0.12 && t < CUT - 0.03) E.T("q", "올해 언제 끝나…", W * 0.72, 86, "ga-bub");
  else if (t >= CUT - 0.03 && !E.qOut) { E.qOut = 1; E.out("q"); }
}

// 컷 C: 다시 방 — 창밖 불꽃, 다 같이 폴짝, 꽃가루, 시계는 12시
function shotC(E, t) {
  const { W, d } = E, g = E.g, tc = t - CUT2, [wx0, wy0, wx1, wy1] = E.WIN;
  E.cam = { z: 1, x: W / 2, y: VH / 2 };
  g.drawImage(E.room, 0, 0);
  g.save(); g.beginPath(); g.rect(wx0, wy0, wx1 - wx0, wy1 - wy0); g.clip();
  for (const [t0, fx, fy, c, sz] of E.fwC) {
    const tt = t - t0, x0 = wx0 + (wx1 - wx0) * fx;
    if (tt < 0 && tt > -0.3) { const k = 1 + tt / 0.3; d.R(x0, lerp(wy1, fy, eo(k)), 1, 3, "#fff2c8"); d.R(x0, lerp(wy1, fy, eo(k)) + 3, 1, 4, "#ffb84a", 0.5); }
    if (tt < 0 || tt > 1.2) continue;
    if (tt < 0.1) { d.disc(x0, fy, Math.round(6 - tt * 40), "#ffffff", 0.9); d.R(wx0, wy0, wx1 - wx0, wy1 - wy0, c, 0.12 * (1 - tt / 0.1)); }
    for (let i = 0; i < 30; i++) { const a = (i / 30) * Math.PI * 2 + t0 * 3, v = sz * (1 + (i % 2) * 0.25), r = v * eo(tt / 0.7); for (let j = 0; j < 3; j++) { const rr = Math.max(0, r - j * 3), x = x0 + Math.cos(a) * rr, y = fy + Math.sin(a) * rr + 14 * tt * tt; d.R(x, y, j ? 1 : 2, j ? 1 : 2, j ? mix(c, "#ffffff", 0.45) : c, (1 - tt / 1.2) * (1 - j * 0.3)); } }
  }
  g.restore();
  g.drawImage(E.city, 0, 0);
  // 방이 불꽃빛으로 물든다
  for (const [t0, , , c] of E.fwC) { const tt = t - t0; if (tt > 0 && tt < 0.35) d.R(0, 0, W, VH, c, 0.08 * (1 - tt / 0.35)); }
  // 전구
  for (let i = 0; i < 2; i++) for (let x = 0; x < W; x += 2) { const y = 10 + i * 4 + Math.sin(((x % 96) / 96) * Math.PI) * 9; d.P(x, y, "#2a2a3a"); }
  for (let j = 0; j < 24; j++) { const x = 4 + j * 12, i = j % 2, y = 11 + i * 4 + Math.sin(((x % 96) / 96) * Math.PI) * 9, c = ["#ff5a6a", "#ffd84a", "#6ad8ff", "#8aff8a"][j % 4]; d.R(x - 1, y + 1, 2, 3, c); d.disc(x, y + 2, 4, c, 0.22); }
  // 벽시계 12시
  const kx = Math.round(W * 0.82), ky = 42; d.disc(kx + 1, ky + 1, 13, "#000", 0.3); d.disc(kx, ky, 13, "#3a3f5a"); d.disc(kx, ky, 11, "#e8e4d8"); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; d.P(kx + Math.sin(a) * 9, ky - Math.cos(a) * 9, "#5a5a6a"); } d.line(kx, ky, kx, ky - 6, "#22222a", 1, 2); d.line(kx, ky, kx, ky - 9, "#22222a"); d.P(kx, ky, "#d8323a");
  // 다 같이 폴짝
  const who = [[0.12, E.crowd[0], 0], [0.3, E.crowd[1], 1.3], [0.48, E.crowd[2], 2.2]];
  for (const [fx, st, ph] of who) { const j = Math.abs(Math.sin(tc * 8 + ph)) * 8; d.ell(W * fx, 149, Math.round(10 - j * 0.5), 2, "#000", 0.35); d.chr(st, W * fx, 148 - j, { blink: j > 5 }); }
  const mj = Math.abs(Math.sin(tc * 8 + 0.6)) * 9; d.ell(W * 0.76, 161, Math.round(13 - mj * 0.6), 2, "#000", 0.4); d.chr(E.model.style, W * 0.76, 160 - mj, { blink: mj > 6 });
  // 꽃가루
  for (let i = 0; i < 60; i++) { const tt = tc + 0.6 - hs(i + 300) * 0.6; if (tt < 0) continue; const x = hs(i) * W + Math.sin(tt * 5 + i) * 6, y = -6 + tt * (50 + hs(i + 9) * 40), c = ["#ffd84a", "#ff5a8a", "#7af0ff", "#a6ff3a", "#ffffff"][i % 5]; if (y > VH) continue; const fl = Math.floor(tt * 8 + i) % 2; d.R(x, y, fl ? 3 : 1, fl ? 1 : 3, c); }
  d.vignette(0.4);
  if (tc > 0.12) E.T("wow", "벌써 새해?!", W * 0.3, 86, "ga-bub");
}
