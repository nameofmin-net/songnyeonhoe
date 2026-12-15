// OX 퀴즈 운동장: 파스텔 벽화 담장 + 모래 운동장 + 바닥에 크게 칠한 O / X, 그리고 거대한 인형(영희)
import { createFrame, painterFor, hex } from "../pixelfx/core/index.js";

const C = hex;
const h2 = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export const WALL = 118; // 담장 아래 끝(여기부터 운동장)
export const O_ZONE = { x: 122, y: 252, r: 70 }, X_ZONE = { x: 358, y: 252, r: 70 };
export function setQuizW(W) { const r = Math.min(78, Math.round(W * 0.15)); O_ZONE.x = Math.round(W * 0.26); X_ZONE.x = W - O_ZONE.x; O_ZONE.r = X_ZONE.r = r; }

export function buildQuizBg(W, H) {
  const f = createFrame(W, H), p = painterFor(f);
  // 벽화: 하늘 · 구름 · 언덕 · 나무
  p.rect(0, 0, W, WALL, C("#9fd4ee"));
  for (let y = 0; y < 40; y++) for (let x = 0; x < W; x++) if (h2(x >> 2, y >> 2) < 0.03 * (1 - y / 40)) p.rect(x, y, 1, 1, C("#b8e2f4"));
  const cloud = (cx, cy, s) => { for (const [dx, dy, r] of [[0, 0, 9], [10, -4, 11], [22, 0, 9], [11, 3, 9]]) p.circle(cx + dx * s, cy + dy * s, r * s, C("#ffffff")); };
  cloud(60, 26, 1); cloud(250, 18, 0.8); cloud(430, 30, 1.1); cloud(570, 16, 0.7);
  // 언덕
  for (let x = 0; x < W; x++) {
    const h1 = 70 + Math.sin(x / 70) * 10 + Math.sin(x / 23) * 4, h2v = 86 + Math.sin(x / 50 + 2) * 7;
    p.rect(x, h1, 1, WALL - h1, C("#8ccf6a")); p.rect(x, h2v, 1, WALL - h2v, C("#6fbf55"));
  }
  // 나무 몇 그루
  for (const tx of [40, 120, 520, 600, 210, 430]) {
    p.rect(tx - 2, 74, 4, 16, C("#8a5a33"));
    p.circle(tx, 66, 13, C("#4aa84a")); p.circle(tx - 6, 70, 9, C("#3f9a42")); p.circle(tx + 7, 69, 8, C("#58b858"));
  }
  // 담장 아래 띠
  p.rect(0, WALL - 6, W, 6, C("#e8c890")); p.rect(0, WALL - 1, W, 1, C("#b8925a"));
  // 운동장 모래
  for (let y = WALL; y < H; y++) for (let x = 0; x < W; x++) {
    const n = h2(x, y), base = y < WALL + 30 ? "#d6b47c" : "#dcbb84";
    p.rect(x, y, 1, 1, C(n < 0.06 ? "#c9a46c" : n > 0.97 ? "#ead0a0" : base));
  }
  // 바닥에 칠한 O / X
  p.ring(O_ZONE.x, O_ZONE.y, O_ZONE.r, 12, C("#2f6ad8"));
  p.ring(O_ZONE.x, O_ZONE.y, O_ZONE.r - 12, 2, C("#7aa8f0"));
  const X = X_ZONE, r = X.r * 0.82;
  for (let t = -r; t <= r; t += 0.5) for (let w = -7; w <= 7; w++) { p.rect(X.x + t + w * 0.7, X.y + t * 0.85 - w * 0.7, 1, 1, C("#d83a3a")); p.rect(X.x + t + w * 0.7, X.y - t * 0.85 + w * 0.7, 1, 1, C("#d83a3a")); }
  // 가운데 경계선
  for (let y = WALL + 8; y < H; y += 8) p.rect(W / 2 - 1, y, 2, 4, C("#f4ead4"));
  const bg = new Uint32Array(W * H), light = new Uint32Array(W * H);
  for (let i = 0; i < W * H; i++) { bg[i] = f.color[i]; light[i] = f.light[i]; }
  return { bg, light };
}

