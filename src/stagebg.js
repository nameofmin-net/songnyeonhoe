// 시상 무대 배경(픽셀아트): 상단 휘장·트러스 조명·무빙 라이트·LED 월·벨벳 커튼·스피커·마루·관객석.
// 저해상도(가로 320px)로 그린 뒤 pixelated로 키운다. 카메라는 고정이고 조명만 움직인다(확대·흔들림 없음).
//   const st = createStage(canvas); st.start(); st.powerOn(400); st.setMood("party"); st.pulse(); st.stop();
// mood: "idle"(기본, 따뜻한 흰빛 + 브랜드 블루) · "party"(축하: 색이 돌고 관객이 손을 든다) · "dark"(발표 직전: 무대 조명 끔)

const BRAND = ["#0029d2", "#2f5bff", "#22d3ee", "#ff3fb4", "#39ff7a", "#ffffff"];
// LED 월에 떠 있는 픽셀 아이콘(예전 시상 배경의 아이콘을 그대로 LED 화면 속으로)
const ICONS = [
  { c: "#ff3fb4", hi: "#ff9ad8", m: [".XX.XX.", "XHXXXXX", "XXXXXXX", "XXXXXXX", ".XXXXX.", "..XXX..", "...X..."] },
  { c: "#ffffff", hi: "#0029d2", m: [".XXXXXXX.", "XXXXXXXXX", "XXHXHXHXX", "XXXXXXXXX", ".XXXXXXX.", "..XX.....", ".X......."] },
  { c: "#22d3ee", hi: "#0029d2", m: ["..XXXXX..", ".XXXXXXX.", "XXHXXXHXX", "XXXXXXXXX", "XHXXXXXHX", "XXHHHHHXX", ".XXXXXXX.", "..XXXXX.."] },
  { c: "#ffd84a", hi: "#b8860b", m: ["XXXXXXX", "HXXXXXH", "HXXXXXH", ".XXXXX.", "..XXX..", "...X...", "..XXX..", ".XXXXX."] },
  { c: "#39ff7a", hi: "#ff3fb4", m: ["...XXXX", "...X..X", "...X..X", "...X..X", ".XXX.XX", "XXXXXXX", "HXX.HXX"] },
];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const rgba = (h, a) => { const [r, g, b] = hex(h); return `rgba(${r},${g},${b},${a.toFixed(3)})`; };
const hsl = (h, s, l, a = 1) => `hsla(${Math.round(h)},${s}%,${l}%,${a.toFixed(3)})`;
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };

