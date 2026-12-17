// 2026 프로젝트별 공로상 인트로 장면 — fartrip (SCENES에 합쳐진다, 사용법은 INTRO_TEMPLATE.md)
// 캔버스 192×108. 위쪽 40%는 타이틀이 덮으므로 주인공 소품은 y 45 아래, 가로는 x 40~152 안에 둔다.
//
// [10 가장 먼 출장] 서울 밤 회의실, 벽 화면으로 베트남 팀과 화상 통화가 연결된다
//   → 화면 속 동료들이 '그림 같은 베트남어' 말풍선을 띄운다(글자가 꼬물거림)
//   → 바닥의 출장 가방에서 하트가 솟아 화면으로 날아가고, 말풍선이 하트·체크로 바뀐다(통했다)
//   → 가방이 폴짝 뛰어 화면 속으로 들어가 비행기가 되고, 날아간 자리부터 하노이 저녁 풍경이 열린다
//   → 호안끼엠 호수의 등불이 하나씩 켜지며 방이 따뜻해진다 → 빛기둥으로 수상자 입장(enter: "beam")
const W = 192, H = 108;
const lerp = (a, b, t) => a + (b - a) * t;
const cl = (t) => (t < 0 ? 0 : t > 1 ? 1 : t);
const ease = (t) => { t = cl(t); return t * t * (3 - 2 * t); };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const bay = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];
const dith = (x, y, v, cols) => { const n = cols.length - 1, f = cl(v) * n, i = Math.floor(f); return cols[Math.min(n, i + (f - i > bay(x, y) ? 1 : 0))]; };
function mk(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); x.imageSmoothingEnabled = false; return [c, x]; }
const px = (g, c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
const bmp = (g, rows, x, y, c) => { g.fillStyle = c; rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === "1") g.fillRect(Math.round(x) + i, Math.round(y) + j, 1, 1); }); };

// 3×5 픽셀 글씨(시계 아래 도시 이름)
const FONT = { S: ["111", "100", "111", "001", "111"], E: ["111", "100", "110", "100", "111"], O: ["111", "101", "101", "101", "111"], U: ["101", "101", "101", "101", "111"], L: ["100", "100", "100", "100", "111"],
  H: ["101", "101", "111", "101", "101"], A: ["010", "101", "111", "101", "101"], N: ["1001", "1101", "1011", "1001", "1001"], I: ["111", "010", "010", "010", "111"] };
const word = (g, s, x, y, c) => { for (const ch of s) { bmp(g, FONT[ch], x, y, c); x += FONT[ch][0].length + 1; } };
const wordW = (s) => [...s].reduce((a, ch) => a + FONT[ch][0].length + 1, -1);

// '그림 같은 베트남어': 모자·고리·물결이 얹힌 글자(4×7)
const VN = {
  e: [".1.1", "1.1.", "111.", "1...", "11..", "1...", "111."], // ế
  u: [".1.1", "1.1.", "1.11", "1.1.", "1.1.", "1.1.", ".1.."], // ữ
  o: ["11..", ".1..", ".1.1", "1.1.", "1.1.", "1.1.", ".1.."], // ở
  d: ["..1.", ".111", "..1.", ".11.", "1.1.", "1.1.", ".11."], // đ
};
const HEART5 = ["11.11", "11111", "11111", ".111.", "..1.."];
const HEART7 = [".11.11.", "1111111", "1111111", ".11111.", "..111..", "...1..."];
const CHECK7 = ["......1", ".....11", "1...11.", "11.11..", ".111...", "..1...."];
const PLANE = ["....11....", "1....11...", "111111111.", ".11111111.", "....11...."];

