// 2026 공로상 인트로 장면 — backstage (SCENES에 합쳐진다, 사용법은 INTRO_TEMPLATE.md)
// 캔버스 192×108. 위쪽 40%는 타이틀이 덮으므로 주인공 소품은 y 45 아래에 둔다.
//
// [경영전략실 '무대 뒤의 조명' 상] "무대 위가 빛나는 건, 보이지 않는 곳에서 조명을 비추는 사람이 있기 때문입니다."
//   빛나는 무대(붉은 막·조명 세 줄기·박수 치는 관객) → 카메라가 옆 막을 지나 어두운 무대 뒤로 →
//   계약서에 도장이 쾅, 계산기 숫자가 돌고, 체크리스트가 하나씩 체크되고, 사람 사진을 붙인 코르크판·조명 콘솔·커피 김 —
//   묵묵히 돌아가는 무대 뒤 → 천장 트러스의 조명들이 무대 쪽에서 천천히 돌아서 무대 뒤를 비춘다(하나씩 딸깍) →
//   바닥의 형광 테이프 자리마다 빛 동그라미가 내려앉고 → 그 빛 속에 수상자가 나타난다 → 무대 쪽 관객의 박수가 넘어온다
const W = 192, H = 108;
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => (t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t));
const cl = (t) => (t < 0 ? 0 : t > 1 ? 1 : t);
const io = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export const SCENE_BACKSTAGE = {
  backstage() {
    let seed = 57; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const P = (g, c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
    const GY = 94, FLOOR = 86, TRUSS = 37;
    // 시간표(ms)
    const PAN0 = 1500, PAN1 = 3500, LIT0 = 5300, LITG = 380, CAST0 = LIT0 + 4 * LITG + 900;
    const camAt = (ms) => lerp(192, 0, io((ms - PAN0) / (PAN1 - PAN0))); // 월드 x = 화면 x + cam
    // 작은 숫자 글꼴(3×5)
    const DIG = ["111101101101111", "010110010010111", "111001111100111", "111001111001111", "101101111001001", "111100111001111", "111100111101111", "111001010010010", "111101111101111", "111101111001111"];
    const digit = (g, d, x, y, c) => { const b = DIG[d]; for (let i = 0; i < 15; i++) if (b[i] === "1") P(g, c, x + (i % 3), y + Math.floor(i / 3)); };

    // ── 월드(384×108)를 한 번 그려 둔다: 오른쪽 절반 = 무대, 왼쪽 절반 = 무대 뒤 ──
    const WW = 384, wc = document.createElement("canvas"); wc.width = WW; wc.height = H; const w = wc.getContext("2d");
    {
      // 무대 뒤 = 화려한 분장실: 자줏빛 벽(은은한 다마스크 무늬) + 금테 두른 아래 벽 + 윤나는 나무 바닥
      for (let y = 0; y < FLOOR; y++) { const t = y / FLOOR; w.fillStyle = `rgb(${lerp(36, 58, t) | 0},${lerp(20, 30, t) | 0},${lerp(44, 52, t) | 0})`; w.fillRect(0, y, 200, 1); }
      for (let y = 6; y < 64; y += 8) for (let x = ((y / 8) % 2) * 5; x < 200; x += 10) { w.fillStyle = "rgba(255,200,160,.05)"; w.fillRect(x + 1, y, 3, 1); w.fillRect(x, y + 1, 5, 1); w.fillRect(x + 2, y + 2, 1, 2); }
      w.fillStyle = "#2a1620"; w.fillRect(0, 66, 200, FLOOR - 66); w.fillStyle = "#c8a048"; w.fillRect(0, 66, 200, 1); w.fillStyle = "#7a5a28"; w.fillRect(0, 67, 200, 1);
      for (let x = 3; x < 200; x += 16) { w.fillStyle = "#3a2030"; w.fillRect(x, 70, 13, 13); w.fillStyle = "#1e0e16"; w.fillRect(x, 82, 13, 1); w.fillRect(x + 12, 70, 1, 13); }
      for (let y = FLOOR; y < H; y++) { const t = (y - FLOOR) / 22; w.fillStyle = `rgb(${lerp(92, 60, t) | 0},${lerp(56, 36, t) | 0},${lerp(40, 28, t) | 0})`; w.fillRect(0, y, 200, 1); }
      for (let x = 0; x < 200; x += 11) { w.fillStyle = "#4a2c20"; w.fillRect(x, FLOOR, 1, H - FLOOR); }
      w.fillStyle = "rgba(255,220,180,.08)"; w.fillRect(0, FLOOR + 1, 200, 2); w.fillStyle = "#c8a048"; w.fillRect(0, FLOOR, 200, 1);
      // 분장 거울(금테, 전구는 매 프레임) + 화장대
      w.fillStyle = "#c8a048"; w.fillRect(4, 45, 49, 26); w.fillStyle = "#8a6a28"; w.fillRect(4, 70, 49, 1); w.fillRect(52, 45, 1, 26);
      for (let y = 47; y < 69; y++) { const t = (y - 47) / 22; w.fillStyle = `rgb(${lerp(110, 70, t) | 0},${lerp(128, 84, t) | 0},${lerp(168, 120, t) | 0})`; w.fillRect(6, y, 45, 1); }
      w.fillStyle = "rgba(255,255,255,.22)"; for (let k = 0; k < 3; k++) { w.beginPath(); w.moveTo(12 + k * 14, 47); w.lineTo(17 + k * 14, 47); w.lineTo(9 + k * 14, 69); w.lineTo(4 + k * 14, 69); w.fill(); }
      w.fillStyle = "#7a3a2a"; w.fillRect(2, 71, 53, 3); w.fillStyle = "#a85a3a"; w.fillRect(2, 71, 53, 1); w.fillStyle = "#4a2018"; w.fillRect(4, 74, 49, FLOOR - 74);
      for (const x of [10, 26, 42]) { w.fillStyle = "#2a0e0a"; w.fillRect(x, 76, 10, 8); w.fillStyle = "#e8b84a"; w.fillRect(x + 4, 79, 2, 1); }
      // 코르크판: 금테 + 폴라로이드 넷(사람) + 빨간 실 + 금별 스티커
      w.fillStyle = "#c8a048"; w.fillRect(57, 44, 37, 25); w.fillStyle = "#b07a48"; w.fillRect(58, 45, 35, 23);
      for (let i = 0; i < 90; i++) { w.fillStyle = rnd() < 0.5 ? "#9a6a3a" : "#c8925a"; w.fillRect(58 + Math.floor(rnd() * 35), 45 + Math.floor(rnd() * 23), 1, 1); }
      const PH = [[60, 47], [76, 46], [68, 56], [83, 56]];
      w.strokeStyle = "#e03030"; w.lineWidth = 0.7; w.beginPath(); PH.forEach(([x, y], i) => (i ? w.lineTo(x + 4, y + 1) : w.moveTo(x + 4, y + 1))); w.stroke();
      PH.forEach(([x, y], i) => {
        w.fillStyle = "rgba(0,0,0,.3)"; w.fillRect(x + 1, y + 1, 9, 11); w.fillStyle = "#fbf8f0"; w.fillRect(x, y, 9, 11);
        w.fillStyle = ["#ffe0ec", "#e0f2ff", "#fff4d0", "#e4ffe8"][i]; w.fillRect(x + 1, y + 1, 7, 7);
        w.fillStyle = ["#f6d2b0", "#e8b890", "#fbe0c8", "#c98a60"][i]; w.fillRect(x + 3, y + 2, 3, 3); w.fillStyle = ["#2a1a10", "#4a2e18", "#111018", "#7a4a20"][i]; w.fillRect(x + 3, y + 1, 3, 1); w.fillRect(x + 2, y + 2, 1, 2);
        w.fillStyle = ["#ff5a7a", "#3ad0ff", "#ffd84a", "#5ae08a"][i]; w.fillRect(x + 2, y + 5, 5, 3); w.fillStyle = "#e03030"; w.fillRect(x + 4, y, 1, 1);
      });
      for (const [x, y] of [[90, 46], [59, 64], [79, 66]]) { w.fillStyle = "#ffd84a"; w.fillRect(x, y + 1, 3, 1); w.fillRect(x + 1, y, 1, 3); }
      // 체크리스트 보드: 파란 제목 띠 + 네 줄(체크는 매 프레임)
      w.fillStyle = "#c8a048"; w.fillRect(97, 44, 37, 25); w.fillStyle = "#f4f2ec"; w.fillRect(98, 45, 35, 23); w.fillStyle = "#0029d2"; w.fillRect(98, 45, 35, 4); w.fillStyle = "#fff"; w.fillRect(101, 46, 14, 2);
      for (let r = 0; r < 4; r++) { w.fillStyle = "#8a90a6"; w.fillRect(101, 51 + r * 4, 3, 3); w.fillStyle = "#f4f2ec"; w.fillRect(102, 52 + r * 4, 1, 1); w.fillStyle = "#3a4a7a"; w.fillRect(106, 52 + r * 4, 14 + ((r * 7) % 10), 1); }
      // 의상 행거(크롬 봉 + 반짝이 드레스·턱시도·붉은 드레스) — 반짝임은 매 프레임
      w.fillStyle = "#c8ccd8"; w.fillRect(137, 44, 54, 1); w.fillStyle = "#8a8e9a"; w.fillRect(138, 45, 1, FLOOR - 45); w.fillRect(189, 45, 1, FLOOR - 45); w.fillRect(135, FLOOR - 1, 6, 1); w.fillRect(187, FLOOR - 1, 6, 1);
      const hanger = (x) => { w.fillStyle = "#d8dce8"; w.fillRect(x, 45, 1, 2); w.fillRect(x - 3, 47, 7, 1); };
      hanger(149); for (let y = 48; y < 72; y++) { const hw2 = y < 56 ? 2.5 : 2.5 + (y - 56) * 0.38; w.fillStyle = y < 56 ? "#d8a838" : "#c8962a"; w.fillRect(Math.round(149 - hw2), y, Math.round(hw2 * 2) + 1, 1); w.fillStyle = "#f0d070"; w.fillRect(Math.round(149 - hw2), y, 1, 1); }
      hanger(164); w.fillStyle = "#1c2240"; w.fillRect(159, 48, 11, 20); w.fillStyle = "#f4f4f8"; w.fillRect(163, 48, 3, 7); w.fillStyle = "#0e1226"; w.fillRect(161, 48, 2, 9); w.fillRect(166, 48, 2, 9); w.fillStyle = "#e03040"; w.fillRect(163, 49, 3, 1); w.fillStyle = "#e8b84a"; w.fillRect(164, 58, 1, 1); w.fillRect(164, 62, 1, 1);
      hanger(180); for (let y = 48; y < 76; y++) { const hw2 = y < 55 ? 2 : 2 + (y - 55) * 0.45; w.fillStyle = "#c8203a"; w.fillRect(Math.round(180 - hw2), y, Math.round(hw2 * 2) + 1, 1); w.fillStyle = "#ff5a6a"; w.fillRect(Math.round(180 - hw2) + 1, y, 1, 1); }
      // 조명 콘솔(앞쪽 오른쪽 바닥)
      w.fillStyle = "#24242e"; w.fillRect(140, 75, 34, 11); w.fillStyle = "#3a3a48"; w.fillRect(140, 75, 34, 2); w.fillStyle = "#c8a048"; w.fillRect(140, 75, 34, 1);
      // 옆 막(무대와 무대 뒤 사이, 붉은 벨벳 주름 + 금술)
      for (let x = 192; x < 210; x++) { const f = Math.sin((x - 192) * 0.9); w.fillStyle = f > 0.3 ? "#c8283a" : f > -0.3 ? "#9a1a2a" : "#6a1020"; w.fillRect(x, 0, 1, FLOOR + 2); }
      w.fillStyle = "#e8b84a"; w.fillRect(196, 52, 8, 2); w.fillRect(199, 54, 2, 6);
      // 무대: 뒷막(붉은 주름) → 무대 바닥(나무 판) → 앞 가장자리 → 객석(어둠)
      for (let x = 210; x < WW; x++) { const f = Math.sin((x - 210) * 0.45); for (let y = 0; y < 70; y++) { w.fillStyle = f > 0.4 ? "#a8202e" : f > -0.4 ? "#80162a" : "#5a0e1c"; w.fillRect(x, y, 1, 1); } }
      w.fillStyle = "#e8b84a"; w.fillRect(210, 10, WW - 210, 2); for (let x = 214; x < WW; x += 8) w.fillRect(x, 12, 2, 3); // 금빛 술 장식
      for (let y = 70; y < FLOOR; y++) { const t = (y - 70) / 16; w.fillStyle = `rgb(${lerp(120, 170, t) | 0},${lerp(76, 110, t) | 0},${lerp(44, 64, t) | 0})`; w.fillRect(210, y, WW - 210, 1); }
      for (let x = 210; x < WW; x += 14) { w.fillStyle = "#6a4024"; w.fillRect(x, 70, 1, 16); }
      w.fillStyle = "#2a1810"; w.fillRect(200, FLOOR, WW - 200, 3); w.fillStyle = "#0c0810"; w.fillRect(200, FLOOR + 3, WW - 200, H - FLOOR - 3);
      // 마이크 스탠드
      w.fillStyle = "#2a2a30"; w.fillRect(295, 66, 1, 18); w.fillRect(292, 84, 7, 1); w.fillStyle = "#555"; w.fillRect(294, 63, 3, 4);
    }
    // ── 관객(무대 앞, 실루엣): 박수 — 손이 머리 위로 오르내린다 ──
    const AUD = Array.from({ length: 22 }, (_, i) => [212 + i * 8 + Math.floor(rnd() * 3), 99 + (i % 2) * 3, rnd() * 6]);
    function audience(g, ms, cam, fx = 0) {
      for (const [x0, y, ph] of AUD) {
        const x = x0 - cam + fx; if (x < -6 || x > W + 6) continue;
        P(g, "#1a1220", x - 3, y - 4, 7, 12); P(g, "#1a1220", x - 2, y - 7, 5, 4); P(g, "#6a4048", x - 2, y - 8, 5, 1); P(g, "#4a2c36", x - 3, y - 5, 1, 1); P(g, "#4a2c36", x + 3, y - 5, 1, 1); // 무대 빛을 받은 머리 윤곽
        const up = Math.sin(ms / 95 + ph) > 0; P(g, "#8a5a5a", x - 4, y - (up ? 10 : 6), 2, 2); P(g, "#8a5a5a", x + 3, y - (up ? 10 : 6), 2, 2);
      }
    }
    // ── 움직이는 소품(무대 뒤): 화장대 위 계약서·도장·계산기·꽃병, 체크리스트, 콘솔 ──
    const STAMPS = [3650, 4500];
    const CHECKS = [3900, 4250, 4650, 5000];
    function props(g, ms, cam) {
      const X = (x) => x - cam;
      // 계약서 더미(크게) + 맨 위 계약서: 줄글·서명선
      P(g, "#cfc6b4", X(7), 66, 22, 5); P(g, "#e2dccd", X(8), 65, 21, 1); P(g, "#fbf8f0", X(8), 61, 20, 5);
      P(g, "#7a7468", X(10), 62, 12, 1); P(g, "#9a9488", X(10), 64, 9, 1); P(g, "#2a2a4a", X(11), 65, 5, 1);
      // 도장: 들려 있다가 쾅 → 빨간 인주 동그라미(크게)가 남는다
      let lift = 8; for (const t of STAMPS) { const e = ms - t; if (e > -260 && e < 0) lift = 8 * (-e / 260); else if (e >= 0 && e < 140) lift = 0; else if (e >= 140 && e < 420) lift = 8 * ((e - 140) / 280); }
      if (ms > STAMPS[0]) { const sx = X(21), sy = 62; P(g, "#d82a2a", sx, sy, 4, 1); P(g, "#d82a2a", sx - 1, sy + 1, 1, 2); P(g, "#d82a2a", sx + 4, sy + 1, 1, 2); P(g, "#d82a2a", sx, sy + 3, 4, 1); P(g, "#e85050", sx + 1, sy + 1, 2, 2); }
      P(g, "#9a2a2a", X(20), 59 - lift, 7, 3); P(g, "#c03a3a", X(20), 59 - lift, 7, 1); P(g, "#6a4a2a", X(22), 55 - lift, 3, 4); P(g, "#a07a48", X(23), 51 - lift, 1, 4); P(g, "#d8b070", X(21), 50 - lift, 5, 2);
      for (const t of STAMPS) { const e = (ms - t) / 320; if (e > 0 && e < 1) { for (const s of [-1, 1]) for (let k = 0; k < 2; k++) P(g, `rgba(255,220,160,${1 - e})`, X(23) + s * (5 + e * 6 + k * 2), 61 - e * 4 - k); } }
      // 계산기(크게): 숫자 셋이 돌고 버튼이 깜빡
      P(g, "#2c2c38", X(31), 57, 14, 14); P(g, "#44445a", X(31), 57, 14, 1); P(g, "#a8d8b0", X(32), 58, 12, 7);
      const nTick = Math.floor(ms / 120); for (let k = 0; k < 3; k++) digit(g, (nTick * (k + 3) + k * 7) % 10, X(33) + k * 4, 59, "#163a1e");
      for (let k = 0; k < 8; k++) P(g, (Math.floor(ms / 180) + k) % 5 === 0 ? "#ffd84a" : "#7a7a8a", X(32) + (k % 4) * 3, 66 + Math.floor(k / 4) * 2, 2, 1);
      // 꽃병(분홍·노랑 꽃다발)
      P(g, "#8ad0e8", X(47), 62, 5, 9); P(g, "#c8f0ff", X(47), 62, 1, 9);
      for (const [dx, dy, c] of [[-1, -3, "#ff7aa8"], [3, -5, "#ffd84a"], [1, -7, "#ff9ac8"], [5, -2, "#fff2a8"], [-2, -6, "#ffb0cc"]]) { P(g, "#3f8f3c", X(49) + Math.round(dx / 2), 58 + dy + 2, 1, 5 - dy / 2); P(g, c, X(48) + dx, 58 + dy, 3, 2); P(g, "#fff8e0", X(49) + dx, 58 + dy); }
      // 체크리스트: 하나씩 초록 체크(크게)
      CHECKS.forEach((t, r) => { const e = ms - t; if (e <= 0) return; const n = Math.min(5, Math.floor(e / 45) + 1); const px = [[0, 1], [1, 2], [2, 1], [3, 0], [4, -1]]; for (let i = 0; i < n; i++) { P(g, "#1fae5a", X(101) + px[i][0], 52 + r * 4 + px[i][1], 1, 2); } if (e < 300) P(g, `rgba(80,255,140,${(1 - e / 300) * 0.6})`, X(100), 50 + r * 4, 7, 5); });
      // 콘솔: 슬라이더 8개 + 레벨 미터(초록→노랑→빨강)
      for (let k = 0; k < 8; k++) { const v = Math.round(3 + 2.5 * Math.sin(ms / (380 + k * 70) + k)); P(g, "#101016", X(143) + k * 4, 78, 1, 7); P(g, "#e8e8f0", X(142) + k * 4, 78 + v, 3, 1); }
      for (let k = 0; k < 2; k++) { const lv = Math.round(4 + 3 * Math.abs(Math.sin(ms / 160 + k * 1.3))); for (let i = 0; i < lv; i++) P(g, i > 5 ? "#ff3a3a" : i > 3 ? "#ffd84a" : "#3aff8a", X(176) + k * 3, 84 - i, 2, 1); }
    }
    // ── 반짝이는 것들: 분장 거울 전구·벽 꼬마전구·의상 반짝이·레드카펫 ──
    const BULBS = []; for (let x = 6; x <= 50; x += 5) BULBS.push([x, 43]); for (let y = 48; y <= 68; y += 5) { BULBS.push([1, y]); BULBS.push([54, y]); }
    BULBS.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const FAIRY = []; for (const [xa, xb] of [[-4, 98], [94, 200]]) for (let x = xa + 3; x < xb; x += 6) { const t = (x - xa) / (xb - xa); FAIRY.push([x, Math.round(40 + 5 * Math.sin(Math.PI * t)), FAIRY.length]); }
    const FCOL = ["255,216,74", "255,122,168", "255,246,216", "122,208,255"];
    const SEQ = Array.from({ length: 40 }, () => { const k = Math.floor(rnd() * 3); return [[146, 152, 50, 71], [159, 169, 48, 67], [175, 185, 50, 75]][k].map((v, i) => (i < 2 ? v : v)).reduce((a, v, i, arr) => (i === 0 ? [lerp(arr[0], arr[1], rnd()), lerp(arr[2], arr[3], rnd()), rnd() * 6] : a), null); });
    function glam(g, ms, cam, lit, carp) {
      const X = (x) => x - cam;
      // 벽 꼬마전구 줄(전선 + 전구): 처음엔 은은히, 조명이 무대 뒤를 비추면 환하게
      g.strokeStyle = "rgba(40,30,30,.9)"; g.lineWidth = 0.5; g.beginPath(); FAIRY.forEach(([x, y], i) => (i && FAIRY[i - 1][0] < x ? g.lineTo(X(x), y) : g.moveTo(X(x), y))); g.stroke();
      g.globalCompositeOperation = "lighter";
      for (const [x, y, i] of FAIRY) { const a = (0.35 + 0.65 * lit) * (0.6 + 0.4 * Math.sin(ms / 260 + i * 1.7)), c = FCOL[i % 4]; P(g, `rgba(${c},${a})`, X(x), y + 1, 1, 2); if (lit > 0.2) { P(g, `rgba(${c},${a * 0.25})`, X(x) - 1, y, 3, 4); } }
      // 분장 거울 전구: 조명이 돌기 시작하면 왼쪽부터 차례로 켜짐
      BULBS.forEach(([x, y], i) => { const on = cl((ms - LIT0 - 200 - i * 45) / 120); P(g, on > 0 ? `rgba(255,244,200,${0.4 + 0.6 * on})` : "rgba(120,100,60,.6)", X(x), y, 2, 2); if (on > 0) { const gl = g.createRadialGradient(X(x) + 1, y + 1, 0, X(x) + 1, y + 1, 5); gl.addColorStop(0, `rgba(255,236,180,${0.35 * on})`); gl.addColorStop(1, "rgba(255,236,180,0)"); g.fillStyle = gl; g.fillRect(X(x) - 4, y - 4, 10, 10); } });
      if (lit > 0) { const gl = g.createRadialGradient(X(28), 58, 0, X(28), 58, 30); gl.addColorStop(0, `rgba(255,230,190,${0.22 * lit})`); gl.addColorStop(1, "rgba(255,230,190,0)"); g.fillStyle = gl; g.fillRect(X(-2), 28, 60, 60); } // 거울에 비친 빛
      // 의상 반짝이
      for (const [x, y, ph] of SEQ) { const s = Math.sin(ms / 140 + ph * 5); if (s > 0.75 - lit * 0.3) P(g, `rgba(255,255,240,${0.5 + 0.5 * lit})`, X(x), y); }
      g.globalCompositeOperation = "source-over";
      // 레드카펫: 무대 쪽(오른쪽)에서 굴러 나와 수상자 자리 아래에 깔린다
      if (carp > 0) {
        const xe = lerp(206, 18, io(carp)), y0 = 89, y1 = 99;
        P(g, "#8a1020", X(xe), y0, X(206) - X(xe), y1 - y0); P(g, "#c81a30", X(xe), y0 + 1, X(206) - X(xe), y1 - y0 - 3); P(g, "#e83a4a", X(xe), y0 + 1, X(206) - X(xe), 1);
        P(g, "#e8b84a", X(xe), y0, X(206) - X(xe), 1); P(g, "#e8b84a", X(xe), y1 - 1, X(206) - X(xe), 1);
        if (carp < 1) { P(g, "#a01428", X(xe) - 3, y0 - 2, 5, y1 - y0 + 2); P(g, "#e83a4a", X(xe) - 2, y0 - 2, 1, y1 - y0 + 2); P(g, "#e8b84a", X(xe) - 3, y0 - 2, 5, 1); } // 말린 카펫 뭉치
      }
    }
    // ── 천장 트러스 + 조명(사람마다 한 대): 무대를 향하다가 → 차례로 돌아서 무대 뒤 바닥(사람 자리)을 비춘다 ──
    let SLOTS = [56, 82, 108, 134].map((x) => ({ x, y: 0 })); // castWalk onSlots로 실제 자리를 받는다
    const lampX = (k, n) => 30 + (k + 0.5) * (130 / n);
    const STAGE_AIM = [300, 80]; // 무대 가운데(월드)
    function trussAndLamps(g, ms, cam) {
      // 트러스(지그재그 철골)
      const x0 = -cam;
      P(g, "#3a3a46", x0, TRUSS, WW, 1); P(g, "#3a3a46", x0, TRUSS + 4, WW, 1);
      for (let x = 0; x < WW; x += 6) { P(g, "#2c2c36", x0 + x, TRUSS + 1, 1, 3); P(g, "#2c2c36", x0 + x + 3, TRUSS + 2, 1, 1); }
      const n = SLOTS.length;
      for (let k = 0; k < n; k++) {
        const lx = lampX(k, n) - cam, ly = TRUSS + 6, t = cl((ms - LIT0 - k * LITG) / 900), e = io(t);
        const [ax, ay] = [lerp(STAGE_AIM[0] - cam, SLOTS[k].x, e), lerp(STAGE_AIM[1], GY + SLOTS[k].y + 1, e)];
        const dx = ax - lx, dy = ay - ly, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
        // 조명 몸통: 들보에 매달린 걸이 + 원통(조준 방향으로 기운다)
        P(g, "#4a4a56", lx, TRUSS + 5, 1, 2);
        for (let i = -2; i <= 4; i++) for (let j = -2; j <= 2; j++) P(g, i > 3 ? "#8a8a98" : j === -2 ? "#5a5a68" : "#26262e", lx + ux * i - uy * j, ly + uy * i + ux * j);
        const on = ms > LIT0 + k * LITG - 1200 ? 1 : 0.0; // 무대를 비추던 중(켜져 있음)
        P(g, "#fff4c8", lx + ux * 5, ly + uy * 5, 2, 2);
        // 빛줄기(더하기 합성): 렌즈 → 바닥 타원
        if (on) {
          const lx2 = lx + ux * 5, ly2 = ly + uy * 5, r = 9, px = -uy, py = ux;
          g.globalCompositeOperation = "lighter";
          const gr = g.createLinearGradient(lx2, ly2, ax, ay); gr.addColorStop(0, "rgba(255,236,190,.42)"); gr.addColorStop(1, "rgba(255,236,190,.1)");
          g.fillStyle = gr; g.beginPath(); g.moveTo(lx2 - px * 1.5, ly2 - py * 1.5); g.lineTo(lx2 + px * 1.5, ly2 + py * 1.5); g.lineTo(ax + r, ay); g.lineTo(ax - r, ay); g.closePath(); g.fill();
          const pool = g.createRadialGradient(ax, ay, 0, ax, ay, 13); pool.addColorStop(0, `rgba(255,240,200,${0.55 * (0.4 + 0.6 * e)})`); pool.addColorStop(1, "rgba(255,240,200,0)");
          g.fillStyle = pool; g.save(); g.translate(ax, ay); g.scale(1, 0.35); g.beginPath(); g.arc(0, 0, 13, 0, 6.283); g.restore(); g.fill();
          // 빛 속 먼지
          for (let m = 0; m < 5; m++) { const f = ((ms / 2400 + m / 5 + k * 0.13) % 1), sx = lerp(lx2, ax, f) + Math.sin(ms / 500 + m * 3 + k) * 3 * f; P(g, `rgba(255,246,220,${0.5 * Math.sin(f * Math.PI)})`, sx, lerp(ly2, ay, f)); }
          g.globalCompositeOperation = "source-over";
        }
        // 딸깍: 돌기 시작할 때 렌즈가 번쩍
        const ck = ms - LIT0 - k * LITG; if (ck > 0 && ck < 160) { g.globalCompositeOperation = "lighter"; P(g, `rgba(255,255,255,${1 - ck / 160})`, lx - 3, ly - 3, 7, 7); g.globalCompositeOperation = "source-over"; }
      }
    }
    // 바닥 형광 테이프(무대 표식 'X'): 사람 자리마다 — 빛이 내려앉기 전엔 은은히 빛난다
    function tapes(g, ms, cam) {
      for (const s of SLOTS) { const x = s.x - cam, y = GY + s.y + 1, a = 0.35 + 0.2 * Math.sin(ms / 300 + s.x);
        P(g, `rgba(140,255,200,${a})`, x - 2, y - 1, 1, 1); P(g, `rgba(140,255,200,${a})`, x + 2, y - 1, 1, 1); P(g, `rgba(140,255,200,${a})`, x, y, 1, 1); P(g, `rgba(140,255,200,${a})`, x - 2, y + 1, 1, 1); P(g, `rgba(140,255,200,${a})`, x + 2, y + 1, 1, 1); P(g, `rgba(140,255,200,${a})`, x - 1, y, 3, 1); }
    }
    // 무대 쪽 조명 세 줄기(무대가 보이는 동안)
    function stageBeams(g, ms, cam) {
      g.globalCompositeOperation = "lighter";
      for (const [sx, tx, c] of [[240, 288, "255,226,170"], [300, 296, "255,244,220"], [360, 304, "255,210,200"]]) {
        const x0 = sx - cam, x1 = tx - cam; if (Math.max(x0, x1) < -20) continue;
        const gr = g.createLinearGradient(0, 0, 0, FLOOR); gr.addColorStop(0, `rgba(${c},.32)`); gr.addColorStop(1, `rgba(${c},.12)`);
        g.fillStyle = gr; g.beginPath(); g.moveTo(x0 - 2, 0); g.lineTo(x0 + 2, 0); g.lineTo(x1 + 14, FLOOR - 4); g.lineTo(x1 - 14, FLOOR - 4); g.fill();
      }
      const pool = g.createRadialGradient(296 - cam, 82, 0, 296 - cam, 82, 30); pool.addColorStop(0, "rgba(255,240,200,.45)"); pool.addColorStop(1, "rgba(255,240,200,0)"); g.fillStyle = pool; g.fillRect(266 - cam, 70, 60, 20);
      g.globalCompositeOperation = "source-over";
    }
    // 박수 아이콘이 무대 쪽(오른쪽)에서 넘어온다 + 꽃가루
    const CLAPS = Array.from({ length: 16 }, (_, i) => [rnd(), 40 + rnd() * 50, 0.6 + rnd() * 0.6, i]);
    const CONF = Array.from({ length: 50 }, () => [rnd() * W, rnd() * 1.5, 0.02 + rnd() * 0.03, rnd() * 6, ["#ffd84a", "#ff5a7a", "#ffffff", "#3ad0ff", "#5ae08a"][Math.floor(rnd() * 5)]]);

    return {
      // 수상자는 조명 빛기둥 속에서 위부터 나타난다(빛 색 = 조명 색)
      cast: { ground: GY, at: CAST0, walk: 1100, enter: "beam", color: "255,230,180", onSlots: (sl) => { SLOTS = [...sl].sort((a, b) => a.x - b.x).map((q) => ({ x: q.x, y: q.y })); } },
      title: { color: "#fff4dc", shadow: "#3a1420", glow: "#ffcf7a88" },
      back(g, ms) {
        const cam = camAt(ms);
        g.drawImage(wc, -Math.round(cam), 0);
        // 무대 뒤 어둠(조명이 돌기 전엔 어둡다 → 조명이 무대 뒤를 비추면 따뜻하게 밝아짐)
        const lit = cl((ms - LIT0 - SLOTS.length * LITG) / 900);
        const dark = lerp(0.55, 0.06, lit), carp = cl((ms - LIT0 - SLOTS.length * LITG - 250) / 900);
        g.fillStyle = `rgba(6,4,16,${dark})`; g.fillRect(0, 0, Math.max(0, 200 - cam), H);
        if (lit > 0) { g.globalCompositeOperation = "lighter"; g.fillStyle = `rgba(255,200,140,${0.08 * lit})`; g.fillRect(0, 0, Math.max(0, 200 - cam), H); g.globalCompositeOperation = "source-over"; }
        // 무대 뒤 작업등(파르스름하게, 책상 위)
        if (cam < 190) { g.globalCompositeOperation = "lighter"; const wl = g.createRadialGradient(45 - cam, 66, 0, 45 - cam, 66, 26); wl.addColorStop(0, "rgba(150,190,255,.16)"); wl.addColorStop(1, "rgba(150,190,255,0)"); g.fillStyle = wl; g.fillRect(19 - cam, 40, 52, 50); g.globalCompositeOperation = "source-over"; }
        props(g, ms, cam);
        tapes(g, ms, cam);
        glam(g, ms, cam, lit, carp);
        if (cam > 1) stageBeams(g, ms, cam);
        trussAndLamps(g, ms, cam);
        audience(g, ms, cam);
      },
      front(g, ms) {
        // 수상자가 선 뒤: 무대 쪽에서 박수(손뼉 아이콘)가 넘어오고 꽃가루가 내린다
        const t = ms - CAST0 - 600; if (t <= 0) return;
        for (const [ph, y0, v, i] of CLAPS) {
          const f = ((t / 2200) * v + ph) % 1, x = W + 4 - f * (W * 0.55), y = y0 - Math.sin(f * Math.PI) * 10, a = Math.sin(f * Math.PI) * cl(t / 600);
          g.globalAlpha = a; P(g, "#ffd84a", x, y, 2, 3); P(g, "#ffb020", x + 2, y + 1, 2, 3); P(g, "#fff2a8", x, y, 1, 1); if (i % 3 === 0) { P(g, "#ffffff", x - 2, y - 2); P(g, "#ffffff", x + 4, y - 2); } g.globalAlpha = 1;
        }
        for (const [x0, ph, v, sw, c] of CONF) { const y = ((t * v + ph * H) % (H + 10)) - 8, x = x0 + Math.sin(t / 400 + sw) * 3; g.globalAlpha = cl(t / 500); P(g, c, x, y, Math.floor(t / 200 + sw) % 2 ? 2 : 1, 1); g.globalAlpha = 1; }
      },
    };
  },
};
