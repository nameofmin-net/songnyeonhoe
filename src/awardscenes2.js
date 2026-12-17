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

  // [14 다시 피어날 이야기] 책상 위 줄 노트를 비스듬히(3D 원근) 내려다본다 → 만년필이 필기체 'Next Lab.'을 이어 쓴다(갓 쓴 잉크는 젖어 반짝이다 마른다)
  //   → 쓴 순서대로 잉크가 초록 줄기로 살아나 잎이 돋고 글자 끝에 꽃이 핀다 → 글줄에서 큰 겹꽃 11송이가 솟아 카메라 쪽으로 다가오며 커져 화면을 덮는다
  //   → 덮인 사이 배경이 봄 들판으로 바뀌고, 꽃들이 물러나 멀고 가까운 자리에 선다(들판도 가운데 꽃과 같은 겹꽃으로 채움) → 수상자가 가운데 큰 꽃에서 튀어나온다
  //   12/17 사용자 요청: 필기체 · 꽃이 커지며 화면을 가리는 앞뒤 공간감 · 들판을 큰 겹꽃으로
  storybook() {
    const GY = 94, FX = 96, FY = 52, RULE = [21, 55, 89], MARGIN = 23; // GY: 수상자 서는 땅 · (FX, FY): 큰 꽃 가운데(수상자가 튀어나오는 곳) · 괘선 y · 여백선 x
    let seed = 14; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const P = (g, c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
    const mk = () => { const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d"); x.imageSmoothingEnabled = false; return [c, x]; };
    const backOut = (p) => { p = Math.max(0, Math.min(1, p)); return 1 + 2.4 * (p - 1) ** 3 + 1.4 * (p - 1) ** 2; };
    // 필기체 'Next Lab.'(동판체): 바로 선 글자로 조절점을 잡고 → 오른쪽으로 SLANT만큼 기울여 → 캣멀롬 곡선으로 잇는다. 획 = N · ext(이어 씀) · x 가로지름 · t 가로줄 · Lab(이어 씀) · 마침표
    const cr = (pts, n = 10) => {
      const o = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
        for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t, f = (j) => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3); o.push([f(0), f(1)]); }
      }
      o.push([...pts[pts.length - 1]]); return o;
    };
    const SLANT = 0.3, TXK = 1.12; // 기울기 · 글씨 크기(밑줄 기준)
    const STR = [
      [[12, 71], [13.5, 63], [18, 57.5], [22.5, 57.2], [24, 61], [24, 70], [23.6, 80], [22.5, 88.6], [20.8, 89], [21.6, 84], [24, 72], [27, 61], [29.5, 57], [31, 60], [32.5, 70], [34.2, 80], [36, 88.5], [37.5, 87], [38.5, 78], [39.5, 66], [41, 58.5], [43.5, 56.5], [46.5, 57.5]], // N
      [[42, 87.5], [47, 86], [52, 81.5], [53.8, 77], [52.6, 74.3], [49.5, 74.6], [47, 78.5], [46.5, 84], [48.2, 88.3], [51.5, 89.4], [55, 87.5], [58, 82], [60, 77], [61.8, 74.4], [63.5, 76], [64.5, 82], [65.8, 87.5], [68, 89.3], [71, 88], [74, 84], [76.5, 77], [78.5, 68], [79.5, 61], [78.7, 67], [77.8, 76], [77.5, 84], [78.6, 88.6], [81.5, 89.3], [85, 87], [88, 83]], // e-x-t
      [[69, 74.3], [66, 79], [61.5, 85], [58, 89.4]], // x 가로지름
      [[73.5, 74.2], [78, 73.8], [85, 73.2]], // t 가로줄
      [[98.5, 77], [103, 71], [107, 64], [109.6, 59], [111, 56.4], [109.8, 55.4], [107, 56.2], [104.6, 58.8], [103.5, 63], [103.3, 71], [103.4, 81], [101.8, 87], [99.2, 89.3], [96.8, 88.4], [97.6, 86.3], [101, 86.6], [105, 88.6], [109.5, 89.5], [114, 88], [118, 83], [121.5, 77], [123.5, 74.5], [120.5, 74.2], [117.2, 77], [115.8, 83], [117, 88.3], [120, 89.2], [123, 86], [124.6, 79], [125.2, 74.2], [124.8, 80], [124.6, 86], [126, 89], [129, 88.4], [132, 84], [135.5, 75], [138, 65], [139, 58], [138.2, 55.6], [136.2, 57], [135.2, 63], [134.8, 72], [134.6, 82], [134.4, 88.6], [134.8, 86], [136, 80], [138.5, 75.6], [141.2, 74.8], [142.6, 77.5], [142, 83], [139.5, 87.6], [136, 89.3], [134.8, 88], [137, 86.6], [141, 86.2], [146, 85.6]], // L-a-b
      [[150.5, 87.8], [151.3, 88.6], [150.8, 89.4], [150, 89]], // .
    ].map((c) => cr(c.map(([x, y]) => [(x + (89 - y) * SLANT) * TXK, 89 + (y - 89) * TXK])));
    { const xs = STR.flat().map((p) => p[0]), d = 96 - (Math.min(...xs) + Math.max(...xs)) / 2; for (const s of STR) for (const p of s) p[0] += d; } // 글줄 가운데를 화면 가운데로
    // 펜 일정: 쓰는 구간(획)과 공중에서 다음 획으로 옮기는 구간. 글자가 바뀔 때는 잠깐 멈춘다
    const WS = 550, VW = 0.36, VA = 0.55, PAUSE = { 1: 50, 2: 35, 3: 30, 4: 120, 5: 70 }; // VW: 쓰는 빠르기(px/ms) · 4: 단어 사이(띄어쓰기)
    const plen = (pts) => pts.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
    const at = (pts, d) => {
      for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (d <= l || i === pts.length - 1) { const f = l ? Math.min(1, d / l) : 0; return [lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)]; } d -= l; }
      return pts[0];
    };
    // 촉 누름: 기울기 축을 따라 내려 긋는 획일수록 촉이 벌어져 굵고(RS), 올려 긋는 획은 머리카락처럼 가늘다(RH). 누를 땐 펜이 느려지고, 획 처음·끝도 천천히
    const AXX = -SLANT / Math.hypot(SLANT, 1), AXY = 1 / Math.hypot(SLANT, 1), RH = 0.64, RS = 1.55;
    function nib(pts) { // → [x, y, 반지름, 획 안에서 걸린 시간, 획 안에서의 거리]
      const S = [];
      for (let i = 1; i < pts.length; i++) {
        const dx = pts[i][0] - pts[i - 1][0], dy = pts[i][1] - pts[i - 1][1], L = Math.hypot(dx, dy); if (!L) continue;
        const v = Math.max(0, (dx * AXX + dy * AXY) / L), r = RH + (RS - RH) * v * v, n = Math.ceil(L / 0.2);
        for (let k = 0; k < n; k++) S.push([pts[i - 1][0] + (dx * k) / n, pts[i - 1][1] + (dy * k) / n, r, 0, 0]);
      }
      const e = pts[pts.length - 1]; S.push([e[0], e[1], S.length ? S[S.length - 1][2] : RH, 0, 0]);
      for (let it = 0; it < 6; it++) for (let i = 1; i < S.length - 1; i++) S[i][2] = (S[i - 1][2] + 2 * S[i][2] + S[i + 1][2]) / 4;
      let d = 0; for (let i = 1; i < S.length; i++) { d += Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1]); S[i][4] = d; }
      for (let i = 1; i < S.length; i++) {
        const ds = S[i][4] - S[i - 1][4], sh = (S[i][2] - RH) / (RS - RH), edge = Math.min(1, S[i][4] / 3, (d - S[i][4]) / 3);
        S[i][3] = S[i - 1][3] + ds / (VW * (1.3 - 0.55 * sh) * (0.45 + 0.55 * Math.max(0, edge)));
      }
      return S;
    }
    const SEG = []; let TOT = 0, tw = WS;
    STR.forEach((pts, i) => {
      if (i) { const a = STR[i - 1][STR[i - 1].length - 1], b = pts[0], dur = Math.max(80, Math.hypot(b[0] - a[0], b[1] - a[1]) / VA) + (PAUSE[i] || 0); SEG.push({ t0: tw, t1: tw + dur, a, b }); tw += dur; }
      const S = nib(pts), L = S[S.length - 1][4], dur = Math.max(90, S[S.length - 1][3]); SEG.push({ t0: tw, t1: tw + dur, pts, S, L, o0: TOT, si: i }); tw += dur; TOT += L;
    });
    const WE = tw, SEED0 = WE + 260, LIFE0 = SEED0 + 1050, LIFED = 650, GR0 = LIFE0 + 750, GD = 1300, COV = GR0 + 1850, SET0 = COV + 150, SETD = 1400, CAST = SET0 + SETD + 700; // 글씨 끝 · 마침표가 씨앗이 됨 · 씨앗에서 거꾸로 살아나는 물결 · 큰 꽃이 솟아 다가옴(꽃마다 GD) · 화면을 다 덮음 · 물러나 들판에 섬 · 수상자마다 자기 꽃에서 튀어나옴
    const lifeAt = (of) => LIFE0 + (1 - of) * LIFED; // 마침표(씨앗)에서 N 쪽으로 거꾸로
    // 씨앗 = 마침표: 펜이 콕 찍은 점이 금빛으로 맥박치고 → 종이에 물결이 두 겹 퍼지고 → 종이 속으로 스며들어 → 그 자리에서 새싹이 돋는다
    const SEEDP = STR[5].reduce((a, p) => [a[0] + p[0] / STR[5].length, a[1] + p[1] / STR[5].length], [0, 0]);
    const SEEDOF = SEG.find((q) => q.si === 5).o0 / TOT - 0.002;
    const SINK = SEED0 + 430, SPROUT = SEED0 + 560; // 점이 스며드는 시각 · 새싹이 돋는 시각
    const ofPoint = (of) => { const d = Math.max(0, Math.min(TOT, of * TOT)); for (const q of SEG) if (q.S && d <= q.o0 + q.L + 1e-6) return at(q.pts, d - q.o0); return SEEDP; }; // 글 전체 순서 → 종이 위 점
    // 잉크는 종이 2배 해상도(FS)에 그린다: 텍셀마다 [덮인 정도 0~1, 펜이 처음 닿은 시각, 글 전체에서의 순서 0~1] → 기울여 찍을 때 가장자리가 매끈하다
    const FS = 2, FW = W * FS, FH = H * FS, INKC = new Float32Array(FW * FH), INKT = new Float32Array(FW * FH).fill(Infinity), INKO = new Float32Array(FW * FH);
    for (const s of SEG) if (s.S) for (const [x, y, r, tc, dc] of s.S) {
      const tt = s.t0 + tc, of = (s.o0 + dc) / TOT;
      for (let py = Math.floor((y - r) * FS); py <= Math.ceil((y + r) * FS); py++) for (let px = Math.floor((x - r) * FS); px <= Math.ceil((x + r) * FS); px++) {
        if (px < 0 || py < 0 || px >= FW || py >= FH) continue;
        let n = 0; for (let j = 0; j < 9; j++) { const sx = (px + ((j % 3) + 0.5) / 3) / FS - x, sy = (py + (Math.floor(j / 3) + 0.5) / 3) / FS - y; if (sx * sx + sy * sy <= r * r) n++; }
        if (!n) continue; const i = py * FW + px;
        if (n / 9 > INKC[i]) INKC[i] = n / 9;
        if (tt < INKT[i]) { INKT[i] = tt; INKO[i] = of; }
      }
    }
    const INKI = []; for (let i = 0; i < FW * FH; i++) if (INKC[i] > 0) INKI.push(i);
    const INKS = INKI.filter((i) => INKC[i] > 0.5).map((i) => [(i % FW) / FS, Math.floor(i / FW) / FS]); // 큰 꽃 뿌리 자리 찾기용(종이 좌표)
    const FP = STR[0][0], LP = STR[STR.length - 1][STR[STR.length - 1].length - 1];
    // 펜촉 위치와 들린 높이: 오른쪽 아래에서 들어와 → 획을 따라 쓰고, 획 사이엔 살짝 들려 옮기고 → 다 쓰면 오른쪽 아래로 빠진다
    function pen(ms) {
      if (ms < WS) { const u = ease((ms - 80) / (WS - 80)); return [lerp(W + 30, FP[0], u), lerp(H + 24, FP[1], u), 5 * (1 - ease((ms - WS + 200) / 200))]; }
      if (ms >= WE) { const u = Math.min(1, (ms - WE) / 650); return [lerp(LP[0], W + 40, u * u), lerp(LP[1], H + 34, u * u), 6 * ease(u * 3)]; }
      for (const s of SEG) if (ms < s.t1) {
        const u = (ms - s.t0) / (s.t1 - s.t0);
        if (s.S) { const S = s.S, t = ms - s.t0; let lo = 0, hi = S.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (S[m][3] <= t) lo = m; else hi = m; } const f = S[hi][3] > S[lo][3] ? Math.min(1, (t - S[lo][3]) / (S[hi][3] - S[lo][3])) : 0; return [lerp(S[lo][0], S[hi][0], f), lerp(S[lo][1], S[hi][1], f), 0]; }
        const e = ease(u); return [lerp(s.a[0], s.b[0], e), lerp(s.a[1], s.b[1], e), Math.sin(Math.PI * u) * 2.5];
      }
      return [LP[0], LP[1], 0];
    }
    // 만년필 그림(촉이 (PO, PO)에 오게 미리 그려 둔다) + 그림자. 펜대는 촉에서 오른쪽 아래(쓰는 사람 쪽)로 뻗어 방금 쓴 글씨를 가리지 않는다
    const PA = 0.66, DX = Math.cos(PA), DY = Math.sin(PA), PO = 6;
    const [penC, pnx] = mk(), [shC, shx] = mk();
    shx.fillStyle = "#3a2410";
    for (let y = -PO; y < H - PO; y++) for (let x = -PO; x < W - PO; x++) {
      const s = x * DX + y * DY, t = -x * DY + y * DX; // s: 촉에서 펜대 쪽 거리, t: 옆으로(+는 아래쪽 면 = 그늘)
      const w = s < 1.6 ? 0.6 : s < 9 ? 0.6 + (s - 1.6) * 0.27 : s < 18 ? 2.6 : s < 20.5 ? 3 : s < 60 ? 3.2 : 3.2 - (s - 60) * 0.9;
      if (s < -0.5 || s > 63 || Math.abs(t) > w) continue;
      let c;
      if (s < 1.6) c = "#2a2436"; // 촉 끝
      else if (s < 9) c = Math.abs(t) < 0.5 && s < 7 ? "#6a4a1c" : t < -0.4 ? "#fff2b8" : t > w - 0.9 ? "#a8782a" : "#e8c262"; // 금촉 · 가운데 틈
      else if (s < 18) c = t < -1.4 ? "#6a6078" : t > 1.7 ? "#120e16" : "#2e2838"; // 손잡이
      else if (s < 20.5 || (s > 51 && s < 53.5)) c = t < -1.2 ? "#fff2b8" : t > 2.2 ? "#9a6a1e" : "#dcae48"; // 금 고리
      else c = t < -1.9 ? "#d8708c" : t < -0.9 ? "#ae3a5c" : t > 2.3 ? "#3e0a1e" : t > 1.3 ? "#681a36" : "#8a2848"; // 자줏빛 펜대
      pnx.fillStyle = c; pnx.fillRect(x + PO, y + PO, 1, 1);
      const h = s * 0.3; shx.fillRect(Math.round(x + PO + h * 0.55), Math.round(y + PO + h * 0.7), 2, 2); // 펜대 뒤쪽일수록 종이에서 떠 있어 그림자가 멀어진다
    }
    // 그림자는 종이 위(기울기와 함께 눕는다), 펜 몸통은 화면 위에 촉 위치만 옮겨 꼿꼿하게 그린다
    function drawPenShadow(g, ms) {
      const [x, y, lift] = pen(ms); if (x > W + 8) return;
      g.globalAlpha = 0.16; g.drawImage(shC, Math.round(x + 1 + lift * 0.7) - PO, Math.round(y + 1 + lift * 0.9) - PO); g.globalAlpha = 1;
    }
    function drawPenBody(g, ms, tk) {
      let [x, y, lift] = pen(ms); if (x > W + 8) return;
      if (tk > 0) [x, y] = proj(homog(tk), x, y);
      g.drawImage(penC, Math.round(x) - PO, Math.round(y - lift) - PO);
    }
    // 종이: 크림색 바탕에 섬유 결·옅은 얼룩·괘선·여백선, 가장자리는 살짝 어둡게(가까이 들여다본 느낌)
    const [paperC, pcx] = mk();
    {
      const im = pcx.createImageData(W, H), d = im.data, fib = new Float32Array(W * H);
      for (let k = 0; k < 280; k++) { let x = rnd() * W, y = rnd() * H; const a = (rnd() - 0.5) * 0.8 + (rnd() < 0.5 ? 0 : Math.PI), L = 2 + rnd() * 5, v = rnd() < 0.6 ? -0.035 : 0.025; for (let s = 0; s < L; s++) { const i = Math.floor(y) * W + Math.floor(x); if (x >= 0 && x < W && i >= 0 && i < W * H) fib[i] += v; x += Math.cos(a); y += Math.sin(a) * 0.6; } }
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x, vg = 1 - 0.12 * (((x - 96) / 100) ** 2 + ((y - 62) / 64) ** 2), bl = 0.012 * (Math.sin(x * 0.09 + y * 0.05) + Math.sin(x * 0.031 - y * 0.12 + 2));
        const k = vg + bl + fib[i] + (rnd() - 0.5) * 0.018;
        const c = RULE.includes(y) ? [166, 196, 230] : RULE.includes(y - 1) ? [232, 238, 242] : x === MARGIN ? [236, 140, 150] : [252, 246, 231];
        d[i * 4] = c[0] * k; d[i * 4 + 1] = c[1] * k; d[i * 4 + 2] = c[2] * k; d[i * 4 + 3] = 255;
      }
      pcx.putImageData(im, 0, 0);
    }
    // 꽃 색: [꽃잎, 밝은 쪽, 테두리]
    const FL = [["#ff7aa8", "#ffc4da", "#c2406e"], ["#ffd84a", "#fff3a8", "#c08a14"], ["#ffffff", "#ffffff", "#8c98c0"], ["#ff9a5a", "#ffd2aa", "#c45a24"], ["#c89aff", "#ead8ff", "#7e52c0"], ["#7ad0ff", "#d4f2ff", "#3a86c0"]];
    // 꽃 한 송이: 꽃잎 5장이 o(0→1)만큼 벌어진다. o ≤ 0이면 봉오리. 테두리를 둘러 종이 위에서도 또렷하게
    function bloom(g, x, y, s, c, o) {
      x = Math.round(x); y = Math.round(y);
      if (o <= 0) { P(g, "#2f7a34", x - 1, y + 1, 3, 1); P(g, c[2], x, y - 1, 1, 2); P(g, c[0], x, y - 1); return; }
      const d = s * 0.8 * o, pr = 0.45 + s * 0.5 * o, R = Math.ceil(d + pr + 1), pet = [];
      for (let k = 0; k < 5; k++) { const a = (k / 5) * 6.283 - 1.571 + s; pet.push([Math.cos(a) * d, Math.sin(a) * d]); }
      for (let yy = -R; yy <= R; yy++) for (let xx = -R; xx <= R; xx++) {
        let best = 9; for (const [a, b] of pet) best = Math.min(best, Math.hypot(xx - a, yy - b) - pr);
        if (best > 0.9) continue;
        P(g, best > 0 ? c[2] : xx + yy < -d * 0.6 ? c[1] : c[0], x + xx, y + yy);
      }
      if (s >= 2.5) { P(g, "#ffd84a", x - 1, y - 1, 2, 2); P(g, "#e8902a", x, y); } else P(g, s > 1.6 ? "#ffcf40" : "#e8902a", x, y);
    }
    // 잎(획 둘레): [x, y, 바깥 방향 nx·ny, 획 방향 tx·ty, 순서]
    const LEAF = [];
    for (const s of SEG) if (s.pts) for (let d = 4, k = 0; d < s.L - 2; d += 8, k++) {
      const [x0, y0] = at(s.pts, d), [x1, y1] = at(s.pts, d + 1), l = Math.hypot(x1 - x0, y1 - y0) || 1, tx = (x1 - x0) / l, ty = (y1 - y0) / l, sd = (k + s.si) % 2 ? 1 : -1;
      LEAF.push([x0, y0, -ty * sd, tx * sd, tx, ty, (s.o0 + d) / TOT]);
    }
    // 글자 끝에서 피는 꽃: [획, 끝(0 처음·1 끝), 줄기 방향(도, 0=위), 줄기 길이, 크기, 색]
    const ANCH = [[0, 0, -40, 3, 2.4, 0], [0, 1, 20, 5, 3, 1], [1, 0, -120, 2, 1.8, 5], [1, 1, 40, 4, 2.6, 3], [2, 1, -150, 2, 1.8, 4], [3, 1, 60, 3, 2.2, 2], [4, 0, -40, 4, 2.6, 4], [4, 1, 30, 5, 3, 0], [5, 1, 120, 2, 1.6, 1]]
      .map(([si, e, ang, len, s, c]) => { const sg = SEG.find((q) => q.si === si), p = e ? sg.pts[sg.pts.length - 1] : sg.pts[0]; return { x: p[0], y: p[1], ang: (ang * Math.PI) / 180, len, s, c: FL[c], t0: lifeAt((sg.o0 + (e ? sg.L : 0)) / TOT) + 100 }; });
    // 밑줄(괘선)을 따라 양옆으로 번지는 덩굴: 픽셀 순서대로 [x, y], 마디마다 작은 꽃
    const vine = (x0, y0, dir, t0) => {
      const px = []; let x = x0, y = y0;
      while (y < 89) { px.push([Math.round(x), Math.round(y)]); x += dir * 0.6; y += 1; }
      for (; x > 2 && x < W - 2; x += dir) px.push([Math.round(x), 89 + Math.round(Math.sin(x * 0.55) * 0.8)]);
      return { px, t0, fl: px.filter((_, i) => i > 8 && i % 10 === 0).map(([vx, vy], k) => [vx, vy + (k % 2 ? 3 : -3), FL[(k * 2 + (dir > 0 ? 1 : 0)) % FL.length], k % 2 ? 1.6 : 2.2]) };
    };
    const VINES = [vine(STR[0][0][0] - 2, 86, -1, lifeAt(0.02)), vine(STR[5][1][0] + 2, 87, 1, LIFE0 + 120)];
    const VV = 0.16; // 덩굴 자라는 속도(px/ms)
    const TWK = Array.from({ length: 40 }, () => [rnd() * W, rnd() * H, rnd() * 6]); // 꽃이 핀 뒤 반짝임
    const INKD = [30, 40, 92], WET = [80, 108, 212], GRN = [46, 116, 58];
    // ── 3D 기울기: 책상 위 노트를 비스듬히 내려다본다(위쪽이 멀어지고 살짝 돌아간 원근). 꽃이 다 피면 카메라가 정면으로 내려와 책장을 넘긴다 ──
    const TL = { tx: 0.6, ty: -0.24, tz: -0.1, zoom: 1.1, D: 230, cu: 96, cv: 73, sx: 85, sy: 64 }; // (cu, cv) 종이 점이 화면 (sx, sy)에 온다 // tx: 위로 눕힘 · ty: 오른쪽 돌림 · tz: 종이 자체 회전(rad)
    const tiltK = () => 1; // 종이 장면 내내 기울어진 채(꽃이 화면을 덮으며 넘어간다)
    const mm = (A, B) => A.map((_, i) => { const r = Math.floor(i / 3), c = i % 3; return A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]; });
    function homog(k) { // 종이(u, v) → 화면 동차좌표 3×3
      const a = TL.tx * k, b = TL.ty * k, r = TL.tz * k, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cr = Math.cos(r), sr = Math.sin(r);
      const R = mm([1, 0, 0, 0, ca, sa, 0, -sa, ca], mm([cb, 0, -sb, 0, 1, 0, sb, 0, cb], [cr, -sr, 0, sr, cr, 0, 0, 0, 1]));
      const D = TL.D, f = D * lerp(1, TL.zoom, k), sx = lerp(TL.cu, TL.sx, k), sy = lerp(TL.cv, TL.sy, k);
      const c0 = [f * R[0] + sx * R[6], f * R[3] + sy * R[6], R[6]], c1 = [f * R[1] + sx * R[7], f * R[4] + sy * R[7], R[7]], c2 = [sx * D, sy * D, D].map((v, i) => v - TL.cu * c0[i] - TL.cv * c1[i]);
      return [c0[0], c1[0], c2[0], c0[1], c1[1], c2[1], c0[2], c1[2], c2[2]];
    }
    const proj = (M, u, v) => { const w = M[6] * u + M[7] * v + M[8]; return [(M[0] * u + M[1] * v + M[2]) / w, (M[3] * u + M[4] * v + M[5]) / w]; };
    const inv3 = (m) => { const [a, b, c, d, e, f, g, h, i] = m, A = e * i - f * h, B = f * g - d * i, C = d * h - e * g, det = a * A + b * B + c * C; return [A, c * h - b * i, b * f - c * e, B, a * i - c * g, c * d - a * f, C, b * g - a * h, a * e - b * d].map((v) => v / det); };
    // 책상: 어두운 호두나무 결(화면 기준 고정)
    const DESK = new Float32Array(W * H * 3);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const yy = y + x * 0.18, gr = Math.sin(yy * 0.9 + Math.sin(x * 0.045 + yy * 0.08) * 3) * 0.5 + 0.5, pl = Math.floor(yy / 26) % 2 ? 0.92 : 1, sp = rnd() < 0.06 ? 0.86 : 1;
      const k = (0.78 + 0.22 * gr) * pl * sp * (0.82 + 0.18 * (y / H)), i = (y * W + x) * 3;
      DESK[i] = 104 * k; DESK[i + 1] = 66 * k; DESK[i + 2] = 42 * k;
    }
    const flatC = document.createElement("canvas"); flatC.width = FW; flatC.height = FH; const flx = flatC.getContext("2d"); flx.imageSmoothingEnabled = false;
    const fimg = flx.createImageData(FW, FH), f8 = fimg.data, PAPER = (() => { flx.drawImage(paperC, 0, 0, FW, FH); return flx.getImageData(0, 0, FW, FH).data.slice(); })();
    const [warpC, wpx] = mk(), wimg = wpx.createImageData(W, H), w8 = wimg.data;
    function warp(c, k) { // 화면 픽셀마다 종이 좌표를 거꾸로 찾아 2×2로 뽑아 평균(먼 쪽 괘선이 끊기지 않게)
      const src = flx.getImageData(0, 0, FW, FH).data, Mi = inv3(homog(k));
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        let r = 0, gg = 0, bb = 0;
        for (let j = 0; j < 4; j++) {
          const X = x + 0.25 + (j & 1) * 0.5, Y = y + 0.25 + (j >> 1) * 0.5, w = Mi[6] * X + Mi[7] * Y + Mi[8], u = (Mi[0] * X + Mi[1] * Y + Mi[2]) / w, v = (Mi[3] * X + Mi[4] * Y + Mi[5]) / w;
          if (u >= 0 && u < W && v >= 0 && v < H) { const q = (Math.floor(v * FS) * FW + Math.floor(u * FS)) * 4; r += src[q]; gg += src[q + 1]; bb += src[q + 2]; continue; }
          // 책상: 종이 오른쪽 아래로 그림자가 진다
          const Xs = X - 2, Ys = Y - 3, ws = Mi[6] * Xs + Mi[7] * Ys + Mi[8], us = (Mi[0] * Xs + Mi[1] * Ys + Mi[2]) / ws, vs = (Mi[3] * Xs + Mi[4] * Ys + Mi[5]) / ws;
          const sh = us >= 0 && us < W && vs >= 0 && vs < H ? 0.55 : 1, q = (y * W + x) * 3; r += DESK[q] * sh; gg += DESK[q + 1] * sh; bb += DESK[q + 2] * sh;
        }
        const o = (y * W + x) * 4; w8[o] = r / 4; w8[o + 1] = gg / 4; w8[o + 2] = bb / 4; w8[o + 3] = 255;
      }
      wpx.putImageData(wimg, 0, 0); c.drawImage(warpC, 0, 0);
    }
    function page(c, ms) {
      const k = tiltK(ms);
      flat(flx, ms); warp(c, k); drawPenBody(c, ms, k);
      sprout(c, ms); lampAndDust(c, ms);
    }
    // 새싹: 기울어진 종이 위 씨앗 자리에서 화면 위로 곧게(종이에서 일어선다) — 줄기가 자라고 떡잎 둘이 벌어지고, 끝에 금빛 봉오리
    const SPP = proj(homog(1), SEEDP[0], SEEDP[1]);
    function sprout(c, ms) {
      const u = (ms - SPROUT) / 520; if (u <= 0) return;
      const x0 = Math.round(SPP[0]), y0 = Math.round(SPP[1]), h = Math.round(15 * (1 - (1 - Math.min(1, u)) ** 3)), sw = (x) => Math.round(Math.sin(ms / 420) * 0.6 * x);
      // 흙 한 줌 튐
      if (u < 0.5) for (let k = 0; k < 5; k++) { const f = u / 0.5, a2 = -0.3 - k * 0.6; P(c, "#6a4a2a", x0 + Math.cos(a2) * f * (3 + k), y0 - Math.sin(-a2) * f * 4 + f * f * 5); }
      for (let j = 0; j <= h; j++) { const x = x0 + sw(j / 15) + Math.round(Math.sin(j * 0.4) * 0.6); P(c, "#1f5a26", x - 1, y0 - j); P(c, "#3f8f3c", x, y0 - j); P(c, "#7ccc54", x + 1, y0 - j); }
      const tx = x0 + sw(1), ty = y0 - h, op = ease((u - 0.5) / 0.5);
      if (op > 0) for (const s of [-1, 1]) { // 떡잎 둘: 위로 오므렸다가 양옆으로 벌어진다(두툼하게, 테두리 진하게)
        const L = 1 + Math.round(5 * op), bx = tx + (s > 0 ? 1 : -1);
        for (let k = 1; k <= L; k++) {
          const yy = ty + 2 - Math.round(k * 0.6 * op) - Math.round(Math.sin((k / L) * 3.1) * 1.4), w2 = k < L ? 2 : 1;
          for (let q = 0; q < w2; q++) P(c, q ? "#3f8f3c" : k > L * 0.5 ? "#a8ec74" : "#6cc04a", bx + s * k, yy + q);
          P(c, "#1f5a26", bx + s * k, yy + w2);
        }
      }
      if (u > 0.8) { const gb = ease((ms - LIFE0 + 200) / 300), pu = 0.6 + 0.4 * Math.sin(ms / 110); // 봉오리: 물결이 출발할 때 금빛으로
        P(c, "#c06a1a", tx - 1, ty - 3, 4, 3); P(c, "#ffb43a", tx, ty - 4, 2, 3); P(c, "#fff2a8", tx, ty - 4);
        c.globalCompositeOperation = "lighter"; const gl = c.createRadialGradient(tx + 1, ty - 1, 0, tx + 1, ty - 1, 9);
        gl.addColorStop(0, `rgba(255,220,120,${(0.25 + 0.45 * gb) * pu})`); gl.addColorStop(1, "rgba(255,220,120,0)"); c.fillStyle = gl; c.fillRect(tx - 9, ty - 10, 20, 20); c.globalCompositeOperation = "source-over";
      }
      // 새싹 둘레로 금빛 알갱이가 피어오른다
      if (ms < LIFE0 + 900) for (let k = 0; k < 7; k++) { const t2 = ((ms - SPROUT) / 900 + k / 7) % 1, x = tx + Math.sin(k * 2.1 + t2 * 5) * (3 + k % 3), y = y0 - t2 * 18; c.fillStyle = `rgba(255,236,160,${(1 - t2) * 0.9})`; c.fillRect(Math.round(x), Math.round(y), 1, 1); }
    }
    // 책상 조명: 왼쪽 위에서 따뜻한 빛, 빛 속에 먼지가 천천히 떠다닌다
    const MOTES = Array.from({ length: 30 }, () => [rnd() * W, rnd() * H, 0.4 + rnd(), rnd() * 6]);
    function lampAndDust(c, ms) {
      c.globalCompositeOperation = "lighter";
      const lg = c.createRadialGradient(34, -6, 0, 34, -6, 150); lg.addColorStop(0, "rgba(255,214,150,.22)"); lg.addColorStop(1, "rgba(255,214,150,0)"); c.fillStyle = lg; c.fillRect(0, 0, W, H);
      for (const [x0, y0, v, ph] of MOTES) {
        const x = (x0 + ms * 0.004 * v) % W, y = (y0 + Math.sin(ms / 1700 + ph) * 6 + ms * 0.0015 * v) % H, near = Math.max(0, 1 - Math.hypot(x - 34, y) / 150);
        const a = near * (0.35 + 0.35 * Math.sin(ms / 400 + ph * 3)); if (a <= 0.03) continue;
        c.fillStyle = `rgba(255,240,200,${a.toFixed(3)})`; c.fillRect(Math.round(x), Math.round(y), 1, 1);
      }
      c.globalCompositeOperation = "source-over";
    }
    // ── 장면 1: 종이 클로즈업(글씨 → 꽃) ──
    function flat(c, ms) { // c = 2배 종이 캔버스(flx). 잉크는 픽셀 버퍼에 직접, 나머지는 2배로 키워 픽셀 그림 그대로
      f8.set(PAPER);
      // 잉크: 갓 쓴 자리는 젖어서 밝은 남색(살짝 고여 진하다) → 마르면 짙은 남색 → 물결이 지나가면 금빛으로 반짝이고 초록 줄기가 된다
      for (const i of INKI) {
        const tt = INKT[i]; if (ms < tt) continue;
        const e = ms - lifeAt(INKO[i]); let r, g2, b, a = INKC[i];
        if (INKO[i] >= SEEDOF && ms >= SEED0) { // 마침표: 금빛 맥박 → 종이 속으로 스며들어 사라짐
          const t = ms - SEED0, pu = 0.5 + 0.5 * Math.sin(t / 70), sk = ease((ms - SINK) / 260);
          r = lerp(INKD[0], 255, pu * (1 - sk)); g2 = lerp(INKD[1], 214, pu * (1 - sk)); b = lerp(INKD[2], 110, pu * (1 - sk)); a *= 1 - sk;
          if (a <= 0.01) continue;
        } else
        if (e >= 0 && e < 70) { r = 255; g2 = 226; b = 122; }
        else if (e >= 70) { const t = Math.min(1, (e - 70) / 220); r = lerp(INKD[0], GRN[0], t); g2 = lerp(INKD[1], GRN[1], t); b = lerp(INKD[2], GRN[2], t); }
        else { const t = Math.min(1, (ms - tt) / 420); r = lerp(WET[0], INKD[0], t); g2 = lerp(WET[1], INKD[1], t); b = lerp(WET[2], INKD[2], t); a = Math.min(1, a * (1.25 - 0.25 * t)); }
        const q = i * 4; f8[q] += (r - f8[q]) * a; f8[q + 1] += (g2 - f8[q + 1]) * a; f8[q + 2] += (b - f8[q + 2]) * a;
      }
      c.putImageData(fimg, 0, 0); c.setTransform(FS, 0, 0, FS, 0, 0);
      // 씨앗 물결: 마침표에서 종이 위로 두 겹 퍼진다(종이 평면에 그려 기울기와 함께 눕는다)
      for (const [d0, col] of [[150, "255,214,110"], [390, "150,200,255"]]) {
        const u = (ms - SEED0 - d0) / 900; if (u <= 0 || u >= 1) continue;
        const rr = 1.5 + 17 * (1 - (1 - u) ** 3);
        c.strokeStyle = `rgba(${col},${(0.85 * (1 - u)).toFixed(3)})`; c.lineWidth = 0.7; c.beginPath(); c.ellipse(SEEDP[0], SEEDP[1], rr, rr * 0.92, 0, 0, 6.283); c.stroke();
      }
      if (ms > SINK + 120 && ms < GR0 + 400) P(c, "#2a2034", SEEDP[0], SEEDP[1]); // 씨앗이 스며든 작은 구멍
      // 생명 물결 머리: 씨앗에서 거꾸로 글씨를 타고 가는 금빛
      { const u = (ms - LIFE0) / LIFED; if (u > 0 && u < 1.05) {
        const [hx, hy] = ofPoint(1 - Math.min(1, u)), gl = c.createRadialGradient(hx, hy, 0, hx, hy, 7);
        gl.addColorStop(0, "rgba(255,236,150,.75)"); gl.addColorStop(1, "rgba(255,236,150,0)");
        c.globalCompositeOperation = "lighter"; c.fillStyle = gl; c.fillRect(hx - 7, hy - 7, 14, 14);
        for (let k = 0; k < 4; k++) { const a2 = ms / 90 + k * 1.57; P(c, "#fff6c8", hx + Math.cos(a2) * (2 + k), hy + Math.sin(a2) * (2 + k) * 0.8); }
        c.globalCompositeOperation = "source-over";
      } }
      // 획 둘레에 잎
      for (const [x, y, nx, ny, tx, ty, of] of LEAF) {
        const gr = ease((ms - lifeAt(of) - 120) / 220); if (gr <= 0) continue;
        const n = Math.round(1 + gr * 2);
        for (let j = 0; j < n; j++) P(c, j ? "#7ccc54" : "#2f7a34", x + nx * (1.1 + j) + tx * j * 0.6, y + ny * (1.1 + j) + ty * j * 0.6);
      }
      // 덩굴: 지나간 자리마다 잎, 마디에 꽃
      for (const v of VINES) {
        const n = Math.floor((ms - v.t0) * VV); if (n <= 0) continue;
        v.px.slice(0, n).forEach(([x, y], i) => { P(c, "#3a8a3a", x, y); if (i % 5 === 2) P(c, "#7ccc54", x, y + (i % 10 === 2 ? -1 : 1)); });
        v.fl.forEach(([x, y, col, s], k) => { const tt = v.t0 + (10 * (k + 1)) / VV; if (ms < tt) return; P(c, "#3a8a3a", x, Math.min(y, 89), 1, Math.abs(y - 89)); bloom(c, x, y, s, col, backOut((ms - tt - 120) / 320)); });
      }
      // 글자 끝: 줄기가 자라(위로 굽으며) → 봉오리 → 꽃
      for (const f of ANCH) {
        const e = ms - f.t0; if (e <= 0) continue;
        const n = Math.round(f.len * ease(e / 260)); let x = f.x, y = f.y;
        for (let i = 0; i < n; i++) { const a = f.ang * (1 - 0.5 * (i / f.len)); x += Math.sin(a); y -= Math.cos(a); P(c, "#3a8a3a", x, y); if (i === 2 && f.len > 5) P(c, "#7ccc54", x + (f.ang > 0 ? -1 : 1), y); }
        if (e > 200) bloom(c, x, y, f.s, f.c, backOut((e - 380) / 420));
      }
      // 꽃이 다 핀 뒤 반짝임
      const tw = ease((ms - LIFE0 - 500) / 400);
      if (tw > 0) for (const [x, y, ph] of TWK) { const a = Math.sin(ms / 260 + ph * 3); if (a < 0.4) continue; c.fillStyle = `rgba(255,214,90,${tw * (a - 0.4) * 1.6})`; c.fillRect(Math.round(x), Math.round(y) - 1, 1, 3); c.fillRect(Math.round(x) - 1, Math.round(y), 3, 1); }
      drawPenShadow(c, ms); c.setTransform(1, 0, 0, 1, 0, 0);
    }
    // ── 큰 겹꽃(가운데 꽃과 같은 모양): 크기별로 한 번만 그려 두는 스프라이트 = 꽃머리 + 아래로 뻗은 줄기 + 큰 잎 둘 ──
    // 팔레트: [안쪽, 밝은 앞꽃잎, 앞꽃잎, 주름, 앞 테두리, 밝은 뒤꽃잎, 뒤꽃잎, 뒤 테두리] (FL과 같은 색 순서)
    const PALS = [
      ["#ffd6e6", "#ffc0d8", "#ff94bc", "#f07aa8", "#c8467a", "#ff7eae", "#f0609a", "#a8305e"], // 분홍(가운데 꽃)
      ["#fff8d0", "#fff0a0", "#ffd84a", "#f0bc30", "#c08a14", "#ffcc40", "#f0b020", "#a87810"], // 노랑
      ["#ffffff", "#ffffff", "#f4f0ff", "#dcd6f0", "#8c98c0", "#e8e4f8", "#d4cef0", "#7a84b0"], // 하양
      ["#ffe2cc", "#ffd2aa", "#ff9a5a", "#f08048", "#c45a24", "#ff8a4a", "#f07038", "#a84818"], // 주황
      ["#f0e4ff", "#ead8ff", "#c89aff", "#b080f0", "#7e52c0", "#b88af8", "#a070e8", "#5e3a98"], // 보라
      ["#e4f6ff", "#d4f2ff", "#7ad0ff", "#60b8f0", "#3a86c0", "#6ac4fa", "#50aee8", "#2a6aa0"], // 하늘
    ];
    const RGB = {}, rgbOf = (h) => RGB[h] || (RGB[h] = [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
    const qS = (S) => (S < 0.5 ? Math.round(S * 50) / 50 : S < 1.5 ? Math.round(S * 20) / 20 : Math.round(S * 10) / 10);
    const SPR = new Map();
    function sprite(S, pi) {
      S = qS(S); const key = pi * 1000 + S; let sp = SPR.get(key); if (sp) return sp;
      const pal = PALS[pi], R = Math.ceil(13 * S) + 1, HW = Math.max(R, Math.ceil(17 * S) + 2), w = HW * 2 + 1, h = R + Math.ceil(41 * S) + 1, ox = HW, oy = R;
      const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
      const cx = cv.getContext("2d"), im = cx.createImageData(w, h), d = im.data;
      const put = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= w || y >= h) return; const [r, g, b] = rgbOf(c), i = (y * w + x) * 4; d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = 255; };
      const sw = Math.max(1, Math.round(2 * S)); // 줄기 굵기
      for (let y = oy + Math.round(8 * S); y < h; y++) for (let k = 0; k < sw; k++) put(ox + k - Math.floor(sw / 2), y, k === sw - 1 && sw > 1 ? "#6cc04a" : "#3f8f3c");
      const leaf = (bx, by, tx, ty) => {
        const L = Math.hypot(tx - bx, ty - by), ux = (tx - bx) / L, uy = (ty - by) / L, n = Math.ceil(L * 2);
        for (let i = 0; i <= n; i++) {
          const t = i / n, ww = 3.2 * S * Math.sin(Math.PI * Math.min(1, t * 1.1)), x = bx + ux * t * L, y = by + uy * t * L - Math.sin(Math.PI * t) * 1.5 * S;
          for (let k = -ww; k <= ww; k += 0.5) put(x - uy * k, y + ux * k, Math.abs(k) < 0.5 ? "#3f8f3c" : k * ux > 0 ? "#86d25e" : "#4ea442");
        }
      };
      if (S >= 0.3) { leaf(ox, oy + 26 * S, ox - 15 * S, oy + 18 * S); leaf(ox + 1, oy + 31 * S, ox + 16 * S, oy + 23 * S); }
      const fr = 4.6 * S, br = 4.4 * S; // 뒤 6장 짙게 · 앞 6장 밝게(앞 꽃잎 사이엔 주름)
      for (let yy = -R; yy <= R; yy++) for (let xx = -R; xx <= R; xx++) {
        let f1 = 9, f2 = 9, bb = 9;
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * 6.283 - 1.571, b = a + 0.524, q = Math.hypot(xx - Math.cos(a) * 5.4 * S, yy - Math.sin(a) * 5.4 * S) / fr;
          if (q < f1) { f2 = f1; f1 = q; } else if (q < f2) f2 = q;
          bb = Math.min(bb, Math.hypot(xx - Math.cos(b) * 7.4 * S, yy - Math.sin(b) * 7.4 * S) / br);
        }
        const r = Math.hypot(xx, yy);
        const c = f1 <= 1 ? (f2 <= 1 && f2 - f1 < 0.14 && r > 4 * S ? pal[3] : r < 5 * S ? pal[0] : xx + yy < -4 * S ? pal[1] : pal[2])
          : f1 <= 1 + 1 / fr ? pal[4] : bb <= 1 ? (xx + yy < -6 * S ? pal[5] : pal[6]) : bb <= 1 + 1 / br ? pal[7] : null;
        if (c) put(ox + xx, oy + yy, c);
      }
      const cr2 = 3.6 * S, CR = Math.ceil(cr2); // 노란 꽃술
      for (let yy = -CR; yy <= CR; yy++) for (let xx = -CR; xx <= CR; xx++) { const r = Math.hypot(xx, yy); if (r <= cr2) put(ox + xx, oy + yy, r > cr2 - 1 ? "#e8962a" : xx + yy < -2 * S ? "#fff2a8" : (Math.round(xx / Math.max(1, S)) * 3 + Math.round(yy / Math.max(1, S)) * 5) % 4 === 0 ? "#f0b030" : "#ffd84a"); } // 꽃술 점무늬도 크기만큼 굵게
      cx.putImageData(im, 0, 0); sp = { cv, ox, oy }; SPR.set(key, sp); return sp;
    }
    const drawFlower = (g, x, y, S, pi) => { const sp = sprite(S, pi); g.drawImage(sp.cv, Math.round(x - sp.ox), Math.round(y - sp.oy)); };
    // ── 큰 꽃 11송이: 종이 위 글줄(base)에서 솟아 → 카메라 쪽으로 다가오며 커져 화면을 덮고(cover) → 물러나 들판 자리(slot)에 선다 ──
    const BIG = [ // [cover x, y, 크기, slot x, y, 크기, 팔레트, 솟는 시각(ms)]
      [16, 14, 3.2, 40, 60, 0.55, 1, 0], [70, 8, 3.0, 66, 66, 0.42, 4, 120], [126, 10, 3.1, 126, 65, 0.45, 2, 60], [182, 16, 3.3, 152, 58, 0.6, 3, 180],
      [40, 52, 3.4, 12, 74, 1.5, 5, 240], [152, 52, 3.4, 182, 72, 1.6, 1, 300], [10, 96, 3.3, -2, 100, 2.1, 3, 360], [64, 100, 3.2, 30, 98, 1.3, 2, 420],
      [124, 98, 3.2, 164, 100, 1.3, 4, 400], [184, 94, 3.3, 196, 100, 2.2, 0, 340], [96, 50, 3.8, FX, 63, 0.36, 0, 520],
    ].map(([cx, cy, cs, sx, sy, ss, pi, dl], i) => ({ cx, cy, cs, sx, sy, ss, pi, t0: GR0 + dl, ph: i * 1.7 }));
    { // 솟는 자리: 기울어진 종이 위 잉크 중 화면에서 그 꽃이 덮을 자리와 가로 위치가 가장 가까운 곳
      const M = homog(1), ink = INKS.map(([x, y]) => proj(M, x, y));
      for (const f of BIG) { let best = ink[0]; for (const q of ink) if (Math.abs(q[0] - f.cx) < Math.abs(best[0] - f.cx)) best = q; [f.bx, f.by] = best; }
    }
    const lgl = (a, b, t) => Math.exp(lerp(Math.log(a), Math.log(b), t)); // 크기는 곱으로 보간해야 다가오는 속도가 원근처럼 보인다
    const io = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
    function bigAt(f, ms) {
      if (ms < SET0) { const u = (ms - f.t0) / GD; if (u <= 0) return null; const e = io(Math.min(1, u)); return [lerp(f.bx, f.cx, e), lerp(f.by, f.cy, e), lgl(0.06, f.cs, e)]; }
      const e = io((ms - SET0) / SETD), sw = Math.sin(ms / 1100 + f.ph) * 0.8 * Math.sqrt(f.ss) * ease((ms - SET0 - SETD * 0.7) / 500);
      return [lerp(f.cx, f.sx, e) + sw, lerp(f.cy, f.sy, e), lgl(f.cs, f.ss, e)];
    }
    function drawBigs(g, ms, heroes) {
      const L = []; for (const f of BIG) { const st = bigAt(f, ms); if (st) L.push([st, f]); }
      L.sort((a, b) => a[0][2] - b[0][2]); // 먼(작은) 꽃부터
      let hd = !heroes;
      for (const [[x, y, S], f] of L) {
        if (!hd && S > 1.1) { drawHeroes(g, ms); hd = true; } // 수상자 꽃은 가운데 줄 — 앞쪽 큰 꽃보다 뒤
        drawFlower(g, x, y, S, f.pi);
        // 솟아오르는 동안: 꽃 둘레로 꽃가루가 반짝이며 돈다
        if (ms < COV && S < 2.4) for (let k = 0; k < 3; k++) { const a = ms / 260 + k * 2.09 + f.ph, rr = S * 15 + 2; g.fillStyle = `rgba(255,240,170,${(0.55 + 0.45 * Math.sin(ms / 90 + k)) * Math.min(1, S * 3)})`; g.fillRect(Math.round(x + Math.cos(a) * rr), Math.round(y + Math.sin(a) * rr * 0.8), 1, 1); }
      }
      if (!hd) drawHeroes(g, ms);
    }
    // ── 수상자 꽃: 사람마다 한 송이 — 땅에서 줄기가 자라고 → 봉오리 → 활짝(꽃잎이 터짐) → 그 꽃에서 수상자가 튀어나온다 ──
    const POPGAP = 430, HPAL = [0, 4, 1, 5, 3, 2];
    const heroY = (x) => 51 + Math.min(4, Math.abs(x - FX) / 9); // 꽃머리 높이(가운데가 조금 높게) — castWalk originOf와 같은 식
    let HEROES = [];
    function drawHeroes(g, ms) {
      for (const h of HEROES) {
        const t = ms - h.t0; if (t <= 0) continue;
        const base = h.gy - 1, top = Math.round(h.hy) + 3, gu = 1 - (1 - Math.min(1, t / 420)) ** 3, len = Math.round((base - top) * gu);
        const sway = t > 1300 ? Math.sin(ms / 1100 + h.k * 1.3) * 0.7 : 0;
        for (let j = 0; j <= len; j++) { const f = j / Math.max(1, base - top), x = h.x + Math.round(sway * f * f); P(g, "#3f8f3c", x, base - j); P(g, "#6cc04a", x + 1, base - j); }
        // 잎 둘(줄기가 지나가면 펼쳐진다)
        for (const [fy, sd] of [[0.3, -1], [0.55, 1]]) {
          const ly = base - Math.round((base - top) * fy), lu = ease((len - (base - ly)) / 5); if (lu <= 0) continue;
          const L = Math.round(2 + 6 * lu * h.S);
          for (let k = 1; k <= L; k++) { const yy = ly - Math.round(Math.sin((k / L) * 3.1) * 1.6) - Math.round(k * 0.35); P(g, k < L * 0.5 ? "#4ea442" : "#86d25e", h.x + (sd > 0 ? 1 : 0) + sd * k, yy); if (k > 1 && k < L) P(g, "#3f8f3c", h.x + (sd > 0 ? 1 : 0) + sd * k, yy + 1); }
        }
        if (gu < 1) continue;
        const hx = h.x + Math.round(sway), bu = (t - 420) / 140, ou = (t - 560) / 440;
        if (ou <= 0) { // 봉오리(부풀며 흔들림)
          const sh = Math.round(Math.sin(t / 30) * (bu > 0.5 ? 1 : 0)), pc = PALS[h.pi];
          P(g, "#3f8f3c", hx - 1, h.hy + 1, 3, 2); P(g, pc[2], hx - 1 + sh, h.hy - 2, 3, 3); P(g, pc[1], hx + sh, h.hy - 3, 1, 2); P(g, pc[4], hx + 1 + sh, h.hy - 1);
          continue;
        }
        // 활짝: 크기는 튀어오르듯(backOut), 사람이 튀어나올 때 한 번 더 통
        const pop = Math.max(0, Math.sin(Math.min(1, Math.max(0, (ms - h.pt0) / 320)) * Math.PI));
        const S = Math.max(0.06, h.S * backOut(Math.min(1, ou)) * (1 + 0.1 * pop)), sp = sprite(S, h.pi), hh = Math.min(sp.cv.height, sp.oy * 2 + 1);
        g.drawImage(sp.cv, 0, 0, sp.cv.width, hh, Math.round(hx - sp.ox), Math.round(h.hy - sp.oy), sp.cv.width, hh); // 꽃머리만(줄기는 위에서 직접)
        if (ou < 1.6) { g.globalCompositeOperation = "lighter"; const a = 0.55 * (1 - Math.min(1, ou / 1.6)), gl = g.createRadialGradient(hx, h.hy, 0, hx, h.hy, 22 * h.S);
          gl.addColorStop(0, `rgba(255,240,200,${a})`); gl.addColorStop(1, "rgba(255,240,200,0)"); g.fillStyle = gl; g.fillRect(hx - 24, h.hy - 24, 48, 48); g.globalCompositeOperation = "source-over"; }
      }
    }
    // 꽃잎이 터져 흩어진다(사람보다 앞에 — front에서)
    function heroBursts(g, ms) {
      for (const h of HEROES) {
        const t = ms - h.t0 - 560; if (t <= 0 || t > 1300) continue;
        const pc = PALS[h.pi];
        for (let k = 0; k < 14; k++) {
          const a = (k / 14) * 6.283 + h.k, v = 0.035 + ((k * 7) % 5) * 0.008, x = h.x + Math.cos(a) * v * t + Math.sin(t / 120 + k) * 1.5, y = h.hy + Math.sin(a) * v * t * 0.8 + 0.000045 * t * t;
          g.globalAlpha = Math.max(0, 1 - t / 1300); P(g, k % 3 ? pc[2] : pc[1], x, y, k % 2 ? 2 : 1, 1);
        }
        g.globalAlpha = 1;
        const u = t / 500; if (u < 1) { g.strokeStyle = `rgba(255,236,170,${(1 - u) * 0.8})`; g.lineWidth = 1; g.beginPath(); g.ellipse(h.x, h.hy, 4 + u * 20 * h.S, (4 + u * 20 * h.S) * 0.8, 0, 0, 6.283); g.stroke(); }
      }
    }
    // ── 들판: 하늘·구름 → 언덕 → 겹꽃 들판(멀수록 작게) → 큰 꽃 11송이 ──
    const farR = Array.from({ length: W }, (_, x) => Math.round(66 + 2.6 * Math.sin(x * 0.05 + 0.4) + 1.8 * Math.sin(x * 0.13 + 1.3)));
    const nearR = Array.from({ length: W }, (_, x) => Math.round(77 + 2.2 * Math.sin(x * 0.07 + 2.2) + 1.3 * Math.sin(x * 0.19)));
    const FIELD = [];
    for (let i = 0; i < 260; i++) {
      const x = -4 + rnd() * (W + 8), xi = Math.max(0, Math.min(W - 1, Math.round(x))), y = farR[xi] + 2 + rnd() * (H - farR[xi]), S = 0.14 + ((y - 64) / 44) * 0.55 + rnd() * 0.06;
      if (x > 48 && x < 144 && y > 80) continue; // 수상자·이름표 자리는 비운다
      FIELD.push([x, y, S, Math.floor(rnd() * PALS.length)]);
    }
    FIELD.sort((a, b) => a[1] - b[1]);
    const TUFT = Array.from({ length: 140 }, () => { const x = Math.floor(rnd() * W); return [x, nearR[x] + 3 + Math.floor(rnd() * (H - nearR[x] - 4))]; });
    const CLOUDS = [[24, 41, 1], [104, 35, 0.85], [158, 46, 1.1]];
    const BUTTER = [[30, 76, 0, "#fff6d8"], [164, 72, 2.1, "#ffd84a"], [58, 64, 4.2, "#ffb0cc"], [136, 60, 1.3, "#c8e8ff"]];
    const PETALS = Array.from({ length: 48 }, () => [rnd() * W, rnd() * H, 0.5 + rnd() * 0.7, rnd() * 6, rnd() < 0.6 ? 0 : 2]);
    const [grainC, gcx] = mk(); // 그림책 종이 결
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const r = rnd(); if (r < 0.05) { gcx.fillStyle = "rgba(110,80,40,.05)"; gcx.fillRect(x, y, 1, 1); } else if (r > 0.95) { gcx.fillStyle = "rgba(255,255,255,.06)"; gcx.fillRect(x, y, 1, 1); } }
    function cloud(g, x, y, s) {
      const B = [[0, 0, 5], [6, -3, 6], [13, -1, 5], [7, 2, 5], [-5, 2, 3.5], [18, 2, 3.5]];
      for (const [col, oy] of [["#d6e6f6", 1.5], ["#ffffff", 0]]) for (const [dx, dy, r] of B) { const R = r * s; for (let yy = -Math.floor(R); yy <= R; yy++) { const w = Math.sqrt(Math.max(0, R * R - yy * yy)); if (w >= 0.5) P(g, col, x + dx * s - w, y + dy * s + yy + oy, Math.round(w * 2), 1); } }
    }
    let meadC = null;
    function buildMeadow() {
      let m; [meadC, m] = mk();
      for (let x = 0; x < W; x++) { P(m, "#a8d69c", x, farR[x], 1, H - farR[x]); P(m, "#ccecb4", x, farR[x]); }
      for (let x = 0; x < W; x++) { P(m, "#7cc46a", x, nearR[x], 1, H - nearR[x]); P(m, "#a8de86", x, nearR[x]); }
      const fg = m.createLinearGradient(0, 80, 0, H); fg.addColorStop(0, "rgba(40,110,50,0)"); fg.addColorStop(1, "rgba(40,110,50,.32)"); m.fillStyle = fg; m.fillRect(0, 80, W, H - 80);
      m.fillStyle = "#5aa84e"; for (const [x, y] of TUFT) { m.fillRect(x, y, 1, 1); m.fillRect(x + 2, y, 1, 1); m.fillRect(x + 1, y - 1, 1, 1); }
      for (const [x, y, S, pi] of FIELD) { if (S < 0.3) { P(m, "#3f8f3c", x, y + 1, 1, 3); bloom(m, x, y, 1.2 + S * 5, FL[pi], 1); } else drawFlower(m, x, y, S, pi); } // 아주 먼 꽃은 작은 다섯잎 꽃으로
    }
    function world(g, ms, noBig) {
      const sk = g.createLinearGradient(0, 0, 0, 78); sk.addColorStop(0, "#6aa4e4"); sk.addColorStop(0.55, "#bfe0f6"); sk.addColorStop(1, "#ffe6d2"); g.fillStyle = sk; g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = "lighter";
      const hg = g.createRadialGradient(FX, FY, 0, FX, FY, 60); hg.addColorStop(0, "rgba(255,236,196,.5)"); hg.addColorStop(1, "rgba(255,236,196,0)"); g.fillStyle = hg; g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = "source-over";
      for (const [x0, y, s] of CLOUDS) cloud(g, ((x0 + 25 + ms * 0.0025 * s) % (W + 50)) - 25, y, s); // 천천히 흘러 화면 밖으로 나가면 반대편에서 다시
      if (!meadC) buildMeadow();
      g.drawImage(meadC, 0, 0);
      if (!noBig) drawBigs(g, ms, true);
      for (const [bx, by, ph, c] of BUTTER) { // 나비 넷
        const x = Math.round(bx + Math.sin(ms / 1500 + ph) * 12), y = Math.round(by + Math.sin(ms / 640 + ph * 2) * 4);
        P(g, "#5a3a2a", x, y - 1, 1, 2);
        if (Math.floor(ms / 110 + ph * 5) % 2) { P(g, c, x - 2, y - 3, 2, 2); P(g, c, x + 1, y - 3, 2, 2); } else { P(g, c, x - 2, y - 1, 2, 1); P(g, c, x + 1, y - 1, 2, 1); }
      }
      g.drawImage(grainC, 0, 0);
    }
    // 꽃이 화면을 다 덮는 순간: 가운데서 따뜻한 빛이 번졌다 걷힌다
    function coverGlow(g, ms) {
      const u = (ms - COV + 320) / 700; if (u <= 0 || u >= 1) return;
      g.globalCompositeOperation = "lighter"; const a = 0.38 * Math.sin(u * Math.PI), gl = g.createRadialGradient(FX, 54, 0, FX, 54, 120);
      gl.addColorStop(0, `rgba(255,246,220,${a})`); gl.addColorStop(1, "rgba(255,246,220,0)"); g.fillStyle = gl; g.fillRect(0, 0, W, H); g.globalCompositeOperation = "source-over";
    }
    // 큰 꽃 스프라이트는 글씨를 쓰는 동안(한 프레임 4ms까지) 미리 그려 둔다 — 꽃이 다가올 때 프레임이 끊기지 않게
    const WARM = [];
    { const seen = new Set(), add = (S, pi) => { const k = pi * 1000 + qS(S); if (!seen.has(k)) { seen.add(k); WARM.push([S, pi]); } };
      for (let i = 0; i <= 100; i++) for (const f of BIG) add(lgl(0.06, f.cs, io(i / 100)), f.pi);
      for (let i = 0; i <= 100; i++) for (const f of BIG) add(lgl(f.cs, f.ss, io(i / 100)), f.pi);
      for (let i = 0; i <= 10; i++) add(1 + i * 0.01, 0); }
    let warmI = 0;
    const warm = () => { const t = Date.now(); while (warmI < WARM.length && Date.now() - t < 3) sprite(...WARM[warmI++]); if (warmI >= WARM.length && !meadC) buildMeadow(); };
    return {
      // 수상자는 큰 꽃 가운데(origin)에서 튀어나와 꽃 앞 들판에 선다
      // 수상자는 저마다 자기 꽃 가운데에서 튀어나와(왼쪽부터 차례로) 꽃 앞 들판에 선다
      cast: { ground: GY, at: CAST, walk: 900, from: "sides", origin: { x: FX, y: FY }, popGap: POPGAP,
        originOf: (x) => ({ x, y: heroY(x) }),
        onSlots: (sl) => { // 사람 간격이 좁을수록 꽃을 작게
          const xs = sl.filter((q) => !q.back).map((q) => q.x).sort((a, b) => a - b), gap = xs.length > 1 ? Math.min(...xs.slice(1).map((x, i) => x - xs[i])) : 40, S = Math.max(0.5, Math.min(0.9, gap / 30));
          HEROES = [...sl].sort((a, b) => a.x - b.x).map((q, k) => ({ k, x: q.x, gy: GY + q.y, hy: heroY(q.x) + (q.back ? -4 : 0), S: q.back ? S * 0.85 : S, pi: HPAL[k % HPAL.length], t0: CAST + q.delay - 1000, pt0: CAST + q.delay }));
          for (const h of HEROES) for (let i = 0; i <= 24; i++) WARM.push([Math.max(0.06, h.S * backOut(i / 24)), h.pi]); } },
      title: { color: "#fff6f0", shadow: "#2a1430", glow: "#ff9ac888" },
      back(g, ms) {
        if (ms > 600 && ms < GR0) warm(); // 펜이 들어온 뒤부터
        if (ms < COV - 250) { page(g, ms); drawBigs(g, ms); return; }
        if (ms < COV + 50) { // 꽃이 화면을 덮은 사이에 종이 → 들판
          page(g, ms); g.globalAlpha = ease((ms - COV + 250) / 300); world(g, ms, true); g.globalAlpha = 1; drawBigs(g, ms); coverGlow(g, ms); return;
        }
        world(g, ms); coverGlow(g, ms);
      },
      front(g, ms) {
        heroBursts(g, ms);
        // 들판: 꽃잎이 흩날린다
        const a = ease((ms - SET0 - 200) / 600); if (a <= 0) return;
        for (const [x0, y0, v, ph, k] of PETALS) {
          const x = Math.round(((x0 + ms * 0.006 * v) % W) + Math.sin(ms / 500 + ph) * 2), y = Math.round((y0 + ms * 0.009 * v) % H);
          g.fillStyle = k ? `rgba(255,255,255,${a * 0.9})` : `rgba(255,150,190,${a})`;
          g.fillRect(x, y, Math.floor(ms / 300 + ph) % 2 ? 2 : 1, 1);
        }
      },
    };
  },

  // 14 다시 피어날 이야기 · 넥스트랩: 실험실 플라스크
  // 불 꺼진 실험실 → 스탠드 조명이 깜빡이며 켜짐 · 삼각 플라스크 → 스포이트가 내려와 빛나는 방울 셋(분홍·보라·노랑 = 수상자 셋)을 떨어뜨림
  // → 물빛이 섞이며 빛나고 씨앗이 트고 덩굴이 플라스크를 가득 채움 → 유리에 금이 가며 떨림 → 쨍! 깨지며 큰 꽃이 카메라 쪽으로 화면을 덮음
  // → 꽃이 물러나면 꽃 들판(하늘·언덕·겹꽃) → 수상자마다 자기 꽃(줄기→봉오리→활짝)에서 차례로 튀어나옴
  // (12/17 사용자 확정: 펜 글씨 버전(storybook) 대신 이 장면을 '14 다시 피어날 이야기'에 씀 — storybook 코드는 남겨 둠)
  labflask() {
    const cl = (t) => (t < 0 ? 0 : t > 1 ? 1 : t);
    let seed = 31; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const P = (g, c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
    const mk = () => { const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d"); x.imageSmoothingEnabled = false; return [c, x]; };
    const backOut = (p) => { p = Math.max(0, Math.min(1, p)); return 1 + 2.4 * (p - 1) ** 3 + 1.4 * (p - 1) ** 2; };
    const rgba = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a.toFixed(3)})`;
    const mixc = (a, b, t) => a.map((v, i) => lerp(v, b[i], cl(t)));

    // ── 시간표(ms) ──
    const LAMP = 380, PIP0 = 950, DROPS = [1850, 2600, 3350], PIPOUT = 3900, GLOW0 = 4050, SPR0 = 4300, VINE0 = 4800, CRACK0 = 5700, BOOM = 6900;
    const GD = 1300, COV = BOOM + 1550, SET0 = COV + 150, SETD = 1400, CAST = SET0 + SETD + 700;
    // ── 자리 ──
    const FX = 96, FY = 52, DESK = 88, GY = 94;
    // 삼각 플라스크: 바닥 넓게(반폭 BW) → 어깨(SH)에서 목(반폭 NW) → 입구(NK1)
    const BASE = DESK - 2, SH = 57, NK1 = 41, NW = 4, BW = 21, BY = 74, LIQ0 = 75;
    const hw = (y) => (y < SH ? NW : lerp(NW + 0.5, BW, (y - SH) / (BASE - SH)) - (y > BASE - 2 ? (y - (BASE - 2)) * 1.2 : 0)); // 높이별 안쪽 반폭(바닥 모서리는 살짝 둥글게)
    const inside = (x, y, m = 0) => y > NK1 && y <= BASE && Math.abs(x - FX) < hw(y) - m;
    const DC = [[255, 122, 168], [200, 154, 255], [255, 216, 74]]; // 방울 색 = 수상자 꽃 색
    const C0 = [96, 176, 214], GOLD = [255, 238, 176];

      // 꽃 색: [꽃잎, 밝은 쪽, 테두리]
      const FL = [["#ff7aa8", "#ffc4da", "#c2406e"], ["#ffd84a", "#fff3a8", "#c08a14"], ["#ffffff", "#ffffff", "#8c98c0"], ["#ff9a5a", "#ffd2aa", "#c45a24"], ["#c89aff", "#ead8ff", "#7e52c0"], ["#7ad0ff", "#d4f2ff", "#3a86c0"]];
      // 꽃 한 송이: 꽃잎 5장이 o(0→1)만큼 벌어진다. o ≤ 0이면 봉오리. 테두리를 둘러 종이 위에서도 또렷하게
      function bloom(g, x, y, s, c, o) {
        x = Math.round(x); y = Math.round(y);
        if (o <= 0) { P(g, "#2f7a34", x - 1, y + 1, 3, 1); P(g, c[2], x, y - 1, 1, 2); P(g, c[0], x, y - 1); return; }
        const d = s * 0.8 * o, pr = 0.45 + s * 0.5 * o, R = Math.ceil(d + pr + 1), pet = [];
        for (let k = 0; k < 5; k++) { const a = (k / 5) * 6.283 - 1.571 + s; pet.push([Math.cos(a) * d, Math.sin(a) * d]); }
        for (let yy = -R; yy <= R; yy++) for (let xx = -R; xx <= R; xx++) {
          let best = 9; for (const [a, b] of pet) best = Math.min(best, Math.hypot(xx - a, yy - b) - pr);
          if (best > 0.9) continue;
          P(g, best > 0 ? c[2] : xx + yy < -d * 0.6 ? c[1] : c[0], x + xx, y + yy);
        }
        if (s >= 2.5) { P(g, "#ffd84a", x - 1, y - 1, 2, 2); P(g, "#e8902a", x, y); } else P(g, s > 1.6 ? "#ffcf40" : "#e8902a", x, y);
      }
      // 팔레트: [안쪽, 밝은 앞꽃잎, 앞꽃잎, 주름, 앞 테두리, 밝은 뒤꽃잎, 뒤꽃잎, 뒤 테두리] (FL과 같은 색 순서)
      const PALS = [
        ["#ffd6e6", "#ffc0d8", "#ff94bc", "#f07aa8", "#c8467a", "#ff7eae", "#f0609a", "#a8305e"], // 분홍(가운데 꽃)
        ["#fff8d0", "#fff0a0", "#ffd84a", "#f0bc30", "#c08a14", "#ffcc40", "#f0b020", "#a87810"], // 노랑
        ["#ffffff", "#ffffff", "#f4f0ff", "#dcd6f0", "#8c98c0", "#e8e4f8", "#d4cef0", "#7a84b0"], // 하양
        ["#ffe2cc", "#ffd2aa", "#ff9a5a", "#f08048", "#c45a24", "#ff8a4a", "#f07038", "#a84818"], // 주황
        ["#f0e4ff", "#ead8ff", "#c89aff", "#b080f0", "#7e52c0", "#b88af8", "#a070e8", "#5e3a98"], // 보라
        ["#e4f6ff", "#d4f2ff", "#7ad0ff", "#60b8f0", "#3a86c0", "#6ac4fa", "#50aee8", "#2a6aa0"], // 하늘
      ];
      const RGB = {}, rgbOf = (h) => RGB[h] || (RGB[h] = [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
      const qS = (S) => (S < 0.5 ? Math.round(S * 50) / 50 : S < 1.5 ? Math.round(S * 20) / 20 : Math.round(S * 10) / 10);
      const SPR = new Map();
      function sprite(S, pi) {
        S = qS(S); const key = pi * 1000 + S; let sp = SPR.get(key); if (sp) return sp;
        const pal = PALS[pi], R = Math.ceil(13 * S) + 1, HW = Math.max(R, Math.ceil(17 * S) + 2), w = HW * 2 + 1, h = R + Math.ceil(41 * S) + 1, ox = HW, oy = R;
        const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
        const cx = cv.getContext("2d"), im = cx.createImageData(w, h), d = im.data;
        const put = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= w || y >= h) return; const [r, g, b] = rgbOf(c), i = (y * w + x) * 4; d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = 255; };
        const sw = Math.max(1, Math.round(2 * S)); // 줄기 굵기
        for (let y = oy + Math.round(8 * S); y < h; y++) for (let k = 0; k < sw; k++) put(ox + k - Math.floor(sw / 2), y, k === sw - 1 && sw > 1 ? "#6cc04a" : "#3f8f3c");
        const leaf = (bx, by, tx, ty) => {
          const L = Math.hypot(tx - bx, ty - by), ux = (tx - bx) / L, uy = (ty - by) / L, n = Math.ceil(L * 2);
          for (let i = 0; i <= n; i++) {
            const t = i / n, ww = 3.2 * S * Math.sin(Math.PI * Math.min(1, t * 1.1)), x = bx + ux * t * L, y = by + uy * t * L - Math.sin(Math.PI * t) * 1.5 * S;
            for (let k = -ww; k <= ww; k += 0.5) put(x - uy * k, y + ux * k, Math.abs(k) < 0.5 ? "#3f8f3c" : k * ux > 0 ? "#86d25e" : "#4ea442");
          }
        };
        if (S >= 0.3) { leaf(ox, oy + 26 * S, ox - 15 * S, oy + 18 * S); leaf(ox + 1, oy + 31 * S, ox + 16 * S, oy + 23 * S); }
        const fr = 4.6 * S, br = 4.4 * S; // 뒤 6장 짙게 · 앞 6장 밝게(앞 꽃잎 사이엔 주름)
        for (let yy = -R; yy <= R; yy++) for (let xx = -R; xx <= R; xx++) {
          let f1 = 9, f2 = 9, bb = 9;
          for (let k = 0; k < 6; k++) {
            const a = (k / 6) * 6.283 - 1.571, b = a + 0.524, q = Math.hypot(xx - Math.cos(a) * 5.4 * S, yy - Math.sin(a) * 5.4 * S) / fr;
            if (q < f1) { f2 = f1; f1 = q; } else if (q < f2) f2 = q;
            bb = Math.min(bb, Math.hypot(xx - Math.cos(b) * 7.4 * S, yy - Math.sin(b) * 7.4 * S) / br);
          }
          const r = Math.hypot(xx, yy);
          const c = f1 <= 1 ? (f2 <= 1 && f2 - f1 < 0.14 && r > 4 * S ? pal[3] : r < 5 * S ? pal[0] : xx + yy < -4 * S ? pal[1] : pal[2])
            : f1 <= 1 + 1 / fr ? pal[4] : bb <= 1 ? (xx + yy < -6 * S ? pal[5] : pal[6]) : bb <= 1 + 1 / br ? pal[7] : null;
          if (c) put(ox + xx, oy + yy, c);
        }
        const cr2 = 3.6 * S, CR = Math.ceil(cr2); // 노란 꽃술
        for (let yy = -CR; yy <= CR; yy++) for (let xx = -CR; xx <= CR; xx++) { const r = Math.hypot(xx, yy); if (r <= cr2) put(ox + xx, oy + yy, r > cr2 - 1 ? "#e8962a" : xx + yy < -2 * S ? "#fff2a8" : (Math.round(xx / Math.max(1, S)) * 3 + Math.round(yy / Math.max(1, S)) * 5) % 4 === 0 ? "#f0b030" : "#ffd84a"); } // 꽃술 점무늬도 크기만큼 굵게
        cx.putImageData(im, 0, 0); sp = { cv, ox, oy }; SPR.set(key, sp); return sp;
      }
      const drawFlower = (g, x, y, S, pi) => { const sp = sprite(S, pi); g.drawImage(sp.cv, Math.round(x - sp.ox), Math.round(y - sp.oy)); };


    // ── 실험실 배경(한 번만 그림) ──
    const [labC, lc] = mk();
    {
      for (let y = 0; y < H; y++) { const t = y / H; lc.fillStyle = `rgb(${lerp(10, 22, t) | 0},${lerp(20, 34, t) | 0},${lerp(34, 48, t) | 0})`; lc.fillRect(0, y, W, 1); }
      lc.fillStyle = "rgba(255,255,255,.025)"; for (let y = 6; y < DESK; y += 9) lc.fillRect(0, y, W, 1); for (let x = 4; x < W; x += 12) lc.fillRect(x, 0, 1, DESK); // 벽 타일
      // 칠판(수식 낙서)
      lc.fillStyle = "#1a3a30"; lc.fillRect(8, 16, 46, 28); lc.fillStyle = "#3a2a1e"; lc.fillRect(6, 14, 50, 2); lc.fillRect(6, 44, 50, 2); lc.fillRect(6, 14, 2, 32); lc.fillRect(54, 14, 2, 32);
      lc.fillStyle = "rgba(220,240,230,.55)"; for (let r = 0; r < 4; r++) for (let x = 12; x < 50; x += 2) if (rnd() < 0.7) lc.fillRect(x, 20 + r * 6 + (rnd() < 0.3 ? 1 : 0), rnd() < 0.5 ? 2 : 1, 1);
      // 선반 둘 + 유리병들
      const shelf = (x0, x1, y) => {
        lc.fillStyle = "#5a4030"; lc.fillRect(x0, y, x1 - x0, 2); lc.fillStyle = "#2a1c14"; lc.fillRect(x0, y + 2, x1 - x0, 1);
        for (let x = x0 + 2; x < x1 - 5;) {
          const w = 3 + Math.floor(rnd() * 3), h = 5 + Math.floor(rnd() * 8), col = [[90, 200, 160], [220, 120, 90], [150, 120, 220], [230, 200, 90], [120, 180, 230]][Math.floor(rnd() * 5)];
          lc.fillStyle = rgba(col, 0.55); lc.fillRect(x, y - h + 2, w, h - 2); lc.fillStyle = rgba(col.map((v) => v * 0.5), 0.9); lc.fillRect(x, y - h + 2, 1, h - 2); lc.fillRect(x + w - 1, y - h + 2, 1, h - 2);
          lc.fillStyle = "#8a7a6a"; lc.fillRect(x + (w > 3 ? 1 : 0), y - h, Math.max(1, w - 2), 2); lc.fillStyle = "rgba(255,255,255,.5)"; lc.fillRect(x + 1, y - h + 3, 1, Math.max(1, h - 6));
          if (rnd() < 0.5) { lc.fillStyle = "#e8e0d0"; lc.fillRect(x + 1, y - Math.ceil(h / 2), Math.max(1, w - 2), 2); }
          x += w + 1 + Math.floor(rnd() * 3);
        }
      };
      shelf(2, 60, 58); shelf(136, 190, 52);
      // 책상
      lc.fillStyle = "#4a5a6c"; lc.fillRect(0, DESK, W, 2); lc.fillStyle = "#6a7e92"; lc.fillRect(0, DESK, W, 1);
      for (let y = DESK + 2; y < H; y++) { lc.fillStyle = `rgb(${lerp(36, 20, (y - DESK) / 20) | 0},${lerp(44, 26, (y - DESK) / 20) | 0},${lerp(56, 34, (y - DESK) / 20) | 0})`; lc.fillRect(0, y, W, 1); }
      lc.fillStyle = "#151b24"; lc.fillRect(0, 98, W, 1); lc.fillRect(64, DESK + 2, 1, 20); lc.fillRect(128, DESK + 2, 1, 20); lc.fillStyle = "#8a96a6"; lc.fillRect(30, 93, 6, 1); lc.fillRect(158, 93, 6, 1);
      // 현미경(왼쪽)
      const mic = ["....##....", "....##....", "...####...", "....##....", "....###...", "....####..", "...##.##..", "..##...#..", "..#....#..", ".######...", ".#.##.....", "...##.....", "########.."];
      mic.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === "#") { lc.fillStyle = x < 4 ? "#7a8a9a" : "#4a5868"; lc.fillRect(26 + x, DESK - mic.length + y, 1, 1); } }));
      // 노트
      lc.fillStyle = "#e8e2d0"; lc.fillRect(46, DESK - 1, 16, 1); lc.fillStyle = "#c8c0a8"; lc.fillRect(47, DESK - 2, 14, 1);
      // 시험관 꽂이(오른쪽)
      lc.fillStyle = "#6a4a30"; lc.fillRect(146, DESK - 4, 22, 4); lc.fillStyle = "#4a3020"; lc.fillRect(146, DESK - 1, 22, 1);
      [[90, 200, 160], [220, 120, 150], [120, 180, 230], [230, 200, 90]].forEach((c, k) => { const x = 149 + k * 5; lc.fillStyle = "rgba(200,230,240,.35)"; lc.fillRect(x, DESK - 16, 3, 12); lc.fillStyle = rgba(c, 0.8); lc.fillRect(x, DESK - 9 + (k % 2) * 2, 3, 6 - (k % 2) * 2); lc.fillStyle = "rgba(255,255,255,.6)"; lc.fillRect(x, DESK - 15, 1, 8); });
      // 비커(오른쪽 앞)
      lc.fillStyle = "rgba(190,225,240,.3)"; lc.fillRect(124, DESK - 9, 8, 9); lc.fillStyle = "rgba(190,225,240,.8)"; lc.fillRect(124, DESK - 9, 1, 9); lc.fillRect(131, DESK - 9, 1, 9); lc.fillRect(124, DESK - 1, 8, 1);
      lc.fillStyle = "rgba(120,200,180,.5)"; lc.fillRect(125, DESK - 5, 6, 4);
      // 코르크 받침(플라스크 자리)
      lc.fillStyle = "rgba(0,0,0,.35)"; lc.fillRect(FX - 22, DESK, 44, 1); // 플라스크 그림자
    }
    // 스탠드 조명: 오른쪽 위에서 팔이 뻗어 플라스크를 비춘다
    const LX = 128, LY = 46;
    function lamp(g, k) {
      P(g, "#2a3038", 150, 30, 2, DESK - 30); P(g, "#2a3038", 140, 30, 12, 2); P(g, "#2a3038", 132, 36, 10, 2); P(g, "#2a3038", 128, 40, 6, 2); // 팔
      P(g, "#1e5a44", LX - 6, LY - 4, 12, 4); P(g, "#2a7a5c", LX - 5, LY - 5, 9, 1); P(g, "#123a2c", LX - 7, LY, 14, 1); // 갓
      P(g, k > 0.5 ? "#fff4c8" : "#4a4a3a", LX - 3, LY + 1, 6, 1); P(g, "#3a3f48", 146, DESK - 1, 10, 1);
      if (k <= 0) return;
      g.globalCompositeOperation = "lighter";
      const cone = g.createLinearGradient(LX, LY, FX, DESK); cone.addColorStop(0, `rgba(255,236,190,${0.32 * k})`); cone.addColorStop(1, `rgba(255,236,190,${0.06 * k})`);
      g.fillStyle = cone; g.beginPath(); g.moveTo(LX - 6, LY + 1); g.lineTo(LX + 6, LY + 1); g.lineTo(FX + 34, DESK + 1); g.lineTo(FX - 30, DESK + 1); g.closePath(); g.fill();
      const pool = g.createRadialGradient(FX, DESK, 0, FX, DESK, 40); pool.addColorStop(0, `rgba(255,230,180,${0.22 * k})`); pool.addColorStop(1, "rgba(255,230,180,0)"); g.fillStyle = pool; g.fillRect(FX - 40, DESK - 30, 80, 40);
      g.globalCompositeOperation = "source-over";
    }
    const lampK = (ms) => { const t = ms - LAMP; if (t < 0) return 0; if (t < 260) return [1, 0, 0.8, 0, 1, 0.3, 1][Math.floor(t / 38)] ?? 1; return 1; }; // 딸깍 — 몇 번 깜빡이다 켜짐

    // ── 플라스크 속: 물빛·거품·씨앗·덩굴·금 ──
    const liqCol = (ms) => {
      let c = C0;
      DROPS.forEach((t, i) => { const mixT = [DC[0], mixc(DC[0], DC[1], 0.5), mixc(mixc(DC[0], DC[1], 0.5), DC[2], 0.45)][i]; c = mixc(c, mixT, (ms - t - 280) / 380); });
      return mixc(c, GOLD, (ms - GLOW0) / 700);
    };
    const liqY = (ms) => LIQ0 - DROPS.filter((t) => ms > t + 280).length * 0.7;
    const flashAt = (ms) => { let f = 0; for (const t of DROPS) { const e = ms - t - 280; if (e > 0 && e < 500) f = Math.max(f, 1 - e / 500); } return f; };
    const BUB = Array.from({ length: 50 }, (_, i) => [rnd() * 2 - 1, rnd(), 0.012 + rnd() * 0.02, i]);
    // 덩굴: 씨앗에서 출발해 유리 안쪽을 따라 감기며 자란다(벽에 닿으면 안쪽으로 꺾임), 0번은 목을 타고 위로
    const VINES = Array.from({ length: 8 }, (_, v) => {
      const pts = []; let x = FX + (v - 3.5) * 0.8, y = BASE - 2, a = -Math.PI / 2 + (v - 3.5) * 0.36, len = v === 0 ? 62 : 30 + rnd() * 24;
      for (let s = 0; s < len; s += 0.6) {
        a += Math.sin(s * 0.22 + v * 1.7) * 0.09 * (v === 0 ? 0.3 : 1);
        if (v === 0 && y < SH + 3) a = -Math.PI / 2 + Math.sin(s * 0.5) * 0.25;
        let nx = x + Math.cos(a) * 0.6, ny = y + Math.sin(a) * 0.6;
        if (!inside(nx, ny, 1.5)) { a += (v % 2 ? 1 : -1) * 0.55; nx = x + Math.cos(a) * 0.6; ny = y + Math.sin(a) * 0.6; if (!inside(nx, ny, 1.2)) continue; }
        if (ny < NK1 + 1) break;
        x = nx; y = ny; pts.push([x, y]);
      }
      return { pts, t0: VINE0 + v * 100, dur: 1100 + rnd() * 300, bud: v > 0 && v < 4 ? DC[v - 1] : null };
    });
    // 금: 양옆 비스듬한 벽에서 안쪽으로
    const CRACKS = Array.from({ length: 10 }, (_, k) => {
      const sd = k % 2 ? 1 : -1, y0 = lerp(SH + 3, BASE - 3, rnd()), pts = []; let x = FX + sd * hw(y0), y = y0, a = (sd > 0 ? Math.PI : 0) + (rnd() - 0.5) * 1.3;
      for (let s = 0; s < 5 + rnd() * 7; s++) { a += (rnd() - 0.5) * 1.1; x += Math.cos(a) * 1.3; y += Math.sin(a) * 1.3; pts.push([x, y]); }
      return { pts, t0: CRACK0 + rnd() * (BOOM - CRACK0 - 250) };
    });
    function flask(g, ms) {
      const crack = cl((ms - CRACK0) / (BOOM - CRACK0)), sx = Math.round(Math.sin(ms * 0.11) * crack * crack * 1.4), sy = Math.round(Math.cos(ms * 0.13) * crack * crack * 0.8);
      const cx = FX + sx, cy = BY + sy, ly = liqY(ms) + Math.sin(ms / 160) * 0.5 * (1 + flashAt(ms) * 2), col = liqCol(ms), fl = flashAt(ms), glow = cl((ms - GLOW0) / 600);
      // 뒤쪽 은은한 빛(물이 빛나기 시작하면 강해짐)
      if (fl > 0 || glow > 0) { g.globalCompositeOperation = "lighter"; const a = 0.25 * fl + 0.35 * glow + 0.25 * crack * (0.6 + 0.4 * Math.sin(ms / 70)), gr = g.createRadialGradient(cx, cy, 0, cx, cy, 34 + crack * 14);
        gr.addColorStop(0, rgba(col, a)); gr.addColorStop(1, rgba(col, 0)); g.fillStyle = gr; g.fillRect(cx - 50, cy - 50, 100, 100); g.globalCompositeOperation = "source-over"; }
      // 몸통(삼각) — 안쪽: 물 아래는 물빛(방울 색이 대리석처럼 소용돌이), 위는 유리 속 공기 / 테두리: 유리
      for (let y = SH; y <= BASE + 1; y++) { const w = hw(y);
        for (let x = -Math.ceil(w) - 1; x <= Math.ceil(w) + 1; x++) {
          const X = cx + x, Y = y + sy, ax = Math.abs(x);
          if (y <= BASE && ax < w - 0.6) {
            if (Y >= ly) { const deep = (Y - ly) / 14, sh = x < -w + 4 ? 1.15 : 1 - deep * 0.2; let pc = C0;
              DROPS.forEach((t, i) => { const wv = cl((ms - t - 260) / 420); if (wv > 0) pc = mixc(pc, DC[i], wv * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(x * 0.34 + y * (0.3 + i * 0.22) + ms / (330 + i * 110) + i * 2.1 + Math.sin(y * 0.5 + ms / 700) * 1.6)))); });
              pc = mixc(pc, GOLD, glow * (0.55 + 0.45 * Math.sin(x * 0.3 - y * 0.4 + ms / 160)));
              P(g, rgba(pc.map((v) => Math.min(255, v * sh + glow * 30)), 0.66 + glow * 0.3), X, Y); }
            else P(g, "rgba(200,235,250,.07)", X, Y);
          } else if ((y <= BASE && ax < w + 0.6) || (y === BASE + 1 && ax < w + 0.6)) P(g, x < 0 ? "rgba(225,248,255,.95)" : "rgba(140,200,225,.85)", X, Y);
        } }
      // 수면 반짝 줄
      { const Y = Math.round(ly), w = hw(Y - sy); for (let x = -Math.floor(w) + 2; x <= Math.floor(w) - 2; x++) P(g, rgba(col.map((v) => Math.min(255, v + 70)), 0.9), cx + x, Y); }
      // 목 + 입구 테
      for (let y = NK1 + sy; y < SH + sy; y++) { P(g, "rgba(225,248,255,.9)", cx - NW, y); P(g, "rgba(140,200,225,.85)", cx + NW, y); P(g, "rgba(200,235,250,.07)", cx - NW + 1, y, NW * 2 - 1, 1); P(g, "rgba(255,255,255,.6)", cx - NW + 1, y); }
      P(g, "rgba(200,240,255,.95)", cx - NW - 1, NK1 + sy - 2, NW * 2 + 3, 1); P(g, "rgba(230,250,255,.9)", cx - NW - 1, NK1 + sy - 1, NW * 2 + 3, 1); P(g, "rgba(120,180,210,.9)", cx - NW - 1, NK1 + sy, NW * 2 + 3, 1);
      // 유리 반사: 왼쪽 벽을 따라 긴 빛줄기 + 오른쪽 아래 작은 반짝
      for (let y = SH + 3; y < BASE - 4; y++) { const w = hw(y); P(g, `rgba(255,255,255,${y < SH + 10 ? 0.45 : 0.75})`, cx - w + 2.5, y + sy); }
      P(g, "rgba(255,255,255,.7)", cx + hw(BASE - 5) - 4, BASE - 5 + sy, 1, 2); P(g, "rgba(255,255,255,.45)", cx + hw(BASE - 8) - 3, BASE - 8 + sy);
      // 눈금(mL)
      for (const [y, L] of [[64, 4], [70, 3], [76, 4], [82, 3]]) { const x0 = cx + hw(y) - 2 - L; P(g, "rgba(255,255,255,.55)", x0, y + sy, L, 1); if (L === 4) P(g, "rgba(255,255,255,.4)", x0 - 2, y + sy - 1, 1, 2); }
      // 거품: 방울이 떨어질 때·빛날 때 많이
      const lv = Math.min(1, fl * 1.5 + glow + crack);
      for (const [ox, ph, v, i] of BUB) {
        if (i / BUB.length > 0.25 + lv * 0.75) continue;
        const t = ((ms * v) / 30 + ph) % 1, y = BASE - 1 + sy - t * (BASE - 1 + sy - ly), x = cx + ox * (hw(y - sy) - 2) + Math.sin(ms / 200 + i) * 0.6;
        if (inside(x - sx, y - sy, 1.5) && y > ly) P(g, "rgba(255,255,255,.75)", x, y);
      }
      // 씨앗(바닥) → 금빛으로 갈라짐
      const sc = cl((ms - SPR0) / 300);
      const sb = BASE - 3 + sy; P(g, "#5a3a1e", cx - 3, sb, 6, 3); P(g, "#8a5a2e", cx - 2, sb, 3, 1); P(g, "#3a2410", cx - 3, sb + 2, 6, 1); if (sc > 0) P(g, rgba([255, 230, 140], sc), cx, sb - 1, 1, 3);
      // 덩굴(+잎, 끝에 수상자 색 봉오리)
      for (const v of VINES) {
        const u = cl((ms - v.t0) / v.dur), n = Math.floor(v.pts.length * (1 - (1 - u) ** 2)); if (n <= 0) continue;
        for (let i = 0; i < n; i++) { const [x, y] = v.pts[i]; P(g, i % 3 ? "#3f9a44" : "#2f7a34", x + sx, y + sy); if (i % 9 === 4 && i < n - 2) P(g, "#8ad86a", x + sx + (i % 18 === 4 ? -1 : 1), y + sy - 1); }
        if (v.bud && u >= 1) { const [x, y] = v.pts[n - 1], b = cl((ms - v.t0 - v.dur) / 300); P(g, rgba(v.bud, 1), x + sx - (b > 0.5 ? 1 : 0), y + sy - 1, b > 0.5 ? 3 : 2, 2); P(g, "#fff8e0", x + sx, y + sy - 1); }
      }
      // 금(점점 늘어남)
      for (const c of CRACKS) { const k = cl((ms - c.t0) / 220); if (k <= 0) continue; const n = Math.ceil(c.pts.length * k); for (let i = 0; i < n; i++) P(g, "rgba(255,255,255,.95)", c.pts[i][0] + sx, c.pts[i][1] + sy); }
    }
    // 스포이트: 위에서 내려와 → 고무를 눌러 방울을 맺어 떨어뜨림(셋) → 올라감
    function pipette(g, ms) {
      if (ms < PIP0 || ms > PIPOUT + 700) return;
      const tip = ms < PIPOUT ? lerp(-6, NK1 - 4, ease((ms - PIP0) / 550)) : lerp(NK1 - 4, -30, ease((ms - PIPOUT) / 600)); // 입구 바로 위
      let sq = 0; for (const t of DROPS) { const e = ms - t + 260; if (e > 0 && e < 360) sq = Math.max(sq, Math.sin((e / 360) * Math.PI)); }
      P(g, "rgba(200,235,250,.35)", FX - 1, tip - 22, 3, 22); P(g, "rgba(230,250,255,.9)", FX - 1, tip - 22, 1, 22); P(g, "rgba(150,200,220,.9)", FX + 1, tip - 22, 1, 22);
      P(g, "rgba(230,250,255,.9)", FX, tip, 1, 1);
      const bw = Math.round(7 - sq * 2); P(g, "#c0303a", FX - Math.floor(bw / 2), tip - 31, bw, 9); P(g, "#e8505a", FX - Math.floor(bw / 2), tip - 31, 2, 8); P(g, "#80202a", FX - 2, tip - 23, 5, 1);
      // 방울: 맺힘 → 떨어짐 → 물에 닿음
      DROPS.forEach((t, i) => {
        const c = DC[i], form = (ms - t + 260) / 260, fall = (ms - t) / 280;
        if (form > 0 && form < 1) { P(g, rgba(c, 1), FX, tip + 1, 1, 1 + Math.round(form)); }
        if (fall > 0 && fall < 1) { const y = lerp(tip + 2, liqY(ms), fall * fall); P(g, rgba(c, 1), FX, y, 1, 2); P(g, "rgba(255,255,255,.9)", FX, y, 1, 1);
          g.globalCompositeOperation = "lighter"; const gl = g.createRadialGradient(FX, y, 0, FX, y, 6); gl.addColorStop(0, rgba(c, 0.6)); gl.addColorStop(1, rgba(c, 0)); g.fillStyle = gl; g.fillRect(FX - 6, y - 6, 12, 12); g.globalCompositeOperation = "source-over"; }
        const sp = (ms - t - 280) / 360; // 튀는 물
        if (sp > 0 && sp < 1) for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k - 2) * 0.5, r = sp * 5; P(g, rgba(c, 1 - sp), FX + Math.cos(a) * r, liqY(ms) + Math.sin(a) * r * 1.3 + sp * sp * 4); }
      });
    }
    // ── 쨍! 유리 조각·물방울 ──
    const SHARDS = Array.from({ length: 60 }, (_, k) => {
      const onNeck = k > 52, y = onNeck ? lerp(NK1, SH, rnd()) : lerp(SH, BASE, Math.sqrt(rnd())), x = FX + (rnd() < 0.5 ? -1 : 1) * hw(y) * (0.6 + rnd() * 0.4);
      const a = Math.atan2(y - BY, x - FX) + (rnd() - 0.5) * 0.5, sp = 0.05 + rnd() * 0.11; return { x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 0.06, rot: rnd() * 6, vr: (rnd() - 0.5) * 0.03, L: 2 + Math.floor(rnd() * 3) };
    });
    const SPLASH = Array.from({ length: 26 }, () => { const a = -Math.PI / 2 + (rnd() - 0.5) * 2.6, sp = 0.04 + rnd() * 0.08; return { vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, c: DC[Math.floor(rnd() * 3)] }; });
    function shatter(g, ms) {
      const t = ms - BOOM; if (t < 0 || t > 1500) return;
      const G = 0.00016;
      for (const s of SHARDS) {
        const x = s.x + s.vx * t, y = s.y + s.vy * t + G * t * t; if (y > H + 4) continue;
        const a = s.rot + s.vr * t, al = 1 - t / 1500, dx = Math.cos(a), dy = Math.sin(a);
        for (let i = 0; i < s.L; i++) P(g, i === 0 ? rgba([255, 255, 255], al) : rgba([170, 225, 245], al * 0.85), x + dx * i, y + dy * i);
        if (Math.floor(t / 60 + s.rot * 3) % 5 === 0) P(g, rgba([255, 255, 255], al), x + 1, y - 1); // 반짝
      }
      for (const s of SPLASH) { const x = FX + s.vx * t, y = BY + s.vy * t + G * t * t; if (t < 900) P(g, rgba(s.c, 1 - t / 900), x, y, 2, 1); }
    }
    function boomFlash(g, ms) {
      const t = ms - BOOM; if (t < -120 || t > 500) return;
      g.globalCompositeOperation = "lighter";
      const a = t < 0 ? 0.25 * (1 + t / 120) : 0.95 * (1 - t / 500) ** 2, gr = g.createRadialGradient(FX, BY, 0, FX, BY, 140);
      gr.addColorStop(0, `rgba(255,250,230,${a})`); gr.addColorStop(0.4, `rgba(255,236,190,${a * 0.6})`); gr.addColorStop(1, "rgba(255,236,190,0)"); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = "source-over";
    }

    // ── 큰 꽃: 깨진 플라스크에서 솟아 카메라 쪽으로 화면을 덮고 → 물러나 온실 자리에 ──
    const BIG = [
      [16, 14, 3.2, 40, 62, 0.5, 1, 140], [70, 8, 3.0, 66, 66, 0.4, 4, 220], [126, 10, 3.1, 126, 65, 0.42, 2, 160], [182, 16, 3.3, 152, 60, 0.55, 3, 260],
      [40, 52, 3.4, 12, 76, 1.5, 5, 300], [152, 52, 3.4, 182, 74, 1.6, 1, 340], [10, 96, 3.3, -2, 102, 2.1, 3, 380], [64, 100, 3.2, 30, 100, 1.3, 2, 420],
      [124, 98, 3.2, 164, 102, 1.3, 4, 400], [184, 94, 3.3, 196, 102, 2.2, 0, 360], [96, 50, 3.8, FX, 64, 0.34, 0, 80],
    ].map(([cx, cy, cs, sx, sy, ss, pi, dl], i) => ({ cx, cy, cs, sx, sy, ss, pi, t0: BOOM - 60 + dl, ph: i * 1.7, bx: FX + (rnd() - 0.5) * 16, by: BY + (rnd() - 0.5) * 14 }));
    const lgl = (a, b, t) => Math.exp(lerp(Math.log(a), Math.log(b), t));
    const io = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
    function bigAt(f, ms) {
      if (ms < SET0) { const u = (ms - f.t0) / GD; if (u <= 0) return null; const e = io(Math.min(1, u)); return [lerp(f.bx, f.cx, e), lerp(f.by, f.cy, e), lgl(0.06, f.cs, e)]; }
      const e = io((ms - SET0) / SETD), sw = Math.sin(ms / 1100 + f.ph) * 0.8 * Math.sqrt(f.ss) * ease((ms - SET0 - SETD * 0.7) / 500);
      return [lerp(f.cx, f.sx, e) + sw, lerp(f.cy, f.sy, e), lgl(f.cs, f.ss, e)];
    }
    function drawBigs(g, ms, heroes) {
      const L = []; for (const f of BIG) { const st = bigAt(f, ms); if (st) L.push([st, f]); }
      L.sort((a, b) => a[0][2] - b[0][2]);
      let hd = !heroes;
      for (const [[x, y, S], f] of L) {
        if (!hd && S > 1.1) { drawHeroes(g, ms); hd = true; }
        drawFlower(g, x, y, S, f.pi);
        if (ms < COV && S < 2.4) for (let k = 0; k < 3; k++) { const a = ms / 260 + k * 2.09 + f.ph, rr = S * 15 + 2; g.fillStyle = `rgba(255,240,170,${(0.55 + 0.45 * Math.sin(ms / 90 + k)) * Math.min(1, S * 3)})`; g.fillRect(Math.round(x + Math.cos(a) * rr), Math.round(y + Math.sin(a) * rr * 0.8), 1, 1); }
      }
      if (!hd) drawHeroes(g, ms);
    }
    // ── 수상자 꽃(방울 색 그대로: 분홍·보라·노랑) ──
    const POPGAP = 430, HPAL = [0, 4, 1, 5, 3, 2];
    const heroY = (x) => 51 + Math.min(4, Math.abs(x - FX) / 9);
    let HEROES = [];
    function drawHeroes(g, ms) {
      for (const h of HEROES) {
        const t = ms - h.t0; if (t <= 0) continue;
        const base = h.gy - 1, top = Math.round(h.hy) + 3, gu = 1 - (1 - Math.min(1, t / 420)) ** 3, len = Math.round((base - top) * gu);
        const sway = t > 1300 ? Math.sin(ms / 1100 + h.k * 1.3) * 0.7 : 0;
        for (let j = 0; j <= len; j++) { const f = j / Math.max(1, base - top), x = h.x + Math.round(sway * f * f); P(g, "#3f8f3c", x, base - j); P(g, "#6cc04a", x + 1, base - j); }
        for (const [fy, sd] of [[0.3, -1], [0.55, 1]]) {
          const ly = base - Math.round((base - top) * fy), lu = ease((len - (base - ly)) / 5); if (lu <= 0) continue;
          const L = Math.round(2 + 6 * lu * h.S);
          for (let k = 1; k <= L; k++) { const yy = ly - Math.round(Math.sin((k / L) * 3.1) * 1.6) - Math.round(k * 0.35); P(g, k < L * 0.5 ? "#4ea442" : "#86d25e", h.x + (sd > 0 ? 1 : 0) + sd * k, yy); if (k > 1 && k < L) P(g, "#3f8f3c", h.x + (sd > 0 ? 1 : 0) + sd * k, yy + 1); }
        }
        if (gu < 1) continue;
        const hx = h.x + Math.round(sway), bu = (t - 420) / 140, ou = (t - 560) / 440;
        if (ou <= 0) { const sh = Math.round(Math.sin(t / 30) * (bu > 0.5 ? 1 : 0)), pc = PALS[h.pi]; P(g, "#3f8f3c", hx - 1, h.hy + 1, 3, 2); P(g, pc[2], hx - 1 + sh, h.hy - 2, 3, 3); P(g, pc[1], hx + sh, h.hy - 3, 1, 2); P(g, pc[4], hx + 1 + sh, h.hy - 1); continue; }
        const pop = Math.max(0, Math.sin(Math.min(1, Math.max(0, (ms - h.pt0) / 320)) * Math.PI));
        const S = Math.max(0.06, h.S * backOut(Math.min(1, ou)) * (1 + 0.1 * pop)), sp = sprite(S, h.pi), hh = Math.min(sp.cv.height, sp.oy * 2 + 1);
        g.drawImage(sp.cv, 0, 0, sp.cv.width, hh, Math.round(hx - sp.ox), Math.round(h.hy - sp.oy), sp.cv.width, hh);
        if (ou < 1.6) { g.globalCompositeOperation = "lighter"; const a = 0.55 * (1 - Math.min(1, ou / 1.6)), gl = g.createRadialGradient(hx, h.hy, 0, hx, h.hy, 22 * h.S); gl.addColorStop(0, `rgba(255,240,200,${a})`); gl.addColorStop(1, "rgba(255,240,200,0)"); g.fillStyle = gl; g.fillRect(hx - 24, h.hy - 24, 48, 48); g.globalCompositeOperation = "source-over"; }
      }
    }
    function heroBursts(g, ms) {
      for (const h of HEROES) {
        const t = ms - h.t0 - 560; if (t <= 0 || t > 1300) continue;
        const pc = PALS[h.pi];
        for (let k = 0; k < 14; k++) { const a = (k / 14) * 6.283 + h.k, v = 0.035 + ((k * 7) % 5) * 0.008, x = h.x + Math.cos(a) * v * t + Math.sin(t / 120 + k) * 1.5, y = h.hy + Math.sin(a) * v * t * 0.8 + 0.000045 * t * t; g.globalAlpha = Math.max(0, 1 - t / 1300); P(g, k % 3 ? pc[2] : pc[1], x, y, k % 2 ? 2 : 1, 1); }
        g.globalAlpha = 1;
        const u = t / 500; if (u < 1) { g.strokeStyle = `rgba(255,236,170,${(1 - u) * 0.8})`; g.lineWidth = 1; g.beginPath(); g.ellipse(h.x, h.hy, 4 + u * 20 * h.S, (4 + u * 20 * h.S) * 0.8, 0, 0, 6.283); g.stroke(); }
      }
    }

      // ── 들판: 하늘·구름 → 언덕 → 겹꽃 들판(멀수록 작게) → 큰 꽃 11송이 ──
      const farR = Array.from({ length: W }, (_, x) => Math.round(66 + 2.6 * Math.sin(x * 0.05 + 0.4) + 1.8 * Math.sin(x * 0.13 + 1.3)));
      const nearR = Array.from({ length: W }, (_, x) => Math.round(77 + 2.2 * Math.sin(x * 0.07 + 2.2) + 1.3 * Math.sin(x * 0.19)));
      const FIELD = [];
      for (let i = 0; i < 260; i++) {
        const x = -4 + rnd() * (W + 8), xi = Math.max(0, Math.min(W - 1, Math.round(x))), y = farR[xi] + 2 + rnd() * (H - farR[xi]), S = 0.14 + ((y - 64) / 44) * 0.55 + rnd() * 0.06;
        if (x > 48 && x < 144 && y > 80) continue; // 수상자·이름표 자리는 비운다
        FIELD.push([x, y, S, Math.floor(rnd() * PALS.length)]);
      }
      FIELD.sort((a, b) => a[1] - b[1]);
      const TUFT = Array.from({ length: 140 }, () => { const x = Math.floor(rnd() * W); return [x, nearR[x] + 3 + Math.floor(rnd() * (H - nearR[x] - 4))]; });
      const CLOUDS = [[24, 41, 1], [104, 35, 0.85], [158, 46, 1.1]];
      const BUTTER = [[30, 76, 0, "#fff6d8"], [164, 72, 2.1, "#ffd84a"], [58, 64, 4.2, "#ffb0cc"], [136, 60, 1.3, "#c8e8ff"]];
      const PETALS = Array.from({ length: 48 }, () => [rnd() * W, rnd() * H, 0.5 + rnd() * 0.7, rnd() * 6, rnd() < 0.6 ? 0 : 2]);
      const [grainC, gcx] = mk(); // 그림책 종이 결
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const r = rnd(); if (r < 0.05) { gcx.fillStyle = "rgba(110,80,40,.05)"; gcx.fillRect(x, y, 1, 1); } else if (r > 0.95) { gcx.fillStyle = "rgba(255,255,255,.06)"; gcx.fillRect(x, y, 1, 1); } }
      function cloud(g, x, y, s) {
        const B = [[0, 0, 5], [6, -3, 6], [13, -1, 5], [7, 2, 5], [-5, 2, 3.5], [18, 2, 3.5]];
        for (const [col, oy] of [["#d6e6f6", 1.5], ["#ffffff", 0]]) for (const [dx, dy, r] of B) { const R = r * s; for (let yy = -Math.floor(R); yy <= R; yy++) { const w = Math.sqrt(Math.max(0, R * R - yy * yy)); if (w >= 0.5) P(g, col, x + dx * s - w, y + dy * s + yy + oy, Math.round(w * 2), 1); } }
      }
      let meadC = null;
      function buildMeadow() {
        let m; [meadC, m] = mk();
        for (let x = 0; x < W; x++) { P(m, "#a8d69c", x, farR[x], 1, H - farR[x]); P(m, "#ccecb4", x, farR[x]); }
        for (let x = 0; x < W; x++) { P(m, "#7cc46a", x, nearR[x], 1, H - nearR[x]); P(m, "#a8de86", x, nearR[x]); }
        const fg = m.createLinearGradient(0, 80, 0, H); fg.addColorStop(0, "rgba(40,110,50,0)"); fg.addColorStop(1, "rgba(40,110,50,.32)"); m.fillStyle = fg; m.fillRect(0, 80, W, H - 80);
        m.fillStyle = "#5aa84e"; for (const [x, y] of TUFT) { m.fillRect(x, y, 1, 1); m.fillRect(x + 2, y, 1, 1); m.fillRect(x + 1, y - 1, 1, 1); }
        for (const [x, y, S, pi] of FIELD) { if (S < 0.3) { P(m, "#3f8f3c", x, y + 1, 1, 3); bloom(m, x, y, 1.2 + S * 5, FL[pi], 1); } else drawFlower(m, x, y, S, pi); } // 아주 먼 꽃은 작은 다섯잎 꽃으로
      }
      function world(g, ms, noBig) {
        const sk = g.createLinearGradient(0, 0, 0, 78); sk.addColorStop(0, "#6aa4e4"); sk.addColorStop(0.55, "#bfe0f6"); sk.addColorStop(1, "#ffe6d2"); g.fillStyle = sk; g.fillRect(0, 0, W, H);
        g.globalCompositeOperation = "lighter";
        const hg = g.createRadialGradient(FX, FY, 0, FX, FY, 60); hg.addColorStop(0, "rgba(255,236,196,.5)"); hg.addColorStop(1, "rgba(255,236,196,0)"); g.fillStyle = hg; g.fillRect(0, 0, W, H);
        g.globalCompositeOperation = "source-over";
        for (const [x0, y, s] of CLOUDS) cloud(g, ((x0 + 25 + ms * 0.0025 * s) % (W + 50)) - 25, y, s); // 천천히 흘러 화면 밖으로 나가면 반대편에서 다시
        if (!meadC) buildMeadow();
        g.drawImage(meadC, 0, 0);
        if (!noBig) drawBigs(g, ms, true);
        for (const [bx, by, ph, c] of BUTTER) { // 나비 넷
          const x = Math.round(bx + Math.sin(ms / 1500 + ph) * 12), y = Math.round(by + Math.sin(ms / 640 + ph * 2) * 4);
          P(g, "#5a3a2a", x, y - 1, 1, 2);
          if (Math.floor(ms / 110 + ph * 5) % 2) { P(g, c, x - 2, y - 3, 2, 2); P(g, c, x + 1, y - 3, 2, 2); } else { P(g, c, x - 2, y - 1, 2, 1); P(g, c, x + 1, y - 1, 2, 1); }
        }
        g.drawImage(grainC, 0, 0);
      }
      // 꽃이 화면을 다 덮는 순간: 가운데서 따뜻한 빛이 번졌다 걷힌다
      function coverGlow(g, ms) {
        const u = (ms - COV + 320) / 700; if (u <= 0 || u >= 1) return;
        g.globalCompositeOperation = "lighter"; const a = 0.38 * Math.sin(u * Math.PI), gl = g.createRadialGradient(FX, 54, 0, FX, 54, 120);
        gl.addColorStop(0, `rgba(255,246,220,${a})`); gl.addColorStop(1, "rgba(255,246,220,0)"); g.fillStyle = gl; g.fillRect(0, 0, W, H); g.globalCompositeOperation = "source-over";
      }
    // ── 실험실 장면(깨지기 전까지) ──
    const MOTES = Array.from({ length: 24 }, () => [rnd() * W, rnd() * H, 0.4 + rnd(), rnd() * 6]);
    function lab(g, ms) {
      g.drawImage(labC, 0, 0);
      const k = lampK(ms);
      // 어둠: 조명이 켜지기 전엔 깜깜(벽은 거의 안 보임) → 켜지면 플라스크 둘레만 밝다
      g.fillStyle = `rgba(2,4,10,${lerp(0.78, 0.38, k)})`; g.fillRect(0, 0, W, H);
      lamp(g, k);
      if (ms < BOOM) { flask(g, ms); pipette(g, ms); }
      else { for (let i = 0; i < 9; i++) P(g, "rgba(170,225,245,.75)", FX - 20 + i * 5 + (i % 3), DESK - 1 - (i % 2), 2 + (i % 2), 1); } // 책상에 남은 유리 부스러기
      // 조명 속 먼지
      if (k > 0) { g.globalCompositeOperation = "lighter"; for (const [x0, y0, v, ph] of MOTES) { const x = (x0 + ms * 0.004 * v) % W, y = (y0 + Math.sin(ms / 1700 + ph) * 5) % H, near = Math.max(0, 1 - Math.hypot(x - 110, y - 66) / 60), a = near * k * (0.4 + 0.4 * Math.sin(ms / 400 + ph * 3)); if (a > 0.03) { g.fillStyle = `rgba(255,240,200,${a.toFixed(3)})`; g.fillRect(Math.round(x), Math.round(y), 1, 1); } } g.globalCompositeOperation = "source-over"; }
    }
    // 스프라이트 미리 그리기
    const WARM = [];
    { const seen = new Set(), add = (S, pi) => { const k = pi * 1000 + qS(S); if (!seen.has(k)) { seen.add(k); WARM.push([S, pi]); } };
      for (let i = 0; i <= 100; i++) for (const f of BIG) add(lgl(0.06, f.cs, io(i / 100)), f.pi);
      for (let i = 0; i <= 100; i++) for (const f of BIG) add(lgl(f.cs, f.ss, io(i / 100)), f.pi); }
    let warmI = 0;
    const warm = () => { const t = Date.now(); while (warmI < WARM.length && Date.now() - t < 3) sprite(...WARM[warmI++]); if (warmI >= WARM.length && !meadC) buildMeadow(); };

    return {
      cast: { ground: GY, at: CAST, walk: 900, from: "sides", origin: { x: FX, y: FY }, popGap: POPGAP,
        originOf: (x) => ({ x, y: heroY(x) }),
        onSlots: (sl) => {
          const xs = sl.filter((q) => !q.back).map((q) => q.x).sort((a, b) => a - b), gap = xs.length > 1 ? Math.min(...xs.slice(1).map((x, i) => x - xs[i])) : 40, S = Math.max(0.5, Math.min(0.9, gap / 30));
          HEROES = [...sl].sort((a, b) => a.x - b.x).map((q, k) => ({ k, x: q.x, gy: GY + q.y, hy: heroY(q.x) + (q.back ? -4 : 0), S: q.back ? S * 0.85 : S, pi: HPAL[k % HPAL.length], t0: CAST + q.delay - 1000, pt0: CAST + q.delay }));
          for (const h of HEROES) for (let i = 0; i <= 24; i++) WARM.push([Math.max(0.06, h.S * backOut(i / 24)), h.pi]);
        } },
      title: { color: "#f2fbff", shadow: "#0a1c2c", glow: "#7ad0ff88" },
      back(g, ms) {
        if (ms > 500 && ms < BOOM) warm();
        if (ms < COV - 250) { lab(g, ms); drawBigs(g, ms); shatter(g, ms); boomFlash(g, ms); return; }
        if (ms < COV + 50) { lab(g, ms); g.globalAlpha = ease((ms - COV + 250) / 300); world(g, ms, true); g.globalAlpha = 1; drawBigs(g, ms); coverGlow(g, ms); return; }
        world(g, ms); coverGlow(g, ms);
      },
      front(g, ms) {
        heroBursts(g, ms);
        const a = ease((ms - SET0 - 200) / 600); if (a <= 0) return;
        for (const [x0, y0, v, ph, k] of PETALS) { const x = Math.round(((x0 + ms * 0.006 * v) % W) + Math.sin(ms / 500 + ph) * 2), y = Math.round((y0 + ms * 0.009 * v) % H); g.fillStyle = k ? `rgba(255,255,255,${a * 0.9})` : `rgba(255,150,190,${a})`; g.fillRect(x, y, Math.floor(ms / 300 + ph) % 2 ? 2 : 1, 1); }
      },
    };
  },

  // [16 언 땅을 깨우는 햇살] 눈 덮인 언 들판(눈 더미 결·얼어붙은 웅덩이) → 언덕 너머로 낮은 봄 해가 떠올라 햇살이 들판에 닿는다
  // → 얼음·눈에 금이 퍼진다 → 눈이 가운데부터 녹아 젖은 흙 이랑과 물웅덩이가 드러나고 김이 오른다 → 이랑마다 새싹이 흙 둔덕 → 굽은 줄기 → 떡잎 → 본잎 순서로 돋는다
  // → 풀이 번지고 언덕에 나무가 하나씩 솟아 숲이 된다 → 수상자가 새싹처럼 땅에서 솟아오른다(15명)
  //   12/17 수정: 땅(들판)을 화면 아래 1/3로 낮추고, 해를 크게(반지름 13) 키워 두 산 사이 골짜기로 떠오르게 — 타이틀 아래·사람 머리 위에 온전히 보이고 빛살이 굵게 돈다
  thaw() {
    const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
    const GY = 90, HZ = 74, FH = H - HZ, SX = 96, SY = 49, SR = 13, TITLE = 2200; // SY·SR: 다 떠오른 해의 중심 y·반지름
    const sunY = (ms) => lerp(HZ + SR + 4, SY, ease((ms - 300) / 2600)); // 들판 아래(산 뒤)에서 골짜기 위로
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
    const PONDS = [[46, 10, 15, 2.4], [140, 8, 13, 2], [74, 22, 19, 3.3], [152, 21, 15, 3], [108, 14, 10, 1.9], [22, 26, 12, 2.6]]; // 들판 안 [x, y, 반폭, 반높이]
    const PX = (r, g, b) => ((255 << 24) | (Math.min(255, Math.max(0, Math.round(b))) << 16) | (Math.min(255, Math.max(0, Math.round(g))) << 8) | Math.min(255, Math.max(0, Math.round(r)))) >>> 0;
    const sh = (x, y) => noise(x / 9, y / 2.6) * 0.7 + noise(x / 4, y / 1.4) * 0.3; // 눈 더미 높이
    for (let y = 0; y < FH; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, v = (y + 0.5) / FH;
      let p = -9; for (const [px, py, rx, ry] of PONDS) p = Math.max(p, 1 - Math.hypot((x - px) / rx, (y - py) / ry));
      pond[i] = p;
      const d = Math.hypot((x - SX) / 96, (y - FH * 0.46) / (FH * 0.65));
      meltO[i] = Math.max(0, Math.min(1, d * 0.72 + noise(x / 11, y / 4) * 0.34 - 0.06 - (p > 0 ? 0.08 : 0)));
      grassO[i] = noise(x / 7 + 20, y / 3 + 20) * 0.6 + d * 0.4;
      const gs = (sh(x, y) - sh(x, y + 1)) * 9 + (sh(x, y) - sh(x + 1, y)) * 3; // 위가 밝고 아래(그늘)가 푸르다
      const k = Math.max(0, Math.min(1, 0.68 + gs * 0.75)), tn = rnd() < 0.08 ? 10 : 0;
      snowC[i] = PX(lerp(176, 250, k) + tn * 0.4, lerp(194, 252, k) + tn * 0.3, lerp(226, 255, k));
      const z = 1 / (v + 0.13); furrow[i] = v < 0.18 ? -1 : (z * 7) % 1; // 들판이 얕아진 만큼 이랑 수를 줄인다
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
    for (const [px, py, rx] of PONDS) for (let k = 0; k < 3; k++) crack(px, py, rnd() * Math.PI * 2, rx * 1.4 + rnd() * 8, CRK0 + Math.hypot(px - SX, py - FH * 0.46) * 4 + k * 60, true);
    for (let k = 0; k < 10; k++) crack(SX + (rnd() - 0.5) * 110, 6 + rnd() * (FH - 10), rnd() * Math.PI * 2, 18 + rnd() * 16, CRK0 + 120 + k * 50, true);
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
    // 언덕(가까운 능선)과 먼 산: 가운데는 낮은 골짜기(해가 떠오르는 자리), 양옆에 높은 산
    const hillY = (x) => HZ - 5 - 2.4 * Math.sin(x * 0.045 + 0.6) - 1.6 * Math.sin(x * 0.12 + 2.1) + 2.5 * Math.exp(-(((x - SX) / 22) ** 2));
    const FB = HZ - 3, PEAKS = [[12, 15, 26], [50, 19, 30], [96, 4, 34], [142, 20, 30], [181, 14, 24]]; // 먼 산 밑변 y · [가운데 x, 높이, 반폭]
    const farY = (x) => { let best = FB, pk = PEAKS[0]; for (const p of PEAKS) { const y = FB - p[1] * Math.max(0, 1 - Math.abs(x + 0.5 - p[0]) / p[2]); if (y < best) { best = y; pk = p; } } return [best, pk]; };
    // 숲: 능선을 따라 나무가 차례로 솟는다(가운데부터). 해 바로 아래는 비워 둔다
    const trees = [];
    for (let x = 2; x < W; x += 5 + rnd() * 4) {
      if (Math.abs(x - SX) < 19) continue;
      const by = Math.round(hillY(x) + 1 + rnd() * 3), h = Math.round(6 + rnd() * 5 + (by - (HZ - 9)) * 0.5);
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
        // 해: 두 산 사이 골짜기 뒤에서 크게 떠오른다 · 굵은 빛살(긴 것·짧은 것 번갈아)이 천천히 돈다
        const sy = sunY(ms), syr = Math.round(sy), sun = ease((ms - 700) / 1600);
        // 12/17 '살짝 오렌지 빛': 후광·가장자리 번짐·빛줄기 밑동만 주황으로(테두리 선은 넣지 않는다 — 구슬처럼 보이므로)
        const hl = g.createRadialGradient(SX, sy, 0, SX, sy, 64); hl.addColorStop(0, `rgba(255,228,176,${0.6 * sun + 0.2})`); hl.addColorStop(0.35, `rgba(255,198,128,${0.3 * sun + 0.08})`); hl.addColorStop(1, "rgba(255,190,120,0)"); g.fillStyle = hl; g.fillRect(SX - 64, sy - 64, 128, 128);
        if (sun > 0) {
          // 12/17 빛줄기: 가는 침 20개 → 넓어지는 부채꼴 빛기둥 12개(긴 것·짧은 것 번갈아, 숨 쉬듯 길이가 조금씩). 밑동은 주황 → 끝은 연노랑으로 흐려지고 점(디더)으로 끝난다
          const R0 = SR + 1, NR = 12, CELL = (2 * Math.PI) / NR, rot = ms / 12000, ray = [], RM = 46;
          for (let y = -R0 - RM; y <= R0 + RM; y++) for (let x = -R0 - RM; x <= R0 + RM; x++) {
            const r = Math.hypot(x + 0.5, y + 0.5); if (r < R0) continue;
            const a = Math.atan2(y + 0.5, x + 0.5) - rot, k = Math.round(a / CELL), long = !(((k % NR) + NR) & 1);
            const L = (long ? 44 : 26) * sun * (1 + 0.07 * Math.sin(ms / 420 + k * 1.7)), f = (r - R0) / L; if (f > 1) continue;
            const hw = (long ? 0.12 : 0.09) * (1 - f * 0.55) + 0.5 / r; // 각도 반폭: 밖으로 갈수록 넓어지는 부채꼴(끝은 살짝 좁게)
            if (Math.abs(a - k * CELL) > hw) continue;
            if (f > 0.72 && (1 - f) / 0.28 <= BAYER4[((y & 3) << 2) | (x & 3)]) continue; // 끝부분만 점으로 흩어진다
            ray.push(x, y, f);
          }
          for (let i = 0; i < ray.length; i += 3) { const f = ray[i + 2]; g.fillStyle = `rgba(255,${Math.round(180 + 56 * f)},${Math.round(96 + 74 * f)},${(0.7 * Math.pow(1 - f * 0.85, 1.2) * sun).toFixed(3)})`; g.fillRect(SX + ray[i], syr + ray[i + 1], 1, 1); }
          g.globalCompositeOperation = "lighter";
          for (let i = 0; i < ray.length; i += 3) { g.fillStyle = `rgba(255,226,160,${0.32 * (1 - ray[i + 2])})`; g.fillRect(SX + ray[i], syr + ray[i + 1], 1, 1); }
          const ig = g.createRadialGradient(SX, sy, SR - 2, SX, sy, SR + 8); ig.addColorStop(0, `rgba(255,214,150,${0.55 * sun})`); ig.addColorStop(1, "rgba(255,200,130,0)"); g.fillStyle = ig; g.fillRect(SX - SR - 8, sy - SR - 8, SR * 2 + 16, SR * 2 + 16);
        }
        g.globalCompositeOperation = "source-over";
        // 12/17 피드백 '해가 구슬 같다': 왼쪽 위 반짝임·진한 주황 테두리·동심원 단계를 빼고, 거의 흰 원판이 가장자리에서 빛으로 번지게(체크 디더)
        for (let y = -SR - 3; y <= SR + 3; y++) for (let x = -SR - 3; x <= SR + 3; x++) {
          const d = Math.hypot(x + 0.5, y + 0.5) / (SR + 0.3); if (d > 1.2) continue;
          if (d > 1) { if ((x + y) & 1 || d > 1.12 + ((x * 7 + y * 3) & 1) * 0.08) continue; g.fillStyle = `rgba(255,186,96,${0.8 * (1 - (d - 1) / 0.2)})`; } // 가장자리 번짐은 주황
          else g.fillStyle = d < 0.42 || (d < 0.62 && !((x + y) & 1) && d < 0.42 + ((x * 5 + y * 11) % 4) * 0.06) ? "#fffbe2" : "#ffe48a"; // 노랑 한 가지 면 + 가운데만 밝게(경계는 디더, 입체 음영 없이)
          g.fillRect(SX + x, syr + y, 1, 1);
        }
        // 먼 산: 눈 덮인 능선(꼭대기는 끝까지 눈)
        for (let x = 0; x < W; x++) {
          const [fy0, pk] = farY(x), fy = Math.round(fy0), lit = x + 0.5 < pk[0], capY = FB - pk[1] * 0.5 + Math.sin(x * 0.7) * 0.8;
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
        const pg = g.createRadialGradient(SX, HZ + 14, 0, SX, HZ + 14, 70); pg.addColorStop(0, `rgba(255,230,170,${0.24 * lp})`); pg.addColorStop(1, "rgba(255,230,170,0)"); g.fillStyle = pg; g.fillRect(0, HZ, W, FH);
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
        const ri = ease((ms - 2200) / 600) * (1 - 0.5 * ease((ms - 5200) / 1500)), sy = sunY(ms) + SR - 2; // 해 아랫단에서 퍼진다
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
