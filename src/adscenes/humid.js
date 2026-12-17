//  3 코드나인 무선 듀얼 스윙 가습기: ① 사막이 된 회의실(갈라진 벽·모래 둔덕·창밖 선인장·아지랑이), 음악도 없이 바람과 서부극 기타 한 줄,
//  회전초가 굴러와 가습기에 툭 부딪히고, 옆자리는 졸고, 모델은 "콜록… 목이 바삭바삭" → ② 딸깍, 고개를 좌우로 흔들며 두 줄 미스트(음악 시작)
//  → ③ 벽이 시원한 색으로 젖고 모래가 사라지고, 화분이 일어서 꽃을 피우고, 회전초에 새싹, 무지개 "촉촉~" (화면 속 회의 그래프만 여전히 바싹 평평)
import { VH, clamp, lerp, eo, ei, blinkAt, shade, mix, tools } from "../adkit.js";

const hs = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const eio = (k) => { k = clamp(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
function layer(w, h, fn) { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); x.imageSmoothingEnabled = false; fn(tools(x, w), x); return c; }
function scr(E, x, y) { const c = E.cam, z = Math.max(1, c.z || 1); if (z <= 1.001) return [x, y]; const hw = E.W / 2 / z, hh = VH / 2 / z, cx = clamp(c.x, hw, E.W - hw), cy = clamp(c.y, hh, VH - hh); return [(x - cx) * z + E.W / 2, (y - cy) * z + VH / 2]; }

const TT = 136, ON = 1.38, PY = 112; // 테이블 윗면 · 켜는 순간 · 고개 회전축 높이
const ROLL = 1.02; // 회전초가 가습기에 닿는 순간
// 고개 각도: 켜기 전엔 제품 사진처럼 오른쪽으로 살짝 기울어 있고(회전초에 부딪히면 흔들), 켜지면 좌우로 스윙
function headA(t) {
  if (t < ON) { const b = t > ROLL ? Math.sin((t - ROLL) * 26) * 0.09 * Math.exp(-(t - ROLL) * 5) : 0; return 0.32 + b; }
  const k = t - ON, w = (Math.PI * 2) / 1.7, amp = lerp(0.32, 0.5, clamp(k / 0.6)); return amp * Math.cos(w * k);
}

export default {
  dur: 4.7, copy: "건조한 건\n회의 하나로 충분합니다.", bed: "chill", tint: "#2b5a7a",
  init(E) {
    const { W } = E; E.HX = Math.round(W * 0.5); E.MX = Math.round(W * 0.83); E.CX = Math.round(W * 0.24);
    // ── 배경 두 벌: 사막(마름) / 촉촉(젖음) → 습도에 따라 겹쳐 바꾼다
    const room = (wet) => layer(W, VH, (d) => {
      const w0 = wet ? "#d3eaee" : "#f0b46a", w1 = wet ? "#a6d2dc" : "#d2843e";
      for (let y = 0; y < TT; y++) d.R(0, y, W, 1, mix(w0, w1, y / TT));
      d.R(0, 0, W, 6, wet ? "#b8dce4" : "#c87a3a"); d.R(0, 6, W, 1, wet ? "#e8f6f8" : "#f6c88a");
      // 창(블라인드) + 바깥
      const wx = Math.round(W * 0.58), ww = Math.round(W * 0.32), wy = 14, wh = 58;
      d.R(wx - 3, wy - 3, ww + 6, wh + 6, wet ? "#f2f8fa" : "#f6dcb0");
      for (let y = wy; y < wy + wh; y++) d.R(wx, y, ww, 1, wet ? mix("#7ac4f0", "#cdeefc", (y - wy) / wh) : mix("#fff6d0", "#ffd890", (y - wy) / wh));
      if (wet) { for (let i = 0; i < 3; i++) { const cx = wx + 14 + i * 30, cy = wy + 12 + (i % 2) * 8; d.ell(cx, cy, 10, 3, "#ffffff"); d.ell(cx + 4, cy - 2, 6, 3, "#ffffff"); } for (let x = wx; x < wx + ww; x += 7) d.ell(x + 3, wy + wh - 6 - Math.round(hs(x) * 6), 6, 7, hs(x + 1) < 0.5 ? "#4aa85a" : "#3a9a4a"); d.R(wx, wy + wh - 4, ww, 4, "#5ab86a"); }
      else { d.disc(wx + ww - 18, wy + 16, 9, "#fffbe8"); d.disc(wx + ww - 18, wy + 16, 12, "#fff2b0", 0.5); for (let x = wx; x < wx + ww; x++) { const y = wy + wh - 10 + Math.round(Math.sin(x * 0.08) * 3); d.R(x, y, 1, wy + wh - y, "#e8b060"); } const cx = wx + 20; d.R(cx, wy + wh - 24, 4, 16, "#4a8a3a"); d.R(cx - 5, wy + wh - 20, 4, 3, "#4a8a3a"); d.R(cx - 5, wy + wh - 26, 3, 7, "#4a8a3a"); d.R(cx + 5, wy + wh - 18, 4, 3, "#4a8a3a"); d.R(cx + 6, wy + wh - 24, 3, 7, "#4a8a3a"); }
      for (let y = wy + 2; y < wy + wh * 0.42; y += 4) { d.R(wx, y, ww, 2, wet ? "#f4fafc" : "#fbe8c4"); d.R(wx, y + 2, ww, 1, wet ? "#c8dfe6" : "#e0b880"); }
      d.R(wx + Math.round(ww / 2) - 1, wy, 2, wh, wet ? "#f2f8fa" : "#f6dcb0");
      if (wet) for (let i = 0; i < 18; i++) { const x = wx + 2 + hs(i + 70) * (ww - 4), y = wy + wh * 0.45 + hs(i + 71) * (wh * 0.5); d.R(x, y, 1, 2, "#ffffff", 0.7); }
      // 회의 화면: 그래프는 늘 바싹 평평
      const sx = Math.round(W * 0.07), sw = Math.round(W * 0.38), sy = 16, sh = 46;
      d.R(sx - 2, sy - 2, sw + 4, sh + 4, "#3a3a44"); d.R(sx, sy, sw, sh, wet ? "#f4f6f8" : "#f4e4c4"); d.R(sx, sy, sw, 6, wet ? "#4a7fd4" : "#c07a40"); d.R(sx + 3, sy + 2, 18, 2, "#ffffff");
      d.R(sx + 6, sy + 10, 1, sh - 16, "#8a8a96"); d.R(sx + 6, sy + sh - 7, sw - 12, 1, "#8a8a96");
      for (let x = 0; x < sw - 16; x++) d.P(sx + 8 + x, sy + sh - 14 + (x % 19 === 7 ? -1 : 0), "#d84a3a");
      for (let i = 0; i < 3; i++) d.R(sx + sw - 30, sy + 12 + i * 5, 22 - i * 5, 2, "#b0b0bc");
      // 갈라진 벽(마름) / 물방울 맺힌 벽(젖음)
      if (!wet) for (let i = 0; i < 9; i++) { let x = 10 + hs(i) * (W - 20), y = 70 + hs(i + 9) * 50; for (let k = 0; k < 7; k++) { const nx = x + 3 + hs(i * 7 + k) * 5, ny = y + (hs(i * 3 + k) - 0.5) * 7; d.line(x, y, nx, ny, "#9a5a28", 0.8); if (k === 3) d.line(nx, ny, nx + 3, ny + 5, "#9a5a28", 0.6); x = nx; y = ny; } }
      else for (let i = 0; i < 24; i++) { const x = hs(i + 30) * W, y = 70 + hs(i + 31) * 55; d.R(x, y, 1, 2, "#ffffff", 0.55); d.P(x, y + 2, "#8ac0cc", 0.6); }
      // 모래 둔덕(마름) / 바닥 몰딩(젖음)
      if (!wet) { for (let x = 0; x < W; x++) { const h = 10 + Math.round(Math.sin(x * 0.03) * 5 + Math.sin(x * 0.11) * 2); d.R(x, TT - h, 1, h, "#e8c07a"); d.P(x, TT - h, "#f6d898"); } }
      else d.R(0, TT - 4, W, 4, "#88b8c4");
      // 테이블(긴 회의 탁자) + 바닥
      d.R(0, TT, W, 6, wet ? "#8a6a4e" : "#9a6a3e"); d.R(0, TT, W, 1, wet ? "#b08a66" : "#c08a52");
      d.R(0, TT + 6, W, 18, wet ? "#5e4632" : "#6a4426"); d.R(0, TT + 6, W, 1, "#3a2a1a"); for (let i = 0; i < 14; i++) d.R(hs(i + 140) * W, TT + 9 + hs(i + 141) * 12, 14 + hs(i + 142) * 24, 1, wet ? "#6a523c" : "#7a5030"); d.R(0, TT + 23, W, 1, "#2a1e12");
      d.R(0, TT + 24, W, VH - TT - 24, wet ? "#6f8494" : "#c89858"); for (let i = 0; i < 60; i++) d.P(hs(i + 160) * W, TT + 25 + hs(i + 161) * 20, wet ? "#7e93a2" : "#b88848");
      for (let x = Math.round(W * 0.1); x < W; x += Math.round(W * 0.27)) { d.R(x, TT + 24, 6, VH - TT - 24, wet ? "#4a3a2a" : "#5a3a1e"); d.R(x, TT + 24, 1, VH - TT - 24, wet ? "#6a5440" : "#7a5030"); }
      if (!wet) for (let i = 0; i < 30; i++) d.R(hs(i + 120) * W, TT + 26 + hs(i + 121) * 24, 2, 1, "#e8c07a");
    });
    E.dry = room(false); E.wet = room(true);
    // ── 가습기 머리(회전 안 한 모양: 회전축 = (14, 42))
    E.head = layer(28, 56, (d) => {
      const x0 = 4, w = 20, top = 8, bot = 52;
      d.rr(x0 - 1, top - 1, w + 2, bot - top + 2, 5, "#9aa0aa");
      d.rr(x0, top, w, bot - top, 5, "#f7f7f9");
      d.R(x0 + w - 5, top + 6, 4, 26, "#dcdee4"); d.R(x0 + w - 2, top + 6, 1, 26, "#c8ccd4"); d.R(x0 + 3, top + 6, 2, 26, "#ffffff");
      // 아래쪽 물통(투명): 물 + 심지
      d.rr(x0 + 1, top + 30, w - 2, bot - top - 31, 4, "#cfe9f4"); d.R(x0 + 2, top + 34, w - 4, bot - top - 37, "#a9d8ee"); d.R(x0 + 2, top + 34, w - 4, 1, "#e6f6fc"); d.R(x0 + 9, top + 6, 2, bot - top - 9, "#ffffff", 0.75); d.R(x0 + 3, top + 31, 1, 14, "#ffffff", 0.8);
      d.R(x0, top + 29, w, 1, "#b8c0cc");
      // 위 캡(샴페인 골드) + 분사구 두 개
      d.rr(x0, top - 2, w, 8, 3, "#e2c19e"); d.R(x0 + 1, top - 1, w - 2, 1, "#f4dec4"); d.R(x0, top + 5, w, 1, "#b89272");
      d.ell(x0 + 5, top, 2, 1, "#3a3036"); d.ell(x0 + 14, top, 2, 1, "#3a3036");
    });
    // ── 소리: 사막은 음악 없이 바람 + 서부 기타 한 줄 → 딸깍과 함께 음악
    E.at(0.02, () => E.bedDuck(true));
    E.at(0.05, () => { E.fx.noise({ dur: 1.3, vol: 0.14, type: "lowpass", f: 500, f2: 900 }); E.fx.tone({ f: 196, f2: 186, dur: 0.9, vol: 0.09, type: "sawtooth", cut: 1400, a: 0.002 }); E.fx.tone({ f: 294, f2: 280, t: 0.05, dur: 0.7, vol: 0.05, type: "sawtooth", cut: 1600, a: 0.002 }); });
    [0.32, 0.6, 0.84].forEach((s, i) => E.at(s, () => E.fx.noise({ dur: 0.08, vol: 0.12 - i * 0.02, type: "lowpass", f: 400 })));
    E.at(ROLL, () => E.fx.tone({ f: 620, f2: 420, dur: 0.07, vol: 0.14, type: "triangle" }));
    [0.5, 0.72].forEach((s) => E.at(s, () => { E.fx.noise({ dur: 0.13, vol: 0.22, f: 650, q: 1.4 }); E.fx.tone({ f: 170, f2: 120, dur: 0.1, vol: 0.08, type: "square", cut: 700 }); }));
    E.at(ON, () => { E.fx.click(); E.fx.tone({ f: 660, f2: 990, dur: 0.15, vol: 0.12, type: "triangle" }); E.fx.mist(3); E.bedDuck(false); });
    [2.35, 2.5, 2.95].forEach((s, i) => E.at(s, () => { E.fx.tone({ f: 2400 + i * 300, f2: 3300 + i * 200, dur: 0.07, vol: 0.06, type: "triangle" }); E.fx.tone({ f: 2900, f2: 2500, t: 0.08, dur: 0.06, vol: 0.05, type: "triangle" }); }));
    E.at(3.05, () => E.fx.chime());
    E.at(3.5, () => E.fx.tone({ f: 880, f2: 1320, dur: 0.12, vol: 0.08, type: "triangle" }));
    E.at(0.4, () => E.T("zz", "Z", E.CX + 12, 100, "ga-z")); E.at(1.5, () => E.T("zz2", "Z", E.CX + 12, 100, "ga-z"));
  },
  draw(E, t) {
    const { W, d, HX, MX, CX } = E, g = E.g;
    const h = eio((t - 1.6) / 1.6); // 습도
    const ck = eio((t - ON) / 2.0); E.cam = { z: 1 + 0.11 * ck, x: lerp(W / 2, HX, ck), y: lerp(VH / 2, 100, ck) };
    g.drawImage(E.dry, 0, 0); if (h > 0) { g.globalAlpha = h; g.drawImage(E.wet, 0, 0); g.globalAlpha = 1; }
    // 창빛(마름: 뜨겁고 강함 → 젖음: 부드럽고 시원)
    const wx = W * 0.58, ww = W * 0.32;
    d.poly([[wx, 14], [wx + ww, 14], [wx + ww - 30, TT], [wx - 70, TT]], h < 0.5 ? "#fff4c0" : "#eefaff", lerp(0.16, 0.07, h));
    // 아지랑이(마름)
    if (h < 1) for (let i = 0; i < 6; i++) { const y = TT - 6 - ((t * 14 + i * 17) % 90), x0 = hs(i + 200) * W * 0.8; for (let x = 0; x < 40; x++) d.P(x0 + x, y + Math.round(Math.sin(x * 0.35 + t * 6 + i) * 1.2), "#fff2d0", 0.35 * (1 - h)); }
    // ── 화분(테이블 왼쪽 끝): 시들어 늘어졌다가 → 일어서서 꽃
    const px = Math.round(W * 0.07), up = eo((t - 2.0) / 1.0), leaf = mix("#9a7a3a", "#3aa84a", up), leaf2 = mix("#7a5a2a", "#2a8a3a", up);
    d.ell(px, TT, 9, 2, "#000", 0.2); d.rr(px - 7, TT - 12, 14, 12, 2, "#b8573a"); d.R(px - 8, TT - 13, 16, 3, "#c8673a"); d.R(px - 6, TT - 9, 2, 7, "#d07a4a");
    for (const [s, len, ph] of [[-1, 18, 0], [1, 22, 1], [0, 26, 2], [-1, 14, 3], [1, 15, 4]]) {
      let x = px, y = TT - 13; const droop = 1 - up;
      for (let k = 0; k < len; k++) { const kk = k / len; x += s * (0.35 + droop * kk * 0.9) + Math.sin(t * 2 + ph) * 0.05 * up; y -= 1 - droop * kk * 1.6; d.R(x, y, 2, 1, k % 4 < 2 ? leaf : leaf2); }
      d.ell(Math.round(x), Math.round(y), 3, 2, leaf);
      if (ph === 2 && up > 0.6) { const b = eo((t - 3.2) / 0.3); if (b > 0) { for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; d.disc(Math.round(x + Math.cos(a) * 3 * b), Math.round(y - 3 + Math.sin(a) * 3 * b), Math.max(1, Math.round(2 * b)), "#ff8ab0"); } d.disc(Math.round(x), Math.round(y - 3), 1, "#ffd84a"); } }
    }
    // ── 옆자리 동료(졸다가 깬다) + 모델(콜록 → 촉촉)
    const cough = (t > 0.5 && t < 0.62) || (t > 0.72 && t < 0.84);
    d.chr(E.crowd[0], CX, 158, { blink: t < 2.6 || blinkAt(t, 3), rot: t < 2.6 ? Math.sin(t * 2.4) * 0.05 + 0.08 : 0 });
    d.chr(E.model.style, MX, 158 + (cough ? 1 : 0), { blink: (t > 0.3 && t < ON) || (t > 3.35 && t < 4.2) || blinkAt(t), flip: true });
    if (t > 0.35 && t < 1.0) { const k = (t - 0.35) / 0.65, x = MX - 12, y = 110 + k * 6; d.R(x, y + 1, 3, 3, "#8fd0ff", 1 - k * 0.3); d.P(x + 1, y, "#8fd0ff"); d.P(x, y + 1, "#ffffff"); }
    for (const c0 of [0.5, 0.72]) { const k = (t - c0) / 0.45; if (k > 0 && k < 1) for (let i = 0; i < 3; i++) d.disc(MX - 12 - k * 14 - i * 3, 116 - k * 4 + i, 1 + Math.round(k * 2), "#e0b070", 0.6 * (1 - k)); }
    // 테이블 앞면은 배경에 있음 → 사람 하반신을 가리도록 다시 덮는다
    g.save(); g.beginPath(); g.rect(0, TT, W, VH - TT); g.clip(); g.drawImage(E.dry, 0, 0); if (h > 0) { g.globalAlpha = h; g.drawImage(E.wet, 0, 0); g.globalAlpha = 1; } g.restore();
    // 테이블 위 모래(마름 → 사라짐)
    if (h < 1) for (let i = 0; i < 3; i++) d.ell(Math.round(W * (0.28 + i * 0.3)), TT, 14 - i * 3, 2, "#e8c07a", 1 - h);
    // ── 회전초: 굴러와서 가습기 받침에 툭 → (촉촉해지면) 초록으로 물들고 새싹·꽃
    const rk = clamp(t / ROLL), rx = lerp(-14, HX - 21, eo(rk)), ry = TT - 7 - Math.abs(Math.sin(rk * Math.PI * 3)) * 9 * (1 - rk), rot = rx * 0.14, tc = mix("#a07a44", "#5aa84a", eo((t - 2.6) / 0.6));
    d.ell(rx, TT, 6, 1, "#000", 0.2);
    for (let k = 0; k < 6; k++) { const a = rot + k * 0.52; d.line(rx - Math.cos(a) * 7, ry - Math.sin(a) * 7, rx + Math.cos(a) * 7, ry + Math.sin(a) * 7, k % 2 ? tc : shade(tc, -0.2)); }
    d.ringE(rx, ry, 6, 6, shade(tc, -0.1)); d.ringE(rx, ry, 3, 3, tc);
    if (t > 3.0) { const b = eo((t - 3.0) / 0.3); d.R(rx, ry - 7 - Math.round(4 * b), 1, Math.round(4 * b), "#3aa84a"); d.ell(rx - 2, ry - 10, Math.round(2 * b), 1, "#6ad05a"); if (b > 0.7) { d.disc(rx + 1, ry - 12, 2, "#ffd0e0"); d.P(rx + 1, ry - 12, "#ffd84a"); } }
    for (const bt of [0.32, 0.6, 0.84]) { const k = (t - bt) / 0.35; if (k > 0 && k < 1) for (const s of [-1, 1]) d.disc(lerp(-14, HX - 21, eo(clamp(bt / ROLL))) + s * (4 + k * 8), TT - 2 - k * 3, 1 + Math.round(k * 2), "#e8c890", 0.6 * (1 - k)); }
    // ── 가습기: 받침 + U자 거치대 + 기울어지는 머리 + 두 줄 미스트
    const a = headA(t), on = t >= ON, lit = on ? 0.6 + 0.4 * Math.sin(t * 3) : 0;
    d.ell(HX, TT + 1, 17, 3, "#000", 0.25);
    d.ell(HX, TT - 1, 13, 3, "#d4d6dc"); d.ell(HX, TT - 2, 13, 3, "#f6f6f8"); d.R(HX - 12, TT - 2, 24, 1, "#ffffff");
    if (on) { d.R(HX - 2, TT, 4, 1, "#6ad8ff"); d.ell(HX, TT, 6, 2, "#6ad8ff", 0.25 * lit); }
    if (t > ON && t < ON + 0.3) { const k = (t - ON) / 0.3; d.ringE(HX, TT - 1, 4 + k * 16, 1 + k * 4, "#bff0ff", 0.8 * (1 - k)); }
    d.R(HX - 1, TT - 10, 3, 8, "#eceef2"); d.R(HX + 1, TT - 10, 1, 8, "#c8ccd4");
    for (const s of [-1, 1]) { d.line(HX, TT - 9, HX + s * 13, TT - 13, "#eceef2", 1, 3); d.line(HX + s * 13, TT - 13, HX + s * 13, PY, "#eceef2", 1, 3); d.R(HX + s * 13 + (s > 0 ? 1 : -1), PY, 1, TT - 13 - PY, s > 0 ? "#c8ccd4" : "#ffffff"); }
    g.save(); g.translate(HX, PY); g.rotate(a); g.drawImage(E.head, -14, -42); g.restore();
    for (const s of [-1, 1]) { d.disc(HX + s * 13, PY, 2, "#f6f6f8"); d.P(HX + s * 13, PY, "#b8bcc6"); }
    // 물통 속 기포(켜진 뒤)
    if (on) for (let i = 0; i < 4; i++) { const ph = (t * 1.2 + i * 0.27) % 1, lx = -6 + i * 4, ly = 4 - ph * 10; d.P(HX + Math.cos(a) * lx - Math.sin(a) * ly, PY + Math.sin(a) * lx + Math.cos(a) * ly, "#ffffff", 0.8); }
    // 미스트: 태어난 순간의 고개 방향으로 뿜어져 → 위로 퍼지며 흐려진다(휘어진 두 줄기)
    if (on) for (const nx of [-5, 4]) for (let i = 0; i < 44; i++) {
      const L = 1.6, age = ((t - ON) / L + i / 44) % 1, born = t - age * L; if (born < ON) continue;
      const ab0 = headA(born), ab = ab0 + (nx < 0 ? -0.16 : 0.16), dx = Math.sin(ab), dy = -Math.cos(ab), ox = HX + Math.cos(ab0) * nx - Math.sin(ab0) * -36, oy = PY + Math.sin(ab0) * nx + Math.cos(ab0) * -36;
      const dist = 58 * (1 - Math.pow(1 - age, 2)), x = Math.round(ox + dx * dist + Math.sin(age * 7 + i) * 3 * age), y = Math.round(oy + dy * dist - 16 * age * age), r = 1 + Math.round(age * 8);
      const al = (1 - age) * clamp((t - ON) / 0.2);
      d.disc(x, y + 1, r + 1, "#8cbfd6", 0.2 * al); d.disc(x, y, r, "#ffffff", 0.34 * al); if (r > 2) d.disc(x - 1, y - 1, r - 2, "#ffffff", 0.24 * al);
    }
    // 무지개(미스트 속)
    const rb = clamp((t - 2.95) / 0.5);
    if (rb > 0) ["#ff8a8a", "#ffbe6a", "#fff08a", "#9ae08a", "#8ac8ff", "#b89aff"].forEach((c, i) => { const r = 40 - i * 2, a1 = Math.PI * 1.5 + Math.PI * rb; d.arc(HX, PY - 26, r, 2, Math.PI * 1.5, Math.min(Math.PI * 2, a1), c); if (a1 > Math.PI * 2) d.arc(HX, PY - 26, r, 2, 0, a1 - Math.PI * 2, c); });
    // 공기 중 반짝이는 물방울(젖은 뒤)
    if (h > 0.3) for (let i = 0; i < 12; i++) { const ph = (t * 0.5 + hs(i + 300)) % 1, x = hs(i + 310) * W, y = 20 + hs(i + 320) * 100 - ph * 10; d.sparkle(x, y, Math.round(Math.sin(Math.PI * ph) * 2), "#ffffff", Math.sin(Math.PI * ph) * (h - 0.3)); }
    d.vignette(lerp(0.42, 0.28, h), h < 0.5 ? "60,25,0" : "0,20,40");
    // 말풍선
    if (t > 0.42 && t < 1.32) E.T("kk", "콜록… 목이 바삭바삭", MX - 30, 90, "ga-bub"); else if (t >= 1.32 && !E.o1) { E.o1 = 1; E.out("kk"); }
    if (t > 3.35) { const [x, y] = scr(E, MX - 14, 92); E.T("ok", "촉촉~", x, y, "ga-bub"); }
  },
};
