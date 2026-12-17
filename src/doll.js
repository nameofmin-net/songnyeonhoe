// 운동장 거대 인형(영희) HQ — 화면 해상도(64×124)에 직접 그린다(예전 40×78을 1.6배로 늘리던 방식 대체)
// 좌표는 예전 인형 단위(가로 40, 발끝 77)로 적고, 픽셀마다 ×1.6 해서 칠한다 → 눈 위치(레이저 기준)는 그대로.
// 둥근 부위는 빛 방향(왼쪽 위) 명암 + 4×4 디더, 마지막에 외곽선. 고개 돌리기 4단계(뒤 → 3/4 → 거의 정면 → 정면), 숨쉬기 2단계.
import { hex } from "../pixelfx/core/index.js";

const S = 1.6, BW = 64, BH = 126;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const P = (...h) => h.map(hex);
const HAIR = P("#0b0910", "#15111c", "#211b2c", "#332b42", "#4d4462", "#6e6488");
const SKIN = P("#b98370", "#d9a68f", "#efc6ae", "#f9dccb", "#fff0e6");
const YEL = P("#9c6c16", "#c9961e", "#eebe34", "#ffd85e", "#fff0a8");
const ORG = P("#7a2e0c", "#b24c16", "#e06a22", "#fb8a3e", "#ffb070");
const SOCK = P("#9a94a8", "#c6c0d2", "#e6e2ee", "#fbfaff");
const SHOE = P("#22100a", "#3e2216", "#5e3626", "#8a5a46");
const BEAD = P("#5a3a98", "#8a6ac8", "#c0a8f0");
const OUT = hex("#120c16"), WHITE = hex("#fbfaff"), PINK = hex("#f39aa6"), LIP = hex("#c4505e"), LIP2 = hex("#e98894");
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);

