// 2026 프로젝트별 공로상 인트로 장면(SCENES에 합쳐진다 — 사용법은 INTRO_TEMPLATE.md)
// 엑셀 '유플리트송년회_프로젝트별공로상_문구_20261216_v2' 2026 탭의 번호를 주석에 적는다.
// 캔버스 192×108. 위쪽 40%는 타이틀이 덮으므로 주인공 소품은 y 45 아래, 가로는 x 40~152 안에 둔다.
const W = 192, H = 108;
const lerp = (a, b, t) => a + (b - a) * t;
const cl = (t) => (t < 0 ? 0 : t > 1 ? 1 : t);
const ease = (t) => { t = cl(t); return t * t * (3 - 2 * t); };
const mix = (c1, c2, t) => `rgb(${c1.map((v, i) => Math.round(lerp(v, c2[i], cl(t)))).join(",")})`;
const seeded = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
const px = (g, c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
// 비트맵: 문자열 줄 배열, X(또는 지정 문자)가 칠해지는 칸
function bmp(g, rows, x, y, c, s = 1) {
  g.fillStyle = c; x = Math.round(x); y = Math.round(y);
  for (let r = 0; r < rows.length; r++) for (let q = 0; q < rows[r].length; q++) if (rows[r][q] === "X") g.fillRect(x + q * s, y + r * s, s, s);
}
const HEART7 = [".XX.XX.", "XXXXXXX", "XXXXXXX", ".XXXXX.", "..XXX..", "...X..."];
const HEART5 = [".X.X.", "XXXXX", ".XXX.", "..X.."];
// 3×5 픽셀 글자(필요한 것만)
const F = {
  L: ["X..", "X..", "X..", "X..", "XXX"], V: ["X.X", "X.X", "X.X", "X.X", ".X."], M: ["X.X", "XXX", "XXX", "X.X", "X.X"],
  A: [".X.", "X.X", "XXX", "X.X", "X.X"], X: ["X.X", "X.X", ".X.", "X.X", "X.X"], U: ["X.X", "X.X", "X.X", "X.X", "XXX"], P: ["XX.", "X.X", "XX.", "X..", "X.."],
  "!": [".X.", ".X.", ".X.", "...", ".X."], "?": ["XX.", "..X", ".X.", "...", ".X."], ".": ["...", "...", "...", "...", ".X."], " ": ["...", "...", "...", "...", "..."],
  0: ["XXX", "X.X", "X.X", "X.X", "XXX"], 1: [".X.", "XX.", ".X.", ".X.", "XXX"], 2: ["XX.", "..X", ".X.", "X..", "XXX"], 3: ["XX.", "..X", ".X.", "..X", "XX."],
  4: ["X.X", "X.X", "XXX", "..X", "..X"], 5: ["XXX", "X..", "XX.", "..X", "XX."], 6: [".XX", "X..", "XXX", "X.X", "XXX"], 7: ["XXX", "..X", ".X.", ".X.", ".X."],
  8: ["XXX", "X.X", "XXX", "X.X", "XXX"], 9: ["XXX", "X.X", "XXX", "..X", "XX."],
};
function text(g, s, x, y, c, sc = 1) { for (const ch of String(s)) { if (F[ch]) bmp(g, F[ch], x, y, c, sc); x += 4 * sc; } }
// 점선이 아닌 1px 원(퍼지는 고리)
function ring(g, cx, cy, r, c) { g.fillStyle = c; const n = Math.max(12, Math.round(r * 6)); for (let i = 0; i < n; i++) { const a = (i / n) * 6.283; g.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r * 0.9), 1, 1); } }

