//  이름을 모르는 선물: 상자에서 반짝
import { VH, BAYER, SW, SH, clamp, lerp, eo, ei, bounce, NOTE, QMARK, blinkAt, walkStep, shade, mix, tools, DEF_STYLE } from "../adkit.js";
import { duckBgm } from "../audio.js";

export default {
  dur: 3.0, copy: "올해 수고한 당신에게,\n딱 맞는 선물.",
  init(E) { E.at(1.2, () => { E.fx.pop(); for (let k = 0; k < 24; k++) E.parts.push({ x: E.W / 2, y: 100, vx: (Math.random() - 0.5) * 160, vy: -80 - Math.random() * 80, g: 160, l: 1, s: 2, c: ["#ffd84a", "#ff5a7a", "#7af0ff"][k % 3] }); }); },
  draw(E, t) { const { W, d } = E, cx = W / 2, j = t < 1.2 ? Math.sin(t * 30) * t : 0; for (let y = 0; y < VH; y++) d.R(0, y, W, 1, "#14102a"); d.glow(cx, 110, 70, "#ffd84a", t > 1.2 ? 0.5 : 0.2, 50); d.chr(E.model.style, cx - 50, 160, { blink: blinkAt(t) }); d.rr(cx - 16 + j, 120, 32, 30, 2, "#e0203a"); d.R(cx - 3 + j, 120, 6, 30, "#5aa0f0"); if (t < 1.2) d.R(cx - 18 + j, 114, 36, 8, "#b81a46"); },
};
