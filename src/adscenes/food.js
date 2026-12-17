//  12 블루벤트 음식물 처리기: 송년회 끝난 탕비실(축 처진 가랜드·바람 빠진 풍선). ① 치킨 상자·피자 접시에서 초록 냄새가 피어오르고
//  파리가 맴돌고, 앞쪽 모델은 코를 막고 얼굴이 초록빛 "윽… 이 냄새" → ② 실제 처리기 화면이 켜지며 뚜껑이 톡, 남은 음식(닭다리·뼈·피자 끝·치킨무·냅킨)이
//  차례로 포물선을 그리며 쏙쏙(넣을 때마다 꿀렁) → 뚜껑 쾅, 위잉: 냄새 줄기와 파리가 소용돌이로 빨려 들고 초록 기운이 걷힌다 → ③ 반짝, "치킨 한 마리 더?"
import { VH, clamp, lerp, eo, ei, blinkAt, shade, mix, tools, prodImg } from "../adkit.js";

const hs = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const eio = (k) => { k = clamp(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const back = (k) => { k = clamp(k); const c = 1.8; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
function layer(w, h, fn) { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); x.imageSmoothingEnabled = false; fn(tools(x, w), x); return c; }
function scr(E, x, y) { const c = E.cam, z = Math.max(1, c.z || 1); if (z <= 1.001) return [x, y]; const hw = E.W / 2 / z, hh = VH / 2 / z, cx = clamp(c.x, hw, E.W - hw), cy = clamp(c.y, hh, VH - hh); return [(x - cx) * z + E.W / 2, (y - cy) * z + VH / 2]; }

const CT = 142, LID = 9; // 조리대 윗면 · 스프라이트(h) 위쪽 뚜껑 줄 수
const OPEN = 1.02, SHUT = 2.12, FRESH = 3.1;
// 날아갈 음식(24×24 작은 그림, 가운데 기준)
const ITEMS = {
  leg: (d) => { d.ell(9, 12, 7, 5, "#7a3e18"); d.ell(9, 11, 6, 4, "#a85a24"); for (let i = 0; i < 7; i++) d.P(5 + ((i * 5) % 9), 9 + ((i * 3) % 5), "#c8783a"); d.P(6, 9, "#e8a860"); d.R(15, 11, 5, 3, "#efe3c8"); d.R(15, 13, 5, 1, "#d4c6a6"); d.R(19, 9, 2, 3, "#efe3c8"); d.R(19, 13, 2, 3, "#efe3c8"); d.P(20, 10, "#fffaf0"); },
  bone: (d) => { d.R(5, 11, 14, 3, "#efe3c8"); d.R(5, 13, 14, 1, "#d4c6a6"); d.R(3, 9, 3, 3, "#efe3c8"); d.R(3, 13, 3, 3, "#efe3c8"); d.R(18, 9, 3, 3, "#efe3c8"); d.R(18, 13, 3, 3, "#efe3c8"); d.P(4, 10, "#fffaf0"); d.P(9, 11, "#b98a5a"); },
  crust: (d) => { d.R(4, 10, 16, 5, "#d08a36"); d.R(5, 9, 14, 1, "#eab860"); d.R(4, 14, 16, 1, "#9a6224"); for (let i = 0; i < 4; i++) d.P(6 + i * 4, 11 + (i % 2), "#f4d08a"); d.P(8, 12, "#8a4a1a"); d.P(15, 11, "#8a4a1a"); },
  mu: (d) => { d.R(6, 9, 6, 6, "#fbf6dc"); d.R(6, 9, 6, 1, "#ffffff"); d.R(11, 9, 1, 6, "#e0d8a8"); d.R(12, 12, 6, 6, "#f6f0c8"); d.R(12, 12, 6, 1, "#ffffff"); d.R(17, 12, 1, 6, "#d8cf98"); },
  nap: (d) => { d.disc(12, 12, 6, "#f4f2ec"); d.disc(10, 10, 2, "#ffffff"); d.line(8, 12, 14, 10, "#c8c4bc"); d.line(11, 16, 16, 13, "#c8c4bc"); d.P(13, 8, "#dcd8d0"); d.P(7, 14, "#dcd8d0"); d.P(15, 15, "#d8b070"); },
  leaf: (d) => { d.ell(12, 12, 8, 4, "#4a9a32"); d.ell(12, 11, 7, 3, "#6ac04a"); d.R(5, 12, 14, 1, "#a8e07a"); d.P(4, 12, "#3a7a2a"); },
};

export default {
  dur: 4.75, copy: "치킨 뼈는 넣고,\n냄새는 뺐습니다.", bed: "groove", tint: "#2c5a54",
  init(E) {
    const { W } = E; E.DX = Math.round(W * 0.55); E.MX = Math.round(W * 0.87);
    E.spr = Object.fromEntries(Object.entries(ITEMS).map(([k, fn]) => [k, layer(24, 24, (d) => fn(d))]));
    const bx = Math.round(W * 0.13), px = Math.round(W * 0.33); Object.assign(E, { bx, px });
    // 넣을 음식: [종류, 시작 x, y, 출발 시각]
    E.items = [["leg", bx - 6, CT - 15, 1.18], ["crust", px - 6, CT - 7, 1.3], ["bone", bx + 12, CT - 14, 1.42], ["mu", px + 8, CT - 8, 1.53], ["leg", bx + 4, CT - 18, 1.64], ["nap", px + 1, CT - 9, 1.75], ["leaf", bx + 16, CT - 12, 1.84]];
    // ── 소리
    E.at(0.05, () => E.fx.fly(2.4));
    E.at(0.32, () => E.fx.tone({ f: 320, f2: 170, dur: 0.28, vol: 0.07, type: "square", cut: 900 }));
    E.at(OPEN - 0.16, () => { E.fx.tone({ f: 1320, dur: 0.07, vol: 0.1, type: "triangle" }); E.fx.tone({ f: 1760, t: 0.08, dur: 0.1, vol: 0.1, type: "triangle" }); });
    E.at(OPEN, () => { E.fx.click(); E.fx.tone({ f: 380, f2: 760, dur: 0.12, vol: 0.14, type: "triangle" }); });
    E.items.forEach(([, , , s0], i) => { E.at(s0, () => E.fx.noise({ dur: 0.22, vol: 0.08, f: 900, f2: 2600, q: 1.2 })); E.at(s0 + 0.42, () => { E.fx.plop(); E.fx.tone({ f: 260 - i * 15, f2: 120, dur: 0.1, vol: 0.18 }); }); });
    E.at(SHUT, () => { E.fx.thump(); E.fx.click(); E.shake = 1.5; });
    E.at(SHUT + 0.08, () => { E.fx.buzz(0.9); E.fx.tone({ f: 180, f2: 420, dur: 0.85, vol: 0.06, type: "sawtooth", cut: 1200, a: 0.1 }); E.fx.noise({ dur: 0.7, vol: 0.12, f: 3200, f2: 300, q: 0.8 }); });
    [0.32, 0.45, 0.58, 0.7].forEach((dt) => E.at(SHUT + dt + 0.2, () => E.fx.blip()));
    E.at(FRESH, () => { E.fx.chime(); E.fx.jingle(); });
    E.at(FRESH + 0.28, () => E.fx.noise({ dur: 0.55, vol: 0.1, f: 500, f2: 1100, q: 0.7 }));
    // ── 배경(타일 벽·상부장·창·가랜드·냉장고) 한 번 그리기
    E.back = layer(W, VH, (d) => {
      d.R(0, 0, W, CT, "#d3dbd5");
      for (let y = 0; y < CT; y += 10) d.R(0, y, W, 1, "#bcc6bf"); for (let y = 0; y < CT; y += 10) for (let x = (y / 10) % 2 ? 0 : 7; x < W; x += 14) d.R(x, y, 1, 10, "#bcc6bf");
      for (let y = 1; y < CT; y += 10) for (let x = (y / 10) % 2 ? 1 : 8; x < W; x += 14) d.R(x, y, 6, 1, "#e2e9e4");
      // 창(밤)
      const wx = Math.round(W * 0.6), ww = Math.round(W * 0.2); d.R(wx - 3, 8, ww + 6, 44, "#a4aea8"); for (let y = 11; y < 49; y++) d.R(wx, y, ww, 1, mix("#0d1430", "#243058", (y - 11) / 38)); for (let i = 0; i < 9; i++) d.P(wx + hs(i + 40) * ww, 13 + hs(i + 41) * 20, "#dfe6ff"); d.disc(wx + ww - 10, 19, 4, "#fff4c8"); d.disc(wx + ww - 8, 18, 3, "#1a2446");
      for (let x = wx; x < wx + ww; x += 8) d.R(x, 38 - Math.round(hs(x) * 10), 7, 11 + Math.round(hs(x) * 10), "#101a38"); d.R(wx + Math.round(ww / 2) - 1, 11, 2, 38, "#a4aea8"); d.R(wx - 3, 49, ww + 6, 3, "#c0cac4");
      // 상부장
      const cw = Math.round(W * 0.42); d.R(0, 0, cw, 34, "#eeeae2"); d.R(0, 34, cw, 2, "#b9b2a4"); d.R(0, 36, cw, 2, "#000", 0.08); for (let i = 0; i < 3; i++) { const x = Math.round((i * cw) / 3); d.R(x, 0, 1, 34, "#c9c2b4"); d.R(x + Math.round(cw / 3) - 7, 22, 2, 8, "#8a8478"); }
      // 냉장고(오른쪽 뒤)
      const fx = Math.round(W * 0.82); d.R(fx, 4, W - fx, CT - 4, "#e4e6e8"); d.R(fx, 4, 2, CT - 4, "#c4c8cc"); d.R(fx, 52, W - fx, 1, "#b4b8bc"); d.R(fx + 6, 26, 2, 20, "#9aa0a6"); d.R(fx + 6, 60, 2, 26, "#9aa0a6"); d.R(fx + 14, 14, 9, 7, "#ffd84a"); d.R(fx + 15, 15, 7, 1, "#c8a830"); d.R(fx + 26, 30, 7, 7, "#7ad0ff"); d.R(fx + 27, 31, 5, 1, "#4a9ad0");
      // 가랜드(한쪽 끈이 풀려 축 처짐)
      for (let x = 2; x < W * 0.8; x++) { const y = 40 + (x / (W * 0.8)) ** 2 * 46 + Math.sin(x * 0.05) * 3; d.P(x, y, "#6a6a72"); }
      for (let i = 0; i < 12; i++) { const x = 6 + i * Math.round((W * 0.76) / 12), y = Math.round(40 + (x / (W * 0.8)) ** 2 * 46 + Math.sin(x * 0.05) * 3), c = ["#ff5a6a", "#ffd84a", "#4ab0ff", "#7ad06a"][i % 4]; d.poly([[x, y], [x + 8, y], [x + 4, y + 8]], c); d.P(x + 2, y + 1, "#ffffff", 0.5); }
      // 바람 빠진 풍선
      const bx2 = Math.round(W * 0.3); d.line(bx2, 30, bx2 - 4, 72, "#9a9aa2"); d.ell(bx2 - 5, 79, 5, 7, "#d84a6a"); d.P(bx2 - 7, 75, "#f08aa0"); d.R(bx2 - 5, 86, 2, 2, "#a8364e");
      // 조리대 + 바닥
      d.R(0, CT, W, 5, "#ece8e0"); d.R(0, CT, W, 1, "#ffffff"); d.R(0, CT + 5, W, 1, "#b4ac9c");
      d.R(0, CT + 6, W, VH - CT - 6, "#9a7656"); const dw = Math.round(W / 4); for (let i = 0; i < 4; i++) { const x = i * dw + 3; d.R(x, CT + 10, dw - 6, VH - CT - 10, "#a8845f"); d.R(x, CT + 10, dw - 6, 1, "#c09a72"); d.R(x + (dw >> 1) - 7, CT + 14, 12, 2, "#5a4632"); }
    });
    // 치킨 상자(뚜껑 젖혀짐·체크 종이·기름 얼룩)
    E.box = layer(70, 40, (d) => {
      d.poly([[6, 22], [62, 22], [68, 2], [12, 2]], "#d4ad70"); d.R(13, 3, 54, 1, "#e6c48c"); d.R(30, 8, 16, 7, "#c8423a"); d.R(32, 10, 12, 1, "#ffd84a"); d.R(32, 12, 8, 1, "#ffd84a");
      d.R(4, 22, 60, 14, "#e2bc80"); d.R(4, 22, 60, 2, "#f2d49c"); d.R(4, 30, 60, 3, "#c8423a"); d.R(4, 35, 60, 1, "#b08a52");
      for (let x = 6; x < 62; x += 4) d.R(x, 20, 2, 2, (x / 4) % 2 ? "#e04a3a" : "#ffffff");
      for (const [x, y] of [[10, 26], [44, 25], [55, 28]]) d.ell(x, y, 3, 1, "#c09050", 0.8);
    });
  },
  draw(E, t) {
    const { W, d, DX, MX, bx, px } = E, g = E.g, P = prodImg(E.key, "h");
    const clean = eio((t - SHUT - 0.1) / 0.95), fresh = clamp((t - FRESH) / 0.4);
    // 카메라: 뚜껑이 닫히고 돌기 시작할 때 처리기 쪽으로 한 번 다가간다
    const ck = eio((t - SHUT + 0.1) / 1.3); E.cam = { z: 1 + 0.12 * ck, x: lerp(W / 2, DX + 22, ck), y: lerp(VH / 2, 100, ck) };
    g.drawImage(E.back, 0, 0);
    d.poly([[W * 0.08, 0], [W * 0.46, 0], [W * 0.62, CT], [W * 0.0, CT]], "#ffffff", 0.06); // 형광등 빛
    // ── 남은 음식: 치킨 상자 + 피자 접시 + 맥주캔
    d.ell(bx + 2, CT + 1, 32, 2, "#000", 0.2);
    g.drawImage(E.box, bx - 34, CT - 36);
    d.ell(px, CT, 22, 3, "#000", 0.15); d.ell(px, CT - 1, 21, 3, "#f6f4ee"); d.ell(px, CT - 2, 16, 2, "#e6e2d8"); d.R(px - 21, CT - 1, 42, 1, "#cfc8b8");
    for (const [cx, lying] of [[Math.round(W * 0.72), 0], [Math.round(W * 0.76), 1]]) { if (lying) { d.R(cx - 7, CT - 8, 15, 8, "#3a8a4a"); d.R(cx - 7, CT - 8, 15, 2, "#7ac08a"); d.R(cx + 7, CT - 8, 2, 8, "#c8ccd0"); d.R(cx - 3, CT - 5, 5, 3, "#ffd84a"); } else { d.R(cx - 4, CT - 16, 9, 16, "#3a8a4a"); d.R(cx - 4, CT - 16, 9, 2, "#c8ccd0"); d.R(cx - 3, CT - 14, 2, 13, "#7ac08a"); d.R(cx - 2, CT - 10, 5, 4, "#ffd84a"); } }
    // 아직 안 넣은 음식(뚜껑이 열리면 들썩) / 날아가는 음식(회전 + 잔상)
    const top = CT - (P ? P.h : 86) + LID, tgx = DX + 6, tgy = top + 12;
    // 가로로는 먼저 도착하고(eo) 세로는 포물선 → 마지막엔 위에서 입구로 쏙 떨어진다
    const path = (x0, y0, f, i) => [lerp(x0, tgx + (i % 3 - 1) * 5, eo(f * 1.15)), lerp(y0, tgy, f) - Math.sin(Math.PI * f) * (44 + i * 4)];
    E.items.forEach(([k, x0, y0, s0], i) => {
      const fl = (t - s0) / 0.42;
      if (fl >= 1) return;
      let x = x0, y = y0, r = 0;
      if (fl < 0) { if (t > OPEN && t < s0) y -= Math.abs(Math.sin(t * 16 + i * 1.3)) * 1.5; }
      else { [x, y] = path(x0, y0, fl, i); r = fl * Math.PI * 3 * (i % 2 ? 1 : -1); for (let j = 1; j < 4; j++) { const [ax, ay] = path(x0, y0, Math.max(0, fl - j * 0.07), i); d.R(ax - 1, ay - 1, 3, 3, "#ffffff", 0.32 - j * 0.08); } }
      g.save(); g.translate(Math.round(x), Math.round(y)); if (r) g.rotate(r); g.drawImage(E.spr[k], -12, -12); g.restore();
    });
    // ── 냄새 줄기(초록): 음식에서 피어오르다 → 뚜껑이 닫히면 처리기로 소용돌이치며 빨려 든다
    // 꼬불꼬불 냄새 줄기 7개(아래에서 생겨 위로 오르며 흐려지고 다시 생긴다)
    for (let i = 0; i < 7; i++) {
      const sx = i < 4 ? bx - 22 + i * 14 : px - 12 + (i - 4) * 12, suck = clamp((t - SHUT - 0.05 - i * 0.04) / 0.6), sw = eio(suck);
      if (suck >= 1) continue;
      for (const ph0 of [0, 0.5]) {
        const ph = (t * 0.55 + hs(i + 50) + ph0) % 1, base = CT - 18 - ph * 40;
        for (let j = 0; j < 24; j++) {
          const yy = base - j, xx = sx + Math.sin(j * 0.42 - t * 5 + i) * 3, ang = (1 - sw) * 6 + i + j * 0.05, rad = (1 - sw) * 36, tx = tgx + Math.cos(ang) * rad, ty = top - 6 + Math.sin(ang) * rad * 0.45;
          const x = lerp(xx, tx, sw), y = lerp(yy, ty, sw), a = Math.sin(Math.PI * ph) * (1 - j / 24) * 0.85 * (1 - sw) * clamp(t / 0.2);
          if (a > 0.06) d.R(x, y, 2, 1, j % 6 < 3 ? "#8ccf4a" : "#6aae32", a);
        }
      }
    }
    d.R(0, 0, W, VH, "#8ab040", 0.14 * (1 - clean)); // 초록 냄새 기운 → 걷힌다
    // ── 파리 4마리: 음식 주위를 맴돌다 → 처리기로 빨려 들어간다
    for (let i = 0; i < 4; i++) {
      const suck = clamp((t - SHUT - 0.15 - i * 0.12) / 0.5); if (suck >= 1) continue;
      const pos = (tt) => { const cx = i % 2 ? px : bx, an = tt * (4.2 + i * 0.8) + i * 1.7; return [cx + Math.cos(an) * (20 + i * 4), CT - 34 - i * 5 + Math.sin(an * 1.6) * 9]; };
      let [x, y] = pos(t); const sw = ei(suck); x = lerp(x, tgx, sw); y = lerp(y, top - 2, sw);
      if (suck === 0) for (let j = 1; j <= 3; j++) { const [ax, ay] = pos(t - j * 0.03); d.P(ax, ay, "#2a2a30", 0.3 - j * 0.08); }
      d.R(x - 1, y, 3, 2, "#16161c"); d.P(x + 1, y, "#4a4a58"); const up = Math.floor(t * 34 + i) % 2; d.R(x - 2, y - 1 - up, 2, 1, "#e6eeff", 0.85); d.R(x + 1, y - 1 - up, 2, 1, "#e6eeff", 0.85);
    }
    // ── 처리기(실제 상품 스프라이트) + 뚜껑(위 9줄을 떼어 경첩으로 연다)
    if (P) {
      const busy = t > SHUT + 0.05 && t < FRESH, jit = busy ? (Math.floor(t * 30) % 2 ? 1 : -1) : 0;
      let q = 0; for (const it of E.items) { const dt = t - it[3] - 0.42; if (dt > 0 && dt < 0.14) q = Math.max(q, Math.sin((dt / 0.14) * Math.PI)); }
      const sl = t - SHUT; if (sl > 0 && sl < 0.12) q = Math.max(q, Math.sin((sl / 0.12) * Math.PI) * 0.8);
      const X = DX + jit, x0 = Math.round(X - P.w / 2), by = CT;
      d.ell(DX, CT + 1, 36, 3, "#000", 0.25); d.ell(DX, CT + 1, 30, 2, "#000", 0.2);
      if (fresh > 0) for (let i = 0; i < 3; i++) d.ell(DX, CT - 44, 50 - i * 12, 52 - i * 12, "#c8ffe8", 0.08 * fresh);
      if (busy) d.ell(DX, CT + 1, 40, 4, "#9affd8", 0.22 + 0.1 * Math.sin(t * 30));
      g.save(); g.translate(X, by); g.scale(1 + q * 0.04, 1 - q * 0.05); g.translate(-X, -by);
      // 뚜껑이 열린 동안 안쪽(어두운 입구)
      if (t >= OPEN && t < SHUT) d.R(x0 + 11, by - P.h + LID - 2, P.w - 12, 3, "#1e1e22");
      g.drawImage(P.im, 0, LID, P.w, P.h - LID, x0, by - P.h + LID, P.w, P.h - LID);
      // 화면: 켜짐 → 돌아가는 표시 → 완료 체크
      const sx = x0 + 48, sy = by - P.h + 48;
      if (t > OPEN - 0.18) {
        d.R(sx, sy, 6, 7, "#0a1612");
        if (busy) { const k = Math.floor(t * 12) % 4; [[0, 0], [3, 0], [3, 3], [0, 3]].forEach(([a, b], j) => d.R(sx + a, sy + 1 + b, 3, 3, j === k ? "#7affc8" : "#1f5a44")); }
        else if (t >= FRESH) { [[0, 3], [1, 4], [2, 5], [3, 4], [4, 3], [5, 2]].forEach(([a, b]) => d.P(sx + a, sy + b, "#7affc8")); }
        else d.R(sx + 2, sy + 2, 2, 3, Math.floor(t * 6) % 2 ? "#7affc8" : "#2a8a64");
        d.glow(sx + 3, sy + 3, 6, "#7affc8", busy ? 0.5 : 0.25);
      }
      // 뚜껑: 들썩(예비동작) → 톡 열림(살짝 넘침) → 쾅 닫힘
      let la = 0; if (t > OPEN - 0.12 && t < OPEN) la = -Math.abs(Math.sin((t - OPEN) * 55)) * 0.06; else if (t >= OPEN && t < SHUT - 0.1) la = -1.75 * back((t - OPEN) / 0.24); else if (t >= SHUT - 0.1 && t < SHUT) la = -1.75 * ei((SHUT - t) / 0.1);
      const hx = x0 + 11, hy = by - P.h + LID;
      g.save(); g.translate(hx, hy); g.rotate(la); g.drawImage(P.im, 10, 0, P.w - 10, LID, -1, -LID, P.w - 10, LID); g.restore();
      g.restore();
      if (t > SHUT && t < SHUT + 0.3) { const k = (t - SHUT) / 0.3; for (const s of [-1, 1]) d.disc(X + s * (P.w / 2 + k * 10), by - P.h + 10 - k * 4, 2 + Math.round(k * 3), "#ffffff", 0.55 * (1 - k)); }
      if (t > FRESH + 0.05 && t < FRESH + 0.7) d.shine(E.key, X, by, (t - FRESH - 0.05) / 0.65, { size: "h", bw: 8 });
      if (fresh > 0) for (let i = 0; i < 7; i++) { const ph = (t * 0.9 + i * 0.17) % 1; d.sparkle(DX + Math.cos(i * 1.9) * (40 + (i % 3) * 7), by - 44 + Math.sin(i * 2.3) * 34, Math.round(Math.sin(Math.PI * ph) * 3), i % 2 ? "#ffffff" : "#bfffe0", Math.sin(Math.PI * ph)); }
    }
    if (fresh > 0) for (let i = 0; i < 7; i++) { const tt = t - FRESH - i * 0.09; if (tt < 0) continue; const x = -10 + tt * 130 + i * 20, y = 64 + Math.sin(tt * 4 + i) * 10 + i * 6; if (x < W + 5) { d.R(x, y, 4, 2, "#6ac88a", 0.8); d.R(x + 1, y - 1, 2, 1, "#bff0c8", 0.8); } }
    // ── 모델(앞쪽, 크게): 코 막고 초록빛 얼굴 → 깊게 들이마시고 미소
    const s = 3, MF = 196, top0 = MF - 28 * s, sick = t > 0.2 && t < FRESH + 0.15, breathe = t > FRESH + 0.2 && t < FRESH + 0.8;
    // 캐릭터를 작은 캔버스에 그린 뒤 얼굴 줄만 초록으로 물들인다(스프라이트 픽셀에만)
    const mc = E.mcv || (E.mcv = document.createElement("canvas")); mc.width = 60; mc.height = 90; const mx = mc.getContext("2d"); mx.imageSmoothingEnabled = false; const md = E.md && E.mdc === mx ? E.md : (E.mdc = mx, E.md = tools(mx, 60));
    md.chr(E.model.style, 30, 88, { s, blink: blinkAt(t) || sick || breathe });
    if (sick) { mx.globalCompositeOperation = "source-atop"; mx.globalAlpha = 0.42 * clamp((t - 0.2) / 0.4) * clamp((FRESH + 0.15 - t) / 0.3); mx.fillStyle = "#6ab83a"; mx.fillRect(0, 88 - 28 * s + 12, 60, 30); mx.globalAlpha = 1; mx.globalCompositeOperation = "source-over"; }
    g.drawImage(mc, MX - 30, MF - 88);
    if (sick) { const sk = E.model.style.skin || "#f3c9a4", hy = top0 + 31; d.rr(MX - 5, hy, 10, 7, 3, shade(sk, -0.45)); d.rr(MX - 4, hy + 1, 8, 5, 2, sk); d.R(MX - 3, hy + 1, 5, 1, shade(sk, 0.25)); d.P(MX, hy + 3, shade(sk, -0.3)); }
    if (sick && t < 1.2) for (let j = 0; j < 3; j++) { const k = ((t * 1.5 + j * 0.33) % 1); d.P(MX + 16 + j * 3, top0 + 6 - k * 8, "#7ab83a", 0.8 * (1 - k)); }
    if (breathe) { const k = (t - FRESH - 0.2) / 0.6; for (let j = 0; j < 4; j++) d.R(MX - 30 + k * 16 - j * 4, top0 + 32 + Math.sin(k * 6 + j) * 2, 2, 1, "#bff0c8", 0.8 * (1 - k)); }
    d.vignette(0.3);
    // 말풍선
    if (t > 0.3 && t < 1.3) E.T("ug", "윽… 이 냄새", MX - 22, 100, "ga-bub"); else if (t >= 1.3 && !E.o1) { E.o1 = 1; E.out("ug"); }
    if (t > FRESH + 0.55) { const [x, y] = scr(E, MX - 26, 100); E.T("ok", "치킨 한 마리 더?", x, y, "ga-bub"); }
  },
};
