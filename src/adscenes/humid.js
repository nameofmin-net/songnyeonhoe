//  3 코드나인 듀얼 스윙 가습기: 바싹 마른 사막 사무실 → 딸깍, 고개를 좌우로 흔들며 두 줄 미스트 → 벽·화분이 촉촉하게
import { VH, BAYER, SW, SH, clamp, lerp, eo, ei, bounce, NOTE, QMARK, blinkAt, walkStep, shade, mix, tools, DEF_STYLE } from "../adkit.js";
import { duckBgm } from "../audio.js";

export default {
  dur: 4.5, copy: "건조한 건\n회의 하나로 충분합니다.",
  init(E) {
    const { W } = E; E.DY = 134; E.hx = W * 0.5;
    E.cracks = Array.from({ length: 7 }, (_, i) => { const x0 = (i * 53.7) % W, y0 = 20 + ((i * 37) % 90); return Array.from({ length: 6 }, (_, k) => [x0 + k * 6 + ((i + k) % 3) * 3, y0 + k * 4 + ((i * k) % 4)]); });
    E.at(0.05, () => E.fx.whoosh());
    E.at(0.3, () => E.T("kk", "콜록… 목이 칼칼", W * 0.82, 56, "ga-bub")); E.at(1.3, () => E.out("kk"));
    E.at(1.1, () => { E.fx.click(); E.fx.mist(2.8); });
    E.at(3.25, () => { E.T("ok", "촉촉~", W * 0.82, 56, "ga-bub"); E.fx.chime(); });
  },
  draw(E, t) {
    const { W, d, DY, hx } = E, h = clamp((t - 1.3) / 1.8);
    for (let y = 0; y < DY; y++) d.R(0, y, W, 1, mix(mix("#c98f4e", "#e0b678", y / DY), mix("#1b3346", "#27475c", y / DY), h));
    if (h < 1) { d.disc(W * 0.86, 26, 15, "#ffcf5a", (1 - h) * 0.9); d.glow(W * 0.86, 26, 40, "#ffe08a", (1 - h) * 0.5); for (const c of E.cracks) for (let k = 1; k < c.length; k++) d.line(c[k - 1][0], c[k - 1][1], c[k][0], c[k][1], "#7a5630", (1 - h) * 0.7); }
    // 회전초가 굴러간다
    if (t < 1.4) { const x = lerp(-20, W + 20, t / 1.4), y = DY - 9 - Math.abs(Math.sin(t * 9)) * 6; d.ringE(x, y, 7, 7, "#8a6a3a"); for (let k = 0; k < 4; k++) { const a = t * 12 + k * 0.8; d.line(x - Math.cos(a) * 6, y - Math.sin(a) * 6, x + Math.cos(a) * 6, y + Math.sin(a) * 6, "#a07a44"); } }
    d.chr(E.model.style, W * 0.82, 150, { blink: blinkAt(t) || (t > 0.3 && t < 1.3 && Math.floor(t * 6) % 2) || t > 3.25 });
    d.R(0, DY, W, 4, mix("#a8743e", "#8a5a32", h)); d.R(0, DY + 4, W, VH, mix("#6a4420", "#4a2c16", h));
    // 화분: 시들었다가 일어선다
    const px = W * 0.2, droop = 1 - h, leaf = mix("#9a7a3a", "#3aa84a", h);
    d.rr(px - 7, DY - 11, 14, 11, 2, "#b8573a"); d.R(px - 8, DY - 12, 16, 2, "#c8673a");
    let lx = px, ly = DY - 12; for (let k = 0; k < 20; k++) { lx = px + droop * (k * k) / 24; ly = DY - 12 - k * (1 - droop * 0.35); d.R(lx, ly, 2, 1, leaf); }
    d.ell(lx + 2, ly, 4, 2, leaf); d.ell(px - 4 + droop * 4, DY - 22 + droop * 6, 4, 2, leaf);
    // 가습기: 받침 + U자 거치대 + 기울어진 원통(위 금색 캡에 구멍 두 개)
    const a = t > 1.1 ? Math.sin(((t - 1.1) * Math.PI * 2) / 1.6) * 0.5 : 0.35, PX = hx, PY = DY - 24;
    d.ell(hx, DY - 1, 13, 3, "#f2f2f4"); d.R(hx - 12, DY - 2, 24, 1, "#d6d6dc");
    d.line(hx - 15, PY, hx - 10, DY - 3, "#f2f2f4", 1, 2); d.line(hx + 15, PY, hx + 10, DY - 3, "#f2f2f4", 1, 2);
    E.g.save(); E.g.translate(PX, PY); E.g.rotate(a);
    d.rr(-9, -28, 18, 42, 4, "#f6f6f8"); d.R(-8, -6, 16, 18, "#dbe7ee"); d.R(-6, -4, 2, 14, "#ffffff", 0.7); d.rr(-9, -30, 18, 7, 3, "#e3c3a2"); d.R(-5, -29, 3, 2, "#3a3036"); d.R(2, -29, 3, 2, "#3a3036");
    E.g.restore(); d.R(hx - 16, PY - 1, 4, 3, "#e8e8ec"); d.R(hx + 12, PY - 1, 4, 3, "#e8e8ec");
    // 미스트 두 줄(구멍 방향으로 뿜어 오르며 퍼진다)
    if (t > 1.1 && t < E.dur + 2) for (const ox of [-3.5, 3.5]) {
      const sx = PX + ox * Math.cos(a) - -30 * Math.sin(a), sy = PY + ox * Math.sin(a) + -30 * Math.cos(a), vx = Math.sin(a) * 36, vy = -Math.cos(a) * 36;
      if (Math.random() < 0.6) E.parts.push({ x: sx, y: sy, vx: vx * (0.7 + Math.random() * 0.6) + (Math.random() - 0.5) * 14, vy: vy * (0.7 + Math.random() * 0.6) - 4, g: -8, l: 1.4, l0: 1.4, r: 1, kind: "mist" });
    }
    if (h > 0.85) ["#ff6a6a", "#ffd84a", "#6ad0ff"].forEach((c, i) => { const r = 36 - i * 3; d.arc(hx, PY - 14, r, 2, Math.PI * 1.55, Math.PI * 2, c); d.arc(hx, PY - 14, r, 2, 0, Math.PI * 0.45, c); });
  },
};
