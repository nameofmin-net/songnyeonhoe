//  8 소니 노캔 헤드폰: 말풍선 폭탄 → 헤드폰을 쓰는 순간 전부 터지고 소리가 뚝 → 잔잔한 음악만
import { VH, BAYER, SW, SH, clamp, lerp, eo, ei, bounce, NOTE, QMARK, blinkAt, walkStep, shade, mix, tools, DEF_STYLE } from "../adkit.js";
import { duckBgm } from "../audio.js";

export default {
  dur: 4.4, copy: "\"잠깐 통화돼요?\"\n이제 안 들립니다.",
  init(E) {
    const { W } = E, B = [["이거 오늘까지 가능?", 0.2, 0.2], ["잠깐 통화돼요?", 0.8, 0.17], ["☎ 따르릉", 0.13, 0.48], ["회의 5분 전!", 0.86, 0.45], ["급한 건데요…", 0.22, 0.76], ["수정 하나만…", 0.79, 0.74], ["메일 보셨어요?", 0.5, 0.1], ["타닥타닥타닥", 0.66, 0.9]];
    E.bubs = B.map(([s, x, y], i) => ({ s, x: x * W, y: y * VH, t: 0.1 + i * 0.2 }));
    E.bubs.forEach((b, i) => E.at(b.t, () => { E.T("b" + i, b.s, b.x, b.y, "ga-bub"); E.shake = 0.8; i === 2 ? E.fx.ring() : E.fx.chat(); }));
    E.at(0.1, () => E.fx.typing(1.8)); E.at(1.0, () => E.fx.ring());
    E.at(1.85, () => E.fx.whoosh());
    E.at(2.15, () => { E.fx.pop(); E.bedDuck(true); E.bubs.forEach((_, i) => E.txt.get("b" + i)?.classList.add("pop")); });
    E.at(2.7, () => E.fx.calm());
    E.at(E.dur, () => E.bedDuck(false));
  },
  draw(E, t) {
    const { W, d } = E, cx = W / 2, feet = 176, s = 3, calm = clamp((t - 2.15) / 0.5);
    for (let y = 0; y < 118; y++) d.R(0, y, W, 1, "#20233f");
    for (let x = 6; x < W; x += 44) { d.R(x, 14, 32, 40, "#2c3160"); d.R(x + 15, 14, 2, 40, "#20233f"); }
    for (let y = 118; y < VH; y++) d.R(0, y, W, 1, "#2a2c48");
    for (const x of [W * 0.12, W * 0.32, W * 0.68, W * 0.88]) { d.R(x - 18, 108, 36, 3, "#5a4030"); d.rr(x - 9, 92, 18, 14, 1, "#15151c"); d.R(x - 7, 94, 14, 10, t < 2.15 ? (Math.floor(t * 6 + x) % 2 ? "#ff5a5a" : "#3a6bff") : "#2b4a8c"); }
    const shake = t < 2.15 && t > 0.3 ? (Math.floor(t * 18) % 2 ? 1 : -1) : 0;
    d.chr(E.model.style, cx + shake, feet, { s, blink: blinkAt(t) || t > 2.4 });
    const headTop = feet - (SH - 1) * s, eyeY = feet - (SH - 9) * s;
    if (t > 0.8 && t < 2.15) { const k = (t * 1.5) % 1; d.R(cx + 20, headTop + 10 + k * 8, 3, 4, "#7ac8ff", 1 - k); }
    // 헤드폰
    if (t > 1.85) {
      const k = eo((t - 1.85) / 0.3), dy = (1 - k) * -70;
      d.arc(cx, eyeY - 6 + dy, 24, 4, Math.PI * 1.5, Math.PI * 2, "#1c1c22"); d.arc(cx, eyeY - 6 + dy, 24, 4, 0, Math.PI * 0.5, "#1c1c22");
      for (const sd of [-1, 1]) { d.rr(cx + sd * 23 - 6, eyeY - 6 + dy, 12, 17, 5, "#1c1c22"); d.rr(cx + sd * 23 - 4, eyeY - 3 + dy, 8, 11, 3, "#3a3a44"); }
    }
    if (calm > 0) { d.R(0, 0, W, VH, "#1a2a6a", calm * 0.35); if (t > 2.6) for (let k = 0; k < 4; k++) { const ph = ((t - 2.6) * 0.35 + k / 4) % 1; d.bmp(NOTE, cx - 60 + k * 36 + Math.sin(t + k) * 5, 110 - ph * 90, 2, "#cfe0ff", Math.sin(Math.PI * ph)); } }
  },
};
