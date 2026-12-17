// ⭐ 특별상 인트로 장면 3종 — commute · heartchat · firepower (SCENES에 합쳐진다, 사용법은 INTRO_TEMPLATE.md)
// 캔버스 192×108. 위쪽 40%는 글자(상 이름·문구)가 덮으므로 주인공 소품은 y 45 아래, 가로는 x 12~180 안에 둔다(16:10 화면 잘림).
// 특별상 흐름(story): ① 상 이름(0~2.6초) → ② 메뉴 '문구'를 한 줄씩 장면에 맞춰(beats) → ③ reveal에 수상자 입장 + 수상자·상 이름 공개
//   수상자는 reveal 전까지 화면에 나오지 않는다(문구의 '이분'이 누군지 맞혀 보는 재미).
// captions: false → 문구는 띄우지 않고 '특별상'·상 이름을 위에 고정(사용자 요청 12/17). true로 바꾸면 beats마다 문구가 다시 나온다.
// hold: 이야기가 끝나는 시각. 그 뒤로는 마지막 장면이 반복되며 기다리고, 관리자가 ② 공개를 누르면(st.rv = 공개 시각) 수상자가 들어온다.
const STORY = { titleOut: 2600, beats: [2900, 6300, 9700], hold: 13100, captions: false };
const NOREV = { rv: Infinity };
//
// [도시 횡단 여행자상] commute
//   새벽, 왼쪽 끝 집에 불이 켜진다 → 고가 선로의 열차가 강을 건너 도시를 가로질러 오른쪽 끝 회사에 도착(지나간 길은 금빛 점선)
//   → 1년 빨리 감기: 낮밤이 바뀌며 열차가 집↔회사를 왕복하고, 거리 계기판이 0 → 20,000KM, 지구본 고리가 반 바퀴 찬다
//   → 아침, 여행 가방을 끌고 수상자 입장(enter: walk, 왼쪽에서)
// [희로애락 함께했상] heartchat
//   단체 대화방에 희(생일 케이크)·로(💢)·애(비구름)·락(음표) 소식이 차례로 올라오고, 매번 수상자가 '1ST'로 가장 먼저 하트 답장
//   → 화면 양옆에 희로애락 얼굴이 하나씩 떠오름 → 답장 999+ 배지와 왕관(터줏대감) → 큰 하트가 터지며 대화방에서 수상자가 튀어나옴(enter: pop)
// [화력 만렙상] firepower
//   눈 내리는 겨울밤, 왼쪽에서 한파 구름이 찬바람을 불며 몰려온다 → 땅에서 불씨가 화난 얼굴의 큰 불꽃으로 자라 💢를 뿜고, 찬바람은 김이 된다
//   → 불덩이 한 방에 한파 구름이 빨개져 줄행랑, 눈이 그치고 눈사람이 녹고 온도계가 MAX
//   → 불꽃 자리에서 불기둥과 함께 수상자 등장(enter: beam), 머리 위에 작은 불꽃과 💢(prop)
const W = 192, H = 108;
const lerp = (a, b, t) => a + (b - a) * t;
const cl = (t) => (t < 0 ? 0 : t > 1 ? 1 : t);
const ease = (t) => { t = cl(t); return t * t * (3 - 2 * t); };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const bay = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];
const rgbOf = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mixc = (a, b, t) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], cl(t)))).join(",")})`;
function mk(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); x.imageSmoothingEnabled = false; return [c, x]; }
const px = (g, c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
const bmp = (g, rows, x, y, c, k = 1) => { g.fillStyle = c; rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === "1") g.fillRect(Math.round(x) + i * k, Math.round(y) + j * k, k, k); }); };
// 여러 색 비트맵: pal = { 글자: 색 }, "."은 투명
const cbmp = (g, rows, x, y, pal) => rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const c = pal[r[i]]; if (c) px(g, c, x + i, y + j); } });
const disc = (g, c, cx, cy, r) => { g.fillStyle = c; for (let y = -Math.ceil(r); y <= Math.ceil(r); y++) { const w = Math.floor(Math.sqrt(Math.max(0, r * r - y * y))); if (r * r - y * y >= 0) g.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2 + 1, 1); } };
const seeded = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);

// 3×5 픽셀 글씨(숫자·영문 몇 자)
const FONT = {
  0: ["111", "101", "101", "101", "111"], 1: ["010", "110", "010", "010", "111"], 2: ["111", "001", "111", "100", "111"], 3: ["111", "001", "111", "001", "111"],
  4: ["101", "101", "111", "001", "001"], 5: ["111", "100", "111", "001", "111"], 6: ["111", "100", "111", "101", "111"], 7: ["111", "001", "001", "010", "010"],
  8: ["111", "101", "111", "101", "111"], 9: ["111", "101", "111", "001", "111"], ",": ["0", "0", "0", "1", "1"], "+": ["000", "010", "111", "010", "000"],
  K: ["101", "101", "110", "101", "101"], M: ["10001", "11011", "10101", "10001", "10001"], A: ["010", "101", "111", "101", "101"], X: ["101", "101", "010", "101", "101"],
  S: ["111", "100", "111", "001", "111"], T: ["111", "010", "010", "010", "010"], " ": ["00", "00", "00", "00", "00"],
};
const textW = (s, k = 1) => [...s].reduce((a, ch) => a + (FONT[ch][0].length + 1) * k, -k);
const text = (g, s, x, y, c, k = 1) => { for (const ch of s) { bmp(g, FONT[ch], x, y, c, k); x += (FONT[ch][0].length + 1) * k; } };

const HEART7 = [".11.11.", "1111111", "1111111", ".11111.", "..111..", "...1..."];
const HEART5 = ["11.11", "11111", "11111", ".111.", "..1.."];
const VEIN = [".1.1.", "11.11", ".....", "11.11", ".1.1."]; // 💢

export const SCENE_FUN = {
  // ───────────── 도시 횡단 여행자상 ─────────────
  commute() {
    const GY = 95, TR = 72; // 거리(수상자 땅), 고가 선로 윗면
    const HX = 64, OXS = 156; // 열차 머리가 서는 곳: 집 앞 역, 회사 앞 역
    const LIT = 3200, HEAD = 4600, DEP = 6000, ARR = 8900, Y0 = 9800, Y1 = 12700; // 집 불·전조등·출발·도착, 1년 빨리 감기 시작·끝 (문구1: 집·출발 준비, 문구2: 횡단, 문구3: 1년)
    const TRIPS = 6, CARS = 3, CL = 10; // 왕복 3번, 열차 3칸(칸 길이 10)
    const RV0 = 84, RV1 = 114; // 강
    const rnd = seeded(31);

    // 정적 레이어: 먼 빌딩 숲 · 강둑 · 거리 · 선로 · 집 · 회사(창문 불은 따로)
    const [city, c] = mk(W, H);
    const winOff = [], offWin = []; // 집·회사 창문(나중에 켜짐)
    for (let x = 0; x < W;) {
      const w = 6 + Math.floor(rnd() * 9), h = 10 + Math.floor(rnd() * 18), top = 74 - h;
      if (x + w > RV0 - 2 && x < RV1 + 2) { x = RV1 + 2; continue; }
      const col = rnd() < 0.5 ? "#2a2552" : "#322c5e";
      px(c, col, x, top, w, 74 - top); px(c, "#3c3670", x, top, w, 1);
      for (let yy = top + 2; yy < 72; yy += 3) for (let xx = x + 1; xx < x + w - 1; xx += 2) if (rnd() < 0.22) px(c, rnd() < 0.7 ? "#e8b860" : "#ffe6a0", xx, yy);
      x += w + (rnd() < 0.35 ? 1 : 0);
    }
    // 선로 밑 낮은 동네(강 자리는 비워 강물이 보이게)
    for (const [a, b] of [[0, RV0], [RV1, W]]) { px(c, "#231e44", a, 74, b - a, 12); for (let xx = a + 1; xx < b - 1; xx += 3) if (rnd() < 0.35) px(c, rnd() < 0.6 ? "#c89a50" : "#ffe6a0", xx, 77 + Math.floor(rnd() * 3) * 3); }
    // 강둑·거리
    px(c, "#1e1a36", 0, 86, W, 2);
    px(c, "#3a3650", 0, 88, W, 2); px(c, "#5a5670", 0, 88, W, 1); // 보도
    px(c, "#24222e", 0, 90, W, H - 90); // 차도
    for (let x = 4; x < W; x += 14) px(c, "#6a6880", x, 101, 6, 1); // 차선
    // 선로: 위 레일 + 받침, 기둥(강 위는 트러스 다리)
    px(c, "#4a4766", 14, TR + 1, W - 28, 3); px(c, "#9a98b8", 14, TR, W - 28, 1); px(c, "#2a2840", 14, TR + 4, W - 28, 1);
    for (let x = 20; x < W - 16; x += 14) if (x < RV0 - 2 || x > RV1 + 1) { px(c, "#3e3b58", x, TR + 5, 3, 88 - TR - 5); px(c, "#55526e", x, TR + 5, 1, 88 - TR - 5); }
    for (let x = RV0; x < RV1; x += 6) for (let k = 0; k < 6; k++) { px(c, "#6a6890", x + k, TR - 6 + k, 1, 1); px(c, "#6a6890", x + 5 - k, TR - 6 + k, 1, 1); }
    px(c, "#6a6890", RV0, TR - 7, RV1 - RV0, 1);
    // 집(왼쪽 끝): 벽·지붕·문·창
    const hx = 4;
    for (let k = 0; k < 9; k++) px(c, "#8a3a3a", hx - 1 + k, 58 - k + 9 - 9, 22 - k * 2, 1);
    px(c, "#6a2a2a", hx - 2, 58, 24, 2);
    px(c, "#d8a070", hx, 60, 20, 28 - 0); px(c, "#b07a50", hx, 60, 20, 1);
    px(c, "#5a3a2a", hx + 13, 76, 5, 12); px(c, "#ffd84a", hx + 16, 82, 1, 1);
    winOff.push([hx + 3, 65, 6, 5], [hx + 12, 65, 5, 5]);
    // 회사(오른쪽 끝): 유리 빌딩 + 옥상 U 간판
    const ox = 158;
    px(c, "#2f3c72", ox, 44, 28, 44); px(c, "#43529a", ox, 44, 1, 44); px(c, "#1e2850", ox + 27, 44, 1, 44);
    px(c, "#f4f4ff", ox + 9, 37, 10, 7); px(c, "#c8cce8", ox + 9, 43, 10, 1);
    bmp(c, ["1001", "1001", "1001", "1001", "0110"], ox + 12, 38, "#2050e0");
    for (let yy = 47; yy < 86; yy += 4) for (let xx = ox + 3; xx < ox + 25; xx += 4) offWin.push([xx, yy, 2, 2]);
    // 역 지붕(집 앞, 회사 앞)
    for (const [a, b] of [[HX - 32, HX + 4], [OXS - 34, OXS + 2]]) { px(c, "#c8506a", a, TR - 13, b - a, 2); px(c, "#8a3048", a, TR - 11, b - a, 1); px(c, "#5a5670", a + 2, TR - 10, 1, 10); px(c, "#5a5670", b - 3, TR - 10, 1, 10); }

    const stars = Array.from({ length: 34 }, () => [Math.floor(rnd() * W), Math.floor(rnd() * 46), rnd()]);
    const NIGHT = [[10, 10, 36], [22, 18, 58], [42, 29, 79]], DAWN = [[40, 42, 106], [122, 74, 138], [255, 154, 106]], DAY = [[74, 122, 208], [122, 168, 232], [191, 224, 255]];
    const sky3 = (t) => (t < 0.5 ? NIGHT.map((c0, i) => c0.map((v, j) => lerp(v, DAWN[i][j], t / 0.5))) : DAWN.map((c0, i) => c0.map((v, j) => lerp(v, DAY[i][j], (t - 0.5) / 0.5))));
    const tri = (u) => 1 - Math.abs(((u % 2) + 2) % 2 - 1); // 0→1→0 삼각파
    // 하루의 밝기(0 밤 · .5 새벽 · 1 낮)
    const tod = (ms) => {
      if (ms < DEP) return lerp(0.26, 0.42, ease((ms - 2600) / 3400));
      if (ms < Y0) return lerp(0.42, 0.78, ease((ms - DEP) / (Y0 - DEP)));
      if (ms < Y1) { const u = (ms - Y0) / (Y1 - Y0); return lerp(0.78, 0.35 + 0.5 * tri(u * 3 + 0.0), Math.min(1, u * 6)) * (u > 0.85 ? 1 : 1); }
      return lerp(0.6, 1, ease((ms - Y1) / 500));
    };
    // 열차 머리 x
    const trainX = (ms) => {
      if (ms < DEP) return HX;
      if (ms < ARR) return lerp(HX, OXS, ease((ms - DEP) / (ARR - DEP)));
      if (ms < Y0) return OXS;
      if (ms < Y1) { const p = ((ms - Y0) / (Y1 - Y0)) * TRIPS, k = Math.floor(p), f = ease(p - k); return k % 2 === 0 ? lerp(OXS, HX, f) : lerp(HX, OXS, f); }
      return OXS;
    };
    const facing = (ms) => (ms >= Y0 && ms < Y1 ? (Math.floor(((ms - Y0) / (Y1 - Y0)) * TRIPS) % 2 === 0 ? -1 : 1) : 1);
    const drawTrain = (g, hx, dir, a = 1, lamp = true) => {
      g.globalAlpha = a;
      for (let k = 0; k < CARS; k++) {
        const x0 = dir > 0 ? hx - (k + 1) * (CL + 1) + 1 : hx + k * (CL + 1);
        px(g, "#eef0fa", x0, TR - 7, CL, 6); px(g, "#3a6ae0", x0, TR - 3, CL, 1); px(g, "#9aa0c0", x0, TR - 1, CL, 1);
        for (let w = 1; w < CL - 1; w += 3) px(g, "#ffd86a", x0 + w, TR - 6, 2, 2);
        px(g, "#2a2a3a", x0 + 1, TR, 2, 1); px(g, "#2a2a3a", x0 + CL - 3, TR, 2, 1);
      }
      const nose = dir > 0 ? hx : hx - 1; px(g, lamp ? "#fff6b0" : "#6a6a80", nose, TR - 3, 1, 1); // 전조등
      if (lamp && a === 1) { g.globalAlpha = 0.3; for (let k = 1; k < 9; k++) px(g, "#fff0a0", nose + dir * k, TR - 3 - Math.floor(k / 3), 1, 1 + Math.floor(k / 2)); }
      g.globalAlpha = 1;
    };
    // 지구본(계기판 안): 가운데 점에서 반지름 r, 진행(0~1)만큼 위쪽 반원 고리가 찬다
    const globe = (g, cx, cy, p) => {
      disc(g, "#2f6fd8", cx, cy, 5); px(g, "#4aa05a", cx - 3, cy - 2, 3, 2); px(g, "#4aa05a", cx + 1, cy + 1, 3, 2); px(g, "#4aa05a", cx - 1, cy - 4, 2, 1); px(g, "#9fd0ff", cx - 2, cy - 4, 1, 1);
      for (let i = 0; i <= 40; i++) { const a = Math.PI + (i / 40) * Math.PI; const on = i / 40 <= p; px(g, on ? "#ffd84a" : "#4a4870", cx + Math.cos(a) * 7.5, cy + Math.sin(a) * 7.5); }
      if (p > 0 && p < 1) { const a = Math.PI + p * Math.PI; px(g, "#ffffff", cx + Math.cos(a) * 7.5 - 1, cy + Math.sin(a) * 7.5 - 1, 2, 2); }
    };
    const KM = 20000;
    const kmAt = (ms) => Math.round(KM * ease((ms - Y0) / (Y1 - Y0)) / 10) * 10;
    const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

    return {
      story: STORY,
      cast: { ground: GY, walk: 1800, from: "left", pose: "bow" },
      title: { color: "#fff6dc", shadow: "#3a2050", glow: "#ffb07a88" },
      back(g, ms, st = NOREV) {
        const t = tod(ms), [top, mid, bot] = sky3(t);
        for (let y = 0; y < 88; y++) { const u = y / 88; const c0 = u < 0.6 ? top.map((v, i) => lerp(v, mid[i], u / 0.6)) : mid.map((v, i) => lerp(v, bot[i], (u - 0.6) / 0.4)); g.fillStyle = `rgb(${c0.map(Math.round).join(",")})`; g.fillRect(0, y, W, 1); }
        const sa = cl((0.5 - t) / 0.25);
        if (sa > 0) for (const [x, y, k] of stars) { g.globalAlpha = sa * (0.5 + 0.5 * Math.sin(ms / 300 + k * 9)); px(g, "#ffffff", x, y); }
        g.globalAlpha = 1;
        // 해: 첫 출근 때 떠오르고, 빨리 감기 동안은 숨었다가 아침에 다시
        const sunY = ms < Y0 ? lerp(78, 54, ease((ms - 4200) / 4800)) : ms < Y1 ? 90 : lerp(78, 52, ease((ms - Y1) / 700));
        if (sunY < 80) { g.globalAlpha = 0.35; disc(g, "#ffb070", 124, sunY, 9); g.globalAlpha = 1; disc(g, "#ffd27a", 124, sunY, 6); disc(g, "#fff0c0", 124, sunY, 4); }
        // 강물(하늘빛 반사 + 물결)
        for (let y = 76; y < 88; y++) { g.fillStyle = `rgb(${bot.map((v, i) => Math.round(lerp(v, [24, 30, 70][i], 0.55 + (y - 76) / 30))).join(",")})`; g.fillRect(RV0, y, RV1 - RV0, 1); }
        for (let k = 0; k < 7; k++) { const x = RV0 + ((k * 9 + ms / 90) % (RV1 - RV0 - 4)), y = 78 + (k * 5) % 9; px(g, "rgba(255,255,255,.35)", x, y, 3, 1); }
        g.drawImage(city, 0, 0);
        // 집 창문: 새벽에 먼저 켜짐 / 회사 창문: 열차가 도착하면 위에서부터 차례로
        for (const [x, y, w, h] of winOff) px(g, ms > LIT ? "#ffd86a" : "#4a3a3a", x, y, w, h);
        if (ms > LIT && ms < LIT + 1200) { g.globalAlpha = 0.35 * (1 - (ms - LIT) / 1200); disc(g, "#ffd86a", 13, 67, 10); g.globalAlpha = 1; }
        offWin.forEach(([x, y, w, h], i) => { const on = ms > ARR - 100 + (i % 7) * 40 + Math.floor(i / 7) * 25; px(g, on ? (i % 5 ? "#ffe08a" : "#fff6d0") : "#1a2240", x, y, w, h); });
        // 지나간 길(금빛 점선): 처음 한 번만 그려 둔다
        const tx = trainX(ms);
        const trailEnd = ms < ARR ? tx : OXS;
        for (let x = HX; x < trailEnd - (ms < ARR ? CARS * (CL + 1) : 0); x += 4) px(g, "#ffd84a", x, TR - 1, 2, 1);
        // 열차(빨리 감기 땐 잔상)
        const dir = facing(ms);
        if (ms >= Y0 && ms < Y1) for (let k = 3; k >= 1; k--) drawTrain(g, trainX(ms - k * 28), dir, 0.18 * (4 - k) / 3);
        drawTrain(g, tx, dir, 1, ms > HEAD);
        // 출발 직전 기적 김(퐁퐁)
        for (let k = 0; k < 3; k++) { const a = (ms - (DEP - 700) - k * 180) / 700; if (a < 0 || a > 1) continue; g.globalAlpha = 0.7 * (1 - a); disc(g, "#ffffff", tx - 3 - a * 3, TR - 10 - a * 9, 1.5 + a * 2); g.globalAlpha = 1; }
      },
      front(g, ms, st = NOREV) {
        // 거리 계기판(빨리 감기부터): [지구본] 0 → 20,000KM, 지구본 고리 반 바퀴
        if (ms < Y0 - 250) return;
        const a = ease((ms - Y0 + 250) / 300) * (1 - ease((ms - st.rv) / 400)), bx = 48, by = 46, bw = 96, bh = 16;
        if (a <= 0) return;
        g.globalAlpha = a;
        px(g, "#14122a", bx, by + 1, bw, bh - 2); px(g, "#14122a", bx + 1, by, bw - 2, bh);
        const done = ms >= Y1, flash = done && ms < Y1 + 600 && Math.floor((ms - Y1) / 100) % 2 === 0;
        const bc = done ? "#ffd84a" : "#6a66a0";
        px(g, bc, bx + 1, by, bw - 2, 1); px(g, bc, bx + 1, by + bh - 1, bw - 2, 1); px(g, bc, bx, by + 1, 1, bh - 2); px(g, bc, bx + bw - 1, by + 1, 1, bh - 2);
        globe(g, bx + 11, by + 9, cl((ms - Y0) / (Y1 - Y0)));
        const s = fmt(ms < Y0 ? 0 : kmAt(Math.min(ms, Y1))), sw = textW(s, 2);
        text(g, s, bx + bw - 14 - sw, by + 3, flash ? "#ffffff" : "#ffd84a", 2);
        text(g, "KM", bx + bw - 11, by + 8, "#c8c4f0");
        g.globalAlpha = 1;
        // 기다리는 동안(반복): 지구본 고리를 따라 빛 한 점이 돌고, 테두리가 천천히 숨 쉰다
        if (done && ms > Y1 + 900 && a > 0.9) { const u = ((ms - Y1) / 1500) % 1, an = Math.PI + u * Math.PI; px(g, "#ffffff", bx + 11 + Math.cos(an) * 7.5 - 1, by + 9 + Math.sin(an) * 7.5 - 1, 2, 2); if (Math.sin(ms / 400) > 0.6) { g.globalAlpha = 0.5; px(g, "#fff6c0", bx + 1, by, bw - 2, 1); px(g, "#fff6c0", bx + 1, by + bh - 1, bw - 2, 1); g.globalAlpha = 1; } }
        if (done && ms < Y1 + 900 && a > 0.9) { const f = (ms - Y1) / 900; for (let k = 0; k < 10; k++) { const an = (k / 10) * Math.PI * 2; px(g, k % 2 ? "#ffd84a" : "#ffffff", bx + bw / 2 + Math.cos(an) * (bw / 2 + 4) * (0.6 + f * 0.6), by + bh / 2 + Math.sin(an) * (bh + 4) * (0.6 + f * 0.6)); } }
      },
      // 여행 가방: 걸을 땐 뒤에서 끌려오고, 서면 옆에 세운다
      prop(g, p) {
        const back = p.fromL ? -1 : 1, x = Math.round(p.x + back * 9), f = Math.round(p.foot);
        const tilt = p.r < 1 ? 1 : 0; // 걸을 땐 살짝 기울어 끌림
        px(g, "#2a1a1a", x - 3, f - 9 + tilt, 7, 8); px(g, "#e0574a", x - 2, f - 8 + tilt, 5, 6); px(g, "#b83a32", x - 2, f - 3 + tilt, 5, 1);
        px(g, "#ffd84a", x - 1, f - 7 + tilt, 2, 2); px(g, "#5ab4ff", x + 1, f - 5 + tilt, 1, 1); // 여행 스티커
        px(g, "#2a1a1a", x - 2, f - 1, 1, 1); px(g, "#2a1a1a", x + 2, f - 1, 1, 1); // 바퀴
        const hy = f - 13; px(g, "#8a8aa0", x + (p.fromL ? 2 : -2), hy, 1, 4 + tilt); px(g, "#8a8aa0", x + (p.fromL ? 2 : -2) + (p.fromL ? 1 : -1), hy, 1, 1);
      },
    };
  },

  // ───────────── 희로애락 함께했상 ─────────────
  heartchat() {
    const GY = 97;
    const WX = 46, WY = 45, WW = 100, WH = 42, TB = 6; // 대화방 창
    const CY0 = WY + TB, CH = WH - TB - 1, ROWH = 10;
    const REPLY = 280; // 가장 먼저(소식 뒤 0.28초)
    // 문구1(사랑과 관심): 락·로 소식에 하트 답장 / 문구2(축하·위로): 희·애 소식에 '1ST'로 가장 먼저 / 문구3(터줏대감): 대화가 빠르게 쌓이고 999+·왕관
    const R = (t, me, kind, av, first = false) => ({ t, me, e: me ? { gift: kind } : { kind, av }, first });
    const rows = [
      R(2900, false, "fun", "#ff9a5a"), R(2900 + REPLY, true, "party"),
      R(4300, false, "angry", "#5ae08a"), R(4300 + REPLY, true, "pat"),
      R(6500, false, "joy", "#5ab4ff"), R(6500 + REPLY, true, "party", null, true),
      R(8000, false, "sad", "#c08aff"), R(8000 + REPLY, true, "pat", null, true),
    ];
    const KS = ["joy", "fun", "sad", "angry"], AV = ["#5ab4ff", "#ff9a5a", "#c08aff", "#5ae08a"];
    for (let k = 0; k < 12; k++) rows.push(k % 2 ? R(9900 + k * 160, true, k % 4 === 1 ? "party" : "pat") : R(9900 + k * 160, false, KS[(k / 2) % 4], AV[(k / 2 + 1) % 4]));
    const FACE_T = { fun: 2900, angry: 4300, joy: 6500, sad: 8000 };
    const BADGE0 = 9900, BADGE = 10900, CROWN = 11500; // 큰 하트(BURST)는 공개 순간(st.rv)
    const rowsAt = (ms) => rows.filter((r) => r.t <= ms).length;
    const target = (n) => Math.max(0, n * ROWH + 3 - CH);
    const scrollAt = (ms) => {
      const n = rowsAt(ms); if (!n) return 0;
      const last = rows[n - 1].t; return lerp(target(n - 1), target(n), ease((ms - last) / 180));
    };
    const rowY = (k, ms) => CY0 + 2 + k * ROWH - scrollAt(ms);
    // 옆에 떠오르는 희로애락 얼굴(소식과 같은 때)
    const FACES = { joy: [24, 56], angry: [168, 56], sad: [24, 78], fun: [168, 78] };
    // 답장마다 하트 4개가 창 밖으로 날아오름
    const rnd = seeded(77), hearts = [];
    rows.forEach((r, k) => { if (!r.me) return; for (let j = 0; j < (r.t > 9800 ? 2 : 4); j++) hearts.push({ t0: r.t + j * 70, x: WX + WW - 30 + rnd() * 16, y: rowY(k, r.t + 200), vx: (rnd() - 0.3) * 0.012, c: j % 2 ? "#ff7aa8" : "#ff4a6a" }); });
    for (let j = 0; j < 26; j++) { const an = (j / 26) * Math.PI * 2; hearts.push({ t0: 0, dt: rnd() * 120, x: 96, y: 66, vx: Math.cos(an) * 0.045, vy: Math.sin(an) * 0.03 - 0.012, c: j % 3 ? "#ff7aa8" : "#ffd84a", burst: true }); }
    const bubble = (g, x, y, w, fill, line) => { px(g, line, x + 1, y, w - 2, 1); px(g, line, x + 1, y + 7, w - 2, 1); px(g, line, x, y + 1, 1, 6); px(g, line, x + w - 1, y + 1, 1, 6); px(g, fill, x + 1, y + 1, w - 2, 6); };
    const avatar = (g, x, y, bg, me) => {
      px(g, me ? "#ffd84a" : "#2a2440", x - 1, y - 1, 8, 8); px(g, bg, x, y, 6, 6);
      px(g, "#3a2a2a", x + 1, y + 1, 4, 1); px(g, "#ffd6b0", x + 1, y + 2, 4, 3); px(g, "#2a1a1a", x + 2, y + 3, 1, 1); px(g, "#2a1a1a", x + 4, y + 3, 1, 1);
    };
    const icon = (g, kind, x, y, ms) => {
      if (kind === "joy") { px(g, "#f6e0b0", x, y + 3, 7, 3); px(g, "#ff8ab4", x, y + 3, 7, 1); px(g, "#5ab4ff", x + 3, y + 1, 1, 2); px(g, Math.floor(ms / 120) % 2 ? "#ffd84a" : "#ff9a2a", x + 3, y, 1, 1); }
      else if (kind === "angry") { bmp(g, VEIN, x + 1, y, "#ff3a3a"); }
      else if (kind === "sad") { px(g, "#9aa4c0", x + 1, y, 5, 1); px(g, "#9aa4c0", x, y + 1, 7, 2); for (let k = 0; k < 3; k++) px(g, "#5ab4ff", x + 1 + k * 2, y + 3 + ((Math.floor(ms / 140) + k) % 3), 1, 1); }
      else if (kind === "fun") { px(g, "#c040a0", x + 4, y, 1, 5); px(g, "#c040a0", x + 5, y, 2, 1); px(g, "#c040a0", x + 6, y + 1, 1, 1); px(g, "#c040a0", x + 2, y + 4, 3, 2); }
      else if (kind === "party") { for (let k = 0; k < 5; k++) px(g, "#ffb02a", x + k, y + 5 - k, 1, k + 1 > 4 ? 1 : 1), px(g, "#ffb02a", x, y + 5 - k, k + 1, 1); px(g, "#ff4a6a", x + 5, y, 1, 1); px(g, "#5ab4ff", x + 6, y + 2, 1, 1); px(g, "#5ae08a", x + 3, y - 1, 1, 1); }
      else if (kind === "pat") { const b = Math.floor(ms / 160) % 2; bmp(g, HEART5, x + 1, y + 1, "#ff7aa8"); px(g, "#ffcf9e", x, y - 1 + b, 5, 2); px(g, "#e0a878", x, y + b, 5, 1); }
    };
    // 큰 얼굴(11×11): 바탕 원 + 표정
    const RING = ["...ooooo...", ".oofffffoo.", ".offfffffo.", "offfffffffo", "offfffffffo", "offfffffffo", "offfffffffo", "offfffffffo", ".offfffffo.", ".oofffffoo.", "...ooooo..."];
    const FC = { joy: "#ffd84a", angry: "#ff6a5a", sad: "#7ab8ff", fun: "#ffa0d8" };
    const face = (g, kind, cx, cy, ms) => {
      const x = Math.round(cx - 5), y = Math.round(cy - 5), d = "#2a1a2a";
      cbmp(g, RING, x, y, { o: "#2a1a2a", f: FC[kind] });
      const P = (i, j, c = d) => px(g, c, x + i, y + j);
      if (kind === "joy") { [[2, 5], [3, 4], [4, 5], [6, 5], [7, 4], [8, 5]].forEach(([i, j]) => P(i, j)); [[3, 7], [4, 8], [5, 8], [6, 8], [7, 7]].forEach(([i, j]) => P(i, j)); P(2, 7, "#ff8a6a"); P(8, 7, "#ff8a6a"); }
      if (kind === "angry") { [[2, 3], [3, 3], [4, 4], [6, 4], [7, 3], [8, 3]].forEach(([i, j]) => P(i, j)); P(3, 5); P(7, 5); [[3, 8], [4, 7], [5, 7], [6, 7], [7, 8]].forEach(([i, j]) => P(i, j)); bmp(g, VEIN, x + 9, y - 3, Math.floor(ms / 180) % 2 ? "#ff2a2a" : "#ff7a6a"); }
      if (kind === "sad") { P(3, 3); P(2, 4); P(7, 3); P(8, 4); P(3, 5); P(7, 5); [[4, 8], [5, 7], [6, 8]].forEach(([i, j]) => P(i, j)); P(2, 6 + (Math.floor(ms / 200) % 3), "#3a8aff"); }
      if (kind === "fun") { [[2, 4], [3, 3], [4, 4], [6, 4], [7, 3], [8, 4]].forEach(([i, j]) => P(i, j)); for (let i = 3; i <= 7; i++) P(i, 6); P(4, 7, "#e03a5a"); P(5, 7, "#e03a5a"); P(6, 7, "#e03a5a"); P(5, 8); bmp(g, ["0011", "0010", "0010", "1110", "1100"], x + 11, y - 2 + (Math.floor(ms / 250) % 2), "#ffffff"); }
    };
    // 벽 무늬(작은 하트, 한 번만)
    const [wall, wg] = mk(W, H);
    for (let y = 0; y < 92; y++) { px(wg, mixc([34, 24, 62], [62, 38, 86], y / 92), 0, y, W, 1); }
    for (let y = 6; y < 90; y += 12) for (let x = (y / 12) % 2 ? 4 : 10; x < W; x += 12) bmp(wg, ["101", "111", "010"], x, y, "rgba(255,140,190,.10)");
    px(wg, "#1c1430", 0, 92, W, H - 92); px(wg, "#3a2a58", 0, 92, W, 1); px(wg, "#2a1f45", 0, 93, W, 1);

    return {
      story: { ...STORY, castDelay: 350 }, // 큰 하트가 터진 뒤 튀어나옴
      cast: { ground: GY, walk: 900, enter: "pop", origin: { x: 96, y: 70 }, pose: "cheer" },
      title: { color: "#fff0f6", shadow: "#5a1a3a", glow: "#ff7ab088" },
      back(g, ms, st = NOREV) {
        const BURST = st.rv;
        g.drawImage(wall, 0, 0);
        // 옆의 희로애락 얼굴
        Object.entries(FACE_T).forEach(([kind, t0]) => { if (ms < t0) return; const e = { kind }; const [cx, cy] = FACES[kind], s = ease((ms - t0) / 260); g.globalAlpha = s; face(g, e.kind, cx, cy + Math.sin(ms / 400 + cx) * 1.5 + (1 - s) * 6, ms); g.globalAlpha = 1; });
        // 창 그림자·테두리·제목줄
        px(g, "rgba(0,0,0,.35)", WX + 2, WY + 2, WW, WH);
        px(g, "#14102a", WX - 1, WY - 1, WW + 2, WH + 2);
        px(g, "#4a3f7a", WX, WY, WW, TB); [0, 1, 2].forEach((k) => px(g, ["#ff6a6a", "#ffd84a", "#5ae08a"][k], WX + 3 + k * 4, WY + 2, 2, 2));
        px(g, "#d8d0f0", WX + 18, WY + 2, 22, 2);
        const unread = rows.some((r) => !r.me && ms >= r.t && ms < r.t + REPLY);
        if (unread) px(g, "#ff3a5a", WX + WW - 6, WY + 1, 4, 4);
        px(g, "#f4f0ff", WX, CY0, WW, CH + 1);
        // 메시지(스크롤)
        g.save(); g.beginPath(); g.rect(WX, CY0, WW, CH + 1); g.clip();
        rows.forEach((r, k) => {
          if (ms < r.t) return;
          const y = Math.round(rowY(k, ms)), age = ms - r.t, pop = age < 90 ? 1 : 0;
          if (!r.me) { avatar(g, WX + 3, y + 1, r.e.av, false); bubble(g, WX + 12 + pop, y + pop * 0, 38 - pop * 2, "#ffffff", "#c8c0e0"); icon(g, r.e.kind, WX + 15, y + 1, ms); px(g, "#c8c0e0", WX + 25, y + 2, 20, 1); px(g, "#c8c0e0", WX + 25, y + 5, 14, 1); }
          else {
            const ax = WX + WW - 9, bx = ax - 38;
            avatar(g, ax, y + 1, "#ffcf4a", true);
            if (ms >= CROWN) { const s = ms < CROWN + 200 ? -2 : 0; px(g, "#ffd84a", ax, y - 1 + s, 6, 1); px(g, "#ffd84a", ax, y - 2 + s, 1, 1); px(g, "#ffd84a", ax + 2, y - 3 + s, 2, 2); px(g, "#ffd84a", ax + 5, y - 2 + s, 1, 1); }
            bubble(g, bx + pop, y, 36 - pop * 2, "#ffe0ec", "#ff7aa8");
            bmp(g, HEART7, bx + 3, y + 1, "#ff3a6a"); icon(g, r.e.gift, bx + 13, y + 1, ms); px(g, "#ff9ab8", bx + 23, y + 3, 9, 1);
            if (r.first && age < 2200) text(g, "1ST", bx - 13, y + 2, age % 300 < 200 ? "#ffb000" : "#ffd84a");
          }
        });
        g.restore();
        // 답장 999+ 배지(창 오른쪽 위)
        if (ms >= BADGE0) {
          const s = ms >= BADGE && ms < BADGE + 160 ? 1 : 0, bx = WX + WW - 22, by = WY - 5 - s;
          const n = ms >= BADGE ? "999+" : String(Math.round(lerp(87, 999, ease((ms - BADGE0) / (BADGE - BADGE0)))));
          px(g, "#ff3a5a", bx + 1, by, 22, 9); px(g, "#ff3a5a", bx, by + 1, 24, 7); text(g, n, bx + 3 + (n.length < 4 ? 2 : 0), by + 2, "#ffffff");
        }
        // 마지막: 창이 분홍빛으로 번쩍 → 큰 하트
        if (ms >= BURST) {
          const f = cl((ms - BURST) / 150), fade = cl((ms - BURST - 150) / 700);
          g.globalAlpha = 0.5 * f * (1 - fade) + 0.25 * fade; px(g, ms < BURST + 750 ? "#ffb0d0" : "#1c1430", WX, CY0, WW, CH + 1); g.globalAlpha = 1;
          if (ms < BURST + 700) { const u = (ms - BURST) / 700; g.globalAlpha = 1 - u; bmp(g, HEART7, 96 - 3.5 * (2 + u * 4), 64 - 3 * (2 + u * 4), "#ff4a7a", Math.round(2 + u * 4)); g.globalAlpha = 1; }
        }
      },
      front(g, ms, st = NOREV) {
        // 기다리는 동안(반복): 대화창에서 하트가 끊임없이 피어오른다
        if (ms > 12000) for (let j = 0; j < 6; j++) { const u = ((ms - 12000) / 1700 + j / 6) % 1; g.globalAlpha = (1 - u) * cl((ms - 12000) / 600) * 0.9; bmp(g, ["101", "111", "010"], WX + WW - 26 + Math.sin(j * 2.3) * 16 + Math.sin(ms / 300 + j) * 2, WY + 8 - u * 30, j % 2 ? "#ff7aa8" : "#ff4a6a"); }
        g.globalAlpha = 1;
        for (const h of hearts) {
          const t0 = h.burst ? st.rv + h.dt : h.t0;
          if (ms < t0) continue; const age = ms - t0, life = h.burst ? 1300 : 1100; if (age > life) continue;
          g.globalAlpha = 1 - age / life;
          const x = h.x + age * h.vx, y = h.y + age * (h.vy ?? -0.028);
          bmp(g, ["101", "111", "010"], x, y, h.c);
        }
        g.globalAlpha = 1;
      },
    };
  },

  // ───────────── 화력 만렙상 ─────────────
  firepower() {
    const GY = 92, FX = 104, TX = 168; // 땅, 불꽃 자리(=수상자 자리), 온도계
    // 문구1(추위가 못 오는 이유): 한파 구름이 몰려옴 / 문구2(이분이 계셨기 때문): 불꽃이 커져 한파를 쫓아냄 / 문구3(식지 않는 열정·화): 💢 퐁퐁, 눈사람 녹고 MAX
    const IN0 = 3000, IN1 = 4600, SPARK = 6400, BIG = 7300, BLAST = 8300, HIT = 8500, FLEE1 = 9500, MAXT = 12000; // 불꽃이 줄며 수상자가 나오는 때는 공개 순간(st.rv)
    const FH = 46, FLARE = 58; // 불꽃 높이(평소·불덩이 쏠 때)
    const rnd = seeded(53);
    const flakes = Array.from({ length: 80 }, () => [rnd() * W, rnd() * H, 0.012 + rnd() * 0.018, rnd()]);
    const steam = Array.from({ length: 34 }, (_, k) => ({ t0: BIG - 300 + k * 45, x: FX - 22 + (rnd() - 0.5) * 8, y: 60 + rnd() * 18, r: 1.5 + rnd() * 2 }));
    // 💢: 불꽃이 커진 뒤로 0.42초마다 하나씩 끝없이(기다리는 동안에도)
    const vein = (k) => [7500 + k * 420, (k % 2 ? 1 : -1) * (17 + (k * 5) % 7), -22 - (k * 7) % 22];
    // 마을(한 번만): 집 몇 채 + 창불, 눈 덮인 땅
    const [town, t] = mk(W, H);
    const houses = [[6, 22, 16], [30, 18, 12], [52, 20, 18], [136, 16, 12], [176, 20, 16]]; // x, w, h
    for (const [x, w, h] of houses) {
      const top = GY - 4 - h;
      px(t, "#3a2c4a", x, top, w, h); px(t, "#4a3a5e", x, top, 1, h);
      for (let k = 0; k < 4; k++) px(t, "#5a2a3a", x - 1 + k, top - 4 + k, w + 2 - k * 2, 1);
      for (let yy = top + 3; yy < GY - 7; yy += 5) for (let xx = x + 3; xx < x + w - 3; xx += 6) px(t, "#ffd27a", xx, yy, 2, 2);
    }
    const roofs = houses.map(([x, w, h]) => [x - 1, GY - 4 - h - 4, w + 2]);
    const SKYC = [[8, 14, 44], [20, 32, 82], [40, 58, 112]], SKYW = [[40, 12, 40], [110, 30, 58], [255, 120, 70]];
    // 한파 구름: 가운데(cx, cy), 크기(s), 맞은 정도(hit 0~1)
    const PUFF = [[-12, 2, 7], [-4, -3, 9], [6, -1, 8], [13, 3, 6], [0, 4, 8], [-9, 5, 6]];
    const cloud = (g, cx, cy, s, hit, ms) => {
      const body = mixc([214, 236, 255], [255, 170, 170], hit), edge = mixc([122, 168, 216], [220, 90, 90], hit);
      for (const [dx, dy, r] of PUFF) disc(g, edge, cx + dx * s, cy + dy * s, r * s + 1);
      for (const [dx, dy, r] of PUFF) disc(g, body, cx + dx * s, cy + dy * s, r * s);
      if (s < 0.55) return;
      const ex = cx + 4 * s, ey = cy - 1 * s;
      if (hit < 0.5) { // 화난 눈썹·눈·후~ 부는 입
        px(g, "#2a3a5a", ex - 2, ey - 3, 3, 1); px(g, "#2a3a5a", ex + 5, ey - 3, 3, 1); px(g, "#2a3a5a", ex, ey - 2, 1, 1); px(g, "#2a3a5a", ex + 5, ey - 2, 1, 1);
        px(g, "#2a3a5a", ex - 1, ey - 1, 2, 2); px(g, "#2a3a5a", ex + 5, ey - 1, 2, 2);
        disc(g, "#2a3a5a", ex + 10 * s, ey + 4, 1.5); px(g, "#aac8ff", ex - 4, ey + 2, 2, 1); px(g, "#aac8ff", ex + 8, ey + 2, 2, 1);
      } else { // 혼쭐: 질끈 감은 눈 + 땀
        px(g, "#5a1a2a", ex - 2, ey - 1, 3, 1); px(g, "#5a1a2a", ex + 4, ey - 1, 3, 1); px(g, "#5a1a2a", ex, ey + 3, 4, 1);
        px(g, "#9fd8ff", ex + 9, ey - 4 + (Math.floor(ms / 120) % 3), 1, 2);
      }
    };
    // 불꽃: 높이 fh, 흔들림 → 줄마다 바깥 빨강·주황·노랑·흰 심지
    const flame = (g, x, ground, fh, ms, face) => {
      if (fh < 1) return;
      const base = Math.max(2, fh * 0.32);
      for (let i = 0; i < fh; i++) {
        const u = i / fh, y = ground - i;
        const w = base * Math.pow(1 - u, 0.75) * (u < 0.18 ? 0.75 + u * 1.4 : 1) + Math.sin(ms / 55 + i * 0.6) * 1.1 * u;
        const off = Math.sin(ms / 90 + i * 0.35) * 1.6 * u;
        if (w < 0.6) continue;
        px(g, "#e8361e", x + off - w, y, Math.round(w * 2) + 1, 1);
        if (w > 2) px(g, "#ff8a1e", x + off - w * 0.68, y, Math.round(w * 1.36) + 1, 1);
        if (w > 3 && u < 0.7) px(g, "#ffd84a", x + off - w * 0.38, y, Math.round(w * 0.76) + 1, 1);
        if (w > 4 && u < 0.35) px(g, "#fff6c0", x + off - w * 0.15, y, Math.round(w * 0.3) + 1, 1);
      }
      for (let k = 0; k < 4; k++) { const a = (ms / 400 + k * 0.27) % 1, sx = x + Math.sin(k * 7 + ms / 300) * base * 0.8, sy = ground - fh * (0.75 + a * 0.6); g.globalAlpha = 1 - a; px(g, k % 2 ? "#ffd84a" : "#ff8a1e", sx, sy); }
      g.globalAlpha = 1;
      if (face && fh > 18) { // 화난 얼굴(불꽃이 크면 얼굴도 크게)
        const ey = Math.round(ground - fh * 0.4), d = "#5a0a0a", b = fh > 34;
        if (b) {
          px(g, "#ffffff", x - 8, ey, 5, 5); px(g, "#ffffff", x + 4, ey, 5, 5); px(g, d, x - 6, ey + 2, 3, 3); px(g, d, x + 4, ey + 2, 3, 3);
          for (let k = 0; k < 4; k++) { px(g, d, x - 10 + k * 2, ey - 5 + k, 2, 1); px(g, d, x + 9 - k * 2, ey - 5 + k, 2, 1); }
          px(g, d, x - 5, ey + 8, 11, 3); for (let k = 0; k < 4; k++) px(g, "#ffffff", x - 4 + k * 3, ey + 8, 1, 1);
        } else {
          px(g, "#ffffff", x - 5, ey, 3, 3); px(g, "#ffffff", x + 3, ey, 3, 3); px(g, d, x - 4, ey + 1, 2, 2); px(g, d, x + 3, ey + 1, 2, 2);
          px(g, d, x - 6, ey - 3, 2, 1); px(g, d, x - 4, ey - 2, 2, 1); px(g, d, x - 2, ey - 1, 1, 1); px(g, d, x + 6, ey - 3, 2, 1); px(g, d, x + 4, ey - 2, 2, 1); px(g, d, x + 3, ey - 1, 1, 1);
          px(g, d, x - 3, ey + 5, 7, 2); px(g, "#ffffff", x - 2, ey + 5, 1, 1); px(g, "#ffffff", x + 2, ey + 5, 1, 1);
        }
      }
    };
    const fhAt = (ms, rv = Infinity) => {
      if (ms < SPARK) return 0;
      if (ms < BIG) return lerp(3, FH, ease((ms - SPARK) / (BIG - SPARK))) * (ms - SPARK < 250 ? (ms - SPARK) / 250 : 1);
      if (ms < BLAST) return FH;
      if (ms < HIT + 200) return lerp(FH, FLARE, Math.sin(cl((ms - BLAST) / (HIT + 200 - BLAST)) * Math.PI));
      if (ms < rv) return FH + Math.sin(ms / 700) * 2; // 기다리는 동안 크게 숨 쉼
      return lerp(FH, 0, ease((ms - rv) / 500));
    };
    const cloudPos = (ms) => {
      if (ms < IN1) return [lerp(-34, 50, ease((ms - IN0) / (IN1 - IN0))), 60, 1, 0];
      if (ms < HIT) return [50 + Math.sin(ms / 160) * 1, 60, 1, 0];
      const f = ease((ms - HIT - 200) / (FLEE1 - HIT - 200));
      return [lerp(50, -40, f), 60 - Math.sin(f * Math.PI) * 6, lerp(1, 0.5, ease((ms - HIT) / 500)), cl((ms - HIT) / 200)];
    };
    const warm = (ms) => ease((ms - BIG) / (MAXT - BIG));

    return {
      story: STORY,
      cast: { ground: GY, walk: 1100, enter: "beam", color: "255,150,60", cx: FX, pose: "cheer" },
      title: { color: "#fff0d0", shadow: "#5a1a0a", glow: "#ff7a2a88" },
      back(g, ms, st = NOREV) {
        const wm = warm(ms);
        for (let y = 0; y < GY; y++) { const u = y / GY, a = u < 0.6 ? 0 : 1, f = u < 0.6 ? u / 0.6 : (u - 0.6) / 0.4; const c0 = SKYC[a].map((v, i) => lerp(v, SKYC[a + 1][i], f)), c1 = SKYW[a].map((v, i) => lerp(v, SKYW[a + 1][i], f)); g.fillStyle = mixc(c0, c1, wm); g.fillRect(0, y, W, 1); }
        g.drawImage(town, 0, 0);
        // 지붕 눈: 따뜻해지면 얇아지고 고드름에서 물방울
        for (const [x, y, w] of roofs) { const th = Math.round(lerp(3, 0, wm)); if (th) px(g, "#eef4ff", x, y - th + 1, w, th); for (let k = 2; k < w - 1; k += 4) { const ic = Math.round(lerp(3, 0, wm)); if (ic) px(g, "#cfe6ff", x + k, y + 1, 1, ic); else if (wm < 1.01 && (Math.floor(ms / 200) + k) % 5 === 0) px(g, "#9fd0ff", x + k, y + 2 + (Math.floor(ms / 60) % 4), 1, 1); } }
        // 땅: 눈밭(따뜻해지면 젖은 흙이 드러남)
        for (let y = GY; y < H; y++) for (let x = 0; x < W; x += 1) { const melt = cl((wm * 130 - Math.abs(x - FX) - (y - GY) * 0.5) / 5); g.fillStyle = bay(x, y) < melt ? (y === GY ? "#6a4a3a" : "#4a3428") : y === GY ? "#ffffff" : "#dfe8f8"; g.fillRect(x, y, 1, 1); }
        // 눈사람(오른쪽): 따뜻해지면 땀 → 주저앉음
        const sm = ease((ms - 9800) / 2000), sx = 140, s1 = 5 * (1 - sm * 0.3), s2 = 3.5 * (1 - sm * 0.45), sq = 1 - sm * 0.45;
        px(g, "#cfe6ff", sx - 6 - sm * 4, GY - 1, 13 + sm * 8, 1);
        disc(g, "#f4f8ff", sx, GY - s1 * sq - 1, s1); disc(g, "#f4f8ff", sx + sm * 1.5, GY - (s1 * 2 + s2) * sq - 1, s2);
        const hy = GY - (s1 * 2 + s2) * sq - 2;
        px(g, "#2a2a3a", sx - 1 + sm * 1.5, hy, 1, 1); px(g, "#2a2a3a", sx + 1 + sm * 1.5, hy, 1, 1); px(g, "#ff8a2a", sx + 2 + sm * 1.5, hy + 1 + sm * 1.5, 2, 1);
        if (sm > 0 && sm < 1) px(g, "#9fd8ff", sx + 4, hy - 1 + (Math.floor(ms / 110) % 4), 1, 2);
        px(g, "#6a4a3a", sx - s1 - 3, GY - s1 * 1.4 * sq, 3, 1); px(g, "#6a4a3a", sx + s1 + 1, GY - s1 * 1.4 * sq, 3, 1);
        // 한파 구름 + 찬바람(불꽃 가까이 가면 김으로)
        const [cx, cy, cs, hit] = cloudPos(ms);
        if (ms > IN0 && ms < HIT) for (let k = 0; k < 7; k++) {
          const x0 = cx + 18, len = FX - 8 - x0; if (len < 8) break;
          const x = x0 + ((ms * 0.09 + k * 17) % len), y = cy - 6 + k * 3 + Math.sin(ms / 120 + k) * 1;
          const nearHeat = fhAt(ms) > 12 && x > FX - 32;
          g.globalAlpha = nearHeat ? 0.25 : 0.75; px(g, "#e8f6ff", x, y, 6, 1); if (k % 2) px(g, "#ffffff", x + 7, y - 1, 1, 1); g.globalAlpha = 1;
        }
        if (ms > IN0) cloud(g, cx, cy, cs, hit, ms);
        // 김(찬바람이 열기에 닿는 곳)
        for (const s of steam) { if (ms < s.t0) continue; const a = (ms - s.t0) / 900; if (a > 1 || s.t0 > HIT + 400) continue; g.globalAlpha = 0.55 * (1 - a); disc(g, "#f0f4ff", s.x + a * 4, s.y - a * 12, s.r + a * 2.5); }
        g.globalAlpha = 1;
        // 불꽃(화난 얼굴) + 열기 아지랑이
        const fh = fhAt(ms, st.rv);
        if (fh > 10) { g.globalAlpha = 0.22; for (let k = 0; k < 3; k++) for (let i = 0; i < 14; i++) px(g, "#ffd0a0", FX - 8 + k * 8 + Math.sin(ms / 100 + i * 0.8 + k) * 1.5, GY - fh - 2 - i, 1, 1); g.globalAlpha = 1; }
        g.save(); g.beginPath(); g.rect(0, 0, W, GY); g.clip(); g.globalAlpha = 0.25 * cl(fh / 20); disc(g, "#ff8a3a", FX, GY - 2, 18); g.globalAlpha = 1; g.restore();
        flame(g, FX, GY, fh, ms, true);
        // 불덩이 한 방(불꽃 → 구름)
        if (ms >= BLAST && ms < HIT) { const f = (ms - BLAST) / (HIT - BLAST), bx = lerp(FX - 8, 58, f), by = lerp(GY - 30, 60, f) - Math.sin(f * Math.PI) * 8; for (let k = 1; k <= 4; k++) { g.globalAlpha = 0.5 - k * 0.1; disc(g, "#ff8a1e", lerp(bx, FX, k * 0.06), by + k * 0.5, 3 - k * 0.5); } g.globalAlpha = 1; disc(g, "#ff6a1e", bx, by, 4); disc(g, "#ffd84a", bx, by, 2.5); }
        if (ms >= HIT && ms < HIT + 250) { const f = (ms - HIT) / 250; g.globalAlpha = 1 - f; disc(g, "#fff6d0", 54, 60, 6 + f * 10); g.globalAlpha = 1; }
        // 💢 (불꽃 둘레에 퐁퐁)
        const kv = Math.floor((ms - 7500) / 420);
        for (const [t0, dx, dy] of [kv - 1, kv].filter((k) => k >= 0).map(vein)) { const a = ms - t0; if (a < 0 || a > 520 || fh < 10) continue; const k = a < 90 ? 3 : 2; bmp(g, VEIN, FX + dx - 2.5 * k, GY + dy - 2.5 * k, a % 160 < 100 ? "#ff2a2a" : "#ff8a6a", k); }
        // 온도계: 파랑 → 빨강, 꼭대기 MAX
        const lv = ms < BIG ? lerp(78, 84, ease((ms - 3000) / 2500)) : lerp(84, 51, ease((ms - BIG) / (MAXT - BIG))), mc = mixc([90, 160, 255], [255, 50, 40], wm);
        px(g, "#2a2a40", TX - 3, 48, 7, 38); px(g, "#eef2ff", TX - 2, 49, 5, 36); disc(g, "#2a2a40", TX + 0.5, 88, 5); disc(g, "#eef2ff", TX + 0.5, 88, 4);
        disc(g, mc, TX + 0.5, 88, 3); g.fillStyle = mc; g.fillRect(TX - 1, Math.round(lv), 3, 88 - Math.round(lv));
        for (let y = 52; y < 84; y += 5) px(g, "#8a8aa8", TX + 3, y, 2, 1);
        // MAX: 처음엔 빠르게, 그 뒤로는(기다리는 동안) 가끔 깜빡
        if (ms >= MAXT) { const on = ms < MAXT + 1300 ? Math.floor((ms - MAXT) / 160) % 2 === 0 : (ms - MAXT) % 1800 > 240; text(g, "MAX", TX - 34, 50, on ? "#ffd84a" : "#ff6a3a", 2); if (ms < MAXT + 500) for (let k = 0; k < 6; k++) { const an = -Math.PI / 2 + (k - 2.5) * 0.45, r = 3 + (ms - MAXT) / 50; px(g, "#ffd84a", TX + Math.cos(an) * r, 48 + Math.sin(an) * r); } }
      },
      front(g, ms) {
        // 눈(따뜻해지면 빗방울 → 그침)
        const wm = warm(ms), sa = 1 - ease((ms - HIT) / 1000);
        if (sa <= 0) return;
        for (const [x0, y0, v, k] of flakes) {
          const y = (y0 + ms * v) % H, x = (x0 + ms * v * 0.9 + Math.sin(ms / 500 + k * 6) * 3) % W;
          g.globalAlpha = sa * (0.6 + k * 0.4);
          if (wm < 0.35) px(g, "#ffffff", x, y, k > 0.7 ? 2 : 1, k > 0.7 ? 2 : 1); else px(g, "#9fd0ff", x, y, 1, 2);
        }
        g.globalAlpha = 1;
      },
      // 수상자 머리 위 작은 불꽃 + 💢(나타난 뒤)
      prop(g, p) {
        if (p.r < 1) return;
        const a = cl(p.stand / 400), top = Math.round(p.foot) - 28;
        g.globalAlpha = a;
        flame(g, p.x, top + 1, 11 + Math.sin(p.ms / 120) * 2, p.ms, false); // 머리끝까지 화가 난(열정) 불꽃
        if (Math.floor(p.ms / 600) % 2 === 0) bmp(g, VEIN, p.x + 7, top + 1, "#ff2a2a");
        g.globalAlpha = 1;
      },
    };
  },
};
