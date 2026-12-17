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
  // 불 꺼진 극장, 닫힌 붉은 막이 양옆으로 걷히며(주름이 모이고 금색 끈으로 묶인다) 금색 액자 스크린이 드러난다
  // → 필름 카운트다운 3·2·1 → 번쩍 → 첫 상영작: 매주 새 이벤트(팝콘·별·하트·티켓·선물)가 필름으로 흐르고 스크린 빛이 막·바닥·객석에 번진다
  // → 스크린 테두리 전구가 돌고 무대 조명이 켜지면 수상자가 무대인사하러 걸어 나온다(객석이 들썩이고 카메라 플래시)
  cinema() {
    const GY = 94, SX = 62, SY = 42, SWD = 68, SHT = 36, SCX = SX + SWD / 2, SCY = SY + SHT / 2, FL = 84; // FL: 무대 바닥 시작 y
    const O0 = 150, O1 = 1050, C0 = 900, CD = 700, FLASH = C0 + 3 * CD, STAGE = 3500, AT = 3900; // O0~O1: 막이 걷힘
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
    // 객석 두 줄: 뒷줄은 작고 덜 어둡게, 앞줄은 크고 진하게(깊이)
    const heads = [[100, 3, 20, [34, 16, 34]], [104, 4, 15, [9, 4, 12]]].flatMap(([y, r, n, c]) =>
      Array.from({ length: n }, (_, i) => ({ x: Math.round(((i + 0.5) * (W + 8)) / n - 4 + (rnd() - 0.5) * 4), y: y + Math.floor(rnd() * 2), r: r + (rnd() < 0.3 ? 1 : 0), ph: rnd() * 6.28, c: rgba(c) })));
    // 스크린 테두리 전구(금색 액자 바깥 전광판 띠, 시계 방향으로 4px마다)
    const BB = 5, bulbs = [];
    for (let x = SX - BB; x < SX + SWD + BB; x += 4) bulbs.push([x, SY - BB]);
    for (let y = SY - BB + 4; y < SY + SHT + BB; y += 4) bulbs.push([SX + SWD + BB - 1, y]);
    for (let x = SX + SWD + BB - 5; x > SX - BB; x -= 4) bulbs.push([x, SY + SHT + BB - 1]);
    for (let y = SY + SHT + BB - 5; y > SY - BB; y -= 4) bulbs.push([SX - BB, y]);
    const motes = Array.from({ length: 16 }, () => [rnd(), rnd(), rnd() * 6.28]);
    // 스크린이 내는 빛(색, 세기): 막·바닥·객석 머리 윗선에 번진다
    const glow = (ms) => {
      const o = ease((ms - O0) / (O1 - O0));
      if (ms < C0) return [[90, 86, 110], 0.3 * o];
      if (ms < FLASH) return [[230, 210, 170], (0.55 + 0.12 * hash(Math.floor(ms / 70))) * o];
      const t = ms - FLASH; return [[255, 196, 150], 0.8 + (t < 300 ? 1.2 * (1 - t / 300) : 0)];
    };
    // 막(커튼)과 위 휘장은 픽셀 버퍼에 그린다: 주름마다 밝은 면·그늘진 골·꼭대기 하이라이트
    const cv = document.createElement("canvas"); cv.width = W; cv.height = FL;
    const cx = cv.getContext("2d"), img = cx.createImageData(W, FL), buf = new Uint32Array(img.data.buffer);
    const P = (c, k = 1) => ((255 << 24) | (Math.max(0, Math.min(255, c[2] * k)) << 16) | (Math.max(0, Math.min(255, c[1] * k)) << 8) | Math.max(0, Math.min(255, c[0] * k))) >>> 0;
    const RED0 = [40, 5, 14], RED1 = [200, 36, 54], RED2 = [255, 120, 112], GOLD = [[110, 70, 24], [206, 150, 58], [255, 222, 132]], SEAM = [30, 3, 10];
    // 걷힌 막의 안쪽 가장자리: 위는 스크린 바깥, 묶은 자리(y 60)에서 잘록, 아래로 살짝 퍼진다
    const openEdge = (y) => (y < 60 ? 54 - 5 * (y / 60) ** 1.6 : 49 + 6 * ((y - 60) / 24));
    function drapes(ms, gc, gi) {
      buf.fill(0);
      const o = ease((ms - O0) / (O1 - O0)), lit = ms < STAGE ? 0.8 : 0.8 + 0.2 * ease((ms - STAGE) / 600);
      for (let y = 0; y < FL; y++) {
        const e = lerp(96, openEdge(y), o), vs = (y < 18 ? 0.5 + (0.5 * y) / 18 : 1) * (y > 72 ? 1 - (y - 72) * 0.035 : 1);
        for (let x = 0; x < e; x++) {
          const u = x / e, ph = u * 12 * 6.283 + Math.sin(ms / 1100 + u * 4 + y * 0.015) * 0.6 * (1 - 0.6 * o);
          for (const side of [0, 1]) {
            const X = side ? W - 1 - x : x, s = Math.sin(ph + side * 1.3) + 0.35 * Math.sin(2 * (ph + side * 1.3)), t = cl((s + 1.2) / 2.5);
            let c;
            if (y >= 81) c = y === 81 ? GOLD[2] : y === 82 ? GOLD[1] : X % 2 ? GOLD[0] : null; // 금색 밑단 + 술
            else if (x >= e - 1.2) c = SEAM; // 막 가장자리 윤곽
            else {
              const k = cl(t ** 1.3 * vs * lit + (u > 0.86 ? (u - 0.86) * 1.6 * gi : 0) - (u < 0.08 ? 0.15 : 0));
              c = mixA(RED0, RED1, k); if (t > 0.9) c = mixA(c, RED2, (t - 0.9) * 5 * vs * lit);
            }
            if (c) buf[y * W + X] = P(c);
          }
        }
      }
      // 막을 묶은 금색 끈: 모인 주름을 비스듬히 감싸고, 안쪽 끝에 술이 늘어진다
      if (o > 0.55) for (const side of [0, 1]) {
        const ee = Math.round(lerp(96, openEdge(60), o)), S = (x) => (side ? W - 1 - x : x);
        for (let x = ee - 16; x < ee; x++) { const y = 58 + Math.round(1.6 * Math.sin((Math.PI * (x - ee + 16)) / 16)); buf[(y - 1) * W + S(x)] = P(GOLD[(x % 2) + 1]); buf[y * W + S(x)] = P(GOLD[x % 2 ? 1 : 2]); buf[(y + 1) * W + S(x)] = P(GOLD[0]); }
        for (let y = 60; y <= 69; y++) { const w = y < 62 ? 0 : y < 64 ? 1 : 2; for (let x = ee - 1 - w; x <= ee - 1 + w; x++) buf[y * W + S(x)] = P(y === 69 ? GOLD[0] : x === ee - 1 - w ? GOLD[2] : GOLD[1]); }
      }
      // 위 휘장: 반원으로 늘어진 천(곡선 주름) + 금색 술 장식, 휘장 사이엔 세로 술끈
      for (let x = 0; x < W; x++) {
        const f = (x % 32) / 32, sag = Math.sin(Math.PI * f), yb = 9 + Math.round(5 * sag);
        for (let y = 0; y <= yb; y++) {
          const t = 0.5 + 0.5 * Math.cos((y - 5 * sag) * 1.15), k = cl((0.3 + 0.6 * t) * (0.55 + 0.45 * sag) * lit);
          buf[y * W + x] = P(t > 0.92 && sag > 0.5 ? mixA(RED1, RED2, 0.4) : mixA(RED0, RED1, k));
        }
        buf[(yb + 1) * W + x] = P(GOLD[2]); buf[(yb + 2) * W + x] = P(GOLD[1]); if (x % 2) buf[(yb + 3) * W + x] = P(GOLD[0]);
        if (x % 32 === 0 || x % 32 === 31) for (let y = 4; y < 19; y++) buf[y * W + x] = P(GOLD[y > 15 ? 2 : (y + x) % 2 ? 1 : 0]);
      }
      cx.putImageData(img, 0, 0);
    }
    return {
      cast: { ground: GY, at: AT, walk: 1500, from: "sides" },
      title: { color: "#fff4e0", shadow: "#4a0e14", glow: "#ff6a5a88" },
      back(g, ms) {
        const [gc, gi] = glow(ms), on = ms >= FLASH;
        px(g, "#120812", 0, 0, W, FL);
        // 스크린 둘레: 전광판 띠 → 금색 액자(위·왼쪽 밝게, 아래·오른쪽 어둡게) → 검은 마스킹
        px(g, "#2a1810", SX - 6, SY - 6, SWD + 12, SHT + 12); px(g, "#44281a", SX - 6, SY - 6, SWD + 12, 1); px(g, "#120804", SX - 6, SY + SHT + 5, SWD + 12, 1);
        px(g, "#f6d27a", SX - 3, SY - 3, SWD + 6, 1); px(g, "#f6d27a", SX - 3, SY - 3, 1, SHT + 6);
        px(g, "#c08a38", SX - 2, SY - 2, SWD + 4, 1); px(g, "#c08a38", SX - 2, SY - 2, 1, SHT + 4);
        px(g, "#6a4016", SX - 3, SY + SHT + 2, SWD + 6, 1); px(g, "#6a4016", SX + SWD + 2, SY - 2, 1, SHT + 5);
        px(g, "#94602a", SX - 1, SY + SHT + 1, SWD + 3, 1); px(g, "#94602a", SX + SWD + 1, SY - 1, 1, SHT + 2);
        px(g, "#050306", SX - 1, SY - 1, SWD + 2, SHT + 2);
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
          // 필름 칸을 크게(아이콘 2배): 한 칸 24px, 위아래 톱니 구멍
          const FW = 24, top = SCY - 13, s = t * 0.024, base = Math.floor(s / FW), fr = s - base * FW;
          px(g, "#1a1418", SX, top, SWD, 26);
          for (let x = SX - (s % 5); x < SX + SWD; x += 5) { px(g, "#f4e8d0", x, top + 1, 2, 2); px(g, "#f4e8d0", x, top + 23, 2, 2); }
          for (let k = 0; k < 4; k++) {
            const fx = Math.round(SX + k * FW - fr), ic = ICONS[(base + k) % ICONS.length];
            px(g, ic.bg, fx + 1, top + 4, FW - 2, 18); bmp(g, ic.rows, ic.pal, fx + 3, top + 6, 2);
            px(g, "rgba(255,255,255,.28)", fx + 1, top + 4, FW - 2, 1); px(g, "rgba(0,0,0,.18)", fx + 1, top + 21, FW - 2, 1);
          }
          if (t < 200) px(g, `rgba(255,252,236,${1 - t / 200})`, SX, SY, SWD, SHT);
          px(g, `rgba(255,255,255,${0.06 * hash(Math.floor(ms / 70))})`, SX, SY, SWD, SHT);
        }
        // 화면 가장자리 비네팅: 평평한 사각형이 아니라 빛나는 면으로
        g.fillStyle = "rgba(0,0,0,.3)"; g.fillRect(SX, SY, SWD, 1); g.fillRect(SX, SY + SHT - 1, SWD, 1); g.fillRect(SX, SY + 1, 1, SHT - 2); g.fillRect(SX + SWD - 1, SY + 1, 1, SHT - 2);
        g.fillStyle = "rgba(0,0,0,.13)"; g.fillRect(SX + 1, SY + 1, SWD - 2, 1); g.fillRect(SX + 1, SY + SHT - 2, SWD - 2, 1); g.fillRect(SX + 1, SY + 2, 1, SHT - 4); g.fillRect(SX + SWD - 2, SY + 2, 1, SHT - 4);
        g.restore();
        // 스크린 테두리 전구: 상영이 시작되면 빙글빙글 돈다(켜진 전구엔 작은 빛무리)
        const hot = (i) => (i + Math.floor(ms / 110)) % 3 === 0;
        bulbs.forEach(([x, y], i) => { px(g, "#140a06", x - 1, y, 3, 1); px(g, !on ? "#5a3e1c" : hot(i) ? "#fff6c0" : "#c88e38", x, y); });
        if (on) light(g, () => bulbs.forEach(([x, y], i) => { if (hot(i)) { px(g, "rgba(255,200,110,.3)", x - 1, y - 1, 3, 3); px(g, "rgba(255,200,110,.15)", x - 2, y, 5, 1); } }));
        // 막이 걷힌다
        drapes(ms, gc, gi); g.drawImage(cv, 0, 0);
        // 스크린 빛이 막·벽에 번진다
        if (gi > 0) light(g, () => { const rg = g.createRadialGradient(SCX, SCY, 10, SCX, SCY, 96); rg.addColorStop(0, rgba(gc, 0.2 * gi)); rg.addColorStop(1, rgba(gc, 0)); g.fillStyle = rg; g.fillRect(0, 0, W, FL); });
        // 영사기 빛(관객석 뒤에서 스크린으로) + 빛 속을 떠도는 먼지
        if (ms >= C0) {
          const fl = 0.05 + 0.03 * hash(Math.floor(ms / 70));
          light(g, () => {
            g.fillStyle = `rgba(255,240,200,${fl})`; g.beginPath(); g.moveTo(SCX - 3, -6); g.lineTo(SCX + 3, -6); g.lineTo(SX + SWD, SY + SHT); g.lineTo(SX, SY + SHT); g.closePath(); g.fill();
            for (const [a, b, p] of motes) {
              const v = (a + ms / 9000) % 1, yy = lerp(-4, SY + SHT, v), hw = lerp(3, SWD / 2, (yy + 6) / (SY + SHT + 6)), xx = SCX + (b * 2 - 1) * hw * 0.9 + Math.sin(ms / 600 + p) * 1.5;
              if (yy > SY - 2) continue; px(g, `rgba(255,236,200,${0.35 + 0.3 * Math.sin(ms / 300 + p)})`, xx, yy);
            }
          });
        }
        // 무대 바닥: 안쪽(어두움) → 앞쪽(밝음), 널빤지 줄은 앞으로 올수록 넓어진다(원근)
        for (let y = FL; y < 100; y++) px(g, mix([30, 16, 10], [88, 52, 30], (y - FL) / 15), 0, y, W, 1);
        const PL = [FL, FL + 1, FL + 3, FL + 6, FL + 10, 100];
        for (let r = 0; r < PL.length - 1; r++) { const y = PL[r], step = 9 + r * 5; px(g, `rgba(0,0,0,${r ? 0.32 : 0.6})`, 0, y, W, 1); for (let x = (r * 7) % step; x < W; x += step) px(g, "rgba(0,0,0,.28)", x, y + 1, 1, PL[r + 1] - y - 1); }
        // 바닥에 비친 스크린
        if (gi > 0) light(g, () => { const lg = g.createLinearGradient(0, FL, 0, FL + 12); lg.addColorStop(0, rgba(gc, 0.2 * gi)); lg.addColorStop(1, rgba(gc, 0)); g.fillStyle = lg; g.fillRect(SX - 6, FL, SWD + 12, 12); g.fillRect(SX - 2, FL, SWD + 4, 12); });
        // 무대 앞 모서리(밝은 테두리 + 어두운 앞면) + 풋라이트
        px(g, "#b07842", 0, 100, W, 1); px(g, "#2a140a", 0, 101, W, 7);
        for (let x = 8; x < W; x += 16) { px(g, "#140804", x - 1, 99, 5, 2); px(g, on ? (Math.floor(ms / 300 + x) % 2 ? "#ffe08a" : "#ffc850") : "#4a3418", x, 99, 3, 1); }
        if (on) light(g, () => { g.fillStyle = "rgba(255,200,120,.12)"; for (let x = 8; x < W; x += 16) { g.beginPath(); g.ellipse(x + 1.5, 98, 7, 2, 0, 0, 6.283); g.fill(); } });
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
        // 객석 실루엣(두 줄): 스크린 빛이 머리·어깨 윗선에 걸린다. 수상자가 서면 들썩이며 박수, 카메라 플래시가 터진다
        const cheer = ms > AT + 1500, [gc, gi] = glow(ms), rim = rgba(mixA(gc, [255, 236, 190], ease((ms - STAGE) / 600)), Math.min(0.75, 0.25 + 0.35 * gi));
        for (const h of heads) {
          const b = Math.round(Math.sin(ms / (cheer ? 90 : 700) + h.ph) * (cheer ? 1 : 0.6)), y = h.y + b, r = h.r;
          g.fillStyle = h.c; g.beginPath(); g.arc(h.x, y, r, 0, 6.283); g.fill(); g.fillRect(h.x - r - 2, y + r - 1, r * 2 + 4, 8);
          px(g, rim, h.x - r + 2, y - r, r * 2 - 3, 1); px(g, rim, h.x - r + 1, y - r + 1, 1, 1); px(g, rim, h.x + r - 1, y - r + 1, 1, 1);
          px(g, rim, h.x - r - 2, y + r - 1, 2, 1); px(g, rim, h.x + r + 1, y + r - 1, 2, 1);
        }
        if (cheer) { const sl = Math.floor(ms / 120); if (hash(sl) < 0.55) { const { x, y } = heads[Math.floor(hash(sl * 3 + 1) * heads.length)]; px(g, "#ffffff", x - 1, y - 7, 3, 3); px(g, "#ffffffaa", x - 3, y - 6, 7, 1); px(g, "#ffffffaa", x, y - 9, 1, 7); } }
      },
    };
  },

  // ── 2. [서로의 우산이 된 두 사람] 상 — 신한은행 SOL 인도네시아 앱 개편 ──
  // 비바람 치는 밤의 열대 도시(번개가 한 번 치고, 야자수가 휘청이고 네온이 젖은 길에 번진다) → 두 사람이 각자 우산을 쓰고 양옆에서 걸어온다
  // → 나란히 서면 우산을 서로 쪽으로 기울여 하나의 지붕을 만든다. 비바람은 그대로지만 우산 아래만 비가 그치고 따뜻한 빛이 고인다
  umbrella() {
    const GY = 90, CB = 80, AT = 3300, WALK = 1800, BOLT = 1650;
    const rnd = seeded(23);
    // 비 두 겹: 먼 비(사람 뒤, 가늘고 흐림) · 가까운 비(사람 앞, 길고 밝음 — 우산 아래는 비가 없다)
    const dropsF = Array.from({ length: 120 }, () => [rnd() * (W + 60), rnd() * (H + 20), 0.7 + rnd() * 0.4, 2 + Math.floor(rnd() * 2)]);
    const dropsN = Array.from({ length: 70 }, () => [rnd() * (W + 60), rnd() * (H + 20), 1.1 + rnd() * 0.5, 5 + Math.floor(rnd() * 3)]);
    // 도시 두 겹: 먼 줄(안개에 흐림) · 가까운 줄(진하고 창·간판·옥상 설비)
    const far = []; for (let x = -4; x < W;) { const w = 6 + Math.floor(rnd() * 10), h = 18 + Math.floor(rnd() * 20); far.push([x, w, h]); x += w + Math.floor(rnd() * 2); }
    const city = []; for (let x = -2; x < W;) { const w = 9 + Math.floor(rnd() * 12), h = 8 + Math.floor(rnd() * 16); city.push([x, w, h, rnd()]); x += w + 1 + Math.floor(rnd() * 4); }
    const clouds = Array.from({ length: 12 }, () => [rnd() * (W + 80), 4 + rnd() * 30, 10 + rnd() * 12, rnd()]);
    const NEON = ["#ff5aa0", "#5ae0ff", "#ffd84a", "#9a7aff"];
    const signs = city.filter((_, i) => i % 3 === 1).map((b, i) => [b[0] + 2, CB - b[2] + 3, NEON[i % 4], Math.max(3, Math.min(b[1] - 4, 7))]);
    // 번개 줄기(지그재그)
    const bolt = []; { let x = 148, y = 2; while (y < CB - 24) { const nx = x + Math.round((rnd() - 0.55) * 6), ny = y + 3 + Math.floor(rnd() * 3); bolt.push([x, y, nx, ny]); x = nx; y = ny; } }
    const flashA = (ms) => { const d = ms - BOLT; return d < 0 ? 0 : d < 60 ? 1 : d < 120 ? 0.25 : d < 190 ? 0.8 : Math.max(0, 0.4 - (d - 190) / 500); };
    const puddles = [[44, 98, 13], [150, 100, 15], [98, 104, 18]];
    // 야자수: 마디 있는 휜 줄기 + 늘어진 잎(잎자루 위쪽에 밝은 테두리), 바람에 오른쪽으로 쏠린다
    const palm = (g, x, base, ms, ph, h) => {
      const sway = 3 + Math.sin(ms / 280 + ph) * 1.8 + Math.sin(ms / 130 + ph) * 0.5;
      let tx = x, ty = base;
      for (let k = 0; k < h; k++) { const u = k / h; tx = x + u * u * sway * 1.4; ty = base - k; px(g, k % 3 ? "#070a14" : "#141a30", tx, ty, 3, 1); px(g, "#4a5a8e", tx, ty, 1, 1); }
      for (let l = 0; l < 8; l++) {
        const a = -Math.PI * 1.02 + (l / 7) * Math.PI * 1.04, len = l % 2 ? 13 : 16;
        for (let s = 1; s <= len; s++) {
          const u = s / len, fx = tx + 1 + Math.cos(a) * s * 1.05 + sway * u * 1.5, fy = ty + Math.sin(a) * s * 0.5 + u * u * 9;
          px(g, "#05080f", fx, fy, 1, u < 0.5 ? 3 : 2); if (u < 0.8) px(g, "#4a5a8e", fx, fy - 1);
          if (s > 3 && s % 2 === 0) px(g, "#05080f", fx + 1, fy + 2, 1, 2 + (s > len * 0.6 ? 1 : 0)); // 잎가닥
        }
      }
      px(g, "#2a1e18", tx, ty + 1, 3, 2); // 열매
    };
    // 우산 색: 밝은 면 · 중간 · 그늘 · 안쪽
    const UC = [["#ff8e74", "#e0453a", "#a02a22", "#4a1210"], ["#80acff", "#2f62d0", "#1d3f92", "#0e1c4a"], ["#ffe28e", "#f0b030", "#ac7612", "#4e3406"], ["#80e4b4", "#2aa870", "#18764e", "#0a3622"]];
    const RAD = 12, HT = 7, PW = (2 * RAD) / 4; // 캐노피 반지름·높이·천 한 폭
    const dome = (u) => HT * Math.sqrt(Math.max(0, 1 - (u / (RAD + 0.6)) ** 2));
    const shelter = []; // 이번 프레임 우산 자리(앞 비가 피해 간다)
    const dry = (X, Y, ms) => shelter.some((s) => { if (!s || s.ms !== ms) return false; const dx = X + 0.5 - s.x, up = s.y - (Y + 0.5), u = dx * s.co - up * s.si, v = dx * s.si + up * s.co; return Math.abs(u) < RAD + 0.5 && v < dome(u) + 1 && Y < s.foot + 1; });
    return {
      cast: { ground: GY, at: AT, walk: WALK, from: "sides" },
      title: { color: "#eef6ff", shadow: "#0a1630", glow: "#6aaaff88" },
      back(g, ms) {
        const fa = flashA(ms);
        const sk = g.createLinearGradient(0, 0, 0, CB); sk.addColorStop(0, mix([12, 18, 38], [120, 130, 190], fa * 0.6)); sk.addColorStop(1, mix([46, 42, 84], [170, 170, 220], fa * 0.6)); g.fillStyle = sk; g.fillRect(0, 0, W, H);
        // 먹구름: 위는 어둡고 아랫배는 도시 불빛을 받아 밝다
        for (const [x0, y, r, s] of clouds) {
          const x = ((x0 + ms * 0.014 * (0.6 + s)) % (W + 80)) - 40;
          g.fillStyle = mix([40, 40, 80], [150, 150, 210], fa * 0.5); g.beginPath(); g.ellipse(x, y + 1.5, r * 1.6, r * 0.55, 0, 0, 6.283); g.fill();
          g.fillStyle = mix(s > 0.5 ? [26, 32, 60] : [20, 26, 50], [90, 96, 150], fa * 0.5); g.beginPath(); g.ellipse(x, y - 0.5, r * 1.6, r * 0.55, 0, 0, 6.283); g.fill();
        }
        // 번개: 먹구름 사이로 한 번 내리꽂힌다(굵은 심 + 푸른 번짐)
        if (fa > 0.5) { light(g, () => { for (const [x0, y0, x1, y1] of bolt) for (let k = 0; k <= 4; k++) { const x = lerp(x0, x1, k / 4), y = lerp(y0, y1, k / 4); px(g, "rgba(140,160,255,.45)", x - 2, y, 5, 1); px(g, "#ffffff", x, y, 2, 1); } }); }
        // 지평선 위로 번지는 도시 불빛
        { const hg = g.createLinearGradient(0, CB - 30, 0, CB); hg.addColorStop(0, "rgba(255,120,160,0)"); hg.addColorStop(1, "rgba(255,120,160,.16)"); g.fillStyle = hg; g.fillRect(0, CB - 30, W, 30); }
        // 먼 도시(안개에 흐림)
        for (const [x, w, h] of far) { px(g, "#262c52", x, CB - h, w, h); for (let wy = CB - h + 3; wy < CB - 3; wy += 5) for (let wx = x + 2; wx < x + w - 1; wx += 3) if (hash(wx * 13 + wy * 29) < 0.18) px(g, "#6a6a9a", wx, wy); }
        // 가까운 도시: 왼쪽 모서리 밝게, 창 불빛, 옥상 물탱크·안테나, 네온 간판(깜빡)
        for (const [x, w, h, q] of city) {
          const top = CB - h; px(g, "#10152a", x, top, w, h); px(g, "#1c2340", x, top, 1, h); px(g, "#1c2340", x, top, w, 1);
          if (q < 0.35) { px(g, "#10152a", x + 2, top - 3, 4, 3); px(g, "#10152a", x + 3, top - 4, 2, 1); } else if (q > 0.75) { px(g, "#10152a", x + w - 3, top - 6, 1, 6); if (Math.floor(ms / 600) % 2) px(g, "#ff4a4a", x + w - 3, top - 7); }
          for (let wy = top + 3; wy < CB - 2; wy += 4) for (let wx = x + 2; wx < x + w - 2; wx += 3) if (hash(wx * 31 + wy * 7) < 0.33) px(g, hash(wx + wy * 3) < 0.55 ? "#ffd88a" : "#8ab8ff", wx, wy, 1, 2);
        }
        for (const [x, y, c, w] of signs) if (Math.floor(ms / 400 + x) % 7) { px(g, c, x, y, w, 2); light(g, () => px(g, c + "40", x - 1, y - 1, w + 2, 4)); }
        // 야자수(바람에 휘청)
        palm(g, 24, CB + 8, ms, 0, 32); palm(g, 162, CB + 8, ms, 2, 36);
        // 젖은 인도: 안쪽 연석(밝은 선) → 앞으로 올수록 넓어지는 타일 줄, 물기에 하늘이 비친다
        for (let y = CB; y < H; y++) px(g, mix([26, 30, 54], [16, 20, 38], (y - CB) / (H - CB)), 0, y, W, 1);
        px(g, "#3a4470", 0, CB, W, 1); px(g, "#0a0e1c", 0, CB + 1, W, 1);
        for (const y of [CB + 4, CB + 8, CB + 13, CB + 19, CB + 26]) px(g, "#0c1020", 0, y, W, 1);
        if (fa > 0) px(g, `rgba(200,210,255,${fa * 0.18})`, 0, CB, W, H - CB);
        // 웅덩이: 하늘·네온이 비치고 빗방울 동그라미가 퍼진다
        for (const [x, y, r] of puddles) {
          g.fillStyle = "#2a3462"; g.beginPath(); g.ellipse(x, y, r, 2.5, 0, 0, 6.283); g.fill();
          g.fillStyle = "#3e4a84"; g.beginPath(); g.ellipse(x - 1, y - 0.5, r - 3, 1.2, 0, 0, 6.283); g.fill();
          for (let k = 0; k < 2; k++) { const sl = Math.floor(ms / 420 + k * 0.5 + x), f = (ms / 420 + k * 0.5 + x) % 1, rx = x + (hash(sl) - 0.5) * (r - 4) * 2, rr = 1 + f * 4; g.strokeStyle = `rgba(190,210,255,${0.6 * (1 - f)})`; g.lineWidth = 1; g.beginPath(); g.ellipse(Math.round(rx) + 0.5, y + 0.5, rr, rr * 0.3, 0, 0, 6.283); g.stroke(); }
        }
        // 네온·창 불빛이 젖은 길에 세로로 흔들리며 번진다
        for (const [x, , c, w] of signs) for (let k = 0; k < 10; k++) if (hash(k * 17 + Math.floor(ms / 120) + x) < 0.7) px(g, c + (k < 4 ? "77" : "44"), x + Math.round(Math.sin(ms / 200 + k) * 1.2), CB + 2 + k * 2, w, 1);
        // 먼 비(사람 뒤)
        const sway = Math.sin(ms / 900) * 6;
        g.fillStyle = "rgba(150,176,240,.35)";
        for (const [x0, y0, v, len] of dropsF) {
          const yy = y0 + ms * 0.15 * v, y = (yy % (H + 20)) - 10, x = (((x0 + yy * 0.4 + sway) % (W + 60)) + W + 60) % (W + 60) - 30;
          for (let k = 0; k < len; k++) g.fillRect(Math.round(x - k * 0.4), Math.round(y - k), 1, 1);
        }
      },
      // 사람마다 우산: 걸을 땐 바람에 흔들리며 곧게, 서면 짝 쪽으로 기울여 하나의 지붕이 된다
      prop(g, p) {
        const c = UC[p.i % UC.length], dir = p.n < 2 ? 0 : p.x < p.cx ? 1 : -1, lean = p.stand < 0 ? 0 : ease(p.stand / 700) * dir;
        const hx = p.r < 1 ? p.x + (p.fromL ? 4 : -4) : p.x + (dir || 1) * 6, hy = p.foot - 12;
        const wob = p.stand < 0 ? Math.sin(p.ms / 110 + p.i * 2) * 0.07 + Math.sin(p.ms / 47 + p.i) * 0.03 : 0;
        const th = lean * 0.24 + wob, co = Math.cos(th), si = Math.sin(th);
        const pvx = hx, pvy = p.foot - 31; // 자루 끝(캐노피 가운데) — 우산은 내 머리 위, 가장자리만 짝 쪽으로 기운다
        shelter[p.i] = { x: pvx, y: pvy, co, si, foot: p.foot, ms: p.ms };
        // 캐노피 좌표(u: 가장자리 방향, v: 위쪽) → 화면 좌표. 기울면 짝 쪽 가장자리가 내려가고 꼭대기가 짝 쪽으로 간다
        const at = (u, v) => [pvx + u * co + v * si, pvy + u * si - v * co];
        // 둘 다 서면 우산 아래에 따뜻한 빛이 고인다
        if (p.stand > 300) { const a = 0.16 * ease((p.stand - 300) / 600); light(g, () => { const rg = g.createRadialGradient(pvx, pvy + 14, 2, pvx, pvy + 14, 20); rg.addColorStop(0, `rgba(255,200,130,${a})`); rg.addColorStop(1, "rgba(255,200,130,0)"); g.fillStyle = rg; g.fillRect(pvx - 20, pvy - 6, 40, 40); }); }
        // 자루(손 → 캐노피 가운데) + J자 손잡이
        const steps = Math.round(hy - pvy);
        for (let s = 0; s <= steps; s++) px(g, s > steps - 3 ? "#8a8a9a" : "#2a2028", lerp(hx, pvx, s / steps), hy - s);
        const hd = dir || 1; px(g, "#3a2418", hx, hy + 1); px(g, "#3a2418", hx - hd, hy + 2); px(g, "#3a2418", hx - 2 * hd, hy + 1); px(g, "#3a2418", hx - 2 * hd, hy);
        // 캐노피: 화면 픽셀마다 거꾸로 돌려 돔 안인지 본다(기울어도 구멍이 생기지 않는다)
        // 천 네 폭은 가운데가 볼록(밝음), 살 자리는 골(어두움), 왼쪽 위가 밝다. 가장자리는 살 사이가 오목하게 들린다
        for (let Y = Math.floor(pvy - 14); Y <= pvy + 7; Y++) for (let X = Math.floor(pvx - 15); X <= pvx + 15; X++) {
          const dx = X + 0.5 - pvx, up = pvy - (Y + 0.5), u = dx * co - up * si, v = dx * si + up * co;
          if (Math.abs(u) > RAD + 0.5 || v > dome(u) + 0.5) continue;
          const pf = (((u + RAD) % PW) + PW) % PW / PW, scal = 1.3 * Math.sin(Math.PI * pf);
          if (v < scal - 0.6) continue;
          if (v < scal + 0.5) { px(g, c[3], X, Y); continue; } // 안쪽(밑단)
          const rib = pf < 0.09 || pf > 0.91, b = 0.45 * Math.sin(Math.PI * pf) + 0.45 - (u / RAD) * 0.25 + (v / HT) * 0.2;
          px(g, rib ? c[2] : b > 0.82 ? c[0] : b > 0.42 ? c[1] : c[2], X, Y);
          if (u < -3 && u > -8 && v > dome(u) - 1.6 && v < dome(u) - 0.2) px(g, "#ffffff66", X, Y); // 젖은 윗면 반짝임
        }
        for (let k = 0; k <= 4; k++) { const [x, y] = at(-RAD + k * PW, 0); px(g, "#c8c8d8", x, y); } // 살 끝
        { const [x, y] = at(0, HT + 1); px(g, "#2a2028", x, y); px(g, "#8a8a9a", x, y - 1); } // 꼭지
        // 우산 위로 튀는 빗방울 + 살 끝에서 떨어지는 물방울
        const sl = Math.floor(p.ms / 90) * 5 + p.i * 101;
        for (let q = 0; q < 3; q++) { const u = hash(sl + q) * 2 * (RAD - 1) - RAD + 1, [x, y] = at(u, dome(u) + 2); px(g, "#d8e6ff", x, y); if (q === 0) { px(g, "#d8e6ff88", x - 1, y - 1); px(g, "#d8e6ff88", x + 1, y - 1); } }
        for (let k = 0; k <= 4; k += 2) { const f = ((p.ms + k * 170 + p.i * 90) % 520) / 520, [x, y] = at(-RAD + k * PW, 0); px(g, `rgba(200,220,255,${0.9 - f * 0.6})`, x, y + 1 + f * 10, 1, 2); }
      },
      front(g, ms) {
        // 가까운 비(사람 앞): 굵고 밝게, 바람에 비스듬히 — 우산 아래 자리는 비가 피해 간다
        const sway = Math.sin(ms / 900) * 6;
        g.fillStyle = "rgba(196,214,255,.62)";
        for (const [x0, y0, v, len] of dropsN) {
          const yy = y0 + ms * 0.2 * v, y = (yy % (H + 20)) - 10, x = (((x0 + yy * 0.45 + sway) % (W + 60)) + W + 60) % (W + 60) - 30;
          for (let k = 0; k < len; k++) { const X = Math.round(x - k * 0.45), Y = Math.round(y - k); if (!dry(X, Y, ms)) g.fillRect(X, Y, 1, 1); }
        }
        // 길에 튀는 빗방울(왕관 모양)
        for (let i = 0; i < 18; i++) {
          const sl = Math.floor(ms / 80) * 18 + i, x = Math.floor(hash(sl) * W), y = CB + 3 + Math.floor(hash(sl + 999) * (H - CB - 4));
          if (dry(x, y - 2, ms)) continue;
          px(g, "#b4c8ff99", x - 1, y - 1); px(g, "#b4c8ff99", x + 1, y - 1); px(g, "#b4c8ff66", x, y - 2); px(g, "#b4c8ff55", x, y);
        }
        // 번개 순간 화면 전체가 하얗게 번쩍
        const fa = flashA(ms); if (fa > 0.5) px(g, `rgba(220,228,255,${(fa - 0.5) * 0.3})`, 0, 0, W, H);
      },
    };
  },

  // ── 3. [믿음을 남긴 사람들] 상 — 2026년 KB손해보험 운영 ──
  // 해 질 녘 돌길 골목, 무쇠 가로등이 하나씩 켜지며 바닥에 둥근 빛 웅덩이를 만든다 → 낮과 밤이 두 번 지나는 동안(두 해) 매일 밤 등불을 밝히고, 창 불빛이 하나둘 늘어난다
  // → 마지막 밤: 모든 등불·창이 켜지고 빛 알갱이가 오래 피어오른다. 그 불빛 아래로 수상자가 빛기둥 속에서 나타나 선다
  lanterns() {
    const GY = 96, HB = 80, LY = 50, AT = 4000;
    const POSTS = [30, 57, 83, 109, 135, 162];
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
    const WALLS = [[206, 156, 122], [174, 132, 108], [220, 182, 140], [156, 118, 130], [190, 164, 142]];
    const houses = []; for (let x = -4; x < W;) { const w = 18 + Math.floor(rnd() * 9), h = 15 + Math.floor(rnd() * 8); houses.push({ x, w, h, c: houses.length % WALLS.length, roof: rnd() < 0.55, door: rnd() < 0.5 ? x + 3 + Math.floor(rnd() * (w - 10)) : -1 }); x += w + 1; }
    const motes = Array.from({ length: 36 }, (_, i) => [POSTS[i % POSTS.length], rnd() * 40, rnd() * 6.28, 0.6 + rnd() * 0.6]);
    // 돌길: 앞으로 올수록 돌이 크고 줄이 넓다(원근)
    const ROWS = [HB, HB + 2, HB + 4, HB + 7, HB + 10, HB + 14, HB + 19, HB + 25, H + 1];
    const stones = []; ROWS.slice(0, -1).forEach((y0, r) => { const h = ROWS[r + 1] - y0, w = 3 + h * 2, off = r % 2 ? w / 2 : 0; for (let x = -off; x < W; x += w) stones.push([Math.round(x), y0, Math.round(w) - 1, h - 1, hash(r * 97 + x) * 0.16]); });
    const N = [32, 28, 54]; // 밤 색
    const nm = (c, k) => mix(c, N, k);
    return {
      cast: { ground: GY, at: AT, walk: 1500, from: "sides" },
      title: { color: "#fff8e6", shadow: "#2a1a0a", glow: "#ffc86a88" },
      back(g, ms) {
        const s = sky(ms), dk = s.n * 0.68;
        const sk = g.createLinearGradient(0, 0, 0, HB); sk.addColorStop(0, rgba(s.top)); sk.addColorStop(1, rgba(s.bot)); g.fillStyle = sk; g.fillRect(0, 0, W, H);
        if (s.n > 0.5) for (const [x, y, r] of stars) px(g, `rgba(255,250,220,${(s.n - 0.5) * 2 * (0.5 + 0.5 * Math.sin(ms / 300 + r * 9))})`, x, y);
        // 해(낮에만, 하늘을 가로지름 — 둘레에 빛무리) · 초승달(밤)
        const sd = (ms - 1950) / 1400;
        if (sd > 0 && sd < 1) { const sx = lerp(30, 170, sd), sy = HB - 8 - Math.sin(sd * Math.PI) * 26; light(g, () => { g.fillStyle = "rgba(255,230,150,.25)"; g.beginPath(); g.arc(sx, sy, 9, 0, 6.283); g.fill(); }); g.fillStyle = "#fff4b8"; g.beginPath(); g.arc(sx, sy, 5, 0, 6.283); g.fill(); }
        if (s.n > 0.85) { const a = (s.n - 0.85) / 0.15; g.fillStyle = `rgba(250,244,214,${a})`; g.beginPath(); g.arc(122, 47, 5, 0, 6.283); g.fill(); g.fillStyle = rgba(mixA(s.top, s.bot, 0.7), a); g.beginPath(); g.arc(125, 45, 4.5, 0, 6.283); g.fill(); }
        // 집: 벽(오른쪽 옆면은 그늘) · 처마 그림자 · 기와 줄 · 굴뚝 · 문 · 창틀과 창턱. 밤이 되면 창이 켜진다(둘째 밤엔 거의 모두)
        for (const hs of houses) {
          const top = HB - hs.h, base = WALLS[hs.c];
          px(g, nm(base, dk), hs.x, top, hs.w, hs.h); px(g, nm(base.map((v) => v * 0.78), dk), hs.x + hs.w - 3, top, 3, hs.h);
          px(g, nm(base.map((v) => v * 0.62), dk), hs.x, top, hs.w, 1); // 처마 밑 그림자
          const roofC = [150, 70, 60], roofD = [110, 48, 44];
          if (hs.roof) {
            for (let j = 0; j < 7; j++) { px(g, nm(j % 2 ? roofD : roofC, dk), hs.x - 2 + j, top - 7 + j, hs.w + 4 - j * 2, 1); }
            px(g, nm([190, 100, 84], dk), hs.x + 4, top - 7, hs.w - 8, 1);
          } else {
            px(g, nm(roofC, dk), hs.x - 1, top - 3, hs.w + 2, 3); px(g, nm([190, 100, 84], dk), hs.x - 1, top - 3, hs.w + 2, 1); px(g, nm(roofD, dk), hs.x - 1, top - 1, hs.w + 2, 1);
            px(g, nm([120, 60, 50], dk), hs.x + hs.w - 7, top - 8, 4, 5); px(g, nm([90, 44, 40], dk), hs.x + hs.w - 8, top - 9, 6, 1);
          }
          for (let wx = hs.x + 3; wx + 5 <= hs.x + hs.w - 3; wx += 8) for (let wy = top + 3; wy + 5 <= HB - 4; wy += 8) {
            if (hs.door >= 0 && wx + 5 > hs.door - 1 && wx < hs.door + 6 && wy + 5 > HB - 10) continue;
            const hv = hash(wx * 53 + wy * 17), on = s.n > 0.55 && (ms < 2500 ? hv < 0.35 : hv < cl((ms - 3500) / 1200) * 0.95);
            px(g, nm([80, 60, 52], dk), wx - 1, wy - 1, 7, 7); // 창틀
            px(g, on ? "#ffd27a" : nm([130, 160, 200], dk), wx, wy, 5, 5);
            if (on) { px(g, "#fff0b8", wx, wy, 2, 2); px(g, "#e8a850", wx, wy + 4, 5, 1); } else px(g, nm([200, 220, 240], dk), wx, wy, 1, 1);
            px(g, nm([70, 50, 44], dk), wx + 2, wy, 1, 5); px(g, nm([70, 50, 44], dk), wx, wy + 2, 5, 1);
            px(g, nm(base.map((v) => Math.min(255, v * 1.2)), dk), wx - 1, wy + 6, 7, 1); // 창턱
          }
          if (hs.door >= 0) { const dx = hs.door; px(g, nm([90, 54, 40], dk), dx, HB - 9, 5, 9); px(g, nm([120, 76, 54], dk), dx + 1, HB - 8, 3, 8); px(g, s.n > 0.55 ? "#ffcf70" : nm([150, 170, 200], dk), dx + 1, HB - 8, 3, 1); px(g, "#d8b060", dx + 3, HB - 4); }
        }
        // 돌길: 돌마다 윗면은 밝고 틈은 어둡다
        const dkG = s.n * 0.8;
        px(g, nm([70, 62, 60], dkG), 0, HB, W, H - HB);
        for (const [x, y, w, h, v] of stones) { px(g, nm([156 - v * 200, 144 - v * 200, 136 - v * 200], dkG), x, y, w, h); px(g, nm([186, 176, 166], dkG), x + 1, y, w - 2, 1); }
        px(g, nm([60, 50, 50], dkG), 0, HB, W, 1);
        // 가로등이 바닥에 만드는 빛 웅덩이(켜진 등만)
        light(g, () => POSTS.forEach((x, i) => {
          if (!lit(i, ms)) return;
          const a = 0.16 + 0.36 * s.n, rg = g.createRadialGradient(x + 1, 92, 1, x + 1, 92, 16);
          rg.addColorStop(0, `rgba(255,196,110,${a})`); rg.addColorStop(1, "rgba(255,196,110,0)"); g.fillStyle = rg; g.save(); g.translate(x + 1, 92); g.scale(1, 0.28); g.translate(-x - 1, -92); g.fillRect(x - 16, 76, 34, 32); g.restore();
        }));
        // 무쇠 가로등: 받침 · 장식 고리 있는 기둥(왼쪽 밝게) · 팔걸이 · 지붕 있는 유리 등(켜지면 속이 하얗게 달아오른다)
        POSTS.forEach((x, i) => {
          const on = lit(i, ms), iron = nm([64, 56, 70], s.n * 0.7), ironL = nm([120, 110, 128], s.n * 0.7), ironD = nm([30, 24, 36], s.n * 0.7);
          px(g, ironD, x - 2, 86, 6, 3); px(g, iron, x - 1, 85, 4, 1); px(g, ironL, x - 2, 86, 1, 2); // 받침
          px(g, iron, x, LY + 5, 2, 80 - LY); px(g, ironL, x, LY + 5, 1, 80 - LY); // 기둥
          px(g, iron, x - 1, 70, 4, 2); px(g, ironL, x - 1, 70, 1, 2); // 장식 고리
          px(g, iron, x - 1, LY + 5, 4, 1); // 등 받침
          px(g, ironD, x - 2, LY - 5, 6, 1); px(g, iron, x - 3, LY - 4, 8, 1); px(g, ironL, x - 3, LY - 4, 3, 1); px(g, iron, x, LY - 6, 2, 1); // 지붕 + 꼭지
          px(g, ironD, x - 2, LY - 3, 6, 8); // 유리 틀
          px(g, on ? "#ffd070" : nm([110, 130, 160], s.n * 0.6), x - 1, LY - 2, 4, 6);
          if (on) { px(g, "#fff8d8", x, LY - 1, 2, 3); px(g, "#ffe8a0", x - 1, LY - 2, 1, 6); } else px(g, nm([200, 214, 236], s.n * 0.6), x - 1, LY - 2, 1, 2);
        });
      },
      front(g, ms) {
        const s = sky(ms), fin = cl((ms - L2 - 800) / 1000);
        light(g, () => POSTS.forEach((x, i) => {
          if (!lit(i, ms)) return;
          const a = (0.25 + 0.55 * s.n) * (1 + 0.3 * fin), rg = g.createRadialGradient(x + 1, LY + 1, 0, x + 1, LY + 1, 16);
          rg.addColorStop(0, `rgba(255,210,120,${0.5 * a})`); rg.addColorStop(0.35, `rgba(255,200,110,${0.2 * a})`); rg.addColorStop(1, "rgba(255,210,120,0)"); g.fillStyle = rg; g.fillRect(x - 15, LY - 15, 32, 32);
          // 켜지는 순간 퍼지는 고리
          for (const t0 of [L1 + i * 120, L2 + i * 120]) { const d = ms - t0; if (d >= 0 && d < 260) ring(g, x + 1, LY + 1, Math.round(2 + d / 40), `rgba(255,240,180,${1 - d / 260})`); }
        }));
        // 마지막 밤: 등불에서 빛 알갱이가 천천히 피어오른다(떠난 뒤에도 남는 빛)
        if (fin > 0) for (const [x0, y0, ph, v] of motes) {
          const y = LY - 6 - ((ms * 0.012 * v + y0) % 44), x = x0 + 1 + Math.sin(ms / 500 + ph) * 3, a = fin * (1 - (LY - 6 - y) / 44);
          px(g, `rgba(255,220,140,${a})`, x, y);
        }
      },
    };
  },

  // ── 4. [차곡차곡, 완성의 힘] 상 — 미래에셋증권 모바일웹 리뉴얼 개발 ──
  // 빈 휴대폰 화면에 작은 조각이 한 칸씩 떨어져 아래부터 차곡차곡 쌓인다 → 첫 화면이 완성되면 옆 화면들도 연달아 채워진다
  // → 다섯 화면이 한꺼번에 켜지고(오픈) 반짝임이 터진다 → 완성된 화면 앞으로 수상자가 걸어 나온다
  blocks() {
    // 폰은 앞면(검은 유리) + 금속 테두리(왼쪽이 밝음) + 오른쪽 옆면 두께 + 버튼 + 바닥 그림자·반사. 가운데가 주인공(크고 앞), 옆·끝은 뒤로 물러나 작고 흐리다
    // 화면은 와이어프레임 빈 칸 → UI 조각(머리띠·배너·카드·그래프·목록·버튼·탭바)이 위에서 떨어져 아래부터 차곡차곡 쌓인다(착지마다 폰이 1px 눌림)
    const GY = 100, FL = 84, DONE = 3650, CX = 96;
    const ORG = "#f58220", ORG2 = "#ffb066", ORGD = "#c85e12", NAVY = "#0b3a70", BLUE = "#2f6cf0", INK = "#9aa3b8", LINE = "#e2e5ee";
    const PHN = [
      { cx: 22, base: 84, sw: 16, sh: 26, fog: 0.5, t0: 2760, gap: 90, fall: 130, ui: 3 },
      { cx: 170, base: 84, sw: 16, sh: 26, fog: 0.5, t0: 2840, gap: 90, fall: 130, ui: 4 },
      { cx: 56, base: 88, sw: 22, sh: 35, fog: 0.26, t0: 2380, gap: 120, fall: 150, ui: 1 },
      { cx: 136, base: 88, sw: 22, sh: 35, fog: 0.26, t0: 2460, gap: 120, fall: 150, ui: 2 },
      { cx: CX, base: 93, sw: 30, sh: 47, fog: 0, t0: 300, gap: 290, fall: 270, ui: 0, hero: 1 },
    ];
    // 화면 구성(위 → 아래, 높이 합 47 기준)
    const UIS = [
      [["nav", 5], ["banner", 9], ["cards", 8], ["chart", 9], ["list", 6], ["btn", 5], ["tab", 5]],
      [["nav", 5], ["chart", 12], ["list", 7], ["list", 7], ["cards", 9], ["tab", 7]],
      [["nav", 5], ["banner", 10], ["list", 7], ["cards", 9], ["list", 6], ["btn", 5], ["tab", 5]],
      [["nav", 5], ["cards", 10], ["chart", 12], ["list", 7], ["btn", 6], ["tab", 7]],
      [["nav", 5], ["banner", 12], ["chart", 11], ["list", 7], ["btn", 6], ["tab", 6]],
    ];
    for (const P of PHN) {
      const big = !!P.hero; P.bz = big ? 2 : 1; P.tp = big ? 5 : P.sw > 20 ? 4 : 3; P.bp = big ? 4 : P.sw > 20 ? 3 : 2; P.sd = big ? 2 : 1;
      P.fw = P.sw + P.bz * 2; P.fh = P.sh + P.tp + P.bp;
      const lay = UIS[P.ui], n = lay.length, k = P.sh / 47; let cum = 0;
      P.slots = lay.map(([ty, h], j) => { const y0 = Math.round(cum * k); cum += h; return { ty, y0, h: Math.round(cum * k) - y0, t: P.t0 + (n - 1 - j) * P.gap }; }); // 아래 칸부터 떨어진다
      P.last = P.t0 + (n - 1) * P.gap + P.fall;
    }
    const HERO = PHN[4];
    // 뒤 벽: 수많은 작은 화면 — 다 완성되면 가운데부터 물결처럼 켜진다
    const WALL = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 20; c++) { const x = 2 + c * 10 + (r % 2) * 5, y = 28 + r * 13; if (x > W - 7) continue; WALL.push([x, y, DONE + 60 + Math.hypot(x + 3 - CX, (y + 5 - 60) * 1.6) * 4.5, hash(r * 31 + c)]); }
    function piece(g, ty, x, y, w, h) {
      const m = w >= 26 ? 2 : 1;
      switch (ty) {
        case "nav": px(g, "#ffffff", x, y, w, h); px(g, ORG, x + m, y + ((h - 2) >> 1), 2, 2); px(g, NAVY, x + m + 3, y + ((h - 1) >> 1), Math.round(w * 0.32), 1); px(g, INK, x + w - m - 2, y + ((h - 2) >> 1), 2, 2); px(g, LINE, x, y + h - 1, w, 1); break;
        case "banner": {
          px(g, ORG, x, y, w, h); px(g, ORG2, x, y, w, 1); px(g, ORGD, x, y + h - 1, w, 1);
          px(g, "#ffffff", x + m, y + 2, Math.round(w * 0.42), 1); if (h >= 7) px(g, "#ffe0c2", x + m, y + 4, Math.round(w * 0.28), 1);
          if (w >= 20 && h >= 8) { const ax = x + w - m - 7, ay = y + h - 3, pts = [0, 1, 2, 1, 2, 3, 4]; pts.forEach((v, i) => px(g, "#ffffff", ax + i, ay - v)); px(g, "#ffffff", ax + 5, ay - 4); px(g, "#ffffff", ax + 6, ay - 3); }
          else px(g, "#ffe0c2", x + w - m - 3, y + h - 4, 2, 2);
          break;
        }
        case "cards": {
          px(g, "#eef0f6", x, y, w, h); const gp = m, cw = Math.floor((w - 3 * gp) / 2);
          for (let j = 0; j < 2; j++) { const cx0 = x + gp + j * (cw + gp + (j ? (w - 3 * gp) % 2 : 0)); px(g, "#ffffff", cx0, y + 1, cw, h - 3); px(g, "#cfd4e2", cx0, y + h - 2, cw, 1); px(g, j ? NAVY : ORG, cx0 + 1, y + 2, 2, 2); if (h >= 6) px(g, INK, cx0 + 1, y + h - 4, cw - 2, 1); }
          break;
        }
        case "chart": {
          px(g, "#ffffff", x, y, w, h); px(g, INK, x + m, y + 1, Math.round(w * 0.25), 1);
          const n = w - m * 2; let py = -1;
          for (let i = 0; i < n; i++) {
            const f = i / (n - 1), v = 0.1 + 0.72 * f + 0.14 * Math.sin(i * 1.4) * (1 - f * 0.5), yv = y + h - 2 - Math.round(v * (h - 5)), xx = x + m + i;
            px(g, "#dde8ff", xx, yv + 1, 1, y + h - 1 - (yv + 1));
            if (py >= 0) px(g, BLUE, xx, Math.min(py, yv), 1, Math.abs(py - yv) + 1); else px(g, BLUE, xx, yv);
            py = yv;
          }
          px(g, ORG, x + w - m - 1, py - 1, 2, 2); px(g, LINE, x, y + h - 1, w, 1);
          break;
        }
        case "list": {
          px(g, "#ffffff", x, y, w, h); const ic = w >= 26 ? 3 : 2;
          px(g, "#ffd3ad", x + m, y + ((h - ic) >> 1), ic, ic); px(g, "#3a4256", x + m + ic + 2, y + 2, Math.round(w * 0.38), 1);
          if (h >= 6) px(g, INK, x + m + ic + 2, y + 4, Math.round(w * 0.24), 1);
          px(g, ORG, x + w - m - 4, y + 2, 3, 1); px(g, LINE, x, y + h - 1, w, 1);
          break;
        }
        case "btn": {
          px(g, "#ffffff", x, y, w, h);
          px(g, ORG, x + m + 1, y + 1, w - 2 * m - 2, h - 2); px(g, ORG, x + m, y + 2, w - 2 * m, Math.max(1, h - 4)); px(g, ORG2, x + m + 1, y + 1, w - 2 * m - 2, 1);
          const tw = Math.round(w * 0.3); px(g, "#ffffff", x + ((w - tw) >> 1), y + (h >> 1), tw, 1);
          break;
        }
        case "tab": {
          px(g, "#f6f7fa", x, y, w, h); px(g, LINE, x, y, w, 1);
          for (let j = 0; j < 4; j++) px(g, j ? INK : ORG, x + Math.round(((j + 0.5) * w) / 4) - 1, y + 2, 2, 2);
          if (h >= 5) px(g, "#20223a", x + Math.round(w * 0.32), y + h - 1, Math.round(w * 0.36), 1);
          break;
        }
      }
    }
    function phone(g, P, ms, on) {
      const { fw, fh, sd, bz, tp } = P;
      let bump = 0, landY = -1;
      for (const s of P.slots) { const d = ms - s.t - P.fall; if (d >= 0 && d < 70) { bump = 1; landY = s.y0 + s.h; } }
      const x = P.cx - (fw >> 1), y = P.base - fh + bump, sx = x + bz, sy = y + tp, big = !!P.hero;
      // 몸체: 오른쪽 옆면(두께) → 앞면 → 금속 테두리(왼쪽·위 밝음, 오른쪽·아래 어둠) → 버튼
      px(g, "#120f24", x + fw - 1, y + 1, sd + 1, fh - 2); px(g, "#1d1938", x + fw, y + 2, sd, 2);
      if (big) px(g, "#5c5690", x + fw + 1, y + 12, 1, 6);
      px(g, "#07060e", x + 1, y, fw - 2, fh); px(g, "#07060e", x, y + 1, fw, fh - 2);
      px(g, "#8a84bc", x, y + 2, 1, fh - 4); px(g, "#5e5890", x + 2, y, fw - 4, 1); px(g, "#8a84bc", x + 1, y + 1, 1, 1);
      px(g, "#2c2848", x + fw - 1, y + 2, 1, fh - 4); px(g, "#2c2848", x + 2, y + fh - 1, fw - 4, 1);
      if (big) { px(g, "#6a64a0", x - 1, y + 10, 1, 4); px(g, "#6a64a0", x - 1, y + 16, 1, 4); }
      px(g, "#000000", P.cx - (big ? 4 : 2), y + (big ? 2 : 1), big ? 8 : 4, big ? 2 : 1); // 카메라 섬
      // 화면
      px(g, "#110f1f", sx, sy, P.sw, P.sh);
      g.save(); g.beginPath(); g.rect(sx, sy, P.sw, P.sh); g.clip();
      for (const s of P.slots) {
        const ty = sy + s.y0, q = (ms - s.t) / P.fall;
        if (q < 0) { // 아직 빈 칸: 점선 와이어프레임(곧 떨어질 칸은 주황으로 깜빡)
          const nxt = ms > s.t - 240; if (!big && !nxt) continue; // 와이어프레임은 주인공 폰만, 옆 폰은 다음 칸만
          const c = nxt && Math.floor(ms / 80) % 2 ? ORG : "#2e2a52";
          for (let xx = sx + 1; xx < sx + P.sw - 1; xx += 2) { px(g, c, xx, ty + 1); px(g, c, xx, ty + s.h - 1); }
          for (let yy = ty + 1; yy < ty + s.h; yy += 2) { px(g, c, sx + 1, yy); px(g, c, sx + P.sw - 2, yy); }
          continue;
        }
        if (q < 1) { // 떨어지는 조각 + 속도선
          const yy = Math.round(lerp(sy - s.h, ty, q * q));
          piece(g, s.ty, sx, yy, P.sw, s.h); px(g, "rgba(0,0,0,.35)", sx, yy + s.h, P.sw, 1);
          if (big) { px(g, "rgba(255,190,130,.5)", sx + 3, yy - 5, 1, 4); px(g, "rgba(255,190,130,.5)", sx + P.sw - 4, yy - 6, 1, 5); px(g, "rgba(255,190,130,.3)", sx + (P.sw >> 1), yy - 4, 1, 3); }
          continue;
        }
        piece(g, s.ty, sx, ty, P.sw, s.h);
        const d = ms - s.t - P.fall; if (d < 130) px(g, `rgba(255,255,255,${0.75 * (1 - d / 130)})`, sx, ty, P.sw, s.h);
      }
      // 유리 반사(대각선 띠)
      for (let i = 0; i < P.sh * 0.7; i++) px(g, "rgba(255,255,255,.07)", sx + P.sw - 3 - Math.round(i * 0.6), sy + i, 3, 1);
      // 켜짐: 하얀 섬광
      if (ms >= DONE && ms < DONE + 320) px(g, `rgba(255,255,255,${0.85 * (1 - (ms - DONE) / 320)})`, sx, sy, P.sw, P.sh);
      g.restore();
      // 첫 화면 완성: 테두리가 한 번 빛난다
      if (big && ms > P.last && ms < P.last + 360) { const a = 1 - (ms - P.last) / 360; light(g, () => { g.strokeStyle = `rgba(255,170,90,${a})`; g.lineWidth = 1; g.strokeRect(x - 1.5, y - 1.5, fw + sd + 3, fh + 3); }); }
      // 착지 불똥(주인공 폰): 조각이 닿은 높이에서 양옆으로 튄다
      if (big && landY >= 0) { px(g, "#ffd6a8", x - 2, sy + landY - 1); px(g, "#ffd6a8", x + fw + sd + 1, sy + landY - 1); }
      // 원근 안개(뒤로 물러난 폰)
      if (P.fog) px(g, `rgba(22,19,44,${P.fog * (1 - 0.45 * on)})`, x - 1, y - 1, fw + sd + 2, fh + 2);
      // 바닥 반사 → 접지 그림자
      const R = Math.min(12, H - P.base - 1);
      for (let r = 0; r < R; r++) { g.globalAlpha = (0.2 + 0.14 * on) * (1 - r / R); g.drawImage(g.canvas, x - 1, P.base - 2 - r, fw + sd + 2, 1, x - 1, P.base + r, fw + sd + 2, 1); }
      g.globalAlpha = 1;
      px(g, "rgba(0,0,0,.5)", x - 1, P.base, fw + sd + 2, 1); px(g, "rgba(0,0,0,.22)", x - 3, P.base + 1, fw + sd + 6, 1);
    }
    return {
      cast: { ground: GY - 5, at: DONE + 50, walk: 1500, from: "sides" },
      title: { color: "#ffffff", shadow: "#1a1430", glow: "#ff9a3a88" },
      back(g, ms) {
        const on = cl((ms - DONE) / 300);
        const bg = g.createLinearGradient(0, 0, 0, FL); bg.addColorStop(0, "#0f0d22"); bg.addColorStop(1, "#262048"); g.fillStyle = bg; g.fillRect(0, 0, W, H);
        // 뒤 벽의 작은 화면들
        for (const [x, y, t, h] of WALL) {
          if (ms < t) { px(g, "#1c1938", x, y, 6, 10); px(g, "#2a2650", x, y, 6, 1); continue; }
          px(g, "#f4f5fa", x, y, 6, 10); px(g, h < 0.5 ? ORG : NAVY, x, y, 6, 3); px(g, "#c0c6d6", x + 1, y + 4, 4, 1); px(g, h < 0.3 ? BLUE : "#c0c6d6", x + 1, y + 6, 3, 1); px(g, "#c0c6d6", x + 1, y + 8, 4, 1);
          px(g, `rgba(22,19,44,${ms - t < 110 ? 0.15 : 0.7})`, x, y, 6, 10);
        }
        // 주인공 폰 위 스포트라이트
        light(g, () => { const rg = g.createRadialGradient(CX, 66, 4, CX, 66, 56); rg.addColorStop(0, "rgba(120,100,220,.16)"); rg.addColorStop(1, "rgba(120,100,220,0)"); g.fillStyle = rg; g.fillRect(CX - 56, 10, 112, 98); });
        // 반들반들한 바닥 + 원근선
        const fg = g.createLinearGradient(0, FL, 0, H); fg.addColorStop(0, "#231f44"); fg.addColorStop(1, "#0e0c1e"); g.fillStyle = fg; g.fillRect(0, FL, W, H - FL);
        px(g, "#433d78", 0, FL, W, 1);
        g.fillStyle = "rgba(255,255,255,.035)"; for (let i = -8; i <= 8; i++) for (let y = FL + 1; y < H; y++) g.fillRect(Math.round(CX + i * (11 + 34 * ((y - FL) / (H - FL)))), y, 1, 1);
        for (const P of PHN) phone(g, P, ms, on);
      },
      front(g, ms) {
        if (ms < DONE) return;
        const on = cl((ms - DONE) / 400), pulse = 0.5 + 0.5 * Math.sin(ms / 260);
        light(g, () => PHN.forEach((P) => { const cy = P.base - P.fh / 2, r = P.fw * 1.3; const rg = g.createRadialGradient(P.cx, cy, 4, P.cx, cy, r); rg.addColorStop(0, `rgba(255,160,80,${(P.hero ? 0.22 : 0.12) * (0.75 + 0.25 * pulse) * on})`); rg.addColorStop(1, "rgba(255,160,80,0)"); g.fillStyle = rg; g.fillRect(P.cx - r, cy - r, r * 2, r * 2); }));
        // 켜지는 순간 주인공 폰에서 반짝이가 사방으로 터진다
        const bt = ms - DONE;
        if (bt < 900) { const cy = HERO.base - HERO.fh / 2, f = ease(bt / 900); for (let i = 0; i < 18; i++) { const an = (i / 18) * 6.283 + 0.2, rr = 10 + f * (34 + (i % 3) * 8); px(g, i % 2 ? "#fff2d0" : ORG2, CX + Math.cos(an) * rr * 1.3, cy + Math.sin(an) * rr * 0.8, bt < 450 ? 2 : 1, bt < 450 ? 2 : 1); } }
        for (let i = 0; i < 5; i++) {
          const sl = Math.floor(ms / 180) * 5 + i, P = PHN[Math.floor(hash(sl) * PHN.length)], x = P.cx - P.fw / 2 - 3 + Math.floor(hash(sl + 7) * (P.fw + 6)), y = P.base - P.fh - 3 + Math.floor(hash(sl + 13) * (P.fh * 0.7)), c = hash(sl + 3) < 0.5 ? "#fff6c0" : "#ffc07a";
          px(g, c, x, y); px(g, c, x - 1, y); px(g, c, x + 1, y); px(g, c, x, y - 1); px(g, c, x, y + 1);
        }
      },
    };
  },

  // ── 5. [지도 그리다 도시를 지었네] 상 — 케이뱅크 SPA 채널개편 ──
  // 낡은 지도 위로 빨간 점선이 이리저리 헤매며 길을 낸다(막다른 길엔 ×) → 끝에 깃발이 꽂히면 지도가 땅으로 눕고
  // → 그 위로 같은 모듈(창문 칸)로 된 건물이 차례로 솟아 도시가 된다 → 밤이 되어 창에 불이 켜지고 축하 불꽃 → 수상자 입장
  citymap() {
    // 1) 책상 위 접힌 종이 지도(접은 자국·그을린 테두리·말린 모서리·나침반·산·호수·강) 위를 연필이 빨간 점선으로 헤매며 길을 낸다(막다른 길엔 ×)
    // 2) 길 끝(가운데)에 깃발이 꽂힌다 → 지도가 뒤로 눕혀져 땅(원근 평면)이 되고 노을 하늘이 드러난다
    // 3) 깃발 자리에서 랜드마크 타워가 한 층(4px 모듈)씩 쌓이며 깃발을 꼭대기로 태워 올린다 → 같은 모듈의 스카이라인이 가운데부터 솟는다
    // 4) 밤: 창에 불, 헤맨 길이 가로등 불빛으로 차례로 켜진다 → 축하 불꽃 → 수상자 입장
    const GY = 97, HZ = 72, CX = 96, MX0 = 5, MY0 = 3, MX1 = 187, MY1 = 105;
    const DRAW0 = 120, DRAW = 1900, FLAG0 = 2060, LAY0 = 2300, LAY = 650, TW0 = 3100, TWF = 55, SKY0 = 3300, NIGHT0 = 3900, ST0 = 4100, FW0 = 4500;
    const M = document.createElement("canvas"); M.width = W; M.height = H; const mg = M.getContext("2d");
    const B = document.createElement("canvas"); B.width = W; B.height = H; const bg = B.getContext("2d");
    const rnd = seeded(31);
    const ROUTE = [[14, 98], [30, 98], [30, 86], [18, 86], [30, 86], [30, 72], [46, 72], [46, 92], [62, 92], [62, 62], [48, 62], [62, 62], [78, 62], [78, 84], [104, 84], [104, 100], [104, 84], [124, 84], [124, 66], [146, 66], [146, 94], [166, 94], [166, 76], [178, 76], [166, 76], [166, 56], [112, 56], [112, 50], [100, 50]];
    const segs = []; let L = 0;
    for (let i = 1; i < ROUTE.length; i++) { const [x0, y0] = ROUTE[i - 1], [x1, y1] = ROUTE[i], d = Math.abs(x1 - x0) + Math.abs(y1 - y0); segs.push([x0, y0, x1, y1, L, d]); L += d; }
    const DEAD = [3, 10, 15, 23].map((i) => [ROUTE[i][0], ROUTE[i][1], segs[i - 1][4] + segs[i - 1][5]]);
    const [FX, FY] = ROUTE[ROUTE.length - 1];
    const LAMPS = []; for (const [x0, y0, x1, y1, s0, d] of segs) for (let k = 0; k < d; k += 4) LAMPS.push([x0 + Math.sign(x1 - x0) * k, y0 + Math.sign(y1 - y0) * k, (s0 + k) / L]);
    // ── 지도 바탕(한 번만 그림) ──
    {
      const fr = (c, x, y, w = 1, h = 1) => { bg.fillStyle = c; bg.fillRect(x, y, w, h); };
      fr("#ecdcae", MX0, MY0, MX1 - MX0, MY1 - MY0);
      for (let i = 0; i < 340; i++) fr(rnd() < 0.5 ? "#e0cc96" : "#f6e8c4", MX0 + Math.floor(rnd() * (MX1 - MX0)), MY0 + Math.floor(rnd() * (MY1 - MY0)));
      for (let x = MX0 + 7; x < MX1; x += 12) fr("#e3d09c", x, MY0, 1, MY1 - MY0);
      for (let y = MY0 + 7; y < MY1; y += 12) fr("#e3d09c", MX0, y, MX1 - MX0, 1);
      // 산(왼쪽 밝고 오른쪽 그늘, 꼭대기 눈)
      for (const [mx, py, hw] of [[26, 16, 8], [40, 11, 11], [55, 18, 7], [150, 14, 9], [166, 20, 6], [84, 22, 6]]) {
        const h = Math.round(hw * 0.9);
        for (let dy = 0; dy < h; dy++) { const w = Math.round((dy * hw) / h); fr(dy < 2 ? "#fbf3dc" : "#cfb27c", mx - w, py + dy, w, 1); fr(dy < 2 ? "#e8dcbc" : "#a98a58", mx, py + dy, w + 1, 1); }
        fr("#8e7046", mx - hw, py + h, hw * 2 + 1, 1);
      }
      // 호수
      for (let y = -4; y <= 4; y++) for (let x = -11; x <= 11; x++) { const d = (x / 11) ** 2 + (y / 4.4) ** 2; if (d <= 1) fr(d > 0.7 ? "#7aa8c0" : y < -1 && x < 0 ? "#b6d6e4" : "#94c0d4", 132 + x, 38 + y); }
      // 강
      for (let x = MX0; x < MX1; x++) { const y = 68 + Math.round(Math.sin(x * 0.06) * 4 + Math.sin(x * 0.17) * 1.5); fr("#7aa8c0", x, y, 1, 3); fr("#a8cede", x, y + 1, 1, 1); }
      // 숲 기호
      for (let i = 0; i < 34; i++) { const x = MX0 + 4 + Math.floor(rnd() * (MX1 - MX0 - 10)), y = 30 + Math.floor(rnd() * 72); fr("#7a9a58", x, y, 3, 2); fr("#7a9a58", x + 1, y - 1); fr("#56723c", x + 2, y + 1); fr("#5a4030", x + 1, y + 2); }
      // 나침반
      { const cx = 20, cy = 50; for (let a = 0; a < 6.283; a += 0.2) fr("#a88a5a", Math.round(cx + Math.cos(a) * 6), Math.round(cy + Math.sin(a) * 6));
        for (let k = 1; k <= 5; k++) { fr("#c8362a", cx, cy - k); fr("#3a2414", cx, cy + k); if (k < 4) { fr("#6a5030", cx - k, cy); fr("#6a5030", cx + k, cy); } }
        fr("#c8362a", cx - 1, cy - 3, 3, 1); fr("#3a2414", cx, cy); }
      // 접은 자국: 판마다 명암이 엇갈리고, 접힌 선은 골(어둠)+등(밝음)
      const PX = [MX0, 66, 126, MX1], PY2 = [MY0, 54, MY1];
      for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) fr("rgba(140,100,40,.09)", PX[i], PY2[j], PX[i + 1] - PX[i], PY2[j + 1] - PY2[j]);
      for (const x of [66, 126]) { fr("rgba(120,86,40,.28)", x, MY0, 1, MY1 - MY0); fr("rgba(255,250,230,.5)", x + 1, MY0, 1, MY1 - MY0); }
      fr("rgba(120,86,40,.28)", MX0, 54, MX1 - MX0, 1); fr("rgba(255,250,230,.5)", MX0, 55, MX1 - MX0, 1);
      // 그을린 테두리
      fr("#b08848", MX0, MY0, MX1 - MX0, 1); fr("#b08848", MX0, MY1 - 1, MX1 - MX0, 1); fr("#b08848", MX0, MY0, 1, MY1 - MY0); fr("#b08848", MX1 - 1, MY0, 1, MY1 - MY0);
      fr("rgba(170,130,70,.35)", MX0 + 1, MY0 + 1, MX1 - MX0 - 2, 1); fr("rgba(170,130,70,.35)", MX0 + 1, MY1 - 2, MX1 - MX0 - 2, 1); fr("rgba(170,130,70,.35)", MX0 + 1, MY0 + 1, 1, MY1 - MY0 - 2); fr("rgba(170,130,70,.35)", MX1 - 2, MY0 + 1, 1, MY1 - MY0 - 2);
      // 말린 오른쪽 위 모서리(뒷면이 보임)
      const C = 9; for (let v = 0; v <= C; v++) for (let u = 0; u <= C; u++) { const x = MX1 - 1 - u, y = MY0 + v; if (u + v < C) bg.clearRect(x, y, 1, 1); }
      for (let v = 0; v < C; v++) for (let u = 0; u < C - v; u++) { const x = MX1 - C + u, y = MY0 + C - 1 - v - u; if (y >= MY0) fr(u + v === C - 1 ? "#b8975e" : "#f8efd6", x - 1, y + 1); }
      for (let k = 0; k < C; k++) fr("rgba(90,60,20,.25)", MX1 - C - 2 + k, MY0 + k + 2);
    }
    function drawMap(prog) {
      mg.clearRect(0, 0, W, H); mg.drawImage(B, 0, 0);
      ring(mg, ROUTE[0][0], ROUTE[0][1], 2, "#c8362a"); mg.fillStyle = "#c8362a"; mg.fillRect(ROUTE[0][0], ROUTE[0][1], 1, 1);
      mg.fillStyle = "#c8362a"; let hx = ROUTE[0][0], hy = ROUTE[0][1];
      for (const [x0, y0, x1, y1, s0, d] of segs) { if (s0 > prog) break; const sx = Math.sign(x1 - x0), sy = Math.sign(y1 - y0); for (let k = 0; k <= d && s0 + k <= prog; k++) { hx = x0 + sx * k; hy = y0 + sy * k; if ((s0 + k) % 5 < 3) mg.fillRect(hx, hy, 1, 1); } }
      mg.fillStyle = "#3a2414"; for (const [x, y, s] of DEAD) if (prog >= s) for (let k = -2; k <= 2; k++) { mg.fillRect(x + k, y + k, 1, 1); mg.fillRect(x + k, y - k, 1, 1); }
      return [hx, hy];
    }
    // 연필: 끝(x,y)에서 오른쪽 위로 뻗는다(위쪽 면 밝음, 아래쪽 면 그늘) + 종이에 떨어진 그림자
    function pencil(g, x, y) {
      for (let i = 3; i < 17; i++) px(g, "rgba(60,30,0,.22)", x + i + 2, y - i + 4, 2, 1);
      for (let i = 0; i < 17; i++) {
        const [hi, mid, lo] = i < 1 ? ["#2a2a2a", "#2a2a2a", "#2a2a2a"] : i < 3 ? ["#f4d8a4", "#e0b878", "#b88a50"] : i < 14 ? ["#ffe27a", "#f5bd18", "#c48a08"] : i < 15 ? ["#e8e8f0", "#b8b8c4", "#80808c"] : ["#ffb0bc", "#f07890", "#c05068"];
        px(g, mid, x + i, y - i); if (i > 0) { px(g, hi, x + i - 1, y - i); px(g, lo, x + i + 1, y - i); } if (i > 1) px(g, lo, x + i, y - i + 1);
      }
    }
    function flag(g, x, y, ms, h = 10) { // 막대 위에 펄럭이는 빨간 깃발
      px(g, "#3a2414", x, y - h, 1, h);
      const wv = Math.floor(ms / 150) % 3;
      for (let j = 0; j < 5; j++) { const w = 6 - Math.abs(j - 2) * 2 + (j === 2 ? 1 : 0); px(g, j < 2 ? "#ff5a3a" : "#d8361e", x + 1, y - h + j + (wv === 1 && j > 0 ? 0 : 0), w + (wv === 2 && j === 2 ? 1 : 0), 1); }
      px(g, "#ffd8a0", x, y - h - 1);
    }
    function desk(g) {
      px(g, "#3b2716", 0, 0, W, H);
      for (let y = 9; y < H; y += 11) px(g, "#2a1a0e", 0, y, W, 1);
      for (let i = 0; i < 46; i++) px(g, "#4a321e", Math.floor(hash(i * 3 + 1) * W), Math.floor(hash(i * 5 + 2) * H), 2 + Math.floor(hash(i + 9) * 7), 1);
      px(g, "rgba(0,0,0,.38)", MX0 + 2, MY0 + 3, MX1 - MX0, MY1 - MY0);
    }
    // 눕힌 지도(원근 평면): 종이 위쪽(먼 쪽)이 지평선에 닿는다
    const PYf = (v) => HZ + (H + 8 - HZ) * Math.pow(cl((v - MY0) / (MY1 - MY0)), 1.35), PSf = (v) => lerp(0.6, 1.55, cl((v - MY0) / (MY1 - MY0)));
    const proj = (x, v, e = 1) => [lerp(x, CX + (x - CX) * PSf(v), e), lerp(v, PYf(v), e)];
    const [TX0, TB0] = proj(FX, FY); const TX = Math.round(TX0), TB = Math.round(TB0), TWD = 16, TFL = 10;
    // 스카이라인: 같은 창문 모듈(4px 층). 가운데부터 바깥으로 솟는다. 가운데보다 왼쪽 건물은 오른쪽 옆면, 오른쪽 건물은 왼쪽 옆면이 보인다
    const WALLC = [[96, 84, 168], [76, 70, 146], [112, 96, 182], [66, 64, 128]];
    const BLD = []; for (let x = 1, i = 0; x < W - 6; i++) {
      const w = 9 + Math.floor(rnd() * 8), c = x + w / 2, mid = 1 - Math.abs(c - CX) / 96;
      BLD.push({ x, w, fl: Math.round(2 + rnd() * 2 + mid * 2), roof: Math.floor(rnd() * 4), c: i % 4, t0: SKY0 + Math.abs(c - CX) * 4.5, side: c < CX ? 1 : -1 });
      x += w + 2 + Math.floor(rnd() * 3);
    }
    const FAR = []; for (let x = 0; x < W; ) { const w = 6 + Math.floor(rnd() * 9); FAR.push([x, w, 8 + Math.floor(rnd() * 14)]); x += w + Math.floor(rnd() * 2); }
    const FWC = ["#ffd84a", "#ff6a7a", "#7fe0ff", "#9aff8a", "#ffffff", "#ff9ae0"];
    function building(g, b, ms, nt, lf) {
      const fl = Math.floor((ms - b.t0) / 32); if (fl < 0) return;
      const nF = Math.min(b.fl, fl + 1), drop = Math.round((1 - cl((ms - (b.t0 + (nF - 1) * 32)) / 60)) * 3);
      const base = mixA(WALLC[b.c], [22, 20, 54], 0.6 * nt), wall = rgba(base), lit = rgba(mixA(base, [255, 240, 230], 0.22)), sideC = rgba(mixA(base, [8, 6, 26], 0.5)), dark = rgba(mixA(base, [8, 6, 26], 0.3));
      const sx = b.side > 0 ? b.x + b.w : b.x - 2;
      for (let k = 0; k < nF; k++) {
        const fy = HZ - (k + 1) * 4 - (k === nF - 1 ? drop : 0);
        px(g, sideC, sx, fy, 2, 4); px(g, wall, b.x, fy, b.w, 4); px(g, b.side > 0 ? lit : dark, b.x, fy, 1, 4); px(g, b.side > 0 ? dark : lit, b.x + b.w - 1, fy, 1, 4);
        for (let wx = b.x + 2; wx + 2 <= b.x + b.w - 1; wx += 3) px(g, nt > 0.25 && hash(b.x * 97 + k * 13 + wx) < lf ? (hash(wx + k) < 0.8 ? "#ffd86a" : "#fff2c8") : mix([200, 196, 246], [26, 24, 60], nt), wx, fy + 1, 2, 2);
      }
      if (fl >= b.fl) {
        const top = HZ - b.fl * 4;
        px(g, lit, b.x - (b.side < 0 ? 2 : 0), top - 1, b.w + 2, 1);
        if (b.roof === 1) { px(g, dark, b.x + (b.w >> 1), top - 6, 1, 5); if (nt > 0.3 && Math.floor(ms / 400) % 2) px(g, "#ff4a4a", b.x + (b.w >> 1), top - 7); }
        else if (b.roof === 2) { px(g, dark, b.x + 2, top - 4, 4, 3); px(g, lit, b.x + 2, top - 4, 1, 3); }
        else if (b.roof === 3) px(g, wall, b.x + 2, top - 3, b.w - 4, 2);
      }
    }
    function tower(g, ms, nt) {
      const fl = Math.floor((ms - TW0) / TWF); if (fl < 0) return null;
      const nF = Math.min(TFL, fl + 1), drop = Math.round((1 - cl((ms - (TW0 + (nF - 1) * TWF)) / 70)) * 4), x0 = TX - (TWD >> 1);
      const glass = mixA([72, 84, 190], [26, 28, 70], 0.55 * nt), G = rgba(glass), GL = rgba(mixA(glass, [220, 230, 255], 0.35)), GD = rgba(mixA(glass, [6, 6, 24], 0.45)), SIDE = rgba(mixA(glass, [6, 6, 24], 0.55)), MUL = rgba(mixA(glass, [10, 10, 30], 0.3));
      // 접지 그림자(빛이 왼쪽에서 와서 오른쪽으로 늘어진다)
      px(g, "rgba(0,0,0,.35)", x0 - 2, TB, TWD + 14, 1); px(g, "rgba(0,0,0,.18)", x0 + 2, TB + 1, TWD + 18, 1);
      for (let k = 0; k < nF; k++) {
        const pod = k < 2, w = pod ? TWD + 6 : TWD, x = TX - (w >> 1), fy = TB - (k + 1) * 4 - (k === nF - 1 ? drop : 0);
        px(g, SIDE, x + w, fy, 3, 4); px(g, G, x, fy, w, 4); px(g, GL, x, fy, 1, 4); px(g, GD, x, fy + 3, w, 1);
        for (let wx = x + 2; wx < x + w - 1; wx += 3) { const on = nt > 0.2 && hash(wx * 7 + k * 31) < 0.15 + nt * 0.8; px(g, on ? "#ffe08a" : MUL, wx, fy + 1, 2, 2); }
        if (nt < 0.5) px(g, "rgba(255,255,255,.16)", x + w - 6 - (k % 3), fy, 2, 3); // 유리 반사
      }
      let top = TB - nF * 4 - drop;
      if (nF === TFL && ms > TW0 + TFL * TWF + 60) { // 왕관(두 단) + 첨탑
        px(g, SIDE, x0 + 2 + TWD - 4, top - 2, 2, 2); px(g, G, x0 + 2, top - 2, TWD - 4, 2); px(g, GL, x0 + 2, top - 2, 1, 2);
        px(g, G, x0 + 5, top - 4, TWD - 10, 2); px(g, GL, x0 + 5, top - 4, 1, 2);
        top -= 4; px(g, "#c8c8e0", TX, top - 5, 1, 5); top -= 5;
        if (nt > 0.3 && Math.floor(ms / 500) % 2) light(g, () => px(g, "rgba(255,80,80,.9)", TX - 1, top - 1, 3, 2));
      }
      return top;
    }
    return {
      cast: { ground: GY, at: 4300, walk: 1500, from: "sides" },
      back(g, ms) {
        const [hx, hy] = drawMap(cl((ms - DRAW0) / DRAW) * L);
        const e = ease((ms - LAY0) / LAY), nt = ease((ms - NIGHT0) / 900);
        const plant = cl((ms - FLAG0) / 160), bounce = plant < 1 ? Math.round((1 - plant) * -12) : ms - FLAG0 < 260 ? 1 : 0;
        if (e <= 0) {
          desk(g); g.drawImage(M, 0, 0);
          if (ms < FLAG0 + 320) { const lift = ease((ms - FLAG0) / 320); g.globalAlpha = 1 - lift; pencil(g, Math.round(hx + lift * 12), Math.round(hy - lift * 16 - (ms < FLAG0 ? Math.floor(ms / 90) % 2 : 0))); g.globalAlpha = 1; }
          if (ms >= FLAG0) {
            if (plant >= 1) { const r = (ms - FLAG0 - 160) / 400; if (r < 1) ring(g, FX, FY, 2 + Math.round(r * 7), `rgba(200,54,42,${1 - r})`); }
            flag(g, FX, FY + bounce, ms);
          }
          return;
        }
        // 하늘(노을 → 밤) + 별
        const sk = g.createLinearGradient(0, 0, 0, HZ); sk.addColorStop(0, mix([64, 46, 128], [8, 8, 30], nt)); sk.addColorStop(0.65, mix([214, 112, 132], [34, 28, 78], nt)); sk.addColorStop(1, mix([255, 178, 120], [60, 48, 110], nt)); g.fillStyle = sk; g.fillRect(0, 0, W, HZ + 1);
        if (nt > 0.2) for (let i = 0; i < 34; i++) px(g, `rgba(255,250,220,${(nt - 0.2) * (0.5 + 0.5 * Math.sin(ms / 300 + i))})`, (i * 53) % W, (i * 29) % 56);
        // 땅(지도 밖)
        px(g, mix([84, 92, 66], [16, 16, 38], nt), 0, HZ, W, H - HZ);
        if (e < 1) { g.globalAlpha = (1 - e) ** 2; desk(g); g.globalAlpha = 1; }
        // 축하 불꽃(건물 뒤 하늘, 타이틀 아래)
        if (ms > FW0) {
          const last = Math.floor((ms - FW0) / 380);
          for (let i = Math.max(0, last - 4); i <= last; i++) {
            const t = ms - FW0 - i * 380; if (t < 0 || t > 1300) continue;
            const fx = 34 + hash(i * 7 + 1) * 124, fy = 44 + hash(i * 7 + 2) * 8, c = FWC[i % FWC.length];
            if (Math.abs(fx - TX) < 10) continue;
            if (t < 300) { px(g, "#fff4d0", fx, lerp(HZ - 10, fy, t / 300), 1, 2); continue; }
            const a = (t - 300) / 1000, r = 3 + 8 * ease(a * 1.5);
            g.globalAlpha = 1 - a; g.fillStyle = c;
            const sz = a < 0.35 ? 2 : 1;
            for (let k = 0; k < 16; k++) { const an = (k / 16) * 6.283, dy = a * a * 6; g.fillRect(Math.round(fx + Math.cos(an) * r), Math.round(fy + Math.sin(an) * r + dy), sz, sz); if (a < 0.5) g.fillRect(Math.round(fx + Math.cos(an) * r * 0.6), Math.round(fy + Math.sin(an) * r * 0.6 + dy), 1, 1); }
            g.globalAlpha = 1;
          }
        }
        // 먼 도시 실루엣(대기 원근으로 하늘색에 묻힘)
        const fa = cl((ms - SKY0 - 200) / 500);
        if (fa > 0) { g.globalAlpha = fa; for (const [x, w, h] of FAR) { px(g, mix([170, 110, 150], [30, 26, 66], nt), x, HZ - h, w, h); if (nt > 0.4 && hash(x) < 0.5) px(g, "rgba(255,220,140,.6)", x + 2, HZ - h + 3, 1, 1); } g.globalAlpha = 1; }
        // 지도가 뒤로 눕는다(한 줄씩 원근 변환)
        for (let v = MY0; v < MY1; v++) {
          const y0 = Math.round(lerp(v, PYf(v), e)), y1 = Math.round(lerp(v + 1, PYf(v + 1), e)), s = lerp(1, PSf(v), e), dw = W * s;
          g.drawImage(M, 0, v, W, 1, CX - dw / 2, y0, dw, Math.max(1, y1 - y0));
        }
        if (nt > 0) px(g, `rgba(12,10,40,${0.6 * nt})`, 0, HZ, W, H - HZ);
        // 스카이라인 접지선 + 건물
        const lf = cl((ms - NIGHT0 - 150) / 1100) * 0.85;
        if (ms > SKY0) px(g, "rgba(0,0,0,.28)", 0, HZ, W, 1);
        for (const b of BLD) building(g, b, ms, nt, lf);
        // 가로등: 헤맨 길이 출발점부터 차례로 켜진다
        if (ms > ST0) light(g, () => { for (const [x, y, s] of LAMPS) { const t = ms - ST0 - s * 800; if (t < 0) continue; const [X, Y] = proj(x, y); if (Y > H) continue; const a = Math.min(1, t / 160) * (0.85 + 0.15 * Math.sin(ms / 200 + s * 40)); px(g, `rgba(255,214,120,${a})`, X, Y); px(g, `rgba(255,170,80,${0.35 * a})`, X - 1, Y, 3, 1); } });
        // 깃발 자리 신호 → 타워
        const [fx, fy] = proj(FX, FY, e);
        if (ms > LAY0 + LAY && ms < TW0) { const r = ((ms - LAY0 - LAY) % 300) / 300; g.strokeStyle = `rgba(255,90,60,${1 - r})`; g.lineWidth = 1; g.beginPath(); g.ellipse(TX + 0.5, TB + 0.5, 3 + r * 9, 1 + r * 3, 0, 0, 6.283); g.stroke(); }
        const top = tower(g, ms, nt);
        if (top === null) flag(g, Math.round(fx), Math.round(fy), ms);
        else {
          const k = ms - TW0; if (k < 400) for (const s of [-1, 1]) for (let j = 0; j < 3; j++) px(g, `rgba(220,200,170,${0.8 * (1 - k / 400)})`, TX + s * (13 + Math.round(k / 40) + j * 2), TB - j, 1, 1);
          flag(g, TX, top, ms, 7);
        }
      },
    };
  },
};