const cache = new Map();
// turn: 0(뒤)~3(정면), eyes: 빨간 눈, ph: 숨쉬기(0/1)
export function dollSprite(turn, eyes, ph) {
  const key = turn * 4 + (eyes ? 2 : 0) + ph;
  if (cache.has(key)) return cache.get(key);
  const buf = new Uint32Array(BW * BH);
  const put = (u, v, c) => { if (u >= 0 && u < BW && v >= 0 && v < BH) buf[v * BW + u] = c; };
  const tone = (lam, pal, u, v) => { const f = clamp(lam) * (pal.length - 1), i = Math.floor(f); return pal[Math.min(pal.length - 1, i + (f - i > BAYER[(v & 3) * 4 + (u & 3)] ? 1 : 0))]; };
  // 예전 단위의 영역을 픽셀로 훑는다: fn(X, Y, u, v) → 색 또는 0
  const area = (x0, y0, x1, y1, fn) => {
    for (let v = Math.floor(y0 * S) - 1; v <= Math.ceil(y1 * S) + 1; v++) for (let u = Math.floor(x0 * S) - 1; u <= Math.ceil(x1 * S) + 1; u++) {
      const X = (u + 0.5) / S, Y = (v + 0.5) / S; if (X < x0 || X > x1 || Y < y0 || Y > y1) continue;
      const c = fn(X, Y, u, v); if (c) put(u, v, c);
    }
  };
  // 둥근 덩어리: 빛(왼쪽 위) + 정면 볼록함
  const ball = (cx, cy, rx, ry, pal, o = {}) => area(cx - rx, cy - ry, cx + rx, cy + ry, (X, Y, u, v) => {
    const nx = (X - cx) / rx, ny = (Y - cy) / ry, d = nx * nx + ny * ny; if (d > 1) return 0;
    if (o.clip && !o.clip(X, Y)) return 0;
    const z = Math.sqrt(1 - d); let lam = (o.base ?? 0.15) + -0.42 * nx + -0.55 * ny + 0.55 * z;
    if (o.mod) lam = o.mod(lam, nx, ny, X, Y);
    return tone(lam, pal, u, v);
  });
  const dy = ph ? 0.6 : 0; // 숨쉬기: 상체가 1픽셀 들썩
  const f = turn / 3; // 0 뒤 → 1 정면
  const head = { cx: 20, cy: 13 + dy, r: 12.5 }, inHead = (X, Y) => (X - head.cx) ** 2 + (Y - head.cy) ** 2 <= head.r * head.r;

  // ── 다리: 무릎 → 니삭스(주름·윗단) → 구두(광택·끈) ──
  for (const lx of [16, 24]) {
    area(lx - 2, 56, lx + 2, 61, (X, Y, u, v) => tone(0.55 - 0.35 * Math.abs(X - lx + 0.6) / 2, SKIN, u, v));
    area(lx - 2.6, 60, lx + 2.6, 72, (X, Y, u, v) => {
      const nx = (X - lx) / 2.6; if (Math.abs(nx) > 1) return 0;
      let lam = 0.75 - 0.5 * nx * nx - 0.25 * nx; if (Y < 61.2) lam -= 0.25; // 윗단 접힘
      if (Math.abs(Y - 66 - Math.sin(X * 2) * 0.6) < 0.35) lam -= 0.3; // 주름
      return tone(lam, SOCK, u, v);
    });
    ball(lx - 0.5, 73, 4.2, 2.7, SHOE, { base: 0.05 });
    area(lx - 2.4, 71.2, lx + 1.6, 71.8, (X, Y, u, v) => SHOE[0]); // 끈
    put(Math.round((lx - 2) * S), Math.round(72.4 * S), hex("#c89a86")); // 광택
  }
  // ── 팔 + 손(원통 명암) ──
  for (const ax of [4.5, 35.5]) {
    area(ax - 1.6, 36 + dy, ax + 1.6, 50 + dy, (X, Y, u, v) => { const nx = (X - ax) / 1.6; return Math.abs(nx) > 1 ? 0 : tone(0.6 - 0.35 * nx - 0.25 * nx * nx, SKIN, u, v); });
    ball(ax, 51 + dy, 2.3, 2.7, SKIN, { base: 0.25 });
  }
  // ── 원피스: 가슴판 + 퍼지는 주름 치마(원통 명암 + 주름 굴곡 + 밑단 그늘) ──
  area(6, 31, 34, 57.5, (X, Y, u, v) => {
    const r = Y - 31, half = r < 11 ? 9 : 9 + (r - 11) * 0.38, nx = (X - 20) / half; if (Math.abs(nx) > 1 || r < 0 || r > 26) return 0;
    let lam = 0.72 - 0.45 * nx * nx - 0.3 * nx;
    if (r >= 11) { lam += 0.22 * Math.sin((X - 20) * 1.45 + (r - 11) * 0.05) * Math.min(1, (r - 11) / 5); lam -= 0.18 * Math.max(0, (r - 21) / 5); }
    if (r >= 25.2) lam = 0.12; // 밑단
    return tone(lam, ORG, u, v);
  });
  area(11, 40.6, 29, 41.6, (X, Y, u, v) => tone(0.2, ORG, u, v)); // 허리선
  for (const bx of [16.5, 23.5]) ball(bx, 37, 0.9, 0.9, ORG, { base: -0.05 }); // 단추
  // ── 블라우스: 퍼프 소매 + 둥근 칼라 + 목 ──
  ball(6, 32 + dy, 4.2, 4.6, YEL); ball(34, 32 + dy, 4.2, 4.6, YEL);
  area(2, 35 + dy, 10, 36 + dy, (X, Y, u, v) => tone(0.25, YEL, u, v)); area(30, 35 + dy, 38, 36 + dy, (X, Y, u, v) => tone(0.25, YEL, u, v));
  area(17.8, 26 + dy, 22.2, 30 + dy, (X, Y, u, v) => tone(0.12 + 0.3 * (Y - 26 - dy) / 4, SKIN, u, v));
  if (f > 0.5) { ball(16.6, 30.4 + dy, 3.6, 2.2, YEL, { base: 0.35 }); ball(23.4, 30.4 + dy, 3.6, 2.2, YEL, { base: 0.3 }); }
  else ball(20, 30 + dy, 7.2, 2.6, YEL, { base: 0.05 });

  // ── 양갈래(흔들림) + 구슬 끈 ──
  const sway = ph ? 0.5 : -0.5;
  for (const sx of [-1, 1]) {
    const px = 20 + sx * 14 + sway * sx * -1, py = 21.5 + dy;
    ball(px, py, 3.8, 5.6, HAIR, { base: 0.05, mod: (l, nx) => l + (Math.abs(nx + 0.3) < 0.18 ? 0.2 : 0) });
    ball(20 + sx * 12, 16.8 + dy, 1.2, 1.2, BEAD, { base: 0.3 }); ball(20 + sx * 13.3, 18.2 + dy, 0.9, 0.9, BEAD, { base: 0.35 });
  }
  // ── 머리: 명암 + 윤기 띠(엔젤링) ──
  const ringY = -0.42;
  ball(head.cx, head.cy, head.r, head.r, HAIR, { base: 0.02, mod: (l, nx, ny) => l + (Math.abs(ny - ringY - nx * 0.15) < 0.08 && nx < 0.35 && nx > -0.75 ? 0.45 : 0) });
  if (f < 0.3) {
    // 뒷모습: 세로 머릿결 + 가운데 가르마
    area(8, 3 + dy, 32, 25 + dy, (X, Y, u, v) => {
      if (!inHead(X, Y)) return 0; const k = Math.round(u) % 5;
      return k === 0 && Y > 7 + dy ? HAIR[1] : Math.abs(X - 20) < 0.35 && Y < 12 + dy ? HAIR[3] : 0;
    });
  } else {
    // 얼굴: 돌아볼수록 옆에서 가운데로 들어오며 넓어진다(머리 원 안에서만)
    const fcx = 20 - (1 - f) * 10, cw = 0.45 + 0.55 * f, clip = (X, Y) => inHead(X, Y);
    ball(fcx, 17.4 + dy, 10 * cw, 10.6, SKIN, { clip, base: 0.25 });
    ball(fcx, 22 + dy, 8.6 * cw, 5, SKIN, { clip, base: 0.4 });
    // 앞머리(일자) + 결
    area(6, 1 + dy, 34, 12 + dy, (X, Y, u, v) => {
      if (!inHead(X, Y)) return 0; const bx = (X - fcx) / (11.5 * cw), byv = (Y - 7 - dy) / 5.6;
      if (bx * bx + byv * byv > 1 && !(Math.abs(X - fcx) < 11 * cw && Y < 11 + dy && Y > 5.5 + dy)) return 0;
      const strand = Math.round(u - fcx * S) % 6 === 0 && Y > 6 + dy;
      return tone(strand ? 0.05 : 0.3 - (Y - 6 - dy) * 0.04 + (X < fcx ? 0.08 : 0), HAIR, u, v);
    });
    area(fcx - 11 * cw, 10.6 + dy, fcx + 11 * cw, 11.2 + dy, (X, Y, u, v) => (inHead(X, Y) && (Math.round(u) % 3) ? HAIR[1] : 0)); // 앞머리 끝 들쭉날쭉
    put(Math.round((fcx + 5.5 * cw) * S), Math.round((4 + dy) * S), BEAD[1]); put(Math.round((fcx + 6.5 * cw) * S), Math.round((4 + dy) * S), BEAD[2]); // 머리핀
    if (f > 0.3) {
      // 눈: 흰자 → 홍채(위 어둡고 아래 밝게) → 동공 → 하이라이트, 위 속눈썹 + 눈꼬리, 눈썹
      for (const ex0 of [-5.5, 5.5]) {
        const ex = fcx + ex0 * cw, ey = 16.5 + dy;
        ball(ex, ey, 2.5 * cw, 1.9, [WHITE], {});
        area(ex - 1.5, ey - 1.6, ex + 1.5, ey + 1.6, (X, Y, u, v) => {
          const nx = (X - ex) / (1.35 * cw), ny = (Y - ey - 0.1) / 1.5; if (nx * nx + ny * ny > 1) return 0;
          if (eyes) return ny < -0.3 ? hex("#b8141c") : nx * nx + ny * ny < 0.25 ? hex("#ffd0c8") : hex("#ff2a2a");
          return nx * nx + ny * ny < 0.22 ? hex("#0a0608") : ny > 0.35 ? hex("#6a4048") : hex("#2e1a22");
        });
        put(Math.round((ex - 0.6) * S), Math.round((ey - 0.7) * S), WHITE); // 반짝
        area(ex - 2.6 * cw, ey - 2.1, ex + 2.6 * cw, ey - 1.5, (X, Y, u, v) => OUT); // 속눈썹 줄
        put(Math.round((ex + Math.sign(ex0) * 2.7 * cw) * S), Math.round((ey - 2.2) * S), OUT); // 눈꼬리
        area(ex - 2 * cw, ey - 4.2, ex + 2 * cw, ey - 3.7, (X, Y, u, v) => HAIR[2]); // 눈썹
      }
      // 코·볼·입
      put(Math.round(fcx * S), Math.round((19.6 + dy) * S), SKIN[1]); put(Math.round(fcx * S) - 1, Math.round((19.2 + dy) * S), SKIN[4]);
      for (const bx of [-7, 7]) area(fcx + bx * cw - 2, 20.2 + dy, fcx + bx * cw + 2, 21.6 + dy, (X, Y, u, v) => ((u + v) % 2 ? PINK : 0));
      const mu = Math.round(fcx * S), mv = Math.round((22.6 + dy) * S);
      put(mu - 2, mv - 1, LIP); put(mu - 1, mv, LIP); put(mu, mv, LIP); put(mu + 1, mv, LIP); put(mu + 2, mv - 1, LIP); put(mu, mv + 1, LIP2);
    }
  }
  // ── 외곽선: 빈 칸 중 이웃이 칠해진 곳 ──
  const out = [];
  for (let v = 0; v < BH; v++) for (let u = 0; u < BW; u++) {
    if (buf[v * BW + u]) continue;
    if ((u > 0 && buf[v * BW + u - 1]) || (u < BW - 1 && buf[v * BW + u + 1]) || (v > 0 && buf[(v - 1) * BW + u]) || (v < BH - 1 && buf[(v + 1) * BW + u])) out.push(v * BW + u);
  }
  for (const i of out) buf[i] = OUT;
  const sp = { buf, w: BW, h: BH };
  cache.set(key, sp);
  return sp;
}
export const DOLL_SCALE = S;
