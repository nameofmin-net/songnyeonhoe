// 무게감 있는 빨간 커튼: 스프링(질량·감쇠)으로 여닫히고, 밑단은 한 박자 늦게 따라오며 흔들리고,
// 열릴수록 주름이 바깥쪽으로 몰려 접힌다. 저해상도 캔버스에 그려 픽셀 느낌을 맞춘다.
const LW = 320, LH = 180, PLEATS = 13;
const HALF = LW / 2 + 2, OPEN = 1.4;

export function createCurtain(canvas) {
  canvas.width = LW; canvas.height = LH;
  const g = canvas.getContext("2d");
  // 0 = 닫힘(가운데서 만남), 1 = 열림(양옆으로 몰림)
  const top = { x: OPEN, v: 0 }, hem = { x: OPEN, v: 0 };
  let target = OPEN, raf = 0, last = 0, t = 0, waiters = [];

  function step(dt) {
    // 윗단: 레일에 걸린 고리 → 묵직한 스프링(살짝 넘쳤다 돌아옴)
    const k = 70, c = 13.4;
    top.v += (k * (target - top.x) - c * top.v) * dt; top.x += top.v * dt;
    // 밑단: 윗단을 늦게 따라오는 진자(더 무겁고 덜 감쇠돼 한두 번 흔들림)
    const k2 = 34, c2 = 5.6;
    hem.v += (k2 * (top.x - hem.x) - c2 * hem.v) * dt; hem.x += hem.v * dt;
  }
  const settled = () => Math.abs(top.x - target) < 0.004 && Math.abs(top.v) < 0.01 && Math.abs(hem.x - target) < 0.006 && Math.abs(hem.v) < 0.02;

  // 픽셀 버퍼에 직접 칠하고 한 번에 올린다(칸마다 fillRect + 색 문자열 해석하던 것보다 훨씬 가벼움)
  const img = g.createImageData(LW, LH), buf = new Uint32Array(img.data.buffer);
  const pack = (r, gg, bb) => (255 << 24) | (bb << 16) | (gg << 8) | r;
  // 벨벳 빨강 램프(밝기 0~1을 256단계로 미리 계산)
  const LUT = new Uint32Array(256);
  for (let i = 0; i < 256; i++) { const v = i / 255; LUT[i] = pack(Math.round(60 + 175 * v), Math.round(6 + 38 * v * v), Math.round(14 + 40 * v * v)); }
  const GOLD = pack(0xff, 0xd8, 0x4a), GOLD2 = pack(0xc8, 0x94, 0x1a), GOLD3 = pack(0xa8, 0x74, 0x1a);
  const COLS = 64, cosP = new Float32Array(COLS);
  for (let i = 0; i < COLS; i++) cosP[i] = (i / COLS) * PLEATS * Math.PI * 2;
  const span = (x0, x1, y, c) => { x0 = Math.max(0, x0); x1 = Math.min(LW, x1); const o = y * LW; for (let x = x0; x < x1; x++) buf[o + x] = c; };
  const darken = (x0, x1, y) => { x0 = Math.max(0, x0); x1 = Math.min(LW, x1); const o = y * LW; for (let x = x0; x < x1; x++) { const v = buf[o + x]; if (!v) continue; buf[o + x] = (255 << 24) | ((((v >> 16) & 255) * 0.75) << 16) | ((((v >> 8) & 255) * 0.75) << 8) | ((v & 255) * 0.75); } };
  function drawHalf(side, shift) {
    // side -1: 왼쪽(바깥=0), +1: 오른쪽(바깥=LW)
    const sh = Math.round(side * shift), wob = 0.6 * (1 - settledness());
    for (let y = 0; y < LH; y++) {
      const fy = y / LH, o = top.x + (hem.x - top.x) * fy * fy; // 아래로 갈수록 밑단 값을 따름
      const width = Math.max(10, HALF * (1 - 0.88 * Math.min(1, Math.max(-0.05, o))));
      // 움직일 때 천이 부풀어 출렁
      const billow = (top.v - hem.v) * 6 * Math.sin(fy * Math.PI) + Math.sin(t * 1.3 + fy * 5) * wob;
      const dark = 0.78 + 0.22 * (1 - fy), f2 = fy * 2, gold = Math.floor(y / 3) % 2 ? GOLD : GOLD2;
      for (let i = 0; i < COLS; i++) {
        const u0 = i / COLS, u1 = (i + 1) / COLS;
        const xa = u0 * width + billow * u0, xb = u1 * width + billow * u1;
        let c;
        if (u0 > 0.965) c = gold;
        else { const ph = cosP[i]; let bv = (0.55 + 0.38 * Math.cos(ph) + 0.07 * Math.cos(ph * 2 + f2)) * dark; c = LUT[Math.round(Math.max(0, Math.min(1, bv)) * 255)]; }
        const x0 = side < 0 ? xa : LW - xb, w = Math.max(1, Math.abs(xb - xa) + 0.6);
        const px = Math.floor(x0) + sh; span(px, px + Math.ceil(w), y, c);
      }
      // 안쪽 가장자리 그림자
      const ex = Math.floor(side < 0 ? width + billow : LW - width - billow - 3) + sh;
      darken(ex, ex + 3, y);
    }
    // 밑단 술(펄럭이는 금색 점선)
    const o = hem.x, width = Math.max(10, HALF * (1 - 0.88 * Math.min(1, Math.max(-0.05, o))));
    for (let x = 0; x < width; x += 2) { const c = (x / 2) % 2 ? GOLD : GOLD3, px = (side < 0 ? x : LW - x - 2) + sh; span(px, px + 2, LH - 2, c); span(px, px + 2, LH - 1, c); }
  }
  let settle = 0;
  const settledness = () => settle;
  // ?fps=30 이면 커튼도 같은 프레임으로
  const CAP = typeof location !== "undefined" ? +new URLSearchParams(location.search).get("fps") || (new URLSearchParams(location.search).has("watch") ? 30 : 0) : 0;
  function frame(ms) {
    if (CAP && last && ms - last < 1000 / CAP - 3) { raf = requestAnimationFrame(frame); return; }
    const dt = Math.min(0.033, (ms - (last || ms)) / 1000); last = ms; t += dt;
    for (let i = 0; i < 4; i++) step(dt / 4);
    settle = settled() ? Math.min(1, settle + dt) : 0;
    // 다 모인 뒤에도 계속 바깥으로 밀려 나가 화면에서 사라진다
    const shift = Math.max(0, Math.min(top.x, hem.x) - 1) / (OPEN - 1) * (HALF * 0.12 + 24);
    buf.fill(0);
    if (!(target === OPEN && settled())) for (const sd of [-1, 1]) drawHalf(sd, shift);
    g.putImageData(img, 0, 0);
    if (settled()) {
      waiters.forEach((f) => f()); waiters = [];
      raf = 0; last = 0;
      if (target === OPEN) g.clearRect(0, 0, LW, LH);
      return;
    }
    raf = requestAnimationFrame(frame);
  }
  function go(to) {
    target = to;
    if (!raf) { last = 0; raf = requestAnimationFrame(frame); }
    return new Promise((res) => waiters.push(res));
  }
  return {
    close: () => go(0),
    open: () => go(OPEN),
    /** 거의 닫혔는지(내용 교체 타이밍) */
    /** 거의 걷혔는지(뒤 내용 재생 시작 타이밍) */
    get openEnough() { return target !== 0 && Math.min(top.x, hem.x) > 0.85; },
    get closedEnough() { return top.x < 0.06; },
    /** 화면을 완전히 덮고 있는지(이때는 뒤 광장을 안 그려도 됨) */
    get covers() { return target === 0 && Math.max(top.x, hem.x) < 0.02; },
  };
}
