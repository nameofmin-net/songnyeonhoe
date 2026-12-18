// ⭐ 특별상 인트로 장면 — crush (SCENES에 합쳐진다, 사용법은 INTRO_TEMPLATE.md)
// 캔버스 192×108. 위쪽 40%는 '특별상'·상 이름이 덮으므로 주인공 소품은 y 45 아래, 가로는 x 12~180 안에 둔다(16:10 화면 잘림).
//
// [내적 친밀도 최상] 친해지고 싶은 동료 설문 공동 1위(두 사람)
//   분홍 라운지 한가운데 하트 투표함, 양옆에 하트 친밀도 게이지 두 개
//   → 문구1(남다른 매력과 친근한 아우라): 투표함에서 하트 물결이 퍼지고, 동료들이 양옆에서 걸어 들어와 '!' 하더니 눈이 하트가 된다
//   → 문구2(일방적인 짝사랑과 설렘): 두근두근 — 머리 위 하트가 쿵쿵 뛰고, 볼을 감싸며 몸을 배배 꼰다, 게이지가 조금씩 차오른다
//   → 문구3(최다 득표): 동료들이 러브레터를 쉴 새 없이 던져 넣고, 두 게이지가 엎치락뒤치락하다 동시에 MAX → 양쪽 모두 '1ST'(공동 1위)
//   → (기다리는 동안 투표함이 들썩이고 편지가 계속 들어간다) → 공개: 투표함이 펑 터지며 편지가 흩날리고, 그 속에서 두 수상자가 튀어나온다(enter: pop)
const W = 192, H = 108;
const lerp = (a, b, t) => a + (b - a) * t;
const cl = (t) => (t < 0 ? 0 : t > 1 ? 1 : t);
const ease = (t) => { t = cl(t); return t * t * (3 - 2 * t); };
const mixc = (a, b, t) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], cl(t)))).join(",")})`;
function mk(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); x.imageSmoothingEnabled = false; return [c, x]; }
const px = (g, c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
const bmp = (g, rows, x, y, c, k = 1) => { g.fillStyle = c; rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === "1") g.fillRect(Math.round(x) + i * k, Math.round(y) + j * k, k, k); }); };
const seeded = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
const FONT = { 1: ["010", "110", "010", "010", "111"], S: ["111", "100", "111", "001", "111"], T: ["111", "010", "010", "010", "010"], M: ["10001", "11011", "10101", "10001", "10001"], A: ["010", "101", "111", "101", "101"], X: ["101", "101", "010", "101", "101"] };
const textW = (s) => [...s].reduce((a, ch) => a + FONT[ch][0].length + 1, -1);
const text = (g, s, x, y, c) => { for (const ch of s) { bmp(g, FONT[ch], x, y, c); x += FONT[ch][0].length + 1; } };
const HEART7 = [".11.11.", "1111111", "1111111", ".11111.", "..111..", "...1..."];
const HEART5 = ["11.11", "11111", "11111", ".111.", "..1.."];
const HEART3 = ["101", "111", "010"];
// 하트 곡선(단위 크기 점 60개): 퍼지는 하트 물결·터지는 하트에 쓴다
const CURVE = Array.from({ length: 60 }, (_, k) => { const t = (k / 60) * Math.PI * 2; return [16 * Math.sin(t) ** 3 / 16, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16]; });
const heartRing = (g, cx, cy, s, c) => { g.fillStyle = c; for (const [x, y] of CURVE) g.fillRect(Math.round(cx + x * s), Math.round(cy + y * s), 1, 1); };
// 두근(쿵-쿵, 0.9초마다): 0~1
const thump = (ms) => { const p = ((ms % 900) + 900) % 900; return p < 120 ? Math.sin((p / 120) * Math.PI) : p > 200 && p < 320 ? 0.7 * Math.sin(((p - 200) / 120) * Math.PI) : 0; };

const STORY = { titleOut: 2600, beats: [2900, 6300, 9700], hold: 13100, captions: false };
const NOREV = { rv: Infinity };

export const SCENE_CRUSH = {
  crush() {
    const GY = 96, AG = 91, BX = 96, BT = 67, BW = 38, BH = 24; // 수상자 땅, 동료 땅, 투표함(가운데·윗면·폭·높이)
    const AURA0 = 3000, WALK0 = 3000, SMIT0 = 4700, BEAT2 = 6300, RISE0 = 7000, THROW0 = 9750, MAXT = 12200;
    const GX = [22, 170], GT = 54, GB = 88; // 게이지 x, 관 위·아래
    const rnd = seeded(41);
    // 동료 8명(왼쪽 4·오른쪽 4): 자리·머리·옷·머리 모양
    const HAIR = ["#3a2418", "#1a1420", "#8a4a22", "#5a3020", "#2a1a30", "#b07038", "#1a1420", "#6a3a2a"];
    const SHIRT = ["#5ab4ff", "#ffb02a", "#5ae08a", "#c08aff", "#ff7a5a", "#4ad0c8", "#ffd84a", "#8a9aff"];
    const XS = [36, 47, 58, 69, 123, 134, 145, 156];
    const fans = XS.map((x, i) => {
      const left = x < BX, ord = left ? 3 - i : i - 4; // 먼 자리(바깥)부터 걸어 들어온다 → 바깥이 먼저
      return { x, i, left, look: left ? 1 : -1, hair: HAIR[i], shirt: SHIRT[i], style: [0, 1, 2, 3, 1, 0, 3, 2][i], skin: i % 3 === 2 ? "#f0c090" : "#ffd6b0",
        t0: WALK0 + (3 - ord) * 170 + (left ? 0 : 60), smit: SMIT0 + [2, 5, 0, 6, 1, 7, 3, 4][i] * 140, ph: rnd() * 6 };
    });
    // 러브레터: 문구3 동안 24통(한 사람씩 돌아가며), 기다리는 동안은 0.38초마다 한 통씩 계속
    const FLY = 560;
    const fixed = Array.from({ length: 24 }, (_, k) => ({ t: THROW0 + k * 95, i: (k * 3) % 8, j: rnd() * 8 - 4 }));
    const throwsAround = (ms, rv) => {
      const out = fixed.filter((l) => ms >= l.t && ms < l.t + FLY + 200);
      if (ms > MAXT) { const a = Math.max(0, Math.floor((ms - MAXT - FLY - 200) / 380)), b = Math.floor((ms - MAXT) / 380); for (let n = a; n <= b; n++) { const t = MAXT + n * 380; if (t < rv && t <= ms) out.push({ t, i: (n * 5 + 1) % 8, j: ((n * 37) % 9) - 4 }); } }
      return out;
    };
    const lastHit = (ms, rv) => { let h = -1e9; for (const l of throwsAround(ms, rv)) { const t = l.t + FLY; if (t <= ms && t > h) h = t; } return h; };
    // 게이지(0~1): 문구2에 조금, 문구3에 엎치락뒤치락하다 MAXT에 둘 다 가득
    const gauge = (ms, s) => {
      if (ms < RISE0) return 0;
      if (ms < THROW0) return lerp(0, 0.28 + s * 0.04, ease((ms - RISE0) / (THROW0 - RISE0)));
      if (ms >= MAXT) return 1;
      const u = (ms - THROW0) / (MAXT - THROW0);
      return Math.min(1, lerp(0.28 + s * 0.04, 1, u * u * (2 - u)) + 0.07 * Math.sin(ms / 170 + s * 2.4) * (1 - u));
    };
    // 터질 때 날리는 편지·하트
    const spill = Array.from({ length: 30 }, (_, k) => ({ vx: (rnd() - 0.5) * 0.13, vy: -0.07 - rnd() * 0.09, d: rnd() * 120, heart: k % 3 === 0, c: ["#ff4a7a", "#ff9ac0", "#ffd84a"][k % 3] }));
    const confetti = Array.from({ length: 34 }, () => ({ x: rnd() * W, o: rnd(), v: 0.018 + rnd() * 0.02, w: rnd() * 6, c: ["#ff4a7a", "#ff9ac0", "#ffd84a", "#ffffff", "#c08aff"][Math.floor(rnd() * 5)] }));
    const SLOTS = [83, 109]; // 수상자 두 사람 자리(가운데 96 ± 13)

    // ── 배경(한 번만): 자줏빛 벽·하트 벽지·하트 가랜드·분홍 카펫 ──
    const [bg, b] = mk(W, H);
    for (let y = 0; y < 82; y++) px(b, mixc([34, 14, 50], [104, 38, 86], y / 82), 0, y, W, 1);
    for (let y = 8; y < 78; y += 11) for (let x = (y / 11) % 2 ? 3 : 9; x < W; x += 12) bmp(b, HEART3, x, y, "rgba(255,150,200,.09)");
    px(b, "#2a0f24", 0, 81, W, 2);
    for (let y = 83; y < H; y++) px(b, mixc([86, 30, 70], [128, 46, 92], (y - 83) / (H - 83)), 0, y, W, 1);
    for (const y of [86, 91, 98, 106]) px(b, "rgba(255,170,210,.10)", 0, y, W, 1);
    const sag = (x) => 47 + Math.sin((x / W) * Math.PI * 2 - Math.PI / 2) * -3 + 3; // 가랜드 줄(두 번 처짐)
    for (let x = 0; x < W; x++) px(b, "#3a1838", x, sag(x));
    const pennants = [];
    for (let x = 6; x < W; x += 12) pennants.push([x, sag(x) + 1]);
    pennants.forEach(([x, y], k) => bmp(b, HEART5, x - 2, y, ["#ff4a7a", "#ffd84a", "#ff9ac0", "#c08aff"][k % 4]));

    // ── 동료 한 명(9×14, 발 = y) ──
    const fan = (g, f, x, y, ms, st) => {
      const L = f.look, smit = ms >= f.smit + 300, top = Math.round(y) - 13;
      const rv = st.rv, after = ms >= rv + 400;
      const sway = smit && ms >= BEAT2 && !after ? Math.round(Math.sin(ms / 260 + f.ph)) : 0;
      x = Math.round(x) + sway;
      const throwing = throwsAround(ms, rv).some((l) => l.i === f.i && ms - l.t < 160);
      // 머리카락(뒤)
      if (f.style === 1) px(g, f.hair, x - 4, top + 2, 9, 7);
      if (f.style === 3) px(g, f.hair, x - L * 5, top + 2, 2, 5);
      // 얼굴
      px(g, f.skin, x - 3, top + 3, 7, 5);
      // 머리(위)
      px(g, f.hair, x - 3, top, 7, 1); px(g, f.hair, x - 4, top + 1, 9, 2); px(g, f.hair, x - 4, top + 3, 1, 2); px(g, f.hair, x + 4, top + 3, 1, 2);
      if (f.style === 2) px(g, f.hair, x - 1, top - 2, 3, 2);
      // 눈: 처음엔 투표함 쪽을 보는 점 → '!' 뒤에는 하트 눈 + 볼 터치
      if (!smit) { px(g, "#1a1020", x - 2 + L, top + 4, 1, 2); px(g, "#1a1020", x + 1 + L, top + 4, 1, 2); px(g, "#a05a4a", x + L, top + 6); }
      else {
        const hc = thump(ms + f.ph * 100) > 0.5 ? "#ff1a5a" : "#ff4a7a";
        bmp(g, HEART3, x - 3, top + 3, hc); bmp(g, HEART3, x + 1, top + 3, hc);
        px(g, "#ff8aa8", x - 3, top + 6); px(g, "#ff8aa8", x + 3, top + 6); px(g, "#c0405a", x, top + 6);
      }
      // 몸·팔·다리
      px(g, f.shirt, x - 3, top + 8, 7, 4);
      px(g, "rgba(0,0,0,.18)", x + 2, top + 8, 1, 4);
      const cheeks = smit && ms >= BEAT2 && ms < THROW0 - 100; // 볼 감싸기(설렘)
      if (throwing) { px(g, f.skin, x + L * 4, top + 5, 1, 3); px(g, f.shirt, x - L * 4, top + 8, 1, 3); }
      else if (cheeks) { px(g, f.skin, x - 4, top + 5, 1, 2); px(g, f.skin, x + 4, top + 5, 1, 2); px(g, f.shirt, x - 4, top + 7, 1, 2); px(g, f.shirt, x + 4, top + 7, 1, 2); }
      else if (after || ms >= MAXT) { px(g, f.shirt, x - 4, top + 5, 1, 4); px(g, f.shirt, x + 4, top + 5, 1, 4); px(g, f.skin, x - 4, top + 4); px(g, f.skin, x + 4, top + 4); }
      else { px(g, f.shirt, x - 4, top + 8, 1, 3); px(g, f.shirt, x + 4, top + 8, 1, 3); px(g, f.skin, x - 4, top + 11); px(g, f.skin, x + 4, top + 11); }
      px(g, "#2a2440", x - 2, top + 12, 2, 2); px(g, "#2a2440", x + 1, top + 12, 2, 2);
      // '!' (반한 순간)
      if (ms >= f.smit && ms < f.smit + 650) { const k = ms < f.smit + 90 ? -1 : 0; px(g, "#ffffff", x, top - 7 + k, 1, 4); px(g, "#ffffff", x, top - 2 + k); }
      // 머리 위 두근 하트(문구2 ~ 공개 전)
      if (smit && ms >= BEAT2 && ms < rv + 400) { const v = thump(ms + f.ph * 100), yy = top - 6 + Math.round(Math.sin(ms / 400 + f.ph)); if (v > 0.45) bmp(g, HEART7, x - 3, yy - 1, "#ff3a6a"); else bmp(g, HEART5, x - 2, yy, "#ff6a8a"); }
    };
    const walkPos = (f, ms) => {
      const u = cl((ms - f.t0) / 1100), sx = f.left ? -8 : W + 8;
      return [lerp(sx, f.x, 1 - (1 - u) ** 2), u < 1 ? (Math.floor(ms / 110 + f.i) % 2) : 0];
    };

    // ── 투표함 ──
    const box = (g, ms, st) => {
      const hit = ms - lastHit(ms, st.rv) < 140 ? 1 : 0;
      const shake = ms >= MAXT ? Math.round(Math.sin(ms / 45) * 0.7) : 0;
      const x0 = BX - BW / 2 + shake, y0 = BT - hit;
      // 바닥 그림자 + 은은한 빛
      px(g, "rgba(0,0,0,.25)", x0 + 1, BT + BH, BW, 2);
      // 몸통
      px(g, "#5a1a3a", x0 - 1, y0 + 2, BW + 2, BH - 1 + hit);
      px(g, "#ff6a9a", x0, y0 + 3, BW, BH - 3 + hit);
      px(g, "#e0487a", x0 + BW - 4, y0 + 3, 4, BH - 3 + hit);
      px(g, "#ff9ac0", x0, y0 + 3, 1, BH - 3 + hit);
      // 뚜껑 + 투입구
      px(g, "#5a1a3a", x0 - 2, y0 - 1 - hit, BW + 4, 5);
      px(g, "#ffb0cc", x0 - 1, y0 - hit, BW + 2, 3);
      px(g, "#3a0a24", BX - 6 + shake, y0 + 1 - hit, 12, 1);
      // 금빛 모서리
      for (const cx of [x0, x0 + BW - 2]) { px(g, "#ffd84a", cx, y0 + 4, 2, 2); px(g, "#ffd84a", cx, y0 + BH - 3 + hit, 2, 2); }
      // 앞면 큰 하트(두근두근 문구2부터 뛴다)
      const v = ms >= BEAT2 ? thump(ms) : 0;
      if (v > 0.5) bmp(g, HEART7, BX - 10 + shake, y0 + 4, "#ffffff", 3);
      else { bmp(g, HEART7, BX - 10 + shake, y0 + 4, "#fff0f6", 3); bmp(g, ["1."], BX - 7 + shake, y0 + 7, "#ff9ac0", 3); }
    };

    // ── 친밀도 게이지(하트 전구 + 유리관) ──
    const gaugeDraw = (g, ms, s) => {
      const x = GX[s], f = gauge(ms, s), max = ms >= MAXT, top = Math.round(lerp(GB, GT + 1, f));
      const glow = max ? (Math.floor(ms / 140) % 2 ? "#ffd84a" : "#ff4a7a") : "#ff4a7a";
      px(g, "#3a1838", x - 5, GT - 1, 11, GB - GT + 3);
      px(g, "#5a2a5a", x - 4, GT, 9, GB - GT + 1);
      for (let y = GT + 4; y < GB; y += 6) px(g, "#8a5a8a", x - 4, y, 2, 1); // 눈금
      if (f > 0) { px(g, glow, x - 3, top, 7, GB - top + 1); px(g, "rgba(255,255,255,.35)", x - 2, top, 1, GB - top + 1); }
      if (f > 0 && !max) px(g, "#ffd0e0", x - 3, top, 7, 1); // 차오르는 물결 윗면
      px(g, "rgba(255,255,255,.25)", x + 3, GT + 2, 1, GB - GT - 4);
      // 하트 전구(바닥)
      bmp(g, HEART7, x - 7, GB - 1, "#3a1838", 2); bmp(g, HEART7, x - 6, GB, f > 0 ? glow : "#7a3a6a", 2);
      bmp(g, ["11"], x - 4, GB + 2, "rgba(255,255,255,.5)");
      // 가득 차면: 빛 + 맨 위 '1ST' 배지(양쪽 동시 = 공동 1위)
      if (max) {
        const age = ms - MAXT, pop = age < 160 ? -2 : 0;
        g.save(); g.globalCompositeOperation = "lighter"; g.globalAlpha = 0.25 + 0.15 * Math.sin(ms / 120); px(g, "#ff6aa0", x - 7, GT - 2, 15, GB - GT + 14); g.restore();
        const bw = textW("1ST") + 6, bx = x - Math.floor(bw / 2), by = GT - 10 + pop;
        px(g, "#5a3a00", bx - 1, by - 1, bw + 2, 9); px(g, "#ffd84a", bx, by, bw, 7); px(g, "#fff3a0", bx, by, bw, 1);
        text(g, "1ST", bx + 3, by + 1, "#7a2a00");
        if (age < 500) { g.globalAlpha = 1 - age / 500; for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; px(g, "#fff3a0", x + Math.cos(a) * (6 + age / 25), by + 3 + Math.sin(a) * (4 + age / 40)); } g.globalAlpha = 1; }
      } else if (f > 0.85) { // 거의 다: MAX 글씨가 깜빡이며 대기
        if (Math.floor(ms / 100) % 2) text(g, "MAX", x - Math.floor(textW("MAX") / 2), GT - 8, "#ffd0e0");
      }
    };

    // ── 편지(5×4, 가운데 하트 봉인) ──
    const letter = (g, x, y, ms, k = 0) => {
      const tilt = Math.floor(ms / 90 + k) % 2;
      if (tilt) { px(g, "#ffffff", x - 2, y - 1, 5, 4); px(g, "#e8d0dc", x - 2, y - 1, 5, 1); px(g, "#ff3a6a", x, y + 1); }
      else { px(g, "#ffffff", x - 1, y - 2, 4, 5); px(g, "#e8d0dc", x - 1, y - 2, 1, 5); px(g, "#ff3a6a", x + 1, y); }
    };

    return {
      story: { ...STORY, castDelay: 300 }, // 투표함이 터진 뒤 튀어나옴
      cast: { ground: GY, walk: 950, enter: "pop", origin: { x: BX, y: BT + 4 }, pose: "cheer" },
      title: { color: "#fff0f6", shadow: "#5a1a3a", glow: "#ff7ab088" },
      back(g, ms, st = NOREV) {
        const rv = st.rv;
        g.drawImage(bg, 0, 0);
        // 가랜드 전구 반짝
        pennants.forEach(([x, y], k) => { if ((Math.floor(ms / 300) + k) % 3 === 0) px(g, "#fff6c0", x, y - 1); });
        // 벽 반짝이
        for (let k = 0; k < 14; k++) { const x = (k * 53) % W, y = 52 + ((k * 29) % 26), a = Math.sin(ms / 500 + k * 1.7); if (a > 0.6) { px(g, "rgba(255,220,240,.7)", x, y); if (a > 0.9) { px(g, "rgba(255,220,240,.45)", x - 1, y); px(g, "rgba(255,220,240,.45)", x + 1, y); } } }
        // 문구2: 화면 가장자리가 두근두근 붉게(쿵-쿵)
        if (ms >= BEAT2 && ms < rv + 300) {
          const v = thump(ms) * 0.22 * cl((ms - BEAT2) / 400);
          if (v > 0.01) { const gr = g.createRadialGradient(96, 70, 30, 96, 70, 120); gr.addColorStop(0, "rgba(255,60,120,0)"); gr.addColorStop(1, `rgba(255,60,120,${v})`); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
        }
        // 투표함에서 퍼지는 하트 물결(매력·아우라) — 공개 전까지 0.8초마다
        if (ms >= AURA0 && ms < rv) for (let n = Math.floor((ms - AURA0) / 800); n >= Math.max(0, Math.floor((ms - AURA0) / 800) - 2); n--) {
          const age = ms - AURA0 - n * 800, u = age / 2400; if (u < 0 || u > 1) continue;
          g.globalAlpha = (1 - u) * 0.8; heartRing(g, BX, 78, 4 + u * 50, n % 2 ? "#ff9ac0" : "#ffb0d8"); g.globalAlpha = 1;
        }
        // 공개: 수상자 자리의 분홍 조명
        if (ms >= rv + 150) {
          const a = cl((ms - rv - 150) / 400);
          g.save(); g.globalCompositeOperation = "lighter";
          for (const sx of SLOTS) {
            g.fillStyle = `rgba(255,120,170,${0.16 * a})`; g.beginPath(); g.moveTo(sx - 4, 44); g.lineTo(sx + 4, 44); g.lineTo(sx + 13, GY + 2); g.lineTo(sx - 13, GY + 2); g.fill();
            g.fillStyle = `rgba(255,170,210,${0.45 * a})`; g.beginPath(); g.ellipse(sx, GY + 1, 13, 3, 0, 0, Math.PI * 2); g.fill();
          }
          g.restore();
        }
        // 게이지 두 개
        gaugeDraw(g, ms, 0); gaugeDraw(g, ms, 1);
        // 투표함(공개 전) / 터지는 조각(공개 뒤)
        if (ms < rv) box(g, ms, st);
        else {
          const t = ms - rv;
          if (t < 900) {
            const a = 1 - t / 900, gv = 0.0003;
            g.globalAlpha = a;
            // 뚜껑: 위로 튀며 빙글
            const ly = BT - 1 - t * 0.12 + gv * t * t, lw = Math.max(2, Math.round(Math.abs(Math.cos(t / 90)) * (BW + 4)));
            px(g, "#ffb0cc", BX - lw / 2, ly, lw, 3);
            // 몸통 양쪽 반이 바깥으로 넘어짐
            for (const s of [-1, 1]) { const x = BX + s * 10 + s * t * 0.06, y = BT + 3 + gv * t * t * 0.8; px(g, "#ff6a9a", x - 9, y, 18, BH - 4); px(g, "#5a1a3a", x - 9, y + BH - 5, 18, 1); }
            g.globalAlpha = 1;
          }
        }
        // 동료들
        for (const f of fans) {
          if (ms < f.t0) continue;
          let [x, step] = walkPos(f, ms), y = AG - step;
          if (ms >= rv + 400) y -= Math.max(0, Math.round(Math.sin(ms / 150 + f.i * 0.8) * 3)); // 공개 뒤: 방방
          else if (ms >= MAXT) y -= Math.max(0, Math.round(Math.sin(ms / 190 + f.i * 0.8) * 2));
          px(g, "rgba(0,0,0,.2)", Math.round(x) - 4, AG + 1, 9, 1);
          fan(g, f, x, y, ms, st);
        }
      },
      front(g, ms, st = NOREV) {
        const rv = st.rv;
        // 날아가는 러브레터
        for (const l of throwsAround(ms, rv)) {
          const f = fans[l.i], u = (ms - l.t) / FLY; if (u > 1) continue;
          const sx = f.x + f.look * 4, sy = AG - 9, ex = BX + l.j, ey = BT;
          letter(g, lerp(sx, ex, u), lerp(sy, ey, u) - Math.sin(u * Math.PI) * 16, ms, l.i);
        }
        // 들어간 순간: 투입구에서 작은 하트가 톡
        for (const l of throwsAround(ms, rv)) { const age = ms - l.t - FLY; if (age >= 0 && age < 300) { g.globalAlpha = 1 - age / 300; bmp(g, HEART3, BX + l.j - 1, BT - 4 - age / 25, "#ff6a9a"); g.globalAlpha = 1; } }
        if (ms < rv) return;
        const t = ms - rv;
        // 펑: 흰 빛 + 하트 고리 두 겹
        if (t < 220) { g.globalAlpha = 0.85 * (1 - t / 220); px(g, "#fff0f6", 0, 0, W, H); g.globalAlpha = 1; }
        for (const [d, c] of [[0, "#ffffff"], [140, "#ff7aa8"]]) { const u = (t - d) / 700; if (u > 0 && u < 1) { g.globalAlpha = 1 - u; heartRing(g, BX, 82, 3 + u * 60, c); g.globalAlpha = 1; } }
        // 흩날리는 편지·하트(위로 튀었다가 떨어짐)
        for (const s of spill) {
          const a = t - s.d; if (a < 0 || a > 1500) continue;
          const x = BX + s.vx * a, y = BT + s.vy * a + 0.00012 * a * a;
          g.globalAlpha = a > 1100 ? 1 - (a - 1100) / 400 : 1;
          if (s.heart || a > 700) bmp(g, HEART3, x - 1, y - 1, s.c); else letter(g, x, y, ms, s.d);
          g.globalAlpha = 1;
        }
        // 동료들의 하트가 수상자에게 날아간다
        if (t > 900) fans.forEach((f, k) => {
          const per = 700, a = ((t - 900 + k * 90) % per) / per, n = Math.floor((t - 900 + k * 90) / per);
          const tx = SLOTS[f.left ? 0 : 1] + (n % 2 ? 3 : -3), sx = f.x, sy = AG - 16;
          g.globalAlpha = a < 0.8 ? 1 : (1 - a) * 5;
          bmp(g, HEART3, lerp(sx, tx, a) - 1, lerp(sy, GY - 30, a) - Math.sin(a * Math.PI) * 10, k % 2 ? "#ff4a7a" : "#ff9ac0");
          g.globalAlpha = 1;
        });
        // 하트 꽃가루
        if (t > 400) {
          const fa = cl((t - 400) / 500);
          for (const c of confetti) { const y = ((t * c.v + c.o * 120) % 120) - 8, x = c.x + Math.sin(t / 400 + c.w) * 3; g.globalAlpha = fa; if (c.w > 3) bmp(g, HEART3, x, y, c.c); else px(g, c.c, x, y, 2, 1 + (Math.floor(t / 120 + c.w) % 2)); }
          g.globalAlpha = 1;
        }
      },
    };
  },
};