// 거대 인형: 단발 + 양갈래, 노란 블라우스, 주황 원피스, 흰 양말. front=true면 정면(눈이 빨갛게 빛날 수 있음)
// 둥근 도형 + 명암(가운데 밝고 가장자리 어둡게)으로 그린 인형. 눈 위치(14.5, 16.5)·(25.5, 16.5)는 레이저 기준이라 고정.
const shadeOf = (light, dark, k = 1) => (d, ang) => (d * k > 0.86 || (Math.cos(ang) > 0.35 && d * k > 0.45) ? dark : light);
export function drawDoll(p, cx, footY, front, eyes, t) {
  const HAIR = C("#17131d"), HAIR2 = C("#2e2838"), HAIRL = C("#4a4258"), SKIN = C("#f6e2d0"), SKIN2 = C("#e4c2aa"),
    YEL = C("#f4cc3a"), YEL2 = C("#cfa11e"), ORG = C("#f07a2a"), ORG2 = C("#c85a16"), ORGL = C("#ff9c52"),
    WHITE = C("#f8f6f2"), WHITE2 = C("#d8d4de"), SHOE = C("#5a3428"), SHOE2 = C("#3a2018"), PUR = C("#8a6ac8"), INK = C("#1c1624");
  const x = cx - 20, y = footY - 76;
  const E = (dx, dy, rx, ry, c) => p.ellipse(x + dx, y + dy, rx, ry, c);
  const R = (dx, dy, w, h, c) => p.rect(x + dx, y + dy, w, h, c);
  // 그림자
  for (let i = -16; i <= 16; i++) p.blendPx(cx + i, footY + 1, 0xff201810, 0.35 * (1 - Math.abs(i) / 20));
  // 다리: 무릎 + 흰 니삭스(윗단 물결) + 둥근 구두
  R(14, 56, 4, 5, SKIN); R(22, 56, 4, 5, SKIN);
  R(13, 60, 5, 12, WHITE); R(22, 60, 5, 12, WHITE); R(17, 60, 1, 12, WHITE2); R(26, 60, 1, 12, WHITE2);
  for (let i = 0; i < 5; i += 2) { p.dot(x + 13 + i, y + 60, WHITE2); p.dot(x + 22 + i, y + 60, WHITE2); }
  E(15.5, 73, 4, 2.6, shadeOf(SHOE, SHOE2)); E(24.5, 73, 4, 2.6, shadeOf(SHOE, SHOE2));
  p.dot(x + 14, y + 72, C("#8a5a48")); p.dot(x + 23, y + 72, C("#8a5a48"));
  // 팔(살짝 벌림) + 손
  R(3, 36, 3, 14, SKIN); R(34, 36, 3, 14, SKIN); R(5, 36, 1, 14, SKIN2); R(34, 36, 1, 14, SKIN2);
  E(4, 51, 2.2, 2.6, SKIN); E(36, 51, 2.2, 2.6, SKIN);
  // 퍼프 소매
  E(6, 32, 4, 4.4, YEL); E(34, 32, 4, 4.4, YEL); R(3, 35, 7, 1, YEL2); R(31, 35, 7, 1, YEL2);
  // 원피스: 가슴판 + 아래로 퍼지는 주름 치마
  for (let r = 0; r < 26; r++) {
    const yy = 31 + r, half = r < 11 ? 9 : 9 + Math.round((r - 11) * 0.38);
    for (let dx = -half; dx < half; dx++) {
      const u = (dx + half) / (half * 2), pleat = r >= 11 && (dx + 40) % 3 === 0;
      const c = u > 0.82 || r > 23 ? ORG2 : pleat ? ORG2 : u < 0.2 && r < 20 ? ORGL : ORG;
      p.dot(x + 20 + dx, y + yy, c);
    }
  }
  R(11, 41, 18, 1, ORG2); // 허리선
  // 블라우스 둥근 칼라
  E(20, 30, 7.5, 3.2, shadeOf(YEL, YEL2, 0.8)); E(16.5, 30.5, 3, 1.8, C("#ffe07a")); E(23.5, 30.5, 3, 1.8, C("#ffe07a"));
  R(18, 27, 4, 3, SKIN2); // 목
  // 양갈래(구슬 끈)
  for (const sx of [-1, 1]) { E(20 + sx * 14, 21, 3.6, 5.2, shadeOf(HAIR2, HAIR)); p.dot(x + 20 + sx * 12, y + 17, PUR); p.dot(x + 20 + sx * 13, y + 18, C("#b89ae0")); }
  // 머리
  E(20, 13, 12.5, 12.5, front ? HAIR : shadeOf(HAIR2, HAIR, 0.9));
  if (front) {
    E(20, 17, 10, 10.5, shadeOf(SKIN, SKIN2, 0.85)); // 얼굴(볼 통통)
    E(20, 22, 8.5, 5, SKIN);
    E(20, 7, 11.5, 5.5, HAIR); R(9, 6, 22, 5, HAIR); // 일자 앞머리
    for (let i = 0; i < 5; i++) R(11 + i * 4, 6, 1, 4, HAIR2);
    p.dot(x + 15, y + 3, HAIRL); p.dot(x + 16, y + 3, HAIRL); p.dot(x + 17, y + 3, HAIRL);
    R(25, 4, 3, 1, PUR); // 머리핀
    // 눈: 흰자 + 눈동자(빨간 눈일 땐 빛남)
    const ec = eyes ? C("#ff2a2a") : INK;
    for (const ex of [14.5, 25.5]) {
      E(ex, 16.5, 2.4, 1.7, WHITE);
      E(ex, 16.6, 1.3, 1.4, ec);
      R(ex - 2, 14, 4, 1, INK);
      if (eyes) p.light(x + ex, y + 16.5, C("#ff3030"), 1.2);
    }
    p.dot(x + 20, y + 19, SKIN2);
    E(13, 20, 1.8, 1, C("#f4a0a4")); E(27, 20, 1.8, 1, C("#f4a0a4"));
    R(19, 22, 3, 1, C("#d0646e"));
  } else {
    for (let i = 0; i < 6; i++) R(10 + i * 4, 4, 1, 18, HAIR2);
    R(19, 2, 1, 20, HAIRL);
  }
}
