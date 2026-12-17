// 10 춘식이 노랑별 쿠션: 자정 야근(모니터 불빛만) → 꾸벅(한 번은 버팀!) → 창밖 별똥별 → 이마가 키보드로 떨어지는 순간
//    별 쿠션이 날아와 머리 밑으로 쏙 → 모니터는 절전, 방에는 별빛만 남고 Zzz
import { VH, clamp, lerp, eo, ei, blinkAt, mix, prodImg } from "../adkit.js";

const SC = 3; // 캐릭터 배율(가까운 컷)

// ---------- 이 장면 전용 도구 ----------
// 카메라가 당겨졌을 때 캔버스 좌표 → 화면 좌표(DOM 글자 위치)
function scr(E, x, y) { const c = E.cam, z = Math.max(1, c.z || 1), W = E.W; if (z <= 1.001) return [x, y]; const hw = W / 2 / z, hh = VH / 2 / z, cx = clamp(c.x, hw, W - hw), cy = clamp(c.y, hh, VH - hh); return [(x - cx) * z + W / 2, (y - cy) * z + VH / 2]; }
// 픽셀 타원(행 단위 사각형) 경로
function rows(c, cx, cy, rx, ry) { cx = Math.round(cx); cy = Math.round(cy); rx = Math.max(1, Math.round(rx)); ry = Math.max(1, Math.round(ry)); for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry)))); c.rect(cx - w, cy + y, w * 2 + 1, 1); } }
// 조명: 화면 전체를 어둡게 덮고(amb) 광원마다 계단식 타원으로 구멍을 낸 뒤, 광원 색을 살짝 더한다(디더 없이 픽셀 단계)
function light(E, amb, ambA, ls) {
  const { W } = E, G = E.g; let L = E._lc; if (!L) { L = E._lc = document.createElement("canvas"); L.width = W; L.height = VH; }
  const c = L.getContext("2d");
  c.globalCompositeOperation = "source-over"; c.globalAlpha = 1; c.clearRect(0, 0, W, VH); c.fillStyle = amb; c.globalAlpha = ambA; c.fillRect(0, 0, W, VH);
  c.globalCompositeOperation = "destination-out"; c.fillStyle = "#000";
  for (const l of ls) { if (!(l.k > 0.01)) continue; const n = l.n || 4, al = 1 - Math.pow(1 - Math.min(0.98, l.k), 1 / n); for (let i = 0; i < n; i++) { const f = 1 - i / n; c.globalAlpha = al; c.beginPath(); rows(c, l.x, l.y, l.rx * f, l.ry * f); c.fill(); } }
  c.globalCompositeOperation = "source-over"; c.globalAlpha = 1;
  G.drawImage(L, 0, 0);
  G.globalCompositeOperation = "screen";
  for (const l of ls) { if (!l.c || !(l.ca > 0.005)) continue; const n = l.n || 4; G.fillStyle = l.c; for (let i = 1; i < n; i++) { const f = 1 - i / n; G.globalAlpha = l.ca / n; G.beginPath(); rows(G, l.x, l.y, l.rx * f, l.ry * f); G.fill(); } }
  G.globalCompositeOperation = "source-over"; G.globalAlpha = 1;
}
// 세로 계단 그라데이션
function band(d, x, y0, y1, w, c0, c1, n) { for (let i = 0; i < n; i++) { const a = Math.round(y0 + ((y1 - y0) * i) / n), b = Math.round(y0 + ((y1 - y0) * (i + 1)) / n); d.R(x, a, w, b - a, mix(c0, c1, n > 1 ? i / (n - 1) : 0)); } }
// 실제 상품 스프라이트(별 쿠션): 아래 가운데 기준 · 찌그러짐 sx/sy · 회전(가운데 기준)
function cushion(E, x, bottom, sx = 1, sy = 1, rot = 0) { const P = prodImg("star", "s"); if (!P) return; const g = E.g; g.save(); g.translate(Math.round(x), Math.round(bottom - (P.h * sy) / 2)); if (rot) g.rotate(rot); g.scale(sx, sy); g.drawImage(P.im, -Math.round(P.w / 2), -Math.round(P.h / 2)); g.restore(); }
// 머리 기울기(라디안): 꾸벅 → 번쩍 → 다시 스르르 → 털썩(쿠션) → 숨쉬기
function lean(t) {
  if (t < 0.45) return 0;
  if (t < 0.8) return 0.2 * ei((t - 0.45) / 0.35);
  if (t < 0.86) return lerp(0.2, -0.07, eo((t - 0.8) / 0.06));
  if (t < 1.08) return lerp(-0.07, 0, eo((t - 0.86) / 0.22));
  if (t < 1.25) return 0;
  if (t < 1.72) return 0.24 * eo((t - 1.25) / 0.47);
  if (t < 1.95) return lerp(0.24, 0.54, ei((t - 1.72) / 0.23));
  const k = t - 1.95; return 0.5 + 0.04 * Math.exp(-k * 8) * Math.cos(k * 26) + (t > 2.3 ? 0.012 * Math.sin((t - 2.3) * 2.4) : 0);
}
const EX = ["#", "#", "#", "#", ".", "#"];

