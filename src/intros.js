// 공로상 인트로 애니메이션(3~5초). 메뉴의 intro 값으로 골라 커튼 앞에 재생한다.
// 새 인트로는 INTROS에 { label, play(host, sh) → Promise } 를 추가하면 드롭다운에 자동으로 뜬다.
import { renderSprite, SW, SH } from "./characters.js";
import { ALL } from "./joinform.js";

const W = 192, H = 108;
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => (t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t));
const mix = (c1, c2, t) => `rgb(${c1.map((v, i) => Math.round(lerp(v, c2[i], t))).join(",")})`;

function spriteCanvas(st) {
  const spr = renderSprite(st, 0, 0, false), c = document.createElement("canvas");
  c.width = SW; c.height = SH; const g = c.getContext("2d"), img = g.createImageData(SW, SH);
  for (let i = 0; i < spr.length; i++) { const v = spr[i]; if (!v) continue; img.data[i * 4] = v & 255; img.data[i * 4 + 1] = (v >>> 8) & 255; img.data[i * 4 + 2] = (v >>> 16) & 255; img.data[i * 4 + 3] = 255; }
  g.putImageData(img, 0, 0); return c;
}

function overlay(host) {
  const el = document.createElement("div");
  el.className = "intro";
  el.innerHTML = `<style>
    .intro { position: fixed; inset: 0; z-index: 9999; background: #0b0814; display: flex; align-items: center; justify-content: center; opacity: 0; transition: opacity .35s; }
    .intro.on { opacity: 1; }
    .intro canvas { width: 100vw; height: 56.25vw; max-height: 100vh; max-width: 177.8vh; image-rendering: pixelated; }
    .intro .it { position: absolute; left: 0; right: 0; top: 0; padding: 7vh 0 12vh; background: linear-gradient(#0b0814dd 55%, #0b081400); text-align: center; font-family: Galmuri14, "Apple SD Gothic Neo", sans-serif; color: #fff6dc; font-size: clamp(32px, 6vw, 96px); letter-spacing: .04em; text-shadow: 0 .08em 0 #3a2410, 0 0 .5em #ffb44a88; opacity: 0; transform: translateY(.3em); transition: opacity .6s, transform .6s; }
    .intro .it.on { opacity: 1; transform: none; }
    .intro .it small { display: block; font-size: .38em; color: #ffd84a; margin-top: .5em; letter-spacing: .2em; }
  </style><canvas width="${W}" height="${H}"></canvas><div class="it"></div>`;
  host.appendChild(el);
  requestAnimationFrame(() => el.classList.add("on"));
  return el;
}

