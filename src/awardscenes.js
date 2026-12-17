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
  // 데이터 비·눈이 내리는 차가운 밤, 머리에 눈을 얹고 몸을 감싸 안은 채 떠는 AI 로봇(가슴 배터리 한 칸, 말풍선은 "…"뿐)
  // → 왼쪽에서 하트 불빛이 날아와 로봇 얼굴 앞에서 잠깐 멈추고(로봇이 고개를 들어 바라본다) 가슴 화면으로 쏙 들어간다
  // → 번쩍, 로봇이 펄쩍 뛰며 몸을 펴고 웃는다(^ ^) → 로봇 발밑부터 눈이 녹아 풀밭이 번지고 꽃이 피며, 하늘이 노을빛으로 데워진다
  // → 수상자가 왼쪽에서 걸어 와 로봇 곁에 서고, 로봇이 손을 흔든다
  warmth() {
    const GY = 86, RX = 116, ORB0 = 2200, HOV = 3060, DASH = 3380, TOUCH = 3500;
    const rnd = seeded(11);
    const bits = Array.from({ length: 52 }, () => [rnd() * W, rnd() * H, 0.5 + rnd() * 0.8, rnd()]);
    const flowers = Array.from({ length: 44 }, (_, i) => { const x = Math.floor(rnd() * W), y = GY + 3 + Math.floor(rnd() * (H - GY - 5)); return [x, y, Math.hypot(x - RX, (y - GY - 1) * 3.2) * 11.8 + 120 + rnd() * 160, ["#ff7aa8", "#ffd86a", "#fff3f0", "#ffa060"][i % 4]]; });
    const tufts = Array.from({ length: 26 }, (_, i) => [(i * 31 + 7) % W, GY + 4 + ((i * 11) % 16)]);
    const farH = Array.from({ length: W }, (_, x) => Math.round(66 + 4 * Math.sin(x * 0.045 + 1) + 2 * Math.sin(x * 0.13 + 2)));
    const midH = Array.from({ length: W }, (_, x) => Math.round(77 + 3 * Math.sin(x * 0.06 + 4) + 1.5 * Math.sin(x * 0.17)));
    const pines = [[16, 15], [29, 11], [42, 8], [152, 9], [165, 14], [179, 11]];
    const HEART9 = [".XX...XX.", "XXXX.XXXX", "XXXXXXXXX", "XXXXXXXXX", ".XXXXXXX.", "..XXXXX..", "...XXX...", "....X...."];
    let k = 0, R = -1;
    const thaw = (x) => cl((R - Math.abs(x - RX)) / 16); // 0 눈 → 1 풀밭(로봇 발밑부터 번진다)
    const thaw2 = (x, y) => cl((R - Math.hypot(x - RX, (y - GY - 1) * 3.2)) / 14); // 땅 위: 발밑에서 납작한 타원으로
    const GRD = [0, 1].map((e) => Array.from({ length: 9 }, (_, q) => (e ? mix([168, 186, 226], [86, 148, 72], q / 8) : mix([212, 224, 244], [122, 184, 98], q / 8))));
    // 외곽선 + 왼쪽 위 밝은 면 + 오른쪽 아래 그림자 면이 있는 둥근 상자. c = [외곽, 바탕, 밝은 면, 어두운 면]
    const obox = (g, x, y, w, h, c) => {
      px(g, c[0], x + 1, y, w - 2, 1); px(g, c[0], x + 1, y + h - 1, w - 2, 1); px(g, c[0], x, y + 1, 1, h - 2); px(g, c[0], x + w - 1, y + 1, 1, h - 2);
      px(g, c[1], x + 1, y + 1, w - 2, h - 2); px(g, c[2], x + 1, y + 1, w - 2, 1); px(g, c[2], x + 1, y + 2, 1, h - 3);
      px(g, c[3], x + w - 2, y + 2, 1, h - 3); px(g, c[3], x + 2, y + h - 2, w - 3, 1);
    };
    // 하트 불빛 위치(왼쪽 위 기준): 날아옴 → 얼굴 앞에서 둥실 → 가슴으로 쏙
    const orbAt = (ms) => {
      const hx = RX - 27, hy = GY - 31;
      if (ms < HOV) { const t = ease((ms - ORB0) / (HOV - ORB0)); return [lerp(-12, hx, t), lerp(62, hy, t) - Math.sin(t * Math.PI) * 9]; }
      if (ms < DASH) return [hx, hy + Math.round(Math.sin((ms - HOV) / 70) * 1.2)];
      const t = cl((ms - DASH) / (TOUCH - DASH)); return [lerp(hx, RX - 4, t * t), lerp(hy, GY - 19, t * t)];
    };
    const robot = (g, ms) => {
      const cold = 1 - k, pre = ms < TOUCH, look = pre && ms > HOV - 250, wk = ms > TOUCH + 90; // wk: 닿자마자 몸을 펴고 웃는다
      const shiver = pre && !look && Math.floor(ms / 80) % 2 ? 1 : 0;
      const jt = (ms - TOUCH) / 420, jump = jt > 0 && jt < 1 ? Math.round(Math.sin(jt * Math.PI) * 4) : 0;
      const hunch = look ? 1 : pre ? 2 : Math.round(2 * cl(1 - (ms - TOUCH) / 250));
      const x = RX + shiver, by = GY - jump, hy = by - 36 + hunch;
      const C = (a, b) => mix(a, b, k);
      const col = [C([30, 40, 74], [86, 50, 66]), C([146, 166, 204], [230, 216, 214]), C([212, 228, 250], [255, 248, 240]), C([96, 112, 158], [184, 152, 164])];
      // 땅 그림자(뛰면 작아진다)
      g.fillStyle = `rgba(20,30,60,${0.32 - jump * 0.04})`; g.fillRect(RX - 11 + jump, GY, 22 - jump * 2, 1); g.fillRect(RX - 8 + jump, GY + 1, 16 - jump * 2, 1);
      // 다리·발
      obox(g, x - 7, by - 8, 4, 6, col); obox(g, x + 3, by - 8, 4, 6, col);
      obox(g, x - 9, by - 3, 7, 3, col); obox(g, x + 2, by - 3, 7, 3, col);
      // 몸통 + 가슴 화면
      obox(g, x - 8, by - 21, 16, 15, col);
      px(g, col[0], x - 4, by - 18, 8, 7); px(g, !wk ? "#0c1830" : "#2a1222", x - 3, by - 17, 6, 5);
      if (!wk) { px(g, "#1e3a5a", x - 2, by - 16, 4, 3); if (Math.floor(ms / 380) % 2) px(g, "#5ad0ff", x - 2, by - 16, 1, 3); } // 배터리 한 칸
      else { const beat = Math.floor(ms / 300) % 2; if (beat) { g.globalAlpha = 0.4; px(g, "#ff6a98", x - 3, by - 17, 6, 5); g.globalAlpha = 1; } bmp(g, HEART5, x - 3, by - 17, beat ? "#ff4a80" : "#ff8ab0"); }
      px(g, col[3], x - 6, by - 10); px(g, col[3], x + 5, by - 10);
      // 팔: 추울 땐 몸을 감싸 안고, 데워지면 오른팔을 번쩍 들어 흔든다
      if (!wk) { obox(g, x - 11, by - 20, 4, 10, col); obox(g, x + 7, by - 20, 4, 10, col); obox(g, x - 10, by - 11, 20, 4, col); }
      else { obox(g, x - 11, by - 20, 4, 11, col); const wv = Math.floor(ms / 200) % 2; obox(g, x + 7, by - 28, 4, 10, col); obox(g, x + 6 + wv, by - 32, 6, 5, col); }
      // 목·귀·머리
      px(g, col[3], x - 2, by - 23, 4, 2);
      obox(g, x - 13, hy + 4, 3, 6, col); obox(g, x + 10, hy + 4, 3, 6, col);
      obox(g, x - 10, hy, 20, 14, col);
      px(g, col[0], x - 7, hy + 3, 14, 8); px(g, !wk ? "#0b1830" : "#2a1222", x - 6, hy + 4, 12, 6);
      px(g, "#ffffff38", x - 6, hy + 4, 3, 1); px(g, "#ffffff38", x - 6, hy + 5, 1, 1);
      // 얼굴: 축 처진 눈 + 떨리는 입 → 하트를 보는 동그란 눈 → ^ ^ 웃음과 볼터치
      if (wk) {
        const ey = "#ffe0b0";
        for (const ex of [x - 5, x + 2]) { px(g, ey, ex, hy + 7); px(g, ey, ex + 1, hy + 6); px(g, ey, ex + 2, hy + 7); }
        px(g, ey, x - 2, hy + 8); px(g, ey, x + 1, hy + 8); px(g, ey, x - 1, hy + 9, 2, 1);
        px(g, "#ff7a9a", x - 6, hy + 8, 2, 1); px(g, "#ff7a9a", x + 4, hy + 8, 2, 1);
      } else if (look) {
        for (const ex of [x - 6, x + 1]) { px(g, "#8ae8ff", ex, hy + 5, 2, 2); px(g, "#ffffff", ex, hy + 5); }
        px(g, "#5ad0ff", x - 2, hy + 8, 2, 1);
      } else {
        px(g, "#5ad0ff", x - 5, hy + 7, 3, 1); px(g, "#5ad0ff", x + 2, hy + 7, 3, 1);
        const w8 = Math.floor(ms / 160) % 2; for (let i = 0; i < 4; i++) px(g, "#3a8ab8", x - 2 + i, hy + 9 - ((i + w8) % 2));
      }
      // 안테나
      px(g, col[3], x, hy - 4, 1, 4); px(g, col[0], x - 1, hy - 7, 3, 3);
      if (!wk) px(g, Math.floor(ms / 500) % 2 ? "#5ad0ff" : "#24507a", x, hy - 6);
      else { g.globalAlpha = 0.35; px(g, "#ffc04a", x - 2, hy - 8, 5, 5); g.globalAlpha = 1; px(g, "#fff0b0", x, hy - 6); }
      // 서리·눈·고드름(추울 때) → 녹아 물방울
      if (cold > 0.02) {
        g.globalAlpha = cold;
        px(g, "#f4f9ff", x - 9, hy - 1, 18, 2); px(g, "#f4f9ff", x - 6, hy - 2, 11, 1); px(g, "#dfeeff", x - 9, hy + 1, 3, 1); px(g, "#dfeeff", x + 6, hy + 1, 3, 1);
        px(g, "#f4f9ff", x - 13, hy + 3, 3, 1); px(g, "#f4f9ff", x + 10, hy + 3, 3, 1);
        px(g, "#f4f9ff", x - 11, by - 21, 4, 1); px(g, "#f4f9ff", x + 7, by - 21, 4, 1);
        for (const [ix, il] of [[-8, 3], [-5, 2], [-1, 3], [4, 2], [7, 3]]) px(g, "#bfe6ff", x + ix, hy + 14, 1, Math.max(1, Math.round(il * cold)));
        g.fillStyle = "#e6f2ff"; for (const [fx, fy] of [[-6, -19], [4, -15], [-7, -8], [3, -8]]) g.fillRect(x + fx, by + fy, 2, 1);
        g.globalAlpha = 1;
      }
      if (ms > TOUCH && ms < TOUCH + 1400) { g.globalAlpha = 1 - (ms - TOUCH) / 1400; [-8, -1, 7].forEach((ix, i) => { const t = ((ms - TOUCH + i * 170) % 450) / 450; px(g, "#9fd8ff", x + ix, hy + 15 + t * 12, 1, 2); }); g.globalAlpha = 1; }
      // 떠는 선(추울 때)
      if (pre && !look) { g.globalAlpha = 0.7; px(g, "#cfe0ff", x - 16, by - 18 + shiver, 1, 3); px(g, "#cfe0ff", x + 15, by - 18 + (1 - shiver), 1, 3); px(g, "#cfe0ff", x - 18, by - 16 - shiver, 1, 2); px(g, "#cfe0ff", x + 17, by - 16 - (1 - shiver), 1, 2); g.globalAlpha = 1; }
    };
    const bubble = (g, ms) => {
      // 0.9초마다 머리 옆으로 말풍선이 떠오른다(차가울 땐 "…", 데워지면 하트). 하트를 바라보는 동안은 쉰다
      for (let n = Math.floor(ms / 900); n >= Math.max(0, Math.floor(ms / 900) - 1); n--) {
        const t = (ms - n * 900) / 1500; if (t < 0 || t > 1) continue;
        if (n * 900 > ORB0 + 300 && n * 900 < TOUCH) continue;
        const warm = n * 900 > TOUCH, x = RX + 13 + Math.round(Math.sin(t * 3 + n) * 1.5), y = Math.round(GY - 46 - t * 8);
        g.globalAlpha = t < 0.15 ? t / 0.15 : t > 0.75 ? (1 - t) / 0.25 : 1;
        const fc = warm ? "#ffffff" : "#d6e4ff", oc = warm ? "#b0607a" : "#4a6a9a";
        px(g, oc, x + 1, y - 1, 11, 1); px(g, oc, x + 1, y + 8, 11, 1); px(g, oc, x, y, 1, 8); px(g, oc, x + 12, y, 1, 8);
        px(g, fc, x + 1, y, 11, 8); px(g, oc, x - 1, y + 9, 2, 1); px(g, fc, x + 1, y + 8, 2, 1);
        if (warm) bmp(g, HEART5, x + 4, y + 2, "#ff5a8a");
        else for (let d = 0; d < 3; d++) if (Math.floor(ms / 200) % 4 > d) px(g, "#3a6aa0", x + 3 + d * 3, y + 4, 1, 1);
        g.globalAlpha = 1;
      }
    };
    return {
      cast: { ground: GY, at: 3900, walk: 1700, from: "left", cx: 84 },
      title: { color: "#fff4ec", shadow: "#3a1a2a", glow: "#ff9a7a88" },
      back(g, ms) {
        k = ease((ms - TOUCH) / 1600); R = ms > TOUCH ? (ms - TOUCH) * 0.085 : -1;
        const sk = g.createLinearGradient(0, 0, 0, GY);
        sk.addColorStop(0, mix([8, 14, 38], [255, 140, 120], k)); sk.addColorStop(1, mix([30, 50, 98], [255, 214, 168], k));
        g.fillStyle = sk; g.fillRect(0, 0, W, H);
        // 먼 하늘의 데이터 격자(데워지면 사라짐)
        if (k < 1) { g.fillStyle = `rgba(90,200,255,${0.13 * (1 - k)})`; for (let x = 4; x < W; x += 12) g.fillRect(x, 40, 1, 32); for (let y = 44; y < 72; y += 7) g.fillRect(0, y, W, 1); }
        // 먼 언덕(하늘색에 가깝게) → 가까운 언덕(눈 → 풀, 로봇 쪽부터)
        const far = mix([46, 66, 116], [214, 140, 128], k), farT = mix([120, 146, 196], [240, 176, 150], k);
        for (let x = 0; x < W; x++) { px(g, far, x, farH[x], 1, GY - farH[x]); px(g, farT, x, farH[x], 1, 1); }
        for (let x = 0; x < W; x++) { const m = thaw(x); px(g, mix([170, 186, 222], [92, 146, 92], m), x, midH[x], 1, GY - midH[x]); px(g, mix([234, 242, 254], [150, 200, 120], m), x, midH[x], 1, 1); }
        // 전나무(가지 위 눈이 녹는다)
        for (const [tx, th] of pines) {
          const m = thaw(tx), base = midH[tx] + 3, dk = mix([40, 58, 94], [28, 84, 58], m), lt = mix([70, 92, 132], [58, 132, 78], m);
          px(g, "#3a2a2a", tx, base - 3, 1, 3);
          for (let r = 0; r < th; r++) {
            const y = base - 3 - r, w = Math.round((th - r) * 0.42 + (r % 4 === 0 ? 1 : 0));
            px(g, dk, tx - w, y, w * 2 + 1, 1); px(g, lt, tx - w, y, w, 1);
            if (r % 4 === 0 && m < 1) { g.globalAlpha = 1 - m; px(g, "#f4f9ff", tx - w, y - 1, w + 1, 1); g.globalAlpha = 1; }
          }
          if (m < 1) { g.globalAlpha = 1 - m; px(g, "#f4f9ff", tx, base - 3 - th, 1, 1); g.globalAlpha = 1; }
        }
        // 땅: 로봇 발밑부터 눈이 녹아 풀밭이 번진다(녹는 경계에 물빛 반짝)
        //   (땅은 위에서 비스듬히 본 면이라 녹는 범위는 납작한 타원으로 번진다)
        for (let y = GY; y < H; y++) {
          let x0 = 0, q0 = -1;
          for (let x = 0; x <= W; x++) {
            const q = x < W ? Math.round(thaw2(x, y) * 8) : -2;
            if (q !== q0) { if (q0 >= 0) px(g, GRD[y === GY ? 1 : 0][q0], x0, y, x - x0, 1); x0 = x; q0 = q; }
          }
          for (let x = (y * 5) % 7; x < W; x += 7) { const q = thaw2(x, y); if (q > 0.1 && q < 0.9 && (x + y + Math.floor(ms / 90)) % 3 === 0) px(g, "#f4fbff", x, y); } // 녹는 경계의 물빛
        }
        for (const [x, y] of tufts) { const m = thaw2(x, y); g.fillStyle = mix([176, 194, 230], [86, 150, 72], m); g.fillRect(x, y, 1, 1); g.fillRect(x + 2, y, 1, 1); if (m > 0.5) g.fillRect(x + 1, y - 1, 1, 1); }
        g.fillStyle = `rgba(20,30,60,${0.1 * (1 - k) + 0.06})`; g.fillRect(0, H - 6, W, 6); // 가까운 땅은 살짝 어둡게
        for (const [x, y, d, c] of flowers) { const t = ms - TOUCH - 150 - d; if (t < 0) continue; px(g, "#3e8a3a", x, y, 1, 2); if (t > 120) { px(g, c, x - 1, y - 1, 3, 1); px(g, c, x, y - 2, 1, 3); px(g, "#fff8c0", x, y - 1, 1, 1); } }
        // 따뜻한 빛 번짐(로봇 중심)
        if (k > 0) { const gl = g.createRadialGradient(RX, GY - 16, 0, RX, GY - 16, 70); gl.addColorStop(0, `rgba(255,200,140,${0.42 * k})`); gl.addColorStop(1, "rgba(255,200,140,0)"); g.fillStyle = gl; g.fillRect(0, 0, W, H); }
        robot(g, ms);
        bubble(g, ms);
      },
      front(g, ms) {
        // 차가울 땐 데이터 비·눈이 내리고, 데워지면 반짝이가 피어오른다
        for (const [bx, by, v, r] of bits) {
          if (r > 0.5) {
            if (k >= 1) continue; g.globalAlpha = 1 - k;
            const y = (by + ms * 0.035 * v) % H, x = (bx + Math.sin(ms / 500 + r * 9) * 2 + W) % W;
            px(g, r > 0.75 ? "#e8f2ff" : "#5ad0ff", x, y, 1, r > 0.75 ? 1 : 2);
          } else {
            if (k <= 0) continue; g.globalAlpha = k * (0.5 + 0.5 * Math.sin(ms / 160 + r * 40));
            const y = H - ((by + ms * 0.012 * v) % (H - 30)), x = (bx + Math.sin(ms / 700 + r * 9) * 3 + W) % W;
            px(g, r > 0.25 ? "#ffe0a0" : "#ffb0c8", x, y, 1, 1);
          }
          g.globalAlpha = 1;
        }
        // 하트 불빛: 반짝이 꼬리 + 은은한 빛 + 외곽선 있는 큰 하트
        if (ms > ORB0 && ms < TOUCH) {
          const [ox, oy] = orbAt(ms);
          for (let i = 1; i <= 7; i++) { const tt = ms - i * 55; if (tt < ORB0) continue; const [tx, ty] = orbAt(tt); g.globalAlpha = 0.6 - i * 0.07; px(g, i % 2 ? "#ffd0a0" : "#ff9ab8", tx + 4 + Math.round(Math.sin(i * 2.1) * 2), ty + 3 + (i % 3) - 1, 1, 1); }
          g.globalAlpha = 1;
          const gl = g.createRadialGradient(ox + 4.5, oy + 4, 0, ox + 4.5, oy + 4, 16); gl.addColorStop(0, "rgba(255,190,120,.75)"); gl.addColorStop(1, "rgba(255,190,120,0)"); g.fillStyle = gl; g.fillRect(ox - 12, oy - 12, 34, 34);
          const beat = Math.floor(ms / 130) % 2;
          for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) bmp(g, HEART9, ox + dx, oy + dy, "#8a1a40");
          bmp(g, HEART9, ox, oy, beat ? "#ff5a88" : "#ff7a9c"); px(g, "#ffd8e4", ox + 1, oy + 1, 2, 1); px(g, "#ffd8e4", ox + 1, oy + 2, 1, 1);
        }
        // 닿는 순간: 가슴에서 번쩍 → 고리 두 겹
        if (ms >= TOUCH && ms < TOUCH + 220) { const t = (ms - TOUCH) / 220, r = 3 + t * 9; g.globalAlpha = 1 - t; g.fillStyle = "#fff6e0"; for (let y = -r; y <= r; y++) { const hw = Math.floor(Math.sqrt(r * r - y * y)); g.fillRect(RX - hw, Math.round(GY - 15 + y), hw * 2 + 1, 1); } g.globalAlpha = 1; }
        for (const dl of [0, 260]) { const t = (ms - TOUCH - dl) / 1300; if (t > 0 && t < 1) ring(g, RX, GY - 14, 4 + t * 60, `rgba(255,214,160,${1 - t})`); }
        if (k > 0) { g.fillStyle = `rgba(255,170,110,${0.1 * k})`; g.fillRect(0, 0, W, H); }
      },
    };
  },

  // ── 7. [모래가 빌딩이 되기까지] 상 — 2026년 KB국민은행 UX 연간운영 ──
  // 해 질 녘 공터. 땅 위 작은 모래 더미 11곳(수상자 수)에서 모래가 한 줄기씩 날아와 가운데 큰 모래 언덕이 된다
  // → 언덕이 꾹 눌려 네모난 기초가 되고 아래부터 회색 콘크리트로 굳는다
  // → 양옆에 남은 모래가 회오리처럼 올라가 한 층씩 부어지고(모래색) → 굳으면 콘크리트 벽 + 창문이 된다(저녁 → 밤)
  // → 옥상에 물탱크·안테나가 얹히고 창문마다 불이 켜지면, 수상자가 모래알이 모여 빌딩 앞에 선다
  //   빌딩은 정면 + 오른쪽 옆면 + 옥상 윗면이 보이는 입체(왼쪽에서 빛), 땅에 그림자
  sandtower() {
    const GY = 88, HZ = 80, FW = 44, SD = 8, X0 = 70, X1 = X0 + FW, BCX = X0 + FW / 2, PCX = 95, NF = 7, FL = 6, PL = 4, PB = GY - PL;
    const S0 = 150, SDUR = 1150, FLY = 600, MORPH0 = 2150, MORPH1 = 2550, F1 = 2650, FSTEP = 210, POUR = 170, CURE = 320;
    const fT = (i) => (i <= 0 ? MORPH1 : F1 + (i - 1) * FSTEP); // i층 붓기 시작(0층·기초는 모래 언덕이 눌려 생긴다)
    const LAST = fT(NF - 1) + POUR, DONE = LAST + 140;
    const ftop = (i) => PB - (i + 1) * FL;
    const rnd = seeded(5);
    const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
    // 모래 줄기 11개: 땅 위 작은 더미에서 가운데 언덕으로
    const SRC = [6, 16, 26, 36, 46, 56, 136, 146, 156, 166, 178], ORD = [5, 6, 3, 8, 1, 10, 4, 7, 0, 9, 2];
    const s0Of = (j) => S0 + ORD.indexOf(j) * 70;
    const PH = 17, mound = (dx, mh) => { const r = 4 + mh * 1.55, a = Math.abs(dx) / r; return a >= 1 ? 0 : mh * (1 - a ** 1.5); };
    const NG = 20, grains = [];
    SRC.forEach((sx, j) => { for (let q = 0; q < NG; q++) grains.push({ sx, e: s0Of(j) + (q / NG) * SDUR + rnd() * 40, ox: (j % 2 ? 1 : -1) * (1 + (j % 3)) + (rnd() - 0.5) * 3, arc: 14 + Math.abs(sx - PCX) * 0.2, c: ["#f2c676", "#c8862e", "#ffe2a4"][Math.floor(rnd() * 3)], big: rnd() < 0.3 }); });
    const arrive = grains.map((p) => p.e + FLY).sort((a, b) => a - b);
    grains.forEach((p) => { const f = (arrive.indexOf(p.e + FLY) + 1) / arrive.length; p.ty = GY - 2 - mound(p.ox, PH * f ** 0.85); });
    const pileH = (ms) => { let n = 0; while (n < arrive.length && arrive[n] < ms) n++; return PH * (n / arrive.length) ** 0.85; };
    const sky = []; { let x = -2; while (x < W) { const w = 7 + Math.floor(rnd() * 9), far = !(x + w < 62 || x > 132); sky.push({ x, w, h: far ? 5 + Math.floor(rnd() * 7) : 8 + Math.floor(rnd() * 12), win: Array.from({ length: 5 }, () => [1 + Math.floor(rnd() * (w - 2)), 2 + Math.floor(rnd() * 6), rnd()]) }); x += w + Math.floor(rnd() * 3); } }
    const wins = Array.from({ length: NF }, () => Array.from({ length: 8 }, () => rnd()));
    const stars = Array.from({ length: 30 }, () => [Math.floor(rnd() * W), Math.floor(rnd() * 50), rnd()]);
    const SAND = { f: [234, 196, 128], s: [196, 152, 92], t: [250, 224, 164] };
    const CON = { f: [[206, 200, 204], [80, 84, 116]], s: [[146, 146, 164], [46, 48, 76]], t: [[234, 230, 236], [112, 116, 150]] };
    let nt = 0;
    const face = (k, cu) => mix(SAND[k], CON[k][0].map((v, i) => lerp(v, CON[k][1][i], nt)), cu);
    // 상자: 정면 [fx0,fx1) × [y0,yb) + 오른쪽 옆면(멀어질수록 위로), 옥상 윗면
    const sideD = (c) => Math.ceil((c + 1) / 2);
    const boxF = (g, fx0, fx1, y0, yb, cf, cs) => { px(g, cf, fx0, y0, fx1 - fx0, yb - y0); for (let c = 0; c < SD; c++) px(g, cs, fx1 + c, y0 - sideD(c), 1, yb - y0); };
    const topF = (g, fx0, fx1, yT, ct) => { for (let r = 1; r <= SD / 2; r++) px(g, ct, fx0 + 2 * r - 1, yT - r, fx1 - fx0 - 1, 1); };
    const sandMound = (g, cx, mh, rr) => { for (let x = Math.floor(cx - rr); x <= cx + rr; x++) { const a = Math.abs(x - cx) / rr; if (a >= 1) continue; const h = Math.round(mh * (1 - a ** 1.5)); for (let y = 0; y < h; y++) px(g, hash(x * 31 + y * 17) < 0.14 ? "#c8924e" : y === h - 1 ? (x < cx ? "#fff0c0" : "#ecc886") : x < cx - 1 ? "#f0d08e" : x > cx + 1 ? "#d4a060" : "#e6bf78", x, GY - 1 - y); } };
    // 한 층(i = -1 기초, 0 로비층, 1~ 사무층)
    const floor = (g, i, ms) => {
      const pr = i <= 0 ? 1 : cl((ms - fT(i)) / POUR); if (pr <= 0) return null;
      const cu = cl((ms - (i < 0 ? MORPH1 : i === 0 ? MORPH1 + 120 : fT(i) + POUR)) / CURE);
      const fh = i < 0 ? PL : FL, yb = i < 0 ? GY : ftop(i) + FL, vh = Math.max(1, Math.round(fh * ease(pr))), y0 = yb - vh;
      const fx0 = i < 0 ? X0 - 2 : X0, fx1 = i < 0 ? X1 + 2 : X1;
      boxF(g, fx0, fx1, y0, yb, face("f", cu), face("s", cu));
      if (cu > 0.2) { // 모서리 밝게/어둡게, 층 사이 슬래브 선
        g.globalAlpha = cl((cu - 0.2) / 0.5);
        px(g, mix([236, 232, 236], [130, 134, 166], nt), fx0, y0, 1, vh); px(g, mix([170, 166, 176], [60, 62, 90], nt), fx1 - 1, y0, 1, vh);
        px(g, mix([170, 166, 176], [56, 58, 86], nt), fx0, yb - 1, fx1 - fx0, 1);
        if (i < 0) px(g, mix([236, 232, 236], [130, 134, 166], nt), fx0, y0, fx1 - fx0, 1);
        g.globalAlpha = 1;
      }
      if (pr >= 1 && cu > 0.3) {
        g.globalAlpha = cl((cu - 0.3) / 0.4);
        const yt = ftop(i), litT = ms - (i === 0 ? MORPH1 + 120 : fT(i) + POUR) - CURE;
        if (i === 0) { // 로비: 통유리 + 가운데 문 + 차양(밤엔 따뜻한 불)
          px(g, mix([96, 116, 146], [255, 204, 116], nt), X0 + 3, yt + 1, FW - 6, 4);
          for (let x = X0 + 3; x < X1 - 3; x += 5) px(g, mix([176, 176, 186], [120, 86, 60], nt), x, yt + 1, 1, 4);
          px(g, mix([58, 60, 74], [150, 96, 50], nt), BCX - 3, yt + 1, 6, 5); px(g, mix([120, 126, 140], [255, 226, 160], nt), BCX, yt + 1, 1, 5);
          px(g, mix([240, 238, 242], [140, 140, 170], nt), BCX - 7, yt, 14, 1); px(g, "#0003", BCX - 7, yt + 1, 14, 1);
        } else if (i > 0) {
          for (let j = 0; j < 6; j++) {
            const wx = X0 + 3 + j * 7, lit = nt > 0.2 && wins[i][j] < (litT / 1500) * nt * 1.5;
            px(g, lit ? "#ffd86a" : mix([66, 88, 124], [26, 32, 58], nt), wx, yt + 1, 4, 3);
            px(g, lit ? "#fff3b0" : mix([176, 200, 226], [58, 68, 100], nt), wx, yt + 1, 1, lit ? 1 : 2);
            px(g, mix([240, 238, 242], [118, 122, 154], nt), wx, yt + 4, 4, 1);
          }
          for (const c of [2, 5]) { const lit = nt > 0.3 && wins[i][c > 3 ? 7 : 6] < (litT / 1500) * nt; for (let q = 0; q < 2; q++) px(g, lit ? "#e0b050" : mix([60, 78, 108], [22, 26, 48], nt), X1 + c + q, yt + 1 - sideD(c + q), 1, 3); }
        }
        g.globalAlpha = 1;
      }
      if (cu < 1) { // 모래 결(굳기 전) + 굳는 경계선이 아래에서 위로 올라간다
        g.globalAlpha = 1 - cu;
        for (let y = y0; y < yb; y++) for (let x = fx0; x < fx1 + SD; x++) if (hash(x * 7.1 + y * 13.3) < 0.13) px(g, "#c8924e", x, y - (x >= fx1 ? sideD(x - fx1) : 0));
        g.globalAlpha = 1;
        if (cu > 0) { const ly = yb - 1 - Math.round(cu * (vh - 1)); g.globalAlpha = 0.7; px(g, "#fff6dc", fx0, ly, fx1 - fx0, 1); for (let c = 0; c < SD; c++) px(g, "#f0e6d0", fx1 + c, ly - sideD(c), 1, 1); g.globalAlpha = 1; }
      }
      return { y0, cu, fx0, fx1 };
    };
    return {
      cast: { ground: GY, at: 4300, walk: 1500, from: "sides" },
      title: { color: "#fff6e4", shadow: "#2a1a10", glow: "#ffc46a88" },
      back(g, ms) {
        nt = ease((ms - 2300) / 2700);
        const sk = g.createLinearGradient(0, 0, 0, HZ);
        sk.addColorStop(0, mix([92, 150, 226], [14, 18, 52], nt)); sk.addColorStop(0.7, mix([176, 206, 244], [44, 40, 100], nt)); sk.addColorStop(1, mix([255, 214, 170], [96, 64, 120], nt));
        g.fillStyle = sk; g.fillRect(0, 0, W, H);
        for (const [x, y, r] of stars) if (nt > r) { g.globalAlpha = 0.5 + 0.5 * Math.sin(ms / 260 + r * 30); px(g, "#fff6d0", x, y); g.globalAlpha = 1; }
        // 먼 도시: 가운데는 낮고 흐리게(주인공 빌딩이 돋보이게), 밤엔 창문 몇 개
        for (const b of sky) {
          const far = b.h < 12;
          px(g, far ? mix([194, 210, 236], [56, 50, 104], nt) : mix([176, 196, 228], [36, 34, 76], nt), b.x, HZ - b.h, b.w, b.h);
          px(g, far ? mix([200, 214, 238], [70, 64, 118], nt) : mix([182, 202, 232], [48, 46, 92], nt), b.x, HZ - b.h, 1, b.h);
          if (nt > 0.5) for (const [wx, wy, r] of b.win) if (r < nt - 0.3 && wy < b.h - 1) px(g, "#ffd86a88", b.x + wx, HZ - b.h + wy);
        }
        // 땅(공터): 지평선에서 가까울수록 밝고, 앞쪽은 어둡게
        px(g, mix([214, 186, 134], [70, 62, 82], nt), 0, HZ, W, H - HZ); px(g, mix([232, 206, 156], [84, 76, 98], nt), 0, HZ, W, 1);
        px(g, mix([198, 168, 116], [56, 50, 68], nt), 0, GY + 8, W, H - GY - 8);
        for (let i = 0; i < 22; i++) px(g, mix([186, 156, 108], [52, 46, 64], nt), (i * 37 + 9) % W, HZ + 3 + ((i * 13) % 24), 2 + (i % 2), 1);
        // 작은 모래 더미 11곳(줄기를 뿜으며 줄어든다)
        SRC.forEach((sx, j) => { const p = cl((ms - s0Of(j)) / SDUR); if (p < 1) sandMound(g, sx, 4 * (1 - p) + 0.6, 5); });
        const bTop = ms < MORPH1 ? null : (() => { let i = NF - 1; while (i > 0 && ms < fT(i)) i--; return i; })();
        if (ms < MORPH0) {
          // 모래 언덕: 왼쪽 비탈은 밝고 오른쪽은 그늘
          const mh = pileH(ms); if (mh > 0.5) { px(g, "#0002", PCX - mh * 1.6, GY, mh * 3.4, 1); sandMound(g, PCX, mh, 4 + mh * 1.55); }
        } else if (ms < MORPH1) {
          // 꾹 눌려 네모난 기초 모양이 된다(누르는 줄무늬 + 양옆으로 모래가 밀려난다)
          const e = ease((ms - MORPH0) / (MORPH1 - MORPH0));
          for (let x = 50; x < 142; x++) {
            const inF = x >= X0 - 2 && x < X1 + 2, inS = x >= X1 + 2 && x < X1 + 2 + SD, tgt = inF ? PL + FL : inS ? PL + FL + sideD(x - X1 - 2) : 0;
            const h = Math.round(lerp(mound(x - PCX, PH), tgt, e)); if (h <= 0) continue;
            for (let y = 0; y < h; y++) { const band = e > 0.3 && (y === Math.round(h * 0.4) || y === Math.round(h * 0.75)); px(g, band ? "#d4a45c" : hash(x * 13 + y * 7) < 0.14 ? "#c8924e" : y === h - 1 ? "#f8e0a8" : x >= X1 ? "#d8aa66" : "#e8c27a", x, GY - 1 - y); }
          }
          sandMound(g, X0 - 12, 5 * e, 9); sandMound(g, X1 + SD + 10, 5 * e, 9);
        }
        if (ms >= MORPH1) {
          // 땅 그림자(왼쪽에서 빛) + 바닥 접지선
          const yT = ftop(bTop), bh = GY - yT;
          g.fillStyle = `rgba(70,40,30,${0.2 * (1 - nt * 0.5)})`; g.fillRect(X1 + SD - 1, GY - 4, Math.round(bh * 0.5), 4); g.fillRect(X1 + 2, GY, Math.round(bh * 0.35), 1);
          g.fillStyle = "rgba(40,20,20,.25)"; g.fillRect(X0 - 4, GY, FW + 8, 1);
          // 양옆에 남은 모래: 층을 부을 때마다 줄어든다
          const rem = 1 - cl((ms - F1 + 200) / (LAST - F1 + 200));
          if (rem > 0) { sandMound(g, X0 - 12, 5 * rem, 9); sandMound(g, X1 + SD + 10, 5 * rem, 9); }
          floor(g, -1, ms);
          let top = null; for (let i = 0; i < NF; i++) { const r = floor(g, i, ms); if (r) top = r; }
          topF(g, top.fx0, top.fx1, top.y0, face("t", top.cu));
          if (ms > DONE) { // 옥상: 난간 + 물탱크 + 안테나(톡 얹힌다)
            const t = ease((ms - DONE) / 240), dy = Math.round((1 - t) * -7), yT7 = ftop(NF - 1);
            px(g, mix([244, 240, 244], [140, 144, 176], nt), X0, yT7, FW, 1);
            const tx = X0 + 8, ty = yT7 - 2 + dy;
            px(g, face("f", 1), tx, ty - 6, 7, 6); px(g, face("s", 1), tx + 7, ty - 7, 2, 6); px(g, face("t", 1), tx + 1, ty - 7, 7, 1); px(g, mix([120, 120, 136], [40, 42, 66], nt), tx, ty - 3, 7, 1);
            px(g, mix([96, 100, 116], [40, 42, 64], nt), tx + 1, ty, 1, 2); px(g, mix([96, 100, 116], [40, 42, 64], nt), tx + 5, ty, 1, 2);
            const ax = X0 + 31; px(g, mix([110, 112, 126], [70, 72, 96], nt), ax, yT7 - 9 + dy, 1, 7); px(g, mix([110, 112, 126], [70, 72, 96], nt), ax - 3, yT7 - 6 + dy, 7, 1);
            px(g, Math.floor(ms / 400) % 2 ? "#ff4a4a" : "#7a2020", ax - 1, yT7 - 11 + dy, 3, 2);
            const tr = (ms - DONE) / 1200; if (tr < 1) { ring(g, ax, yT7 - 10, 3 + tr * 40, `rgba(255,230,160,${1 - tr})`); ring(g, ax, yT7 - 10, 1 + tr * 26, `rgba(255,255,220,${1 - tr})`); }
            const gl = g.createRadialGradient(BCX, yT7 + 24, 0, BCX, yT7 + 24, 62); gl.addColorStop(0, `rgba(255,214,120,${0.22 * ease((ms - DONE) / 800)})`); gl.addColorStop(1, "rgba(255,214,120,0)"); g.fillStyle = gl; g.fillRect(0, 0, W, H);
          }
        }
      },
      front(g, ms) {
        // 11줄기 모래(포물선, 꼬리 한 칸)
        for (const p of grains) {
          const t = (ms - p.e) / FLY; if (t <= 0 || t >= 1) continue;
          const at = (t) => [lerp(p.sx, PCX + p.ox, t), lerp(GY - 4, p.ty, t) - Math.sin(t * Math.PI) * p.arc];
          const [x, y] = at(t); px(g, p.c, x, y, p.big ? 2 : 1, p.big ? 2 : 1);
          if (t > 0.1) { const [x2, y2] = at(t - 0.07); g.globalAlpha = 0.4; px(g, p.c, x2, y2); g.globalAlpha = 1; }
        }
        // 눌릴 때 양옆으로 튀는 모래 먼지
        if (ms > MORPH0 && ms < MORPH1 + 200) { const t = (ms - MORPH0) / 600; g.globalAlpha = 0.7 * (1 - t); for (let i = 0; i < 10; i++) { const s = i % 2 ? 1 : -1, d = 28 + t * 20 + (i >> 1) * 3; px(g, "#f6dcb0", PCX + s * d, GY - 2 - (i >> 1) - t * 4, 2, 1); } g.globalAlpha = 1; }
        // 층을 부을 때: 양옆 모래가 회오리처럼 올라가 새 층 자리로
        for (let i = 1; i < NF; i++) {
          const a0 = fT(i) - 260; if (ms < a0 || ms > fT(i) + POUR) continue;
          for (let q = 0; q < 14; q++) {
            const s = a0 + (q / 14) * 300 + hash(i * 31 + q) * 30, t = (ms - s) / 260; if (t <= 0 || t >= 1) continue;
            const L = q % 2 === 0, sx = L ? X0 - 12 : X1 + SD + 10, tx = X0 + 4 + hash(i * 7 + q * 3) * (FW - 8), ty = ftop(i) + FL - 2;
            const x = lerp(sx, tx, t) + Math.sin(t * Math.PI * 2) * (L ? -5 : 5), y = lerp(GY - 4, ty, ease(t)) - Math.sin(t * Math.PI) * 4;
            px(g, q % 3 ? "#f2c676" : "#ffe2a4", x, y); g.globalAlpha = 0.35; px(g, "#f2c676", x - (L ? -1 : 1), y + 2); g.globalAlpha = 1;
          }
        }
      },
    };
  },

  // ── 9. [망치질 만렙] 상 — 현진시닝 통합장례 서비스 인프라 구축 ──
  // 사막 공터에 벽돌이 한 장씩 올라가다(반쯤 올린 벽) 금이 가고 흔들리더니 와르르 무너진다
  // → 오른쪽 위에서 망치 하나가 빙글빙글 날아와 모래에 꽂힌다(던져 놓고 사라진 친구) → 부르르 떨다 스스로 뽑혀 올라
  // → 쾅! 쾅! 벽돌을 한 장씩 두드려 다시 쌓는데 갈수록 빨라진다(LV 1 → 99 → MAX)
  // → 1층 문이 열려 불빛이 새고, 2층 기둥 위엔 신기루 같은 지붕 설계도가 떠 있다(아직 얹지 않음) → 망치는 벽 옆 모래에 꽂혀 쉰다
  //   벽돌은 외곽선(줄눈)·윗면 밝게·아랫면 어둡게, 벽 꼭대기엔 두께(윗면)가 보인다
  hammer() {
    const GY = 88, HZ = 78, BX = 96, HW = 30, BW = 10, BH = 5, DL = BX - 6, DR = BX + 6;
    const COL = 1700, CR0 = 1380, HAM0 = 1950, HAM1 = 2350, PULL0 = 2650, RB0 = 2950, FLY = 200;
    const rnd = seeded(9);
    const TONE = ["#c8643c", "#bc5a36", "#d27046"];
    const bricks = [];
    for (let r = 0; r < 7; r++) {
      const row = [];
      for (let x = BX - HW - (r % 2 ? BW / 2 : 0); x < BX + HW; x += BW) {
        let segs = [[Math.max(x, BX - HW), Math.min(x + BW, BX + HW)]];
        if (r < 3) segs = segs.flatMap(([a, b]) => [[a, Math.min(b, DL)], [Math.max(a, DR), b]]); // 1층 문 자리
        for (const [a, b] of segs) {
          if (b - a < 4) continue;
          if (r >= 5 && b > BX - HW + 16 && a < BX + HW - 16) continue; // 2층은 양끝만
          row.push({ r, x: a, w: b - a - 1, y: GY - BH * (r + 1) + 1, c: TONE[(a * 7 + r * 3) % 3] });
        }
      }
      if (r % 2) row.reverse(); // 지그재그 순서: 망치가 옆 벽돌로 이어서 움직이게
      bricks.push(...row);
    }
    const first = bricks.filter((b) => b.r < 4), fresh = bricks.filter((b) => b.r >= 4);
    // 처음 쌓기 → 무너짐(튀어 오르며 구르다 모래에 눕는다)
    first.forEach((b, i) => { b.t1 = 200 + i * 46; const s = (b.x + b.w / 2 - BX) / HW; b.vx = s * 0.05 + (rnd() - 0.5) * 0.03; b.vy = -0.02 - rnd() * 0.04 - b.r * 0.012; b.spin = Math.abs(b.vx) > 0.022; b.land = GY - 4 - (rnd() < 0.3 ? 4 : 0); });
    const fall = (b, t) => { let x = b.x, y = b.y, vx = b.vx, vy = b.vy, air = true; for (let s = 0; s < t; s += 16) { vy += 0.008; x += vx * 16; y += vy * 16; if (y >= b.land) { y = b.land; vx *= 0.45; vy = 0; air = false; } else air = true; } return [x, y, air]; };
    { // 무너진 벽돌 더미: 먼저 떨어진 벽돌 위에 겹쳐 쌓이고, 몇 장은 세로로 박혀 선다
      const heap = new Int16Array(W + 20).fill(GY - 4);
      for (const b of [...first].sort((a, c) => a.r - c.r)) {
        const [fx] = fall(b, 1400), x0 = Math.max(0, Math.round(fx));
        b.vEnd = b.spin && (b.x * 7 + b.r) % 3 === 0;
        if (b.vEnd) { b.land = GY - 2 - Math.round(b.w / 2); continue; }
        let top = GY - 4; for (let x = x0 + 1; x < x0 + b.w - 1; x++) top = Math.min(top, heap[x]);
        b.land = top; for (let x = x0; x < x0 + b.w; x++) heap[x] = top - 5;
      }
      first.forEach((b) => { [b.sx, b.sy] = fall(b, 1400); });
    }
    // 새 벽돌은 왼쪽 팔레트에 쌓여 있다(위에서부터 가져간다)
    fresh.forEach((b, q) => { const s = fresh.length - 1 - q; b.sx = 27 + (s % 3) * 10; b.sy = GY - 3 - 5 * (Math.floor(s / 3) + 1) + 1; b.pal = true; });
    // 망치질 박자: 처음엔 천천히 한 장씩, 갈수록 빨라지고 한 번에 여러 장
    const strikes = []; { let t = RB0, p = 300, i = 0; while (i < bricks.length) { const kk = p > 230 ? 1 : p > 160 ? 2 : p > 115 ? 3 : 4; const grp = bricks.slice(i, i + kk); grp.forEach((b) => (b.rt = t)); strikes.push({ t, grp, x: grp.reduce((a, b) => a + b.x + b.w / 2, 0) / grp.length, y: Math.min(...grp.map((b) => b.y)) }); i += kk; t += p; p = Math.max(85, p * 0.8); } }
    const RBEND = strikes[strikes.length - 1].t, DOOR = RBEND + 220, REST = 134;
    const doorRT = Math.max(...bricks.filter((b) => b.r < 3).map((b) => b.rt)), floor1RT = Math.max(...bricks.filter((b) => b.r === 4).map((b) => b.rt));
    // 신기루 설계도: 모양이 계속 바뀐다
    const MIR = [[[0, 0, 14, 20], [3, -7, 8, 7]], [[0, 8, 22, 12], [6, 0, 10, 8]], [[0, 4, 9, 16], [11, -4, 9, 24]]];
    const brick = (g, x, y, w, c, vert) => {
      x = Math.round(x); y = Math.round(y);
      if (vert) { const cx = x + Math.round(w / 2) - 2, cy = y + 2 - Math.round(w / 2); px(g, "#6a3420", cx - 1, cy - 1, 6, w + 2); px(g, c, cx, cy, 4, w); px(g, "#f2a072", cx, cy, 1, w); px(g, "#8a3e22", cx + 3, cy, 1, w); return; }
      px(g, "#6a3420", x - 1, y - 1, w + 2, 6); px(g, c, x, y, w, 4); px(g, "#f2a072", x, y, w, 1); px(g, "#8a3e22", x, y + 3, w, 1); px(g, "#a84c2c", x + w - 1, y + 1, 1, 2);
      if (w > 6) { px(g, "#b4542e", x + 2 + (x % 3), y + 1); px(g, "#b4542e", x + w - 3 - (x % 2), y + 2); }
    };
    // 망치: G = 손잡이 끝, th = 손잡이 방향. 머리는 손잡이에 수직(때리는 면은 아래쪽 -n, 노루발은 +n)
    const drawHam = (g, Gx, Gy, th, a = 1) => {
      const dx = Math.cos(th), dy = Math.sin(th), nx = -dy, ny = dx;
      g.globalAlpha = a;
      for (let s = 0; s <= 15; s += 0.5) { const x = Gx + dx * s, y = Gy + dy * s; px(g, s < 4.5 ? "#3a2010" : "#b07040", x, y); px(g, s < 4.5 ? "#24140a" : "#7a4a26", x + nx, y + ny); }
      const ex = Gx + dx * 16.5, ey = Gy + dy * 16.5;
      for (let u = -5; u <= 5; u += 0.5) for (let v = -2; v <= 2; v += 0.5) {
        if (u > 2.5 && Math.abs(v) < 0.8) continue;
        px(g, u <= -4.5 ? "#f4f6fa" : v > 1.4 ? "#dfe4ee" : v < -1.4 ? "#566070" : "#a4acbc", ex + nx * u + dx * v, ey + ny * u + dy * v);
      }
      g.globalAlpha = 1;
    };
    const disc = (g, cx, cy, r, c) => { g.fillStyle = c; for (let y = -r; y <= r; y++) { const hw = Math.floor(Math.sqrt(r * r - y * y)); g.fillRect(Math.round(cx - hw), Math.round(cy + y), hw * 2 + 1, 1); } };
    const STX = 142, STY = GY + 1, STH = -Math.PI / 2 + 0.3, UP = Math.PI + 1.2, DN = Math.PI;
    const hold = (s) => [s.x + 15, s.y - 6];
    // 망치 자세 [Gx, Gy, th, 내려치는 중?]
    const hamPose = (ms) => {
      if (ms < HAM0) return null;
      if (ms < HAM1) { const t = (ms - HAM0) / (HAM1 - HAM0); return [lerp(206, STX, t), lerp(18, STY, t * t) - Math.sin(t * Math.PI) * 8, STH - (1 - t) * 11, 0]; }
      if (ms < PULL0) { const t = ms - HAM1; return [STX, STY, STH + 0.35 * Math.sin(t / 32) * Math.exp(-t / 170), 0]; }
      const i = strikes.findIndex((s) => s.t > ms);
      if (i < 0) { // 다 쌓으면 한 바퀴 돌며 벽 옆 모래에 다시 꽂힌다
        const s = strikes[strikes.length - 1], [hx, hy] = hold(s);
        if (ms < s.t + 120) return [hx, hy, DN + 0.35 * Math.sin(((ms - s.t) / 120) * Math.PI / 2), 0];
        const t = cl((ms - s.t - 120) / 520), e = ease(t);
        return [lerp(hx, REST, e), lerp(hy, STY, e) - Math.sin(t * Math.PI) * 16, lerp(DN + 0.35, STH + 2 * Math.PI, e), 0];
      }
      const s = strikes[i], [nx, ny] = hold(s);
      const T0 = i === 0 ? PULL0 : strikes[i - 1].t, u = (ms - T0) / (s.t - T0);
      const [p0x, p0y] = i === 0 ? [STX, STY - 14] : hold(strikes[i - 1]), th0 = i === 0 ? STH : DN + 0.3;
      const A = i === 0 ? 0.4 : 0.25, B = 0.6;
      if (u < A) return i === 0 ? [STX, STY - 14 * ease(u / A), STH + 0.15 * Math.sin(u * 40), 0] : [p0x, p0y, DN + 0.3 * ease(u / A), 0];
      if (u < B) { const e = ease((u - A) / (B - A)); return [lerp(p0x, nx, e), lerp(p0y, ny, e), lerp(th0, UP, e), 0]; }
      const e = ((u - B) / (1 - B)) ** 2; return [nx, ny, UP + (DN - UP) * e, 1];
    };
    return {
      cast: { ground: GY, at: 4800, walk: 1500, from: "sides" },
      title: { color: "#fff8ea", shadow: "#4a2410", glow: "#ffb45a88" },
      back(g, ms) {
        const shake = ms > COL && ms < COL + 320 ? (Math.floor(ms / 40) % 2 ? 1 : -1) : 0;
        g.save(); g.translate(shake, 0);
        const sk = g.createLinearGradient(0, 0, 0, HZ); sk.addColorStop(0, "#f08850"); sk.addColorStop(0.6, "#ffb874"); sk.addColorStop(1, "#ffe4ac"); g.fillStyle = sk; g.fillRect(-2, 0, W + 4, H);
        // 해(빛 번짐 두 겹)
        g.fillStyle = "#fff2c044"; for (let y = -14; y <= 14; y++) { const hw = Math.floor(Math.sqrt(196 - y * y)); g.fillRect(28 - hw, 56 + y, hw * 2 + 1, 1); }
        for (let y = -9; y <= 9; y++) for (let x = -9; x <= 9; x++) { const d = Math.hypot(x, y) / 9; if (d <= 1) px(g, d < 0.6 ? "#fff8d4" : "#ffdc78", 28 + x, 56 + y); }
        // 먼 메사(하늘색에 가까운 옅은 색) → 가까운 모래 언덕(밝은 능선)
        for (const [mx, mw, mh] of [[-4, 30, 9], [44, 16, 6], [140, 20, 8], [166, 30, 12]]) { px(g, "#f2b88a", mx, HZ - mh, mw, mh); px(g, "#e6a67c", mx + mw - 4, HZ - mh, 4, mh); px(g, "#f8c89c", mx + 1, HZ - mh, mw - 5, 1); }
        for (let x = -2; x < W + 2; x++) { const h = Math.round(HZ - 2 + 3 * Math.sin(x * 0.07 + 2) + 1.5 * Math.sin(x * 0.19)); px(g, "#eaae6a", x, h, 1, HZ + 4 - h); px(g, "#f8cc8c", x, h, 1, 1); }
        // 땅: 바람 결(아래로 갈수록 간격이 넓다)
        px(g, "#f0c886", -2, HZ + 3, W + 4, H - HZ - 3);
        for (const [ry, sp] of [[HZ + 6, 23], [HZ + 10, 29], [HZ + 15, 37], [GY + 4, 43], [GY + 11, 53], [GY + 17, 61]]) for (let x = -10 + (ry % 7); x < W; x += sp) { const w = Math.round(sp * 0.45); for (let q = 0; q < w; q++) px(g, "#dcac6a", x + q, ry + Math.round(Math.sin(q / w * Math.PI) * -1)); }
        // 아지랑이
        g.fillStyle = "#fff6dc55"; for (let i = 0; i < 4; i++) { const y = HZ + 1 + i * 2, x = ((i * 53 + ms * 0.02 * (i % 2 ? 1 : -1)) % (W + 40)) - 20; g.fillRect(Math.round(x), y, 22 - i * 3, 1); }
        // 신기루 설계도(오른쪽 끝): 줄마다 흔들리고 모양이 바뀐다
        const mv = MIR[Math.floor(ms / 1100) % MIR.length], fade = 0.22 + 0.12 * Math.sin(ms / 300);
        g.fillStyle = `rgba(80,170,255,${fade})`;
        for (const [ox, oy, w, h] of mv) { const x0 = 166 + ox, y0 = 52 + oy; for (let y = 0; y < h; y++) { const wob = Math.round(Math.sin(ms / 180 + (y0 + y) / 2) * 1.2); if (y === 0 || y === h - 1 || y % 6 === 0) g.fillRect(x0 + wob, y0 + y, w, 1); else { g.fillRect(x0 + wob, y0 + y, 1, 1); g.fillRect(x0 + w - 1 + wob, y0 + y, 1, 1); } } }
        // 벽 그림자(해가 왼쪽 → 오른쪽 땅으로)
        g.fillStyle = "rgba(150,80,30,.22)"; g.fillRect(BX - HW - 2, GY, HW * 2 + 6, 1); g.fillRect(BX - HW + 2, GY + 1, HW * 2 + 10, 1);
        // 팔레트 + 새 벽돌 더미
        px(g, "#8a5a32", 25, GY - 3, 31, 2); px(g, "#b07a48", 25, GY - 3, 31, 1); for (const x of [25, 39, 53]) px(g, "#5a3418", x, GY - 1, 3, 1);
        for (const b of fresh) if (ms < b.rt - FLY) brick(g, b.sx, b.sy, 9, b.c);
        // 벽 윗면(두께): 지금 자리 잡은 벽돌 위로 비스듬히 보이는 면
        const settled = (b) => (ms < COL ? b.t1 != null && ms >= b.t1 + 120 : ms >= b.rt);
        const topY = new Int16Array(W + 4).fill(999);
        for (const b of bricks) if (settled(b)) for (let x = b.x - 1; x <= b.x + b.w; x++) topY[x] = Math.min(topY[x], b.y - 1);
        for (let x = 0; x < W; x++) if (topY[x] < 999) { px(g, "#e89a6a", x + 1, topY[x] - 1); px(g, "#f4b484", x + 2, topY[x] - 2); }
        // 문 안쪽(어둡게) → 다 쌓으면 나무 문, 열리면 따뜻한 불빛
        const dop = ease((ms - DOOR) / 500);
        if ((ms > first[2].t1 && ms < COL) || ms >= doorRT) px(g, mix([42, 20, 10], [255, 212, 128], dop), DL, GY - 15, DR - DL, 15);
        // 벽돌: 처음 쌓기 → 흔들림 → 무너짐 → 날아와 다시 자리로
        for (const b of bricks) {
          if (b.rt != null && ms >= b.rt) { const sq = ms - b.rt < 60 ? 1 : 0; brick(g, b.x, b.y + sq, b.w, b.c); continue; }
          if (b.rt != null && ms >= b.rt - FLY) { const t = (ms - b.rt + FLY) / FLY, e = ease(t); brick(g, lerp(b.sx, b.x, e), lerp(b.sy, b.y, e) - Math.sin(t * Math.PI) * 16, b.pal ? b.w : b.w, b.c, t > 0.2 && t < 0.7 && !b.pal); continue; }
          if (b.t1 == null || ms < b.t1) continue;
          if (ms < COL) { const t = ease((ms - b.t1) / 120), wob = ms > CR0 && b.r >= 2 ? Math.round(Math.sin(ms / 28) * ((ms - CR0) / (COL - CR0)) * 1.4) : 0; brick(g, b.x + wob, b.y - (1 - t) * 6, b.w, b.c); continue; }
          const tt = ms - COL; if (tt < 1400) { const [x, y, air] = fall(b, tt); brick(g, x, y, b.w, b.c, air ? b.spin && Math.floor(tt / 70) % 2 : b.vEnd); } else brick(g, b.sx, b.sy, b.w, b.c, b.vEnd);
        }
        // 금: 무너지기 직전 위에서 아래로 번진다
        if (ms > CR0 && ms < COL) { const t = (ms - CR0) / (COL - CR0), n = Math.round(t * 18); g.fillStyle = "#3a1a0c"; let x = 104, y = GY - 19; for (let i = 0; i < n; i++) { g.fillRect(x, y, 1, 1); y++; x += i % 3 === 0 ? 1 : i % 5 === 0 ? -1 : 0; } }
        // 나무 문 두 짝(열리며 양옆으로 접힌다) + 땅 위로 새는 빛
        if (ms >= RBEND) {
          const lw = Math.max(1, Math.round(6 * (1 - dop)));
          for (const [x0, s] of [[DL, 1], [DR - lw, -1]]) { px(g, "#8a5a30", x0, GY - 15, lw, 15); px(g, "#5a3418", s > 0 ? x0 + lw - 1 : x0, GY - 15, 1, 15); if (lw > 3) { px(g, "#6a4020", x0, GY - 10, lw, 1); px(g, "#6a4020", x0, GY - 5, lw, 1); px(g, "#ffd060", s > 0 ? x0 + lw - 2 : x0 + 1, GY - 8); } }
          if (dop > 0) { g.globalAlpha = 0.55 * dop; px(g, "#ffd890", DL, GY, DR - DL, 1); px(g, "#ffd890", DL - 2, GY + 1, DR - DL + 4, 2); px(g, "#ffd890", DL - 4, GY + 3, DR - DL + 8, 2); g.globalAlpha = 1; }
        }
        // 2층 기둥·보(4줄째까지 다 쌓으면 솟는다)
        if (ms > floor1RT) { const t = ease((ms - floor1RT) / 400), top = GY - 25 - Math.round(19 * t); for (const x of [BX - HW, BX + HW - 3]) { px(g, "#5a3418", x - 1, top, 4, GY - 25 - top); px(g, "#9a6436", x, top, 2, GY - 25 - top); px(g, "#c08a54", x, top, 1, GY - 25 - top); } if (t >= 1) { px(g, "#5a3418", BX - HW - 1, top - 1, HW * 2 + 2, 4); px(g, "#9a6436", BX - HW, top, HW * 2, 2); px(g, "#c08a54", BX - HW, top, HW * 2, 1); } }
        // 지붕 설계도(점선 삼각형): 2층 보 위에 떠 있다 — 아직 얹지는 않았다
        if (ms > RBEND - 300) {
          const a = ease((ms - RBEND + 300) / 600), base = GY - 47 + Math.round(Math.sin(ms / 400) * 1.2);
          g.globalAlpha = a * 0.14; g.fillStyle = "#6ac4ff"; for (let i = 0; i <= 34; i++) { const h = Math.round(i * 0.3); g.fillRect(BX - 34 + i, base - h, 1, h); g.fillRect(BX + 34 - i, base - h, 1, h); }
          g.globalAlpha = a;
          for (let i = 0; i <= 34; i += 2) { const y = base - Math.round(i * 0.3); px(g, "#4aa8f0", BX - 34 + i, y); px(g, "#4aa8f0", BX + 34 - i, y); }
          for (let x = BX - 34; x <= BX + 34; x += 2) px(g, "#4aa8f0", x, base);
          g.globalAlpha = 1;
        }
        // 망치(내려칠 땐 잔상 두 겹) + 꽂힐 때 모래 튐
        const hp = hamPose(ms);
        if (hp) {
          const [Gx, Gy, th, sw] = hp;
          if (sw) { drawHam(g, Gx, Gy, th + 0.5, 0.18); drawHam(g, Gx, Gy, th + 0.25, 0.35); }
          drawHam(g, Gx, Gy, th);
          for (const [x0, tl] of [[STX, HAM1], [REST, RBEND + 640]]) if (ms >= tl && (x0 === STX ? ms < PULL0 + 200 : true)) { px(g, "#e8b878", x0 - 3, GY, 7, 1); px(g, "#f6d49c", x0 - 2, GY - 1, 5, 1); }
          for (const tl of [HAM1, RBEND + 640]) if (ms > tl && ms < tl + 260) { const t = (ms - tl) / 260, x0 = tl === HAM1 ? STX : REST; g.globalAlpha = 1 - t; for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1, d = 3 + t * 8 + (i >> 1) * 2; px(g, "#f6d49c", x0 + s * d, GY - 2 - (i >> 1) * 2 - Math.sin(t * Math.PI) * 5, 2, 1); } g.globalAlpha = 1; }
        }
        // 타격 불꽃(별 모양으로 튄다)
        for (const s of strikes) { const t = (ms - s.t) / 110; if (t < 0 || t > 1) continue; g.globalAlpha = 1 - t * 0.6; const cx = s.x - 1, cy = s.y - 1; for (let i = 0; i < 6; i++) { const a = -Math.PI * (i / 5), r0 = 2 + t * 3; px(g, i % 2 ? "#fff6a0" : "#ffffff", cx + Math.cos(a) * r0, cy + Math.sin(a) * r0 * 0.8); px(g, "#ffc030", cx + Math.cos(a) * (r0 + 2), cy + Math.sin(a) * (r0 + 2) * 0.8); } g.globalAlpha = 1; }
        // 레벨 판: LV 숫자가 망치질마다 오른다 → MAX
        if (ms >= RB0 - 200) {
          const a = ease((ms - RB0 + 200) / 250), X = 130, Y = 45 + Math.round((1 - a) * 6), mx = ms >= RBEND + 60;
          let done = 0, last = -1e9; for (const s of strikes) if (ms >= s.t) { done += s.grp.length; last = s.t; }
          const bump = ms - last < 80 ? -1 : 0, blink = Math.floor((ms - RBEND) / 160) % 2, mt = ms - RBEND - 60;
          const pop = mx && mt < 240 ? -Math.round(Math.sin((mt / 240) * Math.PI) * 3) : 0;
          g.globalAlpha = a;
          const Yb = Y + pop;
          px(g, "#3a1406", X, Yb + 1, 28, 19); px(g, "#3a1406", X + 1, Yb, 26, 21);
          px(g, mx ? (blink ? "#ffe680" : "#ffb030") : "#c8862a", X + 1, Yb + 1, 26, 19); px(g, "#4a2410", X + 2, Yb + 2, 24, 17); px(g, "#5e3018", X + 2, Yb + 2, 24, 1);
          text(g, "LV", X + 10, Yb + 3, "#ffd860");
          if (!mx) { const lv = String(Math.max(1, Math.round(99 * (done / bricks.length) ** 0.8))), w = lv.length * 8 - 2; text(g, lv, X + 14 - w / 2, Yb + 10 + bump, "#fff6d8", 2); }
          else { text(g, "MAX", X + 3, Yb + 10, "#7a2a00", 2); text(g, "MAX", X + 3, Yb + 9, blink ? "#ffe04a" : "#fffbe0", 2); }
          g.globalAlpha = 1;
          if (mx && mt < 900) { const t = mt / 900; g.globalAlpha = 1 - t; for (let i = 0; i < 12; i++) { const an = (i / 12) * 6.283; px(g, i % 2 ? "#ffe04a" : "#ffffff", X + 14 + Math.cos(an) * (16 + t * 14), Yb + 10 + Math.sin(an) * (12 + t * 8)); } g.globalAlpha = 1; }
        }
        g.restore();
      },
      front(g, ms) {
        // 무너질 때 흙먼지 구름(뭉게뭉게 커지며 떠오른다)
        for (let i = 0; i < 9; i++) {
          const t = (ms - COL - i * 30) / 1000; if (t <= 0 || t >= 1) continue;
          const cx = BX - 30 + i * 7.5 + (i - 4) * t * 10, cy = GY - 4 - t * 10 - (i % 3) * 3, r = Math.round(2 + t * 6);
          g.globalAlpha = 0.75 * (1 - t); disc(g, cx, cy, r, "#f0d2a2"); disc(g, cx - r * 0.3, cy - r * 0.35, Math.max(1, Math.round(r * 0.6)), "#fff2d8"); g.globalAlpha = 1;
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
