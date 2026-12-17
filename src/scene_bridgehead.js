// 2026 프로젝트별 공로상 인트로 장면 — bridgehead (SCENES에 합쳐진다, 사용법은 INTRO_TEMPLATE.md)
// 캔버스 192×108. 위쪽 40%는 타이틀이 덮으므로 주인공 소품은 y 45 아래, 가로는 x 40~152 안에 둔다.
//
// [15 교두보를 세운 사람들] 밤, 바다 건너 낯선 땅(AX)에 막 세운 교두보(천막·상륙정·수직갱).
//   땅속 단면: 헤드램프를 쓴 두 대원이 갱도 바닥에서 출발해, 지도에 없던 통로를 회로처럼 뚫고 나간다.
//   지나간 자리마다 흙이 드러나고(안개 걷힘), 통로 바닥에 빛나는 회로선이 깔린다 → 끝의 칩 두 개에 닿으면 불이 들어온다
//   → 빛이 깃대를 타고 올라가 깃발이 오르고, 낯선 언덕의 회로가 켜지며 안개가 걷힌다
//   → 바다 건너 본대(따뜻한 불빛)가 하나둘 켜지고 작은 배들이 출발, 통로엔 본대의 등불 행렬 → 수상자 셋이 낙하산으로 교두보에 착지
const W = 192, H = 108;
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => (t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t));
const cl = (t) => (t < 0 ? 0 : t > 1 ? 1 : t);
const mix = (c1, c2, t) => `rgb(${c1.map((v, i) => Math.round(lerp(v, c2[i], cl(t)))).join(",")})`;
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const bay = (x, y) => BAY[(y & 3) * 4 + (x & 3)];

