// 🏃 테이블 달리기 경기장 배경(픽셀아트): 밤하늘·조명탑·관중석(파도타기 하는 관중)·광고판·잔디·트랙.
// SVG(1000×560) 좌표와 같은 비율의 캔버스(500×280)에 그리고, 선·이름·결승선은 기존 SVG가 위에 얹는다.
//   const st = mountStadium(canvas, { TY0, TY1, XL, XR }); st.phase("run"|"ready"|"end"); (캔버스가 DOM에서 빠지면 스스로 멈춘다)

const K = 0.5; // SVG 좌표 → 캔버스 픽셀
const SHIRT = ["#ff5a7a", "#ffd84a", "#3ad0ff", "#5ae08a", "#ffffff", "#ff9a3a", "#b48aff", "#2f5bff", "#e0203a"];
const SKIN = ["#f6d2b0", "#e8b890", "#c98a60", "#a86a44", "#fbe0c8"];
const HAIR = ["#2a1a10", "#4a2e18", "#111018", "#7a4a20", "#c8a050", "#555"];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

export function mountStadium(cv, geo) {
  const W = 500, H = 280, g = cv.getContext("2d");
  cv.width = W; cv.height = H; g.imageSmoothingEnabled = false;
  const { TY0, TY1, XL, XR } = geo, Y = (t) => (TY0 + (TY1 - TY0) * t) * K;
  const STAND0 = 28, STAND1 = 92, WALL0 = 93, WALL1 = 103; // 캔버스 y
  let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  // ---------- 고정 레이어 ----------
  const bg = document.createElement("canvas"); bg.width = W; bg.height = H; const c = bg.getContext("2d");
  const px = (x, y, col) => { c.fillStyle = col; c.fillRect(x, y, 1, 1); };
  const dith = (x, y, v, cols) => { const n = cols.length - 1, f = Math.max(0, Math.min(1, v)) * n, i = Math.floor(f), r = f - i; return cols[Math.min(n, i + (r > BAYER[(y & 3) * 4 + (x & 3)] ? 1 : 0))]; };
  // 밤하늘 + 별
  for (let y = 0; y < STAND0 + 6; y++) for (let x = 0; x < W; x++) px(x, y, dith(x, y, y / (STAND0 + 6), ["#050a22", "#08123a", "#0c1a4a", "#12245e"]));
  for (let i = 0; i < 60; i++) px(Math.floor(rnd() * W), Math.floor(rnd() * (STAND0 - 4)), rnd() < 0.3 ? "#ffffff" : "#7f8fc0");
  // 관중석 지붕 그림자 + 계단식 좌석(층마다 난간)
  c.fillStyle = "#0a0e1e"; c.fillRect(0, STAND0 - 4, W, 4);
  for (let y = STAND0; y < STAND1; y++) {
    const tier = Math.floor((y - STAND0) / 8), inTier = (y - STAND0) % 8;
    for (let x = 0; x < W; x++) px(x, y, dith(x, y, 0.25 + tier * 0.06 + (inTier > 5 ? 0.25 : 0), ["#141a30", "#1a2240", "#222c52", "#2c3868"]));
    if (inTier === 7) { c.fillStyle = "#5a6488"; c.fillRect(0, y, W, 1); }
  }
  // 계단 통로
  for (let x = 40; x < W; x += 92) { c.fillStyle = "#30395c"; c.fillRect(x, STAND0, 4, STAND1 - STAND0); c.fillStyle = "#3e4870"; for (let y = STAND0 + 2; y < STAND1; y += 3) c.fillRect(x, y, 4, 1); }
  // 관중석 앞 벽: 광고판(색 판 + 흰 글자 느낌의 줄)
  c.fillStyle = "#0c3a24"; c.fillRect(0, WALL0, W, WALL1 - WALL0);
  const ADS = [["#0029d2", "#ffffff"], ["#ffd84a", "#1c1624"], ["#e0203a", "#ffffff"], ["#1fae5a", "#ffffff"], ["#111", "#ffd84a"]];
  for (let x = 2, i = 0; x < W; x += 62, i++) {
    const [bgc, fg] = ADS[i % ADS.length]; c.fillStyle = bgc; c.fillRect(x, WALL0 + 2, 58, 7);
    c.fillStyle = fg; for (let k = 0; k < 6; k++) if ((i + k) % 4) c.fillRect(x + 6 + k * 8, WALL0 + 4, 5, 3);
    c.fillStyle = "#0006"; c.fillRect(x, WALL0 + 8, 58, 1);
  }
  c.fillStyle = "#06200f"; c.fillRect(0, WALL1 - 1, W, 1);
  // 잔디: 멀수록 촘촘한 깎은 줄무늬
  for (let y = WALL1; y < H; y++) {
    const d = (y - WALL1) / (H - WALL1), band = Math.floor(Math.pow(d, 0.8) * 9);
    for (let x = 0; x < W; x++) px(x, y, dith(x, y, (band % 2 ? 0.55 : 0.3) + d * 0.35, ["#0f4a26", "#16622f", "#1d7a3a", "#269044"]));
  }
  // 트랙: 같은 사다리꼴(원근) 안을 붉은 우레탄 질감으로 + 안쪽 테두리
  const y0 = Math.round(Y(0)), y1 = Math.round(Y(1));
  for (let y = y0; y < y1; y++) {
    const t = (y / K - TY0) / (TY1 - TY0), xl = XL(t) * K, xr = XR(t) * K;
    for (let x = Math.floor(xl); x < Math.ceil(xr); x++) { const n = rnd(); px(x, y, dith(x, y, 0.35 + t * 0.45 + (n - 0.5) * 0.18, ["#6a2814", "#8a3a1e", "#a8482a", "#c45a34", "#d4703e"])); }
    c.fillStyle = "#e8e0d0"; c.fillRect(Math.floor(xl) - 1, y, 1, 1); c.fillRect(Math.ceil(xr), y, 1, 1);
    c.fillStyle = "#4a3a2a"; c.fillRect(Math.floor(xl) - 3, y, 2, 1); c.fillRect(Math.ceil(xr) + 1, y, 2, 1);
  }
  // 조명탑 4개(기둥 + 램프 판)
  const towers = [0.04, 0.3, 0.7, 0.96].map((f) => Math.round(W * f));
  for (const x of towers) {
    c.fillStyle = "#1a1f34"; c.fillRect(x - 1, 2, 3, STAND0 + 2);
    for (let y = 4; y < STAND0; y += 4) { c.fillStyle = "#2a3150"; c.fillRect(x - 2, y, 5, 1); }
    c.fillStyle = "#202640"; c.fillRect(x - 9, 0, 19, 8); c.fillStyle = "#0c1020"; c.fillRect(x - 9, 7, 19, 1);
  }
  // ---------- 관중(파도타기) ----------
  const fans = [];
  for (let y = STAND0 + 6; y < STAND1; y += 8) for (let x = 3; x < W - 3; x += 5) {
    if (towers.some((t) => Math.abs(t - x) < 2)) continue;
    if ((x - 40 + 92 * 4) % 92 < 5) continue; // 통로 비움
    if (rnd() < 0.08) continue;
    fans.push({ x: x + Math.floor(rnd() * 2), y, sh: SHIRT[Math.floor(rnd() * SHIRT.length)], sk: SKIN[Math.floor(rnd() * SKIN.length)], hr: HAIR[Math.floor(rnd() * HAIR.length)], ph: rnd() * 6.28, flag: rnd() < 0.06 ? SHIRT[Math.floor(rnd() * 4)] : null });
  }
  let phase = "ready", raf = 0, last = 0;
  const t0 = performance.now();
  const draw = (ms) => {
    const t = (ms - t0) / 1000;
    g.drawImage(bg, 0, 0);
    const run = phase === "run", end = phase === "end";
    for (const f of fans) {
      // 파도: 오른쪽으로 지나가는 물결에 맞춰 일어섰다 앉는다(달리는 중엔 빠르게, 끝나면 모두 들썩)
      const wave = Math.sin(f.x * 0.045 - t * (run ? 5 : 2.2));
      const up = end ? (Math.sin(t * 9 + f.ph) > 0 ? 2 : 0) : wave > (run ? 0.55 : 0.85) ? 2 : (Math.sin(t * 3 + f.ph) > 0.97 ? 1 : 0);
      const y = f.y - up;
      g.fillStyle = f.sh; g.fillRect(f.x - 1, y - 2, 3, 3);
      g.fillStyle = f.sk; g.fillRect(f.x - 1, y - 4, 2, 2);
      g.fillStyle = f.hr; g.fillRect(f.x - 1, y - 5, 2, 1);
      if (up === 2) { g.fillStyle = f.sk; g.fillRect(f.x - 2, y - 5, 1, 2); g.fillRect(f.x + 2, y - 5, 1, 2); }
      if (f.flag && (run || end)) { const s = Math.sin(t * 8 + f.ph) > 0 ? 1 : 0; g.fillStyle = "#ddd"; g.fillRect(f.x + 2, y - 8, 1, 6); g.fillStyle = f.flag; g.fillRect(f.x + 3, y - 8 + s, 4, 3); }
    }
    // 조명탑 램프(살짝 깜빡) + 아래로 퍼지는 빛
    g.globalCompositeOperation = "lighter";
    for (const x of towers) {
      for (let k = 0; k < 8; k++) { const on = 0.75 + 0.25 * Math.sin(t * 2 + k + x); g.fillStyle = `rgba(255,250,225,${on})`; g.fillRect(x - 8 + (k % 4) * 5, 1 + Math.floor(k / 4) * 3, 3, 2); }
      const rg = g.createRadialGradient(x, 4, 0, x, 4, 46); rg.addColorStop(0, "rgba(255,246,210,.38)"); rg.addColorStop(1, "rgba(255,246,210,0)");
      g.fillStyle = rg; g.fillRect(x - 46, 0, 92, 50);
      const cone = g.createLinearGradient(0, 8, 0, H); cone.addColorStop(0, "rgba(255,246,220,.10)"); cone.addColorStop(1, "rgba(255,246,220,0)");
      g.fillStyle = cone; g.beginPath(); g.moveTo(x - 8, 8); g.lineTo(x + 8, 8); g.lineTo(x + 8 + (W / 2 - x) * 0.9 + 60, H); g.lineTo(x - 8 + (W / 2 - x) * 0.9 - 60, H); g.closePath(); g.fill();
    }
    // 관중석 카메라 플래시
    if (Math.random() < (run || end ? 0.35 : 0.08)) { const f = fans[Math.floor(Math.random() * fans.length)]; if (f) { g.fillStyle = "#ffffff"; g.fillRect(f.x - 1, f.y - 4, 3, 1); g.fillRect(f.x, f.y - 5, 1, 3); } }
    g.globalCompositeOperation = "source-over";
  };
  const loop = (ms) => { if (!cv.isConnected) { raf = 0; return; } raf = requestAnimationFrame(loop); if (ms - last < 66) return; last = ms; draw(ms); };
  draw(performance.now()); raf = requestAnimationFrame(loop);
  return { phase(p) { phase = p; }, stop() { cancelAnimationFrame(raf); raf = 0; } };
}