export default {
  dur: 4.6, copy: "오늘 밤은\n별 베고 주무세요.", bed: "cute", tint: "#2c3274",
  init(E) {
    const { W } = E;
    E.DY = 138; E.CX = Math.round(W * 0.36); E.F = 160; E.PV = E.F - 8 * SC; E.SX = E.CX + 33; E.MX = Math.round(W * 0.8);
    E.win = { x: Math.round(W * 0.04), y: 18, w: Math.round(W * 0.25), h: 80 };
    // 창밖 도시(한 번만 그려 둔다) + 불 켜진 창(몇 개는 밤이 깊어지며 꺼진다)
    let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const wn = E.win, sky = document.createElement("canvas"); sky.width = wn.w; sky.height = wn.h; const sg = sky.getContext("2d");
    const band2 = (y0, y1, c0, c1, n) => { for (let i = 0; i < n; i++) { const a = Math.round(y0 + ((y1 - y0) * i) / n), b = Math.round(y0 + ((y1 - y0) * (i + 1)) / n); sg.fillStyle = mix(c0, c1, i / (n - 1)); sg.fillRect(0, a, wn.w, b - a); } };
    band2(0, wn.h, "#060820", "#1c2258", 7);
    E.lit = [];
    for (const [base, col, hmin, hmax] of [[wn.h - 4, "#141a46", 18, 34], [wn.h, "#0c0f2c", 10, 24]]) {
      for (let x = -2; x < wn.w; ) {
        const bw = 6 + Math.floor(rnd() * 8), bh = hmin + Math.floor(rnd() * (hmax - hmin));
        sg.fillStyle = col; sg.fillRect(x, base - bh, bw, bh);
        if (col === "#0c0f2c" && rnd() < 0.5) sg.fillRect(x + Math.floor(bw / 2), base - bh - 4, 1, 4); // 안테나
        for (let yy = base - bh + 3; yy < base - 2; yy += 4) for (let xx = x + 1; xx < x + bw - 1; xx += 3) if (rnd() < 0.3) E.lit.push({ x: wn.x + xx, y: wn.y + yy, c: rnd() < 0.8 ? "#ffd98a" : "#9fc4ff", off: rnd() < 0.35 ? 0.6 + rnd() * 3.6 : 99 });
        x += bw + (rnd() < 0.3 ? 2 : 0);
      }
    }
    E.sky = sky;
    E.stars = Array.from({ length: 14 }, () => ({ x: wn.x + 2 + Math.floor(rnd() * (wn.w - 4)), y: wn.y + 2 + Math.floor(rnd() * 34), p: rnd() * 6 }));
    E.dust = Array.from({ length: 10 }, () => ({ x: rnd(), y: rnd(), p: rnd() * 6 }));

    // 소리·글자
    E.at(0.05, () => E.fx.typing(1.0));
    E.T("ty", "타닥타닥…", E.CX + 46, 70, "ga-cap"); E.at(0.72, () => E.out("ty"));
    E.at(0.82, () => { E.fx.blip(); E.fx.tone({ f: 880, f2: 1320, dur: 0.08, vol: 0.08, type: "square", cut: 3000 }); });
    E.at(1.0, () => { E.fx.tone({ f: 2600, f2: 3900, dur: 0.4, vol: 0.06 }); E.fx.tone({ f: 3900, f2: 5200, t: 0.1, dur: 0.3, vol: 0.03 }); });
    E.at(1.3, () => E.T("kb", "꾸벅…", E.CX - 6, 74, "ga-cap")); E.at(1.85, () => E.out("kb"));
    E.at(1.45, () => { E.fx.whoosh(); [0, 0.07, 0.14, 0.21].forEach((d, i) => E.fx.tone({ f: 1760 + i * 440, t: d, dur: 0.18, vol: 0.05 })); });
    E.at(1.88, () => E.fx.plop());
    E.at(1.95, () => {
      E.fx.noise({ dur: 0.2, vol: 0.3, type: "lowpass", f: 700 }); E.fx.tone({ f: 240, f2: 140, dur: 0.16, vol: 0.22 });
      for (let k = 0; k < 12; k++) { const a = -Math.PI * (0.1 + 0.8 * Math.random()); E.parts.push({ x: E.SX - 6 + (Math.random() - 0.5) * 30, y: E.DY - 30, vx: Math.cos(a) * (30 + Math.random() * 40), vy: Math.sin(a) * (30 + Math.random() * 40), g: 60, l: 0.5 + Math.random() * 0.4, kind: k % 3 ? undefined : "spark", c: k % 2 ? "#fff3b0" : "#ffffff" }); }
    });
    E.at(2.15, () => E.fx.lullaby());
    E.at(2.6, () => { E.fx.click(); E.fx.tone({ f: 700, f2: 90, dur: 0.3, vol: 0.06 }); });
    [2.35, 2.85, 3.35, 3.85].forEach((z, i) => E.at(z, () => { const th = lean(z), hx = E.CX + 33 * Math.sin(th), hy = E.PV - 33 * Math.cos(th); const [x, y] = scr(E, hx - 2, hy - 20); E.T("z" + i, i % 2 ? "z" : "Z", x, y, "ga-z"); }));
  },
  draw(E, t) {
    const { W, d, DY, CX, F, PV, SX, MX, win } = E, G = E.g;
    const sleep = clamp((t - 2.6) / 0.3), mon = 1 - sleep, landed = t >= 1.88;
    // 카메라: 머리가 쿠션에 닿은 뒤 천천히 한 번 당긴다
    const cz = eo((t - 2.1) / 1.5); E.cam = { z: 1 + 0.2 * cz, x: lerp(W / 2, SX - 6, cz), y: lerp(VH / 2, 106, cz) };

    // ── 벽(먼 배경)
    band(d, 0, 0, DY - 5, W, "#0d0f2c", "#1d2050", 8);
    for (let x = 6; x < W; x += 22) d.R(x, 0, 1, DY - 5, "#191c46", 0.5); // 벽지 줄
    // 창문: 하늘·달·별·도시
    G.drawImage(E.sky, win.x, win.y);
    for (const s of E.stars) d.P(s.x, s.y, "#ffffff", 0.35 + 0.55 * Math.abs(Math.sin(t * 1.7 + s.p)));
    const mx = win.x + Math.round(win.w * 0.72), my = win.y + 15;
    d.disc(mx, my, 11, "#fff3c4", 0.06); d.disc(mx, my, 8, "#fff3c4", 0.08); d.disc(mx, my, 6, "#fff3c4"); d.disc(mx + 3, my - 2, 5, "#0a0c26");
    for (const l of E.lit) if (t < l.off) d.P(l.x, l.y, l.c, 0.85);
    d.R(win.x - 3, win.y - 3, win.w + 6, 3, "#2b2f62"); d.R(win.x - 3, win.y + win.h, win.w + 6, 3, "#2b2f62"); d.R(win.x - 3, win.y, 3, win.h, "#2b2f62"); d.R(win.x + win.w, win.y, 3, win.h, "#2b2f62");
    d.R(win.x + Math.round(win.w / 2) - 1, win.y, 2, win.h, "#2b2f62"); d.R(win.x, win.y + 30, win.w, 2, "#2b2f62");
    d.R(win.x - 6, win.y + win.h + 3, win.w + 12, 3, "#3b4080"); d.R(win.x - 6, win.y + win.h + 6, win.w + 12, 1, "#151838");
    // 벽시계(자정 2분 전, 초침은 째깍)
    const kx = Math.round(W * 0.6), ky = 20;
    d.disc(kx, ky, 11, "#2c3062"); d.disc(kx, ky, 9, "#d9d4c4"); d.disc(kx, ky, 9, "#9aa6ff", 0.12 * mon);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; d.P(kx + Math.round(Math.sin(a) * 7), ky - Math.round(Math.cos(a) * 7), "#4a4a5a"); }
    const ha = ((11 + 58 / 60) / 12) * Math.PI * 2, ma = (58 / 60) * Math.PI * 2, sa = (Math.floor(t + 41) / 60) * Math.PI * 2;
    d.line(kx, ky, kx + Math.sin(ha) * 4, ky - Math.cos(ha) * 4, "#1c1a2a", 1, 2); d.line(kx, ky, kx + Math.sin(ma) * 7, ky - Math.cos(ma) * 7, "#1c1a2a"); d.line(kx, ky, kx + Math.sin(sa) * 7, ky - Math.cos(sa) * 7, "#e0404a");
    // 선반 + 바인더 + 작은 화분
    const s0 = Math.round(W * 0.68), s1 = Math.round(W * 0.98);
    d.R(s0, 60, s1 - s0, 3, "#3e3462"); d.R(s0, 63, s1 - s0, 1, "#141634");
    ["#3d4f8a", "#7a3f52", "#3f7062", "#8a7440", "#3d4f8a", "#5a4a8a"].forEach((c, i) => { const bx = s0 + 4 + i * 7, bh = 16 + ((i * 5) % 6); d.R(bx, 60 - bh, 6, bh, c); d.R(bx + 1, 60 - bh + 3, 4, 3, "#e6e2d6", 0.75); });
    d.R(s1 - 16, 52, 9, 8, "#9a5a3a"); d.R(s1 - 16, 52, 9, 1, "#b8724a"); d.R(s1 - 13, 46, 2, 6, "#3f8a52"); d.R(s1 - 15, 44, 2, 5, "#4fa062"); d.R(s1 - 11, 45, 2, 5, "#3f8a52");
    // 모니터 뒤 벽에 번지는 파란빛
    if (mon > 0) { d.ell(MX, DY - 30, 46, 30, "#2a4fd0", 0.07 * mon); d.ell(MX, DY - 30, 34, 22, "#2a4fd0", 0.07 * mon); }

    // ── 책상 윗면 + 소품
    d.R(0, DY - 5, W, 5, "#5a3a26"); d.R(0, DY - 5, W, 1, "#7a5436");
    // 서류 더미
    for (let i = 0; i < 4; i++) d.R(Math.round(W * 0.05) + (i % 2), DY - 7 - i * 2, 22, 2, i % 2 ? "#d8d4c8" : "#ece8dc");
    // 모니터
    d.R(MX - 11, DY - 3, 22, 3, "#2a2c3a"); d.R(MX - 2, DY - 14, 4, 11, "#24262f");
    d.rr(MX - 27, DY - 49, 54, 36, 2, "#15161e");
    const scX = MX - 24, scY = DY - 46, scW = 48, scH = 30;
    if (mon > 0) {
      d.R(scX, scY, scW, scH, "#2c4f9a"); d.R(scX, scY, scW, 4, "#5f86d6");
      const off = t < 1.2 ? Math.floor(t * 7) % 5 : 0;
      for (let y = scY + 6 - off; y < scY + scH; y += 5) { if (y > scY + 4) d.R(scX + 1, y, scW - 2, 1, "#3d64b4"); if (y + 2 > scY + 4 && y + 2 < scY + scH) for (let x = scX + 3; x < scX + scW - 4; x += 12) d.R(x, y + 2, 5 + ((x + y) % 4), 1, "#a9c4ff", 0.9); }
      for (let x = scX + 12; x < scX + scW; x += 12) d.R(x, scY + 4, 1, scH - 4, "#3d64b4");
      if (Math.floor(t * 3) % 2) { d.R(scX + 24, scY + 15, 12, 1, "#ffffff"); d.R(scX + 24, scY + 19, 12, 1, "#ffffff"); d.R(scX + 24, scY + 15, 1, 5, "#ffffff"); d.R(scX + 35, scY + 15, 1, 5, "#ffffff"); }
      if (sleep > 0) d.R(scX, scY, scW, scH, "#05060f", sleep);
    } else {
      d.R(scX, scY, scW, scH, "#090a14"); d.R(scX + 3, scY + 2, 10, 1, "#1a1c2e");
      const bx = scX + 30 + Math.round(Math.sin(t * 0.8) * 6), by = scY + 12 + Math.round(Math.cos(t * 0.6) * 3); d.disc(bx, by, 3, "#5a6090", 0.6); d.disc(bx + 2, by - 1, 2, "#090a14"); // 절전 화면의 작은 달
    }
    d.P(MX + 23, DY - 15, mon > 0 ? "#5aff8a" : "#ffb040");
    // 키보드·마우스
    d.R(CX + 18, DY - 4, 36, 3, "#b9bdc9"); for (let x = CX + 19; x < CX + 53; x += 3) d.P(x, DY - 4, "#e6e8ee"); d.R(CX + 18, DY - 1, 36, 1, "#7a7e8c");
    d.rr(CX + 60, DY - 4, 6, 4, 2, "#c9ccd6");
    // 종이컵 두 개(빈 컵)
    const cpx = Math.round(W * 0.935); for (const [ox, oh] of [[0, 0], [8, 2]]) { d.poly([[cpx + ox - 3, DY - 13 + oh], [cpx + ox + 4, DY - 13 + oh], [cpx + ox + 3, DY - 1], [cpx + ox - 2, DY - 1]], "#e8e4dc"); d.R(cpx + ox - 2, DY - 9 + oh, 6, 3, "#8a5a3a"); d.R(cpx + ox - 3, DY - 14 + oh, 8, 1, "#f6f2ea"); }

    // ── 별 쿠션(실제 상품): 날아오기 → 착지(찌그러짐) → 머리가 닿을 때 한 번 더 푹
    const P = prodImg("star", "s"), PH = P ? P.h : 46;
    let sx = SX, sb = DY - 1, ssx = 1, ssy = 1, srot = 0, flying = false;
    if (t > 1.45 && t < 1.88) {
      flying = true; const f = clamp((t - 1.45) / 0.43), k = 1 - (1 - f) * (1 - f), u = 1 - k;
      const p0 = [W * 0.14, -40], p1 = [SX + 30, -10], p2 = [SX, DY - 1];
      sx = u * u * p0[0] + 2 * u * k * p1[0] + k * k * p2[0]; sb = u * u * p0[1] + 2 * u * k * p1[1] + k * k * p2[1] + PH / 2; srot = -(1 - k) * 5.5;
      // 꼬리: 지나온 자리마다 반짝이
      for (let j = 1; j <= 9; j++) { const ff = clamp(f - j * 0.035), kk = 1 - (1 - ff) * (1 - ff), uu = 1 - kk; const x = uu * uu * p0[0] + 2 * uu * kk * p1[0] + kk * kk * p2[0], y = uu * uu * p0[1] + 2 * uu * kk * p1[1] + kk * kk * p2[1]; d.disc(x, y, Math.max(1, 5 - j * 0.5), "#ffe98a", 0.5 - j * 0.045); if (j % 2) d.sparkle(x + (j % 3) * 3, y - 4, 2, "#ffffff", 0.8 - j * 0.07); }
    }
    if (landed) {
      const a = t - 1.88, b = t - 1.95;
      const sq = 0.14 * Math.exp(-a * 14) * Math.cos(a * 34) + (b > 0 ? 0.1 * Math.exp(-b * 10) * Math.cos(b * 30) : 0);
      ssy = 1 - sq; ssx = 1 + sq * 0.8;
    }
    if (flying || landed) d.ell(sx, DY - 1, Math.round(20 * ssx), 2, "#000000", landed ? 0.35 : 0.2 * clamp((t - 1.7) / 0.18)); // 그림자

    // ── 모델(옆모습, 책상 뒤)
    const th = lean(t), typing = t < 0.45 || (t > 1.08 && t < 1.25) ? Math.floor(t * 12) % 2 : 0;
    const eyesShut = (t > 0.62 && t < 0.8) || t > 1.32;
    d.chr(E.model.style, CX, F - typing, { s: SC, dir: 2, rot: th, pivot: 8, blink: eyesShut || (t < 0.45 && blinkAt(t)) });
    if (flying || landed) cushion(E, sx, sb, ssx, ssy, srot); // 쿠션은 얼굴 앞: 머리가 별 품에 파묻힌다
    // 꼭 끌어안는 팔(머리가 닿은 뒤 스르르 감긴다)
    if (t > 1.98) {
      const k = eo((t - 1.98) / 0.25), st = E.model.style, c = st.topColor || "#3a6bd8", sk = st.skin || "#f3c9a4";
      const ax = CX + 11, ay = PV - 11, hx = lerp(ax + 2, SX - 7, k), hy = lerp(ay + 6, DY - 15, k);
      d.line(ax, ay, hx, hy, "#1c1624", 1, 6); d.line(ax, ay, hx, hy, c, 1, 4); d.R(hx - 2, hy - 2, 5, 5, "#1c1624"); d.R(hx - 1, hy - 1, 4, 3, sk);
    }
    // 책상 앞판(하반신을 가린다)
    d.R(0, DY, W, VH - DY, "#2a190f"); d.R(0, DY, W, 2, "#6e4a30"); d.R(0, DY + 2, W, 1, "#3e2616");
    for (const [y, x0, x1] of [[DY + 9, 0.04, 0.3], [DY + 17, 0.62, 0.92], [DY + 27, 0.12, 0.45], [DY + 33, 0.7, 0.98]]) d.R(Math.round(W * x0), y, Math.round(W * (x1 - x0)), 1, "#33200f");
    for (const x of [0.5, 0.82]) { d.R(Math.round(W * x) - 1, DY + 3, 1, VH - DY, "#1e1109"); d.R(Math.round(W * x), DY + 3, 1, VH - DY, "#3a2416"); }
    d.R(Math.round(W * 0.66) - 7, DY + 12, 14, 2, "#7a5434"); d.R(Math.round(W * 0.66) - 7, DY + 14, 14, 1, "#1e1109");

    // ── 조명: 처음엔 모니터 파란빛, 절전 뒤엔 별 쿠션의 따뜻한 빛
    const glow = landed ? clamp(0.35 + (t - 1.95) * 0.5) * (0.6 + 0.4 * sleep) * (1 + 0.05 * Math.sin(t * 2.2)) : 0;
    const ls = [
      { x: MX - 12, y: DY - 32, rx: 108, ry: 74, k: 0.86 * mon * (1 - 0.04 * (Math.floor(t * 9) % 2)), n: 7, c: "#2f5cff", ca: 0.14 * mon },
      { x: win.x + win.w / 2, y: win.y + win.h / 2, rx: win.w * 0.8, ry: win.h * 0.75, k: 0.62, n: 3, c: "#6a7cff", ca: 0.04 },
      { x: SX - 4, y: DY - 26, rx: 92, ry: 66, k: 0.9 * glow, n: 7, c: "#ffc24a", ca: 0.2 * glow },
    ];
    if (flying) ls.push({ x: sx, y: sb - 23, rx: 40, ry: 34, k: 0.7, n: 3, c: "#ffd94a", ca: 0.18 });
    light(E, "#04051a", lerp(0.5, 0.64, sleep), ls);

    // ── 빛 위에 얹는 것들
    // 달빛 줄기
    d.poly([[win.x + 6, win.y + win.h + 2], [win.x + win.w - 4, win.y + win.h + 2], [win.x + win.w + 40, DY - 5], [win.x + 34, DY - 5]], "#9fb0ff", 0.05);
    // 창밖 별똥별(복선)
    if (t > 0.95 && t < 1.35) { const f = (t - 0.95) / 0.4, x0 = win.x + 4, y0 = win.y + 6, x1 = win.x + win.w - 6, y1 = win.y + 36; const hx = lerp(x0, x1, f), hy = lerp(y0, y1, f); for (let j = 0; j < 10; j++) d.P(hx - j * 1.6 * ((x1 - x0) / 60), hy - j * 1.6 * ((y1 - y0) / 60), "#fff3b0", (1 - j / 10) * (1 - f * 0.3)); d.sparkle(hx, hy, 2, "#ffffff"); }
    if (t > 3.75 && t < 4.1) { const f = (t - 3.75) / 0.35, hx = lerp(win.x + 30, win.x + win.w - 4, f), hy = lerp(win.y + 4, win.y + 22, f); for (let j = 0; j < 7; j++) d.P(hx - j * 1.4, hy - j * 0.6, "#fff3b0", 1 - j / 7); }
    // 번쩍! (첫 꾸벅에서 깨는 순간)
    if (t > 0.82 && t < 1.12) { const hx = CX + 4, hy = PV - 33 - 26; d.bmp(EX, hx, hy - (t < 0.88 ? 2 : 0), 2, "#ffe14a"); d.R(hx - 7, hy + 3, 3, 1, "#ffe14a"); d.R(hx + 7, hy + 3, 3, 1, "#ffe14a"); d.R(hx - 5, hy - 3, 2, 2, "#ffe14a"); d.R(hx + 5, hy - 3, 2, 2, "#ffe14a"); }
    // 별빛 속 먼지·작은 반짝이
    if (glow > 0) for (const p of E.dust) { const ph = (t * 0.25 + p.p) % 1, x = SX - 50 + p.x * 100 + Math.sin(t + p.p * 3) * 4, y = DY - 10 - ph * 70; d.P(x, y, "#ffe9a8", glow * 0.8 * Math.sin(Math.PI * ph)); }
    if (t > 2.2) for (let i = 0; i < 4; i++) { const ph = (t * 0.7 + i * 0.27) % 1, a = i * 1.7; d.sparkle(SX + Math.cos(a) * 30, DY - 28 + Math.sin(a) * 22, Math.round(Math.sin(Math.PI * ph) * 2), "#fff6c8", Math.sin(Math.PI * ph)); }
    d.vignette(0.35);
  },
};
