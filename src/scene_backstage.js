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
      // 무대 뒤 벽(어두운 벽돌) + 바닥(콘크리트)
      w.fillStyle = "#1a1724"; w.fillRect(0, 0, 200, FLOOR);
      for (let y = 4; y < FLOOR; y += 5) for (let x = ((y / 5) % 2) * 6; x < 200; x += 12) { w.fillStyle = "#211d2e"; w.fillRect(x, y, 11, 4); w.fillStyle = "#15121e"; w.fillRect(x, y + 4, 12, 1); }
      for (let y = FLOOR; y < H; y++) { w.fillStyle = `rgb(${lerp(46, 30, (y - FLOOR) / 22) | 0},${lerp(42, 28, (y - FLOOR) / 22) | 0},${lerp(52, 36, (y - FLOOR) / 22) | 0})`; w.fillRect(0, y, 200, 1); }
      w.fillStyle = "#3e3a4a"; w.fillRect(0, FLOOR, 200, 1);
      // 밧줄·모래주머니(무대 장치)
      for (const [x, len, bag] of [[6, 44, 1], [10, 30, 0], [14, 52, 1]]) { w.fillStyle = "#8a7a5a"; w.fillRect(x, 0, 1, len); if (bag) { w.fillStyle = "#7a5a3a"; w.fillRect(x - 2, len, 5, 6); w.fillStyle = "#5a402a"; w.fillRect(x - 2, len + 5, 5, 1); w.fillStyle = "#a07a50"; w.fillRect(x - 1, len + 1, 1, 3); } }
      w.fillStyle = "#4a3e30"; w.fillRect(2, 62, 16, 2); for (let x = 4; x < 18; x += 3) { w.fillStyle = "#9a8a6a"; w.fillRect(x, 60, 1, 3); } // 핀 레일
      // 책상(계약서·도장·계산기·머그) — 그려지는 소품은 매 프레임
      w.fillStyle = "#5a4232"; w.fillRect(22, 76, 46, 3); w.fillStyle = "#7a5a42"; w.fillRect(22, 76, 46, 1); w.fillStyle = "#3a2a20"; w.fillRect(24, 79, 2, 7); w.fillRect(64, 79, 2, 7);
      // 코르크판(사람 사진 넷 + 빨간 실)
      w.fillStyle = "#6a4a2a"; w.fillRect(72, 47, 40, 22); w.fillStyle = "#b08050"; w.fillRect(73, 48, 38, 20);
      for (let i = 0; i < 60; i++) { w.fillStyle = rnd() < 0.5 ? "#a07040" : "#c09060"; w.fillRect(73 + Math.floor(rnd() * 38), 48 + Math.floor(rnd() * 20), 1, 1); }
      const PH = [[76, 51], [89, 50], [100, 53], [83, 59]];
      w.strokeStyle = "#d02a2a"; w.lineWidth = 0.6; w.beginPath(); PH.forEach(([x, y], i) => (i ? w.lineTo(x + 3, y + 1) : w.moveTo(x + 3, y + 1))); w.stroke();
      PH.forEach(([x, y], i) => { w.fillStyle = "#f4f0e8"; w.fillRect(x, y, 7, 8); w.fillStyle = ["#f6d2b0", "#e8b890", "#fbe0c8", "#c98a60"][i]; w.fillRect(x + 2, y + 2, 3, 3); w.fillStyle = ["#2a1a10", "#4a2e18", "#111018", "#7a4a20"][i]; w.fillRect(x + 2, y + 1, 3, 1); w.fillStyle = ["#ff5a7a", "#3ad0ff", "#ffd84a", "#5ae08a"][i]; w.fillRect(x + 1, y + 5, 5, 2); w.fillStyle = "#e03030"; w.fillRect(x + 3, y, 1, 1); });
      // 화이트보드(체크리스트) — 체크는 매 프레임
      w.fillStyle = "#8a8a98"; w.fillRect(118, 46, 38, 24); w.fillStyle = "#eef0f4"; w.fillRect(119, 47, 36, 22);
      for (let r = 0; r < 4; r++) { w.fillStyle = "#9aa0b0"; w.fillRect(122, 50 + r * 5, 3, 3); w.fillStyle = "#eef0f4"; w.fillRect(123, 51 + r * 5, 1, 1); w.fillStyle = "#4a5a8a"; w.fillRect(127, 51 + r * 5, 14 + ((r * 7) % 10), 1); }
      w.fillStyle = "#c0c4d0"; w.fillRect(119, 69, 36, 1);
      // 조명 콘솔
      w.fillStyle = "#2a2a34"; w.fillRect(160, 74, 30, 12); w.fillStyle = "#3a3a46"; w.fillRect(160, 74, 30, 2); w.fillStyle = "#15151c"; w.fillRect(161, 86, 2, 0);
      // STAFF ONLY 표지 + 헤드셋 걸이
      w.fillStyle = "#3a1a20"; w.fillRect(162, 50, 26, 8); w.fillStyle = "#e8d8c0"; for (let i = 0; i < 9; i++) if (i !== 4) w.fillRect(164 + i * 2.6, 53, 2, 2);
      w.fillStyle = "#555"; w.fillRect(186, 62, 2, 1); w.fillStyle = "#222"; w.fillRect(183, 63, 1, 5); w.fillRect(188, 63, 1, 5); w.fillRect(184, 62, 4, 1); w.fillStyle = "#3a3a3a"; w.fillRect(182, 67, 2, 3); w.fillRect(188, 67, 2, 3);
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
    // ── 움직이는 소품(무대 뒤) ──
    const STAMPS = [3650, 4500];
    const CHECKS = [3900, 4250, 4650, 5000];
    function props(g, ms, cam) {
      const X = (x) => x - cam;
      // 계약서 더미 + 맨 위 계약서
      P(g, "#d8d0c0", X(28), 72, 16, 4); P(g, "#e8e2d4", X(29), 71, 15, 1); P(g, "#f6f2e8", X(30), 69, 14, 3);
      for (let r = 0; r < 2; r++) P(g, "#9a9488", X(32), 70 + r, 8 - r * 3, 1);
      // 도장: 들려 있다가 쾅 → 빨간 인주 동그라미가 남는다
      let lift = 6; for (const t of STAMPS) { const e = ms - t; if (e > -260 && e < 0) lift = 6 * (-e / 260); else if (e >= 0 && e < 140) lift = 0; else if (e >= 140 && e < 420) lift = 6 * ((e - 140) / 280); }
      const stamped = ms > STAMPS[0];
      if (stamped) { P(g, "#d02a2a", X(40), 69, 3, 1); P(g, "#d02a2a", X(39), 70, 1, 1); P(g, "#d02a2a", X(43), 70, 1, 1); P(g, "#d02a2a", X(40), 71, 3, 1); P(g, "#e85050", X(41), 70); }
      P(g, "#8a2a2a", X(39), 68 - lift, 5, 2); P(g, "#6a4a2a", X(40), 65 - lift, 3, 3); P(g, "#8a6a40", X(41), 62 - lift, 1, 3); P(g, "#b08a50", X(40), 61 - lift, 3, 1);
      for (const t of STAMPS) { const e = (ms - t) / 300; if (e > 0 && e < 1) for (const s of [-1, 1]) P(g, `rgba(255,220,160,${1 - e})`, X(41) + s * (4 + e * 5), 69 - e * 3); }
      // 계산기: 숫자가 돈다
      P(g, "#3a3a44", X(48), 68, 11, 8); P(g, "#9ac8a0", X(49), 69, 9, 3);
      const nTick = Math.floor(ms / 140); for (let k = 0; k < 2; k++) digit(g, (nTick * (k + 3) + k * 7) % 10, X(50) + k * 4, 69, "#1a3a20");
      for (let k = 0; k < 6; k++) P(g, (Math.floor(ms / 210) + k) % 5 === 0 ? "#ffd84a" : "#6a6a78", X(49) + (k % 3) * 3, 73 + Math.floor(k / 3) * 2, 2, 1);
      // 머그 + 김
      P(g, "#e8e8f0", X(61), 71, 4, 5); P(g, "#c8c8d4", X(65), 72, 1, 2); P(g, "#5a3a20", X(62), 71, 2, 1);
      for (let k = 0; k < 3; k++) { const t = ((ms / 1400 + k / 3) % 1); P(g, `rgba(220,220,235,${(1 - t) * 0.5})`, X(62) + Math.sin(t * 6 + k) * 1.2, 69 - t * 9); }
      // 체크리스트: 하나씩 초록 체크
      CHECKS.forEach((t, r) => { const e = ms - t; if (e <= 0) return; const n = Math.min(4, Math.floor(e / 50) + 1); const px = [[0, 1], [1, 2], [2, 1], [3, 0]]; for (let i = 0; i < n; i++) P(g, "#1fae5a", X(122) + px[i][0], 50 + r * 5 + px[i][1]); if (e < 300) P(g, `rgba(80,255,140,${(1 - e / 300) * 0.6})`, X(121), 49 + r * 5, 6, 5); });
      // 콘솔: 슬라이더가 오르내리고 LED가 깜빡
      for (let k = 0; k < 6; k++) { const v = Math.round(3 + 2.5 * Math.sin(ms / (380 + k * 70) + k)); P(g, "#15151c", X(163) + k * 4, 77, 1, 7); P(g, "#c8c8d4", X(162) + k * 4, 77 + v, 3, 1); P(g, (Math.floor(ms / 300) + k) % 3 ? "#3aff8a" : "#1a4a2a", X(163) + k * 4, 75, 1, 1); }
      // STAFF ONLY 표지의 빨간 등
      P(g, Math.floor(ms / 600) % 2 ? "#ff3a3a" : "#6a1a1a", X(186), 51, 1, 1);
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
        const dark = lerp(0.58, 0.22, lit);
        g.fillStyle = `rgba(6,4,16,${dark})`; g.fillRect(0, 0, Math.max(0, 200 - cam), H);
        if (lit > 0) { g.globalCompositeOperation = "lighter"; g.fillStyle = `rgba(255,200,140,${0.08 * lit})`; g.fillRect(0, 0, Math.max(0, 200 - cam), H); g.globalCompositeOperation = "source-over"; }
        // 무대 뒤 작업등(파르스름하게, 책상 위)
        if (cam < 190) { g.globalCompositeOperation = "lighter"; const wl = g.createRadialGradient(45 - cam, 66, 0, 45 - cam, 66, 26); wl.addColorStop(0, "rgba(150,190,255,.16)"); wl.addColorStop(1, "rgba(150,190,255,0)"); g.fillStyle = wl; g.fillRect(19 - cam, 40, 52, 50); g.globalCompositeOperation = "source-over"; }
        props(g, ms, cam);
        tapes(g, ms, cam);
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