const BG_CACHE = new Map();
const NOOP_CTX = { fillRect() {}, set fillStyle(v) {}, get fillStyle() { return ""; } };
export function createStage(cv, opts = {}) {
  const studio = opts.theme === "studio"; // 퀴즈쇼 스튜디오: 커튼·휘장이 남색
  const g = cv.getContext("2d");
  let W = 320, H = 180, bg = null, raf = 0, lastDraw = 0, t0 = performance.now();
  let mood = "idle", moodAt = 0, prevMood = "idle";
  let powerAt = -1e9, powerDur = 1;
  const pulses = [], flashes = [];
  let L = {}, bits = [], icons = [], heads = [], motes = [], pars = [], movers = [], foot = [];

  // ---------- 고정 레이어(한 번만 그림) ----------
  function build() {
    const cw = cv.clientWidth || 16, ch = cv.clientHeight || 9;
    W = 320; H = Math.max(140, Math.min(260, Math.round(W * ch / cw)));
    cv.width = W; cv.height = H; g.imageSmoothingEnabled = false;
    const CUR = Math.round(W * 0.075), VAL = 11, TR = 14;
    const FT = Math.round(H * 0.74), LIP = Math.round(H * 0.865);
    const LX0 = Math.round(W * 0.15), LX1 = W - LX0, LY0 = TR + 9, LY1 = Math.round(H * 0.68);
    L = { CUR, VAL, TR, FT, LIP, LX0, LX1, LY0, LY1 };
    // 같은 크기·테마로 한 번 그린 배경은 저장해 두고 다시 쓴다(픽셀을 하나씩 찍는 작업이라 처음 한 번만 무겁다)
    const key = `${opts.theme || "award"}|${W}x${H}`, cached = BG_CACHE.get(key);
    const b = cached || document.createElement("canvas"); if (!cached) { b.width = W; b.height = H; }
    const c = cached ? NOOP_CTX : b.getContext("2d");
    const px = (x, y, col) => { c.fillStyle = col; c.fillRect(x, y, 1, 1); };
    const dith = (x, y, v, cols) => { const n = cols.length - 1, f = clamp(v) * n, i = Math.floor(f), r = f - i; return cols[Math.min(n, i + (r > BAYER[(y & 3) * 4 + (x & 3)] ? 1 : 0))]; };
    // 뒷벽: 위가 더 어둡게, 4단 디더
    const WALL = ["#05040f", "#09071a", "#0d0a24", "#120e2e"];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) px(x, y, dith(x, y, 0.15 + 0.6 * (y / FT) * (1 - Math.abs(x - W / 2) / W), WALL));
    // 뒷벽 세로 패널 줄눈
    for (let x = CUR + 6; x < W - CUR; x += 12) { c.fillStyle = "#04030b"; c.fillRect(x, TR + 4, 1, FT - TR - 4); }
    // LED 월: 테두리 + 픽셀 격자
    c.fillStyle = "#1c1f2c"; c.fillRect(LX0 - 3, LY0 - 3, LX1 - LX0 + 6, LY1 - LY0 + 6);
    c.fillStyle = "#30354a"; c.fillRect(LX0 - 3, LY0 - 3, LX1 - LX0 + 6, 1);
    c.fillStyle = "#0b0c12"; c.fillRect(LX0 - 3, LY1 + 2, LX1 - LX0 + 6, 1);
    c.fillStyle = "#010208"; c.fillRect(LX0 - 1, LY0 - 1, LX1 - LX0 + 2, LY1 - LY0 + 2);
    for (let y = LY0; y < LY1; y += 2) for (let x = LX0; x < LX1; x += 2) px(x, y, (x + y) % 8 ? "#060a1e" : "#08102a");
    // LED 월 받침 다리
    c.fillStyle = "#15171f"; c.fillRect(LX0 + 10, LY1 + 3, 3, FT - LY1 - 3); c.fillRect(LX1 - 13, LY1 + 3, 3, FT - LY1 - 3);
    // 스피커 스택(커튼 앞, 양쪽)
    const spk = (x0, flip) => {
      for (let k = 0; k < 2; k++) {
        const y0 = FT - 14 - k * 15, w = 16, h = 14, x = flip ? W - x0 - w : x0;
        c.fillStyle = "#17161d"; c.fillRect(x, y0, w, h); c.fillStyle = "#26252e"; c.fillRect(x, y0, w, 1); c.fillRect(x, y0, 1, h);
        c.fillStyle = "#0a0a0e"; c.fillRect(x + w - 1, y0, 1, h); c.fillRect(x, y0 + h - 1, w, 1);
        const cx = x + w / 2, cy = y0 + h / 2;
        for (let yy = -5; yy <= 5; yy++) for (let xx = -5; xx <= 5; xx++) { const d = Math.hypot(xx, yy); if (d <= 5.2) px(Math.round(cx + xx - 0.5), Math.round(cy + yy - 0.5), d > 4.2 ? "#3a3946" : d > 2.2 ? "#0d0d12" : d > 1.2 ? "#2a2933" : "#45444f"); }
      }
    };
    spk(CUR + 3, false); spk(CUR + 3, true);
    // 무대 마루: 앞으로 올수록 두꺼워지는 판자 + 엇갈린 이음매(가운데로 모이는 원근)
    const rows = 7; let yPrev = FT;
    for (let k = 1; k <= rows; k++) {
      const y = Math.round(FT + (LIP - FT) * Math.pow(k / rows, 1.35));
      for (let yy = yPrev; yy < y; yy++) for (let x = 0; x < W; x++) px(x, yy, dith(x, yy, 0.25 + 0.5 * ((yy - FT) / (LIP - FT)) + (k % 2 ? 0.08 : 0), ["#21140b", "#2e1c10", "#3b2516", "#4a2f1b"]));
      c.fillStyle = "#170d06"; c.fillRect(0, y - 1, W, 1);
      const scale = 0.4 + 0.6 * (k / rows), step = Math.round(46 * scale);
      for (let x = ((k * 17) % step) - step; x < W; x += step) { const xx = Math.round(W / 2 + (x - W / 2) * 1); c.fillRect(xx, yPrev, 1, y - yPrev - 1); }
      yPrev = y;
    }
    // 마루 위 하이라이트(조명 반사 자리) — 동적 레이어에서 덧칠
    // 무대 앞턱: 검정 테 + 금색 띠 + 전면 판 + 풋라이트 하우징
    c.fillStyle = "#0a0505"; c.fillRect(0, LIP, W, 2);
    c.fillStyle = "#b8842a"; c.fillRect(0, LIP + 2, W, 1); c.fillStyle = "#6a4a14"; c.fillRect(0, LIP + 3, W, 1);
    c.fillStyle = "#140a08"; c.fillRect(0, LIP + 4, W, 5);
    foot = [];
    for (let x = CUR + 8; x < W - CUR - 4; x += 16) { c.fillStyle = "#24232a"; c.fillRect(x - 2, LIP - 2, 5, 2); foot.push(x); }
    // 객석 바닥
    for (let y = LIP + 9; y < H; y++) for (let x = 0; x < W; x++) px(x, y, dith(x, y, 0.3 * (1 - (y - LIP) / (H - LIP)), ["#020106", "#05030c", "#0a0618"]));
    // 양옆 벨벳 커튼: 7px 주름 반복, 안쪽 끝은 그늘, 바닥에 살짝 고임
    const CUR_C = studio ? ["#03061a", "#081038", "#0c1a5c", "#12288a", "#1d3cc0", "#3a5ce8"] : ["#1c0207", "#3d0610", "#6a0b19", "#9a1424", "#c51f31", "#e2404a"];
    const fold = [0.18, 0.4, 0.66, 0.9, 1, 0.82, 0.5];
    for (let s = 0; s < 2; s++) for (let i = 0; i < CUR + 3; i++) {
      const x = s ? W - 1 - i : i, edge = i / (CUR + 3);
      for (let y = 0; y < LIP + 2; y++) {
        const pool = y > LIP - 8 ? (y - (LIP - 8)) / 10 : 0;
        if (i > CUR - 1 + pool * 4) continue;
        const v = fold[(i + Math.floor(y / 40)) % 7] * (0.95 - edge * 0.45) * (0.75 + 0.25 * (y / LIP));
        px(x, y, dith(x, y, v, CUR_C));
      }
      // 금색 술 장식(묶은 끈)
      if (i < CUR - 1 && i % 2 === 0) { const ty = Math.round(H * 0.5); px(x, ty, "#d8a83a"); px(x, ty + 1, "#8a6420"); }
    }
    // 상단 휘장(가로): 반원 주름 + 금색 테
    for (let x = 0; x < W; x++) {
      const k = (x % 20) / 20, sag = Math.round(Math.sin(k * Math.PI) * 4);
      for (let y = 0; y < VAL + sag; y++) { const v = (0.35 + 0.65 * Math.sin(k * Math.PI)) * (1 - y / (VAL + sag + 4) * 0.4); px(x, y, dith(x, y, v, CUR_C)); }
      px(x, VAL + sag, "#d8a83a"); px(x, VAL + sag + 1, "#7a5414");
    }
    // 트러스: 위·아래 레일 + 지그재그 격자
    const tx0 = CUR - 2, tx1 = W - CUR + 2;
    for (let x = tx0; x < tx1; x++) {
      px(x, TR, "#8a90a6"); px(x, TR + 1, "#4a4e60"); px(x, TR + 6, "#6a6f84"); px(x, TR + 7, "#33364a");
      const z = x % 8, y = TR + 2 + (z < 4 ? z : 7 - z);
      px(x, y, "#5a5f74");
    }
    // 파캔(트러스 아래 매달린 조명) · 무빙 라이트 몸체 위치
    pars = []; const np = 10;
    for (let i = 0; i < np; i++) { const x = Math.round(tx0 + 14 + (tx1 - tx0 - 28) * i / (np - 1)); c.fillStyle = "#3a3d4c"; c.fillRect(x, TR + 8, 1, 2); c.fillStyle = "#1a1a22"; c.fillRect(x - 2, TR + 10, 5, 4); c.fillStyle = "#2c2c38"; c.fillRect(x - 2, TR + 10, 5, 1); pars.push({ x, y: TR + 13, col: ["#ff5a7a", "#ffd84a", "#3ad0ff", "#ffffff", "#2f5bff"][i % 5] }); }
    movers = [0.24, 0.41, 0.59, 0.76].map((f, i) => ({ x: Math.round(W * f), y: TR + 10, ph: i * 1.7, base: (f - 0.5) * 0.5, sp: 0.35 + (i % 2) * 0.12 }));
    for (const m of movers) { c.fillStyle = "#26262f"; c.fillRect(m.x - 3, TR + 8, 7, 2); c.fillStyle = "#1a1a22"; c.fillRect(m.x - 2, TR + 10, 5, 3); }
    bg = b; BG_CACHE.set(key, b);
    // LED 픽셀 조각(가운데 글자 영역은 피해서) + 아이콘
    const inner = (x, y) => Math.abs(x - W / 2) < (LX1 - LX0) * 0.27 && Math.abs(y - (LY0 + LY1) / 2) < (LY1 - LY0) * 0.3;
    bits = [];
    for (let n = 0; n < 400 && bits.length < 70; n++) {
      const x = LX0 + 2 + Math.floor(Math.random() * (LX1 - LX0 - 6)), y = LY0 + 2 + Math.floor(Math.random() * (LY1 - LY0 - 5));
      if (inner(x, y)) continue; const r = Math.random();
      bits.push({ x, y, w: r < 0.6 ? 2 : 3, h: r < 0.3 ? 1 : r < 0.75 ? 2 : 3, c: BRAND[Math.floor(Math.random() * BRAND.length)], ph: Math.random() * 6.28, sp: 0.6 + Math.random() * 1.6 });
    }
    // 아이콘은 글자·수상자와 겹치지 않게 LED 위쪽 두 귀퉁이에만(하트·말풍선)
    const spots = [[0.035, 0.08], [0.965, 0.08]], pick = [0, 1];
    icons = pick.map((k, i) => ({ ...ICONS[k], x: Math.round(LX0 + (LX1 - LX0) * spots[i][0]) - 4, y: Math.round(LY0 + (LY1 - LY0) * spots[i][1]) - 3, ph: i * 1.3 }));
    // 관객: 뒷줄(작게)·앞줄(크게) 머리와 어깨
    heads = [];
    const row = (y, n, s, dark, rimA) => { for (let i = 0; i < n; i++) { const x = Math.round((i + 0.5 + (Math.random() - 0.5) * 0.45) * W / n); heads.push({ x, y: y + Math.round(Math.random() * 2), s, dark, rimA, ph: Math.random() * 6.28, arm: Math.random() < 0.4, phone: Math.random() < 0.09, hair: Math.random() < 0.35 }); } };
    row(LIP + 19, 26, 5, "#130f24", 0.55); row(H + 5, 17, 8, "#08060f", 1);
    motes = Array.from({ length: 46 }, () => ({ x: Math.random() * W, y: L.TR + 10 + Math.random() * (FT - TR - 10), v: 0.6 + Math.random() * 1.6, ph: Math.random() * 6.28 }));
  }

  // ---------- 매 프레임 ----------
  function draw(ms) {
    if (!bg) return;
    const t = (ms - t0) / 1000, { TR, FT, LIP, LX0, LX1, LY0, LY1 } = L;
    const mk = ease((ms - moodAt) / 900), M = (a) => (mood === a ? mk : prevMood === a ? 1 - mk : 0);
    const party = M("party"), dark = M("dark");
    const pw = clamp((ms - powerAt) / powerDur), parOn = (i) => clamp((ms - powerAt - i * 70) / 120), beamP = ease((ms - powerAt - 650) / 500) * (1 - dark * 0.92);
    const ledP = clamp((ms - powerAt - 250) / 650);
    g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
    g.drawImage(bg, 0, 0);
    // LED 화면: 위에서 아래로 켜진다(켜지는 줄은 밝게)
    const scanY = LY0 + (LY1 - LY0) * ledP;
    g.save(); g.beginPath(); g.rect(LX0, LY0, LX1 - LX0, scanY - LY0); g.clip();
    // LED 은은한 바탕 물결(축하 땐 색 띠가 천천히 흐름)
    for (let y = LY0; y < LY1; y += 2) {
      const w = Math.sin(y * 0.09 + t * 0.8) * 0.5 + 0.5;
      g.fillStyle = party > 0 ? hsl((y * 2 + t * 60) % 360, 80, 45, 0.1 * party) : `rgba(0,41,210,${(0.05 + 0.05 * w) * (1 - dark * 0.8)})`;
      g.fillRect(LX0, y, LX1 - LX0, 1);
    }
    for (const b of bits) { if (Math.sin(t * b.sp * (1 + party) + b.ph) < -0.55) continue; g.fillStyle = b.c; g.globalAlpha = 0.85 * (1 - dark * 0.7); g.fillRect(b.x, b.y, b.w, b.h); }
    g.globalAlpha = 0.7 * (1 - dark * 0.7);
    for (const ic of icons) { const dy = Math.round(Math.sin(t * 1.4 + ic.ph) * 1.5); ic.m.forEach((r, y) => { for (let x = 0; x < r.length; x++) { const ch = r[x]; if (ch === ".") continue; g.fillStyle = ch === "H" ? ic.hi : ic.c; g.fillRect(ic.x + x, ic.y + y + dy, 1, 1); } }); }
    g.globalAlpha = 1;
    // 울림: LED 가운데서 퍼지는 빛 고리(픽셀 원)
    for (let i = pulses.length - 1; i >= 0; i--) {
      const p = pulses[i], k = (ms - p.at) / p.dur; if (k >= 1) { pulses.splice(i, 1); continue; } if (k < 0) continue;
      const cx = W / 2, cy = (LY0 + LY1) / 2, r = 6 + k * (LX1 - LX0) * 0.62, a = (1 - k) * 0.9;
      for (let ring = 0; ring < 2; ring++) { const rr = r - ring * 5; if (rr < 2) continue; const n = Math.max(24, Math.round(rr * 2.2));
        g.fillStyle = ring ? rgba("#ffffff", a * 0.6) : rgba(p.c, a);
        for (let j = 0; j < n; j++) { const an = j / n * 6.283; g.fillRect(Math.round(cx + Math.cos(an) * rr), Math.round(cy + Math.sin(an) * rr * 0.62), 2, 1); } }
    }
    g.restore();
    if (ledP > 0 && ledP < 1) { g.fillStyle = "rgba(170,200,255,.9)"; g.fillRect(LX0, Math.round(scanY), LX1 - LX0, 1); g.fillStyle = "rgba(47,91,255,.35)"; g.fillRect(LX0, Math.round(scanY) - 2, LX1 - LX0, 2); }
    // 전원 꺼진 동안: 전체를 어둡게
    const dim = (1 - ease(pw)) * 0.7 + dark * 0.45;
    if (dim > 0.01) { g.fillStyle = `rgba(2,1,8,${dim})`; g.fillRect(0, 0, W, H); }
    // ---- 빛(더하기 합성) ----
    g.globalCompositeOperation = "lighter";
    // LED 빛이 마루에 비침
    if (ledP > 0) { const rf = g.createLinearGradient(0, FT, 0, LIP); rf.addColorStop(0, `rgba(47,91,255,${0.16 * ledP * (1 - dark)})`); rf.addColorStop(1, "rgba(47,91,255,0)"); g.fillStyle = rf; g.fillRect(LX0, FT, LX1 - LX0, LIP - FT); }
    // 무빙 라이트 빔: 천천히 좌우로 고개를 돌리고, 바닥에 빛 웅덩이
    movers.forEach((m, i) => {
      if (beamP <= 0) return;
      const a = m.base + Math.sin(t * m.sp * (1 + party * 1.6) + m.ph) * (0.32 + party * 0.12);
      const ox = m.x, oy = m.y + 3, ey = LIP - 1, ex = ox + Math.tan(a) * (ey - oy), hw = 13 + party * 3;
      const col = party > 0.5 ? hsl((t * 70 + i * 90) % 360, 95, 62) : i % 2 ? "#3a64ff" : "#fff0c8";
      const gr = g.createLinearGradient(ox, oy, ex, ey);
      const al = 0.2 * beamP;
      const cs = col.startsWith("#") ? (k) => rgba(col, k) : (k) => col.replace(/[\d.]+\)$/, k.toFixed(3) + ")");
      gr.addColorStop(0, cs(al * 1.6)); gr.addColorStop(1, cs(al * 0.45));
      g.fillStyle = gr; g.beginPath(); g.moveTo(ox - 1, oy); g.lineTo(ox + 1, oy); g.lineTo(ex + hw, ey); g.lineTo(ex - hw, ey); g.closePath(); g.fill();
      g.fillStyle = cs(al * 1.3); g.beginPath(); g.ellipse(ex, ey - 2, hw * 1.15, 3, 0, 0, 6.283); g.fill();
      g.fillStyle = cs(0.9 * beamP); g.fillRect(ox - 1, oy - 1, 3, 2);
    });
    // 파캔: 차례로 켜지고, 축하 땐 순서대로 번쩍
    pars.forEach((p, i) => {
      const on = parOn(i) * (1 - dark * 0.8) * (party > 0 ? 0.55 + 0.45 * (Math.floor(t * 6) % pars.length === i ? 1 : Math.sin(t * 4 + i) * 0.5 + 0.5) : 0.85);
      if (on <= 0) return;
      const rg = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, 9); rg.addColorStop(0, rgba(p.col, 0.55 * on)); rg.addColorStop(1, rgba(p.col, 0));
      g.fillStyle = rg; g.fillRect(p.x - 9, p.y - 9, 18, 18);
      g.fillStyle = rgba(p.col, on); g.fillRect(p.x - 1, p.y - 1, 3, 2);
      // 짧은 아래쪽 빛줄기
      const sg = g.createLinearGradient(0, p.y, 0, p.y + 34); sg.addColorStop(0, rgba(p.col, 0.14 * on)); sg.addColorStop(1, rgba(p.col, 0));
      g.fillStyle = sg; g.beginPath(); g.moveTo(p.x - 1, p.y); g.lineTo(p.x + 2, p.y); g.lineTo(p.x + 7, p.y + 34); g.lineTo(p.x - 6, p.y + 34); g.closePath(); g.fill();
    });
    // 풋라이트(무대 앞턱) — 따뜻한 빛이 위로
    foot.forEach((x, i) => {
      const on = clamp((ms - powerAt - 120 - i * 30) / 200) * (1 - dark * 0.6) * (0.85 + 0.15 * Math.sin(t * 3 + i));
      if (on <= 0) return;
      const rg = g.createRadialGradient(x, LIP - 1, 0, x, LIP - 1, 10); rg.addColorStop(0, `rgba(255,214,140,${0.45 * on})`); rg.addColorStop(1, "rgba(255,214,140,0)");
      g.fillStyle = rg; g.fillRect(x - 10, LIP - 11, 20, 12); g.fillStyle = `rgba(255,236,190,${on})`; g.fillRect(x - 1, LIP - 2, 3, 1);
    });
    // 떠다니는 먼지(조명 속 헤이즈)
    for (const m of motes) { const y = ((m.y - t * m.v * 2) % (FT - TR - 10) + (FT - TR - 10)) % (FT - TR - 10) + TR + 10, x = (m.x + Math.sin(t * 0.5 + m.ph) * 4 + W) % W; g.fillStyle = `rgba(255,240,220,${0.18 * beamP})`; g.fillRect(Math.round(x), Math.round(y), 1, 1); }
    // 카메라 플래시(관객석)
    for (let i = flashes.length - 1; i >= 0; i--) {
      const f = flashes[i], k = (ms - f.at) / 220; if (k >= 1) { flashes.splice(i, 1); continue; }
      const a = 1 - k, rg = g.createRadialGradient(f.x, f.y, 0, f.x, f.y, 12); rg.addColorStop(0, `rgba(255,255,255,${0.6 * a})`); rg.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = rg; g.fillRect(f.x - 12, f.y - 12, 24, 24); g.fillStyle = `rgba(255,255,255,${a})`; g.fillRect(f.x - 1, f.y, 3, 1); g.fillRect(f.x, f.y - 1, 1, 3);
    }
    if (pw >= 1 && Math.random() < (party > 0.5 ? 0.09 : 0.012) * (1 - dark)) flashes.push({ x: Math.random() * W, y: LIP + 10 + Math.random() * (H - LIP - 14), at: ms });
    g.globalCompositeOperation = "source-over";
    // 관객 실루엣(맨 앞) — 축하 땐 손 들고 폰 불빛 흔들기
    const rim = party > 0.5 ? hsl((t * 70) % 360, 55, 52, 0.75) : dark > 0.5 ? "rgba(40,36,70,1)" : "rgba(120,128,200,1)";
    for (const h of heads) {
      const bob = Math.round(Math.sin(t * (2 + party * 5) + h.ph) * (0.4 + party * 1.2)), s = h.s, x = h.x, y = h.y + (bob > 0 ? 0 : bob);
      g.fillStyle = h.dark;
      // 어깨
      g.fillRect(x - s - 2, y - Math.round(s * 0.6), s * 2 + 5, H);
      // 머리(둥근 윗부분)
      g.fillRect(x - Math.floor(s / 2), y - s * 2, s + 1, s + 2); g.fillRect(x - Math.floor(s / 2) + 1, y - s * 2 - 1, s - 1, 1);
      if (h.hair) g.fillRect(x - Math.floor(s / 2) - 1, y - s * 2 + 1, s + 3, Math.ceil(s / 2));
      // 테두리 빛(무대 쪽에서 비치는 역광): 머리 윗선·양옆, 어깨 윗선
      g.globalAlpha = h.rimA; g.fillStyle = rim;
      g.fillRect(x - Math.floor(s / 2) + 1, y - s * 2 - 1, s - 1, 1); g.fillRect(x - Math.floor(s / 2), y - s * 2, 1, 2); g.fillRect(x + Math.ceil(s / 2), y - s * 2, 1, 2);
      g.fillRect(x - s - 1, y - Math.round(s * 0.6), Math.max(1, s - Math.floor(s / 2) - 1), 1); g.fillRect(x + Math.ceil(s / 2) + 2, y - Math.round(s * 0.6), Math.max(1, s - Math.ceil(s / 2) + 1), 1);
      g.globalAlpha = 1;
      // 손 들기 / 폰 불빛
      if (h.arm && party > 0.3) { const up = Math.round((Math.sin(t * 6 + h.ph) * 0.5 + 0.5) * s); g.fillStyle = h.dark; g.fillRect(x + s + 1, y - s * 2 - up, 2, s * 2 + up); g.fillStyle = rim; g.fillRect(x + s + 1, y - s * 2 - up, 2, 1); }
      if (h.phone && pw >= 1 && dark < 0.5) {
        const sway = Math.round(Math.sin(t * 1.6 + h.ph) * 2), px0 = x - s - 2 + sway, py0 = y - s * 2 - 3;
        g.fillStyle = h.dark; g.fillRect(px0 + 1, py0 + 3, 1, s * 2);
        g.fillStyle = "#dff0ff"; g.fillRect(px0, py0, 2, 3);
        g.globalCompositeOperation = "lighter"; const rg = g.createRadialGradient(px0 + 1, py0 + 1, 0, px0 + 1, py0 + 1, 5); rg.addColorStop(0, "rgba(190,220,255,.25)"); rg.addColorStop(1, "rgba(190,220,255,0)"); g.fillStyle = rg; g.fillRect(px0 - 5, py0 - 5, 12, 12); g.globalCompositeOperation = "source-over";
      }
    }
  }

  const loop = (ms) => { if (!cv.isConnected) { raf = 0; return; } raf = requestAnimationFrame(loop); if (ms - lastDraw < 33) return; lastDraw = ms; draw(ms); };
  return {
    get running() { return !!raf; },
    start() { if (raf) return false; build(); t0 = performance.now(); raf = requestAnimationFrame(loop); return true; },
    stop() { cancelAnimationFrame(raf); raf = 0; g.clearRect(0, 0, cv.width, cv.height); mood = prevMood = "idle"; pulses.length = flashes.length = 0; },
    // 불이 꺼진 상태에서 delay 뒤에 파캔이 차례로 켜지고 → LED가 위에서부터 켜지고 → 무빙 라이트가 들어온다
    powerOn(delay = 0) { powerAt = performance.now() + delay; powerDur = 1300; },
    setMood(m) { if (m === mood) return; prevMood = mood; mood = m; moodAt = performance.now(); },
    // 울림: LED 가운데서 빛 고리가 퍼진다(단계 바뀔 때·발표 순간)
    pulse(color = "#2f5bff", n = 1) { const now = performance.now(); for (let i = 0; i < n; i++) pulses.push({ at: now + i * 180, dur: 1100, c: color }); },
  };
}
