// 공로상 인트로 애니메이션(3~5초). 메뉴의 intro 값으로 골라 커튼 앞에 재생한다.
// 새 인트로는 INTROS에 { label, play(host, sh) → Promise } 를 추가하면 드롭다운에 자동으로 뜬다.
import { renderSprite, SW, SH } from "./characters.js";
import { ALL } from "./joinform.js";

const W = 192, H = 108;
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => (t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t));
const mix = (c1, c2, t) => `rgb(${c1.map((v, i) => Math.round(lerp(v, c2[i], t))).join(",")})`;

function spriteCanvas(st, dir = 0, step = 0) {
  const spr = renderSprite(st, dir, step, false), c = document.createElement("canvas");
  c.width = SW; c.height = SH; const g = c.getContext("2d"), img = g.createImageData(SW, SH);
  for (let i = 0; i < spr.length; i++) { const v = spr[i]; if (!v) continue; img.data[i * 4] = v & 255; img.data[i * 4 + 1] = (v >>> 8) & 255; img.data[i * 4 + 2] = (v >>> 16) & 255; img.data[i * 4 + 3] = 255; }
  g.putImageData(img, 0, 0); return c;
}

function overlay(host) {
  const el = document.createElement("div");
  el.className = "intro";
  el.innerHTML = `<style>
    .intro { position: absolute; inset: 0; background: #0b0814; display: flex; align-items: center; justify-content: center; opacity: 0; transition: opacity .35s; }
    .intro.on { opacity: 1; }
    .intro canvas { width: 100%; height: 100%; object-fit: cover; image-rendering: pixelated; }
    .intro .it { position: absolute; isolation: isolate; left: 0; right: 0; top: 0; padding: 7cqh 0 12cqh; text-align: center; font-family: Galmuri14, "Apple SD Gothic Neo", sans-serif; color: #fff6dc; font-size: 7cqw; letter-spacing: .04em; text-shadow: 0 .08em 0 #3a2410, 0 0 .5em #ffb44a88; opacity: 0; transform: translateY(.3em); transition: opacity .6s, transform .6s; }
    .intro .it.on { opacity: 1; transform: none; }
    /* 딤: 화면 맨 위부터 붙어서, 끝선 없이 부드럽게 아래로 번지며 내려온다 */
    @property --dp { syntax: "<percentage>"; inherits: false; initial-value: -40%; }
    .intro .it::before { content: ""; position: absolute; left: 0; right: 0; top: -2em; bottom: 0; z-index: -1; background: linear-gradient(#0b0814dd 60%, #0b081400);
      -webkit-mask-image: linear-gradient(#000 var(--dp), #0000 calc(var(--dp) + 40%)); mask-image: linear-gradient(#000 var(--dp), #0000 calc(var(--dp) + 40%)); transition: --dp .9s ease-out; }
    .intro .it.on::before { --dp: 100%; }
    .intro .it .pj { display: block; font-size: .5em; color: #fff; margin-bottom: .45em; letter-spacing: .06em; }
    .intro .it .aw { display: inline-block; opacity: 0; transform: scale(.7); transition: opacity .5s, transform .6s cubic-bezier(.22,1.4,.36,1); }
    .intro .it.t2 .aw { opacity: 1; transform: none; }
    .intro .nm { position: absolute; transform: translate(-50%, .3em); font-family: Galmuri11, Galmuri14, "Apple SD Gothic Neo", sans-serif; color: #111; background: #fff; padding: .15em .4em; white-space: nowrap; box-shadow: .15em .15em 0 #000; opacity: 0; transition: opacity .4s, transform .4s; }
    .intro .nm.on { opacity: 1; transform: translate(-50%, 0); }
    .intro .nm.bk { transform: translate(-50%, calc(-100% - .3em)); }
    .intro .nm.bk.on { transform: translate(-50%, -100%); }
    .intro .it small { display: block; font-size: .38em; color: #ffd84a; margin-top: .5em; letter-spacing: .2em; }
  </style><canvas width="${W}" height="${H}"></canvas><div class="it"></div>`;
  host.insertBefore(el, host.querySelector(".curtain"));
  requestAnimationFrame(() => el.classList.add("on"));
  return el;
}