// ── [오래, 곁에 있어 주어서] — 벤치에 나란히 앉은 둘, 나무만 사계절을 돈다 ──
function together(host, sh) {
  return new Promise((done) => {
    const el = overlay(host), cv = el.querySelector("canvas"), g = cv.getContext("2d"), tx = el.querySelector(".it");
    g.imageSmoothingEnabled = false;
    const ids = (sh?.people || []).filter((id) => ALL[id]);
    const pool = ids.length >= 2 ? ids : Object.keys(ALL).map(Number);
    const pick = ids.length >= 2 ? [ids[0], ids[1]] : [pool[3 % pool.length], pool[8 % pool.length]];
    const sp = pick.map((id) => spriteCanvas(ALL[id].style));
    // 계절: 하늘 위·아래, 잎 색, 떨어지는 것
    const S = [
      { sky: [[255, 196, 214], [255, 236, 220]], leaf: ["#ff9ec4", "#ffc4da", "#ff7fae"], fall: "#ffd0e2", ground: "#7fbf6a" }, // 봄
      { sky: [[110, 190, 255], [200, 236, 255]], leaf: ["#3f9f4a", "#5fc25a", "#2e7d3a"], fall: null, ground: "#4f9f48" },        // 여름
      { sky: [[255, 150, 90], [255, 214, 150]], leaf: ["#e0702a", "#f2a23a", "#c44a22"], fall: "#e8862e", ground: "#a8884a" },    // 가을
      { sky: [[40, 44, 90], [96, 102, 160]], leaf: ["#f4f8ff", "#d6e2f4", "#ffffff"], fall: "#ffffff", ground: "#e8eef8" },                                   // 겨울
    ];
    const blobs = []; for (let i = 0; i < 140; i++) { const a = i * 2.39996, r = Math.sqrt(i / 140) * 22; blobs.push([Math.cos(a) * r * 1.35, Math.sin(a) * r * 0.75, 5 + (i % 3) * 2, (i * 7) % 3]); }
    const parts = []; for (let i = 0; i < 60; i++) parts.push([(i * 37) % W, (i * 53) % H, 0.6 + (i % 5) * 0.2, i]);
    const TX = 142, TY = 38, T0 = performance.now(), DUR = 4600, SEASON = 3000;
    let shown = false, fin = false;
    const frame = (now) => {
      const ms = Math.min(Math.max(0, now - T0), DUR + 100000), f = Math.min(ms, SEASON) / SEASON * 3.999; // 0~4: 봄→여름→가을→겨울
      const si = Math.floor(f), k = ease((f - si) * 2 - 1), a = S[si], b = S[Math.min(3, si + 1)];
      const cur = k > 0.5 ? b : a;
      // 하늘
      const sk = g.createLinearGradient(0, 0, 0, H);
      sk.addColorStop(0, mix(a.sky[0], b.sky[0], k)); sk.addColorStop(1, mix(a.sky[1], b.sky[1], k));
      g.fillStyle = sk; g.fillRect(0, 0, W, H);
      if (si === 3) { g.fillStyle = "#fff8d0"; for (let i = 0; i < 14; i++) if ((i + Math.floor(ms / 300)) % 5) g.fillRect((i * 41) % W, (i * 17) % 40, 1, 1); }
      // 땅
      g.fillStyle = cur.ground; g.fillRect(0, 84, W, H - 84);
      g.fillStyle = "#0003"; g.fillRect(0, 84, W, 1);
      // 나무 줄기
      g.fillStyle = "#5a3a22"; g.fillRect(TX - 3, TY + 6, 7, 34); g.fillRect(TX - 9, TY + 10, 7, 3); g.fillRect(TX + 3, TY + 4, 8, 3);
      g.fillStyle = "#3e2614"; g.fillRect(TX + 2, TY + 6, 2, 34);
      // 잎(계절 바뀔 때 일부씩 갈아끼워 지는 느낌)
      for (let i = 0; i < blobs.length; i++) {
        const [bx, by, r, ci] = blobs[i], swap = (i * 0.618) % 1 < k, L = (swap ? b : a).leaf;
        if (!L) { if (si === 3 || (si === 2 && swap)) { g.fillStyle = "#ffffff"; if (by < -2) g.fillRect(Math.round(TX + bx - r / 2), Math.round(TY + by), r, 2); } continue; }
        g.fillStyle = L[ci]; g.fillRect(Math.round(TX + bx - r / 2), Math.round(TY + by - r / 2), r, r);
      }
      // 벤치
      g.fillStyle = "#7a4a26"; g.fillRect(62, 70, 52, 4); g.fillRect(62, 62, 52, 3);
      g.fillStyle = "#4a2a14"; g.fillRect(64, 74, 3, 10); g.fillRect(109, 74, 3, 10); g.fillRect(64, 65, 2, 5); g.fillRect(110, 65, 2, 5);
      if (si === 3) { g.fillStyle = "#fff"; g.fillRect(62, 61, 52, 1); }
      // 두 사람(그대로, 가끔 서로 쪽으로 살짝 기운다)
      const lean = Math.round(Math.sin(ms / 700) * 0.6 + 0.4);
      g.drawImage(sp[0], 72 + lean, 46);
      g.drawImage(sp[1], 88 - lean, 46);
      // 떨어지는 것
      const fc = cur.fall;
      if (fc) { g.fillStyle = fc; for (const [px, py, v, i] of parts) { const y = (py + ms * 0.02 * v) % H, x = (px + Math.sin(ms / 400 + i) * 4 - ms * 0.008 * v + W) % W; g.fillRect(Math.round(x), Math.round(y), si === 3 ? 1 : 2, 1); } }
      // 계절 라벨(작게 X → 화면 하단 큰 글씨로 해마다)
      // 마지막: 따뜻한 불빛 + 제목
      if (ms > SEASON) {
        const t = ease((ms - SEASON) / 700);
        g.fillStyle = `rgba(255,190,90,${0.22 * t})`; g.fillRect(0, 0, W, H);
        const LC = ["#ffd84a", "#ff6a7a", "#7fe0ff", "#9aff8a"];
        for (let i = 0; i < blobs.length; i += 6) { if (i / blobs.length > t) continue; const [bx, by] = blobs[i]; g.fillStyle = LC[(i + Math.floor(ms / 250)) % 4]; g.fillRect(Math.round(TX + bx), Math.round(TY + by), 2, 2); }
        if (!shown) { shown = true; tx.innerHTML = `${(sh?.title || "오래, 곁에 있어 주어서")}<small>2026 UPPY AWARD</small>`; tx.classList.add("on"); }
      }
      // 끝나면 마지막 장면을 그대로 고정(전구만 계속 깜빡). 다음 단계에서 closeIntro()로 걷는다.
      if (ms >= DUR && !fin) { fin = true; done(); }
      if (el.isConnected) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
}

export const INTROS = {
  together: { label: "오래, 곁에 있어 주어서 — 사계절 벤치", play: together },
};
export function closeIntro() {
  document.querySelectorAll(".intro").forEach((el) => { el.classList.remove("on"); setTimeout(() => el.remove(), 380); });
}
export const playIntro = (key, sh, host = document.body) => (INTROS[key] ? INTROS[key].play(host, sh) : Promise.resolve());