export const AWARD_SCENES = {
  // ── 6. [온기를 건네는 사람] 상 — KB스타뱅킹 sLLM 자연어 기반 AI 서비스 구축 ──
  // 데이터 비가 내리는 차가운 밤, 말풍선만 "…"으로 뱉으며 떨고 있는 AI 로봇 → 왼쪽에서 따뜻한 하트 불빛이 날아와 닿는다
  // → 로봇이 웃고(^ ^), 화면 전체가 노을빛으로 데워지며 눈 덮인 땅에 꽃이 핀다 → 수상자가 왼쪽에서 걸어 와 로봇 곁에 선다
  warmth() {
    const GY = 86, RX = 116, ORB0 = 2200, TOUCH = 3500;
    const rnd = seeded(11);
    const bits = Array.from({ length: 52 }, () => [rnd() * W, rnd() * H, 0.5 + rnd() * 0.8, rnd()]);
    const flowers = Array.from({ length: 40 }, (_, i) => { const x = Math.floor(rnd() * W), y = GY + 3 + Math.floor(rnd() * (H - GY - 5)); return [x, y, Math.abs(x - RX) * 7 + rnd() * 260, ["#ff7aa8", "#ffd86a", "#fff3f0", "#ffa060"][i % 4]]; });
    const tufts = Array.from({ length: 22 }, (_, i) => [(i * 31 + 7) % W, GY + 4 + ((i * 11) % 16)]);
    let k = 0;
    const robot = (g, ms) => {
      const cold = 1 - k, sh = cold > 0.5 && Math.floor(ms / 90) % 2 ? 1 : 0, x = RX + sh, by = GY;
      const body = mix([128, 150, 190], [196, 200, 222], k), dark = mix([86, 104, 146], [150, 150, 184], k), lite = mix([180, 200, 236], [236, 236, 248], k);
      px(g, "#0003", x - 9, by, 18, 2);
      px(g, dark, x - 5, by - 4, 3, 4); px(g, dark, x + 2, by - 4, 3, 4);           // 다리
      px(g, body, x - 7, by - 17, 14, 13); px(g, lite, x - 7, by - 17, 14, 1); px(g, dark, x + 6, by - 17, 1, 13); // 몸
      // 가슴 패널: 차가울 땐 깜빡이는 파란 불, 데워지면 뛰는 하트
      px(g, "#16203a", x - 3, by - 14, 7, 6);
      if (k < 0.5) { if (Math.floor(ms / 400) % 2) px(g, "#5ad0ff", x - 1, by - 12, 3, 2); }
      else { const beat = Math.floor(ms / 300) % 2; bmp(g, HEART5, x - 2, by - 13 - beat * 0, beat ? "#ff5a8a" : "#ff8ab0"); }
      // 팔: 차가울 땐 몸을 감싸고, 데워지면 오른팔을 흔든다
      if (k < 0.6) { px(g, dark, x - 9, by - 15, 2, 8); px(g, dark, x + 7, by - 15, 2, 8); }
      else { px(g, dark, x - 9, by - 15, 2, 8); const up = Math.floor(ms / 260) % 2; px(g, dark, x + 7, by - 15 - 6, 2, 7); px(g, dark, x + 8 + up, by - 23, 2, 3); }
      // 머리 + 화면 얼굴
      px(g, body, x - 8, by - 29, 16, 11); px(g, lite, x - 8, by - 29, 16, 1); px(g, dark, x + 7, by - 29, 1, 11);
      px(g, k < 0.5 ? "#0c1a30" : "#2a1420", x - 6, by - 27, 12, 7);
      if (k < 0.5) { px(g, "#5ad0ff", x - 4, by - 24, 3, 1); px(g, "#5ad0ff", x + 2, by - 24, 3, 1); }
      else {
        const ey = "#ffe0b0"; px(g, ey, x - 4, by - 24, 1, 1); px(g, ey, x - 3, by - 25, 1, 1); px(g, ey, x - 2, by - 24, 1, 1);
        px(g, ey, x + 2, by - 24, 1, 1); px(g, ey, x + 3, by - 25, 1, 1); px(g, ey, x + 4, by - 24, 1, 1);
        px(g, "#ff7a9a", x - 5, by - 22, 2, 1); px(g, "#ff7a9a", x + 4, by - 22, 2, 1);
      }
      // 안테나
      px(g, dark, x, by - 33, 1, 4); px(g, k < 0.5 ? (Math.floor(ms / 500) % 2 ? "#5ad0ff" : "#2a5a80") : "#ffb84a", x - 1, by - 35, 3, 2);
      // 서리(차가울 때)
      if (cold > 0.3) { g.globalAlpha = cold; px(g, "#eef6ff", x - 8, by - 30, 16, 1); px(g, "#eef6ff", x - 6, by - 18, 2, 1); px(g, "#eef6ff", x + 2, by - 18, 3, 1); px(g, "#dfeeff", x - 7, by - 4, 1, 2); px(g, "#dfeeff", x + 5, by - 4, 1, 2); g.globalAlpha = 1; }
    };
    const bubble = (g, ms) => {
      // 0.9초마다 머리 위로 말풍선이 떠오른다(차가울 땐 "…", 데워지면 하트)
      for (let n = Math.floor(ms / 900); n >= Math.max(0, Math.floor(ms / 900) - 1); n--) {
        const t = (ms - n * 900) / 1500; if (t < 0 || t > 1) continue;
        const warm = n * 900 > TOUCH, x = RX + 7 + Math.round(Math.sin(t * 3 + n) * 2), y = Math.round(GY - 38 - t * 12);
        g.globalAlpha = t < 0.15 ? t / 0.15 : t > 0.75 ? (1 - t) / 0.25 : 1;
        px(g, warm ? "#ffffff" : "#cfe0ff", x, y, 11, 7); px(g, warm ? "#ffffff" : "#cfe0ff", x + 1, y - 1, 9, 1); px(g, warm ? "#ffffff" : "#cfe0ff", x + 1, y + 7, 9, 1); px(g, warm ? "#ffffff" : "#cfe0ff", x + 1, y + 8, 2, 1);
        if (warm) bmp(g, HEART5, x + 3, y + 1, "#ff5a8a");
        else for (let d = 0; d < 3; d++) if (Math.floor(ms / 200) % 4 > d) px(g, "#3a6aa0", x + 2 + d * 3, y + 3, 1, 1);
        g.globalAlpha = 1;
      }
    };
    return {
      cast: { ground: GY, at: 3900, walk: 1700, from: "left", cx: 84 },
      title: { color: "#fff4ec", shadow: "#3a1a2a", glow: "#ff9a7a88" },
      back(g, ms) {
        k = ease((ms - TOUCH) / 1600);
        const sk = g.createLinearGradient(0, 0, 0, GY);
        sk.addColorStop(0, mix([8, 14, 38], [255, 140, 120], k)); sk.addColorStop(1, mix([26, 46, 92], [255, 214, 168], k));
        g.fillStyle = sk; g.fillRect(0, 0, W, H);
        // 차가운 디지털 격자(데워지면 사라짐)
        if (k < 1) { g.fillStyle = `rgba(90,200,255,${0.16 * (1 - k)})`; for (let x = 4; x < W; x += 12) g.fillRect(x, 44, 1, GY - 44); for (let y = 48; y < GY; y += 8) g.fillRect(0, y, W, 1); }
        // 땅: 눈 → 잔디
        px(g, mix([206, 220, 240], [128, 192, 104], k), 0, GY, W, H - GY);
        px(g, mix([160, 180, 218], [92, 156, 76], k), 0, GY, W, 1);
        g.fillStyle = mix([170, 188, 224], [96, 160, 80], k); for (const [x, y] of tufts) { g.fillRect(x, y, 1, 1); g.fillRect(x + 2, y, 1, 1); }
        // 꽃: 로봇에서 가까운 곳부터 핀다
        for (const [x, y, d, c] of flowers) { const t = ms - TOUCH - 200 - d; if (t < 0) continue; px(g, "#3e8a3a", x, y, 1, 2); if (t > 120) { px(g, c, x - 1, y - 1, 3, 1); px(g, c, x, y - 2, 1, 3); px(g, "#fff8c0", x, y - 1, 1, 1); } }
        // 따뜻한 빛 번짐(로봇 중심)
        if (k > 0) { const gl = g.createRadialGradient(RX, GY - 14, 0, RX, GY - 14, 70); gl.addColorStop(0, `rgba(255,200,140,${0.45 * k})`); gl.addColorStop(1, "rgba(255,200,140,0)"); g.fillStyle = gl; g.fillRect(0, 0, W, H); }
        robot(g, ms);
        bubble(g, ms);
      },
      front(g, ms) {
        // 차가울 땐 데이터 비·눈이 내리고, 데워지면 반짝이가 피어오른다
        for (const [bx, by, v, r] of bits) {
          if (r > 0.5) { // 데이터 비 / 눈
            if (k >= 1) continue; g.globalAlpha = 1 - k;
            const y = (by + ms * 0.035 * v) % H, x = (bx + Math.sin(ms / 500 + r * 9) * 2 + W) % W;
            px(g, r > 0.75 ? "#e8f2ff" : "#5ad0ff", x, y, 1, r > 0.75 ? 1 : 2);
          } else { // 반짝이
            if (k <= 0) continue; g.globalAlpha = k * (0.5 + 0.5 * Math.sin(ms / 160 + r * 40));
            const y = H - ((by + ms * 0.012 * v) % (H - 30)), x = (bx + Math.sin(ms / 700 + r * 9) * 3 + W) % W;
            px(g, r > 0.25 ? "#ffe0a0" : "#ffb0c8", x, y, 1, 1);
          }
          g.globalAlpha = 1;
        }
        // 왼쪽에서 날아오는 하트 불빛
        if (ms > ORB0 && ms < TOUCH + 120) {
          const t = ease((ms - ORB0) / (TOUCH - ORB0)), x = lerp(-8, RX - 3, t), y = lerp(58, GY - 15, t) - Math.sin(t * Math.PI) * 12;
          for (let i = 1; i <= 6; i++) { const tt = ease((ms - ORB0 - i * 45) / (TOUCH - ORB0)); if (tt <= 0) continue; g.globalAlpha = 0.5 - i * 0.07; px(g, "#ffd0a0", lerp(-8, RX - 3, tt) + 3, lerp(58, GY - 15, tt) - Math.sin(tt * Math.PI) * 12 + 3, 1, 1); }
          g.globalAlpha = 1;
          const gl = g.createRadialGradient(x + 3, y + 3, 0, x + 3, y + 3, 14); gl.addColorStop(0, "rgba(255,190,120,.7)"); gl.addColorStop(1, "rgba(255,190,120,0)"); g.fillStyle = gl; g.fillRect(x - 12, y - 12, 30, 30);
          bmp(g, HEART7, x, y, Math.floor(ms / 120) % 2 ? "#ff6a90" : "#ff8aa8"); px(g, "#ffd8e4", x + 1, y + 1, 1, 1);
        }
        // 닿는 순간 퍼지는 고리 두 겹
        for (const dl of [0, 260]) { const t = (ms - TOUCH - dl) / 1300; if (t > 0 && t < 1) ring(g, RX, GY - 12, 4 + t * 60, `rgba(255,214,160,${1 - t})`); }
        if (k > 0) { g.fillStyle = `rgba(255,170,110,${0.12 * k})`; g.fillRect(0, 0, W, H); }
      },
    };
  },

  // ── 7. [모래가 빌딩이 되기까지] 상 — 2026년 KB국민은행 UX 연간운영 ──
  // 하늘 여기저기서 모래 한 알 한 알이 날아와 가운데 모래더미가 된다 → 더미가 굳어 콘크리트 기초가 되고
  // → 층이 하나씩 내려앉아 빌딩이 올라간다(저녁 → 밤) → 창문에 불이 켜지고 옥상 불빛이 깜빡일 때 수상자가 빌딩 앞에 선다
  sandtower() {
    const GY = 88, BX = 96, BW = 58, FL = 6, NF = 8, POUR0 = 100, POUR1 = 2100, SLAB = 2300, F0 = 2600, FSTEP = 230, DROP = 220;
    const rnd = seeded(5);
    const grains = Array.from({ length: 190 }, () => { const sx = 8 + rnd() * 176; return { sx, sy: 34 + rnd() * 20, tx: BX + (rnd() - 0.5) * 26, t0: POUR0 + rnd() * (POUR1 - POUR0 - 600), c: ["#f0c070", "#d89a48", "#ffe4a8"][Math.floor(rnd() * 3)], big: rnd() < 0.35 }; });
    const GR = 650;
    const sky = Array.from({ length: 14 }, (_, i) => { const w = 8 + Math.floor(rnd() * 10), h = 8 + Math.floor(rnd() * 16); const x = i < 7 ? 4 + i * 10 + Math.floor(rnd() * 4) : 128 + (i - 7) * 9 + Math.floor(rnd() * 4); return { x, w, h, win: Array.from({ length: 6 }, () => [Math.floor(rnd() * (w - 2)) + 1, 2 + Math.floor(rnd() * (h - 4)), rnd()]) }; });
    const wins = Array.from({ length: NF }, () => Array.from({ length: 8 }, () => rnd()));
    const stars = Array.from({ length: 30 }, () => [Math.floor(rnd() * W), Math.floor(rnd() * 44), rnd()]);
    const DONE = F0 + (NF - 1) * FSTEP + DROP;
    let night = 0;
    const floorTop = (i) => GY - 3 - (i + 1) * FL;
    return {
      cast: { ground: GY, at: 4300, walk: 1500, from: "sides" },
      title: { color: "#fff6e4", shadow: "#2a1a10", glow: "#ffc46a88" },
      back(g, ms) {
        night = ease((ms - 2400) / 2600);
        const sk = g.createLinearGradient(0, 0, 0, GY);
        sk.addColorStop(0, mix([96, 160, 232], [16, 20, 56], night)); sk.addColorStop(1, mix([196, 226, 250], [58, 52, 112], night));
        g.fillStyle = sk; g.fillRect(0, 0, W, H);
        for (const [x, y, r] of stars) if (night > r) { g.globalAlpha = 0.5 + 0.5 * Math.sin(ms / 260 + r * 30); px(g, "#fff6d0", x, y); g.globalAlpha = 1; }
        // 먼 도시 실루엣(밤이 되면 창문 몇 개)
        for (const b of sky) { px(g, mix([150, 178, 212], [34, 32, 72], night), b.x, GY - b.h, b.w, b.h); if (night > 0.5) for (const [wx, wy, r] of b.win) if (r < night - 0.3) px(g, "#ffd86a99", b.x + wx, GY - b.h + wy); }
        // 땅
        px(g, mix([196, 170, 120], [58, 52, 70], night), 0, GY, W, H - GY); px(g, mix([170, 142, 96], [44, 40, 58], night), 0, GY, W, 1);
        for (let i = 0; i < 20; i++) px(g, mix([176, 150, 104], [48, 44, 62], night), (i * 37 + 9) % W, GY + 4 + ((i * 13) % 15), 2, 1);
        // 모래더미: 도착한 알갱이 수만큼 커진다 → SLAB에 굳어 기초가 된다
        const arrived = grains.filter((p) => ms > p.t0 + GR).length / grains.length;
        const mh = Math.round(arrived * 13), sl = ease((ms - SLAB) / 400);
        if (sl < 1 && mh > 0) {
          const mw = mh * 2.3;
          for (let x = -Math.ceil(mw); x <= mw; x++) { const h = Math.round(mh * (1 - Math.abs(x) / mw) * (1 - sl)); if (h <= 0) continue; for (let y = 0; y < h; y++) px(g, (x * 7 + y * 3) % 5 === 0 ? "#d4a75a" : y === h - 1 ? "#f6dca0" : "#e8c27a", BX + x, GY - 1 - y); }
        }
        if (sl > 0) { px(g, mix([240, 210, 150], [150, 154, 164], sl), BX - BW / 2 - 4, GY - 3, BW + 8, 3); px(g, "#c4c8d0", BX - BW / 2 - 4, GY - 3, BW + 8, 1); if (sl < 1) { g.globalAlpha = 1 - sl; px(g, "#fff", BX - BW / 2 - 4, GY - 4, BW + 8, 4); g.globalAlpha = 1; } }
        // 층이 차례로 내려앉는다
        for (let i = 0; i < NF; i++) {
          const t0 = F0 + i * FSTEP, t = (ms - t0) / DROP; if (t <= 0) continue;
          const y = Math.round(floorTop(i) - 26 * (1 - ease(t))), x0 = BX - BW / 2;
          px(g, "#9ca2ae", x0, y, BW, FL); px(g, "#c8ced8", x0, y, BW, 1); px(g, "#6e7482", x0, y + FL - 1, BW, 1); px(g, "#7e8492", x0 + BW - 2, y, 2, FL);
          for (let j = 0; j < 8; j++) {
            const wx = x0 + 3 + j * 7, lit = t >= 1 && night > 0.25 && wins[i][j] < (ms - t0 - 300) / 1400;
            if (i === 0 && (j === 3 || j === 4)) continue;
            px(g, lit ? "#ffd86a" : mix([70, 78, 96], [40, 44, 60], night), wx, y + 1, 4, 4);
            if (lit) px(g, "#fff3b0", wx, y + 1, 1, 1);
          }
          if (i === 0) { px(g, night > 0.4 ? "#ffcc6a" : "#4a4f60", BX - 4, y + 1, 8, FL - 1); px(g, "#3a3f50", BX, y + 1, 1, FL - 1); }
          // 착지 먼지
          const dt = ms - t0 - DROP; if (dt > 0 && dt < 360) { g.globalAlpha = 1 - dt / 360; const s = dt / 30; for (const d of [-1, 1]) { px(g, "#e8dcc8", BX + d * (BW / 2 + s), y + FL - 2, 2, 1); px(g, "#e8dcc8", BX + d * (BW / 2 + s * 0.6), y + FL - 4, 1, 1); } g.globalAlpha = 1; }
        }
        // 완성: 안테나 + 깜빡이는 옥상 불 + 빛 고리
        if (ms > DONE) {
          const top = floorTop(NF - 1);
          px(g, "#7e8492", BX - 1, top - 6, 2, 6); px(g, "#9ca2ae", BX - 10, top - 2, 20, 2);
          px(g, Math.floor(ms / 400) % 2 ? "#ff4a4a" : "#7a2020", BX - 1, top - 8, 2, 2);
          const t = (ms - DONE) / 1200; if (t < 1) { ring(g, BX, top - 8, 3 + t * 40, `rgba(255,230,160,${1 - t})`); ring(g, BX, top - 8, 1 + t * 26, `rgba(255,255,220,${1 - t})`); }
          const gl = g.createRadialGradient(BX, top + 20, 0, BX, top + 20, 60); gl.addColorStop(0, `rgba(255,214,120,${0.22 * ease((ms - DONE) / 800)})`); gl.addColorStop(1, "rgba(255,214,120,0)"); g.fillStyle = gl; g.fillRect(0, 0, W, H);
        }
      },
      front(g, ms) {
        // 날아오는 모래 알갱이(포물선으로 떨어짐)
        for (const p of grains) {
          const t = (ms - p.t0) / GR; if (t <= 0 || t >= 1) continue;
          const x = lerp(p.sx, p.tx, t), y = lerp(p.sy, GY - 6, t * t) - Math.sin(t * Math.PI) * 6;
          px(g, p.c, x, y, p.big ? 2 : 1, p.big ? 2 : 1); if (t > 0.15) { g.globalAlpha = 0.35; px(g, p.c, lerp(p.sx, p.tx, t - 0.08), lerp(p.sy, GY - 6, (t - 0.08) ** 2) - Math.sin((t - 0.08) * Math.PI) * 6); g.globalAlpha = 1; }
        }
      },
    };
  },

  // ── 9. [망치질 만렙] 상 — 현진시닝 통합장례 서비스 인프라 구축 ──
  // 사막 한가운데 벽돌을 쌓다가 반쯤 올린 벽이 와르르 무너진다 → 하늘에서 망치가 던져져 모래에 꽂힌다
  // → 망치가 날아다니며 벽돌을 다시 쌓는다(LV 1 → 99 → MAX) → 1층 문이 열리고, 2층 위엔 신기루 같은 지붕 설계도가 내려앉는 중
  hammer() {
    const GY = 88, BX = 96, HW = 24; // 벽 가로 반폭
    const rnd = seeded(9);
    const B = 4; // 벽돌 높이
    const bricks = [];
    for (let r = 0; r < 7; r++) for (let x = BX - HW - (r % 2 ? 4 : 0); x < BX + HW; x += 8) {
      const x0 = Math.max(x, BX - HW), x1 = Math.min(x + 8, BX + HW); if (x1 - x0 < 2) continue;
      if (r < 3 && x1 > BX - 4 && x0 < BX + 4) continue; // 1층 문 자리
      bricks.push({ r, x: x0, w: x1 - x0, y: GY - B * (r + 1) });
    }
    const first = bricks.filter((b) => b.r < 4).slice(0, 21); // 처음 쌓다가 무너지는 벽돌
    first.forEach((b, i) => { b.t1 = 150 + i * 62; b.vx = (rnd() - 0.5) * 0.1; b.vy = -0.02 - rnd() * 0.05; b.rx = 0; b.ry = 0; });
    const COL = 1650, HAM0 = 1950, HAM1 = 2350, RB0 = 2500, RBS = 46, RBF = 220;
    // 무너진 자리(굴러간 위치): 미리 계산
    for (const b of first) { const T = 700; let x = b.x, y = b.y, vx = b.vx, vy = b.vy; for (let t = 0; t < T; t += 16) { vy += 0.0005 * 16; x += vx * 16; y += vy * 16; if (y > GY - 4 - (b.r % 2)) { y = GY - 4 - (b.r % 2); vx *= 0.6; vy = 0; } } b.rx = x; b.ry = y; }
    const floor1 = bricks.filter((b) => b.r < 5), floor2 = bricks.filter((b) => b.r >= 5 && (b.x < BX - 10 || b.x > BX + 6)); // 2층은 일부만
    const rebuild = [...floor1, ...floor2];
    rebuild.forEach((b, i) => { b.rt = RB0 + i * RBS; if (b.t1 == null) { b.rx = 52 + (i % 4) * 3; b.ry = GY - 4 - (i % 2) * 3; } });
    const RBEND = RB0 + rebuild.length * RBS + RBF, DOOR = RBEND + 150;
    const HAMMER = ["XXXXXXX", "XXXXXXX", "..XXX..", "...X...", "...X...", "...X...", "...X...", "...X..."];
    const rot = (m) => m[0].split("").map((_, c) => m.map((row) => row[c]).reverse().join(""));
    const HR = [HAMMER, rot(HAMMER), rot(rot(HAMMER)), rot(rot(rot(HAMMER)))];
    const drawHammer = (g, x, y, f) => { const m = HR[f & 3]; for (let r = 0; r < m.length; r++) for (let c = 0; c < m[r].length; c++) if (m[r][c] === "X") { const head = f % 2 === 0 ? (f === 0 ? r < 2 : r > 5) : (f === 1 ? c > 5 : c < 2); px(g, head ? (r + c) % 3 ? "#8a90a0" : "#c4cad6" : "#8a5a32", x + c, y + r); } };
    const brick = (g, x, y, w) => { px(g, "#c8643c", x, y, w, B); px(g, "#e88e5e", x, y, w, 1); px(g, "#8a3e22", x, y + B - 1, w, 1); px(g, "#8a3e22", x + w - 1, y, 1, B); };
    // 신기루 설계도: 모양이 계속 바뀐다
    const MIR = [[[0, 0, 16, 22], [4, -8, 8, 8]], [[0, 8, 26, 14], [8, 0, 10, 8]], [[0, 4, 10, 18], [12, -4, 10, 26]]];
    let cur = null; // 지금 망치가 두드리는 벽돌
    return {
      cast: { ground: GY, at: 4700, walk: 1500, from: "sides" },
      title: { color: "#fff8ea", shadow: "#4a2410", glow: "#ffb45a88" },
      back(g, ms) {
        const shake = ms > COL && ms < COL + 320 ? (Math.floor(ms / 40) % 2 ? 1 : -1) : 0;
        g.save(); g.translate(shake, 0);
        const sk = g.createLinearGradient(0, 0, 0, GY); sk.addColorStop(0, "#ff9e5a"); sk.addColorStop(1, "#ffe2a8"); g.fillStyle = sk; g.fillRect(-2, 0, W + 4, H);
        // 해 + 아지랑이
        for (let y = -9; y <= 9; y++) for (let x = -9; x <= 9; x++) { const d = Math.hypot(x, y) / 9; if (d <= 1) px(g, d < 0.6 ? "#fff6c8" : "#ffd870", 34 + x, 56 + y); }
        // 모래 언덕
        for (let x = -2; x < W + 2; x++) { const h1 = Math.round(72 + 4 * Math.sin(x * 0.05 + 1) + 2 * Math.sin(x * 0.13)); px(g, "#e0a860", x, h1, 1, GY - h1); const h2 = Math.round(79 + 3 * Math.sin(x * 0.08 + 3)); px(g, "#eab872", x, h2, 1, GY - h2); }
        px(g, "#f0c886", -2, GY, W + 4, H - GY); px(g, "#d8a464", -2, GY, W + 4, 1);
        for (let i = 0; i < 22; i++) px(g, "#dcaa6a", (i * 41 + 13) % W, GY + 4 + ((i * 7) % 15), 3, 1);
        // 신기루 설계도(오른쪽): 줄마다 흔들리고 모양이 바뀐다
        const mv = MIR[Math.floor(ms / 1100) % MIR.length], fade = 0.25 + 0.15 * Math.sin(ms / 300);
        g.fillStyle = `rgba(80,170,255,${fade})`;
        for (const [ox, oy, w, h] of mv) { const x0 = 152 + ox, y0 = 50 + oy; for (let y = 0; y < h; y++) { const wob = Math.round(Math.sin(ms / 180 + (y0 + y) / 2) * 1.2); if (y === 0 || y === h - 1 || y % 6 === 0) g.fillRect(x0 + wob, y0 + y, w, 1); else { g.fillRect(x0 + wob, y0 + y, 1, 1); g.fillRect(x0 + w - 1 + wob, y0 + y, 1, 1); } } }
        // 벽돌
        for (const b of first) {
          if (ms < b.t1) continue;
          if (ms < COL) { const t = ease((ms - b.t1) / 140); brick(g, b.x, b.y - (1 - t) * 6, b.w); continue; }
          if (b.rt != null && ms > b.rt) continue; // 다시 쌓는 중이면 아래에서 그림
          const t = Math.min(700, ms - COL); let x = b.x, y = b.y, vx = b.vx, vy = b.vy;
          for (let s = 0; s < t; s += 16) { vy += 0.0005 * 16; x += vx * 16; y += vy * 16; if (y > GY - 4 - (b.r % 2)) { y = GY - 4 - (b.r % 2); vx *= 0.6; vy = 0; } }
          brick(g, x, y, b.w);
        }
        // 재료 더미(무너지지 않은 새 벽돌)
        for (const b of rebuild) if (b.t1 == null && ms > COL && ms < b.rt) brick(g, b.rx, b.ry, b.w);
        // 다시 쌓기
        cur = null;
        for (const b of rebuild) {
          if (ms < b.rt) continue;
          const t = ease((ms - b.rt) / RBF), x = lerp(b.rx, b.x, t), y = lerp(b.ry, b.y, t) - Math.sin(t * Math.PI) * 14;
          brick(g, x, y, b.w); if (t < 1) cur = b;
        }
        // 2층 기둥·보(벽돌이 다 쌓이면)
        if (ms > RB0 + floor1.length * RBS) { const t = ease((ms - RB0 - floor1.length * RBS) / 500), top = GY - B * 5 - Math.round(16 * t); px(g, "#8a5a32", BX - HW, top, 2, GY - B * 5 - top); px(g, "#8a5a32", BX + HW - 2, top, 2, GY - B * 5 - top); if (t >= 1) px(g, "#8a5a32", BX - HW, top, HW * 2, 2); }
        // 1층 문: 열리면 따뜻한 빛
        const dop = ease((ms - DOOR) / 500);
        px(g, "#5a2a14", BX - 4, GY - 12, 8, 12);
        px(g, mix([90, 52, 30], [255, 210, 120], dop), BX - 3, GY - 11, 6, 11);
        if (dop > 0) { px(g, "#6a3a1c", BX - 3, GY - 11, Math.max(1, Math.round(6 * (1 - dop))), 11); g.globalAlpha = 0.5 * dop; px(g, "#ffd890", BX - 5, GY, 10, 2); px(g, "#ffd890", BX - 7, GY + 2, 14, 2); g.globalAlpha = 1; }
        // 지붕 설계도(점선 삼각형): 2층 위에서 천천히 내려오는 중 — 아직 얹지는 않았다
        if (ms > RBEND - 400) {
          const a = ease((ms - RBEND + 400) / 600), base = GY - B * 5 - 18 - 9 + Math.round(Math.sin(ms / 400) * 1.5);
          g.globalAlpha = a;
          for (let i = 0; i <= 30; i++) { if (i % 2) continue; const x = BX - 30 + i, y = base - Math.round(i * 0.4); px(g, "#6ac4ff", x, y); px(g, "#6ac4ff", BX + 30 - i, y); }
          for (let x = BX - 30; x <= BX + 30; x += 2) px(g, "#6ac4ff", x, base);
          g.globalAlpha = 1;
        }
        g.restore();
      },
      front(g, ms) {
        // 무너질 때 흙먼지
        if (ms > COL && ms < COL + 900) { const t = (ms - COL) / 900; g.globalAlpha = 0.6 * (1 - t); for (let i = 0; i < 18; i++) { const a = i / 18 * 3.14, r = 6 + t * 34; px(g, "#f6dcb0", BX + Math.cos(a) * r * (i % 2 ? 1 : -1), GY - 3 - Math.sin(a) * r * 0.35, 2, 2); } g.globalAlpha = 1; }
        // 던져진 망치: 빙글빙글 돌며 날아와 꽂힌다
        if (ms > HAM0 && ms < RB0) {
          const t = ease((ms - HAM0) / (HAM1 - HAM0)), x = lerp(196, BX + 26, t), y = lerp(36, GY - 8, t) - Math.sin(t * Math.PI) * 10;
          drawHammer(g, x, y, t < 1 ? Math.floor(ms / 70) : 0);
          if (ms > HAM1 && ms < HAM1 + 200) { g.globalAlpha = 1 - (ms - HAM1) / 200; for (const [dx, dy] of [[-3, 4], [10, 4], [-1, -2], [8, -2]]) px(g, "#fff3a0", x + dx, y + dy + 4, 2, 1); g.globalAlpha = 1; }
        }
        // 다시 쌓는 동안: 망치가 지금 벽돌 위에서 두드리고 불꽃이 튄다
        if (ms >= RB0 && ms < RBEND + 300) {
          const tx = cur ? cur.x + cur.w / 2 : BX + 20, ty = cur ? cur.y : GY - B * 7;
          const hit = Math.floor(ms / 70) % 2;
          drawHammer(g, tx - 3, ty - 11 + hit * 2, hit ? 0 : 3);
          if (hit) { for (const [dx, dy, c] of [[-4, -1, "#fff6a0"], [4, -2, "#ffd040"], [-2, -4, "#ffd040"], [3, 0, "#fff"]]) px(g, c, tx + dx, ty + dy); }
        }
        // 레벨 게이지: LV 1 → 99 → MAX
        if (ms >= RB0) {
          const p = cl((ms - RB0) / (RBEND - RB0)), lv = Math.max(1, Math.round(p * 99));
          const sx = 126, sy = 50;
          if (p < 1) { text(g, "LV", sx, sy, "#4a2410"); text(g, lv, sx + 10, sy, "#fff6c8"); text(g, "LV", sx, sy - 1, "#fff"); }
          else {
            const s = ms - RBEND, blink = Math.floor(s / 220) % 2;
            text(g, "LV MAX", sx - 2, sy + 1, "#6a2a00"); text(g, "LV MAX", sx - 2, sy, blink ? "#ffe04a" : "#fff8c0");
            if (s < 900) { const t = s / 900; g.globalAlpha = 1 - t; for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; px(g, "#ffe04a", sx + 10 + Math.cos(a) * (6 + t * 14), sy + 2 + Math.sin(a) * (4 + t * 8)); } g.globalAlpha = 1; }
          }
        }
      },
    };
  },

  // ── 10. [마음을 번역하는 사람들] 상 — 신한은행 베트남 기업인터넷뱅킹 구축 ──
  // 서울(왼쪽)과 베트남(오른쪽) 사이 밤바다. 서울에서 보낸 말풍선이 처음엔 바다 한가운데서 "?"로 깨져 떨어진다
  // → 고쳐 쓴 말풍선이 계속 건너가고 답장이 돌아오며, 양쪽 해안에서 빛 다리가 한 칸씩 놓여 가운데서 만난다
  // → 다리 위로 하트가 오가고 불이 켜진다 → 수상자가 앞쪽 선착장에 선다
  bridge() {
    const GY = 90, HZ = 70, L = 56, R = 136, NT = 20, TW = (R - L) / NT, MEET = 4200;
    const arch = (x) => 66 - Math.round(9 * Math.sin(Math.PI * cl((x - L) / (R - L))));
    const rnd = seeded(23);
    // 말풍선: [출발 ms, 방향(+1: 서울→베트남), 실패?]
    const BUB = [[150, 1, 1], [650, 1, 1], [1150, 1, 1], [1650, 1, 0], [2050, -1, 0], [2400, 1, 0], [2750, -1, 0], [3100, 1, 0], [3400, -1, 0], [3700, 1, 0], [4000, -1, 0]];
    const FLY = 900;
    const glyphs = BUB.map(() => Array.from({ length: 3 }, () => Array.from({ length: 6 }, () => rnd() < 0.55)));
    // 다리 판: 왼쪽 판은 왼쪽부터, 오른쪽 판은 오른쪽부터 놓여 가운데서 만난다
    const tiles = Array.from({ length: NT }, (_, i) => { const left = i < NT / 2, k = left ? i : NT - 1 - i; return { x: L + i * TW, t: 2200 + k * ((MEET - 2200) / (NT / 2)) }; });
    const stars = Array.from({ length: 36 }, () => [Math.floor(rnd() * W), Math.floor(rnd() * 46), rnd()]);
    const city = [[6, 10, 14], [17, 8, 20], [26, 9, 11], [44, 10, 16], [50, 6, 9]];
    const cityWin = city.map(([x, w, h]) => Array.from({ length: 5 }, () => [x + 1 + Math.floor(rnd() * (w - 2)), HZ - h + 2 + Math.floor(rnd() * (h - 4)), rnd()]));
    const bubbleAt = (b, ms) => { const [t0, d] = b, t = (ms - t0) / FLY; const x0 = d > 0 ? 40 : 152, x1 = d > 0 ? 152 : 40; return { t, x: lerp(x0, x1, t), y: 60 - Math.sin(t * Math.PI) * 14 }; };
    return {
      cast: { ground: GY, at: 4500, walk: 1500, from: "sides" },
      title: { color: "#f4f6ff", shadow: "#101a40", glow: "#7aa8ff88" },
      back(g, ms) {
        const done = ease((ms - MEET) / 600);
        const sk = g.createLinearGradient(0, 0, 0, HZ); sk.addColorStop(0, "#0c1234"); sk.addColorStop(1, mix([40, 46, 100], [80, 64, 130], done)); g.fillStyle = sk; g.fillRect(0, 0, W, H);
        for (const [x, y, r] of stars) { g.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(ms / 500 + r * 20)); px(g, "#fff8dc", x, y); g.globalAlpha = 1; }
        // 달
        for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) { const d = Math.hypot(x, y) / 5; if (d <= 1) px(g, d < 0.7 ? "#fff6d8" : "#e8dcb0", 96 + x, 48 + y); }
        // 바다 + 달빛 기둥 + 물결
        px(g, "#13285a", 0, HZ, W, GY - HZ);
        for (let y = HZ + 1; y < GY; y += 3) { const off = Math.floor(ms / 160 + y) % 9; for (let x = off; x < W; x += 9) px(g, "#1e3a78", x, y, 3, 1); }
        for (let y = HZ + 1; y < GY; y++) { const w = 1 + Math.round(2 + 2 * Math.sin(y * 1.7 + ms / 260)), o = Math.round(Math.sin(y * 0.9 + ms / 400) * 1.5); g.globalAlpha = 0.18 + 0.22 * ((y + Math.floor(ms / 150)) % 3 === 0); px(g, "#fff0c0", 96 - w / 2 + o, y, w, 1); } g.globalAlpha = 1;
        // 서울(왼쪽): 건물 + 송신탑
        px(g, "#1a1d3e", 0, HZ - 2, L + 2, 4);
        city.forEach(([x, w, h], i) => { px(g, "#232650", x, HZ - h, w, h); for (const [wx, wy, r] of cityWin[i]) if ((r + ms / 3000) % 1 < 0.8) px(g, "#ffd86a", wx, wy); });
        px(g, "#2a2e5c", 36, HZ - 22, 2, 22); px(g, "#2a2e5c", 34, HZ - 20, 6, 3); px(g, "#2a2e5c", 36.5, HZ - 28, 1, 6); px(g, Math.floor(ms / 500) % 2 ? "#ff5a5a" : "#7a2a3a", 36, HZ - 29, 2, 1);
        // 베트남(오른쪽): 야자수 + 등불 줄
        px(g, "#1d2a2a", R - 2, HZ - 2, W - R + 2, 4);
        for (const [tx, th] of [[150, 18], [168, 14], [182, 16]]) {
          for (let i = 0; i < th; i++) px(g, "#3a2c26", tx + Math.round(Math.sin(i / th * 1.6) * 3), HZ - i, 2, 1);
          const top = HZ - th, cx = tx + 3; px(g, "#1e4a36", cx - 1, top - 1, 3, 3);
          for (const [dx, dy] of [[-6, 2], [6, 2], [-4, -2], [4, -2], [0, -4]]) for (let s = 0; s <= 4; s++) px(g, "#2a6a46", cx + Math.round(dx * s / 4), top + Math.round(dy * s / 4 + (s * s) / 8));
        }
        for (let i = 0; i < 8; i++) { const x = 142 + i * 6, y = HZ - 9 + Math.round(Math.sin(i / 7 * Math.PI) * 3); px(g, "#4a3a2a", x, y - 1, 6, 1); const on = ms > MEET + i * 80; px(g, on ? (i % 2 ? "#ff5a4a" : "#ffc84a") : "#5a3a3a", x + 2, y, 2, 2); }
        // 다리
        for (const tl of tiles) {
          const t = ease((ms - tl.t) / 260); if (t <= 0) continue;
          const y = arch(tl.x + TW / 2) - Math.round((1 - t) * 8);
          g.globalAlpha = t;
          px(g, done > 0 ? mix([200, 160, 110], [255, 210, 130], done) : "#c8a06e", tl.x, y, Math.ceil(TW), 2);
          px(g, "#7a5a3a", tl.x, y + 2, Math.ceil(TW), 1);
          px(g, "#e8d0a0", tl.x, y - 3, 1, 3);
          if (done > 0 && Math.floor(tl.x / TW) % 2 === 0) { const tw = 0.6 + 0.4 * Math.sin(ms / 200 + tl.x); g.globalAlpha = done * tw; px(g, "#fff0a0", tl.x, y - 4, 1, 1); }
          g.globalAlpha = 1;
        }
        // 다리 반영(바다에 비친 빛)
        if (done > 0) { g.globalAlpha = 0.25 * done; for (const tl of tiles) px(g, "#ffd890", tl.x, HZ + 4 + ((Math.floor(tl.x) + Math.floor(ms / 120)) % 3), 2, 1); g.globalAlpha = 1; }
        // 다 이어지면: 하트가 다리 위를 오간다
        if (done > 0) for (let i = 0; i < 4; i++) { const p = ((ms - MEET) / 2200 + i / 4) % 1, dir = i % 2 ? 1 : -1, x = dir > 0 ? lerp(L, R, p) : lerp(R, L, p); bmp(g, HEART5, x - 2, arch(x) - 8 - Math.round(Math.abs(Math.sin(ms / 150 + i)) * 2), i % 2 ? "#ff6a8a" : "#ffb04a"); }
        // 선착장(앞쪽 땅)
        px(g, "#5a3e2a", 0, GY, W, H - GY); px(g, "#7a5636", 0, GY, W, 1);
        for (let x = 0; x < W; x += 12) px(g, "#3e2a1c", x, GY + 1, 1, H - GY);
        for (let y = GY + 5; y < H; y += 5) px(g, "#4a3222", 0, y, W, 1);
      },
      front(g, ms) {
        BUB.forEach((b, bi) => {
          const { t, x, y } = bubbleAt(b, ms), [, d, fail] = b;
          if (t <= 0) return;
          const bc = d > 0 ? "#ffffff" : "#fff4e0", ink = d > 0 ? "#2a3a8a" : "#c0302a";
          if (fail && t > 0.5) {
            // 바다 가운데서 깨져 "?" 조각으로 떨어진다 + 물 튐
            const f = (ms - b[0] - FLY * 0.5) / 700, bx = lerp(40, 152, 0.5);
            if (f < 1) { for (let i = 0; i < 4; i++) { const fx = bx - 4 + i * 3 + (i - 1.5) * f * 8, fy = 46 + f * f * 30; if (fy < HZ + 2) px(g, bc, fx, fy, 2, 2); } text(g, "?", bx - 1, 38 - f * 4, `rgba(255,230,120,${1 - f})`); }
            const s = (ms - b[0] - FLY * 0.5 - 450) / 600; if (s > 0 && s < 1) { ring(g, bx, HZ + 2, 2 + s * 8, `rgba(200,220,255,${1 - s})`); }
            return;
          }
          if (t >= 1) { const s = (ms - b[0] - FLY) / 400; if (s < 1) ring(g, d > 0 ? 152 : 40, 60, 2 + s * 8, `rgba(255,240,160,${1 - s})`); return; }
          const bx = Math.round(x) - 6, by = Math.round(y) - 4;
          px(g, bc, bx, by, 13, 8); px(g, bc, bx + 1, by - 1, 11, 1); px(g, bc, bx + 1, by + 8, 11, 1); px(g, bc, d > 0 ? bx + 2 : bx + 9, by + 9, 2, 1);
          // 고쳐 쓰는 중: 글자 모양이 바뀌며 깜빡인다(실패 말풍선은 처음부터 뒤죽박죽)
          const gl = glyphs[bi];
          gl.forEach((cells, ci) => cells.forEach((on, k) => { const flick = fail ? Math.floor(ms / 90 + k) % 2 : 0; if (on !== !!flick) px(g, ink, bx + 2 + ci * 3 + (k % 2), by + 2 + Math.floor(k / 2), 1, 1); }));
        });
      },
    };
  },
};