export const SCENE_BRIDGEHEAD = {
  bridgehead() {
    // GY: 수상자가 서는 땅(교두보 지면) · HZ: 수평선 · SY: 땅속 단면 시작
    const GY = 76, HZ = 62, SY = 77, SHh = H - SY, TITLE = 2200;
    // 시간표(ms): 두 대원 굴착 → 칩 연결 → 빛이 깃대로 → 깃발 · 언덕 회로 · 안개 걷힘 → 본대 불빛·배 → 등불 행렬
    const A0 = 1800, A1 = 4100, B0 = 2000, B1 = 4400, RISE0 = 4400, RISE1 = 4650, FLAG0 = 4650, FLAG1 = 5350, ARMY0 = 4900, MARCH0 = 5300;
    const PX = 138; // 깃대 x(칩 두 개 바로 위)
    let seed = 15; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const C = (r, g, b) => (255 << 24) | (b << 16) | (g << 8) | r;

    // ── 통로 경로(꺾임 45°·직각 = 회로 기판 배선 느낌). 둘 다 수직갱(52,77)에서 시작, 끝은 칩 ──
    const ROUTES = [
      [[52, 77], [52, 87], [78, 87], [83, 92], [104, 92], [109, 87], [133, 87]],
      [[52, 77], [52, 96], [56, 100], [94, 100], [98, 104], [116, 104], [120, 100], [133, 100]],
    ];
    const R = ROUTES.map((pts) => {
      const smp = []; let s = 0;
      for (let k = 0; k < pts.length - 1; k++) {
        const [x0, y0] = pts[k], [x1, y1] = pts[k + 1], len = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(len * 2);
        for (let j = k ? 1 : 0; j <= n; j++) smp.push([lerp(x0, x1, j / n), lerp(y0, y1, j / n), s + (len * j) / n]);
        s += len;
      }
      return { smp, len: s };
    });
    const at = (r, s) => { const m = R[r].smp; let i = 0; while (i < m.length - 1 && m[i + 1][2] < s) i++; const a = m[i], b = m[Math.min(m.length - 1, i + 1)], f = b[2] > a[2] ? cl((s - a[2]) / (b[2] - a[2])) : 0; return [lerp(a[0], b[0], f), lerp(a[1], b[1], f), Math.sign(b[0] - a[0]), Math.sign(b[1] - a[1])]; };
    const P0 = 10; // 처음부터 파여 있는 수직갱(지면 → 바닥 방)
    const prog = (r, ms) => (r === 0 ? lerp(P0, R[0].len, cl((ms - A0) / (A1 - A0))) : lerp(P0, R[1].len, cl((ms - B0) / (B1 - B0))));

    // ── 땅속 단면: 픽셀마다 흙 색(지층·자갈·뿌리) + 각 통로까지 거리/구간 미리 계산 ──
    const N = W * SHh, S = [new Float32Array(N).fill(1e9), new Float32Array(N).fill(1e9)], D = [new Float32Array(N).fill(99), new Float32Array(N).fill(99)];
    const LV = [0, 1, 2, 3].map(() => new Uint32Array(N)), circ = new Uint8Array(N), room = new Uint8Array(N), L0 = new Float32Array(N);
    const F = [0.3, 0.52, 0.78, 1], TINT = [[0, 0, 6], [0, 3, 8], [2, 10, 12], [6, 18, 18]];
    for (let y = 0; y < SHh; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, Y = SY + y;
      const b1 = 82 + Math.round(Math.sin(x * 0.07) * 1.5 + Math.sin(x * 0.19)), b2 = 93 + Math.round(Math.sin(x * 0.05 + 2) * 2), b3 = 102 + Math.round(Math.sin(x * 0.11 + 1) * 1.5);
      let layer = Y < b1 ? 0 : Y < b2 ? 1 : Y < b3 ? 2 : 3;
      for (const b of [b1, b2, b3]) if (Y >= b - 1 && Y <= b && bay(x, Y) > 0.55) layer = Math.max(0, Math.min(3, layer + (Y < b ? 1 : -1)));
      let c = [[96, 70, 48], [78, 58, 44], [62, 48, 54], [46, 38, 56]][layer];
      const ax = cl((x - 66) / 70) * (layer > 0 ? 0.55 : 0.3); c = c.map((v, k) => lerp(v, [40, 58, 72][k], ax)); // 오른쪽(낯선 땅)은 푸른 기운
      if (rnd() < 0.035) c = c.map((v) => v + 26); // 자갈
      if (x < 27 && Y < 81) c = [[70, 74, 70], [84, 88, 80]][(x + Y) & 1]; // 바다 밑 젖은 모래
      if (Y < 80 && rnd() < 0.12 && x > 28) c = [42, 58, 34]; // 풀뿌리
      for (let lv = 0; lv < 4; lv++) LV[lv][i] = C(...c.map((v, k) => Math.min(255, Math.round(v * F[lv] + TINT[lv][k]))));
      L0[i] = x < 46 ? 0.62 : x < 60 ? lerp(0.62, 0.22, (x - 46) / 14) : 0.22; // 교두보 근처는 알던 땅, 그 너머는 깜깜
      if (Math.hypot(x - 52, (Y - 87) * 1.3) <= 3.4) room[i] = 1; // 출발 방
      for (let r = 0; r < 2; r++) { let bd = 99, bs = 1e9; for (const [px, py, ps] of R[r].smp) { const d = Math.hypot(x - px, Y - py); if (d < bd) { bd = d; bs = ps; } } D[r][i] = bd; S[r][i] = bs; }
    }
    // 낯선 땅 속 회로 무늬: 짧은 직각 배선(드러난 흙에만 보인다)
    for (let k = 0; k < 34; k++) {
      let x = 62 + Math.floor(rnd() * 120), y = 2 + Math.floor(rnd() * (SHh - 4)), dir = rnd() < 0.5 ? 0 : 1;
      for (let j = 0; j < 6 + rnd() * 10; j++) { if (x < 0 || x >= W || y < 0 || y >= SHh) break; circ[y * W + x] = 1; if (rnd() < 0.18) dir ^= 1; if (dir) y += rnd() < 0.5 ? 1 : 0; else x++; }
      if (x < W && y < SHh && y >= 0) circ[y * W + x] = 2; // 끝 비아
    }
    const FOG = ["", "rgba(170,182,222,.2)", "rgba(172,184,224,.38)", "rgba(184,194,230,.56)"];
    const img = new ImageData(W, SHh), u32 = new Uint32Array(img.data.buffer);
    const TUN = C(16, 18, 32), TUNR = C(30, 28, 46), TR = C(46, 190, 176), TRF = C(150, 255, 236), TRP = C(230, 255, 250), CIRC = [0, 0, C(46, 128, 120), C(84, 214, 198)], VIA = C(150, 250, 236);

    // ── 낯선 땅 언덕(수평선 위) + 언덕 속 회로(칩이 켜지면 아래에서 위로 불이 들어온다) ──
    const hy = (x) => Math.round(HZ - (15 * Math.exp(-(((x - 166) / 17) ** 2)) + 9 * Math.exp(-(((x - 126) / 13) ** 2)) + 6 * Math.exp(-(((x - 192) / 10) ** 2)) + 3.5 * Math.exp(-(((x - 102) / 7) ** 2))));
    const HY = Array.from({ length: W }, (_, x) => (x < 92 ? HZ : hy(x)));
    const veins = []; let vmax = 1;
    for (let k = 0; k < 14; k++) {
      let x = 104 + k * 6 + Math.floor(rnd() * 4), y = HZ - 1, o = Math.floor(rnd() * 4); if (HZ - HY[Math.min(W - 1, x)] < 7) continue;
      const v0 = veins.length;
      while (y > HY[Math.min(W - 1, x)] + 3 && o < 44) {
        if (rnd() < 0.16) { const dx = rnd() < 0.5 ? -1 : 1; for (let j = 0; j < 2 + rnd() * 2; j++) { const nx = x + dx; if (nx < 92 || nx >= W || y <= HY[nx] + 2) break; x = nx; veins.push([x, y, o++, 0]); } }
        else { y--; veins.push([x, y, o++, 0]); }
      }
      if (veins.length > v0) veins[veins.length - 1][3] = 1; vmax = Math.max(vmax, o);
    }
    // 바다 건너 본대 진영(왼쪽 수평선): 천막 실루엣 + 불빛(처음엔 몇 개, 끝에 다 켜짐)
    const lights = Array.from({ length: 16 }, (_, i) => [2 + Math.floor((i * 37) % 40), 57 + ((i * 3) % 4), rnd(), i < 4 ? 0 : rnd()]);
    const stars = Array.from({ length: 46 }, () => [Math.floor(rnd() * W), Math.floor(rnd() * 56), rnd()]);
    const waves = Array.from({ length: 26 }, () => [rnd() * 110, HZ + 1 + Math.floor(rnd() * 10), rnd()]);
    const tufts = Array.from({ length: 22 }, () => [30 + Math.floor(rnd() * 160), rnd()]);
    const coast = (y) => Math.round(lerp(100, 32, (y - HZ) / (GY - 3 - HZ))); // 해안선: 멀리(위) 오른쪽 → 가까이(아래) 왼쪽

    // 작은 대원(4×5): 헬멧+헤드램프, 팀색 작업복. (x,y)=통로 가운데, 발은 y+2
    function digger(g, x, y, body, step, lamp) {
      x = Math.round(x); y = Math.round(y);
      g.fillStyle = "#ffd23a"; g.fillRect(x - 1, y - 2, 2, 1); g.fillRect(x - 2, y - 1, 3, 1);
      g.fillStyle = lamp ? "#fffbe0" : "#c8a040"; g.fillRect(x + 1, y - 1, 1, 1);
      g.fillStyle = "#f0c090"; g.fillRect(x - 1, y, 2, 1); g.fillStyle = "#2a2030"; g.fillRect(x, y, 1, 1);
      g.fillStyle = body; g.fillRect(x - 2, y + 1, 4, 1);
      g.fillStyle = "#2a2a3a"; if (step) { g.fillRect(x - 2, y + 2, 1, 1); g.fillRect(x + 1, y + 2, 1, 1); } else g.fillRect(x - 1, y + 2, 2, 1);
    }
    // 칩(9×9): 몸통 + 사방 핀, 켜지면 가운데가 맥동
    function chip(g, cx, cy, on, ms) {
      const pin = on ? "#7ff7ea" : "#4a5670";
      g.fillStyle = pin; for (const d of [-2, 0, 2]) { g.fillRect(cx - 4, cy + d, 1, 1); g.fillRect(cx + 4, cy + d, 1, 1); g.fillRect(cx + d, cy - 4, 1, 1); g.fillRect(cx + d, cy + 4, 1, 1); }
      g.fillStyle = on ? "#3a5a78" : "#2a3246"; g.fillRect(cx - 3, cy - 3, 7, 7);
      g.fillStyle = on ? "#1c2c44" : "#161c2a"; g.fillRect(cx - 2, cy - 2, 5, 5);
      const p = on ? 0.5 + 0.5 * Math.sin(ms / 160) : 0;
      g.fillStyle = on ? mix([110, 240, 224], [230, 255, 250], p) : "#2c3850"; g.fillRect(cx - 1, cy - 1, 3, 3);
      g.fillStyle = on ? "#ffffff" : "#3a4660"; g.fillRect(cx - 3, cy - 3, 1, 1);
    }

    return {
      cast: { ground: GY, at: 5000, walk: 1500, from: "sides" },
      title: { color: "#effffb", shadow: "#06142a", glow: "#4fe8d888" },
      back(g, ms) {
        const pA = prog(0, ms), pB = prog(1, ms), P = [pA, pB], done = [ms >= A1, ms >= B1];
        const t2 = ease((ms - FLAG0) / 900), fogA = 1 - ease((ms - RISE0) / 1300), army = ease((ms - ARMY0) / 1000);

        // ── 하늘: 깊은 밤, 낯선 땅 쪽 수평선이 청록빛으로 밝아진다 ──
        const sk = g.createLinearGradient(0, 0, 0, HZ);
        sk.addColorStop(0, mix([6, 10, 30], [10, 20, 48], t2)); sk.addColorStop(0.7, mix([16, 22, 58], [22, 44, 84], t2)); sk.addColorStop(1, mix([30, 38, 86], [44, 104, 128], t2));
        g.fillStyle = sk; g.fillRect(0, 0, W, HZ);
        for (const [x, y, r] of stars) { g.fillStyle = `rgba(240,248,255,${(0.35 + 0.55 * Math.sin(ms / 280 + r * 30)) * (1 - 0.4 * t2 * (x / W))})`; g.fillRect(x, y, 1, 1); }
        g.globalCompositeOperation = "lighter";
        const tg = g.createRadialGradient(160, HZ, 0, 160, HZ, 80); tg.addColorStop(0, `rgba(60,230,210,${0.07 + 0.28 * t2})`); tg.addColorStop(1, "rgba(60,230,210,0)"); g.fillStyle = tg; g.fillRect(80, 0, 112, HZ + 14);
        const wg = g.createRadialGradient(18, 60, 0, 18, 60, 34); wg.addColorStop(0, `rgba(255,170,80,${0.08 + 0.22 * army})`); wg.addColorStop(1, "rgba(255,170,80,0)"); g.fillStyle = wg; g.fillRect(0, 26, 56, 50);
        g.globalCompositeOperation = "source-over";

        // ── 바다 건너 본대 진영(왼쪽 수평선) ──
        g.fillStyle = "#121733"; for (let x = 0; x < 46; x++) { const h = 3 + Math.round(1.5 * Math.sin(x * 0.3) + (x < 40 ? 1 : -1)); g.fillRect(x, HZ - Math.max(1, h), 1, Math.max(1, h)); }
        g.fillStyle = "#1a2044"; for (const tx of [6, 15, 26, 35]) { g.fillRect(tx - 2, HZ - 5, 5, 1); g.fillRect(tx - 1, HZ - 6, 3, 1); g.fillRect(tx, HZ - 7, 1, 1); }
        lights.forEach(([x, y, r, th]) => {
          if (th > army) return;
          const f = 0.6 + 0.4 * Math.sin(ms / 140 + r * 40);
          g.fillStyle = `rgba(255,${190 + Math.round(40 * f)},110,${0.55 + 0.45 * f})`; g.fillRect(x, y, 1, 1);
          if (army > 0.3) { g.fillStyle = `rgba(255,190,100,${0.25 * army * f})`; g.fillRect(x, HZ + 2 + (Math.floor(ms / 200 + r * 9) % 2), 1, 2); } // 물에 비친 불빛
        });

        // ── 바다(왼쪽) · 낯선 땅 들판(오른쪽) — 해안선이 앞으로 갈수록 왼쪽으로 ──
        for (let y = HZ; y < GY - 3; y++) {
          const cx = coast(y), d = (y - HZ) / (GY - 3 - HZ);
          g.fillStyle = mix([28, 40, 92], [14, 22, 56], d); g.fillRect(0, y, cx, 1);
          g.fillStyle = mix([26, 40, 44], [30, 52, 40], d); g.fillRect(cx, y, W - cx, 1);
          g.fillStyle = "#6a6a58"; g.fillRect(coast(y + 1) - 1, y, Math.max(2, cx - coast(y + 1) + 1), 1);
        }
        for (const [x, y, r] of waves) { const xx = Math.round((x + ms * 0.004 * (0.5 + r)) % 110); if (xx < coast(y) - 3) { g.fillStyle = `rgba(150,180,240,${Math.max(0, 0.2 + 0.3 * Math.sin(ms / 420 + r * 12))})`; g.fillRect(xx, y, 2 + Math.round(r * 2), 1); } }
        // 본대의 작은 배들: 불빛을 달고 교두보 쪽으로 출발
        if (ms > ARMY0 + 200) for (const [bx, by, k] of [[10, 64, 0], [3, 67, 1], [18, 69, 2]]) {
          const x = Math.round(Math.min(coast(by) - 8, bx + (ms - ARMY0 - 200 - k * 250) * 0.008)); if (ms - ARMY0 - 200 < k * 250) continue;
          const bob = Math.floor(ms / 300 + k) % 2;
          g.fillStyle = "#2a1c14"; g.fillRect(x - 2, by + bob, 5, 1); g.fillRect(x - 1, by + 1 + bob, 3, 1);
          g.fillStyle = "#3a2a1c"; g.fillRect(x, by - 3 + bob, 1, 3);
          g.fillStyle = "#ffd07a"; g.fillRect(x + 1, by - 3 + bob, 1, 1);
        }

        // ── 낯선 땅 언덕(AX) + 회로 ──
        for (let x = 92; x < W; x++) {
          const top = HY[x]; if (top >= HZ) continue;
          g.fillStyle = "#121a30"; g.fillRect(x, top, 1, HZ - top);
          if (HZ - top < 2) continue;
          g.fillStyle = mix([34, 46, 80], [60, 150, 160], t2); g.fillRect(x, top, 1, 1);
          if (bay(x, top + 1) < 0.5) { g.fillStyle = "#1c2642"; g.fillRect(x, top + 1, 1, 1); }
        }
        const vo = t2 * (vmax + 4);
        for (const [x, y, o, end] of veins) {
          if (o >= vo) { if (bay(x, y) < 0.12) { g.fillStyle = "#24304e"; g.fillRect(x, y, 1, 1); } continue; }
          const pulse = Math.floor(o - ms / 60) % 12 === 0;
          g.fillStyle = pulse ? "#e6fffb" : "#4fe0d0"; g.fillRect(x, y, 1, 1);
          if (end) { g.fillStyle = "#b8fff6"; g.fillRect(x - 1, y - 1, 3, 3); g.fillStyle = "#121a30"; g.fillRect(x, y, 1, 1); }
        }
        // 안개: 낯선 땅을 덮고 있다가 칩이 켜지면 걷힌다(천천히 흐르는 디더 안개)
        if (fogA > 0.01) {
          for (let y = 44; y < GY - 2; y++) {
            const env = Math.sin(((y - 44) / (GY - 46)) * Math.PI);
            for (let x = 84; x < W; x++) {
              const dn = (0.5 + 0.28 * Math.sin(x * 0.09 + ms / 1500 + y * 0.31) + 0.22 * Math.sin(x * 0.21 - ms / 1100 + y * 0.67)) * env * cl((x - 84) / 22) * fogA;
              const lv = Math.floor(dn * 3.6 + (bay(x, y) - 0.5) * 0.7); if (lv <= 0) continue;
              g.fillStyle = FOG[Math.min(3, lv)]; g.fillRect(x, y, 1, 1);
            }
          }
        }

        // ── 앞쪽 지면(교두보): 왼쪽은 물가, 상륙정·천막·보급 상자 하나·수직갱 틀 ──
        g.fillStyle = "#1c3060"; g.fillRect(0, GY - 3, 27, 4);
        g.fillStyle = `rgba(150,190,255,${0.3 + 0.2 * Math.sin(ms / 300)})`; g.fillRect(3 + (Math.floor(ms / 400) % 3), GY - 2, 4, 1); g.fillRect(16 - (Math.floor(ms / 500) % 3), GY, 3, 1);
        g.fillStyle = "#b8a474"; g.fillRect(25, GY - 3, 6, 4); g.fillStyle = "#9a8a60"; g.fillRect(25, GY, 6, 1);
        g.fillStyle = "#2e4a30"; g.fillRect(31, GY - 3, W - 31, 4);
        g.fillStyle = "#4a7446"; g.fillRect(31, GY - 3, W - 31, 1);
        g.fillStyle = "#26402a"; g.fillRect(31, GY - 1, W - 31, 1);
        for (const [x, r] of tufts) { const glint = t2 > 0 && x > 96 && Math.floor(ms / 180 + r * 20) % 7 === 0; g.fillStyle = glint ? "#9ff8ec" : "#5a8a50"; g.fillRect(x, GY - 4, 1, 1); g.fillRect(x + 2, GY - 4, 1, 1); }
        // 상륙정(뱃머리 램프를 모래에 내려놓았다)
        g.fillStyle = "#4a5a52"; g.fillRect(6, GY - 6, 16, 3); g.fillStyle = "#3a4842"; g.fillRect(7, GY - 3, 14, 1);
        g.fillStyle = "#5e7068"; g.fillRect(6, GY - 7, 16, 1);
        g.fillStyle = "#6a7c72"; for (let i = 0; i < 5; i++) g.fillRect(22 + i, GY - 6 + i, 1, 1);
        g.fillStyle = "#ffd07a"; g.fillRect(8, GY - 9, 1, 2); g.fillStyle = "#3a3a3a"; g.fillRect(8, GY - 10, 1, 1);
        // 천막(문틈 불빛)
        for (let r = 0; r < 10; r++) { const hw = Math.round(r * 0.75) + 1; g.fillStyle = "#7a6c40"; g.fillRect(38 - hw, GY - 13 + r, hw, 1); g.fillStyle = "#94844e"; g.fillRect(38, GY - 13 + r, hw, 1); }
        g.fillStyle = "#4a3e22"; g.fillRect(38, GY - 13, 1, 10);
        g.fillStyle = `rgba(255,190,100,${0.75 + 0.25 * Math.sin(ms / 230)})`; for (let r = 0; r < 5; r++) g.fillRect(38 - Math.floor(r / 2), GY - 8 + r, 1 + Math.floor(r / 2), 1);
        // 보급 상자 딱 하나
        g.fillStyle = "#9a6a38"; g.fillRect(43, GY - 6, 5, 5); g.fillStyle = "#6e4a26"; g.fillRect(43, GY - 4, 5, 1); g.fillRect(45, GY - 6, 1, 5);
        // 수직갱 입구 + 나무 틀·도르래
        g.fillStyle = "#0e1020"; g.fillRect(50, GY - 3, 5, 4);
        g.fillStyle = "#7a5a34"; for (let i = 0; i < 8; i++) { g.fillRect(49 + Math.floor(i * 0.4), GY - 3 - i, 1, 1); g.fillRect(55 - Math.floor(i * 0.4), GY - 3 - i, 1, 1); }
        g.fillRect(50, GY - 11, 5, 1); g.fillStyle = "#c8c0a0"; g.fillRect(52, GY - 12, 1, 1); g.fillStyle = "#b8a888"; g.fillRect(52, GY - 10, 1, 7);

        // ── 땅속 단면: 판 자리만 드러나고, 통로 바닥에 회로선 ──
        const lift = 0.5 * ease((ms - RISE0) / 1200); // 다 뚫리면 땅 전체가 조금 밝아진다(지도가 생김)
        for (let y = 0, i = 0; y < SHh; y++) for (let x = 0; x < W; x++, i++) {
          let L = Math.max(L0[i], lift), hollow = room[i], tr = -1, ts = 0;
          for (let r = 0; r < 2; r++) {
            const s = S[r][i]; if (s > P[r]) continue; const d = D[r][i];
            if (d <= 2.3) { hollow = 1; if (d < 0.6 && s <= P[r] - 2) { tr = r; ts = s; } }
            else L = Math.max(L, 1 - (d - 2.3) / 9);
          }
          if (hollow) {
            if (tr < 0) { u32[i] = room[i] && Math.hypot(x - 52, (y + SY - 87) * 1.3) > 2.6 ? TUNR : TUN; continue; }
            const fresh = P[tr] - ts < 6 && !done[tr];
            const pulse = done[tr] && (((ts - (ms - (tr ? B1 : A1)) * 0.06) % 16) + 16) % 16 < 2;
            u32[i] = pulse ? TRP : fresh ? TRF : TR; continue;
          }
          const lv = Math.max(0, Math.min(3, Math.floor(L * 3.99 + (bay(x, y + SY) - 0.5) * 0.9)));
          u32[i] = circ[i] && lv >= 2 ? (circ[i] === 2 ? VIA : CIRC[lv]) : LV[lv][i];
        }
        g.putImageData(img, 0, SY);
        g.fillStyle = "#1e2a1c"; g.fillRect(31, SY, W - 31, 1); g.fillStyle = "#3a3a46"; g.fillRect(0, SY, 31, 1);
        g.fillStyle = "#0e1020"; g.fillRect(50, SY, 5, 1);

        // 칩 두 개 + 칩 사이·깃대로 이어지는 빛
        chip(g, PX, 87, done[0], ms); chip(g, PX, 100, done[1], ms);
        const rise = cl((ms - RISE0) / (RISE1 - RISE0));
        if (rise > 0) {
          const top = Math.round(lerp(96, SY - 1, rise));
          g.fillStyle = "#7ff7ea"; for (let y = 95; y >= top; y--) if (y < 83 || y > 91) g.fillRect(PX, y, 1, 1);
          g.fillStyle = "#e6fffb"; g.fillRect(PX, Math.max(top, SY - 1), 1, 1);
        }

        // 두 대원: 헤드램프를 켜고 흙을 튀기며 전진, 칩에 닿으면 폴짝
        const BODY = ["#4a86ff", "#ff8a3a"];
        for (let r = 0; r < 2; r++) {
          const st = r ? B0 : A0;
          let x, y, dx = 1, dy = 0;
          if (ms < st) { x = r ? 49 : 55; y = 87; }
          else { [x, y, dx, dy] = at(r, Math.max(P0, P[r] - 2)); if (!dx && !dy) dx = 1; }
          const digging = ms >= st && !done[r];
          let hop = 0;
          if (done[r]) { const k = ms - (r ? B1 : A1); hop = Math.floor(ms / 180 + r) % 2; if (k < 900 || Math.floor(ms / 700) % 3 === 0) { g.fillStyle = "#fff6c0"; if (Math.floor(ms / 120) % 2) g.fillRect(Math.round(x) - 1, Math.round(y) - 5 - hop, 1, 1); } }
          digger(g, x, y - hop, BODY[r], digging ? Math.floor(ms / 110) % 2 : 0, true);
          if (digging) { // 흙 튀김
            for (let k = 0; k < 5; k++) { const ph = (ms / 260 + k * 0.21) % 1; g.fillStyle = ["#a07850", "#7a5a40", "#c09a6a"][k % 3]; g.fillRect(Math.round(x + dx * 2 - dx * ph * 6 + (k % 2 ? 1 : -1) * ph * 2 * (dx ? 0 : 1)), Math.round(y - 1 - dy * ph * 6 + ph * ph * 3 - (dx ? Math.sin(ph * Math.PI) * 2 : 0)), 1, 1); }
          }
          // 램프 빛(진행 방향으로 짧은 원뿔)
          g.globalCompositeOperation = "lighter";
          const ux = dy && !dx ? 0 : dx || 1, uy = dy && !dx ? dy : 0, hx = Math.round(x) + 1, hyy = Math.round(y - hop) - 1, Lc = digging ? 7 : 4;
          for (let k = 1; k <= Lc; k++) { const w = Math.floor(k * 0.4); g.fillStyle = `rgba(255,236,170,${(digging ? 0.34 : 0.2) * (1 - k / (Lc + 1))})`; for (let j = -w; j <= w; j++) g.fillRect(hx + ux * k - uy * j, hyy + uy * k + ux * j, 1, 1); }
          g.globalCompositeOperation = "source-over";
        }

        // 본대의 등불 행렬: 통로를 따라 따뜻한 불빛이 줄지어 들어간다
        if (ms > MARCH0) for (let r = 0; r < 2; r++) {
          const L = R[r].len, run = (ms - MARCH0) * 0.028;
          for (let k = 0; k < 14; k++) {
            const s = run - k * 7 - r * 3; if (s < 2) continue; const ss = s % (L + 10); if (ss > L - 9) continue;
            const [x, y] = at(r, ss); g.fillStyle = k % 3 ? "#ffcc66" : "#ffe9a8"; g.fillRect(Math.round(x), Math.round(y) + 1, 1, 1);
          }
        }

        // 빛 번짐: 켜진 칩·통로 끝
        g.globalCompositeOperation = "lighter";
        for (let r = 0; r < 2; r++) {
          const e = r ? B1 : A1, cy = r ? 100 : 87;
          if (ms >= e) {
            const pu = 0.5 + 0.5 * Math.sin(ms / 160 + r);
            const cg = g.createRadialGradient(PX, cy, 0, PX, cy, 14); cg.addColorStop(0, `rgba(90,240,220,${0.3 + 0.15 * pu})`); cg.addColorStop(1, "rgba(90,240,220,0)"); g.fillStyle = cg; g.fillRect(PX - 14, cy - 14, 28, 28);
            const k = (ms - e) / 500; // 연결 순간 퍼지는 고리
            if (k < 1) { g.fillStyle = `rgba(200,255,248,${1 - k})`; const rr = 3 + k * 13; for (let a = 0; a < 28; a++) g.fillRect(Math.round(PX + Math.cos(a / 28 * 6.283) * rr), Math.round(cy + Math.sin(a / 28 * 6.283) * rr * 0.8), 1, 1); }
          }
        }
        g.globalCompositeOperation = "source-over";

        // ── 깃대 + 깃발(빛이 깃대 밑에 닿으면 올라간다) ──
        g.fillStyle = "#5a5a66"; g.fillRect(PX - 2, GY - 2, 5, 2); g.fillStyle = "#3e3e48"; g.fillRect(PX - 1, GY - 3, 3, 1);
        g.fillStyle = "#d8d2c0"; g.fillRect(PX, 48, 1, GY - 48);
        g.fillStyle = "#ffd84a"; g.fillRect(PX, 46, 1, 2); g.fillRect(PX - 1, 47, 3, 1);
        const fr = ease((ms - FLAG0) / (FLAG1 - FLAG0)), fy = Math.round(lerp(GY - 10, 49, fr));
        if (fr > 0 && rise >= 1) { g.globalCompositeOperation = "lighter"; g.fillStyle = `rgba(127,247,234,${0.5 * (1 - fr)})`; g.fillRect(PX, fy, 1, GY - fy); g.globalCompositeOperation = "source-over"; }
        if (fr <= 0) { g.fillStyle = "#c83a2a"; g.fillRect(PX + 1, GY - 9, 2, 6); g.fillStyle = "#ff5a3a"; g.fillRect(PX + 1, GY - 9, 1, 6); g.fillStyle = "#d8d2c0"; g.fillRect(PX + 1, GY - 7, 2, 1); }
        else for (let col = 0; col < 11; col++) {
          const wv = fr > 0 ? Math.round(Math.sin(col * 0.7 - ms / 140) * (col / 10) * 1.2) : 0, hgt = 7 - Math.floor(col / 4);
          const y0 = fy + Math.floor((7 - hgt) / 2) + wv;
          g.fillStyle = col % 3 === 2 ? "#e0442e" : "#ff5a3a"; g.fillRect(PX + 1 + col, y0, 1, hgt);
          g.fillStyle = "#b8321e"; g.fillRect(PX + 1 + col, y0 + hgt - 1, 1, 1);
        }
        // 깃발 무늬: 앞으로 가는 흰 화살촉(›)
        if (fr > 0) { const cx = PX + 4; for (let k = 0; k < 3; k++) { const wv = fr > 0 ? Math.round(Math.sin((4 + k) * 0.7 - ms / 140) * ((4 + k) / 10) * 1.2) : 0; g.fillStyle = "#fff6e0"; g.fillRect(cx + k, fy + 1 + k + wv, 1, 1); g.fillRect(cx + k, fy + 5 - k + wv, 1, 1); } }
        if (fr >= 1) { const k = (ms - FLAG1) / 600; if (k < 1) { g.fillStyle = `rgba(255,246,190,${1 - k})`; for (let a = 0; a < 8; a++) g.fillRect(Math.round(PX + 6 + Math.cos(a * 0.785) * (4 + k * 8)), Math.round(52 + Math.sin(a * 0.785) * (3 + k * 6)), 1, 1); } }
      },
    };
  },
};