export const SCENE_FARTRIP = {
  fartrip() {
    const GY = 95, FL = 85, TITLE = 2200;
    const SX = 44, SY = 48, SWD = 104, SHT = 32, HZ = 19; // 벽 화면 안쪽(가로 104 × 세로 32), HZ = 화면 속 하노이 수평선
    // 시간표(ms): 통화 연결 → 말풍선 → 하트 → 말풍선이 하트로 → 가방이 화면으로 → 비행기·하노이 → 등불
    const CONNECT = 800, BUB = 2200, HEART = 2800, BURST = 3050, MORPH = 3250, FADE = 3750, HOP = 3800, FLY = 3950, PLANE0 = 4350, PLANED = 750, LIT = 5050;
    let seed = 10; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

    // ── 방(한 번만 그림): 창밖 서울 야경 · 벽 · 바닥 · 벽 화면 테두리 · 세계 시계 · 화분 ──
    const [room, r] = mk(W, H);
    px(r, "#1c2042", 0, 0, W, FL);
    for (let y = 4; y < 37; y++) for (let x = 0; x < W; x++) px(r, dith(x, y, (y - 4) / 33, ["#070a20", "#0c1130", "#141a40", "#1c234e"]), x, y);
    const stars = Array.from({ length: 30 }, () => [Math.floor(rnd() * W), 5 + Math.floor(rnd() * 14), rnd()]);
    // 남산(언덕) + N서울타워
    for (let x = 10; x < 80; x++) { const top = Math.round(30 - 8 * Math.sin(Math.PI * (x - 10) / 70)); px(r, "#121838", x, top, 1, 37 - top); }
    px(r, "#232a54", 44, 12, 2, 11); px(r, "#232a54", 43, 20, 4, 3); px(r, "#2a3260", 42, 13, 6, 3); px(r, "#ffd880", 43, 14, 4, 1); px(r, "#3a4274", 44, 7, 1, 5);
    // 빌딩 숲
    for (let x = 0; x < W;) {
      const w = 5 + Math.floor(rnd() * 8), h = 5 + Math.floor(rnd() * 12), top = 37 - h, near = x > 30 && x < 64 ? 0.5 : 1;
      if (near === 1 || h < 8) {
        px(r, rnd() < 0.5 ? "#0f1430" : "#131a3c", x, top, w, h);
        for (let yy = top + 2; yy < 36; yy += 2) for (let xx = x + 1; xx < x + w - 1; xx += 2) if (rnd() < 0.3) px(r, rnd() < 0.7 ? "#e8c068" : "#fff0b0", xx, yy);
      }
      x += w + (rnd() < 0.3 ? 1 : 0);
    }
    // 창틀
    px(r, "#2c3160", 0, 3, W, 1); for (const mx of [47, 95, 143]) px(r, "#262a52", mx, 4, 2, 33);
    px(r, "#2c3160", 0, 37, W, 3); px(r, "#3c4274", 0, 37, W, 1);
    // 벽(패널 이음매)
    px(r, "#23284e", 0, 40, W, 1);
    for (let x = 8; x < W; x += 16) px(r, "#191c3a", x, 41, 1, FL - 43);
    px(r, "#14172e", 0, FL - 2, W, 2);
    // 바닥(카펫)
    for (let y = FL; y < H; y++) for (let x = 0; x < W; x++) px(r, dith(x, y, (y - FL) / (H - FL), ["#2a2d4c", "#24273f", "#1c1f36"]), x, y);
    for (const y of [91, 99]) px(r, "#2f3254", 0, y, W, 1);
    // 벽 화면 테두리 + 카메라 + 그림자
    px(r, "#15182f", SX, SY + SHT + 2, SWD, 2);
    px(r, "#0b0d18", SX - 2, SY - 2, SWD + 4, SHT + 4);
    px(r, "#3a3f68", SX - 1, SY - 2, SWD + 2, 1); px(r, "#262a48", SX - 1, SY + SHT + 1, SWD + 2, 1);
    px(r, "#20263f", 95, SY - 2, 2, 1);
    // 세계 시계 두 개(서울 · 하노이)
    const CLK = [[22, 53, "SEOUL", 11], [170, 53, "HANOI", 9]];
    for (const [cx, cy, nm] of CLK) {
      for (let y = -7; y <= 7; y++) for (let x = -7; x <= 7; x++) { const d = Math.hypot(x, y); if (d <= 5.2) px(r, "#e4e6f0", cx + x, cy + y); else if (d <= 6.5) px(r, "#454c80", cx + x, cy + y); }
      for (const [dx, dy] of [[0, -5], [5, 0], [0, 5], [-5, 0]]) px(r, "#8a90b4", cx + dx, cy + dy);
      word(r, nm, cx - Math.floor(wordW(nm) / 2), cy + 9, "#7a82b8");
    }
    // 화분(양 끝)
    for (const cx of [5, 187]) {
      px(r, "#9a5436", cx - 4, FL - 8, 9, 8); px(r, "#b86a44", cx - 5, FL - 9, 11, 2); px(r, "#7a3e26", cx + 3, FL - 7, 1, 7);
      for (const [dx, top, c] of [[0, 64, "#3e8a52"], [-2, 68, "#2e6a42"], [2, 67, "#2e6a42"], [-1, 70, "#4a9a5a"], [1, 72, "#4a9a5a"]]) {
        for (let y = top; y < FL - 9; y++) px(r, "#2a5a3a", cx + dx + Math.round(Math.sin((y - top) / 6) * (dx < 0 ? -1 : 1)), y);
        px(r, c, cx + dx - 1, top, 3, 3); px(r, c, cx + dx + (dx < 0 ? -2 : 2), top + 3, 2, 2);
      }
    }

    // ── 화면 빛이 벽·바닥에 번지는 웅덩이(차가운 통화 빛 / 따뜻한 하노이 빛), Bayer 디더 ──
    const pool = (c1, c2) => {
      const [cv, x] = mk(W, H);
      for (let y = 38; y < H; y++) for (let xx = 0; xx < W; xx++) {
        let I;
        if (y < FL) { const dx = Math.max(SX - 2 - xx, 0, xx - (SX + SWD + 1)), dy = Math.max(SY - 2 - y, 0, y - (SY + SHT + 1)); if (!dx && !dy) continue; I = Math.max(0, 1 - Math.hypot(dx, dy) / 14) * 0.7; }
        else { const f = (y - FL) / (H - FL), hw = 60 + f * 36; I = Math.pow(cl(1 - Math.abs(xx - 96) / hw), 0.8) * (0.7 - f * 0.4); }
        const b = bay(xx, y);
        if (I > 0.55 + b * 0.45) px(x, c2, xx, y); else if (I > b) px(x, c1, xx, y);
      }
      return cv;
    };
    const coolPool = pool("#0c1230", "#16204a"), warmPool = pool("#26140a", "#422410");

    // ── 화면 속 하노이 저녁(한 번만 그림): 노을 · 일몰 · 거리 · 호수 · 거북탑 · 붉은 다리 · 버드나무 ──
    const [hn, h] = mk(SWD, SHT);
    for (let y = 0; y <= HZ; y++) for (let x = 0; x < SWD; x++) px(h, dith(x, y, y / HZ, ["#2a2052", "#4a2c6c", "#8a3e7a", "#d0606c", "#f49a62", "#ffc884"]), x, y);
    for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) { const d = Math.hypot(x + 0.5, y + 0.5) / 4.6; if (d <= 1 && 15 + y < HZ) px(h, d < 0.6 ? "#fff2b8" : "#ffd27a", 80 + x, 15 + y); }
    // 먼 거리: 좁고 긴 집들 + 가로수
    for (let x = 0; x < SWD; x++) { const t = 1 + Math.round(1.2 * Math.sin(x * 0.7) + Math.sin(x * 1.9 + 1)); px(h, "#3a2848", x, HZ - 1 - Math.max(0, t), 1, Math.max(0, t) + 1); }
    for (const [x, w, hh] of [[0, 5, 6], [6, 4, 8], [11, 5, 5], [36, 4, 6], [41, 5, 4], [86, 4, 7], [91, 5, 5]]) {
      px(h, "#34243f", x, HZ - hh, w, hh); px(h, "#4a3456", x, HZ - hh, w, 1);
      for (let yy = HZ - hh + 2; yy < HZ - 1; yy += 2) for (let xx = x + 1; xx < x + w - 1; xx += 2) if (rnd() < 0.55) px(h, "#ffc860", xx, yy);
    }
    // 호수(하늘이 비침)
    for (let y = HZ; y < SHT; y++) for (let x = 0; x < SWD; x++) px(h, dith(x, y, (y - HZ) / (SHT - HZ), ["#c8707a", "#7a4c80", "#46407a", "#262c60", "#161c46"]), x, y);
    px(h, "#f0a878", 0, HZ, SWD, 1);
    // 거북탑(작은 섬 위 3층 탑)
    const TX = 62;
    px(h, "#2a4a3a", TX - 8, HZ - 1, 17, 2); px(h, "#3e7a4a", TX - 6, HZ - 2, 13, 1); px(h, "#1e3a2e", TX - 7, HZ + 1, 15, 1);
    for (const [y0, y1, w] of [[13, 18, 4], [9, 13, 3], [6, 9, 2]]) {
      px(h, "#e4d4ac", TX - w, y0, w * 2 + 1, y1 - y0); px(h, "#b8a480", TX + w, y0, 1, y1 - y0);
      px(h, "#7a5a40", TX - w - 1, y0 - 1, w * 2 + 3, 1);
      for (let xx = TX - w + 1; xx < TX + w; xx += 2) px(h, "#5a3e30", xx, y0 + 1, 1, Math.max(1, y1 - y0 - 2));
    }
    px(h, "#7a5a40", TX, 4, 1, 2);
    for (let y = HZ + 2; y < HZ + 9; y += 2) px(h, "#8a7486", TX - 3 + ((y >> 1) & 1), y, 7 - ((y - HZ) >> 1), 1); // 물그림자
    // 붉은 다리(테훅교): 아치 상판·난간·기둥 + 물에 비친 붉은 빛
    const deck = (x) => HZ - 1 - Math.round(4 * Math.sin(Math.PI * (x - 4) / 42));
    for (let x = 4; x <= 46; x++) {
      const d = deck(x);
      px(h, "#ff6a5a", x, d - 3); if (x % 3 === 1) px(h, "#c82a34", x, d - 2, 1, 2);
      px(h, "#d8303a", x, d, 1, 2); px(h, "#7a1a26", x, d + 2);
      if (x % 2 === 0) px(h, "#8a3a52", x, HZ + (HZ - d) + 2);
    }
    for (const x of [4, 5, 45, 46]) px(h, "#8a1a26", x, deck(x) + 2, 1, HZ + 2 - deck(x));
    // 버드나무(오른쪽 끝)
    px(h, "#3a2a2a", 100, 6, 2, HZ - 6);
    for (let s = 0; s < 9; s++) { const sx = 92 + s * 1.5, len = 6 + ((s * 5) % 7); for (let k = 0; k < len; k++) px(h, (k + s) % 3 ? "#3a6a3a" : "#5a8a4a", sx + Math.round(Math.sin(k / 3) * 0.6), 2 + k); }
    px(h, "#2e5a32", 92, 1, 13, 2);
    // 등불 줄(위쪽 두 가닥) — 등불은 매 프레임 켠다
    const lanterns = [];
    for (const [x0, x1] of [[-2, 52], [52, 106]]) {
      for (let x = Math.max(0, x0); x < Math.min(SWD, x1); x++) { const u = (x - x0) / (x1 - x0); px(h, "#2a1a24", x, Math.round(4 * 4 * u * (1 - u) * 0.75)); }
      for (let x = x0 + 6; x < x1 - 2; x += 7) { const u = (x - x0) / (x1 - x0); lanterns.push([x, Math.round(3 * 4 * u * (1 - u)) + 1]); }
    }
    lanterns.sort((a, b) => Math.abs(a[0] - 52) - Math.abs(b[0] - 52)); // 가운데부터 밖으로 켜진다

    // ── 출장 가방(손잡이 · 골 · 탑승권 스티커 · 바퀴) ──
    const [bag, b] = mk(18, 22);
    px(b, "#5a6078", 6, 0, 6, 1); px(b, "#8a90a8", 6, 1, 1, 4); px(b, "#8a90a8", 11, 1, 1, 4);
    px(b, "#e8a83a", 1, 5, 16, 15); px(b, "#e8a83a", 2, 4, 14, 1);
    px(b, "#ffd070", 1, 5, 1, 14); px(b, "#ffd070", 2, 4, 13, 1);
    px(b, "#b87a24", 16, 5, 1, 15); px(b, "#b87a24", 2, 19, 14, 1);
    for (const x of [4, 7, 10, 13]) px(b, "#c88a2a", x, 6, 1, 12);
    px(b, "#5a3a1a", 1, 4, 2, 2); px(b, "#5a3a1a", 15, 4, 2, 2); px(b, "#5a3a1a", 1, 18, 2, 2); px(b, "#5a3a1a", 15, 18, 2, 2);
    // 손잡이에 매단 짐표(탑승권)
    px(b, "#ffffff", 12, 3); px(b, "#e4e8f4", 12, 5, 5, 7); px(b, "#3a6ad8", 12, 5, 5, 2); px(b, "#2a2f5a", 13, 8, 3, 1); px(b, "#2a2f5a", 13, 10, 2, 1);
    // 여행 스티커(빨간 동그라미)
    px(b, "#e84848", 3, 14, 3, 3); px(b, "#e84848", 2, 15, 5, 1); px(b, "#ffffff", 4, 15);
    px(b, "#2a2a3a", 2, 20, 3, 2); px(b, "#2a2a3a", 13, 20, 3, 2);
    const BAG_X = 96, BAG_FOOT = 94, HX = 107, HY = SY + 7; // 하트가 머무는 곳: 가운데 타일의 빈 벽(얼굴을 가리지 않게)

    // ── 화상 통화 화면 ──
    const TILE = [
      { bg: "#5a4038", hair: "#1a1418", shirt: "#f0f0f8", long: 1 },
      { bg: "#2a4a5a", hair: "#2a2020", shirt: "#4a7ad8", glasses: 1 },
      { bg: "#3e4a34", hair: "#3a2418", shirt: "#e86a4a", bun: 1 },
    ];
    const tileX = (i) => SX + 2 + i * 34, TY = SY + 2;
    function face(g, i, ms, mood) {
      const T = TILE[i], x0 = tileX(i), cx = x0 + 16, hy = TY + 9;
      px(g, T.bg, x0, TY, 32, 24);
      if (i === 0) { px(g, "#d8283a", x0 + 22, TY + 2, 9, 6); bmp(g, ["..1..", "11111", ".111.", ".1.1."], x0 + 24, TY + 3, "#ffd84a"); }
      if (i === 1) { px(g, "#7aaac0", x0 + 22, TY + 2, 8, 7); px(g, "#2a4a5a", x0 + 25, TY + 2, 1, 7); px(g, "#2a4a5a", x0 + 22, TY + 5, 8, 1); }
      if (i === 2) { px(g, "#8a5a3a", x0 + 26, TY + 9, 4, 4); for (const [dx, dy] of [[0, 0], [-2, 2], [2, 2], [-1, 4], [1, 5]]) px(g, "#5aa05a", x0 + 27 + dx, TY + 3 + dy, 2, 2); }
      px(g, "#0003", x0, TY + 22, 32, 2);
      if (T.long) px(g, T.hair, cx - 6, hy, 13, 12);
      px(g, T.shirt, cx - 9, hy + 11, 19, TY + 24 - hy - 11); px(g, T.shirt, cx - 7, hy + 10, 15, 1);
      px(g, "#d8a47c", cx - 1, hy + 9, 3, 2);
      px(g, "#f2c9a0", cx - 4, hy + 1, 9, 8); px(g, "#f2c9a0", cx - 3, hy, 7, 9);
      px(g, "#d8a47c", cx + 4, hy + 2, 1, 6);
      px(g, T.hair, cx - 4, hy - 1, 9, 2); px(g, T.hair, cx - 5, hy, 2, 4); px(g, T.hair, cx + 4, hy, 2, 4);
      if (T.bun) px(g, T.hair, cx - 2, hy - 4, 5, 3);
      if (i === 1) { px(g, T.hair, cx - 3, hy - 2, 2, 1); px(g, T.hair, cx + 1, hy - 2, 2, 1); }
      const blink = (Math.floor(ms / 90) + i * 11) % 34 === 0;
      if (blink) { px(g, "#2a1a1a", cx - 3, hy + 4, 2, 1); px(g, "#2a1a1a", cx + 2, hy + 4, 2, 1); }
      else { px(g, "#2a1a1a", cx - 2, hy + 3, 1, 2); px(g, "#2a1a1a", cx + 2, hy + 3, 1, 2); }
      if (T.glasses) { g.fillStyle = "#3a3450"; for (const ex of [cx - 3, cx + 1]) { g.fillRect(ex, hy + 2, 3, 1); g.fillRect(ex, hy + 5, 3, 1); } g.fillRect(cx - 4, hy + 3, 1, 2); g.fillRect(cx + 4, hy + 3, 1, 2); g.fillRect(cx, hy + 3, 1, 1); }
      if (mood === 2) { px(g, "#8a2a3a", cx - 2, hy + 6); px(g, "#8a2a3a", cx + 2, hy + 6); px(g, "#8a2a3a", cx - 1, hy + 7, 3, 1); px(g, "#ff9aa0", cx - 4, hy + 6); px(g, "#ff9aa0", cx + 4, hy + 6); }
      else if (mood === 1 && Math.floor(ms / 120 + i) % 2) px(g, "#7a2a36", cx - 1, hy + 6, 2, 2);
      else px(g, "#a04a4a", cx - 1, hy + 7, 2, 1);
    }

    // ── 말풍선: 위치 · 글자 픽셀 · 바뀔 아이콘 픽셀(픽셀마다 순서가 달라 번지듯 바뀐다) ──
    const WORDS = [["e", "u", "o"], ["d", "o", "e"], ["u", "d", "o"]];
    const ICON = [[HEART7, "#ff4a6a"], [CHECK7, "#2aa86a"], [HEART7, "#ff4a6a"]];
    const bubs = WORDS.map((wd, i) => {
      const bx = tileX(i) + 1, by = SY - 1, glyph = [], icon = [];
      wd.forEach((k, j) => VN[k].forEach((row, y) => [...row].forEach((v, x) => { if (v === "1") glyph.push([j * 5 + x, y, rnd(), j]); })));
      ICON[i][0].forEach((row, y) => [...row].forEach((v, x) => { if (v === "1") icon.push([3 + x, y, rnd()]); }));
      return { bx, by, glyph, icon, col: ICON[i][1], at: BUB + i * 170, mo: MORPH + i * 110 };
    });
    const BW = 18, BH = 11;
    function bubble(g, bb, ms) {
      const k = ease((ms - bb.at) / 150); if (k <= 0) return;
      const fa = cl((ms - FADE) / 300); if (fa >= 1) return;
      const lift = Math.round(fa * 3);
      g.globalAlpha = 1 - fa;
      const w = Math.max(2, Math.round(BW * k)), hh = Math.max(2, Math.round(BH * k)), x = bb.bx + 13 - Math.round(13 * k), y = bb.by + BH - hh - lift;
      px(g, "#b8c0e0", x + 1, y + hh, w - 2, 1);
      px(g, "#ffffff", x + 1, y, w - 2, hh); px(g, "#ffffff", x, y + 1, w, hh - 2);
      if (k >= 1) {
        px(g, "#ffffff", bb.bx + 12, y + BH, 2, 1); px(g, "#ffffff", bb.bx + 13, y + BH + 1, 1, 1);
        const m = cl((ms - bb.mo) / 380), cx0 = bb.bx + 2, cy0 = y + 2;
        // 글자는 꼬물꼬물(그림처럼 보이는 베트남어) → 픽셀마다 사라짐
        g.fillStyle = "#2a2f5a";
        for (const [gx, gy, rr, j] of bb.glyph) if (rr >= m) g.fillRect(cx0 + gx, cy0 + gy + (m === 0 && Math.floor(ms / 170 + j * 1.7 + bb.bx) % 3 === 0 ? -1 : 0), 1, 1);
        g.fillStyle = bb.col;
        for (const [ix, iy, rr] of bb.icon) if (rr < m) g.fillRect(cx0 + ix, cy0 + iy, 1, 1);
        if (m >= 1 && bb.col !== "#2aa86a") px(g, "#ffc0cc", cx0 + 4, cy0 + 1);
        // 다 바뀌는 순간 반짝
        const sp = ms - bb.mo - 380;
        if (sp > 0 && sp < 260) { const d = 2 + Math.floor(sp / 70); g.fillStyle = "#fff0a0"; for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.fillRect(bb.bx + 9 + sx * (BW / 2 + d - 6), y + 5 + sy * (BH / 2 + d - 4), 1, 1); }
      }
      g.globalAlpha = 1;
    }

    const bagPos = (ms) => {
      // 기본: 바닥 가운데. HEART 때 살짝 폴짝, HOP에서 웅크렸다가 FLY 동안 화면 왼쪽(56,62)으로 날아들며 작아진다
      if (ms < HOP) { const j = ms > HEART - 80 && ms < HEART + 120 ? 2 : 0; return { x: BAG_X, y: BAG_FOOT - j, sx: 1, sy: 1 }; }
      if (ms < FLY) { const q = Math.sin(Math.PI * cl((ms - HOP) / (FLY - HOP))); return { x: BAG_X, y: BAG_FOOT, sx: 1 + 0.15 * q, sy: 1 - 0.2 * q }; }
      const t = ease((ms - FLY) / (PLANE0 - FLY)), s = lerp(1, 0.3, t);
      return { x: lerp(BAG_X, SX + 12, t), y: lerp(BAG_FOOT, SY + 18, t) - Math.sin(Math.PI * t) * 14, sx: s, sy: s };
    };
    const planeAt = (t) => [lerp(12, 120, t), lerp(15, 12, t) - Math.sin(Math.PI * t) * 6];
    const handAt = (sec, len, cx, cy) => [cx + Math.cos(sec) * len, cy + Math.sin(sec) * len];
    const line = (g, x0, y0, x1, y1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let k = 0; k <= n; k++) g.fillRect(Math.round(lerp(x0, x1, k / n)), Math.round(lerp(y0, y1, k / n)), 1, 1); };
    let warm = 0, lit = 0;

    return {
      cast: { ground: GY, at: 5100, walk: 1500, from: "sides" },
      title: { color: "#fff6e8", shadow: "#16183e", glow: "#7aa8ff88" },
      back(g, ms) {
        const pt = cl((ms - PLANE0) / PLANED); // 비행 진행
        warm = ease((ms - PLANE0 - 250) / 900); lit = cl((ms - LIT) / 700);
        g.drawImage(room, 0, 0);
        // 창밖: 별 반짝 + 타워 꼭대기 빨간 불
        for (const [x, y, rr] of stars) if ((Math.floor(ms / 400) + Math.floor(rr * 9)) % 5) px(g, "#fff6d0", x, y);
        if (Math.floor(ms / 600) % 2) px(g, "#ff4a4a", 44, 6);
        // 세계 시계: 서울 11시, 하노이 9시(두 시간 차), 초침이 돈다
        g.fillStyle = "#1e2348";
        for (const [cx, cy, , hr] of CLK) {
          const ma = -Math.PI / 2 + ms / 6000, ha = (hr / 12) * Math.PI * 2 - Math.PI / 2 + ms / 72000;
          line(g, cx, cy, ...handAt(ha, 3, cx, cy)); line(g, cx, cy, ...handAt(ma, 4.4, cx, cy));
          px(g, "#e8484a", cx, cy);
        }
        // 화면 빛(차가운 → 따뜻한)
        g.globalCompositeOperation = "lighter";
        g.globalAlpha = (ms < CONNECT ? 0.5 + 0.2 * Math.sin(ms / 120) : 1) * (1 - warm); g.drawImage(coolPool, 0, 0);
        g.globalAlpha = warm * (0.7 + 0.3 * lit); g.drawImage(warmPool, 0, 0);
        g.globalAlpha = 1; g.globalCompositeOperation = "source-over";

        // ── 벽 화면 ──
        g.save(); g.beginPath(); g.rect(SX, SY, SWD, SHT); g.clip();
        px(g, "#121830", SX, SY, SWD, SHT);
        // 연결 중: 가운데 점 세 개가 통통 + 동그란 신호
        if (ms < CONNECT + 260) {
          const rr = (ms % 900) / 900 * 11; g.fillStyle = `rgba(120,170,255,${0.5 * (1 - rr / 11)})`;
          for (let a = 0; a < 6.28; a += 0.35) g.fillRect(Math.round(96 + Math.cos(a) * rr), Math.round(SY + 13 + Math.sin(a) * rr * 0.8), 1, 1);
          for (let i = 0; i < 3; i++) px(g, "#c8d8ff", 93 + i * 3, SY + 13 - (Math.floor(ms / 150) % 3 === i ? 1 : 0));
        }
        // 동료 타일: 하나씩 켜진다
        const mood = (i) => (ms > bubs[i].mo + 200 ? 2 : ms > bubs[i].at && ms < HEART + 150 ? 1 : 0);
        for (let i = 0; i < 3; i++) {
          const on = ms - (CONNECT + i * 130); if (on < 0) continue;
          face(g, i, ms, mood(i));
          if (on < 110) px(g, `rgba(255,255,255,${0.85 * (1 - on / 110)})`, tileX(i), TY, 32, 24);
        }
        // 아래 막대: 마이크 · 카메라 · 끊기(빨강)
        if (ms > CONNECT) { px(g, "#0c1020", SX, SY + 27, SWD, 5); px(g, "#c8d0e8", SX + 40, SY + 28, 2, 3); px(g, "#c8d0e8", SX + 45, SY + 29, 3, 2); px(g, "#e83a4a", SX + 50, SY + 29, 5, 2); px(g, "#c8d0e8", SX + 58, SY + 29, 1, 2); px(g, "#c8d0e8", SX + 60, SY + 29, 1, 2); px(g, "#3ae07a", SX + 3, SY + 29, 2, 2); }
        // 하노이: 비행기가 지나간 자리부터 열린다
        if (pt > 0) {
          const [plx] = planeAt(pt), edge = Math.min(SWD, Math.round(plx));
          g.save(); g.beginPath(); g.rect(SX, SY, edge, SHT); g.clip();
          g.drawImage(hn, SX, SY);
          // 해 반사 기둥 + 등불 반사가 물에 일렁
          for (let y = HZ + 1; y < SHT; y++) { const w = 1 + ((y + Math.floor(ms / 140)) % 3), o = Math.round(Math.sin(y * 1.3 + ms / 300)); px(g, y % 2 ? "#ffd27a" : "#ffb070", SX + 80 - w + o, SY + y, w * 2, 1); }
          for (let y = HZ + 3; y < SHT; y += 3) { const x = (y * 37 + Math.floor(ms / 60)) % (SWD + 20) - 10; px(g, "#c8a0c8", SX + x, SY + y, 3, 1); }
          // 다리 위 세 사람이 손을 흔든다
          for (const [k, x] of [[0, 20], [1, 24], [2, 28]]) {
            const d = deck(x); px(g, TILE[k].shirt, SX + x, SY + d - 4, 1, 2); px(g, "#f2c9a0", SX + x, SY + d - 5); px(g, TILE[k].hair, SX + x, SY + d - 6);
            if (ms > PLANE0 + PLANED * 0.5) px(g, "#f2c9a0", SX + x + 1, SY + d - 5 - (Math.floor(ms / 160 + k) % 2));
          }
          // 등불: 가운데부터 하나씩 켜진다
          lanterns.forEach(([x, y], i) => {
            const on = ms > LIT + i * 45, c = i % 2 ? "#ffc83a" : "#ff4a3a";
            px(g, "#3a1a1a", SX + x, SY + y); px(g, on ? c : i % 2 ? "#7a5a3a" : "#6a2a3a", SX + x - 1, SY + y + 1, 3, 3);
            if (on) { px(g, "#fff0a0", SX + x, SY + y + 2); px(g, c, SX + x, SY + y + 4); }
          });
          if (lit > 0) {
            g.globalCompositeOperation = "lighter";
            lanterns.forEach(([x, y], i) => { if (ms < LIT + i * 45) return; const a = 0.28 * cl((ms - LIT - i * 45) / 200) * (0.85 + 0.15 * Math.sin(ms / 200 + i)); const rg = g.createRadialGradient(SX + x, SY + y + 2, 0, SX + x, SY + y + 2, 6); rg.addColorStop(0, `rgba(255,190,90,${a})`); rg.addColorStop(1, "rgba(255,190,90,0)"); g.fillStyle = rg; g.fillRect(SX + x - 6, SY + y - 4, 12, 12); });
            g.globalCompositeOperation = "source-over";
          }
          g.restore();
          // 비행 경계선 + 지나간 항로 점선 + 비행기
          if (pt < 1) { g.fillStyle = "rgba(255,236,200,.55)"; g.fillRect(SX + edge, SY, 1, SHT); }
          const n = Math.floor(pt * 40);
          for (let k = 0; k < n; k++) { const [x, y] = planeAt(k / 40); if (k % 2 === Math.floor(ms / 300) % 2 || pt < 1) { g.fillStyle = pt < 1 ? "rgba(255,255,255,.9)" : "rgba(255,250,235,.7)"; g.fillRect(SX + Math.round(x), SY + Math.round(y), 1, 1); } }
          if (pt < 1) { const [x, y] = planeAt(pt); bmp(g, PLANE, SX + x - 5, SY + y - 2, "#ffffff"); px(g, "#3a6ad8", SX + x - 2, SY + y, 4, 1); px(g, "#e8484a", SX + x - 5, SY + y - 2, 1, 1); }
        }
        // 화면 유리 반사
        g.fillStyle = "rgba(255,255,255,.05)"; for (let k = 0; k < 18; k++) { g.fillRect(SX + 70 + k, SY + 18 - k, 2, 1); g.fillRect(SX + 82 + k, SY + 20 - k, 1, 1); }
        g.restore();
        // 카메라 불(연결되면 초록)
        px(g, ms > CONNECT ? "#3ae07a" : "#20263f", 96, SY - 2);

        // ── 말풍선 ──
        for (const bb of bubs) bubble(g, bb, ms);

        // ── 가방 → 하트 → 말풍선으로 흩어지는 빛 ──
        if (ms > HEART && ms < BURST + 60) {
          // 가방에서 하트가 퐁 솟는다(흰 테두리로 화면 위에서도 또렷하게)
          const t = ease((ms - HEART) / (BURST - HEART)), x = Math.round(lerp(BAG_X, HX, t)), y = Math.round(lerp(BAG_FOOT - 22, HY, t) - Math.sin(Math.PI * t) * 3), big = ms >= BURST || (ms - HEART) % 240 < 120;
          const hb = big ? HEART7 : HEART5, ox = big ? 3 : 2;
          for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) bmp(g, hb, x - ox + dx, y - 3 + dy, "#ffffff");
          bmp(g, hb, x - ox, y - 3, ms >= BURST ? "#ffb0c0" : "#ff4a6a"); px(g, "#ffd0d8", x - ox + 1, y - 2);
        }
        if (ms > BURST && ms < MORPH + 240) {
          // 하트가 세 갈래 빛으로 갈라져 말풍선마다 꽂힌다
          bubs.forEach((bb, i) => {
            const t = cl((ms - BURST - i * 60) / (MORPH - BURST)); if (t <= 0 || t >= 1) return;
            for (let k = 5; k >= 0; k--) { const u = t - k * 0.06; if (u < 0) continue; const x = Math.round(lerp(HX, bb.bx + 9, u)), y = Math.round(lerp(HY, bb.by + 5, u) - Math.sin(Math.PI * u) * 5); if (k) px(g, k < 3 ? "#ffb0c0" : "#ff7a9a", x, y); else { px(g, "#ffffff", x - 1, y - 1, 3, 3); px(g, "#ff4a6a", x, y); } }
          });
        }
        // ── 출장 가방 ──
        if (ms < PLANE0) {
          const p = bagPos(ms), w = Math.max(1, Math.round(18 * p.sx)), hh = Math.max(1, Math.round(22 * p.sy));
          if (ms < FLY) px(g, "#0004", BAG_X - 9, BAG_FOOT, 18, 2);
          // 탑승권 스티커가 반짝(가방이 날기 직전)
          g.drawImage(bag, Math.round(p.x - w / 2), Math.round(p.y - hh), w, hh);
          if (ms > HOP - 300 && ms < FLY && Math.floor(ms / 80) % 2) px(g, "#ffffff", Math.round(p.x - w / 2) + 12, Math.round(p.y - hh) + 5, 5, 1);
        } else if (ms < FLY + 1200) {
          // 가방이 날아오른 자리의 그림자가 옅어진다
          g.globalAlpha = cl(1 - (ms - FLY) / 400); px(g, "#0004", BAG_X - 9, BAG_FOOT, 18, 2); g.globalAlpha = 1;
        }
      },
      front(g, ms) {
        // 가방이 화면으로 들어가는 순간: 동그랗게 번지는 빛
        const f = ms - PLANE0;
        if (f > -60 && f < 320) {
          g.globalCompositeOperation = "lighter";
          const rr = 2 + Math.max(0, f) / 320 * 12, cx = SX + 12, cy = SY + 15;
          g.fillStyle = `rgba(255,240,200,${0.9 * (1 - Math.max(0, f) / 320)})`;
          for (let a = 0; a < 6.28; a += 0.25) g.fillRect(Math.round(cx + Math.cos(a) * rr), Math.round(cy + Math.sin(a) * rr), 1, 1);
          const rg = g.createRadialGradient(cx, cy, 0, cx, cy, 10); rg.addColorStop(0, `rgba(255,240,200,${0.6 * (1 - Math.max(0, f) / 320)})`); rg.addColorStop(1, "rgba(255,240,200,0)"); g.fillStyle = rg; g.fillRect(cx - 10, cy - 10, 20, 20);
          g.globalCompositeOperation = "source-over";
        }
        // 등불이 켜지면 방 전체가 따뜻해진다
        if (lit > 0) { g.fillStyle = `rgba(255,150,70,${0.07 * lit})`; g.fillRect(0, 0, W, H); }
      },
    };
  },
};