// ── [오래, 곁에 있어 주어서] — 프로젝트명·상 이름 → 나무가 사계절을 돈다 → 불이 켜지면 수상자가 걸어 나와 나무 앞에 선다 ──
function together(host, sh, start) {
  return new Promise((done) => {
    const el = overlay(host), cv = el.querySelector("canvas"), g = cv.getContext("2d"), tx = el.querySelector(".it");
    g.imageSmoothingEnabled = false;
    const ids = (sh?.people || []).filter((id) => ALL[id]);
    const pool = Object.keys(ALL).map(Number);
    const pick = ids.length ? ids : [pool[3 % pool.length], pool[8 % pool.length]]; // 미리보기: 아무나 둘
    // 수상자: 정면 1장 + 옆모습 걷기 4장. 왼쪽 절반은 왼쪽에서, 나머지는 오른쪽에서 걸어 들어온다
    // 캔버스는 object-fit: cover라 시상 영역이 16:9보다 좁으면 좌우가 잘린다 → 실제 보이는 폭(visW) 안에 배치
    const hr = host.getBoundingClientRect(), hw = hr.width || W, hh = hr.height || H, sc = Math.max(hw / W, hh / H);
    const visW = hw / sc, visH = hh / sc, offX = (W - visW) / 2, offY = (H - visH) / 2, use = visW - 20;
    const n = pick.length;
    // 한 줄에 서면 너무 붙을 때(간격 < 12)는 두 줄: 뒷줄(땅 위쪽)과 앞줄(아래쪽)을 엇갈려 세운다
    const rows = n > 1 && use / (n - 1) < 12 ? 2 : 1, nFront = Math.ceil(n / rows), nBack = n - nFront;
    const gap = Math.min(26, use / Math.max(1, nFront - 1 + (rows === 2 ? 0.5 : 0)));
    const wk = pick.map((id, i) => {
      const back = rows === 2 && i % 2 === 1, k = rows === 2 ? i >> 1 : i, cnt = back ? nBack : nFront;
      const x = 96 - (gap * (cnt - 1)) / 2 + k * gap;
      return { front: spriteCanvas(ALL[id].style), walk: [0, 1, 2, 3].map((s) => spriteCanvas(ALL[id].style, 2, s)),
        x: Math.round(x), y: back ? 0 : rows === 2 ? 12 : 0, back, fromL: x < 96, delay: Math.abs(x - 96) * 6, name: ALL[id].name };
    }).sort((a, b) => a.y - b.y); // 뒷줄 먼저 그린다
    // 계절: 하늘 위·아래, 잎 3톤(그늘·기본·빛), 떨어지는 것, 땅 2톤
    const S = [
      { sky: [[255, 196, 214], [255, 236, 220]], leaf: ["#c9567f", "#ff94bd", "#ffd3e4"], fall: "#ffd0e2", ground: ["#7fbf6a", "#5f9f50"] }, // 봄
      { sky: [[110, 190, 255], [200, 236, 255]], leaf: ["#2b6332", "#4a9a45", "#8ccc5c"], fall: null, ground: ["#4f9f48", "#3c8038"] },        // 여름
      { sky: [[255, 150, 90], [255, 214, 150]], leaf: ["#9a3a1c", "#dc6a28", "#f6b446"], fall: "#e8862e", ground: ["#a8884a", "#8a6c38"] },    // 가을
      { sky: [[40, 44, 90], [96, 102, 160]], leaf: ["#8c9cbc", "#d4def0", "#ffffff"], fall: "#ffffff", ground: ["#e8eef8", "#c8d2e6"] },      // 겨울
    ];
    // 0~TITLE: 첫 장면(봄)에 프로젝트명·상 이름 → 사계절 SEASON → 불빛 → WALK0부터 수상자 입장 → DUR에 마지막 장면 고정
    const GY = 84, TX = 134, TITLE = 2200, SEASON = 3000, WALK0 = TITLE + SEASON + 700 - 2000, WALKD = 1500, DUR = WALK0 + WALKD + 300 + 90 * n;
    // 이름표: 사람 발밑(캔버스 좌표 → %), 자리에 서면 나타난다
    // 사람이 많아 간격이 좁으면 이름표를 위·아래 두 줄로 엇갈려 겹치지 않게 한다
    // 두 줄이면 뒷줄 이름은 머리 위, 앞줄 이름은 발밑
    const stag = rows === 1 && gap < 17, nmSize = Math.min(2.2, (((stag || rows === 2) ? gap * 2 : gap) * sc / hw) * 100 * 0.2).toFixed(2);
    wk.forEach((w, i) => {
      const d = document.createElement("div"); d.className = "nm"; d.textContent = w.name;
      const fy = w.back ? GY + w.y - SH - 1 : GY + w.y + 3, up = w.back ? "translate(-50%, -100%)" : "";
      d.style.cssText = `left:${((w.x - offX) / visW) * 100}%;top:calc(${((fy - offY) / visH) * 100}% + ${stag && i % 2 ? 1.7 : 0}em);font-size:${nmSize}cqw${up ? `;--up:1` : ""}`;
      if (w.back) d.classList.add("bk");
      el.appendChild(d); w.el = d;
    });
    const big = `${sh?.sub ? `<span class="pj">${sh.sub}</span>` : ""}<span class="aw">${sh?.title || "오래, 곁에 있어 주어서"}</span>`;
    // 수관: 둥근 덩어리 여러 개를 겹쳐 한 번만 계산 → 픽셀마다 톤·교체 순서
    let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const clumps = [[0, 34, 15], [-13, 39, 11], [13, 39, 11], [-8, 25, 10], [8, 24, 11], [0, 17, 9], [-19, 45, 8], [19, 45, 8], [-3, 46, 10], [10, 49, 7], [-11, 50, 7]];
    const leaves = [], seen = new Set();
    for (let ci = clumps.length - 1; ci >= 0; ci--) {
      const [cx, cy, r] = clumps[ci];
      for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
        const d = Math.hypot(x, y * 1.1) + rnd() * 1.6; if (d > r) continue;
        const X = TX + cx + x, Y = cy + y, key = X * 1000 + Y; if (seen.has(key)) continue; seen.add(key);
        const lit = (-x * 0.6 - y) / r, edge = d / r;
        let tone = lit > 0.45 ? 2 : lit < -0.35 || (edge > 0.82 && y > 0) ? 0 : 1;
        if (rnd() < 0.08) tone = Math.max(0, tone - 1);
        leaves.push([X, Y, tone, rnd()]);
      }
    }
    const bulbs = leaves.filter((p, i) => i % 23 === 0 && p[2] !== 0).slice(0, 26);
    const parts = []; for (let i = 0; i < 60; i++) parts.push([(i * 37) % W, (i * 53) % H, 0.6 + (i % 5) * 0.2, i]);
    const tufts = []; for (let i = 0; i < 26; i++) tufts.push([(i * 29 + 5) % W, GY + 3 + ((i * 7) % 18)]);
    let fin = false, T0 = Infinity; // start가 끝나야 시계가 돈다(그 전엔 첫 장면에 멈춤)
    Promise.resolve(start).then(() => { T0 = performance.now(); });
    const frame = (now) => {
      const ms = Math.min(Math.max(0, now - T0), DUR + 100000), f = Math.min(Math.max(0, ms - TITLE), SEASON) / SEASON * 3.999;
      // 첫 장면: 커튼이 열리면 바로 제목, TITLE 0.4초 전에 걷힌다
      if (ms > 0 && now >= T0 && !tx.dataset.s) { tx.dataset.s = "1"; tx.className = "it"; tx.innerHTML = big; requestAnimationFrame(() => tx.classList.add("on")); }
      // 프로젝트명 먼저 → 0.9초 뒤 상 이름
      if (ms > 900 && tx.dataset.s === "1") { tx.dataset.s = "2"; tx.classList.add("t2"); }
      const si = Math.floor(f), k = ease((f - si) * 2 - 1), a = S[si], b = S[Math.min(3, si + 1)];
      const cur = k > 0.5 ? b : a;
      // 하늘
      const sk = g.createLinearGradient(0, 0, 0, GY);
      sk.addColorStop(0, mix(a.sky[0], b.sky[0], k)); sk.addColorStop(1, mix(a.sky[1], b.sky[1], k));
      g.fillStyle = sk; g.fillRect(0, 0, W, H);
      if (si === 3) { g.fillStyle = "#fff8d0"; for (let i = 0; i < 14; i++) if ((i + Math.floor(ms / 300)) % 5) g.fillRect((i * 41) % W, (i * 17) % 40, 1, 1); }
      // 땅(잔디 결)
      g.fillStyle = cur.ground[0]; g.fillRect(0, GY, W, H - GY);
      g.fillStyle = cur.ground[1]; g.fillRect(0, GY, W, 1); for (const [x, y] of tufts) { g.fillRect(x, y, 1, 1); g.fillRect(x + 2, y, 1, 1); g.fillRect(x + 1, y - 1, 1, 1); }
      // 나무 그림자 + 줄기(땅에서 올라와 뿌리가 퍼짐)
      g.fillStyle = "#0002"; g.fillRect(TX - 22, GY + 1, 44, 2); g.fillRect(TX - 15, GY + 3, 30, 1);
      g.fillStyle = "#5e3c22"; g.fillRect(TX - 3, 46, 7, GY - 46); g.fillRect(TX - 5, GY - 4, 11, 4); g.fillRect(TX - 7, GY - 1, 15, 1);
      g.fillRect(TX - 9, 48, 7, 2); g.fillRect(TX - 10, 46, 2, 3); g.fillRect(TX + 4, 44, 7, 2); g.fillRect(TX + 10, 42, 2, 3);
      g.fillStyle = "#3e2614"; g.fillRect(TX + 2, 46, 2, GY - 46); g.fillRect(TX + 4, GY - 3, 2, 3);
      g.fillStyle = "#7a5232"; g.fillRect(TX - 2, 52, 1, 6); g.fillRect(TX - 1, 66, 1, 5);
      // 잎: 픽셀마다 교체 순서가 달라 계절이 번지듯 바뀐다
      for (const [x, y, t, r] of leaves) { g.fillStyle = (r < k ? b : a).leaf[t]; g.fillRect(x, y, 1, 1); }
      // 수상자: 불이 켜진 뒤 양옆에서 걸어 나와 나란히 선다(선 뒤엔 가끔 폴짝)
      for (const w of wk) {
        const r = Math.min(1, Math.max(0, (ms - WALK0 - w.delay) / WALKD)); if (r <= 0) continue;
        const sx = w.fromL ? offX - SW - 4 : W - offX + 4, x = Math.round(lerp(sx, w.x, 1 - (1 - r) ** 2));
        g.fillStyle = "#0003"; g.fillRect(x - 7, GY + w.y, 14, 2);
        if (r < 1) {
          const st = Math.floor(ms / 110) % 4, im = w.walk[st];
          if (w.fromL) g.drawImage(im, x - SW / 2, GY + w.y - SH + 1 - (st % 2));
          else { g.save(); g.scale(-1, 1); g.drawImage(im, -x - SW / 2, GY + w.y - SH + 1 - (st % 2)); g.restore(); }
        } else {
          const hop = ms > WALK0 + WALKD + 500 && Math.floor(ms / 260 + w.x) % 6 === 0 ? 1 : 0;
          g.drawImage(w.front, x - SW / 2, GY + w.y - SH + 1 - hop);
          if (!w.el.classList.contains("on")) w.el.classList.add("on");
        }
      }
      // 떨어지는 것
      const fc = cur.fall;
      if (fc) { g.fillStyle = fc; for (const [px, py, v, i] of parts) { const y = (py + ms * 0.02 * v) % H, x = (px + Math.sin(ms / 400 + i) * 4 - ms * 0.008 * v + W) % W; g.fillRect(Math.round(x), Math.round(y), si === 3 ? 1 : 2, 1); } }
      // 마지막: 따뜻한 불빛 + 전구 + 제목
      if (ms > TITLE + SEASON) {
        const t = ease((ms - TITLE - SEASON) / 700);
        g.fillStyle = `rgba(255,190,90,${0.22 * t})`; g.fillRect(0, 0, W, H);
        const LC = ["#ffd84a", "#ff6a7a", "#7fe0ff", "#9aff8a"];
        bulbs.forEach(([x, y], i) => { if (i / bulbs.length > t) return; g.fillStyle = LC[(i + Math.floor(ms / 250)) % 4]; g.fillRect(x, y, 2, 2); });
      }
      // 끝나면 마지막 장면을 그대로 고정(전구만 계속 깜빡). 다음 단계에서 closeIntro()로 걷는다.
      if (ms >= DUR && !fin) { fin = true; done(); }
      if (el.isConnected) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
}

export const INTROS = {
  together: { label: "오래, 곁에 있어 주어서 — 사계절 나무", play: together },
};
export function closeIntro() {
  document.querySelectorAll(".intro").forEach((el) => { el.classList.remove("on"); setTimeout(() => el.remove(), 380); });
}
export const playIntro = (key, sh, start, host = document.querySelector("#show")) => (INTROS[key] ? INTROS[key].play(host, sh, start) : Promise.resolve());
