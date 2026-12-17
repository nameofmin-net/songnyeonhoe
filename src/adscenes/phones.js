// 7 소니 노이즈캔슬링 헤드폰: 사방에서 말풍선 폭탄(점점 빨라짐) → 핀 조명 속으로 헤드폰이 내려와 철컥
//    → 말풍선이 한꺼번에 터지고 진짜 정적(광고 음악까지 뚝) → 고요의 파동이 사무실을 파랗게 덮는다
//    → 잔잔한 음악, 동료들은 여전히 입만 뻥긋("…")·휴대폰은 소리 없이 부르르
import { VH, SH, clamp, lerp, eo, blinkAt, mix, prodImg, NOTE } from "../adkit.js";

const SC = 3;
// ---------- 이 장면 전용 도구 ----------
function scr(E, x, y) { const c = E.cam, z = Math.max(1, c.z || 1), W = E.W; if (z <= 1.001) return [x, y]; const hw = W / 2 / z, hh = VH / 2 / z, cx = clamp(c.x, hw, W - hw), cy = clamp(c.y, hh, VH - hh); return [(x - cx) * z + W / 2, (y - cy) * z + VH / 2]; }
function rows(c, cx, cy, rx, ry) { cx = Math.round(cx); cy = Math.round(cy); rx = Math.max(1, Math.round(rx)); ry = Math.max(1, Math.round(ry)); for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry)))); c.rect(cx - w, cy + y, w * 2 + 1, 1); } }
function band(d, x, y0, y1, w, c0, c1, n) { for (let i = 0; i < n; i++) { const a = Math.round(y0 + ((y1 - y0) * i) / n), b = Math.round(y0 + ((y1 - y0) * (i + 1)) / n); d.R(x, a, w, b - a, mix(c0, c1, n > 1 ? i / (n - 1) : 0)); } }
// 헤드폰 스프라이트에서 머리띠 안쪽의 흰 배경을 걷어낸 사본
function phonesClean(E) {
  if (E._ph) return E._ph; const P = prodImg("phones", "s"); if (!P) return null;
  const c = document.createElement("canvas"); c.width = P.w; c.height = P.h; const x = c.getContext("2d"); x.drawImage(P.im, 0, 0);
  const im = x.getImageData(0, 0, P.w, P.h), a = im.data; for (let i = 0; i < a.length; i += 4) if (a[i] > 205 && a[i + 1] > 205 && a[i + 2] > 205) a[i + 3] = 0;
  x.putImageData(im, 0, 0); return (E._ph = { c, w: P.w, h: P.h });
}
// 머리에 쓴 헤드폰(상품 색: 차콜 + 은색 슬라이더)
function wornPhones(d, cx, F) {
  const hy = F - 56, D = "#16171a", C = "#34373a", H = "#5a5e62";
  for (let a = Math.PI * 1.08; a <= Math.PI * 1.92; a += 0.025) { const x = cx + Math.cos(a) * 24, y = hy + Math.sin(a) * 24; d.R(x - 2, y - 2, 5, 5, D); }
  for (let a = Math.PI * 1.08; a <= Math.PI * 1.92; a += 0.025) { const x = cx + Math.cos(a) * 24, y = hy + Math.sin(a) * 24; d.R(x - 1, y - 1, 3, 3, C); d.P(x, y - 1, H); }
  for (const sd of [-1, 1]) {
    const x0 = cx + sd * 19 - 6;
    d.R(cx + sd * 22 - 1, hy - 8, 3, 8, "#8a8e92"); // 슬라이더
    d.rr(x0 - 1, hy - 3, 14, 24, 5, D); d.rr(x0, hy - 2, 12, 22, 4, C); d.R(x0 + (sd < 0 ? 2 : 8), hy + 1, 2, 15, H); d.R(x0 + (sd < 0 ? 9 : 1), hy + 2, 2, 16, "#232528");
  }
}

