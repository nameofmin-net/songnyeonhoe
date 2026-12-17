//  6 테팔 미니 믹서기: 올해의 말들이 컵에 쏟아져 → 위잉 → 스무디 → 모델이 마시고 "캬!"
import { VH, BAYER, SW, SH, clamp, lerp, eo, ei, bounce, NOTE, QMARK, blinkAt, walkStep, shade, mix, tools, DEF_STYLE } from "../adkit.js";
import { duckBgm } from "../audio.js";

export default {
  dur: 4.3, copy: "최종_진짜최종,\n전부 갈아 넣었습니다.",
  init(E) {
    const { W } = E; E.cx = W * 0.44; E.layers = [];
    E.words = [["야근", "#ff6a6a"], ["피드백", "#ffb84a"], ["최종_최종", "#6ad0ff"], ["급건", "#b48aff"], ["수정요청", "#7ef08a"]].map(([w, c], i) => ({ w, c, t0: 0.1 + i * 0.24, x: E.cx + [-26, 22, -10, 28, -2][i], in: false }));
    E.words.forEach((o, i) => { const el = E.T("w" + i, o.w, o.x, -10, "ga-word"); el.style.background = o.c; });
    E.at(1.45, () => E.fx.plop()); E.at(1.6, () => E.fx.buzz(1.2)); E.at(3.3, () => E.fx.slurp());
    E.at(3.5, () => { E.T("ka", "캬!", E.cx + 40, 84, "ga-bub"); E.fx.pop(); for (let k = 0; k < 10; k++) E.parts.push({ x: E.cx + 44, y: 84, vx: (Math.random() - 0.3) * 80, vy: -60 - Math.random() * 40, g: 120, l: 0.7, kind: "spark", c: "#ffe98a" }); });
  },
  draw(E, t) {
    const { W, d, cx } = E, CT = 158;
    for (let y = 0; y < CT; y++) d.R(0, y, W, 1, "#16303a");
    for (let y = 8; y < CT; y += 16) d.R(0, y, W, 1, "#1d3c47"); for (let x = 8; x < W; x += 16) d.R(x, 0, 1, CT, "#1d3c47");
    d.R(0, CT, W, 3, "#e4dccb"); d.R(0, CT + 3, W, VH, "#8a7d68");
    // 말 블록이 떨어져 컵으로
    for (const [i, o] of E.words.entries()) {
      if (o.in) continue; const k = t - o.t0; if (k < 0) continue;
      const y = -10 + 160 * k * k * 1.4, tgtY = 96;
      const x = lerp(o.x, cx, clamp((y - 20) / 76));
      if (y >= tgtY) { o.in = true; E.layers.push(o.c); E.fx.plop(); E.txt.get("w" + i)?.classList.add("gone"); continue; }
      E.T("w" + i, o.w, x, y, "ga-word");
    }
    const bl = clamp((t - 1.6) / 1.2), jx = t > 1.6 && t < 2.8 ? (Math.floor(t * 30) % 2 ? 1 : -1) : 0, X = cx + jx;
    // 컵: 아래 세이지색 몸통 + 투명 컵 + 은색 뚜껑
    const top = 98, mid = 132, bot = CT, w = 32;
    d.ell(X, bot, 20, 2, "#000", 0.3);
    const fill = Math.min(E.layers.length, 5) * 6.6;
    for (let y = mid - 1; y > mid - 1 - fill; y--) {
      const li = Math.floor((mid - 1 - y) / 6.6), base = E.layers[li] || "#fff";
      let c = base;
      if (bl > 0) { const sw = Math.sin((y * 0.5) + t * 18) * 0.5 + 0.5; c = mix(mix(base, E.layers[(li + 1) % E.layers.length] || base, sw * (1 - bl)), mix("#ff9ab0", "#ffc48a", (mid - y) / 34), bl); }
      if (t > 3.2) { const sip = clamp((t - 3.2) / 0.6) * fill * 0.5; if (y < mid - 1 - fill + sip) continue; }
      d.R(X - w / 2 + 2, y, w - 4, 1, c, 0.92);
    }
    d.R(X - w / 2, top, 1, mid - top, "#d8eef0", 0.8); d.R(X + w / 2 - 1, top, 1, mid - top, "#d8eef0", 0.8); d.R(X - w / 2 + 3, top + 3, 2, mid - top - 8, "#ffffff", 0.35);
    d.rr(X - w / 2, mid, w, bot - mid, 3, "#7fa595"); for (let y = mid + 2; y < bot - 2; y += 3) d.line(X - w / 2 + 2, y, X - w / 2 + 8, y + 5, "#6b9283");
    for (let y = mid + 2; y < bot - 2; y += 3) d.line(X + 2, y, X + 8, y + 5, "#6b9283");
    d.R(X - 2, mid + 5, 4, 2, "#e8f0ec"); d.R(X - 1, mid + 9, 2, 2, "#e8f0ec");
    // 뚜껑: 1.45초에 탁 닫힘, 마실 땐 열림
    const lidOn = t > 1.45 && t < 3.15, ly = lidOn ? top - 9 : t > 3 ? CT - 9 : top - 30 + Math.sin(t * 3) * 2, lx = lidOn ? X : t > 3 ? X - 44 : X + 26;
    d.rr(lx - w / 2 - 1, ly, w + 2, 9, 2, "#c9ccd2"); d.R(lx - w / 2, ly, w, 2, "#eceef2"); d.ringE(lx + w / 2 + 4, ly + 10, 4, 7, "#7fa595");
    if (bl > 0 && bl < 1) for (let k = 0; k < 3; k++) d.P(X - 10 + Math.random() * 20, mid - 4 - Math.random() * fill, "#ffffff", 0.8);
    // 모델: 오른쪽에서 걸어와 마신다
    if (t > 2.75) { const k = clamp((t - 2.75) / 0.45), x = lerp(W + 20, cx + 40, k); d.chr(E.model.style, x, CT, { dir: 2, flip: true, step: k < 1 ? walkStep(t) : 0, blink: blinkAt(t) || t > 3.5 }); }
  },
};
