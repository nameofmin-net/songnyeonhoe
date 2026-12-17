// 2026 프로젝트별 공로상 인트로 장면 11~15 (SCENES에 합쳐진다 — 사용법은 INTRO_TEMPLATE.md)
// 엑셀 '유플리트송년회_프로젝트별공로상_문구_20261216_v2' 2026 탭 번호: 11 voyage · 12 happyend · 13 opendoor · 14 storybook · 15 thaw
// 캔버스 192×108. 위쪽 40%는 타이틀이 덮으므로 주인공 소품은 y 45 아래, 가로는 x 40~152 안에 둔다.
const W = 192, H = 108;
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => (t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t));
const mix = (c1, c2, t) => `rgb(${c1.map((v, i) => Math.round(lerp(v, c2[i], t < 0 ? 0 : t > 1 ? 1 : t))).join(",")})`;

export const AWARD_SCENES_2 = {

  // [11 어쩌다 항해사] 밤바다 → 별이 하나씩 이어져 항로가 되고, 가장 큰 배가 그 길을 따라 나아간다 → 수평선이 밝아지고 등대가 비춘다 → 부두로 수상자 입장
  voyage() {
    const GY = 88, SEA = 64, TITLE = 2200, SAIL = 3000;
    let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const stars = Array.from({ length: 70 }, () => [Math.floor(rnd() * W), Math.floor(rnd() * (SEA - 6)), rnd()]);
    const route = [[24, 54], [46, 47], [70, 51], [94, 43], [118, 48], [142, 42], [166, 49]];
    const waves = Array.from({ length: 60 }, () => [rnd() * W, SEA + 3 + Math.floor(rnd() * (GY - SEA - 4)), rnd()]);
    const dots = (g, x0, y0, x1, y1, q) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)); for (let i = 0; i <= n * q; i += 2) g.fillRect(Math.round(lerp(x0, x1, i / n)), Math.round(lerp(y0, y1, i / n)), 1, 1); };
    let t = 0;
    function ship(g, cx, wl, ms) {
      // 돛대·돛(가운데가 부푼 모양), 밤엔 푸르스름 → 동틀 녘엔 크림색
      const sail = mix([150, 160, 205], [255, 238, 214], t), shade = mix([110, 118, 170], [214, 196, 170], t);
      for (const [mx, mh] of [[cx - 13, 22], [cx + 2, 27], [cx + 16, 20]]) {
        g.fillStyle = "#2a1a10"; g.fillRect(mx, wl - 8 - mh, 1, mh);
        for (const [s0, s1] of [[0.12, 0.48], [0.55, 0.9]]) {
          const y0 = Math.round(wl - 8 - mh + mh * s0), y1 = Math.round(wl - 8 - mh + mh * s1);
          for (let y = y0; y <= y1; y++) { const f = (y - y0) / Math.max(1, y1 - y0), w = Math.round(5 + Math.sin(f * Math.PI) * 1 + f * 1.5); g.fillStyle = sail; g.fillRect(mx - w, y, w * 2 + 1, 1); g.fillStyle = shade; g.fillRect(mx + w - 1, y, 2, 1); }
          g.fillStyle = "#2a1a10"; g.fillRect(mx - 7, y0 - 1, 15, 1);
        }
      }
      const fx = cx + 2, fy = wl - 8 - 27, fw = Math.floor(ms / 160) % 2;
      g.fillStyle = "#e8483a"; g.fillRect(fx + 1, fy, 4, 2); g.fillRect(fx + 5, fy + fw, 1, 1);
      // 뱃머리 기움돛대
      g.fillStyle = "#2a1a10"; for (let i = 0; i < 11; i++) g.fillRect(cx + 31 + i, wl - 8 - Math.round(i * 0.45), 1, 1);
      // 선미 누각
      g.fillStyle = "#5a3420"; g.fillRect(cx - 30, wl - 12, 13, 4); g.fillStyle = "#ffd27a"; for (let x = cx - 28; x < cx - 18; x += 3) g.fillRect(x, wl - 11, 1, 2);
      // 선체: 위는 난간 띠, 가운데 금줄, 아래 창문 불빛
      for (let r = 0; r < 9; r++) {
        const l = Math.round(cx - 30 + r * 1.2), rr = Math.round(cx + 32 - r * 2.4);
        g.fillStyle = r < 2 ? "#7a4a2a" : r === 3 ? "#c8963a" : "#3e2416"; g.fillRect(l, wl - 8 + r, rr - l, 1);
      }
      g.fillStyle = "#ffd27a"; for (let x = cx - 24; x < cx + 22; x += 6) g.fillRect(x, wl - 3, 2, 1);
      // 물보라 꼬리
      for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(220,235,255,${0.55 - i * 0.035})`; g.fillRect(cx - 28 - i * 3 - (Math.floor(ms / 120 + i) % 2), wl + (i % 2), 2, 1); }
    }
    return {
      cast: { ground: GY, at: TITLE + SAIL + 700 - 2000, walk: 1500, from: "sides" },
      title: { color: "#fff6dc", shadow: "#0a1030", glow: "#ffd84a88" },
      back(g, ms) {
        t = ease((ms - TITLE) / SAIL);
        // 하늘: 깊은 밤 → 수평선부터 동이 튼다
        const sk = g.createLinearGradient(0, 0, 0, SEA);
        sk.addColorStop(0, mix([6, 10, 32], [24, 30, 78], t)); sk.addColorStop(0.65, mix([18, 22, 60], [76, 62, 128], t)); sk.addColorStop(1, mix([34, 38, 88], [255, 164, 120], t));
        g.fillStyle = sk; g.fillRect(0, 0, W, SEA);
        for (const [x, y, r] of stars) { g.fillStyle = `rgba(255,248,220,${(0.45 + 0.55 * Math.sin(ms / 260 + r * 20)) * (1 - t * 0.6 * (y / SEA))})`; g.fillRect(x, y, 1, 1); }
        // 별이 하나씩 이어져 항로가 된다
        const p = Math.max(0, Math.min(1, (ms - TITLE + 300) / (SAIL * 0.85))) * (route.length - 1);
        g.fillStyle = "#ffd84a";
        for (let i = 0; i < route.length - 1; i++) { const q = Math.min(1, p - i); if (q <= 0) break; dots(g, ...route[i], ...route[i + 1], q); }
        route.forEach(([x, y], i) => {
          const on = p >= i - 0.02, tw = on ? 1 + (Math.floor(ms / 220 + i) % 2) : 0;
          g.fillStyle = on ? "#fff6c0" : "#aab4e8"; g.fillRect(x, y, 1, 1);
          if (on) { g.fillStyle = "#ffd84a"; g.fillRect(x - tw, y, 1, 1); g.fillRect(x + tw, y, 1, 1); g.fillRect(x, y - tw, 1, 1); g.fillRect(x, y + tw, 1, 1); }
        });
        // 등대(오른쪽 바위섬): 불빛이 왼쪽 바다를 쓸고 지나간다
        const LX = 160, LT = 40;
        g.fillStyle = "#1e1a30"; g.fillRect(LX - 9, SEA - 3, 19, 4); g.fillRect(LX - 6, SEA - 5, 13, 2);
        for (let y = LT; y < SEA - 5; y++) { const w = 2 + Math.round((y - LT) / 12); g.fillStyle = Math.floor((y - LT) / 4) % 2 ? "#e8e4f0" : "#c8323a"; g.fillRect(LX - w, y, w * 2 + 1, 1); }
        g.fillStyle = "#2a2440"; g.fillRect(LX - 3, LT - 1, 7, 1); g.fillRect(LX - 2, LT - 7, 5, 1);
        const lampOn = Math.floor(ms / 500) % 2 || t > 0.3;
        g.fillStyle = lampOn ? "#fff2a0" : "#806a40"; g.fillRect(LX - 2, LT - 6, 5, 5);
        g.globalCompositeOperation = "lighter";
        const ang = Math.PI + 0.12 + Math.sin(ms / 1100) * 0.35, sp = 0.07, L = 150;
        g.fillStyle = `rgba(255,236,170,${0.10 + 0.12 * t})`; g.beginPath(); g.moveTo(LX, LT - 4); g.lineTo(LX + Math.cos(ang - sp) * L, LT - 4 + Math.sin(ang - sp) * L); g.lineTo(LX + Math.cos(ang + sp) * L, LT - 4 + Math.sin(ang + sp) * L); g.closePath(); g.fill();
        const hl = g.createRadialGradient(LX, LT - 4, 0, LX, LT - 4, 14); hl.addColorStop(0, "rgba(255,236,170,.5)"); hl.addColorStop(1, "rgba(255,236,170,0)"); g.fillStyle = hl; g.fillRect(LX - 14, LT - 18, 28, 28);
        g.globalCompositeOperation = "source-over";
        // 바다
        const sea = g.createLinearGradient(0, SEA, 0, GY); sea.addColorStop(0, mix([26, 34, 80], [120, 96, 140], t)); sea.addColorStop(1, mix([8, 14, 40], [26, 40, 90], t));
        g.fillStyle = sea; g.fillRect(0, SEA, W, GY - SEA);
        g.fillStyle = `rgba(255,190,140,${0.5 * t})`; g.fillRect(0, SEA, W, 1);
        for (const [x, y, r] of waves) { const xx = Math.round((x + ms * 0.006 * (0.5 + r)) % (W + 6)) - 3, a = 0.25 + 0.35 * Math.sin(ms / 400 + r * 12); g.fillStyle = `rgba(150,180,240,${Math.max(0, a)})`; g.fillRect(xx, y, 2 + Math.round(r * 3), 1); }
        // 가장 큰 배: 항로를 따라 앞으로
        ship(g, Math.round(lerp(34, 100, t)), SEA + 4 + Math.round(Math.sin(ms / 520)), ms);
        // 부두(수상자가 서는 곳)
        g.fillStyle = "#6a4628"; g.fillRect(0, GY, W, H - GY);
        g.fillStyle = "#8a6038"; g.fillRect(0, GY, W, 1);
        g.fillStyle = "#4a2e18"; for (let y = GY + 5; y < H; y += 5) g.fillRect(0, y, W, 1);
        for (let y = GY + 1, k = 0; y < H; y += 5, k++) for (let x = (k * 13) % 24; x < W; x += 24) g.fillRect(x, y, 1, 4);
        for (const px of [14, 178]) { g.fillStyle = "#4a2e18"; g.fillRect(px - 2, GY - 9, 4, 10); g.fillStyle = "#c8963a"; g.fillRect(px - 2, GY - 6, 4, 1); }
      },
      front(g, ms) {
        // 항로 위를 달리는 반짝임
        if (t > 0.98) {
          const u = ((ms / 1400) % 1) * (route.length - 1), i = Math.floor(u), f = u - i, [x0, y0] = route[i], [x1, y1] = route[i + 1];
          g.fillStyle = "#fffbe0"; g.fillRect(Math.round(lerp(x0, x1, f)), Math.round(lerp(y0, y1, f)), 2, 2);
        }
      },
    };
  },

  // [12 해피엔딩 예약] 비 내리는 길 → 번개가 네 번 친다(리더가 네 번 바뀜) → 구름이 걷히고 해가 나며 무지개가 뜬다 → 젖은 길 위로 수상자 입장
  happyend() {
    const GY = 86, HZ = 62, TITLE = 2200, ACT = 3000;
    let seed = 12; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const drops = Array.from({ length: 110 }, () => [rnd() * W, rnd() * H, 0.8 + rnd() * 0.6]);
    // 구름: 픽셀 덩어리를 미리 그려 둔다(어두운 비구름 / 흰 구름)
    const cloud = (r, body, under) => {
      const c = document.createElement("canvas"); c.width = r * 4; c.height = Math.ceil(r * 2.3); const x = c.getContext("2d");
      const blobs = [[r * 2, r, r], [r * 1.1, r * 1.3, r * 0.7], [r * 2.9, r * 1.3, r * 0.75], [r * 1.6, r * 0.8, r * 0.6], [r * 2.5, r * 0.75, r * 0.65]];
      for (let y = 0; y < c.height; y++) for (let xx = 0; xx < r * 4; xx++) for (const [bx, by, br] of blobs) if (Math.hypot(xx - bx, (y - by) * 1.3) < br) { x.fillStyle = y > r * 1.25 ? under : body; x.fillRect(xx, y, 1, 1); break; }
      return c;
    };
    const clouds = Array.from({ length: 9 }, (_, i) => { const r = 9 + Math.floor(rnd() * 5); return { x: -24 + i * 24 + rnd() * 8, y: 18 + rnd() * 14, r, dir: i < 4.5 ? -1 : 1, dark: cloud(r, "#4a4e60", "#33364a"), lite: cloud(r, "#ffffff", "#e4ecf8") }; });
    // 번개 4번: 지그재그 경로 미리 계산
    const bolts = [250, 800, 1350, 1900].map((at, i) => {
      let x = 44 + ((i * 41 + 17) % 104), y = 34; const pts = [[x, y]];
      while (y < HZ + 4) { y += 3 + Math.floor(rnd() * 4); x += Math.floor(rnd() * 7) - 3; pts.push([x, y]); }
      return { at: TITLE + at, pts };
    });
    const flowers = Array.from({ length: 34 }, () => [Math.floor(rnd() * W), HZ + 6 + Math.floor(rnd() * (H - HZ - 8)), Math.floor(rnd() * 4), rnd()]);
    const RB = ["#ff5a5a", "#ff9a3a", "#ffe04a", "#6ad26a", "#4ab0ff", "#5a6aff", "#a05aff"];
    let c = 0, rain = 1;
    const line = (g, pts) => { for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let k = 0; k <= n; k++) g.fillRect(Math.round(lerp(x0, x1, k / n)), Math.round(lerp(y0, y1, k / n)), 1, 1); } };
    return {
      cast: { ground: GY, at: TITLE + ACT + 700 - 2000, walk: 1500, from: "sides" },
      title: { color: "#fffaf0", shadow: "#2a2440", glow: "#ffe08a88" },
      back(g, ms) {
        c = ease((ms - TITLE - ACT * 0.68) / (ACT * 0.32)); rain = (ms < TITLE ? 0.55 : 1) * (1 - c);
        const sk = g.createLinearGradient(0, 0, 0, HZ);
        sk.addColorStop(0, mix([40, 44, 60], [92, 176, 250], c)); sk.addColorStop(1, mix([92, 96, 112], [255, 226, 180], c));
        g.fillStyle = sk; g.fillRect(0, 0, W, H); // 언덕이 지평선 아래로 내려간 칸까지 하늘로
        // 해
        if (c > 0) {
          g.globalCompositeOperation = "lighter";
          const sh = g.createRadialGradient(150, 46, 0, 150, 46, 40); sh.addColorStop(0, `rgba(255,236,170,${0.7 * c})`); sh.addColorStop(1, "rgba(255,236,170,0)"); g.fillStyle = sh; g.fillRect(110, 6, 80, 80);
          g.globalCompositeOperation = "source-over";
          for (let y = -7; y <= 7; y++) for (let x = -7; x <= 7; x++) { const d = Math.hypot(x + 0.5, y + 0.5) / 7; if (d > 1) continue; g.fillStyle = d < 0.55 ? "#fff0a0" : "#ffc04a"; g.globalAlpha = c; g.fillRect(150 + x, 46 + y, 1, 1); }
          g.globalAlpha = 1;
        }
        // 무지개: 왼쪽부터 그려진다
        const rb = ease((ms - TITLE - ACT * 0.82) / 1000);
        if (rb > 0) { g.globalAlpha = 0.85; RB.forEach((col, i) => { const rr = 58 - i * 2; g.fillStyle = col; for (let a = 0; a <= Math.PI * rb; a += 0.6 / rr) { const x = Math.round(96 - Math.cos(a) * rr), y = Math.round(HZ + 26 - Math.sin(a) * rr); g.fillRect(x, y, 1, 2); } }); g.globalAlpha = 1; }
        // 구름: 비구름이 양옆으로 걷히며 흰 구름으로
        for (const k of clouds) {
          const x = Math.round(k.x + k.dir * c * 110 + Math.sin(ms / 1800 + k.r) * 2), y = Math.round(k.y - c * 6);
          g.globalAlpha = 1 - c; g.drawImage(k.dark, x, y); g.globalAlpha = c * 0.9; g.drawImage(k.lite, x, y);
        }
        g.globalAlpha = 1;
        // 언덕과 들판
        g.fillStyle = mix([46, 70, 60], [96, 176, 96], c); for (let x = 0; x < W; x++) { const h = Math.round(4 * Math.sin(x * 0.05 + 1) + 2 * Math.sin(x * 0.13)); g.fillRect(x, HZ - 3 + h, 1, GY - HZ + 3 - h); }
        const fd = g.createLinearGradient(0, HZ, 0, H); fd.addColorStop(0, mix([52, 80, 64], [110, 190, 100], c)); fd.addColorStop(1, mix([30, 50, 40], [70, 150, 70], c));
        g.fillStyle = fd; g.fillRect(0, HZ + 4, W, H - HZ - 4);
        // 지평선까지 이어지는 길 + 물웅덩이(하늘이 비침)
        for (let y = HZ + 2; y < H; y++) { const f = (y - HZ - 2) / (H - HZ - 2), w = Math.round(2 + f * f * 40 + f * 20); g.fillStyle = mix([96, 86, 76], [214, 186, 140], c); g.fillRect(96 - w, y, w * 2, 1); g.fillStyle = mix([70, 64, 60], [180, 150, 110], c); g.fillRect(96 - w, y, 1, 1); g.fillRect(96 + w - 1, y, 1, 1); }
        g.fillStyle = mix([120, 126, 146], [190, 226, 255], c); g.fillRect(88, 80, 10, 1); g.fillRect(86, 81, 13, 1); g.fillRect(100, 92, 14, 1); g.fillRect(98, 93, 18, 1); g.fillRect(76, 100, 16, 1);
        // 해가 나면 꽃이 핀다
        if (c > 0) for (const [x, y, k, r] of flowers) { if (r > c * 1.1 || Math.abs(x - 96) < 8 + (y - HZ) * 0.9) continue; g.fillStyle = ["#ff7aa8", "#ffe04a", "#ffffff", "#ff9a3a"][k]; g.fillRect(x, y, 1, 1); g.fillStyle = "#2a7a3a"; g.fillRect(x, y + 1, 1, 1); }
      },
      front(g, ms) {
        // 비
        if (rain > 0) { g.fillStyle = `rgba(200,214,245,${0.55 * rain})`; for (const [x, y, v] of drops) { const yy = (y + ms * 0.16 * v) % (H + 6) - 3, xx = (x - ms * 0.04 * v + W * 4) % W; g.fillRect(Math.round(xx), Math.round(yy), 1, 3); } }
        // 번개
        for (const b of bolts) {
          const d = ms - b.at; if (d < 0 || d > 320) continue;
          if (d < 170) { g.fillStyle = "#c8d8ff"; line(g, b.pts.map(([x, y]) => [x + 1, y])); g.fillStyle = "#fffbe0"; line(g, b.pts); }
          g.fillStyle = `rgba(235,240,255,${0.55 * Math.exp(-d / 90)})`; g.fillRect(0, 0, W, H);
        }
        // 갠 뒤 풀잎 위 물방울 반짝
        if (c > 0.6) { g.fillStyle = "#ffffff"; for (let i = 0; i < 10; i++) if ((Math.floor(ms / 240) + i * 3) % 7 === 0) g.fillRect((i * 47 + 9) % W, HZ + 10 + ((i * 13) % 34), 1, 1); }
      },
    };
  },

  // [13 오늘, 문을 엽니다] 굳게 닫힌 커다란 문 → 몇 번 밀어도 덜컹 → 리본이 끊어지고 문이 활짝 열리며 빛이 쏟아진다 → 'OPEN' 점등, 꽃가루 → 수상자 입장
  opendoor() {
    const GY = 86, DX = 96, DW = 21, DT = 46, DB = GY - 3, TITLE = 2200, ACT = 3000;
    let seed = 13; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const CUT = TITLE + ACT * 0.42, OPEN0 = CUT + 150, OPEN = 1100;
    const dust = Array.from({ length: 40 }, () => [rnd(), rnd(), rnd()]);
    const conf = Array.from({ length: 70 }, () => [rnd() * W, rnd(), 0.6 + rnd() * 0.8, Math.floor(rnd() * 5), rnd() * 6]);
    const CF = ["#ff5a7a", "#ffd84a", "#5ad0ff", "#8aff8a", "#ffffff"];
    // 3×5 픽셀 글씨 "OPEN"
    const GL = { O: ["111", "101", "101", "101", "111"], P: ["111", "101", "111", "100", "100"], E: ["111", "100", "110", "100", "111"], N: ["1001", "1101", "1011", "1001", "1001"] };
    const word = (g, s, x, y) => { for (const ch of s) { const gl = GL[ch]; gl.forEach((row, r) => [...row].forEach((v, k) => { if (v === "1") g.fillRect(x + k, y + r, 1, 1); })); x += gl[0].length + 1; } };
    let o = 0;
    return {
      cast: { ground: GY, at: TITLE + ACT + 700 - 2000, walk: 1500, from: "sides" },
      title: { color: "#fff6dc", shadow: "#2a1410", glow: "#ffc86088" },
      back(g, ms) {
        o = ease((ms - OPEN0) / OPEN); const lit = o;
        // 하늘(해 질 녘) + 벽돌 건물 정면
        g.fillStyle = mix([40, 34, 66], [70, 60, 110], lit); g.fillRect(0, 0, W, H);
        g.fillStyle = mix([104, 92, 100], [196, 176, 150], lit); g.fillRect(0, 24, W, GY - 24);
        g.fillStyle = mix([84, 74, 84], [170, 150, 126], lit);
        for (let y = 28, r = 0; y < GY; y += 5, r++) { g.fillRect(0, y, W, 1); for (let x = (r % 2) * 6; x < W; x += 12) g.fillRect(x, y - 4, 1, 4); }
        g.fillStyle = mix([130, 118, 124], [226, 210, 186], lit); g.fillRect(0, 22, W, 3); g.fillRect(0, 19, W, 2);
        // 기둥 네 개
        for (const cx of [50, 66, 126, 142]) { g.fillStyle = mix([150, 140, 146], [238, 226, 206], lit); g.fillRect(cx - 4, 27, 8, GY - 27); g.fillStyle = mix([110, 100, 110], [196, 180, 160], lit); g.fillRect(cx + 2, 27, 2, GY - 27); g.fillRect(cx - 5, 26, 10, 2); g.fillRect(cx - 5, GY - 3, 10, 3); }
        // 문 위 박공 + 'OPEN' 간판
        g.fillStyle = mix([130, 118, 124], [226, 210, 186], lit); for (let i = 0; i < 9; i++) g.fillRect(DX - DW - 4 + i * 1, DT - 6 - i, (DW + 4 - i) * 2 + 1, 1);
        g.fillStyle = "#1c1830"; g.fillRect(DX - 10, DT - 13, 21, 9);
        const blink = o > 0.6 && (ms - OPEN0 < OPEN + 600 ? Math.floor(ms / 140) % 2 : 1);
        g.fillStyle = blink ? "#ffd84a" : "#4a4460"; word(g, "OPEN", DX - 8, DT - 11);
        // 문틀
        g.fillStyle = "#3a2a24"; g.fillRect(DX - DW - 3, DT - 3, DW * 2 + 7, DB - DT + 3);
        // 문 안쪽: 쏟아지는 빛
        if (o > 0) {
          const inn = g.createLinearGradient(0, DT, 0, DB); inn.addColorStop(0, "#fff8e0"); inn.addColorStop(1, "#ffc860");
          g.fillStyle = inn; g.fillRect(DX - DW, DT, DW * 2 + 1, DB - DT);
          for (const [a, b, r] of dust) { const x = DX - DW + Math.round(a * DW * 2), y = DB - ((b * (DB - DT) + ms * 0.01 * (0.5 + r)) % (DB - DT)); g.fillStyle = "#ffffffaa"; g.fillRect(x, Math.round(y), 1, 1); }
        }
        // 문짝 두 개: 경첩 쪽을 축으로 앞으로 열린다(폭이 줄고 안쪽 모서리가 길어짐)
        const pre = ms > TITLE && ms < CUT ? ((ms - TITLE) % 700 < 160 ? (Math.floor(ms / 50) % 2 ? 1 : -1) : 0) : 0; // 덜컹
        for (const side of [-1, 1]) {
          const w = Math.max(2, Math.round(DW * (1 - o * 0.82)));
          for (let k = 0; k < w; k++) {
            const f = (k + 1) / w, x = side < 0 ? DX - DW + k : DX + DW - k, ext = Math.round(f * o * 4);
            const top = DT - ext, bot = DB + ext, edge = k === w - 1;
            g.fillStyle = edge ? "#2a160c" : mix([110, 60, 30], [70, 38, 20], o * f); g.fillRect(x + (side < 0 ? pre : -pre) * (o ? 0 : 1), top, 1, bot - top);
            // 판넬 홈
            if (!edge && k % Math.max(2, Math.round(w / 2)) === 1) { g.fillStyle = "#4a2612"; g.fillRect(x, top + 4, 1, bot - top - 8); }
          }
          // 손잡이 고리
          if (o < 0.4) { g.fillStyle = "#e8b84a"; const hx = DX + side * 3; g.fillRect(hx - 1, 63, 3, 1); g.fillRect(hx - 2, 64, 1, 2); g.fillRect(hx + 2, 64, 1, 2); g.fillRect(hx - 1, 66, 3, 1); }
        }
        // 빛이 바닥으로 번짐
        if (o > 0) {
          g.globalCompositeOperation = "lighter";
          for (let y = DB; y < H; y++) { const f = (y - DB) / (H - DB), w = DW * o + f * 30 * o; g.fillStyle = `rgba(255,214,140,${0.32 * o * (1 - f * 0.6)})`; g.fillRect(Math.round(DX - w), y, Math.round(w * 2), 1); }
          g.globalCompositeOperation = "source-over";
        }
        // 계단과 광장 바닥
        g.fillStyle = mix([120, 108, 112], [214, 198, 176], lit); g.fillRect(DX - DW - 8, DB, DW * 2 + 17, 1); g.fillRect(DX - DW - 12, DB + 1, DW * 2 + 25, 2);
        g.fillStyle = mix([70, 62, 76], [150, 136, 126], lit); g.fillRect(0, GY, W, H - GY);
        g.fillStyle = mix([56, 50, 62], [126, 112, 104], lit); for (let y = GY + 4; y < H; y += 6) g.fillRect(0, y, W, 1); for (let y = GY, r = 0; y < H; y += 6, r++) for (let x = (r % 2) * 8; x < W; x += 16) g.fillRect(x, y, 1, 6);
        // 벽등: 문이 열리면 켜진다
        for (const lx of [DX - 36, DX + 36]) { g.fillStyle = "#2a2430"; g.fillRect(lx - 1, 52, 3, 1); g.fillStyle = o > 0.3 ? "#ffe08a" : "#5a5060"; g.fillRect(lx - 1, 53, 3, 4); if (o > 0.3) { g.globalCompositeOperation = "lighter"; const lg = g.createRadialGradient(lx, 55, 0, lx, 55, 12); lg.addColorStop(0, "rgba(255,220,140,.45)"); lg.addColorStop(1, "rgba(255,220,140,0)"); g.fillStyle = lg; g.fillRect(lx - 12, 43, 24, 24); g.globalCompositeOperation = "source-over"; } }
        // 리본: 문 앞을 가로지르다 끊어져 양쪽으로 늘어진다
        const RY = 68, cut = ms - CUT;
        if (cut < 0) {
          g.fillStyle = "#d8283a"; g.fillRect(DX - DW - 8, RY, DW * 2 + 17, 2); g.fillStyle = "#a01828"; g.fillRect(DX - DW - 8, RY + 2, DW * 2 + 17, 1);
          g.fillStyle = "#ff4a5a"; g.fillRect(DX - 4, RY - 2, 3, 3); g.fillRect(DX + 2, RY - 2, 3, 3); g.fillRect(DX - 1, RY - 1, 3, 3); g.fillRect(DX - 2, RY + 2, 2, 4); g.fillRect(DX + 1, RY + 2, 2, 4);
        } else {
          const a = Math.min(1.2, cut / 260) + Math.sin(cut / 260) * 0.06 * Math.exp(-cut / 900); g.fillStyle = "#d8283a";
          for (const side of [-1, 1]) { const ax = DX + side * (DW + 8); for (let i = 0; i < 14; i++) g.fillRect(Math.round(ax - side * Math.cos(a) * i), Math.round(RY + Math.sin(a) * i), 2, 2); }
        }
      },
      front(g, ms) {
        // 빛줄기 + 꽃가루
        if (o > 0) {
          g.globalCompositeOperation = "lighter";
          for (let i = 0; i < 7; i++) { const an = -Math.PI / 2 + (i - 3) * 0.32 + Math.sin(ms / 1500 + i) * 0.03; g.fillStyle = `rgba(255,230,170,${0.06 * o})`; g.beginPath(); g.moveTo(DX, (DT + DB) / 2); g.lineTo(DX + Math.cos(an - 0.06) * 140, (DT + DB) / 2 + Math.sin(an - 0.06) * 140); g.lineTo(DX + Math.cos(an + 0.06) * 140, (DT + DB) / 2 + Math.sin(an + 0.06) * 140); g.closePath(); g.fill(); }
          g.globalCompositeOperation = "source-over";
        }
        const cf = ms - OPEN0 - OPEN * 0.6;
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

  // [15 언 땅을 깨우는 햇살] 눈 덮인 언 들판 → 낮은 봄 햇살이 비스듬히 비친다 → 눈이 녹아 흙이 드러나고 새싹이 돋는다 → 멀리 어린 나무들이 자라 숲이 된다 → 수상자 입장(15명, 두 줄)
  thaw() {
    const GY = 80, HZ = 60, TITLE = 2200, ACT = 3000, SX = 62;
    let seed = 15; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const GH = H - HZ;
    // 땅 픽셀마다 녹는 순서: 해에 가까울수록 먼저 + 얼룩(노이즈)
    const melt = new Float32Array(W * GH), tone = new Uint8Array(W * GH);
    const blobs = Array.from({ length: 26 }, () => [rnd() * W, rnd() * GH, 6 + rnd() * 16]);
    for (let y = 0; y < GH; y++) for (let x = 0; x < W; x++) {
      let n = 0; for (const [bx, by, br] of blobs) n = Math.max(n, 1 - Math.hypot(x - bx, (y - by) * 2) / br);
      melt[y * W + x] = Math.min(1, Math.max(0, 0.15 + Math.abs(x - SX) / W * 0.55 + (1 - y / GH) * 0.15 - n * 0.35 + rnd() * 0.08));
      tone[y * W + x] = rnd() < 0.18 ? 1 : 0;
    }
    const img = new ImageData(W, GH), u32 = new Uint32Array(img.data.buffer);
    const C = (r, g, b) => (255 << 24) | (b << 16) | (g << 8) | r;
    const SNOW = [C(238, 243, 250), C(214, 224, 240)], SOIL = [C(110, 76, 50), C(88, 60, 40)], GRASS = [C(104, 176, 84), C(80, 150, 70)];
    const sprouts = Array.from({ length: 46 }, () => { const x = Math.floor(rnd() * W), y = Math.floor(rnd() * (GH - 4)) + 3; return [x, y, melt[y * W + x]]; });
    const trees = Array.from({ length: 18 }, (_, i) => [4 + i * 11 + Math.floor(rnd() * 5), 8 + Math.floor(rnd() * 7), rnd(), i % 3]);
    const flakes = Array.from({ length: 30 }, () => [rnd() * W, rnd() * HZ, rnd()]);
    let t = 0;
    return {
      cast: { ground: GY, at: TITLE + ACT + 700 - 2000, walk: 1500, from: "sides" },
      title: { color: "#fffdf0", shadow: "#284060", glow: "#fff0a088" },
      back(g, ms) {
        t = ease((ms - TITLE + 300) / ACT);
        const sk = g.createLinearGradient(0, 0, 0, HZ);
        sk.addColorStop(0, mix([140, 160, 196], [118, 196, 250], t)); sk.addColorStop(1, mix([206, 216, 234], [255, 240, 200], t));
        g.fillStyle = sk; g.fillRect(0, 0, W, HZ);
        // 낮은 봄 해(뜨겁지 않게 연한 색)
        const sy = Math.round(lerp(60, 46, ease((ms - 600) / (TITLE + ACT * 0.6))));
        const hl = g.createRadialGradient(SX, sy, 0, SX, sy, 30); hl.addColorStop(0, `rgba(255,246,210,${0.4 + 0.4 * t})`); hl.addColorStop(1, "rgba(255,246,210,0)"); g.fillStyle = hl; g.fillRect(SX - 30, sy - 30, 60, 60);
        for (let y = -7; y <= 7; y++) for (let x = -7; x <= 7; x++) { const d = Math.hypot(x + 0.5, y + 0.5) / 7; if (d <= 1) { g.fillStyle = d < 0.6 ? "#fffbea" : "#ffeeb0"; g.fillRect(SX + x, sy + y, 1, 1); } }
        // 땅: 눈 → 흙 → 풀 (픽셀마다 순서가 달라 얼룩지며 녹는다)
        const m1 = t * 1.25, m2 = t * 1.25 - 0.45;
        for (let i = 0; i < u32.length; i++) { const v = melt[i], k = tone[i]; u32[i] = v < m2 ? GRASS[k] : v < m1 ? SOIL[k] : SNOW[k]; }
        g.putImageData(img, 0, HZ);
        g.fillStyle = mix([188, 200, 224], [96, 160, 84], t); g.fillRect(0, HZ, W, 1);
        // 멀리 어린 나무들 → 숲
        for (const [x, h, r, kind] of trees) {
          const gr = ease((t - 0.55 - r * 0.25) / 0.3); if (gr <= 0) continue;
          const hh = Math.max(1, Math.round(h * gr)), base = HZ + 1;
          g.fillStyle = "#5a3c26"; g.fillRect(x, base - Math.max(1, Math.round(hh * 0.3)), 1, Math.max(1, Math.round(hh * 0.3)));
          g.fillStyle = kind ? "#3a8a46" : "#4a9a3a";
          for (let j = 0; j < hh - Math.round(hh * 0.3); j++) { const w = kind ? Math.round(((j + 1) / (hh * 0.7)) * hh * 0.28) : Math.round(Math.sin(((j + 1) / (hh * 0.7)) * Math.PI) * hh * 0.25); g.fillRect(x - w, base - hh + j, w * 2 + 1, 1); }
          g.fillStyle = "#6ab85a"; g.fillRect(x - 1, base - hh + 1, 1, 1);
        }
        // 새싹: 녹은 자리에서 차례로 돋는다(가까울수록 크게)
        for (const [x, y, v] of sprouts) {
          const s = (m1 - v - 0.08) / 0.25; if (s <= 0) continue;
          const yy = HZ + y, big = y > GH * 0.45 ? 1 : 0, st = s > 1 ? 2 : s > 0.4 ? 1 : 0;
          g.fillStyle = "#3a8a3a"; g.fillRect(x, yy - st - big, 1, st + big + 1);
          if (st >= 1) { g.fillStyle = "#7ad06a"; g.fillRect(x - 1 - big, yy - st - big, 1 + big, 1); g.fillRect(x + 1, yy - st - big - 1, 1 + big, 1); }
          if (st === 2 && big) { g.fillStyle = "#a8e88a"; g.fillRect(x - 3, yy - 4, 2, 1); g.fillRect(x + 2, yy - 5, 2, 1); }
        }
      },
      front(g, ms) {
        // 비스듬한 햇살 줄기
        g.globalCompositeOperation = "lighter";
        for (let i = 0; i < 5; i++) { const x0 = SX - 10 + i * 26, a = (0.05 + 0.04 * Math.sin(ms / 900 + i)) * (0.3 + t); g.fillStyle = `rgba(255,240,200,${a})`; g.beginPath(); g.moveTo(x0, 0); g.lineTo(x0 + 10, 0); g.lineTo(x0 + 60, H); g.lineTo(x0 + 40, H); g.closePath(); g.fill(); }
        g.globalCompositeOperation = "source-over";
        // 처음엔 서리 반짝임, 녹으면 꽃가루가 떠오른다
        for (const [x, y, r] of flakes) {
          if (t < 0.5) { if ((Math.floor(ms / 200) + Math.floor(r * 9)) % 6 === 0) { g.fillStyle = `rgba(255,255,255,${1 - t * 2})`; g.fillRect(Math.round(x), HZ + 4 + Math.round(r * 40), 1, 1); } }
          else { const yy = (y + H - ms * 0.008 * (0.5 + r)) % H, xx = x + Math.sin(ms / 700 + r * 10) * 4; g.fillStyle = `rgba(255,246,190,${(t - 0.5) * 1.6})`; g.fillRect(Math.round(xx), Math.round(yy), 1, 1); }
        }
      },
    };
  },
};