export default {
  dur: 4.6, copy: "\"잠깐 통화돼요?\"\n이제 안 들립니다.", bed: "tech", tint: "#1e2a66",
  init(E) {
    const { W } = E;
    E.CX = Math.round(W / 2); E.F = 176; E.DY = 150; E.BY = 112; // 모델 발 · 앞 책상 · 뒷줄 책상
    const B = [["이거 오늘까지 가능?", 0.21, 0.15], ["잠깐 통화돼요?", 0.79, 0.12], ["☎ 따르릉", 0.86, 0.71], ["회의 5분 전!", 0.15, 0.44], ["급한 건데요…", 0.85, 0.41], ["진짜 하나만 더…", 0.19, 0.71], ["메일 보셨죠?", 0.5, 0.08], ["타닥타닥타닥", 0.5, 0.93]];
    const T0 = [0.12, 0.42, 0.66, 0.86, 1.04, 1.2, 1.34, 1.46];
    E.bubs = B.map(([s, x, y], i) => ({ s, x: x * W, y: y * VH, t: T0[i] }));
    E.bubs.forEach((b, i) => E.at(b.t, () => { E.T("b" + i, b.s, b.x, b.y, "ga-bub"); E.shake = 1 + i * 0.2; i === 2 ? E.fx.ring() : E.fx.chat(); if (i % 2) E.fx.tone({ f: 520 + i * 60, f2: 760 + i * 60, dur: 0.07, vol: 0.06, type: "square", cut: 2400 }); }));
    E.at(0.1, () => E.fx.typing(1.75)); E.at(1.0, () => E.fx.ring());
    E.at(1.82, () => { E.fx.whoosh(); E.fx.tone({ f: 900, f2: 2400, dur: 0.32, vol: 0.05 }); });
    E.at(2.15, () => {
      E.fx.pop(); E.bedDuck(true); E.shake = 2;
      E.bubs.forEach((b, i) => { E.txt.get("b" + i)?.classList.add("pop"); for (let k = 0; k < 5; k++) E.parts.push({ x: b.x + (Math.random() - 0.5) * 40, y: b.y + (Math.random() - 0.5) * 6, vx: (Math.random() - 0.5) * 30, vy: -10 + Math.random() * 10, g: 30, l: 0.9 + Math.random() * 0.6, s: 2, c: "#fffaf0" }); });
    });
    E.at(2.75, () => E.fx.calm());
    // 정적 속에서도 동료들은 계속 말한다(소리 없는 "…")
    [[2.95, 0.12], [3.35, 0.88], [3.75, 0.33]].forEach(([z, fx], i) => { E.at(z, () => { const [x, y] = scr(E, fx * W, 50); const el = E.T("m" + i, "…", x, y, "ga-bub"); el.style.opacity = "0.6"; el.style.fontSize = "3.6cqw"; }); E.at(z + 0.55, () => E.out("m" + i)); });
    E.at(E.dur, () => E.bedDuck(false));
    E.mates = E.crowd.slice(0, 4).map((st, i) => ({ st, x: Math.round(W * [0.11, 0.32, 0.68, 0.89][i]), flip: i >= 2, seed: i * 1.3 }));
    E.notes = [0, 1, 2, 3].map((i) => ({ x: [-46, -24, 26, 48][i], p: i * 0.27 }));
  },
  draw(E, t) {
    const { W, d, CX, F, DY, BY } = E, G = E.g;
    const NC = 2.15, chaos = t < NC, wave = t >= NC ? eo((t - NC) / 0.5) : 0, calm = clamp((t - NC) / 0.6);
    const cz = eo((t - 2.4) / 1.8); E.cam = { z: 1 + 0.14 * cz, x: CX, y: lerp(VH / 2, 112, cz) };
    const rush = clamp((t - 0.1) / 1.6); // 혼란이 점점 커진다

    // ── 사무실(뒷배경). calm=true면 같은 자리의 고요한 버전
    const office = (cm) => {
      band(d, 0, 0, BY, W, cm ? "#141a40" : "#2c3054", cm ? "#1c2450" : "#383c62", 6);
      // 천장 조명
      for (const x of [0.25, 0.75]) { d.R(W * x - 26, 4, 52, 4, cm ? "#3a4478" : (Math.floor(t * 9 + x * 3) % 5 ? "#e8ecff" : "#ffb0b0")); d.R(W * x - 26, 8, 52, 1, "#1a1d36"); }
      // 화이트보드(낙서 + 포스트잇)
      const wb0 = Math.round(W * 0.38), wb1 = Math.round(W * 0.62); d.R(wb0 - 2, 18, wb1 - wb0 + 4, 40, cm ? "#4a5080" : "#8a8ea8"); d.R(wb0, 20, wb1 - wb0, 36, cm ? "#3a4274" : "#eef0f8");
      if (!cm) { d.line(wb0 + 6, 30, wb0 + 30, 26, "#e04050"); d.line(wb0 + 30, 26, wb0 + 22, 40, "#e04050"); d.line(wb0 + 8, 46, wb0 + 50, 44, "#3a6bd8"); d.ringE(wb1 - 16, 34, 7, 5, "#e04050"); }
      [["#ffd84a", 4, 24], ["#ff8aa0", 14, 40], ["#8ae0a0", 40, 22], ["#ffd84a", 52, 44]].forEach(([c, x, y], i) => d.R(wb0 + x, y + (cm ? 0 : (Math.floor(t * 12 + i) % 3 === 0 ? -1 : 0)), 7, 7, cm ? mix(c, "#4a5488", 0.55) : c));
      // 창(밝은 오후 → 고요한 파랑)
      for (const x of [0.06, 0.8]) { const wx = Math.round(W * x); d.R(wx, 16, Math.round(W * 0.14), 34, cm ? "#26306a" : "#8fb8e8"); d.R(wx, 32, Math.round(W * 0.14), 1, "#5a608a"); d.R(wx + Math.round(W * 0.07), 16, 1, 34, "#5a608a"); }
      // 동료들(뒷줄): 말할 때마다 들썩
      for (const m of E.mates) { const talk = Math.floor(t * 8 + m.seed * 3) % 2; d.chr(m.st, m.x, BY + 2 - talk, { s: 2, dir: 2, flip: m.flip, blink: blinkAt(t, m.seed) }); }
      // 뒷줄 책상 + 모니터(경고 깜빡)
      d.R(0, BY - 6, W, 4, cm ? "#3a3c5c" : "#5a5c80"); d.R(0, BY - 2, W, 10, cm ? "#20233e" : "#33365a");
      for (const x of [0.22, 0.78]) { const mx = Math.round(W * x); d.R(mx - 1, BY - 10, 2, 4, "#1a1a22"); d.rr(mx - 12, BY - 26, 24, 17, 1, "#15151c"); const red = !cm && Math.floor(t * 6 + x * 7) % 2; d.R(mx - 10, BY - 24, 20, 13, cm ? "#1e2a5a" : red ? "#ff4a5a" : "#3a6bff"); if (!cm && red) { d.R(mx - 1, BY - 22, 2, 6, "#ffffff"); d.R(mx - 1, BY - 14, 2, 2, "#ffffff"); } }
      // 바닥
      band(d, 0, BY + 8, VH, W, cm ? "#161c3c" : "#262a46", cm ? "#121630" : "#20243e", 4);
    };
    office(false);
    if (chaos) d.R(0, 0, W, VH, "#ff2a3a", (0.03 + 0.05 * (Math.floor(t * 8) % 2)) * rush);
    if (wave > 0) {
      const r = wave * W * 0.8; G.save(); G.beginPath(); rows(G, CX, 114, r, r * 0.8); G.clip(); office(true); G.restore();
      if (wave < 1) for (let k = 0; k < 2; k++) d.ringE(CX, 114, r - k * 5, (r - k * 5) * 0.8, "#cfe0ff", (1 - wave) * (k ? 0.35 : 0.8));
    }
    // 핀 조명(헤드폰이 내려올 때부터)
    const spot = clamp((t - 1.78) / 0.2);
    if (spot > 0) { d.R(0, 0, W, VH, "#05061a", (chaos ? 0.35 : 0.2) * spot); G.globalCompositeOperation = "screen"; d.poly([[CX - 14, 0], [CX + 14, 0], [CX + 56, DY], [CX - 56, DY]], chaos ? "#ffffff" : "#9fb8ff", 0.1 * spot); G.globalCompositeOperation = "source-over"; }

    // ── 모델(정면) — 혼란 땐 머리가 덜덜, 쓰고 나면 눈 감고 박자 따라 살랑
    const jit = chaos && t > 0.3 && t < 1.82 ? Math.round((Math.random() - 0.5) * 2 * (0.5 + rush)) : 0;
    const sway = t > 2.75 ? Math.round(Math.sin((t - 2.75) * Math.PI * 1.4)) : 0, x = CX + jit + sway;
    d.chr(E.model.style, x, F, { s: SC, blink: t > 2.3 || (chaos && Math.floor(t * 5) % 3 === 0) || blinkAt(t) });
    const headTop = F - (SH - 2) * SC;
    // 스트레스: 머리 위 엉킨 낙서 + 땀
    if (t > 0.5 && t < 2.15) {
      const k = clamp((t - 0.5) / 0.6); let px = x, py = headTop - 12;
      for (let i = 0; i < 26 * k; i++) { const a = i * 1.3 + Math.floor(t * 10), nx = x + Math.cos(a) * (6 + (i % 4) * 2), ny = headTop - 12 + Math.sin(a * 1.7) * 5; d.line(px, py, nx, ny, "#ff4a5a"); px = nx; py = ny; }
      if (Math.random() < 0.3) E.parts.push({ x: x + (Math.random() < 0.5 ? -14 : 14), y: headTop + 12, vx: (Math.random() - 0.5) * 60, vy: -40, g: 160, l: 0.5, s: 2, c: "#8ad0ff" });
    }
    // ── 앞 책상 + 소품
    d.R(0, DY, W, 4, "#6a6e8a"); d.R(0, DY, W, 1, "#8a8ea8"); d.R(0, DY + 4, W, VH - DY - 4, "#2a2d46"); d.R(0, DY + 4, W, 1, "#1a1c30");
    // 노트북(뒷면) · 서류 · 머그
    const lx = CX - 58; d.poly([[lx - 16, DY], [lx + 16, DY], [lx + 13, DY - 20], [lx - 13, DY - 20]], "#b8bcc8"); d.disc(lx, DY - 10, 3, chaos ? "#ffffff" : "#8a8ea8", 0.8);
    for (let i = 0; i < 4; i++) d.R(CX - 92 + (i % 2) * 2, DY - 2 - i * 2, 24, 2, i % 2 ? "#dcdce6" : "#f4f4fa");
    d.rr(CX + 66, DY - 11, 10, 11, 2, "#e8e0d0"); d.R(CX + 66, DY - 8, 10, 2, "#3a6bd8"); d.ringE(CX + 77, DY - 5, 2, 3, "#e8e0d0");
    // 휴대폰: 혼란 땐 울리며 부르르, 고요해진 뒤에도 소리 없이 부르르
    const buzz = (t > 0.6 && t < 2.15 && Math.floor(t * 3) % 2 === 0) || (t > 3.2 && t < 3.9 && Math.floor(t * 4) % 2 === 0);
    const phx = CX + 38 + (buzz ? (Math.floor(t * 40) % 2 ? 1 : -1) : 0);
    d.R(phx - 4, DY - 2, 8, 2, "#3a3c50"); d.rr(phx - 6, DY - 20, 12, 19, 2, "#111118"); d.R(phx - 5, DY - 18, 10, 15, buzz ? (chaos ? "#2a8a4a" : "#2a3a8a") : "#1a1c2a");
    if (buzz) { d.disc(phx, DY - 11, 3, chaos ? "#7aff9a" : "#8aa8ff"); d.R(phx - 1, DY - 12, 3, 2, "#ffffff"); for (const sd of [-1, 1]) { d.R(phx + sd * 9, DY - 15, 1, 4, "#ffffff", 0.8); d.R(phx + sd * 12, DY - 17, 1, 7, "#ffffff", 0.55); } }

    // ── 헤드폰: 실제 상품이 핀 조명 속으로 내려온다 → 2.15초 착용
    const ph = phonesClean(E);
    if (ph && t >= 1.8 && t < NC) {
      const k = clamp((t - 1.8) / 0.33), e = 1 - Math.pow(1 - k, 3), by = lerp(-10, headTop + 34, e), rot = (1 - e) * 0.5;
      G.save(); G.translate(CX, Math.round(by - ph.h / 2)); G.rotate(rot); G.drawImage(ph.c, -Math.round(ph.w / 2), -Math.round(ph.h / 2)); G.restore();
      for (let i = 0; i < 4; i++) { const a = t * 6 + i * 1.6; d.sparkle(CX + Math.cos(a) * 24, by - 24 + Math.sin(a) * 12, 2, "#ffffff", 0.8); }
    }
    if (t >= NC) wornPhones(d, x, F);
    if (t >= NC && t < NC + 0.25) { const k = (t - NC) / 0.25; d.ringE(x, headTop + 24, 20 + k * 40, (20 + k * 40) * 0.8, "#ffffff", 1 - k); d.R(0, 0, W, VH, "#ffffff", 0.35 * (1 - k)); }
    // 고요: 음표가 천천히 떠오른다
    if (t > 2.75) for (const n of E.notes) { const ph2 = ((t - 2.75) * 0.32 + n.p) % 1; d.bmp(NOTE, x + n.x + Math.sin(t * 1.5 + n.p * 9) * 3, headTop + 20 - ph2 * 70, 2, "#cfe0ff", Math.sin(Math.PI * ph2) * 0.9); }
    if (calm > 0) for (let i = 0; i < 6; i++) { const p2 = (t * 0.08 + i * 0.17) % 1; d.P(W * (0.1 + i * 0.16) + Math.sin(t + i) * 4, 20 + p2 * 120, "#cfe0ff", 0.5 * calm * Math.sin(Math.PI * p2)); }
    d.vignette(chaos ? 0.3 : 0.45);
  },
};
