// 2026 프로젝트별 공로상 인트로 장면 1~5 (SCENES에 합쳐진다 — 사용법은 INTRO_TEMPLATE.md)
// 엑셀 '유플리트송년회_프로젝트별공로상_문구_20261216_v2' 2026 탭 번호: 1 cinema · 2 umbrella · 3 lanterns · 4 blocks · 5 citymap
// 캔버스 192×108. 위쪽 40%는 타이틀이 덮으므로 주인공 소품은 y 45 아래, 가로는 x 40~152 안에 둔다.
const W = 192, H = 108;
const lerp = (a, b, t) => a + (b - a) * t;
const cl = (t) => (t < 0 ? 0 : t > 1 ? 1 : t);
const ease = (t) => { t = cl(t); return t * t * (3 - 2 * t); };
const mixA = (c1, c2, t) => c1.map((v, i) => lerp(v, c2[i], cl(t)));
const rgba = (c, a = 1) => `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${a})`;
const mix = (c1, c2, t) => rgba(mixA(c1, c2, t));
const seeded = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
// 정수 → 0~1 (프레임마다 같은 값이 나오는 난수: 깜빡임·먼지·튀는 물방울)
const hash = (n) => { let x = Math.imul((n | 0) ^ 0x9e3779b9, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16; return (x >>> 0) / 4294967296; };
const px = (g, c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
// 비트맵: 문자열 줄 배열, 글자 → 팔레트 색(팔레트에 없는 글자는 투명)
function bmp(g, rows, pal, x, y, s = 1) { for (let r = 0; r < rows.length; r++) for (let q = 0; q < rows[r].length; q++) { const c = pal[rows[r][q]]; if (c) px(g, c, x + q * s, y + r * s, s, s); } }
// 1px 원 테두리
function ring(g, cx, cy, r, c) { g.fillStyle = c; for (let y = -r - 1; y <= r + 1; y++) for (let x = -r - 1; x <= r + 1; x++) { const d = Math.hypot(x, y); if (d > r - 0.5 && d <= r + 0.5) g.fillRect(cx + x, cy + y, 1, 1); } }
// 가산 합성으로 빛 칠하기
function light(g, fn) { g.globalCompositeOperation = "lighter"; fn(); g.globalCompositeOperation = "source-over"; }

export const AWARD_SCENES_1 = {
  // ── 1. [우리의 첫 상영작] 상 — CGV 채널 운영 ──
  // 불 꺼진 극장, 스크린에 필름 카운트다운 3·2·1 → 번쩍 → 첫 상영작: 매주 새 이벤트(팝콘·별·하트·티켓·선물)가 필름으로 흐른다
  // → 스크린 테두리 전구가 돌고 무대 조명이 켜지면 수상자가 무대인사하러 걸어 나온다(객석이 들썩이고 카메라 플래시)
  cinema() {
    const GY = 94, SX = 62, SY = 42, SWD = 68, SHT = 36, SCX = SX + SWD / 2, SCY = SY + SHT / 2;
    const C0 = 500, CD = 800, FLASH = C0 + 3 * CD, STAGE = 3500, AT = 3900;
    const DIG = {
      3: ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
      2: ["01110", "10001", "00001", "00010", "00100", "01000", "11111"],
      1: ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
    };
    // 필름 칸(9×7): 매주 새 이벤트
    const ICONS = [
      { bg: "#fff1c8", rows: ["..w.w.w..", ".wwywwyw.", ".rwrwrwr.", ".rwrwrwr.", "..rwrwr..", "..rwrwr..", "..rwrwr.."], pal: { w: "#fffdf4", y: "#ffd84a", r: "#e0403a" } }, // 팝콘
      { bg: "#2c3a86", rows: ["....y....", "...yyy...", "yyyyyyyyy", ".yyyyyyy.", "..yyyyy..", ".yyy.yyy.", ".yy...yy."], pal: { y: "#ffd84a" } }, // 별
      { bg: "#ffd6e2", rows: [".rr...rr.", "rrrr.rrrr", "rrrrrrrrr", ".rrrrrrr.", "..rrrrr..", "...rrr...", "....r...."], pal: { r: "#ff4a6a" } }, // 하트
      { bg: "#e4f2ff", rows: ["bbbbbbbbb", "bbbb.bbbb", ".bbbbbbb.", "bbbb.bbbb", ".bbbbbbb.", "bbbb.bbbb", "bbbbbbbbb"], pal: { b: "#3a8ae8" } }, // 티켓
      { bg: "#fff4dc", rows: ["...y.y...", "....y....", "ggggygggg", "ggggygggg", ".gggyggg.", ".gggyggg.", ".gggyggg."], pal: { g: "#2fb070", y: "#ffd84a" } }, // 선물
    ];
    const rnd = seeded(17);
    const heads = Array.from({ length: 17 }, (_, i) => [Math.round(i * 12 - 4 + rnd() * 5), 103 + Math.floor(rnd() * 3), rnd() * 6.28, 4 + Math.floor(rnd() * 2)]);
    // 스크린 테두리 전구(시계 방향으로 4px마다)
    const bulbs = [];
    for (let x = SX - 4; x < SX + SWD + 4; x += 4) bulbs.push([x, SY - 4]);
    for (let y = SY; y < SY + SHT + 4; y += 4) bulbs.push([SX + SWD + 3, y]);
    for (let x = SX + SWD - 1; x > SX - 4; x -= 4) bulbs.push([x, SY + SHT + 3]);
    for (let y = SY + SHT - 1; y > SY - 4; y -= 4) bulbs.push([SX - 4, y]);
    const CUR = ["#4e0a16", "#7a1222", "#a01c2c", "#c22e3c"];
    return {
      cast: { ground: GY, at: AT, walk: 1500, from: "sides" },
      title: { color: "#fff4e0", shadow: "#4a0e14", glow: "#ff6a5a88" },
      back(g, ms) {
        px(g, "#140a16", 0, 0, W, H);
        // 커튼(양옆): 세로 주름이 천천히 흔들린다 + 금색 밑단
        for (let x = 0; x < W; x++) {
          if (x >= SX - 7 && x < SX + SWD + 7) continue;
          const s = Math.sin(x * 0.8 + Math.sin(ms / 1100 + x * 0.02) * 0.8), edge = x === SX - 8 || x === SX + SWD + 7;
          px(g, edge ? "#2a0610" : CUR[s < -0.5 ? 0 : s < 0.1 ? 1 : s < 0.7 ? 2 : 3], x, 0, 1, 84);
          px(g, "#d8a040", x, 82, 1, 1); if (x % 3 === 0) px(g, "#a87828", x, 83, 1, 1);
        }
        // 위 휘장
        for (let x = 0; x < W; x++) { const h = 11 + Math.round(2 * Math.abs(Math.sin((x * Math.PI) / 16))); px(g, Math.sin(x * 0.8) > 0.3 ? "#8a1424" : "#6a0e1c", x, 0, 1, h); px(g, "#d8a040", x, h, 1, 1); }
        // 스크린
        px(g, "#050306", SX - 2, SY - 2, SWD + 4, SHT + 4);
        g.save(); g.beginPath(); g.rect(SX, SY, SWD, SHT); g.clip();
        if (ms < C0) px(g, Math.floor(ms / 120) % 2 ? "#2c2832" : "#24202a", SX, SY, SWD, SHT);
        else if (ms < FLASH) {
          // 필름 리더: 세피아 화면, 시계 방향 스윕, 십자선·동심원, 큰 숫자, 긁힘·먼지
          const k = Math.floor((ms - C0) / CD), lt = ((ms - C0) % CD) / CD, f = Math.floor(ms / 70);
          px(g, mix([206, 194, 170], [176, 164, 140], hash(f)), SX, SY, SWD, SHT);
          g.fillStyle = "rgba(70,56,40,.38)"; g.beginPath(); g.moveTo(SCX, SCY); g.arc(SCX, SCY, 50, -Math.PI / 2, -Math.PI / 2 + lt * Math.PI * 2); g.closePath(); g.fill();
          px(g, "#3a3026", SX, SCY, SWD, 1); px(g, "#3a3026", SCX, SY, 1, SHT);
          ring(g, SCX, SCY, 16, "#2a2218"); ring(g, SCX, SCY, 13, "#2a2218");
          bmp(g, DIG[3 - k], { 1: "#1a140e" }, SCX - 7, SCY - 10, 3);
          for (let i = 0; i < 4; i++) { const h = hash(f * 7 + i); if (h < 0.4) px(g, "rgba(30,20,10,.45)", SX + Math.floor(hash(f * 13 + i) * SWD), SY, 1, SHT); else px(g, "#1a140e", SX + Math.floor(hash(f * 5 + i) * SWD), SY + Math.floor(hash(f * 3 + i) * SHT), h > 0.8 ? 2 : 1, 1); }
        } else {
          // 첫 상영작: 따뜻한 화면 위로 이벤트 필름이 흘러간다
          const t = ms - FLASH, sg = g.createLinearGradient(0, SY, 0, SY + SHT);
          sg.addColorStop(0, "#ffcf8a"); sg.addColorStop(1, "#ff8a7a"); g.fillStyle = sg; g.fillRect(SX, SY, SWD, SHT);
          const top = SCY - 11, s = t * 0.024, base = Math.floor(s / 22), fr = s - base * 22;
          px(g, "#1a1418", SX, top, SWD, 22);
          for (let x = SX - (s % 5); x < SX + SWD; x += 5) { px(g, "#f4e8d0", x, top + 1, 2, 2); px(g, "#f4e8d0", x, top + 19, 2, 2); }
          for (let k = 0; k < 5; k++) { const fx = Math.round(SX + k * 22 - fr), ic = ICONS[(base + k) % ICONS.length]; px(g, ic.bg, fx + 1, top + 4, 20, 14); bmp(g, ic.rows, ic.pal, fx + 6, top + 7); }
          if (t < 200) px(g, `rgba(255,252,236,${1 - t / 200})`, SX, SY, SWD, SHT);
          px(g, `rgba(255,255,255,${0.06 * hash(Math.floor(ms / 70))})`, SX, SY, SWD, SHT);
        }
        g.restore();
        // 스크린 테두리 전구: 상영이 시작되면 빙글빙글 돈다
        bulbs.forEach(([x, y], i) => px(g, ms < FLASH ? "#4a3418" : (i + Math.floor(ms / 110)) % 3 === 0 ? "#fff2a0" : "#b07a28", x, y));
        // 영사기 빛(관객석 뒤에서 스크린으로)
        if (ms >= C0) light(g, () => { g.fillStyle = `rgba(255,240,200,${0.05 + 0.03 * hash(Math.floor(ms / 70))})`; g.beginPath(); g.moveTo(SCX - 2, -6); g.lineTo(SCX + 2, -6); g.lineTo(SX + SWD, SY + SHT); g.lineTo(SX, SY + SHT); g.closePath(); g.fill(); });
        // 무대 바닥 + 풋라이트
        px(g, "#3a2214", 0, 84, W, 16); for (let y = 87; y < 100; y += 3) px(g, "#4a2c1a", 0, y, W, 1);
        px(g, "#6a4024", 0, 84, W, 1); px(g, "#1a0c06", 0, 100, W, 8);
        for (let x = 8; x < W; x += 16) px(g, ms >= FLASH ? (Math.floor(ms / 300 + x) % 2 ? "#ffe08a" : "#ffc850") : "#4a3418", x, 100, 3, 1);
        const sp = ease((ms - STAGE) / 600);
        if (sp > 0) light(g, () => { g.fillStyle = `rgba(255,236,190,${0.22 * sp})`; g.beginPath(); g.ellipse(96, GY, 64, 6, 0, 0, 6.283); g.fill(); });
      },
      front(g, ms) {
        // 양쪽 위에서 비추는 무대 조명
        const sp = ease((ms - STAGE) / 600);
        if (sp > 0) light(g, () => {
          for (const [sx, tx] of [[14, 74 + Math.sin(ms / 700) * 8], [178, 118 + Math.sin(ms / 800 + 1) * 8]]) {
            g.fillStyle = `rgba(255,236,190,${0.1 * sp})`; g.beginPath(); g.moveTo(sx - 3, -4); g.lineTo(sx + 3, -4); g.lineTo(tx + 22, GY + 4); g.lineTo(tx - 22, GY + 4); g.closePath(); g.fill();
          }
        });
        // 객석 실루엣: 수상자가 서면 들썩이며 박수, 카메라 플래시가 터진다
        const cheer = ms > AT + 1500;
        g.fillStyle = "#07030a";
        for (const [x, y, ph, r] of heads) {
          const b = Math.round(Math.sin(ms / (cheer ? 90 : 700) + ph) * (cheer ? 1 : 0.6));
          g.beginPath(); g.arc(x, y + b, r, 0, 6.283); g.fill(); g.fillRect(x - r - 2, y + b + r - 1, r * 2 + 4, 8);
        }
        if (cheer) { const sl = Math.floor(ms / 120); if (hash(sl) < 0.55) { const [x, y] = heads[Math.floor(hash(sl * 3 + 1) * heads.length)]; px(g, "#ffffff", x - 1, y - 7, 3, 3); px(g, "#ffffffaa", x - 3, y - 6, 7, 1); px(g, "#ffffffaa", x, y - 9, 1, 7); } }
      },
    };
  },

  // ── 2. [서로의 우산이 된 두 사람] 상 — 신한은행 SOL 인도네시아 앱 개편 ──
  // 비바람 치는 밤의 열대 도시(야자수가 휘청이고 네온이 젖은 길에 번진다) → 두 사람이 각자 우산을 쓰고 양옆에서 걸어온다
  // → 나란히 서면 우산을 서로 쪽으로 기울여 하나의 지붕을 만든다. 비바람은 그대로지만 우산 아래엔 따뜻한 빛이 고인다
  umbrella() {
    const GY = 90, CB = 82, AT = 3300, WALK = 1800;
    const rnd = seeded(23);
    const drops = Array.from({ length: 180 }, () => [rnd() * (W + 60), rnd() * (H + 20), 0.8 + rnd() * 0.5, 3 + Math.floor(rnd() * 3)]);
    const city = []; for (let x = -2; x < W;) { const w = 7 + Math.floor(rnd() * 12), h = 10 + Math.floor(rnd() * 22); city.push([x, w, h]); x += w + 1 + Math.floor(rnd() * 3); }
    const clouds = Array.from({ length: 14 }, () => [rnd() * (W + 60), 4 + rnd() * 34, 8 + rnd() * 12, rnd()]);
    const NEON = ["#ff5aa0", "#5ae0ff", "#ffd84a", "#9a7aff"];
    const signs = city.filter((_, i) => i % 3 === 1).map((b, i) => [b[0] + 2, CB - b[2] + 4, NEON[i % 4], Math.max(2, Math.min(b[1] - 4, 6))]);
    const palm = (g, x, base, ms, ph, h) => {
      const sway = 3 + Math.sin(ms / 280 + ph) * 1.6 + Math.sin(ms / 130 + ph) * 0.5;
      g.fillStyle = "#0a0f1e"; let tx = x, ty = base;
      for (let k = 0; k < h; k++) { const u = k / h; tx = x + u * u * sway * 1.5; ty = base - k; g.fillRect(Math.round(tx), ty, 2, 1); }
      for (let l = 0; l < 7; l++) { const a = -Math.PI + (l / 6) * Math.PI; for (let s = 1; s < 15; s++) { const u = s / 15; g.fillRect(Math.round(tx + Math.cos(a) * s * 1.1 + sway * u * 1.4), Math.round(ty + Math.sin(a) * s * 0.55 + u * u * 8), 1, s < 9 ? 2 : 1); } }
    };
    const UC = [["#e0453a", "#ff7a62", "#8a2018"], ["#2f62d0", "#5a8af0", "#1a3480"], ["#f0b030", "#ffd870", "#9a6a10"], ["#2aa870", "#5ad8a0", "#146848"]];
    return {
      cast: { ground: GY, at: AT, walk: WALK, from: "sides" },
      title: { color: "#eef6ff", shadow: "#0a1630", glow: "#6aaaff88" },
      back(g, ms) {
        const sk = g.createLinearGradient(0, 0, 0, CB); sk.addColorStop(0, "#0c1226"); sk.addColorStop(1, "#2a3456"); g.fillStyle = sk; g.fillRect(0, 0, W, H);
        // 먹구름이 바람 따라 흐른다
        for (const [x0, y, r, s] of clouds) { const x = ((x0 + ms * 0.012 * (0.6 + s)) % (W + 60)) - 30; g.fillStyle = s > 0.5 ? "#1e2744" : "#18203a"; g.beginPath(); g.ellipse(x, y, r * 1.6, r * 0.6, 0, 0, 6.283); g.fill(); }
        // 먼 도시: 창 불빛 + 네온 간판
        for (const [x, w, h] of city) {
          px(g, "#141a30", x, CB - h, w, h);
          for (let wy = CB - h + 3; wy < CB - 2; wy += 4) for (let wx = x + 2; wx < x + w - 2; wx += 3) if (hash(wx * 31 + wy * 7) < 0.35) px(g, hash(wx + wy * 3) < 0.5 ? "#ffd88a" : "#8ab8ff", wx, wy, 1, 2);
        }
        for (const [x, y, c, w] of signs) if (Math.floor(ms / 400 + x) % 7) px(g, c, x, y, w, 2);
        // 야자수(바람에 휘청)
        palm(g, 26, CB + 6, ms, 0, 30); palm(g, 160, CB + 6, ms, 2, 34);
        // 젖은 길: 네온·창 불빛이 세로로 흔들리며 번진다
        px(g, "#121828", 0, CB, W, H - CB); px(g, "#1e2840", 0, CB, W, 1);
        for (const [x, , c, w] of signs) for (let k = 0; k < 9; k++) if (hash(k * 17 + Math.floor(ms / 120) + x) < 0.7) px(g, c + "55", x + Math.round(Math.sin(ms / 200 + k) * 1.2), CB + 2 + k * 2, w, 1);
        // 비: 바람에 비스듬히(사람 뒤)
        const sway = Math.sin(ms / 900) * 6;
        g.fillStyle = "rgba(170,196,255,.55)";
        for (const [x0, y0, v, len] of drops) {
          const yy = y0 + ms * 0.17 * v, y = (yy % (H + 20)) - 10, x = (((x0 + yy * 0.4 + sway) % (W + 60)) + W + 60) % (W + 60) - 30;
          for (let k = 0; k < len; k++) g.fillRect(Math.round(x - k * 0.4), Math.round(y - k), 1, 1);
        }
        // 길에 튀는 빗방울
        for (let i = 0; i < 16; i++) { const sl = Math.floor(ms / 80) * 16 + i, x = Math.floor(hash(sl) * W), y = CB + 2 + Math.floor(hash(sl + 999) * (H - CB - 3)); px(g, "#9ab8ff88", x - 1, y - 1); px(g, "#9ab8ff88", x + 1, y - 1); px(g, "#9ab8ff55", x, y); }
      },
      // 사람마다 우산: 걸을 땐 곧게, 서면 짝 쪽으로 기울여 하나의 지붕이 된다
      prop(g, p) {
        const c = UC[p.i % UC.length], dir = p.n < 2 ? 0 : p.x < p.cx ? 1 : -1, lean = p.stand < 0 ? 0 : ease(p.stand / 700) * dir;
        const hx = p.r < 1 ? p.x + (p.fromL ? 4 : -4) : p.x + (dir || 1) * 6, hy = p.foot - 12;
        const RAD = 11, HT = 6, th = lean * 0.28, co = Math.cos(th), si = Math.sin(th);
        const pvx = hx, pvy = p.foot - 31; // 자루 끝(캐노피 가운데) — 우산은 내 머리 위, 가장자리만 짝 쪽으로 기운다
        const dome = (u) => HT * Math.sqrt(Math.max(0, 1 - (u / (RAD + 0.6)) ** 2));
        // 캐노피 좌표(u: 가장자리 방향, v: 위쪽) → 화면 좌표. 기울면 짝 쪽 가장자리가 내려가고 꼭대기가 짝 쪽으로 간다
        const at = (u, v) => [pvx + u * co + v * si, pvy + u * si - v * co];
        // 둘 다 서면 우산 아래에 따뜻한 빛이 고인다
        if (p.stand > 300) { const a = 0.12 * ease((p.stand - 300) / 600); light(g, () => { const rg = g.createRadialGradient(pvx, pvy + 12, 2, pvx, pvy + 12, 18); rg.addColorStop(0, `rgba(255,200,130,${a})`); rg.addColorStop(1, "rgba(255,200,130,0)"); g.fillStyle = rg; g.fillRect(pvx - 18, pvy - 6, 36, 36); }); }
        // 자루(손 → 캐노피 가운데) + 손잡이 고리
        const steps = Math.round(hy - pvy);
        for (let s = 0; s <= steps; s++) px(g, "#2a2028", lerp(hx, pvx, s / steps), hy - s);
        px(g, "#2a2028", hx - (dir || 1), hy + 1); px(g, "#2a2028", hx - 2 * (dir || 1), hy);
        // 캐노피: 화면 픽셀마다 거꾸로 돌려 돔 안인지 본다(기울어도 구멍이 생기지 않는다)
        for (let Y = Math.floor(pvy - 13); Y <= pvy + 6; Y++) for (let X = Math.floor(pvx - 14); X <= pvx + 14; X++) {
          const dx = X + 0.5 - pvx, up = pvy - (Y + 0.5), u = dx * co - up * si, v = dx * si + up * co;
          if (Math.abs(u) > RAD + 0.5 || v < -0.5 || v > dome(u) + 0.5) continue;
          px(g, v < 0.7 ? c[2] : c[Math.floor((u + RAD) / 5.6) % 2], X, Y);
          if (v > dome(u) - 1.2 && u < -2 && u > -7) px(g, "#ffffff55", X, Y); // 윗면 하이라이트
        }
        for (let u = -RAD; u <= RAD; u += 5.5) { const [x, y] = at(u, -1); px(g, c[2], x, y); } // 살 끝
        { const [x, y] = at(0, HT + 1.2); px(g, "#2a2028", x, y); } // 꼭지
        // 우산 위로 튀는 빗방울
        const sl = Math.floor(p.ms / 90) * 5 + p.i * 101;
        for (let q = 0; q < 2; q++) { const u = hash(sl + q) * 2 * (RAD - 1) - RAD + 1, [x, y] = at(u, dome(u) + 2); px(g, "#d8e6ff", x, y); }
      },
    };
  },

  // ── 3. [믿음을 남긴 사람들] 상 — 2026년 KB손해보험 운영 ──
  // 해 질 녘 골목, 가로등이 하나씩 켜진다 → 낮과 밤이 두 번 지나는 동안(두 해) 매일 밤 등불을 밝히고, 창 불빛이 하나둘 늘어난다
  // → 마지막 밤: 모든 등불·창이 켜지고 빛 알갱이가 오래 피어오른다. 그 불빛 아래로 수상자가 걸어 나와 선다
  lanterns() {
    const GY = 96, HB = 80, LY = 54, AT = 4000;
    const POSTS = [32, 57, 83, 109, 135, 160];
    const K = { dusk: [[70, 50, 120], [255, 150, 100]], night: [[10, 14, 40], [40, 46, 96]], dawn: [[120, 120, 190], [255, 196, 160]], day: [[100, 176, 245], [206, 232, 255]] };
    const NV = { dusk: 0.5, night: 1, dawn: 0.4, day: 0 };
    const SEQ = [["dusk", 0], ["night", 700], ["night", 1500], ["dawn", 1900], ["day", 2300], ["day", 2800], ["dusk", 3200], ["night", 3700]];
    const L1 = 700, OFF1 = 1850, L2 = 3500; // 첫째 밤 점등, 새벽 소등, 둘째 밤 점등
    const sky = (ms) => {
      let i = 0; while (i < SEQ.length - 1 && ms >= SEQ[i + 1][1]) i++;
      if (i === SEQ.length - 1) { const k = SEQ[i][0]; return { top: K[k][0], bot: K[k][1], n: NV[k] }; }
      const [a, t0] = SEQ[i], [b, t1] = SEQ[i + 1], t = ease((ms - t0) / (t1 - t0));
      return { top: mixA(K[a][0], K[b][0], t), bot: mixA(K[a][1], K[b][1], t), n: lerp(NV[a], NV[b], t) };
    };
    const lit = (i, ms) => (ms >= L1 + i * 120 && ms < OFF1 + i * 60) || ms >= L2 + i * 120;
    const rnd = seeded(41);
    const stars = Array.from({ length: 34 }, () => [Math.floor(rnd() * W), Math.floor(rnd() * 56), rnd()]);
    const WALLS = [[200, 150, 120], [170, 128, 106], [216, 176, 138], [150, 112, 128], [186, 160, 140]];
    const houses = []; for (let x = -4; x < W;) { const w = 18 + Math.floor(rnd() * 9), h = 14 + Math.floor(rnd() * 8); houses.push({ x, w, h, c: houses.length % WALLS.length, roof: rnd() < 0.5 }); x += w + 1; }
    const motes = Array.from({ length: 36 }, (_, i) => [POSTS[i % POSTS.length], rnd() * 40, rnd() * 6.28, 0.6 + rnd() * 0.6]);
    return {
      cast: { ground: GY, at: AT, walk: 1500, from: "sides" },
      title: { color: "#fff8e6", shadow: "#2a1a0a", glow: "#ffc86a88" },
      back(g, ms) {
        const s = sky(ms);
        const sk = g.createLinearGradient(0, 0, 0, HB); sk.addColorStop(0, rgba(s.top)); sk.addColorStop(1, rgba(s.bot)); g.fillStyle = sk; g.fillRect(0, 0, W, H);
        if (s.n > 0.5) for (const [x, y, r] of stars) px(g, `rgba(255,250,220,${(s.n - 0.5) * 2 * (0.5 + 0.5 * Math.sin(ms / 300 + r * 9))})`, x, y);
        // 해(낮에만, 하늘을 가로지름) · 달(밤)
        const sd = (ms - 1950) / 1400;
        if (sd > 0 && sd < 1) { const sx = lerp(30, 170, sd), sy = HB - 6 - Math.sin(sd * Math.PI) * 26; g.fillStyle = "#fff0a8"; g.beginPath(); g.arc(sx, sy, 5, 0, 6.283); g.fill(); }
        if (s.n > 0.85) { const a = (s.n - 0.85) / 0.15; g.fillStyle = `rgba(250,244,214,${a})`; g.beginPath(); g.arc(122, 47, 5, 0, 6.283); g.fill(); g.fillStyle = rgba(mixA(s.top, s.bot, 0.7), a); g.beginPath(); g.arc(125, 45, 4.5, 0, 6.283); g.fill(); }
        // 지붕 낮은 집들: 밤이 되면 창이 켜진다(둘째 밤엔 거의 모두)
        const dk = s.n * 0.65;
        for (const hs of houses) {
          const top = HB - hs.h, wall = mix(WALLS[hs.c], [36, 30, 56], dk);
          px(g, wall, hs.x, top, hs.w, hs.h);
          const roofC = mix([150, 70, 60], [40, 24, 40], dk);
          if (hs.roof) for (let j = 0; j < 6; j++) px(g, roofC, hs.x - 1 + j, top - 6 + j, hs.w + 2 - j * 2, 1);
          else { px(g, roofC, hs.x - 1, top - 2, hs.w + 2, 2); px(g, mix([120, 60, 50], [30, 20, 34], dk), hs.x + hs.w - 6, top - 6, 3, 4); }
          for (let wx = hs.x + 3; wx + 4 <= hs.x + hs.w - 2; wx += 7) for (let wy = top + 3; wy + 4 <= HB - 3; wy += 7) {
            const hv = hash(wx * 53 + wy * 17), on = s.n > 0.55 && (ms < 2500 ? hv < 0.35 : hv < cl((ms - 3500) / 1200) * 0.95);
            px(g, on ? "#ffd27a" : mix([120, 150, 190], [30, 30, 54], dk), wx, wy, 4, 4); px(g, mix([90, 70, 60], [20, 16, 30], dk), wx + 1, wy, 1, 4); px(g, mix([90, 70, 60], [20, 16, 30], dk), wx, wy + 1, 4, 1);
          }
        }
        // 돌길
        px(g, mix([150, 138, 130], [44, 40, 60], s.n * 0.8), 0, HB, W, H - HB);
        g.fillStyle = mix([120, 110, 104], [32, 28, 46], s.n * 0.8);
        for (let y = HB + 2; y < H; y += 4) for (let x = ((y >> 2) % 2) * 3; x < W; x += 6) g.fillRect(x, y, 5, 1), g.fillRect(x + 5, y - 3, 1, 3);
        // 가로등: 밤마다 하나씩 켜진다(켜지는 순간 반짝)
        POSTS.forEach((x, i) => {
          const on = lit(i, ms), iron = mix([60, 52, 64], [20, 16, 28], s.n);
          px(g, iron, x, LY + 3, 2, 88 - LY - 3); px(g, iron, x - 1, 86, 4, 2); px(g, iron, x - 2, LY - 4, 6, 1); px(g, iron, x - 1, LY - 5, 4, 1);
          px(g, iron, x - 2, LY - 3, 6, 6); px(g, on ? "#ffe08a" : mix([90, 90, 110], [50, 46, 66], s.n), x - 1, LY - 2, 4, 4);
          if (on) px(g, "#fffbe0", x, LY - 1, 2, 2);
        });
      },
      front(g, ms) {
        const s = sky(ms), fin = cl((ms - L2 - 800) / 1000);
        light(g, () => POSTS.forEach((x, i) => {
          if (!lit(i, ms)) return;
          const a = (0.25 + 0.55 * s.n) * (1 + 0.3 * fin), rg = g.createRadialGradient(x + 1, LY, 0, x + 1, LY, 18);
          rg.addColorStop(0, `rgba(255,210,120,${0.5 * a})`); rg.addColorStop(1, "rgba(255,210,120,0)"); g.fillStyle = rg; g.fillRect(x - 17, LY - 18, 36, 36);
          g.fillStyle = `rgba(255,200,120,${0.16 * a})`; g.beginPath(); g.ellipse(x + 1, 91, 13, 3, 0, 0, 6.283); g.fill();
          // 켜지는 순간 퍼지는 고리
          for (const t0 of [L1 + i * 120, L2 + i * 120]) { const d = ms - t0; if (d >= 0 && d < 260) ring(g, x + 1, LY, Math.round(2 + d / 40), `rgba(255,240,180,${1 - d / 260})`); }
        }));
        // 마지막 밤: 등불에서 빛 알갱이가 천천히 피어오른다(떠난 뒤에도 남는 빛)
        if (fin > 0) for (const [x0, y0, ph, v] of motes) {
          const y = LY - 4 - ((ms * 0.012 * v + y0) % 44), x = x0 + 1 + Math.sin(ms / 500 + ph) * 3, a = fin * (1 - (LY - 4 - y) / 44);
          px(g, `rgba(255,220,140,${a})`, x, y);
        }
      },
    };
  },

  // ── 4. [차곡차곡, 완성의 힘] 상 — 미래에셋증권 모바일웹 리뉴얼 개발 ──
  // 빈 휴대폰 화면에 작은 조각이 한 칸씩 떨어져 아래부터 차곡차곡 쌓인다 → 첫 화면이 완성되면 옆 화면들도 연달아 채워진다
  // → 다섯 화면이 한꺼번에 켜지고(오픈) 반짝임이 터진다 → 완성된 화면 앞으로 수상자가 걸어 나온다
  blocks() {
    const GY = 100, PW = 28, PH = 46, PY = 37, COLS = 6, ROWS = 9, FALL = 230, DONE = 3960;
    const PHONES = [96, 62, 130, 28, 164];
    const START = [350, 2450, 2550, 2650, 2750], GAP = [44, 18, 18, 18, 18], FALLS = [FALL, 130, 130, 130, 130]; // 옆 화면은 빠르게
    // 화면 6×9칸(칸 4px): N 머리띠 · O 배너 · W 흰 칸 · G 글줄 · C 카드 · L 그래프 · B 버튼 · T 탭바
    const UIS = [
      ["NNNNNN", "OOOOOO", "OOOOOO", "WWWWWW", "WGGGGW", "WWWWWW", "WGGGWW", "BBBBBB", "TTTTTT"],
      ["NNNNNN", "WWWWWW", "WCCWCC", "WCCWCC", "WWWWWW", "WGGGGW", "WGGGWW", "WWWWWW", "TTTTTT"],
      ["NNNNNN", "WWWWWW", "LLLLLL", "LLLLLL", "WWWWWW", "WGGGGW", "WWWWWW", "BBBBBB", "TTTTTT"],
      ["NNNNNN", "OOOOOO", "WWWWWW", "WGGGGW", "WGGGWW", "WGGGGW", "WGGWWW", "WWWWWW", "TTTTTT"],
      ["NNNNNN", "WWWWWW", "WCCWCC", "WGGGGW", "WWWWWW", "LLLLLL", "LLLLLL", "BBBBBB", "TTTTTT"],
    ];
    const cell = (g, ch, x, y, c, r) => {
      switch (ch) {
        case "N": px(g, "#1c2a50", x, y, 4, 4); if (c === 0) px(g, "#ffffff", x + 1, y + 1, 2, 2); if (c === 5) px(g, "#8aa0d0", x + 1, y + 2, 2, 1); break;
        case "O": px(g, "#ff8a2a", x, y, 4, 4); px(g, "#ffa850", x, y, 4, 1); break;
        case "W": px(g, "#ffffff", x, y, 4, 4); break;
        case "G": px(g, "#ffffff", x, y, 4, 4); px(g, "#b8bfcc", x, y + 1, 4, 1); px(g, "#dde0e8", x, y + 3, 3, 1); break;
        case "C": px(g, "#ffffff", x, y, 4, 4); px(g, "#ffdcbc", x, y, 3, 3); break;
        case "L": px(g, "#eef4ff", x, y, 4, 4); px(g, "#3a7af0", x, y + (r % 2 ? [1, 0, 1, 0, 0, 0] : [3, 3, 2, 3, 2, 1])[c], 4, 1); break;
        case "B": px(g, "#ff7a1a", x, y, 4, 4); if (c > 1 && c < 4) px(g, "#fff4e8", x, y + 2, 4, 1); break;
        case "T": px(g, "#eef0f5", x, y, 4, 4); if (c % 2 === 0) px(g, "#8a93a8", x + 1, y + 1, 2, 2); break;
      }
    };
    return {
      cast: { ground: GY, at: 3900, walk: 1500, from: "sides" },
      title: { color: "#ffffff", shadow: "#1a1430", glow: "#ff9a3a88" },
      back(g, ms) {
        const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#14122a"); bg.addColorStop(1, "#2a2450"); g.fillStyle = bg; g.fillRect(0, 0, W, H);
        g.fillStyle = "rgba(255,255,255,.045)"; for (let x = 0; x < W; x += 8) g.fillRect(x, 0, 1, 92); for (let y = 4; y < 92; y += 8) g.fillRect(0, y, W, 1);
        px(g, "#1c1838", 0, 92, W, H - 92); px(g, "#3a3466", 0, 92, W, 1);
        const on = cl((ms - DONE) / 300);
        PHONES.forEach((cx, p) => {
          const x = cx - PW / 2, sx = cx - 12, sy = PY + 5, ui = UIS[p];
          // 바닥에 비친 화면 빛
          px(g, `rgba(140,120,230,${0.1 + 0.12 * on})`, sx, 94, 24, 5);
          // 폰 몸체(둥근 모서리) · 노치 · 홈 바
          px(g, "#0e0c18", x, PY + 1, PW, PH - 2); px(g, "#0e0c18", x + 1, PY, PW - 2, PH); px(g, "#3a3650", x + 1, PY + 1, PW - 2, 1);
          px(g, "#05040a", x + 11, PY + 2, 6, 1); px(g, "#1c1a2c", sx, sy, 24, 36); px(g, "#4a4660", x + 10, PY + PH - 3, 8, 1);
          for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
            const idx = (ROWS - 1 - r) * COLS + c, t0 = START[p] + idx * GAP[p], q = (ms - t0) / FALLS[p], tx = sx + c * 4, ty = sy + r * 4;
            if (q < 0) { px(g, "#34304c", tx, ty); continue; } // 아직 빈 칸(모서리 점)
            if (q < 1) { cell(g, ui[r][c], tx, lerp(sy - 9, ty, q * q), c, r); continue; } // 떨어지는 조각(화면 바로 위에서)
            cell(g, ui[r][c], tx, ty, c, r);
            if (ms - t0 - FALLS[p] < 70) px(g, "rgba(255,255,255,.7)", tx, ty, 4, 4); // 착지 반짝
          }
          // 다 채워지면 한꺼번에 켜진다
          if (ms >= DONE && ms < DONE + 320) px(g, `rgba(255,255,255,${0.75 * (1 - (ms - DONE) / 320)})`, sx, sy, 24, 36);
        });
      },
      front(g, ms) {
        if (ms < DONE) return;
        // 켜진 화면 둘레 빛 + 반짝임
        const on = cl((ms - DONE) / 400), pulse = 0.5 + 0.5 * Math.sin(ms / 260);
        light(g, () => PHONES.forEach((cx) => { const rg = g.createRadialGradient(cx, PY + 23, 6, cx, PY + 23, 34); rg.addColorStop(0, `rgba(255,170,90,${(0.12 + 0.06 * pulse) * on})`); rg.addColorStop(1, "rgba(255,170,90,0)"); g.fillStyle = rg; g.fillRect(cx - 34, PY - 11, 68, 68); }));
        for (let i = 0; i < 6; i++) {
          const sl = Math.floor(ms / 140) * 6 + i, cx = PHONES[Math.floor(hash(sl) * PHONES.length)], x = cx - 17 + Math.floor(hash(sl + 7) * 34), y = PY - 3 + Math.floor(hash(sl + 13) * 30), c = hash(sl + 3) < 0.5 ? "#fff6c0" : "#ffc07a";
          px(g, c, x, y); px(g, c, x - 1, y); px(g, c, x + 1, y); px(g, c, x, y - 1); px(g, c, x, y + 1);
        }
      },
    };
  },

  // ── 5. [지도 그리다 도시를 지었네] 상 — 케이뱅크 SPA 채널개편 ──
  // 낡은 지도 위로 빨간 점선이 이리저리 헤매며 길을 낸다(막다른 길엔 ×) → 끝에 깃발이 꽂히면 지도가 땅으로 눕고
  // → 그 위로 같은 모듈(창문 칸)로 된 건물이 차례로 솟아 도시가 된다 → 밤이 되어 창에 불이 켜지고 축하 불꽃 → 수상자 입장
  citymap() {
    const GY = 97, HZ = 84, DRAW = 2000, LAY0 = 2150, LAY = 700, B0 = 2800, NIGHT0 = 3700, FW0 = 4200;
    const M = document.createElement("canvas"); M.width = W; M.height = H; const mg = M.getContext("2d");
    const rnd = seeded(31);
    const ROUTE = [[14, 98], [30, 98], [30, 86], [18, 86], [30, 86], [30, 74], [46, 74], [46, 92], [62, 92], [62, 64], [62, 52], [62, 64], [76, 64], [76, 82], [92, 82], [92, 100], [92, 82], [106, 82], [106, 58], [120, 58], [120, 72], [134, 72], [134, 94], [148, 94], [134, 94], [134, 72], [134, 54], [152, 54], [152, 70], [166, 70], [166, 52], [178, 52]];
    const segs = []; let L = 0;
    for (let i = 1; i < ROUTE.length; i++) { const [x0, y0] = ROUTE[i - 1], [x1, y1] = ROUTE[i], d = Math.abs(x1 - x0) + Math.abs(y1 - y0); segs.push([x0, y0, x1, y1, L, d]); L += d; }
    const DEAD = [3, 10, 15, 23].map((i) => [ROUTE[i][0], ROUTE[i][1], segs[i - 1][4] + segs[i - 1][5]]);
    const speck = Array.from({ length: 260 }, () => [Math.floor(rnd() * W), Math.floor(rnd() * H), rnd()]);
    const trees = Array.from({ length: 30 }, () => [Math.floor(rnd() * (W - 4)) + 2, 48 + Math.floor(rnd() * 56)]);
    const CONT = [[40, 60, 14, 6], [40, 60, 9, 4], [150, 88, 18, 7], [150, 88, 12, 4], [118, 98, 10, 4]];
    const drawMap = (prog, ms) => {
      mg.fillStyle = "#ecdcae"; mg.fillRect(0, 0, W, H);
      for (const [x, y, s] of speck) { mg.fillStyle = s < 0.5 ? "#e0cc96" : "#f4e6c0"; mg.fillRect(x, y, 1, 1); }
      mg.fillStyle = "#e0cb94"; for (let x = 6; x < W; x += 12) mg.fillRect(x, 0, 1, H); for (let y = 6; y < H; y += 12) mg.fillRect(0, y, W, 1);
      mg.fillStyle = "#d2b77e"; for (const [cx, cy, rx, ry] of CONT) for (let a = 0; a < 6.283; a += 0.08) mg.fillRect(Math.round(cx + Math.cos(a) * rx), Math.round(cy + Math.sin(a) * ry), 1, 1);
      for (let x = 0; x < W; x++) { const y = 66 + Math.round(Math.sin(x * 0.07) * 4 + Math.sin(x * 0.19) * 1.5); mg.fillStyle = "#86b0c4"; mg.fillRect(x, y, 1, 3); mg.fillStyle = "#a6cada"; mg.fillRect(x, y + 1, 1, 1); }
      for (const [x, y] of trees) { mg.fillStyle = "#6e9050"; mg.fillRect(x, y, 3, 2); mg.fillRect(x + 1, y - 1, 1, 1); mg.fillStyle = "#4e6a38"; mg.fillRect(x + 1, y + 2, 1, 1); }
      mg.fillStyle = "#c4a46a"; mg.fillRect(0, 0, W, 1); mg.fillRect(0, H - 1, W, 1); mg.fillRect(0, 0, 1, H); mg.fillRect(W - 1, 0, 1, H);
      // 출발점
      ring(mg, ROUTE[0][0], ROUTE[0][1], 2, "#c8362a");
      // 헤맨 길(빨간 점선) — 펜 끝이 지금 그리는 곳
      mg.fillStyle = "#c8362a"; let hx = ROUTE[0][0], hy = ROUTE[0][1];
      for (const [x0, y0, x1, y1, s0, d] of segs) { if (s0 > prog) break; const sx = Math.sign(x1 - x0), sy = Math.sign(y1 - y0); for (let k = 0; k <= d && s0 + k <= prog; k++) { hx = x0 + sx * k; hy = y0 + sy * k; if ((s0 + k) % 5 < 3) mg.fillRect(hx, hy, 1, 1); } }
      // 막다른 길 ×
      mg.fillStyle = "#3a2414"; for (const [x, y, s] of DEAD) if (prog >= s) for (let k = -2; k <= 2; k++) { mg.fillRect(x + k, y + k, 1, 1); mg.fillRect(x + k, y - k, 1, 1); }
      if (prog < L) { mg.fillStyle = "#3a2414"; mg.fillRect(hx - 1, hy - 1, 2, 2); }
      else { // 도착: 깃발이 펄럭인다
        const [fx, fy] = ROUTE[ROUTE.length - 1], wv = Math.floor(ms / 160) % 2;
        mg.fillStyle = "#3a2414"; mg.fillRect(fx, fy - 10, 1, 10);
        mg.fillStyle = "#e0402a"; for (let j = 0; j < 5; j++) mg.fillRect(fx + 1, fy - 10 + j + (j > 1 && wv ? 0 : 0), 6 - Math.abs(j - 2) * 2 + (wv && j === 2 ? 1 : 0), 1);
      }
    };
    // 건물: 같은 창문 모듈(4px 칸)로 지은 다양한 높이·지붕. 가운데일수록 높다
    const WALL = [[84, 72, 150], [66, 60, 130], [104, 84, 168], [58, 56, 118]];
    const BLD = []; for (let x = 2, i = 0; x < W - 8; i++) {
      const w = 10 + Math.floor(rnd() * 9), mid = 1 - Math.abs(x + w / 2 - 96) / 96, h = 4 * Math.round(4 + rnd() * 3 + mid * 4);
      BLD.push({ x, w, h, roof: Math.floor(rnd() * 4), c: i % 4, t0: B0 + i * 70 }); x += w + 1 + Math.floor(rnd() * 3);
    }
    const FWC = ["#ffd84a", "#ff6a7a", "#7fe0ff", "#9aff8a", "#ffffff", "#ff9ae0"];
    return {
      cast: { ground: GY, at: 4100, walk: 1500, from: "sides" },
      back(g, ms) {
        drawMap(cl(ms / DRAW) * L, ms);
        const e = ease((ms - LAY0) / LAY), nt = ease((ms - NIGHT0) / 1000);
        if (e <= 0) { g.drawImage(M, 0, 0); return; }
        // 하늘(노을 → 밤) + 별
        const sk = g.createLinearGradient(0, 0, 0, HZ); sk.addColorStop(0, mix([70, 50, 130], [10, 10, 36], nt)); sk.addColorStop(1, mix([255, 160, 120], [50, 44, 100], nt)); g.fillStyle = sk; g.fillRect(0, 0, W, H);
        if (nt > 0.2) for (let i = 0; i < 30; i++) px(g, `rgba(255,250,220,${(nt - 0.2) * (0.5 + 0.5 * Math.sin(ms / 300 + i))})`, (i * 53) % W, (i * 29) % 44);
        // 축하 불꽃(건물 뒤 하늘)
        if (ms > FW0) {
          const last = Math.floor((ms - FW0) / 380);
          for (let i = Math.max(0, last - 4); i <= last; i++) {
            const t = ms - FW0 - i * 380; if (t < 0 || t > 1300) continue;
            const fx = 30 + hash(i * 7 + 1) * 132, fy = 42 + hash(i * 7 + 2) * 10, c = FWC[i % FWC.length];
            if (t < 300) { px(g, "#fff4d0", fx, lerp(HZ - 20, fy, t / 300), 1, 2); continue; }
            const a = (t - 300) / 1000, r = 3 + 8 * ease(a * 1.5); // 타이틀 글자에 닿지 않게 낮고 작게
            g.globalAlpha = 1 - a; g.fillStyle = c;
            const sz = a < 0.35 ? 2 : 1;
            for (let k = 0; k < 16; k++) { const an = (k / 16) * 6.283, dy = a * a * 6; g.fillRect(Math.round(fx + Math.cos(an) * r), Math.round(fy + Math.sin(an) * r + dy), sz, sz); if (a < 0.5) g.fillRect(Math.round(fx + Math.cos(an) * r * 0.6), Math.round(fy + Math.sin(an) * r * 0.6 + dy), 1, 1); }
            g.globalAlpha = 1;
          }
        }
        // 지도가 땅으로 눕는다
        const y0 = Math.round(lerp(0, HZ, e)); g.drawImage(M, 0, 0, W, H, 0, y0, W, H - y0);
        if (nt > 0) px(g, `rgba(16,12,44,${0.55 * nt})`, 0, HZ, W, H - HZ);
        // 건물이 한 층(4px)씩 솟는다 → 밤이 되면 창에 불
        const lf = cl((ms - NIGHT0 - 200) / 1200) * 0.85;
        for (const b of BLD) {
          const floors = b.h / 4, fl = Math.floor((ms - b.t0) / 35); if (fl < 0) continue;
          const nF = Math.min(floors, fl + 1), dropK = ms - (b.t0 + (nF - 1) * 35), drop = Math.round((1 - cl(dropK / 60)) * 3);
          const wall = mix(WALL[b.c], mixA(WALL[b.c], [20, 18, 48], 0.55), nt), edgeL = mix(mixA(WALL[b.c], [255, 255, 255], 0.2), mixA(WALL[b.c], [40, 36, 80], 0.4), nt), edgeR = mix(mixA(WALL[b.c], [0, 0, 0], 0.3), [16, 14, 36], nt);
          for (let k = 0; k < nF; k++) {
            const fy = HZ - (k + 1) * 4 - (k === nF - 1 ? drop : 0);
            px(g, wall, b.x, fy, b.w, 4); px(g, edgeL, b.x, fy, 1, 4); px(g, edgeR, b.x + b.w - 1, fy, 1, 4);
            for (let wx = b.x + 2; wx + 2 <= b.x + b.w - 2; wx += 4) px(g, nt > 0.3 && hash(b.x * 97 + k * 13 + wx) < lf ? "#ffd86a" : mix([184, 200, 240], [30, 26, 64], nt), wx, fy + 1, 2, 2);
          }
          if (fl >= floors) { // 지붕
            const top = HZ - b.h;
            if (b.roof === 0) px(g, edgeR, b.x - 1, top - 1, b.w + 2, 1);
            else if (b.roof === 1) { px(g, edgeR, b.x + (b.w >> 1), top - 6, 1, 6); if (nt > 0.3 && Math.floor(ms / 400) % 2) px(g, "#ff4a4a", b.x + (b.w >> 1), top - 7); }
            else if (b.roof === 2) px(g, wall, b.x + 2, top - 3, b.w - 4, 3);
            else for (let j = 0; j < (b.w >> 1); j++) px(g, edgeR, b.x + j, top - 1 - Math.floor(j / 2), b.w - j * 2, 1);
          }
        }
      },
    };
  },
};
