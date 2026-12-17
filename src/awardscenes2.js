// 2026 프로젝트별 공로상 인트로 장면 11~15 (SCENES에 합쳐진다 — 사용법은 INTRO_TEMPLATE.md)
// 엑셀 '유플리트송년회_프로젝트별공로상_문구_20261216_v2' 2026 탭 번호: 11 voyage · 12 happyend · 13 opendoor · 14 storybook · 15 thaw
// 캔버스 192×108. 위쪽 40%는 타이틀이 덮으므로 주인공 소품은 y 45 아래, 가로는 x 40~152 안에 둔다.
const W = 192, H = 108;
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => (t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t));
const mix = (c1, c2, t) => `rgb(${c1.map((v, i) => Math.round(lerp(v, c2[i], t < 0 ? 0 : t > 1 ? 1 : t))).join(",")})`;

export const AWARD_SCENES_2 = {

  // [11 어쩌다 항해사] 밤바다, 돛이 늘어진 채 떠 있는 가장 큰 범선 → 별이 하나씩 켜지며 등대까지 이어져 항로가 되고, 바다 위엔 금빛 물길이 깔린다
  // → 마지막 별(등대 불)이 켜지고, 바람을 받은 돛이 부풀어 배가 물길을 따라 나아간다 → 동이 트고 부두로 수상자가 한 줄로 행진해 들어온다
  voyage() {
    const GY = 96, SEA = 61, WL = 74, PIER = 88, TITLE = 2200;
    const R0 = TITLE + 100, RD = 1350, LIT = R0 + RD, FILL = LIT - 120, S0 = LIT + 300, SD = 2000;
    const LX = 158, LT = 40, TB = 45, TBASE = 67; // 등대: 불빛 중심, 탑 꼭대기·밑동 y
    let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const stars = Array.from({ length: 80 }, () => [Math.floor(rnd() * W), Math.floor(rnd() * (SEA - 4)), rnd()]);
    const route = [[78, 46], [94, 40], [110, 46], [126, 40], [142, 45], [LX, LT]];
    const NR = route.length - 1, nodeAt = (i) => R0 + (RD * i) / NR;
    const waves = Array.from({ length: 80 }, () => [rnd() * W, SEA + 2 + Math.floor(rnd() * (PIER - SEA - 3)), rnd()]);
    const isl = Array.from({ length: 30 }, (_, i) => { const dx = i - 15; return [dx, Math.max(1, Math.round(7.5 - Math.abs(dx + 0.5) * 0.45 + (rnd() - 0.5) * 1.6))]; });
    const head = Array.from({ length: 76 }, (_, x) => Math.round(3.5 + 2.2 * Math.sin(x * 0.11 + 0.6) + 1.2 * Math.sin(x * 0.31) - Math.max(0, x - 50) * 0.2));
    const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
    const outBack = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.70158 * (x - 1) ** 3 + 1.70158 * (x - 1) ** 2);
    // 배는 픽셀 버퍼에 그려 한 번에 올리고, 같은 그림을 뒤집어 물 위 반사로 쓴다
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const sc = cv.getContext("2d"), img = sc.createImageData(W, H), buf = new Uint32Array(img.data.buffer), mask = new Uint8Array(W * H);
    const rf = document.createElement("canvas"); rf.width = W; rf.height = H; const rg = rf.getContext("2d");
    const cl = (v) => Math.max(0, Math.min(255, Math.round(v)));
    const P = (c) => ((255 << 24) | (cl(c[2]) << 16) | (cl(c[1]) << 8) | cl(c[0])) >>> 0;
    const K = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
    const M = (a, b, f) => a.map((v, i) => lerp(v, b[i], Math.max(0, Math.min(1, f))));
    const rgba = (c, a) => `rgba(${c.map(cl).join(",")},${a})`;
    const put = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && x < W && y >= 0 && y < H) buf[y * W + x] = P(c); };
    const seg = (x0, y0, x1, y1, c) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) put(lerp(x0, x1, i / n), lerp(y0, y1, i / n), c); };
    const inTri = (x, y, [a, b, c]) => { const s = (p, q) => (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]); const d1 = s(a, b), d2 = s(b, c), d3 = s(c, a); return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0)); };
    const fillPoly = (pts, col) => { // 볼록 다각형(삼각형 부채꼴로 나눠 검사)
      const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
      for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) for (let x = Math.floor(Math.min(...xs)); x <= Math.ceil(Math.max(...xs)); x++) {
        let hit = false; for (let i = 1; i < pts.length - 1 && !hit; i++) hit = inTri(x + 0.5, y + 0.5, [pts[0], pts[i], pts[i + 1]]);
        if (hit) put(x, y, col(x, y));
      }
    };
    let t = 0;
    function buildShip(cx, wl, bl, ms) {
      buf.fill(0); mask.fill(0);
      const xs = cx - 32, xb = cx + 32, L = xb - xs;
      const WOOD = M([84, 54, 40], [156, 98, 56], t), RAIL = M([122, 92, 70], [214, 160, 100], t), GOLD = M([176, 136, 64], [238, 188, 86], t);
      const DARK = M([36, 24, 22], [70, 42, 26], t), OUT = [18, 12, 14], WIN = [255, 214, 120], PORT = M([255, 204, 110], [140, 40, 30], t), CU = M([36, 50, 58], [60, 104, 96], t);
      const SAIL = M([156, 166, 212], [255, 246, 226], t), SAILS = M([82, 90, 140], [196, 166, 136], t), RIG = M([34, 28, 40], [64, 44, 34], t), RED = M([170, 48, 54], [236, 70, 56], t);
      // 선체 윤곽: 선미 누각(높음) → 허리(낮게 처짐) → 앞 갑판(높음), 뱃머리 아래는 둥글게 말려 올라간다
      const top = (x) => { const u = (x - xs) / L; return u < 0.15 ? wl - 15 : u < 0.3 ? wl - 12 : u > 0.84 ? wl - 12 - (u > 0.94 ? 1 : 0) : wl - 9 - Math.round(1.6 * ((u - 0.57) / 0.27) ** 2); };
      const bot = (x) => { const u = (x - xs) / L; return u > 0.86 ? wl - Math.round(((u - 0.86) / 0.14) ** 1.5 * 10) : u < 0.05 ? wl - Math.round(((0.05 - u) / 0.05) * 4) : wl; };
      const masts = [[cx - 18, 23], [cx + 1, 31], [cx + 19, 27]]; // 뒷돛대·큰돛대·앞돛대 [x, 갑판 위 높이]
      const [zx, hz] = masts[0], [mm, hm] = masts[1], [fx, hf] = masts[2], zd = top(zx), md = top(mm), fd = top(fx);
      const BT = [xb + 15, wl - 19]; // 기움돛대 끝
      // 돛대(2px, 오른쪽 면 어둡게)와 망대
      for (const [x, h] of masts) {
        const d = top(x);
        for (let y = d - h; y < d; y++) { put(x, y, M(DARK, RAIL, 0.35)); if (y > d - h * 0.6) put(x + 1, y, DARK); }
        for (let k = -3; k <= 3; k++) put(x + k, Math.round(d - h * 0.47), DARK);
        for (let k = -2; k <= 2; k++) put(x + k, Math.round(d - h * 0.75), DARK);
      }
      // 버팀줄(돛 뒤)
      seg(fx, fd - hf, ...BT, RIG); seg(mm, md - hm, fx, fd - hf * 0.55, RIG); seg(zx, zd - hz, mm, md - hm * 0.5, RIG);
      // 옆 밧줄과 줄사다리: 돛 뒤에서 난간으로 내려와 돛 사이 틈·갑판 위로만 보인다
      for (const [x, h] of masts) { const d = top(x), y0 = Math.round(d - h * 0.5); for (const o of [-6, -4, 4, 6]) seg(x, y0, x + o, top(x + o) - 1, RIG); for (let y = y0 + 3; y < d - 1; y += 2) { const q = (y - y0) / (d - y0); for (let xx = -Math.round(6 * q); xx <= Math.round(6 * q); xx++) if (Math.abs(xx) >= Math.round(4 * q)) put(x + xx, y, RIG); } }
      // 뒷돛(세로돛): 활대 사이 사다리꼴
      const sh = (x0, x1, y0, y1, x, y, base) => M(SAILS, SAIL, base - 0.45 * ((x - x0) / Math.max(1, x1 - x0)) ** 2 - 0.2 * ((y - y0) / Math.max(1, y1 - y0)) ** 2);
      fillPoly([[zx - 1, zd - hz * 0.8], [zx - 11, zd - hz * 0.95], [zx - 13 - bl * 2, zd - 3], [zx - 1, zd - 3]], (x, y) => sh(zx, zx - 14, zd - hz, zd, x, y, 0.92));
      seg(zx, zd - hz * 0.8, zx - 12, zd - hz * 0.96, DARK); seg(zx, zd - 3, zx - 16, zd - 3, DARK); seg(zx - 1, zd - hz * 0.8, zx - 1, zd - 3, K(SAILS, 0.8));
      // 앞돛(삼각돛 둘): 기움돛대에서 앞돛대로, 앞전(밧줄 쪽)에 테두리
      fillPoly([[fx + 1, fd - hf * 0.88], [BT[0] - 2, BT[1] + 1], [fx + 6 + bl * 3, fd - 4 - bl]], (x, y) => sh(fx, BT[0], fd - hf, fd, x, y, 0.92));
      seg(fx + 1, fd - hf * 0.88, BT[0] - 2, BT[1] + 1, K(SAILS, 0.85));
      fillPoly([[fx + 1, fd - hf * 0.56], [xb + 4, wl - 14], [fx + 4 + bl * 2, fd - 2]], (x, y) => sh(fx, xb + 4, fd - hf, fd, x, y, 1));
      seg(fx + 1, fd - hf * 0.56, xb + 4, wl - 14, K(SAILS, 0.85));
      // 가로돛: 위로 갈수록 좁은 세 단, 단 사이엔 활대가 보이는 틈. 바람을 받으면 아래 가운데가 처지고 양옆이 벌어진다(빛은 가운데, 가장자리는 테두리)
      const tiers = [[0.12, 0.42, 1], [0.48, 0.71, 0.86], [0.77, 0.93, 0.68]];
      for (const [x, h] of masts) {
        const d = top(x), w0 = Math.round(h * 0.3);
        tiers.forEach(([f0, f1, wf], ti) => {
          if (x === zx && ti === 0) return; // 뒷돛대 맨 아래는 세로돛 자리
          const yT = Math.round(d - h * f1), yB = Math.round(d - h * f0), w = Math.round(w0 * wf), bb = bl * (ti === 0 ? 2.2 : 1.6);
          for (let y = yT; y <= yB; y++) {
            const f = (y - yT) / Math.max(1, yB - yT), wr = w + Math.round(bl * 1.1 * Math.sin(f * Math.PI) - (1 - bl) * 1.6 * f);
            for (let xx = -wr; xx <= wr; xx++) {
              const s = xx / Math.max(1, wr), flap = bl < 0.9 ? Math.round(Math.sin(xx * 1.3 + ms / 95) * 0.7 * (1 - bl)) : 0, bottom = yB - Math.round(bb * s * s) + flap;
              if (y > bottom) continue;
              let k = 1 - (0.2 + 0.25 * bl) * Math.abs(s) ** 1.7 - (s > 0 ? 0.14 * s * bl : 0) - 0.2 * f * f * bl;
              const edge = Math.abs(xx) === wr || y === bottom;
              if (y === yT) k -= 0.22; else if (!edge && (xx + wr) % 3 === 0) k -= 0.07;
              put(x + xx, y, edge ? K(M(SAILS, SAIL, k - 0.15), 0.8) : M(SAILS, SAIL, k));
            }
          }
          for (let k = -w - 2; k <= w + 2; k++) put(x + k, yT - 1, Math.abs(k) > w + 1 ? OUT : DARK); // 활대
        });
      }
      // 선체: 판자 줄·금색 띠·포문·선미 창, 위는 밝고 물에 가까울수록 어둡다
      for (let x = xs; x <= xb; x++) {
        const u = (x - xs) / L, y0 = top(x), y1 = bot(x), endk = 1 - (0.25 * Math.max(0, Math.abs(u - 0.55) - 0.3)) / 0.15;
        for (let y = y0; y <= y1; y++) {
          const d = wl - y; let c = WOOD, k = (1.08 - 0.42 * Math.max(0, Math.min(1, (y - (wl - 12)) / 12))) * endk;
          if (y === y0) c = RAIL;
          else if (d === 7) c = GOLD;
          else if (d === 3) { c = GOLD; k *= 0.78; }
          else if (d <= 1) c = CU;
          else if ((d === 5 || d === 6) && u > 0.3 && u < 0.82 && (x - xs) % 6 < 2) { c = PORT; k = 1; }
          else if (u < 0.13 && (d === 12 || d === 13) && (x - xs) % 4 > 0 && (x - xs) % 4 < 3) { c = WIN; k = 1; }
          else if (u < 0.15 && d === 11) c = GOLD;
          else { if (d % 2 === 0) k *= 0.82; if ((x * 7 + d * 13) % 19 === 0) k *= 0.8; }
          put(x, y, K(c, k)); mask[y * W + x] = 1;
        }
        if (u < 0.3 || u > 0.84) { put(x, y0 - 2, K(RAIL, 0.8)); if (x % 2 === 0) put(x, y0 - 1, K(RAIL, 0.7)); } // 누각 난간
        else put(x, y0 - 1, OUT);
      }
      for (let y = 0; y < H; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (mask[i] && (!mask[i - 1] || !mask[i + 1])) buf[i] = P(OUT); } // 앞뒤 끝 윤곽선
      // 기움돛대, 뱃머리 장식, 선미 등
      seg(xb - 4, wl - 13, ...BT, DARK); seg(xb - 4, wl - 12, xb + 6, wl - 15, DARK);
      put(xb + 1, wl - 12, GOLD); put(xb + 2, wl - 12, GOLD); put(xb + 1, wl - 11, K(GOLD, 0.8));
      const sx0 = xs + 2, sy0 = top(sx0); seg(sx0, sy0 - 1, sx0, sy0 - 4, DARK); for (let y = sy0 - 7; y <= sy0 - 5; y++) for (let x = sx0 - 1; x <= sx0 + 1; x++) put(x, y, x === sx0 ? [255, 236, 170] : WIN);
      // 깃발: 바람이 들면 뱃머리 쪽으로 펄럭, 그 전엔 축 늘어진다
      const flag = (x, y, n) => { for (let i = 0; i < n; i++) { const yy = y + Math.round(Math.sin(i * 0.75 - ms / 100) * (i / n) * 1.4 * bl + (1 - bl) * i * 0.7); put(x + 1 + Math.round(i * (0.4 + 0.6 * bl)), yy, RED); if (i < n * 0.5) put(x + 1 + Math.round(i * (0.4 + 0.6 * bl)), yy + 1, K(RED, 0.75)); } };
      seg(mm, md - hm, mm, md - hm - 2, DARK); flag(mm, md - hm - 2, 10); flag(fx, fd - hf - 1, 5);
      sc.putImageData(img, 0, 0);
      return { xs, xb, sy: sy0 - 6, sx: sx0 };
    }
    return {
      cast: { ground: GY, at: S0 + SD - 800, walk: 1500, from: "left" },
      title: { color: "#fff6dc", shadow: "#0a1030", glow: "#ffd84a88" },
      back(g, ms) {
        t = ease((ms - LIT + 300) / 2800);
        // 하늘: 깊은 밤 → 등대 쪽 수평선부터 동이 튼다
        const sk = g.createLinearGradient(0, 0, 0, SEA);
        sk.addColorStop(0, mix([6, 9, 30], [30, 36, 92], t)); sk.addColorStop(0.6, mix([16, 20, 56], [92, 72, 138], t)); sk.addColorStop(1, mix([30, 34, 82], [255, 172, 124], t));
        g.fillStyle = sk; g.fillRect(0, 0, W, SEA + 1);
        if (t > 0) { g.globalCompositeOperation = "lighter"; const dg = g.createRadialGradient(LX - 10, SEA, 0, LX - 10, SEA, 80); dg.addColorStop(0, `rgba(255,190,120,${0.5 * t})`); dg.addColorStop(1, "rgba(255,190,120,0)"); g.fillStyle = dg; g.fillRect(0, 0, W, SEA + 1); g.globalCompositeOperation = "source-over"; }
        for (const [x, y, r] of stars) { g.fillStyle = `rgba(255,248,220,${(0.3 + 0.45 * (0.5 + 0.5 * Math.sin(ms / 260 + r * 20))) * (1 - t * 0.75 * Math.sqrt(y / SEA))})`; g.fillRect(x, y, 1, 1); }
        // 먼 곶(왼쪽 수평선, 흐릿하게)
        g.fillStyle = mix([22, 26, 62], [104, 82, 136], t); head.forEach((h, x) => { if (h > 0) g.fillRect(x, SEA + 1 - h, 1, h); });
        // 별이 하나씩 켜지며 이어져 등대까지 항로가 된다
        const pr = Math.max(0, Math.min(1, (ms - R0) / RD)) * NR;
        g.fillStyle = "rgba(255,214,90,.8)";
        for (let i = 0; i < NR; i++) {
          const q = Math.min(1, pr - i); if (q <= 0) break;
          const [x0, y0] = route[i], [x1, y1] = route[i + 1], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
          for (let k = 0; k <= n * q; k++) g.fillRect(Math.round(lerp(x0, x1, k / n)), Math.round(lerp(y0, y1, k / n)), 1, 1);
        }
        if (pr > 0 && pr < NR) { const i = Math.floor(pr), f = pr - i, hx = Math.round(lerp(route[i][0], route[i + 1][0], f)), hy = Math.round(lerp(route[i][1], route[i + 1][1], f)); g.fillStyle = "#fffbe0"; g.fillRect(hx - 1, hy - 1, 2, 2); }
        g.globalCompositeOperation = "lighter";
        route.slice(0, NR).forEach(([x, y], i) => {
          const age = ms - nodeAt(i), on = age >= 0, pop = on && age < 360 ? 1 - age / 360 : 0;
          const hr = on ? 4 + pop * 5 : 2, ha = on ? 0.35 + 0.4 * pop : 0.12, hl = g.createRadialGradient(x + 0.5, y + 0.5, 0, x + 0.5, y + 0.5, hr);
          hl.addColorStop(0, on ? `rgba(255,220,120,${ha})` : `rgba(170,184,255,${ha})`); hl.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = hl; g.fillRect(x - hr, y - hr, hr * 2 + 1, hr * 2 + 1);
        });
        g.globalCompositeOperation = "source-over";
        route.slice(0, NR).forEach(([x, y], i) => {
          const age = ms - nodeAt(i), on = age >= 0, pop = on && age < 360 ? 1 - age / 360 : 0;
          if (!on) { g.fillStyle = "rgba(190,200,250,.75)"; g.fillRect(x, y, 1, 1); return; }
          const arm = 2 + Math.round(pop * 2) + (Math.floor(ms / 240 + i) % 3 === 0 ? 1 : 0);
          for (let k = 1; k <= arm; k++) { g.fillStyle = `rgba(255,216,74,${1 - (k - 1) / (arm + 0.5)})`; g.fillRect(x - k, y, 1, 1); g.fillRect(x + k, y, 1, 1); g.fillRect(x, y - k, 1, 1); g.fillRect(x, y + k, 1, 1); }
          if (pop > 0.3) { g.fillStyle = "rgba(255,240,180,.7)"; g.fillRect(x - 1, y - 1, 1, 1); g.fillRect(x + 1, y - 1, 1, 1); g.fillRect(x - 1, y + 1, 1, 1); g.fillRect(x + 1, y + 1, 1, 1); }
          g.fillStyle = "#ffffff"; g.fillRect(x, y, 1, 1);
        });
        // 바다: 멀수록 짧고 흐린 물결
        const sea = g.createLinearGradient(0, SEA, 0, PIER); sea.addColorStop(0, mix([30, 38, 86], [150, 116, 150], t)); sea.addColorStop(1, mix([8, 14, 40], [30, 46, 98], t));
        g.fillStyle = sea; g.fillRect(0, SEA + 1, W, PIER - SEA);
        g.fillStyle = `rgba(255,200,150,${0.15 + 0.5 * t})`; g.fillRect(0, SEA + 1, W, 1);
        for (const [x, y, r] of waves) { const dp = (y - SEA) / (PIER - SEA), xx = Math.round((x + ms * 0.004 * (0.4 + dp)) % (W + 8)) - 4, a = (0.15 + 0.3 * dp) * (0.6 + 0.4 * Math.sin(ms / 420 + r * 12)); g.fillStyle = rgba(M([110, 140, 220], [255, 210, 180], t * (1 - dp)), Math.max(0, a)); g.fillRect(xx, y, 1 + Math.round(dp * 4 + r * 2), 1); }
        // 등대 섬: 바위(오른쪽 윗면이 밝다) + 물거품
        for (const [dx, h] of isl) for (let y = 73 - h; y <= 73; y++) { const k = (y === 73 - h ? 1 : 0.62) * (dx > 0 ? 1 : 0.8); g.fillStyle = rgba(M(K([46, 42, 60], k), K([120, 96, 96], k), t), 1); g.fillRect(LX + dx, y, 1, 1); }
        g.fillStyle = "rgba(220,235,255,.55)"; for (let dx = -16; dx <= 15; dx++) if ((dx + Math.floor(ms / 200)) % 4 < 2) g.fillRect(LX + dx, 74, 1, 1);
        // 등대 탑: 원통 명암(오른쪽 밝음) + 빨강·흰 띠, 문, 전망대 난간, 등롱, 지붕
        const ig = ease((ms - LIT) / 450), lampOn = ms >= LIT;
        for (let y = TB; y <= TBASE; y++) {
          const hw = 2.5 + ((y - TB) / (TBASE - TB)) * 2.2, band = Math.floor((y - TB) / 4) % 2;
          for (let x = Math.round(LX - hw); x <= Math.round(LX + hw); x++) {
            const s = (x - LX) / hw, k = (0.5 + 0.5 * Math.max(0, Math.min(1, 0.45 + 0.55 * s))) * (0.55 + 0.45 * t) + 0.12 * ig * (1 - (y - TB) / 30);
            const c = Math.abs(s) > 0.9 ? [40, 30, 44] : band ? [236, 232, 240] : [206, 52, 62];
            g.fillStyle = rgba(K(c, Math.min(1.05, k)), 1); g.fillRect(x, y, 1, 1);
          }
        }
        g.fillStyle = "#1c1424"; g.fillRect(LX - 1, TBASE - 3, 2, 3); g.fillRect(LX, TB + 9, 1, 2);
        g.fillStyle = "#2a2234"; g.fillRect(LX - 4, TB - 1, 9, 1); for (let x = LX - 4; x <= LX + 4; x += 2) g.fillRect(x, TB - 2, 1, 1); g.fillRect(LX - 4, TB - 3, 9, 1);
        g.fillStyle = lampOn ? "#fff4c0" : Math.floor(ms / 140) % 5 === 0 && ms > nodeAt(NR - 1) ? "#a08850" : "#3e3a40"; g.fillRect(LX - 2, LT - 2, 5, 4);
        g.fillStyle = "#2a2234"; g.fillRect(LX - 2, LT - 2, 1, 4); g.fillRect(LX + 2, LT - 2, 1, 4); g.fillRect(LX - 2, LT - 3, 5, 1);
        g.fillStyle = "#5a2a3a"; g.fillRect(LX - 1, LT - 5, 3, 1); g.fillRect(LX - 2, LT - 4, 5, 1); g.fillStyle = "#2a2234"; g.fillRect(LX, LT - 6, 1, 1);
        // 등대 불: 마지막 별이 닿는 순간 번쩍 켜지고, 빛줄기가 배 쪽 바다를 쓴다
        if (lampOn) {
          g.globalCompositeOperation = "lighter";
          const fl = Math.sin(Math.min(1, (ms - LIT) / 700) * Math.PI), a = Math.PI - 0.1 + 0.22 * Math.sin((ms - LIT) / 1300 - 0.4), sp = 0.07, BL = 170;
          g.fillStyle = `rgba(255,236,170,${(0.14 + 0.07 * t) * ig})`; g.beginPath(); g.moveTo(LX, LT); g.lineTo(LX + Math.cos(a - sp) * BL, LT + Math.sin(a - sp) * BL); g.lineTo(LX + Math.cos(a + sp) * BL, LT + Math.sin(a + sp) * BL); g.closePath(); g.fill();
          const r = 12 + 20 * fl, hg = g.createRadialGradient(LX + 0.5, LT, 0, LX + 0.5, LT, r); hg.addColorStop(0, `rgba(255,236,170,${0.55 + 0.35 * fl})`); hg.addColorStop(1, "rgba(255,236,170,0)"); g.fillStyle = hg; g.fillRect(LX - r, LT - r, r * 2 + 1, r * 2 + 1);
          if (fl > 0.05) { const ln = Math.round(4 + 14 * fl); g.fillStyle = `rgba(255,250,220,${0.8 * fl})`; g.fillRect(LX - ln, LT, ln * 2 + 1, 1); g.fillRect(LX, LT - ln, 1, ln * 2 + 1); }
          g.fillStyle = `rgba(255,220,130,${0.35 * ig})`; for (let y = 76; y < PIER; y += 2) if ((y + Math.floor(ms / 150)) % 3) g.fillRect(LX - 1 + ((y >> 1) % 2), y, 2, 1); // 물에 비친 불빛
          g.globalCompositeOperation = "source-over";
        }
        // 가장 큰 배: 돛이 부풀며 살짝 뒤로 기우뚱 → 물길을 따라 앞으로 → 천천히 멈춘다
        const sp = ease((ms - S0) / SD), v = Math.max(0, Math.min(1, 4 * sp * (1 - sp))) * (ms > S0 && ms < S0 + SD ? 1 : 0);
        const bl = ms < FILL ? 0.16 + 0.05 * Math.sin(ms / 300) : Math.min(1.15, outBack((ms - FILL) / 520)) * 0.84 + 0.16;
        const rock = ms > FILL && ms < S0 ? Math.round(Math.sin(((ms - FILL) / (S0 - FILL)) * Math.PI) * 1.4) : 0;
        const cx = Math.round(lerp(54, 92, sp)) - rock, wl = WL + Math.round(Math.sin(ms / 700) * 0.6);
        const S = buildShip(cx, wl, bl, ms);
        // 물에 비친 배(뒤집어 눌러서, 물결 따라 흔들리고 군데군데 끊긴다)
        rg.clearRect(0, 0, W, H);
        for (let r = 1; r <= PIER - wl; r++) { const sy = wl - Math.round(r * 1.3); if (sy < 0) break; if ((r + Math.floor(ms / 170)) % 4 === 0) continue; rg.drawImage(cv, 0, sy, W, 1, Math.round(Math.sin(r * 0.8 + ms / 260) * (0.4 + r * 0.07)), wl + r, W, 1); }
        rg.globalCompositeOperation = "source-atop"; rg.fillStyle = mix([20, 30, 80], [70, 70, 120], t); rg.globalAlpha = 0.5; rg.fillRect(0, 0, W, H); rg.globalAlpha = 1; rg.globalCompositeOperation = "source-over";
        g.globalAlpha = 0.6; g.drawImage(rf, 0, 0); g.globalAlpha = 1;
        // 바다 위 금빛 물길: 별이 이어지는 만큼 뱃머리에서 등대 섬까지 깔린다
        const e = Math.max(0, Math.min(1, pr / NR)), bx = S.xb + 6, ex = Math.round(lerp(bx, LX - 17, e));
        if (ex > bx) {
          g.fillStyle = `rgba(255,206,110,${0.16 + 0.06 * Math.sin(ms / 300)})`; g.fillRect(bx, WL + 1, ex - bx, 3);
          for (let x = bx; x < ex; x++) for (const yy of [WL + 1, WL + 3]) if (hash(x + yy, Math.floor(ms / 160)) > 0.55) { g.fillStyle = `rgba(255,232,150,${0.55 + 0.4 * hash(x, yy)})`; g.fillRect(x, yy, 2, 1); }
        }
        g.drawImage(cv, 0, 0);
        // 선미 등불 번짐
        g.globalCompositeOperation = "lighter"; const lg = g.createRadialGradient(S.sx, S.sy, 0, S.sx, S.sy, 9); lg.addColorStop(0, `rgba(255,200,110,${0.45 * (1 - t * 0.6)})`); lg.addColorStop(1, "rgba(255,200,110,0)"); g.fillStyle = lg; g.fillRect(S.sx - 9, S.sy - 9, 19, 19); g.globalCompositeOperation = "source-over";
        // 물에 닿는 선: 흘수선 거품, 뱃머리 물보라, 항적
        for (let x = S.xs + 3; x < S.xb - 5; x++) if ((x + Math.floor(ms / 130)) % 5 < 2) { g.fillStyle = "rgba(210,228,255,.55)"; g.fillRect(x, wl + 1, 1, 1); }
        for (let i = 0; i <= 7; i++) { const yy = wl - Math.round(Math.sin((i / 7) * Math.PI) * (0.5 + 2.5 * v)); g.fillStyle = `rgba(235,245,255,${0.5 + 0.4 * v})`; g.fillRect(S.xb - 9 + i, yy, 1, wl + 1 - yy); }
        const wk = Math.round(8 + 40 * v); for (let i = 0; i < wk; i++) if ((i + Math.floor(ms / 90)) % 3) { g.fillStyle = `rgba(220,235,255,${0.55 * (1 - i / wk)})`; g.fillRect(S.xs - 1 - i, wl + 1 + Math.floor(i / 12), 2, 1); }
        // 부두(수상자가 서는 곳): 소실점으로 모이는 판자, 끝 보, 계선주와 처진 밧줄, 양끝 등불
        for (let y = PIER; y < H; y++) { const f = (y - PIER) / (H - PIER); g.fillStyle = rgba(K(M([76, 52, 40], [150, 104, 64], t * (1 - f * 0.5)), 1 - 0.32 * f), 1); g.fillRect(0, y, W, 1); }
        const VP = PIER - 70;
        g.fillStyle = "rgba(30,18,14,.55)"; for (let k = -12; k <= 12; k++) for (let y = PIER + 3; y < H; y++) g.fillRect(Math.round(96 + k * 10 * ((y - VP) / (H - VP))), y, 1, 1);
        for (let y = PIER + 8, r = 0; y < H; y += 7, r++) for (let k = -12; k <= 12; k += 3) { const x = Math.round(96 + (k + (r % 3)) * 10 * ((y - VP) / (H - VP))); g.fillRect(x - 4, y, 9, 1); }
        g.fillStyle = mix([120, 86, 64], [214, 160, 100], t); g.fillRect(0, PIER, W, 1); g.fillStyle = mix([60, 40, 32], [110, 72, 44], t); g.fillRect(0, PIER + 1, W, 1); g.fillStyle = "rgba(0,0,0,.4)"; g.fillRect(0, PIER + 2, W, 1);
        const bol = [26, 62, 130, 166];
        g.fillStyle = mix([150, 120, 90], [226, 196, 150], t);
        for (let i = 0; i < bol.length - 1; i++) { const a = bol[i], b = bol[i + 1]; for (let x = a; x <= b; x++) g.fillRect(x, PIER - 4 + Math.round(2.5 * Math.sin(((x - a) / (b - a)) * Math.PI)), 1, 1); }
        for (const x of bol) { g.fillStyle = mix([40, 30, 30], [70, 48, 36], t); g.fillRect(x - 1, PIER - 5, 3, 6); g.fillRect(x - 2, PIER - 6, 5, 1); g.fillStyle = mix([80, 60, 54], [140, 104, 76], t); g.fillRect(x - 1, PIER - 5, 1, 5); }
        for (const x of [8, 184]) {
          g.fillStyle = "#1c1418"; g.fillRect(x, PIER - 20, 1, 21); g.fillRect(x - 1, PIER - 21, 3, 1); g.fillStyle = "#ffd98a"; g.fillRect(x - 1, PIER - 24, 3, 3); g.fillStyle = "#1c1418"; g.fillRect(x - 1, PIER - 25, 3, 1);
          g.globalCompositeOperation = "lighter"; const pg = g.createRadialGradient(x + 0.5, PIER - 22, 0, x + 0.5, PIER - 22, 12); pg.addColorStop(0, `rgba(255,200,120,${0.4 * (1 - t * 0.5)})`); pg.addColorStop(1, "rgba(255,200,120,0)"); g.fillStyle = pg; g.fillRect(x - 12, PIER - 34, 25, 25); g.globalCompositeOperation = "source-over";
        }
      },
      front(g, ms) {
        // 배가 떠난 뒤 항로 위를 달리는 반짝임
        if (ms > S0 + 400) {
          const u = (((ms - S0) / 1500) % 1) * NR, i = Math.floor(u), f = u - i, [x0, y0] = route[i], [x1, y1] = route[i + 1];
          g.fillStyle = "#fffbe0"; g.fillRect(Math.round(lerp(x0, x1, f)), Math.round(lerp(y0, y1, f)), 2, 1);
        }
      },
    };
  },

  // [12 해피엔딩 예약] 비바람 치는 언덕 위 나무 한 그루 → 번개가 네 번(리더가 네 번 바뀜), 칠 때마다 하늘이 번쩍이고 나무는 실루엣으로 버틴다
  // → 비구름이 양옆으로 걷히고 햇살이 나무를 비추며 꽃이 피고 무지개가 뜬다 → 수상자가 양옆에서 걸어 들어와 환호
  happyend() {
    const GY = 92, TX = 96, TY = 62, TITLE = 2200;
    const STR = [2400, 2950, 3500, 4050], SBX = [58, 138, 72, 122];
    const C0 = 4350, CD = 1100, BLOOM = 4950, RB0 = 5050, RBD = 1100, SX = 160, SY = 43, RCY = 70;
    let seed = 12; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
    const cl = (v) => Math.max(0, Math.min(255, Math.round(v)));
    const rgba = (c, a = 1) => `rgba(${c.map(cl).join(",")},${a})`;
    const M = (a, b, f) => a.map((v, i) => lerp(v, b[i], Math.max(0, Math.min(1, f))));
    const groundY = (x) => TY + ((x - TX) / 70) ** 2 * 8;
    const hillA = (x) => 53 + 3 * Math.sin(x * 0.05 + 1) + 2 * Math.sin(x * 0.13);
    const hillB = (x) => 58 + 3 * Math.sin(x * 0.04 + 3) + 1.5 * Math.sin(x * 0.11 + 1);
    const pathC = (y) => TX + 9 * Math.sin((y - TY) * 0.09) * ((y - TY) / (H - TY)), pathW = (y) => 0.8 + (y - TY) * 0.5;
    // 구름: 위는 밝은 테두리, 아래로 갈수록 어두운 3단 명암(경계는 체크무늬로 섞는다). 비구름 / 번개에 속이 밝아진 구름 / 흰 구름
    const cloudSprite = (r, pal) => {
      const w = Math.ceil(r * 4), h = Math.ceil(r * 2), cv = document.createElement("canvas"); cv.width = w; cv.height = h; const x = cv.getContext("2d");
      const blobs = [[r * 2, r * 1.05, r], [r * 1.1, r * 1.35, r * 0.7], [r * 2.9, r * 1.35, r * 0.75], [r * 1.6, r * 0.8, r * 0.6], [r * 2.5, r * 0.75, r * 0.65]];
      const inside = (px, py) => py < r * 1.85 && blobs.some(([bx, by, br]) => Math.hypot(px - bx, (py - by) * 1.25) < br);
      for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
        if (!inside(px + 0.5, py + 0.5)) continue;
        const f = py / (r * 1.85) + ((px + py) % 2 ? 0.05 : -0.05), rim = !inside(px + 0.5, py - 0.5) || !inside(px + 1.5, py - 0.5);
        x.fillStyle = rgba(rim ? pal[3] : f < 0.38 ? pal[0] : f < 0.68 ? pal[1] : pal[2]); x.fillRect(px, py, 1, 1);
      }
      return cv;
    };
    const PAL = { dark: [[84, 88, 108], [62, 66, 84], [42, 44, 58], [112, 116, 138]], fl: [[214, 220, 255], [168, 176, 220], [118, 124, 168], [244, 246, 255]], lite: [[255, 255, 255], [236, 242, 252], [204, 214, 236], [255, 255, 255]] };
    const clouds = [];
    for (let i = 0; i < 8; i++) clouds.push({ x: -34 + i * 28 + rnd() * 6, y: -8 + rnd() * 8, r: 12 + Math.floor(rnd() * 4) });
    for (let i = 0; i < 7; i++) clouds.push({ x: -22 + i * 30 + rnd() * 8, y: 9 + rnd() * 9, r: 8 + Math.floor(rnd() * 3) });
    for (const k of clouds) { k.dir = k.x + k.r * 2 < TX ? -1 : 1; k.spd = 0.8 + rnd() * 0.5; k.dark = cloudSprite(k.r, PAL.dark); k.fl = cloudSprite(k.r, PAL.fl); k.lite = cloudSprite(k.r, PAL.lite); }
    // 번개 4번: 구름 밑에서 먼 언덕까지 지그재그 + 곁가지 둘, 점점 나무 가까이
    const bolts = STR.map((at, i) => {
      let x = SBX[i], y = 34; const end = Math.round(hillB(SBX[i])), pts = [[x, y]], br = [];
      while (y < end) { y = Math.min(end, y + 3 + Math.floor(rnd() * 3)); x += Math.floor(rnd() * 7) - 3; pts.push([x, y]); }
      for (let b = 0; b < 2; b++) { const k = 1 + Math.floor(rnd() * Math.max(1, pts.length - 3)); let [bx, by] = pts[k]; const dir = b ? 1 : -1, bp = [[bx, by]]; for (let s = 0; s < 3; s++) { bx += dir * (2 + Math.floor(rnd() * 2)); by += 2 + Math.floor(rnd() * 2); bp.push([bx, by]); } br.push(bp); }
      return { at, pts, br };
    });
    const flash = (ms) => { let f = 0; for (const b of bolts) { const d = ms - b.at; if (d > -90 && d < -50) f = Math.max(f, 0.3); if (d >= 0 && d < 600) f = Math.max(f, d < 50 ? 1 : Math.exp(-(d - 50) / 120)); } return f; };
    // 나무: 잎 덩어리(뒤 → 앞 순서), 덩어리마다 따로 명암을 줘서 부피가 보이게
    const CL = [[-13, -11, 4], [13, -11, 4], [0, -25, 4], [-5, -22, 5], [5, -22, 5], [-9, -15, 6], [9, -15, 6], [0, -18, 7]];
    const blossoms = [];
    while (blossoms.length < 26) { const x = TX - 17 + rnd() * 34, y = TY - 29 + rnd() * 22; for (let i = CL.length - 1; i >= 0; i--) { const [dx, dy, r] = CL[i]; if (Math.hypot(x - TX - dx, y - TY - dy) < r - 0.8) { blossoms.push([Math.round(x), Math.round(y), i, rnd() < 0.6]); break; } } }
    const tufts = Array.from({ length: 120 }, () => { const x = Math.floor(rnd() * W); return [x, Math.round(groundY(x)) + 2 + Math.floor(rnd() * (H - groundY(x) - 2)), rnd()]; });
    const flowers = Array.from({ length: 40 }, () => { const x = Math.floor(rnd() * W); return [x, Math.round(groundY(x)) + 3 + Math.floor(rnd() * (H - groundY(x) - 4)), Math.floor(rnd() * 4), rnd()]; });
    const drops = Array.from({ length: 150 }, () => [rnd() * W * 1.4, rnd() * H, rnd() < 0.4 ? 1 : 0, 0.8 + rnd() * 0.5]);
    const RB = [[255, 90, 90], [255, 154, 58], [255, 224, 74], [106, 210, 106], [74, 176, 255], [90, 106, 255], [160, 90, 255]];
    let c = 0, rain = 1, fl = 0;
    const onPath = (x, y) => y > TY && Math.abs(x - pathC(y)) <= pathW(y) + 1;
    function bolt(g, b, ms) {
      const d = ms - b.at; if (!((d >= 0 && d < 70) || (d >= 100 && d < 160))) return;
      const line = (pts, col, ox) => { g.fillStyle = col; for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let k = 0; k <= n; k++) g.fillRect(Math.round(lerp(x0, x1, k / n)) + ox, Math.round(lerp(y0, y1, k / n)), 1, 1); } };
      line(b.pts, "rgba(150,170,255,.75)", -1); line(b.pts, "rgba(150,170,255,.75)", 1);
      for (const p of b.br) line(p, "rgba(190,205,255,.8)", 0);
      line(b.pts, "#fffbf0", 0);
    }
    function tree(g, ms, sway) {
      const LEAF0 = M([22, 38, 38], [30, 92, 50], c), LEAF1 = M([60, 88, 80], [150, 216, 96], c), BARK0 = M([28, 22, 26], [72, 46, 32], c), BARK1 = M([64, 54, 56], [156, 110, 70], c);
      const dk = 1 - 0.6 * fl, sh = (col, k) => rgba(col.map((v) => v * dk * k));
      // 줄기: 밑동은 뿌리로 퍼지고 위로 갈수록 가늘게, 바람 쪽으로 휜다(오른쪽 면이 밝다)
      for (let y = TY - 14; y <= TY; y++) {
        const h = (TY - y) / 14, hw = 1.7 - h * 0.6 + (y >= TY - 1 ? 1.2 + (y - TY + 1) : 0), cx = TX + sway * h * h * 1.4;
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) { const s = (x - cx) / hw; g.fillStyle = sh(M(BARK0, BARK1, 0.45 + 0.55 * s), hash(x, y) > 0.8 ? 0.75 : 1); g.fillRect(x, y, 1, 1); }
      }
      g.fillStyle = sh(BARK0, 1);
      for (const [x0, y0, x1, y1] of [[0, -8, -8, -15], [0, -9, 9, -16], [0, -12, 1, -21]]) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let k = 0; k <= n; k++) { const yy = TY + lerp(y0, y1, k / n), hh = (TY - yy) / 25; g.fillRect(Math.round(TX + lerp(x0, x1, k / n) + sway * hh * hh * 1.6), Math.round(yy), 1, 1); } }
      // 잎: 덩어리별로 바람에 흔들리고, 왼쪽 위·오른쪽 위에서 빛(해는 오른쪽), 바깥 둘레는 어두운 테두리
      const off = CL.map(([, dy], i) => sway * (-dy / 25) * 1.6 + Math.sin(ms / 110 + i * 1.7) * 0.5 * (1 - c));
      const hit = (x, y) => { for (let i = CL.length - 1; i >= 0; i--) { const [dx, dy, r] = CL[i]; if (Math.hypot(x + 0.5 - (TX + dx + off[i]), y + 0.5 - (TY + dy)) < r) return i; } return -1; };
      for (let y = TY - 30; y <= TY - 6; y++) for (let x = TX - 20; x <= TX + 20; x++) {
        const i = hit(x, y); if (i < 0) continue;
        const [dx, dy, r] = CL[i], nx = (x + 0.5 - (TX + dx + off[i])) / r, ny = (y + 0.5 - (TY + dy)) / r, dot = nx * 0.55 - ny * 0.83;
        let k = 0.45 + 0.4 * dot; const hh = hash(x * 3 + Math.round(off[i]), y);
        if (hh > 0.82) k += 0.18; else if (hh < 0.12) k -= 0.2;
        const edge = hit(x - 1, y) < 0 || hit(x + 1, y) < 0 || hit(x, y - 1) < 0 || hit(x, y + 1) < 0;
        let col = edge ? M(LEAF0, [0, 0, 0], 0.3) : M(LEAF0, LEAF1, k);
        if (!edge && c > 0 && dot > 0.55) col = M(col, [214, 248, 150], c * 0.55);
        g.fillStyle = sh(col, 1); g.fillRect(x, y, 1, 1);
      }
      // 해가 나면 꽃이 하나씩 핀다
      blossoms.forEach(([x, y, i, pink], n) => {
        const age = ms - BLOOM - n * 40; if (age < 0) return;
        const X = Math.round(x + off[i]), P = pink ? "#ff9ac0" : "#fff4f6";
        if (age < 140) { g.fillStyle = P; g.fillRect(X, y, 1, 1); return; }
        g.fillStyle = P; g.fillRect(X - 1, y, 1, 1); g.fillRect(X + 1, y, 1, 1); g.fillRect(X, y - 1, 1, 1); g.fillRect(X, y + 1, 1, 1);
        g.fillStyle = "#ffe46a"; g.fillRect(X, y, 1, 1);
      });
    }
    return {
      cast: { ground: GY, at: 5200, walk: 1500, from: "sides" },
      title: { color: "#fffaf0", shadow: "#2a2440", glow: "#ffe08a88" },
      back(g, ms) {
        c = ease((ms - C0) / CD); rain = (ms < TITLE ? 0.8 : 1) * (1 - c); fl = flash(ms);
        const sway = (1 - c) * (1.1 * Math.sin(ms / 260) + 0.4 * Math.sin(ms / 97) - 0.9) + c * 0.3 * Math.sin(ms / 900);
        // 하늘(번개가 치면 하늘 전체가 번쩍)
        const sk = g.createLinearGradient(0, 0, 0, 66);
        sk.addColorStop(0, mix([30, 34, 48], [86, 170, 246], c)); sk.addColorStop(1, mix([78, 84, 102], [255, 228, 186], c));
        g.fillStyle = sk; g.fillRect(0, 0, W, H);
        if (fl > 0) { g.fillStyle = `rgba(196,206,255,${0.6 * fl})`; g.fillRect(0, 0, W, H); }
        // 해와 빛줄기(구름 틈으로 나무를 향해)
        if (c > 0) {
          g.globalCompositeOperation = "lighter";
          const sg = g.createRadialGradient(SX, SY, 0, SX, SY, 36); sg.addColorStop(0, `rgba(255,236,170,${0.75 * c})`); sg.addColorStop(1, "rgba(255,236,170,0)"); g.fillStyle = sg; g.fillRect(SX - 36, SY - 36, 72, 72);
          const ray = ease((ms - C0 - 300) / 700), base = Math.atan2(TY - 18 - SY, TX - SX);
          for (const [da, sp] of [[-0.22, 0.035], [0, 0.05], [0.2, 0.03]]) { const a = base + da + Math.sin(ms / 1500 + da * 9) * 0.02; g.fillStyle = `rgba(255,240,190,${0.1 * ray})`; g.beginPath(); g.moveTo(SX, SY); g.lineTo(SX + Math.cos(a - sp) * 140, SY + Math.sin(a - sp) * 140); g.lineTo(SX + Math.cos(a + sp) * 140, SY + Math.sin(a + sp) * 140); g.closePath(); g.fill(); }
          g.globalCompositeOperation = "source-over";
          g.globalAlpha = c; for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) { const d = Math.hypot(x + 0.5, y + 0.5) / 5.5; if (d > 1) continue; g.fillStyle = d < 0.6 ? "#fff6c0" : "#ffcf5a"; g.fillRect(SX + x, SY + y, 1, 1); } g.globalAlpha = 1;
        }
        // 구름: 번개 땐 속이 밝아지고, 갤 때는 양옆으로 밀려나며 흰 구름이 된다
        for (const k of clouds) {
          const x = Math.round(k.x + k.dir * c * 130 * k.spd + Math.sin(ms / 1700 + k.r) * 1.5), y = Math.round(k.y - c * 6);
          if (c < 1) { g.globalAlpha = 1 - c; g.drawImage(k.dark, x, y); if (fl > 0) { g.globalAlpha = (1 - c) * fl * 0.9; g.drawImage(k.fl, x, y); } }
          if (c > 0) { g.globalAlpha = c * 0.95; g.drawImage(k.lite, x, y); }
        }
        g.globalAlpha = 1;
        // 번개(먼 언덕에 떨어진다) + 떨어진 자리 섬광
        for (const b of bolts) {
          bolt(g, b, ms);
          const d = ms - b.at; if (d >= 0 && d < 400) { const [ex, ey] = b.pts[b.pts.length - 1]; g.globalCompositeOperation = "lighter"; const ig = g.createRadialGradient(ex, ey, 0, ex, ey, 12); ig.addColorStop(0, `rgba(200,215,255,${0.7 * Math.exp(-d / 140)})`); ig.addColorStop(1, "rgba(200,215,255,0)"); g.fillStyle = ig; g.fillRect(ex - 12, ey - 12, 25, 25); g.globalCompositeOperation = "source-over"; }
        }
        // 무지개: 나무 뒤로 왼쪽부터 그려진다
        const rb = ease((ms - RB0) / RBD);
        if (rb > 0) for (let y = 22; y < 64; y++) for (let x = 48; x <= 144; x++) {
          const d = Math.hypot(x + 0.5 - TX, y + 0.5 - RCY); if (d < 35.5 || d >= 46) continue;
          if (Math.atan2(RCY - y - 0.5, x + 0.5 - TX) < Math.PI * (1 - rb)) continue;
          g.fillStyle = rgba(RB[Math.min(6, Math.floor((46 - d) / 1.5))], 0.72 * Math.min(1, (RCY - 6 - y) / 16)); g.fillRect(x, y, 1, 1);
        }
        // 먼 언덕 두 겹(멀수록 하늘빛에 가깝다)
        const hA = mix([58, 66, 80], [150, 196, 180], c), hB = mix([44, 56, 60], [104, 172, 116], c);
        for (let x = 0; x < W; x++) { const a = Math.round(hillA(x)), b = Math.round(hillB(x)); g.fillStyle = hA; g.fillRect(x, a, 1, b - a); g.fillStyle = hB; g.fillRect(x, b, 1, 70 - b); }
        // 나무 언덕과 들판(가까울수록 어둡다), 능선에 밝은 풀 테두리
        for (let y = TY; y < H; y++) {
          const f = (y - TY) / (H - TY), w = y - TY >= 8 ? W : 70 * Math.sqrt((y - TY) / 8);
          g.fillStyle = rgba(M(M([48, 70, 58], [30, 46, 40], f), M([126, 196, 98], [74, 152, 70], f), c)); g.fillRect(Math.round(TX - w), y, Math.round(w * 2) + 1, 1);
        }
        g.fillStyle = mix([70, 96, 82], [172, 226, 120], c); for (let x = 0; x < W; x++) g.fillRect(x, Math.round(groundY(x)), 1, 1);
        // 나무까지 굽이쳐 올라가는 흙길 + 하늘이 비치는 물웅덩이
        for (let y = TY + 1; y < H; y++) {
          const pc = pathC(y), hw = pathW(y), f = (y - TY) / (H - TY);
          g.fillStyle = rgba(M(M([80, 70, 66], [62, 54, 52], f), M([214, 184, 136], [190, 156, 110], f), c)); g.fillRect(Math.round(pc - hw), y, Math.round(hw * 2) + 1, 1);
          g.fillStyle = rgba(M([50, 44, 44], [150, 116, 80], c)); g.fillRect(Math.round(pc - hw) - 1, y, 1, 1); g.fillRect(Math.round(pc + hw) + 1, y, 1, 1);
        }
        for (const [f, o, pw] of [[0.36, -0.25, 3], [0.62, 0.3, 5], [0.86, -0.2, 7]]) {
          const y = Math.round(TY + f * (H - TY)), x = Math.round(pathC(y) + o * pathW(y));
          g.fillStyle = mix([104, 112, 136], [150, 208, 255], c); g.fillRect(x - pw + 1, y, pw * 2 - 1, 1); g.fillRect(x - pw, y + 1, pw * 2 + 1, 1);
          g.fillStyle = fl > 0.3 ? "#f4f6ff" : mix([150, 156, 176], [236, 248, 255], c); g.fillRect(x - pw + 2, y, 2, 1);
          if (rain > 0.2) { const ph = (ms / 300 + f * 7) % 1, rr = Math.round(ph * (pw - 1)); g.fillStyle = `rgba(220,228,255,${0.6 * (1 - ph) * rain})`; g.fillRect(x - rr, y + 1, 1, 1); g.fillRect(x + rr, y + 1, 1, 1); }
        }
        // 풀포기(바람 쪽으로 눕는다)
        for (const [x, y, r] of tufts) { if (onPath(x, y)) continue; const k = r > 0.5 ? 1.18 : 0.78; g.fillStyle = rgba(M([48, 72, 60], [96, 170, 80], c).map((v) => v * k)); g.fillRect(x, y, 1, 1); g.fillRect(x + (sway < -0.6 ? -1 : 0), y - 1, 1, 1); }
        // 해가 나면 들꽃이 핀다
        if (c > 0) for (const [x, y, k, r] of flowers) { if (ms < BLOOM + r * 900 || onPath(x, y)) continue; g.fillStyle = ["#ff7aa8", "#ffe04a", "#ffffff", "#ff9a3a"][k]; g.fillRect(x, y, 1, 1); g.fillStyle = "#2a7a3a"; g.fillRect(x, y + 1, 1, 1); }
        // 주인공: 언덕 위 나무
        tree(g, ms, sway);
        if (c > 0) { g.globalCompositeOperation = "lighter"; const tg = g.createRadialGradient(TX + 4, TY - 18, 0, TX + 4, TY - 18, 28); tg.addColorStop(0, `rgba(255,236,170,${0.2 * c})`); tg.addColorStop(1, "rgba(255,236,170,0)"); g.fillStyle = tg; g.fillRect(TX - 26, TY - 48, 60, 60); g.globalCompositeOperation = "source-over"; }
      },
      front(g, ms) {
        // 바람에 날리는 잎
        if (rain > 0.05) for (let i = 0; i < 7; i++) { const u = ((ms * 0.05 + i * 37) % 130), x = Math.round(TX + 12 - u), y = Math.round(TY - 22 + u * 0.32 + Math.sin(ms / 140 + i) * 2); g.fillStyle = `rgba(70,110,70,${rain})`; g.fillRect(x, y, 2, 1); }
        // 비: 오른쪽에서 부는 바람에 비스듬히, 가까운 줄기는 길고 밝다 + 땅에 튀는 물방울
        if (rain > 0) {
          for (const [x0, y0, near, v] of drops) {
            const y = (y0 + ms * 0.17 * v) % (H + 8) - 4, x = ((x0 - ms * 0.06 * v) % (W * 1.4) + W * 1.4) % (W * 1.4) - W * 0.2, n = near ? 4 : 2;
            g.fillStyle = `rgba(200,214,245,${(near ? 0.6 : 0.32) * rain})`; for (let k = 0; k < n; k++) g.fillRect(Math.round(x + k * 0.35), Math.round(y - k), 1, 1);
          }
          g.fillStyle = `rgba(210,222,250,${0.7 * rain})`;
          for (let i = 0; i < 16; i++) { const cy = Math.floor(ms / 380 + i * 0.37), ph = (ms / 380 + i * 0.37) % 1; if (ph > 0.35) continue; const x = Math.floor(hash(i, cy) * W), y = Math.round(groundY(x)) + 3 + Math.floor(hash(cy, i) * (H - groundY(x) - 4)); g.fillRect(x - 1, y - 1, 1, 1); g.fillRect(x + 1, y - 1, 1, 1); g.fillRect(x, y, 1, 1); }
        }
        if (fl > 0) { g.fillStyle = `rgba(230,236,255,${0.12 * fl})`; g.fillRect(0, 0, W, H); }
        // 갠 뒤 풀잎 위 물방울 반짝
        if (c > 0.6) { g.fillStyle = "#ffffff"; for (let i = 0; i < 12; i++) if ((Math.floor(ms / 240) + i * 3) % 7 === 0) { const x = (i * 47 + 9) % W; g.fillRect(x, Math.round(groundY(x)) + 4 + ((i * 13) % 30), 1, 1); } }
      },
    };
  },

  // [13 오늘, 문을 엽니다] 해 질 녘 석조 은행 정문, 굳게 닫힌 두 짝 나무문 앞에 금색 기둥과 빨간 리본 → 큰 금가위가 다가와 벌렸다가 싹둑 → 리본이 양쪽으로 늘어지고 매듭은 떨어진다
  // → 빗장이 풀리며 문틈으로 빛 한 줄 → 두 문짝이 안쪽으로 활짝 열려(원근) 밝은 홀이 보이고 빛이 계단·광장으로 쏟아진다 → 'OPEN' 점등, 꽃가루 → 문에서 수상자가 걸어 나온다
  opendoor() {
    const GY = 86, C = 96.5, HW = 21.5, DL = 75, DR = 118, DT = 46, DB = 83, TITLE = 2200;
    const SNIP = 3250, UNLATCH = 3620, OPEN0 = 3900, OPEN = 1050, TMAX = 1.3; // 싹둑 · 빗장 풀림(문틈 빛) · 열리기 시작 · 열리는 시간 · 최대 각도
    const F = 70, EY = 68; // 원근: 초점 거리, 눈높이 y
    const CUTX = 105, RY = 66, PL = 69, PR = 124; // 자르는 자리, 리본 높이, 기둥 x
    let seed = 13; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const dust = Array.from({ length: 30 }, () => [rnd(), rnd(), rnd()]);
    const conf = Array.from({ length: 70 }, () => [rnd() * W, rnd(), 0.6 + rnd() * 0.8, Math.floor(rnd() * 5), rnd() * 6]);
    const CF = ["#ff5a7a", "#ffd84a", "#5ad0ff", "#8aff8a", "#ffffff"];
    const mx = (a, b, t) => a.map((v, i) => v + (b[i] - v) * Math.max(0, Math.min(1, t)));
    const rgb = (c, k = 1) => `rgb(${Math.min(255, Math.round(c[0] * k))},${Math.min(255, Math.round(c[1] * k))},${Math.min(255, Math.round(c[2] * k))})`;
    const backOut = (p) => { p = Math.max(0, Math.min(1, p)); const s = 1.4; return 1 + (s + 1) * (p - 1) ** 3 + s * (p - 1) ** 2; };
    // 3×5 픽셀 글씨 "OPEN"
    const GL = { O: ["111", "101", "101", "101", "111"], P: ["111", "101", "111", "100", "100"], E: ["111", "100", "110", "100", "111"], N: ["1001", "1101", "1011", "1001", "1001"] };
    const word = (g, s, x, y) => { for (const ch of s) { const gl = GL[ch]; gl.forEach((row, r) => [...row].forEach((v, k) => { if (v === "1") g.fillRect(x + k, y + r, 1, 1); })); x += gl[0].length + 1; } };
    // 문짝 무늬(21×37, 화면 기준 왼쪽→오른쪽): 테두리 · 위아래 두 장의 볼록 판(빛은 왼쪽 위) · 나뭇결 · 놋쇠 세로 손잡이
    const TW = 21, TH = 37;
    const PAL = [[40, 20, 12], [112, 60, 32], [134, 76, 40], [178, 112, 62], [78, 40, 22], [58, 30, 16], [255, 218, 108], [178, 122, 42], [116, 62, 32]];
    const mkTex = (hx) => {
      const t = new Uint8Array(TW * TH);
      for (let iy = 0; iy < TH; iy++) for (let ix = 0; ix < TW; ix++) {
        let p = 1;
        for (const [x0, y0, x1, y1] of [[3, 3, 17, 20], [3, 24, 17, 33]]) {
          if (ix < x0 || ix > x1 || iy < y0 || iy > y1) continue;
          if (ix === x0 || iy === y0) p = 5; else if (ix === x1 || iy === y1) p = 3;
          else if (ix === x0 + 1 || iy === y0 + 1) p = 3; else if (ix === x1 - 1 || iy === y1 - 1) p = 4;
          else p = (ix * 5 + 3) % 7 === 0 && (iy * 3 + ix) % 9 > 1 ? 8 : 2;
        }
        if (ix === 0 || ix === TW - 1 || iy === 0 || iy === TH - 1) p = 0;
        if (ix === hx && iy >= 13 && iy <= 25) p = iy === 13 || iy === 25 ? 7 : 6;
        if (ix === hx + 1 && iy >= 14 && iy <= 26) p = 5;
        t[iy * TW + ix] = p;
      }
      return t;
    };
    const texL = mkTex(18), texR = mkTex(2);
    // 문짝은 픽셀 버퍼에 그린 뒤 한 번에 올린다
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const cx = cv.getContext("2d"), img = cx.createImageData(W, H), buf = new Uint32Array(img.data.buffer);
    const P = (r, g, b) => ((255 << 24) | (Math.min(255, b) << 16) | (Math.min(255, g) << 8) | Math.min(255, r)) >>> 0;
    // 문 각도: 닫힘 → 빗장 풀림(살짝) → 안쪽으로 활짝(살짝 넘쳤다 제자리)
    const theta = (ms) => ms < UNLATCH ? 0 : ms < OPEN0 ? 0.05 * ease((ms - UNLATCH) / 140) : 0.05 + (TMAX - 0.05) * backOut((ms - OPEN0) / OPEN);
    const freeX = (sd, th) => C + sd * HW * (1 - Math.cos(th)) * F / (F + HW * Math.sin(th)); // 열리는 쪽 모서리의 화면 x
    function leaves(th) {
      buf.fill(0);
      const s = Math.sin(th), c = Math.cos(th), face = 0.9 * (1 - 0.38 * s);
      for (const sd of [-1, 1]) {
        const xf = freeX(sd, th), tex = sd < 0 ? texL : texR;
        const x0 = sd < 0 ? DL : Math.floor(xf), x1 = sd < 0 ? Math.ceil(xf) : DR;
        for (let X = x0; X < x1; X++) {
          const r = X + 0.5 - C, u = (F * (sd * HW - r)) / (HW * (r * s + sd * F * c)); // 이 화면 열이 문짝의 어디인지(0 경첩 → 1 끝)
          if (!(u >= 0 && u < 1)) continue;
          const k = F / (F + u * HW * s), top = EY + (DT - EY) * k, bot = EY + (DB - EY) * k;
          const iu = Math.min(TW - 1, Math.floor(u * TW)), sx = sd < 0 ? iu : TW - 1 - iu, rim = iu === TW - 1 && th > 0.04;
          const y0 = Math.round(top), y1 = Math.round(bot);
          for (let Y = y0; Y < y1; Y++) {
            if (Y < 0 || Y >= H) continue;
            const iy = Math.max(0, Math.min(TH - 1, Math.floor(((Y + 0.5 - top) / (bot - top)) * TH)));
            let p = tex[iy * TW + sx], col = PAL[p], kk = p >= 6 ? Math.max(face, 0.85) : face;
            if (rim) { col = [255, 196, 120]; kk = 0.55 + 0.45 * Math.min(1, th * 2); } // 문 두께 모서리가 안쪽 빛을 받는다
            if (th > 0.04 && (Y === y0 || Y === y1 - 1) && !rim) kk *= 0.7;
            buf[Y * W + X] = P(Math.round(col[0] * kk), Math.round(col[1] * kk), Math.round(col[2] * kk));
          }
        }
      }
      cx.putImageData(img, 0, 0);
    }
    // 큰 금가위(픽셀 단위로 회전): px,py = 축, ang = 날이 향하는 방향, op = 벌어진 각
    function scissors(g, px, py, ang, op) {
      const ca = Math.cos(-ang), sa = Math.sin(-ang), R = 17, grid = [];
      const at = (X, Y) => {
        const dx = X + 0.5 - px, dy = Y + 0.5 - py, lx = dx * ca - dy * sa, ly = dx * sa + dy * ca;
        if (Math.hypot(lx, ly) < 1.3) return [214, 160, 54];
        for (const k of [1, -1]) {
          const a = -k * op / 2, hx = lx * Math.cos(a) - ly * Math.sin(a), hy = lx * Math.sin(a) + ly * Math.cos(a), q = k * hy;
          if (hx >= -1 && hx <= 15 && q >= -0.7 && q <= 2.2 * (1 - Math.max(0, hx) / 15.5)) return q < 0.5 ? [255, 255, 255] : k > 0 ? [214, 224, 236] : [160, 174, 196];
          const d = Math.hypot(hx + 8.5, hy + k * 2.8);
          if (d >= 1.7 && d <= 3.7) return d < 2.6 ? [255, 222, 110] : [204, 146, 40];
          if (hx >= -6 && hx <= 0 && Math.abs(hy + k * 1.6 * (-hx / 6)) <= 1) return [234, 184, 70];
        }
        return null;
      };
      const X0 = Math.round(px) - R, Y0 = Math.round(py) - R, N = R * 2 + 1;
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) grid.push(at(X0 + i, Y0 + j));
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const c = grid[j * N + i];
        if (c) { g.fillStyle = rgb(c); g.fillRect(X0 + i, Y0 + j, 1, 1); continue; }
        const nb = (a, b) => a >= 0 && a < N && b >= 0 && b < N && grid[b * N + a];
        if (nb(i - 1, j) || nb(i + 1, j) || nb(i, j - 1) || nb(i, j + 1)) { g.fillStyle = "#2a1a24"; g.fillRect(X0 + i, Y0 + j, 1, 1); }
      }
    }
    // 리본 매듭(11×9)
    const BOW = [".aaa...aaa.", "abbba.abbba", "ab..bkb..ba", "abbbbkbbbba", ".ccckkkccc.", "...bkkkb...", "..bb...bb..", ".bb.....bb.", ".c.......c."];
    const BC = { a: "#ff7a88", b: "#d8283a", c: "#8c1424", k: "#b01c30" };
    const bow = (g, x, y) => BOW.forEach((row, r) => [...row].forEach((ch, k) => { if (ch !== ".") { g.fillStyle = BC[ch]; g.fillRect(Math.round(x) - 5 + k, Math.round(y) - 3 + r, 1, 1); } }));
    // 끊어진 리본 한 쪽: 기둥에 매달린 채 진자처럼 흔들리며 늘어진다(바닥에 닿으면 눕는다)
    const strand = (g, ax, sd, L, t) => {
      const ph = (Math.PI / 2) * (1 - Math.exp(-t / 260) * Math.cos(t / 140));
      let x = ax, y = RY;
      for (let s = 0; s < L; s += 0.5) {
        const a = ph * (0.72 + 0.28 * (s / L)); x += sd * Math.cos(a) * 0.5; y += Math.sin(a) * 0.5;
        const yy = Math.min(GY + 4, y); g.fillStyle = "#d8283a"; g.fillRect(Math.round(x), Math.round(yy), 1, 1); g.fillStyle = "#8c1424"; g.fillRect(Math.round(x), Math.round(yy) + 1, 1, 1);
      }
    };
    let op = 0, th = 0;
    return {
      cast: { ground: GY, at: 4450, walk: 1500, from: "sides" },
      title: { color: "#fff6dc", shadow: "#2a1410", glow: "#ffc86088" },
      back(g, ms) {
        th = theta(ms); op = Math.min(1, th / 1.15);
        const ib = ms < UNLATCH ? 0 : Math.min(1, (ms - UNLATCH) / 120) * (0.62 + 0.38 * op); // 문 안쪽 밝기
        const lit = 0.42 * op, xfL = freeX(-1, th), xfR = freeX(1, th);
        // 하늘 띠 + 석조 벽(큰 돌 블록, 줄마다 위쪽 모서리가 밝다)
        g.fillStyle = rgb(mx([30, 26, 52], [48, 40, 78], lit)); g.fillRect(0, 0, W, H);
        const WA = mx([84, 78, 102], [150, 134, 132], lit);
        g.fillStyle = rgb(WA); g.fillRect(0, 26, W, GY - 26);
        for (let y = 27, r = 0; y < DB; y += 6, r++) {
          g.fillStyle = rgb(WA, 1.1); g.fillRect(0, y, W, 1);
          g.fillStyle = rgb(WA, 0.8); g.fillRect(0, y + 5, W, 1); for (let x = (r % 2) * 7; x < W; x += 14) g.fillRect(x, y, 1, 5);
        }
        // 엔타블러처(처마)
        g.fillStyle = rgb(WA, 1.25); g.fillRect(0, 14, W, 3); g.fillStyle = rgb(WA, 1.45); g.fillRect(0, 14, W, 1);
        g.fillStyle = rgb(WA, 0.85); g.fillRect(0, 17, W, 5); g.fillStyle = rgb(WA, 1.2); g.fillRect(0, 22, W, 4); g.fillStyle = rgb(WA, 0.7); g.fillRect(0, 26, W, 1);
        { const vg = g.createLinearGradient(0, 14, 0, 70); vg.addColorStop(0, "rgba(12,8,26,.45)"); vg.addColorStop(1, "rgba(12,8,26,0)"); g.fillStyle = vg; g.fillRect(0, 14, W, 56); } // 위로 갈수록 어스름
        // 기둥 네 개: 원통 명암(왼쪽 밝음 → 오른쪽 그늘), 주두·주초
        const COL = mx([128, 120, 140], [212, 198, 186], lit), PRO = [0.74, 0.92, 1.1, 1.14, 1.04, 0.95, 0.82, 0.66];
        for (const px of [50, 66, 127, 143]) {
          PRO.forEach((k, i) => { g.fillStyle = rgb(COL, k); g.fillRect(px - 4 + i, 29, 1, DB - 32); });
          g.fillStyle = rgb(COL, 1.15); g.fillRect(px - 6, 26, 12, 1); g.fillStyle = rgb(COL, 0.95); g.fillRect(px - 5, 27, 10, 2); g.fillStyle = rgb(COL, 0.62); g.fillRect(px - 5, 28, 10, 1);
          g.fillStyle = rgb(COL, 1.05); g.fillRect(px - 5, DB - 3, 10, 1); g.fillStyle = rgb(COL, 0.8); g.fillRect(px - 6, DB - 2, 12, 2);
        }
        // 문 안쪽: 밝은 홀(천장 등 · 아치 창 · 원근 바닥)
        const DK = [22, 12, 10];
        for (let y = DT; y < DB; y++) {
          const c = y < 55 ? mx([196, 128, 70], [246, 206, 150], (y - DT) / 9) : y < 77 ? [255, 238, 200] : mx([238, 182, 104], [255, 214, 140], (y - 77) / 6);
          g.fillStyle = rgb(mx(DK, c, ib)); g.fillRect(DL, y, DR - DL, 1);
        }
        if (ib > 0) {
          const kb = F / (F + 50);
          g.fillStyle = rgb(mx(DK, [214, 158, 90], ib)); g.fillRect(DL, 55, DR - DL, 1); g.fillRect(DL, 77, DR - DL, 1);
          for (let j = -5; j <= 5; j++) for (let y = 78; y < DB; y++) { const f = (y - 77) / (DB - 77), x = Math.round(C + j * 9 * (kb + (1 - kb) * f)); if (x >= DL && x < DR) g.fillRect(x, y, 1, 1); }
          g.fillStyle = rgb(mx(DK, [255, 254, 240], ib)); g.fillRect(89, 60, 16, 16); g.fillRect(90, 59, 14, 1); g.fillRect(92, 58, 10, 1);
          g.fillStyle = rgb(mx(DK, [240, 206, 150], ib)); g.fillRect(96, 58, 2, 18); g.fillRect(89, 66, 16, 1);
          g.fillStyle = rgb(mx(DK, [120, 80, 40], ib)); g.fillRect(96, DT, 1, 4); g.fillStyle = rgb(mx(DK, [255, 255, 236], ib)); g.fillRect(94, 50, 5, 2);
          g.globalCompositeOperation = "lighter";
          const hg = g.createRadialGradient(C, 64, 0, C, 64, 26); hg.addColorStop(0, `rgba(255,240,200,${0.45 * ib})`); hg.addColorStop(1, "rgba(255,240,200,0)"); g.fillStyle = hg; g.fillRect(DL, DT, DR - DL, DB - DT);
          for (const [a, b, r] of dust) { const x = DL + Math.round(a * (DR - DL)), y = DB - ((b * (DB - DT) + ms * 0.008 * (0.5 + r)) % (DB - DT)); g.fillStyle = `rgba(255,255,255,${0.5 * ib})`; g.fillRect(x, Math.round(y), 1, 1); }
          g.globalCompositeOperation = "source-over";
        }
        // 문짝(원근으로 안쪽으로 열린다)
        leaves(th); g.drawImage(cv, 0, 0);
        // 빗장이 풀리는 순간: 두 문짝 사이로 빛 한 줄(문이 열리면 사라진다)
        if (ms >= UNLATCH) {
          const a = ms < OPEN0 ? Math.min(1, (ms - UNLATCH) / 80) : Math.max(0, 1 - (ms - OPEN0) / 300);
          if (a > 0) {
            g.globalCompositeOperation = "lighter";
            g.fillStyle = `rgba(255,244,210,${a})`; g.fillRect(96, DT, 1, DB - DT);
            g.fillStyle = `rgba(255,214,140,${0.35 * a})`; g.fillRect(95, DT - 1, 3, DB - DT + 2); g.fillRect(94, DT + 6, 5, DB - DT - 12);
            g.fillStyle = `rgba(255,224,160,${0.5 * a})`; g.fillRect(95, DB, 3, 1); g.fillRect(94, DB + 1, 5, 2);
            g.globalCompositeOperation = "source-over";
          }
        }
        // 문틀: 돌 테두리 + 상인방, 안쪽 모서리는 그늘
        const FR = mx([150, 140, 156], [226, 212, 196], lit);
        g.fillStyle = rgb(FR); g.fillRect(71, DT - 4, 4, DB - DT + 4); g.fillRect(DR, DT - 4, 4, DB - DT + 4); g.fillRect(71, DT - 4, DR + 4 - 71, 4);
        g.fillStyle = rgb(FR, 1.18); g.fillRect(71, DT - 4, DR + 4 - 71, 1); g.fillRect(71, DT - 4, 1, DB - DT + 4); g.fillRect(DR, DT - 3, 1, DB - DT + 3);
        g.fillStyle = rgb(FR, 0.62); g.fillRect(74, DT - 1, 1, DB - DT + 1); g.fillRect(DR + 3, DT - 4, 1, DB - DT + 4); g.fillRect(74, DT - 1, DR - 74, 1);
        // 'OPEN' 간판: 문이 열리면 세 번 깜빡이고 켜진다
        g.fillStyle = "#1a1428"; g.fillRect(84, 33, 26, 9); g.fillStyle = "#b08a40"; g.fillRect(84, 33, 26, 1); g.fillRect(84, 41, 26, 1); g.fillRect(84, 33, 1, 9); g.fillRect(109, 33, 1, 9);
        const so = ms - OPEN0 - 350, sOn = so > 0 && (so > 700 || Math.floor(so / 120) % 2 === 0);
        g.fillStyle = sOn ? "#ffd84a" : "#463e5a"; word(g, "OPEN", 89, 35);
        if (sOn) { g.globalCompositeOperation = "lighter"; g.fillStyle = "rgba(255,200,80,.22)"; g.fillRect(83, 32, 28, 11); g.globalCompositeOperation = "source-over"; }
        // 벽등(기둥 사이): 문이 열리면 켜진다
        for (const lx of [57, 136]) {
          const on = ms > OPEN0 + 200;
          g.fillStyle = "#2a2232"; g.fillRect(lx - 2, 51, 5, 1); g.fillRect(lx, 52, 1, 1); g.fillRect(lx - 2, 58, 5, 1);
          g.fillStyle = on ? "#ffe8a0" : "#4e465e"; g.fillRect(lx - 1, 53, 3, 5); g.fillStyle = on ? "#fff8d8" : "#5e5670"; g.fillRect(lx - 1, 53, 1, 5);
          if (on) { g.globalCompositeOperation = "lighter"; const lg = g.createRadialGradient(lx, 55, 0, lx, 55, 14); lg.addColorStop(0, "rgba(255,210,130,.42)"); lg.addColorStop(1, "rgba(255,210,130,0)"); g.fillStyle = lg; g.fillRect(lx - 14, 41, 28, 28); g.globalCompositeOperation = "source-over"; }
        }
        // 계단 두 단(윗면 밝게, 챌면 어둡게)
        const ST = mx([118, 108, 124], [206, 190, 176], lit);
        g.fillStyle = rgb(ST, 1.1); g.fillRect(64, DB, 66, 1); g.fillStyle = rgb(ST, 0.62); g.fillRect(64, DB + 1, 66, 1);
        g.fillStyle = rgb(ST, 1.0); g.fillRect(58, DB + 2, 78, 1); g.fillStyle = rgb(ST, 0.55); g.fillRect(58, GY - 0, 78, 1);
        // 광장: 원근으로 모이는 돌 줄눈
        const PZ = mx([62, 56, 74], [112, 100, 104], lit);
        g.fillStyle = rgb(PZ); g.fillRect(0, GY + 1, W, H - GY - 1); g.fillStyle = rgb(PZ, 0.6); g.fillRect(0, GY, 58, 1); g.fillRect(136, GY, W - 136, 1);
        g.fillStyle = rgb(PZ, 0.78);
        for (const yy of [89, 93, 99, 106]) g.fillRect(0, yy, W, 1);
        for (let j = -9; j <= 9; j++) for (let y = GY + 1; y < H; y++) g.fillRect(Math.round(C + j * 18 * (y - EY) / (H - EY)), y, 1, 1);
        // 빛이 문틈에서 계단·광장으로 쏟아진다
        if (ib > 0) {
          g.globalCompositeOperation = "lighter";
          for (let y = DB; y < H; y++) { const f = (y - DB) / (H - DB), w = Math.max(0.8, (xfR - xfL) / 2) + f * (6 + 30 * op); g.fillStyle = `rgba(255,206,130,${(0.18 + 0.3 * op) * ib * (1 - f * 0.55)})`; g.fillRect(Math.round(C - w), y, Math.round(w * 2), 1); }
          const fg = g.createRadialGradient(C, 66, 0, C, 66, 78); fg.addColorStop(0, `rgba(255,190,110,${0.3 * op})`); fg.addColorStop(1, "rgba(255,190,110,0)"); g.fillStyle = fg; g.fillRect(0, 0, W, H);
          g.globalCompositeOperation = "source-over";
        }
        // 리본 기둥(금색 차단봉) 두 개
        for (const px of [PL, PR]) {
          g.fillStyle = "#2a1a24"; g.fillRect(px - 3, GY + 3, 7, 2); g.fillStyle = "#c08a2c"; g.fillRect(px - 2, GY + 3, 5, 1);
          g.fillStyle = "#e8b84a"; g.fillRect(px, RY, 1, GY + 3 - RY); g.fillStyle = "#8a5a1c"; g.fillRect(px + 1, RY, 1, GY + 3 - RY);
          g.fillStyle = "#ffe08a"; g.fillRect(px - 1, RY - 3, 3, 3); g.fillStyle = "#b07a24"; g.fillRect(px + 1, RY - 2, 1, 2); g.fillStyle = "#fff6c8"; g.fillRect(px - 1, RY - 3, 1, 1);
        }
        // 리본: 기둥 사이에 살짝 처져 걸려 있다 → 싹둑 → 양쪽으로 늘어지고 매듭은 바닥으로 떨어진다
        const ct = ms - SNIP;
        if (ct < 0) {
          for (let x = PL + 1; x < PR; x++) { const q = (x - C) / ((PR - PL) / 2), y = RY + Math.round(2.5 * (1 - q * q)); g.fillStyle = "#e8344a"; g.fillRect(x, y, 1, 1); g.fillStyle = "#9a1a2c"; g.fillRect(x, y + 1, 1, 1); }
          bow(g, C - 0.5, RY + 2);
        } else {
          strand(g, PL + 1, 1, CUTX - PL, ct); strand(g, PR - 1, -1, PR - CUTX, ct);
          const ft = Math.min(ct, 440), by = RY + 2 + 0.000124 * ft * ft, bt = ct - 440;
          bow(g, C - 0.5 - Math.min(3, ct / 120), Math.min(GY + 4, by) - (bt > 0 ? Math.round(Math.abs(Math.sin(bt / 90)) * 3 * Math.exp(-bt / 200)) : 0));
        }
        // 큰 금가위: 오른쪽 아래에서 다가와 → 크게 벌렸다가(준비) → 싹둑 → 잠시 멈췄다 빠진다
        if (ms > TITLE && ms < SNIP + 700) {
          let px, py, o2;
          const ang = -Math.PI / 2 - 0.36;
          if (ms < 2850) { const e = 1 - (1 - (ms - TITLE) / 650) ** 3; px = lerp(150, 108, e); py = lerp(116, 76, e); o2 = 0.3; }
          else if (ms < SNIP - 60) { px = 108; py = 76; o2 = 0.3 + 0.5 * ease((ms - 2850) / 220); }
          else if (ms < SNIP) { px = 108; py = 76; o2 = 0.8 * (SNIP - ms) / 60; }
          else { const e = ease((ms - SNIP - 220) / 480); px = lerp(108, 156, e); py = lerp(76, 118, e) - (ms - SNIP < 120 ? 1 : 0); o2 = 0.12 * e; }
          scissors(g, px, py, ang, o2);
        }
        // 싹둑 순간의 반짝임
        if (ct >= 0 && ct < 260) {
          const f = ct / 260; g.fillStyle = `rgba(255,248,200,${1 - f})`;
          for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, r0 = 2 + f * 3, r1 = r0 + 2 + (i % 2) * 2; for (let r = r0; r <= r1; r++) g.fillRect(Math.round(CUTX + Math.cos(a) * r), Math.round(RY + 1 + Math.sin(a) * r), 1, 1); }
        }
      },
      front(g, ms) {
        // 문에서 퍼지는 빛줄기 + 꽃가루
        if (op > 0) {
          g.globalCompositeOperation = "lighter";
          const oy = (DT + DB) / 2;
          for (let i = 0; i < 9; i++) { const an = -Math.PI / 2 + (i - 4) * 0.36 + Math.sin(ms / 1500 + i) * 0.03; g.fillStyle = `rgba(255,228,170,${0.05 * op})`; g.beginPath(); g.moveTo(C, oy); g.lineTo(C + Math.cos(an - 0.07) * 120, oy + Math.sin(an - 0.07) * 120); g.lineTo(C + Math.cos(an + 0.07) * 120, oy + Math.sin(an + 0.07) * 120); g.closePath(); g.fill(); }
          g.globalCompositeOperation = "source-over";
        }
        const cf = ms - OPEN0 - OPEN * 0.55;
        if (cf > 0) for (const [x, y0, v, k, ph] of conf) { const y = (y0 * -60 + cf * 0.03 * v) % (H + 10), xx = (x + Math.sin(cf / 300 + ph) * 3 + W) % W; if (y < 0) continue; g.fillStyle = CF[k]; Math.floor(cf / 150 + ph) % 2 ? g.fillRect(Math.round(xx), Math.round(y), 2, 1) : g.fillRect(Math.round(xx), Math.round(y), 1, 2); }
      },
    };
  },

  // [14 다시 피어날 이야기] 밤, 들판에 펼쳐 둔 두꺼운 양장본 → 오른쪽 책장이 들려 휘어 넘어가며 점점 빨라진다(수주와 실주의 극과 극)
  //   → 가운데 골에서 줄기가 솟다 고개를 떨군다 → 다시 일어나 꽃이 핀다 → 책장 위·주변 들판에도 꽃이 피고, 수상자가 책에서 튀어나온다
  //   책은 위에서 비스듬히 내려다본 모양: 책장 한 장 = 책등에서 바깥으로 가는 띠(X, 높이 Z)를 깊이 방향(d)으로 늘인 면
  storybook() {
    const GY = 96, HZ = 62, BX = 96, YT = 54, D = 20, L = 48, KZ = 0.48, NS = 72, SHX = 0.2, TITLE = 2200; // SHX: 살짝 왼쪽에서 본 시점(높을수록 오른쪽으로)
    let seed = 14; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const stars = Array.from({ length: 46 }, () => [Math.floor(rnd() * W), Math.floor(rnd() * 58), rnd()]);
    // 넘기는 책장: 처음엔 천천히, 갈수록 빨라지고 뒤쪽은 앞 장이 내려앉기 전에 다음 장이 들린다
    const FD = [820, 650, 520, 420, 330, 270, 220, 185, 160];
    const FS = []; { let t = 1500; FD.forEach((d, i) => { FS.push(t); t += d * (i < 3 ? 1 : 0.66); }); }
    const NF = FD.length, flipEnd = Math.max(...FS.map((s, i) => s + FD[i]));
    const GROW0 = flipEnd + 120, RISE = GROW0 + 1000, BLOOM = RISE + 550;
    // 펼친 책장의 단면: 책등에서 솟았다가 바깥으로 갈수록 평평해진다
    const ds = L / NS, phiR = (s) => 0.62 * (1 - s) ** 2 - 0.04;
    const RX = new Float32Array(NS + 1), RZ = new Float32Array(NS + 1);
    for (let i = 0; i < NS; i++) { const p = phiR((i + 0.5) / NS); RX[i + 1] = RX[i] + Math.cos(p) * ds; RZ[i + 1] = RZ[i] + Math.sin(p) * ds; }
    const pw = (d) => 0.9 + 0.1 * d; // 먼 쪽이 살짝 좁다(원근)
    // 책은 픽셀 버퍼에 그린 뒤 한 번에 올린다
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const cx = cv.getContext("2d"), img = cx.createImageData(W, H), buf = new Uint32Array(img.data.buffer);
    const P = (r, g, b) => ((255 << 24) | (Math.min(255, b) << 16) | (Math.min(255, g) << 8) | Math.min(255, r)) >>> 0;
    const K = (c, k) => P(Math.round(c[0] * k), Math.round(c[1] * k), Math.round(c[2] * k));
    const put = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && x < W && y >= 0 && y < H) buf[y * W + x] = c; };
    const PAPER = [252, 246, 232], BACK = [240, 222, 190], EDGE = [206, 190, 156], TEXT = [188, 170, 136], PIC = [[214, 130, 116], [116, 150, 200], [110, 170, 120]];
    const LEAF = [[246, 236, 212], [214, 198, 164]];
    // 책장 내용(글줄은 추상적인 획, 몇 장엔 그림). id: 짝수 = 앞면, 홀수 = 뒷면
    function ink(id, s, r) {
      if (s < 0.13 || s > 0.9 || r < 3 || r > D - 3) return 0;
      const p = s * L, t = id % 5, q = id % 2 ? 1.03 - s : s; // q: 글이 시작하는 쪽(왼쪽 면은 바깥쪽)부터
      if (t === 1 && r <= 11) { // 해와 언덕 그림
        if (Math.abs(Math.hypot(p - 0.64 * L, (r - 6) * 1.5) - 3) < 0.75) return 2;
        if (r === 11 - Math.round(3 * Math.sin(((p - 0.13 * L) / (0.77 * L)) * Math.PI))) return 4;
        return 0;
      }
      if (t === 3 && r <= 12 && s > 0.36 && s < 0.7) { // 꽃 한 송이 그림
        const q = Math.abs(p - 0.53 * L);
        if (q < 0.6 && r >= 7) return 4;
        if (Math.abs(Math.hypot(p - 0.53 * L, (r - 5) * 1.4) - 1.8) < 0.7) return 2;
        if (r === 9 && q > 0.8 && q < 2.4) return 4;
        return 0;
      }
      if (t === 4 && r >= 4 && r <= 7 && q < 0.22) return 3; // 첫 글자 장식
      if (r % 2) return 0;
      if ((Math.floor(p) * 7 + r * 13 + id * 5) % 11 === 0) return 0; // 낱말 사이
      if (r === D - 4 && q > 0.58) return 0; // 문단 끝
      return 1;
    }
    const inkCol = [null, TEXT, PIC[0], PIC[0], PIC[2]];
    // 빛: 왼쪽 위에서
    const LX = -0.44, LZ = 0.9;
    let bl = 0;
    const sR = new Float32Array(NS + 1), sL = new Float32Array(NS + 1);
    // 넘어가는 책장 한 장의 모양(f 0→1): 오른쪽 모서리가 먼저 들려 말리고, 넘어간 뒤엔 바깥쪽이 늦게 따라와 휘어진 채 내려앉는다
    function turnShape(f) {
      const e = ease(f), c = 0.42 * Math.sin(2 * Math.PI * f) * (1 - 0.25 * f);
      const pts = [[0, 0, phiR(0)]]; let X = 0, Z = 0;
      for (let i = 0; i < NS; i++) {
        const s = (i + 0.5) / NS, gg = Math.max(0, Math.min(1, e + c * s ** 1.3)), b = phiR(s), ph = b + (Math.PI - 2 * b) * gg;
        X += Math.cos(ph) * ds; Z += Math.sin(ph) * ds; pts.push([X, Z, ph]);
      }
      return pts;
    }
    const restIdx = (ax) => Math.max(0, Math.min(NS, Math.round((ax / RX[NS]) * NS)));
    // 넘어가는 책장이 아래 책장에 드리우는 그림자(빛이 왼쪽 위라 오른쪽으로 비껴 떨어진다)
    function castShadow(pts) {
      for (const [X, Z] of pts) {
        const h = Z - RZ[restIdx(Math.abs(X))]; if (h < 0.6) continue;
        const xs = X + h * 0.35, a = 0.42 * Math.max(0.3, 1 - h / 34), arr = xs >= 0 ? sR : sL, j = restIdx(Math.abs(xs));
        for (let k = -2; k <= 2; k++) { const jj = j + k; if (jj >= 0 && jj <= NS) arr[jj] = Math.max(arr[jj], a * (1 - Math.abs(k) * 0.18)); }
      }
    }
    // 책 표지(양장): 책장보다 조금 크게, 바깥 테두리 밝게, 앞면 두께 + 금박 모서리
    function cover(side, Tw) {
      const yo = Tw * KZ;
      for (let r = -2; r <= D + 2; r++) {
        const d = r / D, y = YT + r + yo, xe = L + 2.5;
        for (let x = 0; x <= xe * pw(d); x += 0.5) put(BX + side * x - Tw * SHX, y, x > xe * pw(d) - 1.2 || r <= -2 ? P(176, 74, 92) : P(140, 50, 70));
      }
      const yf = YT + D + 3 + yo, xe = (L + 2.5) * pw(1.1);
      const xo = BX - Tw * SHX; for (let x = 0; x <= xe; x += 0.5) { put(xo + side * x, yf, P(108, 34, 52)); put(xo + side * x, yf + 1, P(78, 22, 38)); }
      // 금박 모서리
      for (let k = 0; k < 4; k++) { put(xo + side * (xe - k), yf - 1, P(232, 184, 84)); put(xo + side * (xe - k), yf, P(200, 150, 60)); }
      put(xo + side * xe, yf - 2, P(232, 184, 84)); put(xo + side * xe, yf - 3, P(232, 184, 84));
    }
    // 책장 묶음의 두께: 앞쪽 단면과 바깥 옆면에 겹겹이 선
    function stack(side, Tw) {
      const tw = (i) => Tw * (0.1 + 0.9 * ease(Math.min(1, RX[i] / (0.24 * L))));
      const col = (k, n) => K(LEAF[k % 2], 1 - 0.16 * (k / Math.max(1, n)));
      // 바깥 옆면(먼 쪽 → 가까운 쪽)
      for (let r = 0; r <= D; r++) {
        const x = BX + side * RX[NS] * pw(r / D), y0 = Math.round(YT + r - RZ[NS] * KZ), y1 = Math.round(YT + r + tw(NS) * KZ);
        for (let y = y0 + 1, k = 0; y <= y1; y++, k++) put(x + ((YT + r - y) / KZ) * SHX, y, col(k, y1 - y0));
      }
      // 앞쪽 단면: 책장 선 아래, 책등 가까이는 묶음이 가늘어지고 그 아래는 어두운 골
      for (let i = 0; i <= NS; i++) {
        const x = BX + side * RX[i] * pw(1), y0 = Math.round(YT + D - RZ[i] * KZ), y1 = Math.round(YT + D + tw(i) * KZ), yb = Math.round(YT + D + 2 + Tw * KZ);
        for (let y = y0 + 1, k = 0; y <= yb; y++, k++) put(x + ((YT + D - y) / KZ) * SHX, y, y <= y1 ? col(k, y1 - y0) : P(58, 22, 34));
      }
    }
    // 펼쳐진 책장(바닥에 놓인 면): 책등 쪽 골 그림자 + 넘어가는 책장 그림자
    function restPage(side, id, sh, lit) {
      for (let i = 0; i <= NS; i++) {
        const s = i / NS, gd = s < 0.16 ? 0.42 * (1 - s / 0.16) ** 1.6 : 0, k = lit * (0.98 - gd - sh[i]), Z = RZ[i];
        for (let r = 0; r <= D; r++) {
          const x = BX + side * RX[i] * pw(r / D) + Z * SHX, y = YT + r - Z * KZ;
          const edge = r === 0 || r === D || i === NS, n = edge ? 0 : ink(id, s, r);
          put(x, y, K(edge ? EDGE : n ? inkCol[n] : PAPER, n ? Math.min(1, k + 0.05) : k));
        }
      }
    }
    // 넘어가는 책장: 높이 순으로 칠하고, 앞면/뒷면을 다른 톤으로, 기울기에 따라 명암
    function turnPage(pts, idF, idB, lit) {
      const order = pts.map((p, i) => i).slice(1).sort((a, b) => pts[a][1] - pts[b][1]);
      for (const i of order) {
        const [X, Z, ph] = pts[i], s = i / NS, front = Math.cos(ph) + SHX * Math.sin(ph) >= 0;
        const nx = front ? -Math.sin(ph) : Math.sin(ph), nz = front ? Math.cos(ph) : -Math.cos(ph);
        const k = lit * (front ? 0.66 + 0.34 * Math.max(0, nx * LX + nz * LZ) : 0.6 + 0.3 * Math.max(0, nx * LX + nz * LZ));
        const base = front ? PAPER : BACK, id = front ? idF : idB, curl = i >= NS - 1, flat = Math.abs(Math.cos(ph) + SHX * Math.sin(ph)) > 0.45; // 비스듬히 누운 부분은 글줄을 지운다(무늬처럼 깨지지 않게)
        for (let r = 0; r <= D; r++) {
          const x = BX + X * pw(r / D) + Z * SHX, y = YT + r - Z * KZ;
          const edge = r === 0 || r === D, n = edge || curl || !flat ? 0 : ink(id, s, r);
          put(x, y, curl ? K(EDGE, k * 0.86) : edge ? K(EDGE, k) : n ? K(inkCol[n], Math.min(1, k + 0.05)) : K(base, k));
        }
      }
    }
    function drawBook(g, ms) {
      buf.fill(0); sR.fill(0); sL.fill(0);
      // 지금 넘어가는 중인 책장들과, 다 넘어간 장 수
      const fly = []; let landed = 0, started = 0;
      for (let k = 0; k < NF; k++) { const f = (ms - FS[k]) / FD[k]; if (f >= 1) landed++; if (f > 0) started++; if (f > 0 && f < 1) fly.push([k, f]); }
      // 넘기기 전: 오른쪽 책장 모서리가 두 번 들썩인다
      if (ms > 100 && ms < FS[0]) { fly.push([0, 0.035 * Math.sin((Math.PI * (ms - 100)) / 700) ** 2]); started = 1; }
      const prog = (landed + fly.reduce((a, [, f]) => a + ease(f), 0)) / NF;
      const TwL = lerp(5, 10, prog), TwR = lerp(10, 5, prog), lit = 0.9 + 0.1 * bl;
      const shapes = fly.map(([k, f]) => [k, turnShape(f)]);
      for (const [, pts] of shapes) castShadow(pts);
      for (let pass = 0; pass < 2; pass++) for (const arr of [sR, sL]) for (let j = NS; j > 0; j--) arr[j - 1] = Math.max(arr[j - 1], arr[j] * 0.9); // 부드럽게 번짐
      cover(-1, TwL); cover(1, TwR);
      // 책등: 앞에서 보이는 둥근 등 + 머리띠
      const yb = YT + D + 3 + Math.max(TwL, TwR) * KZ;
      for (let x = -5; x <= 5; x++) { const dy = Math.round(2.2 * (1 - (x / 5.5) ** 2)); for (let y = 0; y <= dy; y++) put(BX + x, yb + y, y === dy ? P(70, 20, 34) : P(118, 38, 58)); }
      stack(-1, TwL); stack(1, TwR);
      put(BX, YT + D + 1, P(220, 60, 70)); put(BX, YT + D + 2, P(236, 196, 96)); put(BX - 1, YT + D + 1, P(236, 196, 96)); put(BX + 1, YT + D + 1, P(236, 196, 96));
      restPage(-1, landed ? 2 * (landed - 1) + 1 : 99, sL, lit);
      restPage(1, 2 * started, sR, lit);
      for (const [k, pts] of shapes) turnPage(pts, 2 * k, 2 * k + 1, lit);
      cx.putImageData(img, 0, 0); g.drawImage(cv, 0, 0);
    }
    // 꽃 한 송이(open 0이면 봉오리)
    function flower(g, x, y, r, col, open) {
      if (open <= 0) { g.fillStyle = "#3a8a4a"; g.fillRect(x - 1, y - 2, 3, 3); g.fillStyle = col; g.fillRect(x, y - 3, 1, 2); return; }
      const pr = 1 + r * 0.45 * open, d = 1 + r * 0.55 * open;
      for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283 + 0.3, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * 0.9; for (let yy = -pr; yy <= pr; yy++) for (let xx = -pr; xx <= pr; xx++) if (xx * xx + yy * yy <= pr * pr) { g.fillStyle = col; g.fillRect(Math.round(px + xx), Math.round(py + yy), 1, 1); if (yy < -pr * 0.35) { g.fillStyle = "#ffffff55"; g.fillRect(Math.round(px + xx), Math.round(py + yy), 1, 1); } } }
      g.fillStyle = "#ffd84a"; g.fillRect(x - 1, y - 1, 3, 3); g.fillStyle = "#e89a2a"; g.fillRect(x, y, 1, 1);
    }
    // 줄기: 아래에서 위로 1픽셀씩, 끝으로 갈수록 droop만큼 휘어 고개를 떨군다
    function stem(g, x0, y0, len, droop) {
      let x = x0, y = y0; g.fillStyle = "#3a8a4a";
      for (let i = 0; i < len; i++) { const a = droop * 2.3 * (i / Math.max(1, len)) ** 2; x += Math.sin(a); y -= Math.cos(a); g.fillRect(Math.round(x), Math.round(y), 1, 2); if (i === Math.round(len * 0.45) && len > 10) { g.fillStyle = "#5ab85a"; g.fillRect(Math.round(x) - 4, Math.round(y), 4, 2); g.fillRect(Math.round(x) + 1, Math.round(y) + 2, 4, 2); g.fillStyle = "#3a8a4a"; } }
      return [Math.round(x), Math.round(y)];
    }
    // 책장 위 한 점(책등에서 X, 깊이 d)의 화면 좌표
    const onPage = (X, d) => [Math.round(BX + X * pw(d) + RZ[restIdx(Math.abs(X))] * SHX), Math.round(YT + d * D - RZ[restIdx(Math.abs(X))] * KZ)];
    const side = [[-24, 0.42, 15, "#ffd84a", 0], [25, 0.4, 17, "#7ad0ff", 120], [-37, 0.62, 10, "#ff9a5a", 260], [38, 0.6, 11, "#c89aff", 360], [-13, 0.78, 8, "#ffffff", 460], [14, 0.8, 9, "#ff7aa8", 540]]
      .map(([X, d, h, col, dl]) => [...onPage(X, d), h, col, dl]);
    // 책 둘레 들판에 번져 피는 꽃(가까운 것부터)
    const FC = ["#ff7aa8", "#ffd84a", "#ffffff", "#ff9a5a", "#c89aff", "#7ad0ff"];
    const garden = Array.from({ length: 34 }, (_, i) => {
      const a = rnd() * Math.PI * 2, rr = 0.55 + rnd() * 0.6, x = Math.round(BX + Math.cos(a) * 78 * rr), y = Math.round(88 + Math.sin(a) * 12 * rr + 3);
      return [x, Math.min(H - 3, y), FC[i % FC.length], Math.hypot(x - BX, (y - 80) * 3) * 6 + rnd() * 120];
    }).filter(([x, y]) => !(x > 40 && x < 152 && y < 88) && !(x > 56 && x < 136)); // 책 앞(사람·이름표 자리)은 비운다
    const motes = Array.from({ length: 34 }, () => [rnd(), rnd(), rnd()]);
    return {
      // 수상자는 책장 가운데(origin)에서 튀어나와 책 앞 들판에 선다
      cast: { ground: GY, at: BLOOM + 250, walk: 1100, from: "sides", origin: { x: BX, y: YT + Math.round(D / 2) } },
      title: { color: "#fff6f0", shadow: "#2a1430", glow: "#ff9ac888" },
      back(g, ms) {
        bl = ease((ms - BLOOM) / 900);
        const sk = g.createLinearGradient(0, 0, 0, HZ);
        sk.addColorStop(0, mix([16, 14, 42], [70, 80, 160], bl)); sk.addColorStop(1, mix([54, 40, 86], [255, 186, 170], bl));
        g.fillStyle = sk; g.fillRect(0, 0, W, HZ);
        for (const [x, y, r] of stars) { g.fillStyle = `rgba(255,248,230,${(0.4 + 0.6 * Math.sin(ms / 300 + r * 17)) * (1 - bl * 0.7)})`; g.fillRect(x, y, 1, 1); }
        // 들판
        const fd = g.createLinearGradient(0, HZ, 0, H); fd.addColorStop(0, mix([26, 38, 44], [96, 160, 96], bl)); fd.addColorStop(1, mix([34, 50, 50], [70, 136, 78], bl));
        g.fillStyle = fd; g.fillRect(0, HZ, W, H - HZ);
        g.fillStyle = mix([40, 56, 58], [120, 184, 110], bl); g.fillRect(0, HZ, W, 1);
        g.fillStyle = mix([20, 30, 36], [60, 120, 70], bl); for (let i = 0; i < 46; i++) g.fillRect((i * 29 + 3) % W, HZ + 3 + ((i * 11) % (H - HZ - 4)), 1, 2);
        // 책에서 번지는 빛(처음부터 은은하게, 꽃이 피면 환하게)
        const glow = Math.max(0.35 + 0.15 * Math.sin(ms / 500), ms > GROW0 ? 0.6 : 0, bl);
        g.globalCompositeOperation = "lighter";
        const gg = g.createRadialGradient(BX, YT + 8, 0, BX, YT + 8, 64); gg.addColorStop(0, `rgba(255,214,170,${0.4 * glow})`); gg.addColorStop(1, "rgba(255,214,170,0)");
        g.fillStyle = gg; g.fillRect(BX - 64, YT - 56, 128, 128); g.globalCompositeOperation = "source-over";
        // 책 그림자(풀밭)
        g.fillStyle = "rgba(0,0,0,.28)"; for (let y = 0; y < 5; y++) { const w = Math.round(56 - y * y * 1.4); g.fillRect(BX - w, YT + D + 6 + y, w * 2, 1); }
        drawBook(g, ms);
        // 가운데 골에서 줄기: 솟아오르다 고개를 떨구고(넘어짐) → 다시 일어나 꽃이 핀다
        if (ms > GROW0) {
          const len = Math.round(24 * ease((ms - GROW0) / 900));
          const droop = ms < RISE ? ease((ms - GROW0 - 450) / 450) : 1 - ease((ms - RISE) / 550);
          const [tx, ty] = stem(g, BX, YT + Math.round(D * 0.55), len, droop * 1.25);
          flower(g, tx, ty, 10, "#ff7aa8", bl);
        }
        // 책장 위에서 따라 피는 꽃
        for (const [x, y, h, col, dl] of side) {
          const s = ms - BLOOM - dl; if (s <= 0) continue;
          const [tx, ty] = stem(g, x, y, Math.round(h * ease(s / 500)), 0);
          flower(g, tx, ty, 5, col, ease((s - 300) / 500));
        }
        // 책 둘레 들판으로 번지는 꽃밭
        for (const [x, y, col, dl] of garden) {
          const s = ms - BLOOM - 200 - dl; if (s <= 0) continue;
          const h = Math.round(4 * ease(s / 300)); g.fillStyle = "#3a8a4a"; g.fillRect(x, y - h, 1, h + 1);
          if (h >= 3) { g.fillStyle = "#5ab85a"; g.fillRect(x - 1, y - 1, 1, 1); }
          flower(g, x, y - h, 2.4, col, ease((s - 200) / 400));
        }
      },
      front(g, ms) {
        // 피어오르는 빛 알갱이·꽃잎
        if (bl > 0) for (const [a, b, r] of motes) { const y = YT + 4 - ((b * 70 + ms * 0.012 * (0.5 + r)) % 70), x = BX - 50 + a * 100 + Math.sin(ms / 500 + r * 9) * 3; g.fillStyle = r > 0.6 ? `rgba(255,154,200,${bl})` : `rgba(255,240,190,${bl * 0.9})`; g.fillRect(Math.round(x), Math.round(y), 1, 1); }
      },
    };
  },

  // [16 언 땅을 깨우는 햇살] 눈 덮인 언 들판(눈 더미 결·얼어붙은 웅덩이) → 언덕 너머로 낮은 봄 해가 떠올라 햇살이 들판에 닿는다
  // → 얼음·눈에 금이 퍼진다 → 눈이 가운데부터 녹아 젖은 흙 이랑과 물웅덩이가 드러나고 김이 오른다 → 이랑마다 새싹이 흙 둔덕 → 굽은 줄기 → 떡잎 → 본잎 순서로 돋는다
  // → 풀이 번지고 언덕에 나무가 하나씩 솟아 숲이 된다 → 수상자가 새싹처럼 땅에서 솟아오른다(15명)
  thaw() {
    const GY = 80, HZ = 56, FH = H - HZ, SX = 96, TITLE = 2200;
    const CRK0 = 2450, MELT0 = 2950, MELT1 = 4250, SPR0 = 3350, GR0 = 4250, GR1 = 5500, TREE0 = 4200;
    let seed = 16; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const mx = (a, b, t) => a.map((v, i) => v + (b[i] - v) * Math.max(0, Math.min(1, t)));
    const rgb = (c, k = 1) => `rgb(${Math.min(255, Math.round(c[0] * k))},${Math.min(255, Math.round(c[1] * k))},${Math.min(255, Math.round(c[2] * k))})`;
    const backOut = (p) => { p = Math.max(0, Math.min(1, p)); const s = 1.6; return 1 + (s + 1) * (p - 1) ** 3 + s * (p - 1) ** 2; };
    // 값 노이즈(부드러운 얼룩)
    const NG = 64, ng = Float32Array.from({ length: NG * NG }, rnd);
    const noise = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, a = (i, j) => ng[((j & 63) * NG) + (i & 63)], sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy); return lerp(lerp(a(xi, yi), a(xi + 1, yi), sx), lerp(a(xi, yi + 1), a(xi + 1, yi + 1), sx), sy); };
    // 들판(HZ 아래) 픽셀마다 미리 계산: 녹는 순서 · 웅덩이 · 눈 결 · 이랑 · 풀 번지는 순서
    const N = W * FH, meltO = new Float32Array(N), pond = new Float32Array(N), snowC = new Uint32Array(N), furrow = new Float32Array(N), grassO = new Float32Array(N), speck = new Uint8Array(N);
    const PONDS = [[46, 16, 15, 3.6], [140, 12, 13, 3], [74, 34, 19, 5], [152, 33, 15, 4.6], [108, 22, 10, 2.8], [22, 40, 12, 4]];
    const PX = (r, g, b) => ((255 << 24) | (Math.min(255, Math.max(0, Math.round(b))) << 16) | (Math.min(255, Math.max(0, Math.round(g))) << 8) | Math.min(255, Math.max(0, Math.round(r)))) >>> 0;
    const sh = (x, y) => noise(x / 9, y / 2.6) * 0.7 + noise(x / 4, y / 1.4) * 0.3; // 눈 더미 높이
    for (let y = 0; y < FH; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, v = (y + 0.5) / FH;
      let p = -9; for (const [px, py, rx, ry] of PONDS) p = Math.max(p, 1 - Math.hypot((x - px) / rx, (y - py) / ry));
      pond[i] = p;
      const d = Math.hypot((x - SX) / 96, (y - 24) / 34);
      meltO[i] = Math.max(0, Math.min(1, d * 0.72 + noise(x / 11, y / 4) * 0.34 - 0.06 - (p > 0 ? 0.08 : 0)));
      grassO[i] = noise(x / 7 + 20, y / 3 + 20) * 0.6 + d * 0.4;
      const gs = (sh(x, y) - sh(x, y + 1)) * 9 + (sh(x, y) - sh(x + 1, y)) * 3; // 위가 밝고 아래(그늘)가 푸르다
      const k = Math.max(0, Math.min(1, 0.68 + gs * 0.75)), tn = rnd() < 0.08 ? 10 : 0;
      snowC[i] = PX(lerp(176, 250, k) + tn * 0.4, lerp(194, 252, k) + tn * 0.3, lerp(226, 255, k));
      const z = 1 / (v + 0.13); furrow[i] = v < 0.18 ? -1 : (z * 10.5) % 1;
      speck[i] = rnd() < 0.07 ? 1 : 0;
    }
    // 금: 웅덩이와 들판 몇 곳에서 지그재그로 뻗는다(픽셀마다 드러나는 시각)
    const cracks = [];
    const crack = (x, y, a, len, t0, br) => {
      for (let s = 0; s < len; s++) {
        a += (rnd() - 0.5) * 0.9; x += Math.cos(a); y += Math.sin(a) * 0.45;
        if (x < 0 || x >= W || y < 0 || y >= FH) break;
        cracks.push([Math.round(x), Math.round(y), t0 + s * 16]);
        if (br && s === Math.floor(len * 0.4)) crack(x, y, a + (rnd() < 0.5 ? 1 : -1) * 0.9, len * 0.55, t0 + s * 16, false);
      }
    };
    for (const [px, py, rx] of PONDS) for (let k = 0; k < 3; k++) crack(px, py, rnd() * Math.PI * 2, rx * 1.4 + rnd() * 8, CRK0 + Math.hypot(px - SX, py - 24) * 4 + k * 60, true);
    for (let k = 0; k < 10; k++) crack(SX + (rnd() - 0.5) * 110, 10 + rnd() * 36, rnd() * Math.PI * 2, 18 + rnd() * 16, CRK0 + 120 + k * 50, true);
    const meltAt = (o) => MELT0 + (o / 1.1) * (MELT1 - MELT0);
    // 새싹: 이랑(밝은 둔덕) 줄을 따라 심는다. 앞줄일수록 크고 성글다
    const sprouts = [];
    for (let y = 2, row = 0; y < FH - 1; y++) {
      const v = (y + 0.5) / FH; if (v < 0.3) continue;
      const fa = furrow[y * W], fb = furrow[(y + 1) * W]; if (!(fb > fa) || row++ % 3) continue; // 이랑 둔덕의 아래 끝 줄(세 줄에 한 줄)
      const big = v > 0.78 ? 2 : 1, gap = big > 1 ? 19 : 9 + v * 8;
      for (let x = 3 + rnd() * gap; x < W - 3; x += gap * (0.85 + rnd() * 0.3)) {
        const i = y * W + Math.round(x); if (pond[i] > -0.7) continue;
        const t0 = Math.max(SPR0, meltAt(meltO[i]) + 250) + rnd() * 350;
        sprouts.push([Math.round(x), y + HZ, big, t0, rnd() < 0.72 ? 1 : 0, rnd() < 0.5 ? 1 : -1]);
      }
    }
    sprouts.sort((a, b) => a[1] - b[1]);
    // 새싹 단계(아래가 땅): 흙 둔덕 → 굽은 줄기 → 떡잎 → 본잎
    const SPR = [
      ["mmm"],
      [".l.", "..s", ".s.", "mmm"],
      ["L...L", "ll.ll", "..s..", "..s..", ".mmm."],
      ["...L...", "..lLl..", "Ll.s.lL", ".lldll.", "...s...", "...s...", "..mmm.."],
    ];
    const SPC = { s: [44, 112, 44], l: [120, 206, 88], L: [196, 244, 146], d: [62, 140, 56], m: [138, 102, 70] };
    // 언덕(가까운 능선)과 먼 산
    const hillY = (x) => 50 - 3.2 * Math.sin(x * 0.045 + 0.6) - 2.2 * Math.sin(x * 0.12 + 2.1);
    const PEAKS = [[16, 9, 24], [52, 13, 27], [94, 8, 22], [134, 14, 29], [174, 10, 24]]; // 가운데 x, 높이, 반폭
    const farY = (x) => { let best = 48, pk = PEAKS[0]; for (const p of PEAKS) { const y = 48 - p[1] * Math.max(0, 1 - Math.abs(x + 0.5 - p[0]) / p[2]); if (y < best) { best = y; pk = p; } } return [best, pk]; };
    // 숲: 능선을 따라 나무가 차례로 솟는다(가운데부터)
    const trees = [];
    for (let x = 2; x < W; x += 5 + rnd() * 4) {
      const by = Math.round(hillY(x) + 1 + rnd() * 4), h = Math.round(7 + rnd() * 5 + (by - 48) * 0.6);
      trees.push([Math.round(x), by, h, rnd() < 0.55 ? 1 : 0, TREE0 + (Math.abs(x - SX) / 96) * 1000 + rnd() * 450]);
    }
    trees.sort((a, b) => a[1] - b[1]);
    const img = new ImageData(W, FH), u32 = new Uint32Array(img.data.buffer);
    const flakes = Array.from({ length: 34 }, () => [rnd() * W, rnd() * H, 0.5 + rnd() * 0.8, rnd() * 6]);
    const wisps = Array.from({ length: 40 }, () => { const x = Math.floor(rnd() * W), y = 4 + Math.floor(rnd() * (FH - 6)); return [x, y + HZ, meltAt(meltO[y * W + x]) + rnd() * 200, rnd()]; });
    const pollen = Array.from({ length: 26 }, () => [rnd() * W, rnd() * H, rnd()]);
    let warm = 0;
    return {
      cast: { ground: GY, at: 4800, walk: 1500, from: "sides" },
      title: { color: "#fffdf0", shadow: "#284060", glow: "#fff0a088" },
      back(g, ms) {
        warm = ease((ms - 2100) / 3200);
        const M = ms < MELT0 ? -1 : ((ms - MELT0) / (MELT1 - MELT0)) * 1.1, gr = ms < GR0 ? -1 : ((ms - GR0) / (GR1 - GR0)) * 1.25;
        // 하늘: 차가운 새벽 → 맑은 봄
        const sk = g.createLinearGradient(0, 0, 0, HZ);
        sk.addColorStop(0, mix([96, 112, 160], [120, 186, 240], warm)); sk.addColorStop(0.75, mix([176, 180, 214], [214, 232, 246], warm)); sk.addColorStop(1, mix([226, 206, 214], [255, 240, 204], warm));
        g.fillStyle = sk; g.fillRect(0, 0, W, HZ);
        // 해: 언덕 뒤에서 떠오른다 · 둘레 빛살이 천천히 돈다
        const sy = lerp(62, 43, ease((ms - 400) / 2400)), sun = ease((ms - 900) / 1600);
        const hl = g.createRadialGradient(SX, sy, 0, SX, sy, 40); hl.addColorStop(0, `rgba(255,236,180,${0.55 * sun + 0.15})`); hl.addColorStop(1, "rgba(255,236,180,0)"); g.fillStyle = hl; g.fillRect(SX - 40, sy - 40, 80, 80);
        g.globalCompositeOperation = "lighter";
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * Math.PI * 2 + ms / 6000, L = (i % 2 ? 9 : 15) * sun;
          g.fillStyle = `rgba(255,236,170,${0.22 * sun})`;
          for (let r = 9; r < 9 + L; r++) g.fillRect(Math.round(SX + Math.cos(a) * r), Math.round(sy + Math.sin(a) * r), 1, 1);
        }
        g.globalCompositeOperation = "source-over";
        for (let y = -7; y <= 7; y++) for (let x = -7; x <= 7; x++) { const d = Math.hypot(x + 0.5, y + 0.5) / 7.2; if (d <= 1) { g.fillStyle = d < 0.55 ? "#fffdf0" : d < 0.85 ? "#fff0b8" : "#ffd98a"; g.fillRect(SX + x, Math.round(sy) + y, 1, 1); } }
        // 먼 산: 눈 덮인 능선(꼭대기는 끝까지 눈)
        for (let x = 0; x < W; x++) {
          const [fy0, pk] = farY(x), fy = Math.round(fy0), lit = x + 0.5 < pk[0], capY = 48 - pk[1] * 0.5 + Math.sin(x * 0.7) * 0.8;
          const body = lit ? mx([186, 192, 222], [146, 176, 196], warm) : mx([148, 158, 196], [108, 138, 166], warm), cap = lit ? [248, 250, 255] : [204, 214, 238];
          for (let y = fy; y < HZ; y++) { g.fillStyle = rgb(y < capY ? cap : body); g.fillRect(x, y, 1, 1); }
        }
        // 가까운 언덕: 눈 → 가운데부터 초록
        for (let x = 0; x < W; x++) {
          const hy = Math.round(hillY(x)), gx = ease((warm - 0.45 - (Math.abs(x - SX) / 96) * 0.25) / 0.25);
          const top = mx([240, 244, 252], [128, 190, 96], gx), bot = mx([200, 212, 236], [86, 150, 76], gx);
          for (let y = hy; y < HZ; y++) { g.fillStyle = rgb(mx(top, bot, (y - hy) / 6)); g.fillRect(x, y, 1, 1); }
          g.fillStyle = rgb(top, 1.06); g.fillRect(x, hy, 1, 1);
        }
        // 숲: 나무가 쑥 솟는다(살짝 넘쳤다 제자리)
        for (const [x, by, h, kind, t0] of trees) {
          const p = (ms - t0) / 520; if (p <= 0) continue;
          const hh = Math.max(2, Math.round(h * backOut(p))), tr = Math.max(1, Math.round(hh * 0.22));
          g.fillStyle = "#5c3e28"; g.fillRect(x, by - tr, 1, tr + 1);
          if (kind) { // 전나무: 층층이
            const fh = hh - tr;
            for (let j = 0; j < fh; j++) { const w = Math.round(((j + 1) / fh) * hh * 0.34) - (j > 1 && j % 3 === 0 ? 1 : 0), y = by - hh + j; g.fillStyle = "#6cbc5c"; g.fillRect(x - w, y, w, 1); g.fillStyle = "#3a8a4c"; g.fillRect(x, y, w + 1, 1); }
            g.fillStyle = "#286a3c"; g.fillRect(x - Math.round(hh * 0.34), by - tr, Math.round(hh * 0.68) + 1, 1);
          } else { // 둥근 나무
            const r = Math.max(1.5, hh * 0.36), cy = by - hh + r;
            for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
              const d = Math.hypot(dx, dy * 1.1); if (d > r) continue;
              const l = (dx + dy) / r; g.fillStyle = l < -0.55 ? "#a6dc7c" : l < 0.3 ? "#6cb85a" : d > r - 1.2 ? "#2e7a40" : "#4a9a4c";
              g.fillRect(x + dx, Math.round(cy + dy), 1, 1);
            }
          }
        }
        // 들판: 눈(결) · 언 웅덩이 · 금 → 젖은 가장자리 → 흙 이랑 / 물웅덩이 → 풀
        const shim = ms / 260;
        for (let y = 0; y < FH; y++) for (let x = 0; x < W; x++) {
          const i = y * W + x, o = meltO[i], p = pond[i], f = furrow[i];
          let c;
          if (o > M) {
            if (p > 0) { // 언 웅덩이: 옅은 하늘색 + 비스듬한 빛 줄
              c = p < 0.18 ? PX(150, 186, 216) : (x * 2 + y * 5) % 23 < 2 ? PX(240, 250, 255) : PX(192 + p * 30, 226 + p * 12, 244);
            } else c = snowC[i];
            if (o - M < 0.05) c = PX(170, 184, 206); // 녹는 가장자리(질척한 눈)
          } else if (p > 0.05) { // 물웅덩이: 하늘을 비추고 잔물결이 반짝인다
            const dry = gr > 0 ? Math.min(0.3, Math.max(0, gr - 0.5) * 0.5) : 0; // 물이 스며 조금 줄어든다
            if (p < 0.14 + dry) c = PX(96, 70, 48);
            else c = (Math.floor(x / 3 + shim + y * 1.7) % 9 === 0 && (y % 2)) ? PX(236, 248, 255) : PX(lerp(140, 112, p) + warm * 20, lerp(186, 170, p) + warm * 20, 236);
          } else {
            const wet = Math.max(0, 1 - (M - o) * 2.2); // 막 드러난 흙은 젖어 어둡다
            const ridge = f < 0 ? 0.5 : f < 0.32 ? 1 : f < 0.55 ? 0.6 : 0.25;
            if (gr > grassO[i]) { // 풀
              const k = 0.78 + ridge * 0.3 + (speck[i] ? 0.18 : 0);
              c = PX(86 * k, 150 * k, 70 * k);
            } else {
              const k = (0.7 + ridge * 0.42) * (1 - wet * 0.3) + (speck[i] ? 0.12 : 0);
              c = PX(124 * k, 86 * k, 58 * k);
            }
          }
          u32[i] = c;
        }
        // 금: 얼음·눈 위에 드러나고, 녹으면 사라진다
        for (const [x, y, t0] of cracks) {
          if (ms < t0) continue; const i = y * W + x; if (meltO[i] <= M + 0.02) continue;
          u32[i] = pond[i] > 0 ? PX(52, 92, 148) : PX(78, 100, 150);
          if (y + 1 < FH && meltO[i + W] > M) u32[i + W] = PX(255, 255, 255);
        }
        g.putImageData(img, 0, HZ);
        // 들판 위로 비치는 햇살 웅덩이(녹는 곳을 비춘다)
        g.globalCompositeOperation = "lighter";
        const lp = ease((ms - 2300) / 600) * (1 - 0.6 * ease((ms - 4800) / 1200));
        const pg = g.createRadialGradient(SX, 80, 0, SX, 80, 70); pg.addColorStop(0, `rgba(255,230,170,${0.24 * lp})`); pg.addColorStop(1, "rgba(255,230,170,0)"); g.fillStyle = pg; g.fillRect(0, HZ, W, FH);
        g.globalCompositeOperation = "source-over";
        // 새싹
        for (const [x, y, s, t0, tall, fl] of sprouts) {
          const e = ms - t0; if (e < 0) continue;
          const st = e < 140 ? 0 : e < 380 ? 1 : e < 680 || !tall ? 2 : 3, spr = SPR[st], w = spr[0].length, h = spr.length;
          spr.forEach((row, r) => [...row].forEach((ch, k) => {
            if (ch === ".") return; const kk = fl < 0 ? w - 1 - k : k;
            g.fillStyle = rgb(SPC[ch], gr > 0.6 && ch === "m" ? 0.75 : 1); g.fillRect(x + (kk - (w >> 1)) * s, y - (h - 1 - r) * s, s, s);
          }));
          if (e < 260 && st <= 1) { g.fillStyle = `rgba(255,255,220,${1 - e / 260})`; g.fillRect(x - s, y - 2 * s - 1, 1, 1); g.fillRect(x + s, y - 2 * s, 1, 1); } // 돋는 순간 반짝
        }
      },
      front(g, ms) {
        // 해에서 들판으로 내려꽂히는 햇살 줄기
        const ri = ease((ms - 2200) / 600) * (1 - 0.5 * ease((ms - 5200) / 1500)), sy = lerp(62, 43, ease((ms - 400) / 2400));
        if (ri > 0) {
          g.globalCompositeOperation = "lighter";
          for (let i = 0; i < 6; i++) {
            const xb = -20 + i * 46 + Math.sin(ms / 1300 + i) * 3, wb = 10 + (i % 2) * 8;
            g.fillStyle = `rgba(255,238,190,${0.07 * ri})`; g.beginPath(); g.moveTo(SX - 1, sy); g.lineTo(SX + 1, sy); g.lineTo(xb + wb, H); g.lineTo(xb, H); g.closePath(); g.fill();
          }
          g.globalCompositeOperation = "source-over";
        }
        // 처음엔 눈송이가 흩날리다 해가 뜨면 그친다
        const sn = 1 - ease((ms - 1800) / 900);
        if (sn > 0) for (const [x, y0, v, ph] of flakes) { const y = (y0 + ms * 0.012 * v) % H, xx = (x + Math.sin(ms / 600 + ph) * 3 + W) % W; g.fillStyle = `rgba(255,255,255,${0.85 * sn})`; g.fillRect(Math.round(xx), Math.round(y), v > 1 ? 2 : 1, 1); }
        // 해가 닿은 눈의 반짝임
        if (ms > 2200 && ms < 3800) for (let k = 0; k < 14; k++) {
          const s = Math.sin(k * 91.7 + Math.floor(ms / 160) * 13.1) * 43758.5, f = s - Math.floor(s), x = Math.floor(f * W), y = HZ + 3 + Math.floor(((f * 7.31) % 1) * (FH - 6));
          if (meltO[(y - HZ) * W + x] > (ms < MELT0 ? -1 : ((ms - MELT0) / (MELT1 - MELT0)) * 1.1) + 0.05) { g.fillStyle = "#ffffff"; g.fillRect(x, y - 1, 1, 3); g.fillRect(x - 1, y, 3, 1); }
        }
        // 녹는 자리에서 오르는 김
        for (const [x, y, t0, r] of wisps) { const e = ms - t0; if (e < 0 || e > 900) continue; const f = e / 900; g.fillStyle = `rgba(255,255,255,${0.55 * (1 - f)})`; g.fillRect(Math.round(x + Math.sin(f * 6 + r * 9) * 1.5), Math.round(y - 2 - f * 9), 1, 2); }
        // 봄이 오면 꽃가루가 떠오른다
        const pl = ease((ms - 5000) / 1000);
        if (pl > 0) for (const [x, y, r] of pollen) { const yy = (y + H - ms * 0.008 * (0.5 + r)) % H, xx = x + Math.sin(ms / 700 + r * 10) * 4; g.fillStyle = `rgba(255,246,190,${0.8 * pl})`; g.fillRect(Math.round(xx), Math.round(yy), 1, 1); }
      },
    };
  },
};
