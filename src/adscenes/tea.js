//  6 생과방 전통차: 먹선 산수 병풍 앞 다탁. ① '급' 도장 찍힌 서류가 쿵·쾅 쌓이고 진땀 → ② 가야금 한 줄에 매화 바람이 불어
//  서류가 전부 날아가고(음악도 잠깐 멈춤) → ③ 보자기 매듭이 풀려 흘러내리며 실제 선물세트가 드러나고 → 티백 하나가 찻잔으로 퐁, 김이 오르고 "후~"
import { VH, clamp, lerp, eo, ei, blinkAt, shade, mix, tools } from "../adkit.js";

const hs = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const eio = (k) => { k = clamp(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
function layer(w, h, fn) { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); x.imageSmoothingEnabled = false; fn(tools(x, w), x); return c; }
// 카메라가 당겨졌을 때 DOM 말풍선이 따라가도록 화면 좌표로 바꾼다
function scr(E, x, y) { const c = E.cam, z = Math.max(1, c.z || 1); if (z <= 1.001) return [x, y]; const hw = E.W / 2 / z, hh = VH / 2 / z, cx = clamp(c.x, hw, E.W - hw), cy = clamp(c.y, hh, VH - hh); return [(x - cx) * z + E.W / 2, (y - cy) * z + VH / 2]; }

const PAPER = "#efe3c5", INK = "#3b322b", RED = "#c43a2b";
const GUP = [".#######.", ".......#.", ".......#.", ".........", "#########", ".........", ".#.....#.", ".#######.", ".#.....#.", ".#######."]; // 급
const TY = 130, TZ = 136, TF = 140, FL = 152; // 다탁 윗면 · 물건 바닥선 · 앞면 · 마루

export default {
  dur: 4.8, copy: "급한 건 내년에.\n오늘은 차 한 잔.", bed: "hanok", tint: "#4a3322",
  init(E) {
    const { W } = E;
    E.MX = Math.round(W * 0.18); E.BX = Math.round(W * 0.47); E.CX = Math.round(W * 0.69); E.PX = Math.round(W * 0.86);
    // ── 병풍(먹선 산수) — 한 번만 그려 둔다
    const ridge = (x, a, b, c, o) => a + Math.sin(x * 0.021 + o) * b + Math.sin(x * 0.057 + o * 2) * c + Math.sin(x * 0.13 + o) * 1.5;
    E.back = layer(W, VH, (d) => {
      d.R(0, 0, W, VH, "#3a2416");
      d.R(0, 8, W, TY - 8, PAPER);
      for (let i = 0; i < 140; i++) { const x = hs(i) * W, y = 12 + hs(i + 50) * (TY - 16); d.R(x, y, 2 + Math.round(hs(i + 90) * 3), 1, hs(i + 7) < 0.5 ? "#e6d7b4" : "#f6ecd4", 0.8); }
      // 해
      d.disc(Math.round(W * 0.74), 30, 11, "#e9c9a0", 0.35); d.disc(Math.round(W * 0.74), 30, 9, "#c9503b");
      d.R(Math.round(W * 0.74) - 4, 24, 3, 2, "#dc6a50");
      // 산 세 겹: 능선은 먹, 아래로 갈수록 종이색으로 번진다(밴드)
      const layers = [[62, 14, 6, 1.3, "#c8b996", "#9f906f", 30], [82, 15, 7, 4.1, "#a8987a", "#6d604d", 26], [100, 10, 5, 2.3, "#857761", "#463c33", 22]];
      for (const [a, b, c, o, fill, edge, fade] of layers) for (let x = 0; x < W; x++) {
        const r = Math.round(ridge(x, a, b, c, o)); d.P(x, r, edge); d.P(x, r + 1, mix(edge, fill, 0.5));
        for (let s = 0; s < 4; s++) { const y0 = r + 2 + Math.round((fade * s) / 4), y1 = r + 2 + Math.round((fade * (s + 1)) / 4); d.R(x, y0, 1, y1 - y0, mix(fill, PAPER, s / 4 + 0.05)); }
        d.R(x, r + 2 + fade, 1, Math.max(0, TY - (r + 2 + fade)), PAPER);
        // 능선 위 소나무(먹점)
        if (o === 2.3 && (x % 23 === 7 || x % 31 === 3)) { d.R(x, r - 6, 1, 6, INK); d.R(x - 2, r - 5, 5, 1, "#4a5a3a"); d.R(x - 3, r - 3, 7, 1, "#3f4f33"); d.R(x - 1, r - 7, 3, 1, "#4a5a3a"); }
      }
      // 매화 가지(오른쪽 위)
      const br = [[W + 2, 14], [W - 22, 22], [W - 38, 18], [W - 58, 30], [W - 72, 27]];
      for (let i = 1; i < br.length; i++) d.line(br[i - 1][0], br[i - 1][1], br[i][0], br[i][1], INK, 1, i < 2 ? 2 : 1);
      d.line(W - 22, 22, W - 30, 36, INK); d.line(W - 38, 18, W - 44, 9, INK);
      for (let i = 0; i < 11; i++) { const x = Math.round(W - 12 - hs(i + 3) * 62), y = Math.round(12 + hs(i + 31) * 24), c = i % 3 ? "#f4b8c4" : "#fff4f4"; d.R(x - 1, y, 3, 1, c); d.R(x, y - 1, 1, 3, c); d.P(x, y, "#d0445a"); }
      // 화제(세로 글씨) + 낙관
      for (let col = 0; col < 2; col++) for (let k = 0; k < 6; k++) { const x = Math.round(W * 0.31) - col * 6, y = 18 + k * 6; d.R(x, y, 3, 1, INK, 0.75); d.R(x + 1, y + 1, 1, 3, INK, 0.75); if ((k + col) % 2) d.P(x + 2, y + 2, INK, 0.7); }
      d.R(Math.round(W * 0.31) - 6, 56, 5, 6, RED); d.R(Math.round(W * 0.31) - 5, 57, 3, 1, "#e8a090"); d.R(Math.round(W * 0.31) - 4, 59, 1, 2, "#e8a090");
      // 병풍 폭: 접힌 면마다 명암이 다르고, 이음매에 비단 띠
      const n = 6, pw = W / n;
      for (let i = 0; i < n; i++) { const x0 = Math.round(i * pw); if (i % 2) d.R(x0, 8, Math.round(pw), TY - 8, "#5a3a1a", 0.07); d.R(x0, 8, 1, TY - 8, "#8a6a48"); d.R(x0 + 1, 8, 1, TY - 8, "#fbf3df", 0.8); }
      d.R(0, 6, W, 4, "#4a2c18"); d.R(0, 9, W, 1, "#7a5232"); d.R(0, TY - 6, W, 6, "#4a2c18"); d.R(0, TY - 6, W, 1, "#7a5232");
    });
    // ── 다탁 + 마루 (모델 앞에 깔린다)
    E.front = layer(W, VH, (d) => {
      const x0 = Math.round(W * 0.05), x1 = Math.round(W * 0.95);
      d.R(0, FL - 4, W, VH, "#5b3b22"); for (let y = FL; y < VH; y += 5) { d.R(0, y, W, 1, "#4a2f1a"); for (let x = ((y * 7) % 40) - 40; x < W; x += 40 + ((y * 3) % 17)) d.R(x, y, 1, 5, "#4a2f1a"); d.R(0, y + 1, W, 1, "#664428", 0.6); }
      d.R(x0, TY, x1 - x0, TF - TY, "#8d5c35");
      for (let i = 0; i < 26; i++) { const y = TY + 1 + Math.round(hs(i + 200) * (TF - TY - 2)), x = x0 + hs(i + 230) * (x1 - x0 - 40); d.R(x, y, 12 + hs(i + 260) * 30, 1, hs(i) < 0.5 ? "#7d4f2c" : "#9c6a40"); }
      d.R(x0, TY, x1 - x0, 1, "#b07c4c");
      d.R(x0, TF, x1 - x0, FL - TF, "#5d3920"); d.R(x0, TF, x1 - x0, 1, "#b8824e");
      for (let i = 0; i < 3; i++) { const px = x0 + 6 + i * Math.round((x1 - x0 - 12) / 3), pw = Math.round((x1 - x0 - 12) / 3) - 6; d.R(px, TF + 3, pw, 1, "#3e2412"); d.R(px, FL - 3, pw, 1, "#7a4c2a"); d.R(px, TF + 3, 1, FL - TF - 6, "#3e2412"); d.R(px + pw - 1, TF + 3, 1, FL - TF - 6, "#7a4c2a"); d.disc(px + (pw >> 1), TF + 6, 1, "#c89a4a"); }
      d.R(x0, FL, x1 - x0, 3, "#1e120a", 0.55);
    });
    // ── 서류(급 도장) · 도장 · 날리는 낱장
    E.sheet = [0, 1, 2].map((k) => layer(36, 44, (d) => { d.R(2, 2, 32, 40, "#fbf8ef"); d.R(33, 3, 1, 39, "#d6ccb5"); d.R(3, 41, 31, 1, "#d6ccb5"); d.R(6, 5, 12 + k * 3, 2, "#5e564c"); for (let j = 0; j < 2; j++) d.R(6, 9 + j * 3, 18 + Math.round(hs(j + k * 9) * 6), 1, "#cfc5ae"); }));
    E.stamp = layer(28, 30, (d) => { d.R(2, 2, 24, 26, RED); d.R(3, 3, 22, 24, "#fbf8ef"); for (let i = 0; i < 7; i++) d.P(3 + Math.round(hs(i + 70) * 21), 2 + (i % 2) * 25, "#fbf8ef"); d.bmp(GUP, 5, 5, 2, RED); d.P(10, 24, "#fbf8ef"); d.P(17, 13, "#e46a58"); d.P(6, 13, "#e46a58"); });
    E.slip = layer(28, 6, (d) => { d.R(2, 2, 24, 2, "#fbf8ef"); d.R(2, 3, 24, 1, "#d6ccb5"); });
    E.drop = [0.05, 0.3, 0.55]; E.flyT = [1.3, 1.2, 1.1]; // 위에 있는 장부터 날아간다
    // ── 소리
    E.drop.forEach((s, i) => { E.at(s + 0.2, () => { E.fx.noise({ dur: 0.07, vol: 0.4, type: "lowpass", f: 900 }); E.fx.tone({ f: 120 - i * 8, f2: 55, dur: 0.14, vol: 0.45 }); }); E.at(s + 0.32, () => { E.fx.thump(); E.shake = 1.6; }); });
    E.at(1.0, () => { E.bedDuck(true); E.fx.pluck(74, 0, 0.36); E.fx.pluck(62, 0.02, 0.2); });
    E.at(1.06, () => { E.fx.whoosh(); E.fx.noise({ dur: 1.1, vol: 0.16, f: 420, f2: 1600, q: 0.6 }); });
    [1.1, 1.2, 1.3, 1.4, 1.46].forEach((s) => E.at(s, () => E.fx.noise({ dur: 0.06, vol: 0.14, type: "highpass", f: 2600 })));
    E.at(1.7, () => E.fx.pluck(69, 0, 0.26));
    E.at(1.88, () => E.fx.noise({ dur: 0.5, vol: 0.1, f: 2200, f2: 4200, q: 1.2 }));
    E.at(2.15, () => { E.bedDuck(false); [62, 64, 67, 69, 71, 74, 76, 79].forEach((m, i) => E.fx.pluck(m, i * 0.045, 0.24)); E.fx.chime(); });
    E.at(2.62, () => E.fx.tone({ f: 520, f2: 880, dur: 0.18, vol: 0.12, type: "triangle" }));
    E.at(3.08, () => { E.fx.plop(); E.fx.noise({ dur: 0.35, vol: 0.12, type: "lowpass", f: 1200 }); for (let k = 0; k < 6; k++) E.parts.push({ x: E.CX + (k - 2.5) * 2, y: TZ - 12, vx: (k - 2.5) * 14, vy: -50 - (k % 3) * 14, g: 260, l: 0.4, c: k % 2 ? "#d9b25a" : "#f4e2b0" }); });
    E.at(3.45, () => { E.fx.noise({ dur: 0.6, vol: 0.12, f: 700, f2: 380, q: 0.7 }); });
    E.at(4.2, () => { E.fx.pluck(74, 0, 0.3); E.fx.pluck(62, 0.05, 0.18); });
  },
  draw(E, t) {
    const { W, d, MX, BX, CX, PX } = E, g = E.g;
    // 카메라: 보자기가 풀린 뒤부터 다탁 위로 천천히 한 번 다가간다
    const ck = eio((t - 2.2) / 2.5); E.cam = { z: 1 + 0.12 * ck, x: lerp(W / 2, (BX + CX) / 2 - 8, ck), y: lerp(VH / 2, 104, ck) };
    g.drawImage(E.back, 0, 0);
    // 안개 띠(천천히 흐른다)
    const gust = t > 1.0 && t < 1.9 ? Math.sin(Math.PI * clamp((t - 1.0) / 0.9)) : 0;
    for (let i = 0; i < 4; i++) { const x = ((hs(i + 400) * (W + 110) + t * (4 + (i % 2) * 3) + gust * 30 * (1 + i * 0.3)) % (W + 110)) - 80, y = 76 + i * 11; for (let j = 0; j < 6; j++) { const rx = 9 + Math.round(hs(i * 7 + j) * 9), ry = 2 + (j % 2); d.ell(Math.round(x + j * 11), Math.round(y + Math.sin(j * 1.7 + i) * 2), rx, ry, "#f7eed8", 0.32); } }
    // 먹새 두 마리
    for (let i = 0; i < 2; i++) { const x = W * 0.92 - ((t * 9 + i * 13) % (W + 30)), y = 44 + i * 5 + Math.sin(t * 2 + i) * 1.5, up = Math.floor(t * 5 + i * 2) % 2; d.P(x - 2, y - up, INK); d.P(x - 1, y - 1 + up, INK); d.P(x, y, INK); d.P(x + 1, y - 1 + up, INK); d.P(x + 2, y - up, INK); }
    // 창빛 기둥 + 먼지
    d.poly([[6, 8], [44, 8], [150, TY], [96, TY]], "#fff6dc", 0.11); d.poly([[18, 8], [30, 8], [118, TY], [100, TY]], "#fffbea", 0.08);
    for (let i = 0; i < 14; i++) { const ph = (t * 0.07 + hs(i + 500)) % 1, k = hs(i + 520), x = lerp(25, 123, ph) + (k - 0.5) * 34 + Math.sin(t * 0.8 + i) * 3, y = lerp(10, TY - 4, ph) + Math.sin(t * 1.3 + i * 2) * 2; d.P(x, y, "#fffbe8", 0.5 + 0.4 * Math.sin(t * 3 + i)); }
    // 모델(다탁 뒤에 앉음): 서류가 쌓일 땐 진땀, 차를 마신 뒤엔 눈을 감고 한숨
    const calm = t > 3.45 && t < 4.35;
    d.chr(E.model.style, MX, 148, { blink: blinkAt(t) || calm || (t > 2.3 && t < 2.45) });
    if (t > 0.5 && t < 1.25) { const k = (t - 0.5) / 0.75, x = MX + 11, y = 98 + k * 8; d.R(x, y + 1, 3, 3, "#8fd0ff"); d.P(x + 1, y, "#8fd0ff"); d.P(x, y + 1, "#ffffff"); }
    g.drawImage(E.front, 0, 0);
    const T = TZ;
    // ── 서류 더미(오른쪽 끝)
    const blockH = 11 - Math.round(clamp((t - 1.36) / 0.3) * 11);
    if (blockH > 0) { d.ell(PX, T + 1, 17, 2, "#2a160a", 0.35); for (let j = 0; j < blockH; j += 2) { const ox = Math.round(Math.sin(j * 2.3) * 1.5); d.R(PX - 14 + ox, T - 1 - j - 2, 28, 2, "#fbf8ef"); d.R(PX - 14 + ox, T - 1 - j - 1, 28, 1, "#d6ccb5"); } }
    for (let j = 0; j < 4; j++) { const s0 = 1.38 + j * 0.07, k = t - s0; if (k < 0 || k > 0.8) continue; g.save(); g.translate(Math.round(PX + 210 * k * (0.5 + k)), Math.round(T - 4 - j * 3 - 70 * k + Math.sin(k * 16 + j) * 3)); g.rotate((j % 2 ? 1 : -1) * 6 * k); g.drawImage(E.slip, -14, -3); g.restore(); }
    const rest = [[-9, 107, -0.2], [9, 102, 0.17], [0, 97, 0]];
    for (let i = 0; i < 3; i++) {
      const s0 = E.drop[i], [ox, ry, rr] = rest[i]; if (t < s0) continue;
      const fk = clamp((t - s0) / 0.2), land = t - s0 - 0.2, lift = t - E.flyT[i];
      let x = PX + ox, y = lerp(-30, ry, ei(fk)), r = rr + (1 - fk) * 0.6 * (i % 2 ? -1 : 1); if (land > 0 && land < 0.14) { y -= Math.sin((land / 0.14) * Math.PI) * 2; r += Math.sin((land / 0.14) * Math.PI) * 0.06; }
      if (lift > 0) { if (lift > 0.9) continue; x += 230 * lift * (0.45 + lift); y += -75 * lift + Math.sin(lift * 15 + i) * 3; r += (i % 2 ? 1 : -1) * 7 * lift; }
      const st = t - (s0 + 0.32), ks = st < 0 ? 0 : 1 + 1.4 * (1 - eo(st / 0.13));
      g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(r); g.drawImage(E.sheet[i], -18, -22);
      if (ks > 0) { g.translate(1, 7); g.scale(ks, ks); g.drawImage(E.stamp, -14, -15); }
      g.restore();
    }
    // 바람: 꽃잎 줄기 + 속도선
    if (t > 0.96 && t < 1.9) {
      for (let i = 0; i < 26; i++) { const s0 = 0.96 + hs(i + 600) * 0.4, k = t - s0; if (k < 0) continue; const x = -8 + k * (280 + hs(i + 610) * 90), y = 46 + hs(i + 620) * 82 + Math.sin(k * 11 + i) * 5; if (x > W + 4) continue; const c = i % 3 ? "#f2a8b6" : "#fff2f2"; d.R(x, y, 2, 2, c); d.P(x + 1, y, "#ffdbe3"); }
      for (let i = 0; i < 9; i++) { const s0 = 0.99 + hs(i + 700) * 0.4, k = t - s0; if (k < 0 || k > 0.5) continue; const x = -30 + k * 700, y = 50 + hs(i + 710) * 76; d.R(x, y, 18 + (i % 3) * 8, 1, "#ffffff", 0.45 * (1 - k * 2)); }
    }
    // ── 보자기 → 실제 선물세트
    const un = eo((t - 1.72) / 0.3), fall = eio((t - 1.9) / 0.42), rev = clamp((t - 2.05) / 0.3);
    // 풀린 천이 상자 밑에 네 귀를 펴고 눕는다
    if (fall > 0) { const sw = Math.round(lerp(42, 68, fall)), sh = Math.round(lerp(1, 4, fall)); d.poly([[BX - sw, T + 1], [BX - 6, T - sh], [BX + 6, T - sh], [BX + sw, T + 1], [BX + 8, T + sh + 2], [BX - 8, T + sh + 2]], "#d4b283"); d.poly([[BX - sw + 8, T + 1], [BX - 6, T + sh + 1], [BX + 6, T + sh + 1], [BX + sw - 8, T + 1], [BX, T + 1]], "#b8925f"); d.line(BX - sw, T + 1, BX - 8, T + sh + 2, "#e8d2a8"); d.line(BX + sw, T + 1, BX + 8, T + sh + 2, "#9a7448"); }
    d.ell(BX, T + 1, 41, 2, "#2a160a", 0.3);
    const by = T + Math.round(-Math.sin(clamp((t - 2.15) / 0.3) * Math.PI) * 2);
    if (rev > 0) for (let i = 0; i < 3; i++) d.ell(BX, T - 22, 54 - i * 12, 30 - i * 7, "#ffe6b0", 0.07 * rev);
    if (fall > 0) d.prod(E.key, BX, by, { size: "s" });
    if (rev > 0) {
      if (t > 2.3 && t < 2.95) d.shine(E.key, BX, by, (t - 2.3) / 0.65, { size: "s", bw: 6 });
      for (let i = 0; i < 4; i++) { const ph = (t * 0.8 + i * 0.27) % 1, x = BX + [-36, 30, -14, 40][i], y = T - [44, 40, 50, 18][i]; if (t > 2.4) d.sparkle(x, y, Math.round(Math.sin(Math.PI * ph) * 3), "#fff6d8", Math.sin(Math.PI * ph)); }
    }
    if (fall < 1) {
      // 보자기: 어깨가 둥글고 가운데로 주름이 모여 매듭에 묶인 꾸러미 → 매듭이 풀리면 윗선이 물결치며 흘러내린다
      const hw = Math.round(lerp(43, 50, fall)), side = lerp(T - 44, T - 1, fall), tent = lerp(9, 0, Math.min(1, un * 0.6 + fall)), wob = t > 1.55 && t < 1.72 ? Math.round(Math.sin(t * 60)) : 0;
      const ky = Math.round(side - tent - 1);
      for (let x = -hw; x <= hw; x++) {
        const ax = Math.abs(x), cr = ax > hw - 6 ? (ax - hw + 6) ** 2 / 6 : 0, y0 = Math.round(side - tent * Math.pow(Math.max(0, 1 - ax / hw), 1.6) + cr + Math.sin(x * 0.33 + t * 10) * 1.6 * fall), h = T + 1 - y0;
        if (h <= 0) continue;
        const k = x / hw, base = k < -0.75 ? "#b38f60" : k > 0.75 ? "#a8835a" : k < -0.25 ? "#c9a674" : "#d1b07f";
        d.R(BX + x + wob, y0, 1, h, base); d.P(BX + x + wob, y0, "#e6cfa4"); if (ax < hw - 2) d.P(BX + x + wob, y0 + 1, "#dcc092");
      }
      // 매듭에서 퍼지는 주름 + 비단 광택
      if (fall < 0.35) {
        const a = 1 - fall / 0.35;
        for (const [ex, c, hl] of [[-hw + 5, "#9c784c", "#e2c89c"], [-Math.round(hw * 0.45), "#a8845a", "#e2c89c"], [Math.round(hw * 0.45), "#9c784c", "#dcc092"], [hw - 5, "#8f6c44", null]]) { d.line(BX + Math.sign(ex) * 3 + wob, ky + 4, BX + ex + wob, T - 1, c, a); if (hl) d.line(BX + Math.sign(ex) * 3 + 1 + wob, ky + 5, BX + ex + 1 + wob, T - 1, hl, a * 0.7); }
        d.poly([[BX - 26, side + 4], [BX - 18, side + 2], [BX - 30, T - 2], [BX - 38, T - 2]], "#ecd8b0", 0.35 * a);
        d.R(BX - hw + 2, T - 3, hw * 2 - 4, 2, "#8f6c44", a);
      }
      // 매듭(장미처럼 뭉친 비단) + 양쪽 귀 → 풀리며 늘어진다
      if (fall < 0.55) {
        const a = clamp(1 - un * 1.1), tw = t > 1.55 && t < 1.72 ? Math.sin(t * 50) : 0;
        for (const s of [-1, 1]) {
          const len = lerp(19, 24, un), ang = lerp(-0.42, 0.85, un), ex = BX + s * Math.cos(ang) * len + tw * s + wob, ey = ky + Math.sin(ang) * len;
          d.poly([[BX + s * 2 + wob, ky - 3], [ex, ey - 5], [ex + s * 4, ey - 1], [ex + s * 1, ey + 4], [BX + s * 2 + wob, ky + 4]], "#6e432a"); d.poly([[BX + s * 5 + wob, ky - 1], [ex - s * 2, ey - 2], [ex, ey + 1]], "#4e2c18"); d.line(BX + s * 4 + wob, ky - 3, ex, ey - 4, "#9a6a44");
        }
        if (a > 0.05) { for (let i = 0; i < 9; i++) { const an = (i / 9) * Math.PI * 2 + 0.3, r = 6 + un * 7; d.disc(Math.round(BX + wob + Math.cos(an) * r), Math.round(ky + Math.sin(an) * r * 0.55), i % 3 ? 3 : 4, i % 2 ? "#5e3822" : "#7a4a2c", a); } d.disc(BX + wob, ky, 4, "#4a2a18", a); d.disc(BX + wob - 2, ky - 2, 1, "#a8744a", a); d.P(BX + wob + 4, ky - 3, "#a8744a", a); }
      }
    }
    // ── 찻잔(청자) + 티백 + 김
    const filled = t > 3.08;
    d.ell(CX, T + 1, 12, 2, "#2a160a", 0.3); d.ell(CX, T, 12, 2, "#e8e1d0"); d.R(CX - 11, T, 22, 1, "#c9bfaa");
    d.rr(CX - 8, T - 12, 16, 12, 4, "#a6c9b3"); d.R(CX - 8, T - 12, 16, 3, "#bfe0cb"); d.R(CX - 6, T - 4, 12, 3, "#8db39b"); d.R(CX - 6, T - 10, 2, 5, "#e2f3e8");
    d.ell(CX, T - 12, 8, 2, filled ? "#b88a3a" : "#d9e6dc"); if (filled) { d.R(CX - 4, T - 13, 4, 1, "#d6aa58"); const rk = clamp((t - 3.08) / 0.4); if (rk < 1) d.ringE(CX, T - 12, 2 + rk * 6, 1 + rk, "#f2d68e", 1 - rk); }
    d.R(CX + 8, T - 9, 2, 4, "#a6c9b3"); d.P(CX + 10, T - 8, "#8db39b");
    if (filled) { d.line(CX + 3, T - 12, CX + 6, T - 18, "#efe6cc"); d.R(CX + 5, T - 21, 4, 3, "#6e9a5a"); d.P(CX + 6, T - 20, "#efe2c0"); }
    // 티백: 상자에서 살짝 올라왔다가(예비동작) 포물선으로 찻잔에 퐁
    if (t > 2.5 && t < 3.08) {
      const x0 = BX - 20, y0 = T - 40, x1 = CX, y1 = T - 14, k = clamp((t - 2.66) / 0.42), pre = clamp((t - 2.5) / 0.16);
      const x = k > 0 ? lerp(x0, x1, eio(k)) : x0, y = k > 0 ? lerp(y0 - 4, y1, eio(k)) - Math.sin(Math.PI * k) * 26 : y0 - 4 * eo(pre);
      if (k > 0.05) for (let j = 1; j < 4; j++) { const kk = Math.max(0, k - j * 0.06), tx = lerp(x0, x1, eio(kk)), ty = lerp(y0 - 4, y1, eio(kk)) - Math.sin(Math.PI * kk) * 26; d.R(tx - 1, ty - 1, 3, 3, "#fff6dc", 0.35 - j * 0.09); }
      d.R(x - 4, y - 5, 8, 9, "#f4ead2"); d.R(x - 4, y - 5, 8, 1, "#ffffff"); d.R(x + 3, y - 4, 1, 8, "#d8caa6"); d.R(x - 3, y - 1, 6, 4, "#b98d4a"); d.P(x - 2, y, "#d6aa58"); d.line(x, y - 5, x + 5, y - 12, "#efe6cc"); d.R(x + 4, y - 16, 6, 5, "#6e9a5a"); d.R(x + 5, y - 15, 4, 1, "#9cc884");
    }
    if (filled) for (let k = 0; k < 3; k++) {
      const fa = clamp((t - 3.1) / 0.5) * 0.85;
      for (let j = 0; j < 30; j++) { const y = T - 15 - j - ((t * 10) % 1), x = CX - 3 + k * 3 + Math.sin(j * 0.21 - t * 2.4 + k * 2.1) * (1 + j * 0.13), a = fa * (1 - j / 30) * (k === 1 ? 1 : 0.75); if (a > 0.04) d.R(x, y, j < 8 ? 2 : 1, 1, "#ffffff", a); }
    }
    // ── 꽃잎(늘 조금씩 떨어진다)
    for (let i = 0; i < 9; i++) { const P = 5 + hs(i + 800) * 3, ph = (t / P + hs(i + 810)) % 1, x = W * (0.2 + hs(i + 820) * 0.8) - ph * 40 + Math.sin(ph * 9 + i) * 6, y = 10 + ph * (TY + 8), c = i % 3 ? "#f2a8b6" : "#fff2f2"; d.R(x, y, 2, 2, c, 0.9); d.P(x + 1, y, "#ffdbe3"); }
    d.vignette(0.32, "40,20,8");
    // 말풍선(카메라 따라감)
    if (t > 3.45 && t < 4.4) { const [x, y] = scr(E, MX + 12, 82); E.T("hu", "후~", x, y, "ga-bub"); } else if (t >= 4.4 && !E.huOut) { E.huOut = 1; E.out("hu"); }
  },
};
