// 📺 LUCKY DRAW 상품 광고 + ⭐ 특별 보상 미스터리 박스
//   한 개씩 열면 선물 카드가 선 뒤 약 7초짜리 픽셀 광고가 무대를 덮는다(상품마다 다른 장면 → 실제 사진 + 카피 + "※ 실제 상품이 더 좋습니다").
//   모델은 지금 광장에 있는 사람 중 한 명(main.js가 lastAt으로 골라서 화면마다 같은 사람).
//   const ads = createGiftAds(showEl)
//   await ads.play({ n, name, photo }, { model: { name, style }, crowd: [style…], race: { name, n } })  → 끝까지 봤으면 true (덮은 채로 멈춤 → ads.hide())
//   ads.mystery(special, { instant })  — 미스터리 박스 장면(계속 떠 있음)
//   await ads.openMystery(special, ctx, { burst() {} })  — 박스가 깨지며 열리고 → 특별 광고 → 마지막 카드(계속 떠 있음)
//   ads.final(special) — 마지막 카드 바로 보여 주기(새로고침했을 때)
//   ads.stop() — 다 지우기
import { adfx, duckBgm, adbed } from "./audio.js";

import { VH, BAYER, clamp, lerp, eo, ei, bounce, DEF_STYLE, NOTE, QMARK, tools, shade, mix, prodImg } from "./adkit.js";
import { SCENES } from "./adscenes/index.js";

// ---------- 상품 → 장면 (이름으로 먼저 찾고, 못 찾으면 엑셀 번호) ----------
const BY_NAME = [[/아이패드|ipad/i, "ipad"], [/갤럭시|galaxy/i, "galaxy"], [/애플\s*워치|apple\s*watch|워치\s*se/i, "watch"], [/스피커|하만|speaker/i, "speaker"], [/퀘스트|quest|vr/i, "vr"], [/라벨|프린터|미니츄/i, "label"],
  [/춘식|쿠션|노랑별/i, "star"], [/믹서|테팔|블렌더/i, "mixer"], [/무드등|루메나|램프|조명/i, "lamp"], [/헤드폰|소니|노이즈|노캔/i, "phones"], [/생과방|전통차|찻|차\s*세트|티\s*세트/i, "tea"], [/음식물|처리기|블루벤트/i, "food"], [/가습기|코드나인/i, "humid"], [/워치|시계/i, "watch"]];
// 엑셀 v2(12/17) 번호
const BY_NUM = { 1: "label", 2: "galaxy", 3: "humid", 4: "lamp", 5: "vr", 6: "tea", 7: "phones", 8: "mixer", 9: "watch", 10: "star", 11: "speaker", 12: "food" };
export function sceneFor(g) { for (const [re, k] of BY_NAME) if (re.test(g?.name || "")) return k; return BY_NUM[g?.n] || "gift"; }

const CSS = `
#show .ga { position: absolute; inset: 0; display: none; overflow: hidden; background: #05040c; opacity: 1; transition: opacity .4s; container-type: size; }
#show .ga.on { display: block; animation: gaShow .35s ease-out; }
@keyframes gaShow { from { opacity: 0; } }
#show .ga.hide { opacity: 0; }
#show.ga-on .gm-plate, #show.ga-on .gm-tag { visibility: hidden; }
#show .ga-cv { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; }
#show .ga-l { position: absolute; inset: 0; pointer-events: none; }
#show .ga-t { position: absolute; transform: translate(-50%, -50%); white-space: nowrap; line-height: 1.15; text-align: center; color: #fff; transition: opacity .3s, transform .3s; }
#show .ga-t.out { opacity: 0; }
#show .ga-badge { position: absolute; left: 2.2cqw; top: 3.4cqh; display: flex; gap: .8cqw; align-items: center; font-size: 2cqw; color: #fff; text-shadow: .25cqw .25cqw 0 #000; z-index: 2; background: #0b0a1ab3; padding: .5cqh 1cqw .5cqh .5cqw; }
#show .ga-badge b { background: #ffd84a; color: #1c1624; padding: .5cqh .8cqw .6cqh; font-weight: normal; box-shadow: .3cqw .3cqw 0 #0008; }
#show .ga-model { position: absolute; left: 2.2cqw; bottom: 3.6cqh; font-size: 2.1cqw; color: #fff; text-shadow: .25cqw .25cqw 0 #000, 0 0 1cqw #000; z-index: 2; transition: opacity .3s; background: #0b0a1ab3; padding: .5cqh 1cqw .6cqh; }
#show .ga-model u { text-decoration: none; color: #ffd84a; }
#show .ga-bub { background: #fffaf0; color: #1c1624; padding: .9cqh 1.2cqw 1cqh; font-size: 2.5cqw; box-shadow: 0 0 0 .25cqw #1c1624, .4cqw .4cqw 0 #0008; animation: gaIn .25s cubic-bezier(.3,1.6,.5,1) both; }
#show .ga-bub.pop { animation: gaPop .25s ease-in forwards; }
#show .ga-cap { font-size: 2.6cqw; color: #e8e2ff; text-shadow: .25cqw .25cqw 0 #000; animation: gaIn .3s ease-out both; }
#show .ga-chip { font-size: 2.1cqw; padding: .6cqh 1cqw .7cqh; background: #0029d2; color: #fff; box-shadow: .3cqw .3cqw 0 #000a; animation: gaIn .25s ease-out both; }
#show .ga-lbl { font-size: 1.9cqw; padding: .5cqh .7cqw .6cqh; background: #fff; color: #1c1624; box-shadow: 0 0 0 .18cqw #1c1624, .25cqw .25cqw 0 #0006; }
#show .ga-word { font-size: 2.3cqw; padding: .5cqh .8cqw .6cqh; color: #1c1624; box-shadow: 0 0 0 .2cqw #1c1624, .3cqw .3cqw 0 #0007; }
#show .ga-word.gone { opacity: 0; transform: translate(-50%, -20%) scale(.3); transition: opacity .25s, transform .25s; }
#show .ga-clk { font-size: 5.6cqw; color: #ff4a3a; letter-spacing: -.1cqw; }
#show .ga-wsm { font-size: 1.7cqw; color: #c9d2e0; }
#show .ga-wnum { font-size: 4.6cqw; color: #a6ff3a; }
#show .ga-wok { font-size: 1.8cqw; color: #a6ff3a; animation: gaIn .3s cubic-bezier(.3,1.6,.5,1) both; }
#show .ga-pts { font-size: 3cqw; color: #7af0ff; text-shadow: .3cqw .3cqw 0 #0029d2; animation: gaUp .8s ease-out forwards; }
#show .ga-z { font-size: 3cqw; color: #cfe0ff; text-shadow: .25cqw .25cqw 0 #0029d2; animation: gaZ 1.6s ease-out forwards; }
#show .ga-date { font-size: 2.1cqw; color: #d9dde6; }
#show .ga-yr { font-size: 5.4cqw; color: #ffd84a; text-shadow: .35cqw .35cqw 0 #0029d2, 0 0 2cqw #ffb800; animation: gaIn .35s cubic-bezier(.3,1.8,.5,1) both; }
#show .ga-live { font-size: 2cqw; color: #fff; background: #e0203a; padding: .5cqh .9cqw .6cqh; }
#show .ga-hname { font-size: 3.1cqw; color: #fff; letter-spacing: .1cqw; text-shadow: .3cqw .3cqw 0 #000, 0 0 1.5cqw #000; animation: gaCopy .45s .15s ease-out both; }
#show .ga-hname::after { content: ""; position: absolute; left: 10%; right: 10%; bottom: -1.2cqh; height: .5cqh; background: #ffd84a; box-shadow: 0 0 1cqw #ffd84a; }
#show .ga-hchip { font-size: 1.7cqw; padding: .4cqh .8cqw .5cqh; background: #ffd84a; color: #1c1624; animation: gaCopy .45s ease-out both; }
#show .ga-dim { position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 50%, #0b0a1acc 0, #05040cf2 75%); opacity: 0; transition: opacity .45s; }
#show .ga.outro .ga-dim { opacity: 1; }
#show .ga.outro .ga-model, #show .ga.hero .ga-model { opacity: 0; }
#show .ga-ph { position: absolute; left: 29%; top: 50%; width: 50cqh; height: 50cqh; transform: translate(-50%, -50%); background: #fff; box-shadow: 0 0 0 .8cqh #fff, 1cqw 1cqw 0 #0009; animation: gaPh .6s cubic-bezier(.25,1.4,.45,1) both; }
#show .ga-ph img { width: 100%; height: 100%; object-fit: contain; display: block; }
#show .ga-ph.px { background: #12102a; box-shadow: 0 0 0 .8cqh #ffd84a, 1cqw 1cqw 0 #0009; }
#show .ga-ph.px img { image-rendering: pixelated; }
#show .ga-copy { position: absolute; left: 67%; top: 44%; width: 52cqw; transform: translate(-50%, -50%); text-align: center; font-size: 4.6cqw; line-height: 1.3; color: #ffd84a; white-space: pre-line; word-break: keep-all; text-shadow: .4cqw .4cqw 0 #0029d2, 0 0 2cqw #000; animation: gaCopy .5s .25s ease-out both; }
#show .ga-nm { position: absolute; left: 66%; top: 64%; transform: translate(-50%, -50%); font-size: 2.2cqw; color: #fff; white-space: nowrap; text-shadow: .25cqw .25cqw 0 #000; animation: gaCopy .5s .45s ease-out both; }
#show .ga-nm b { display: inline-block; font-weight: normal; background: #ffd84a; color: #1c1624; padding: .2cqh .6cqw .3cqh; margin-right: .8cqw; }
#show .ga.nophoto .ga-copy, #show .ga.nophoto .ga-nm { left: 50%; }
#show .ga-stamp { position: absolute; right: 4cqw; bottom: 7cqh; padding: .8cqh 1.2cqw 1cqh; border: .35cqw solid #ff5a6a; color: #ff5a6a; font-size: 2cqw; transform: rotate(-7deg); background: #1c0a14cc; animation: gaStamp .35s 1.05s cubic-bezier(.3,1.5,.5,1) both; }
#show .ga-flash { position: absolute; inset: 0; background: #fff; animation: gaFlash .7s ease-out forwards; pointer-events: none; }
#show .ga-mchip { left: 50%; top: 9%; font-size: 2.3cqw; padding: .7cqh 1.2cqw .8cqh; background: #ffd84a; color: #1c1624; box-shadow: .3cqw .3cqw 0 #000a; }
#show .ga-mtitle { left: 50%; top: 22%; font-size: 7cqw; color: #ffd84a; letter-spacing: .3cqw; text-shadow: .5cqw .5cqw 0 #5a1ea8, 0 0 3cqw #b060ff; animation: gaIn .5s .2s cubic-bezier(.3,1.6,.5,1) both; }
#show .ga-msub { left: 50%; top: 92%; font-size: 2.4cqw; color: #e6dcff; text-shadow: .25cqw .25cqw 0 #000; animation: gaIn .5s .6s ease-out both; }
#show .ga-fin { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2.4cqh; animation: gaCopy .6s ease-out both; }
#show .ga-fin .ga-mchip { position: static; transform: none; }
#show .ga-fin .ga-ph { position: relative; left: auto; top: auto; transform: none; width: 46cqh; height: 46cqh; }
#show .ga-fin .fn { font-size: 5.6cqw; color: #ffd84a; text-shadow: .45cqw .45cqw 0 #0029d2, 0 0 2cqw #000; text-align: center; word-break: keep-all; }
#show .ga-fin .fs { font-size: 2.4cqw; color: #fff; text-shadow: .25cqw .25cqw 0 #000; }
@keyframes gaIn { from { opacity: 0; transform: translate(-50%, -50%) scale(.4); } }
@keyframes gaPop { to { opacity: 0; transform: translate(-50%, -50%) scale(1.5); } }
@keyframes gaUp { 0% { opacity: 0; transform: translate(-50%, -30%); } 20% { opacity: 1; } 100% { opacity: 0; transform: translate(-50%, -160%); } }
@keyframes gaZ { 0% { opacity: 0; transform: translate(-50%, 0) scale(.5); } 25% { opacity: 1; } 100% { opacity: 0; transform: translate(10%, -260%) scale(1.3); } }
@keyframes gaPh { from { opacity: 0; transform: translate(-50%, -50%) scale(.2) rotate(-10deg); } }
@keyframes gaCopy { from { opacity: 0; transform: translate(-50%, -30%); } }
@keyframes gaStamp { from { opacity: 0; transform: rotate(-7deg) scale(2.4); } }
@keyframes gaFlash { from { opacity: 1; } to { opacity: 0; } }
#show .ga-fin .ga-ph { animation: none; }
`;

export function createGiftAds(host) {
  if (!document.getElementById("ga-css")) { const s = document.createElement("style"); s.id = "ga-css"; s.textContent = CSS; document.head.appendChild(s); }
  const root = document.createElement("div"); root.className = "ga";
  root.innerHTML = `<canvas class="ga-cv"></canvas><div class="ga-l"></div><div class="ga-dim"></div><div class="ga-o"></div>`;
  host.insertBefore(root, host.querySelector(".sh-sweep") || null);
  const cv = root.querySelector(".ga-cv"), layer = root.querySelector(".ga-l"), outL = root.querySelector(".ga-o"), g = cv.getContext("2d");
  const buf = document.createElement("canvas"), bg = buf.getContext("2d"); // 장면은 여기에 그리고 카메라(E.cam)로 확대해 화면에 옮긴다
  let run = 0, raf = 0, E = null;
  const now = () => performance.now() / 1000;

  function size() { const r = host.getBoundingClientRect(), a = r.width && r.height ? r.width / r.height : 16 / 9; const W = Math.max(240, Math.min(420, Math.round(VH * a))) & ~1; cv.width = W; cv.height = VH; g.imageSmoothingEnabled = false; buf.width = W; buf.height = VH; bg.imageSmoothingEnabled = false; return W; }
  function env(ctx = {}, useBuf = false) {
    const W = size(), txt = new Map(), G = useBuf ? bg : g;
    const e = {
      g: G, W, cx: W / 2, txt, parts: [], ev: [], shake: 0, tt: 0, fx: adfx, d: tools(G, W), buf: useBuf,
      cam: { z: 1, x: W / 2, y: VH / 2 }, // 장면이 정하는 카메라: z배 확대, (x, y)가 화면 가운데로(1~1.3 정도 권장)
      bedDuck: (on) => adbed.duck(on), // 광고 음악만 잠깐 끄기(정적 연출)
      model: ctx.model?.style ? ctx.model : { name: ctx.model?.name || "", style: DEF_STYLE }, crowd: (ctx.crowd || []).filter(Boolean), race: ctx.race || null, snapshot: ctx.snapshot,
      at(t, fn) { e.ev.push([t, fn]); },
      T(k, s, x, y, cls = "") { let el = txt.get(k); if (!el) { el = document.createElement("div"); layer.appendChild(el); txt.set(k, el); el.className = "ga-t " + cls; } if (el.textContent !== s) el.textContent = s; el.style.left = ((x / W) * 100).toFixed(2) + "%"; el.style.top = ((y / VH) * 100).toFixed(2) + "%"; return el; },
      out(k) { const el = txt.get(k); if (!el) return; el.classList.add("out"); txt.delete(k); setTimeout(() => el.remove(), 350); },
    };
    while (e.crowd.length < 6) e.crowd.push(e.crowd.length ? e.crowd[e.crowd.length % Math.max(1, e.crowd.length)] : DEF_STYLE);
    return e;
  }
  function clear() { layer.innerHTML = ""; outL.innerHTML = ""; root.classList.remove("outro", "nophoto", "hide", "hero"); }
  function show() { root.classList.add("on"); root.classList.remove("hide"); host.classList.add("ga-on"); }
  function frame(E, sc, t, dt, drawFn) {
    for (const ev of E.ev) if (!ev[2] && t >= ev[0]) { ev[2] = 1; ev[1](); }
    const G = E.g; G.setTransform(1, 0, 0, 1, 0, 0); G.clearRect(0, 0, E.W, VH);
    E.shake = Math.max(0, E.shake - dt * 10);
    if (!E.buf && E.shake > 0) G.translate(Math.round((Math.random() - 0.5) * E.shake * 2), Math.round((Math.random() - 0.5) * E.shake * 2));
    (drawFn || sc.draw)(E, t);
    E.parts = E.parts.filter((p) => (p.l -= dt) > 0);
    for (const p of E.parts) {
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.g || 0) * dt; const a = Math.min(1, p.l * 2.5);
      if (p.kind === "mist") { p.vx *= 0.97; p.vy *= 0.97; E.d.disc(p.x, p.y, Math.round(p.r + (1 - p.l / p.l0) * 6), "#ffffff", a * 0.11); } else if (p.kind === "note") E.d.bmp(NOTE, p.x, p.y, 1, p.c, a); else if (p.kind === "spark") E.d.sparkle(p.x, p.y, 2, p.c, a); else E.d.R(p.x, p.y, p.s || 1, p.s || 1, p.c, a);
    }
    if (E.buf) {
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, E.W, VH);
      if (E.shake > 0) g.translate(Math.round((Math.random() - 0.5) * E.shake * 2), Math.round((Math.random() - 0.5) * E.shake * 2));
      const c = E.cam, z = Math.max(1, c.z || 1) * (E.shake > 0 ? 1 + (E.shake * 2 + 2) / VH : 1); // 흔들릴 땐 살짝 키워 가장자리 빈틈을 덮는다
      if (z > 1.001) { const hw = E.W / 2 / z, hh = VH / 2 / z, x = clamp(c.x, hw, E.W - hw), y = clamp(c.y, hh, VH - hh); g.translate(E.W / 2, VH / 2); g.scale(z, z); g.translate(-x, -y); }
      g.drawImage(buf, 0, 0);
    }
  }
  // 📸 CF 상품 컷: 장면이 끝나면 실제 상품 스프라이트가 조명 아래로 떠오르고, 빛이 한 번 훑고, 이름 자막이 뜬다(아웃트로 동안 그대로 뒤에 깔림)
  function hero(E, t, key, sc) {
    const { d, W } = E, G = E.g, cx = W / 2, FY = 132, P = prodImg(key, "h"), col = sc.tint || "#2a2050";
    E.cam = { z: 1, x: cx, y: VH / 2 };
    for (let y = 0; y < VH; y++) d.R(0, y, W, 1, mix(col, "#05040c", clamp(Math.abs(y - 84) / 110)));
    for (let i = 0; i < 8; i++) { const a = t * 0.3 + (i * Math.PI) / 4; d.poly([[cx, 88], [cx + Math.cos(a) * 340, 88 + Math.sin(a) * 340], [cx + Math.cos(a + 0.13) * 340, 88 + Math.sin(a + 0.13) * 340]], "#ffffff", 0.045); }
    d.glow(cx, 84, 110, mix(col, "#ffffff", 0.45), 0.4, 76);
    d.ell(cx, FY + 3, Math.round(W * 0.3), 8, mix(col, "#ffffff", 0.18), 0.55); d.ell(cx, FY + 3, Math.round(W * 0.2), 5, mix(col, "#ffffff", 0.3), 0.4);
    if (!P) return;
    const s = Math.max(1, Math.floor(Math.min(100 / P.h, (W * 0.62) / P.w))), k = eo(t / 0.45), by = FY + (1 - k) * 36 + Math.round(Math.sin(t * 2.2) * 1.5);
    // 바닥 반사(뒤집어 흐리게)
    G.save(); G.beginPath(); G.rect(0, FY + 1, W, 26); G.clip(); G.translate(0, (FY + 1) * 2); G.scale(1, -1); d.prod(key, cx, by, { size: "h", s, a: k * 0.16 }); G.restore();
    d.prod(key, cx, by, { size: "h", s, a: k });
    if (t > 0.55 && t < 1.15) d.shine(key, cx, by, (t - 0.55) / 0.6, { size: "h", s, bw: 9 });
    for (let i = 0; i < 9; i++) { const ph = (t * 0.9 + i * 0.37) % 1, x = cx + Math.cos(i * 2.4) * (P.w * s * 0.5 + 14 + (i % 3) * 8), y = by - P.h * s * (0.15 + ((i * 0.29) % 0.8)); d.sparkle(x, y, Math.round(Math.sin(Math.PI * ph) * 3), "#ffffff", Math.sin(Math.PI * ph)); }
    d.vignette(0.55);
  }
  // 장면 하나를 돌린다: 장면(dur) → 아웃트로(카피·실제 사진·도장). hold면 아웃트로 뒤에도 그대로 둔다
  function playScene(key, gift, ctx, opts = {}) {
    const my = ++run, sc = SCENES[key] || SCENES.gift; cancelAnimationFrame(raf);
    if (!opts.keep) clear();
    E = env(ctx, true); E.dur = sc.dur; E.tt = 0; E.key = key; show();
    layer.insertAdjacentHTML("beforeend", `<div class="ga-badge"><b>AD</b>${opts.special ? "SPECIAL REWARD" : gift.n ? `잠깐 광고 · ${gift.n}번 선물` : "잠깐 광고"}</div>` + (E.model.name ? `<div class="ga-model">모델 <u>${esc(E.model.name)}</u></div>` : ""));
    sc.init?.(E);
    const OUT = opts.outro ?? 2.8, HERO = sc.hero === false || !prodImg(key, "h") ? 0 : 1.7, D = sc.dur, t0 = now(); let last = t0;
    duckBgm(true); adbed.play(sc.bed || "pop", D + HERO + OUT + 0.3); // 광고 동안 시상식 BGM은 내리고 CF 음악
    const heroDraw = (E2, t) => hero(E2, t - D, key, sc);
    return new Promise((res) => {
      const step = () => {
        if (my !== run) { adbed.stop(); return res(false); }
        const n = now(), t = n - t0, dt = Math.min(0.05, n - last); last = n; E.tt = t;
        if (HERO && t >= D && !E.heroOn) { E.heroOn = true; root.classList.add("hero"); E.parts = []; layer.querySelectorAll(".ga-t").forEach((el) => el.classList.add("out")); E.txt.clear(); adfx.whoosh(); setTimeout(() => my === run && adfx.jingle(), 600); E.T("hc", (opts.special ? "SPECIAL REWARD" : "LUCKY DRAW") + (gift.n ? ` · ${gift.n}번` : ""), E.W / 2, 148, "ga-hchip"); E.T("hn", gift.name || "", E.W / 2, 164, "ga-hname"); }
        frame(E, sc, Math.min(t, D + HERO + OUT + 0.4), dt, HERO && t >= D ? heroDraw : null);
        if (t >= D + HERO && !E.outro) { E.outro = true; E.out("hc"); E.out("hn"); outro(gift, sc, opts); ctx.onOutro?.(); }
        if (t >= D + HERO + OUT) return res(true);
        raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    });
  }
  function outro(gift, sc, opts) {
    root.classList.add("outro"); root.classList.toggle("nophoto", !gift.photo && !gift.pixel);
    const src = gift.photo || gift.pixel || "";
    outL.innerHTML = (src ? `<div class="ga-ph${gift.photo ? "" : " px"}"><img alt="" src="${src}"></div>` : "") +
      `<div class="ga-copy" style="font-size:${Math.min(4.6, 44 / Math.max(...sc.copy.split("\n").map((l) => [...l].length))).toFixed(2)}cqw">${esc(sc.copy)}</div><div class="ga-nm">${gift.n ? `<b>${gift.n}번</b>` : opts.special ? "<b>★</b>" : ""}${esc(gift.name || "")}</div><div class="ga-stamp">※ 실제 상품이 더 좋습니다</div>`;
    adfx.coins();
  }
  // 픽셀 아이패드(사진이 없을 때 마지막 카드용)
  function ipadPixel() {
    const c = document.createElement("canvas"); c.width = 64; c.height = 64; const x = c.getContext("2d"), d = tools(x, 64);
    d.rr(6, 14, 52, 38, 4, "#b9bdc6"); d.rr(7, 15, 50, 36, 3, "#16171c"); for (let y = 0; y < 30; y++) d.R(10, 18 + y, 44, 1, mix("#3a6bff", "#b060ff", y / 30)); d.sparkle(40, 28, 3, "#ffd84a"); d.P(32, 16, "#3a3d48");
    d.line(48, 50, 58, 40, "#f4f4f6", 1, 2); return c.toDataURL();
  }

  // ---------- ⭐ 미스터리 박스 ----------
  const M = { on: false, t0: 0, open: -1, lid: null, lock: null, cracks: [], beam: 0, fin: false };
  function mysteryDraw(E, t) {
    const { W, d } = E, cx = W / 2, et = t - M.t0, ot = M.open >= 0 ? t - M.open : -1;
    for (let y = 0; y < VH; y++) d.R(0, y, W, 1, y < 150 ? "#07040f" : "#0e0a18");
    d.glow(cx, 104, 110, "#3a1a6a", 0.55 + 0.15 * Math.sin(t * 2) + (ot > 0 ? Math.min(0.4, ot * 0.2) : 0), 80);
    if (Math.sin(t * 0.9) > 0.995 && ot < 0) d.R(0, 0, W, VH, "#b9a0ff", 0.12);
    d.poly([[cx - 6, -2], [cx + 6, -2], [cx + 48, 152], [cx - 48, 152]], "#c9b8ff", 0.07);
    const drop = M.instant ? 1 : bounce((et - 0.15) / 1.0), by = lerp(-120, 0, drop) + (drop >= 1 && ot < 0 ? Math.round(Math.sin(t * 2) * 2) : 0);
    const rattle = ot < 0 ? ((et % 2.8) > 2.5 ? 1.5 : 0) : Math.min(3, ot * 1.4), jx = rattle ? Math.round((Math.random() - 0.5) * rattle * 2) : 0;
    const X = cx + jx, BY = 150 + by, bw = 84, bh = 64, top = BY - bh;
    d.ell(cx, 152, 56, 5, "#000", 0.5);
    // 사슬(위에서 매달려 내려온다 — 열 때 끊어진다)
    if (ot < 0.2 || ot < 0) for (let y = top - 12; y > -10; y -= 7) { d.ringE(X, y, 2, 3, (y / 7) % 2 ? "#8a8a9a" : "#5a5a6a"); }
    // 상자
    d.rr(X - bw / 2 - 2, top - 2, bw + 4, bh + 4, 3, "#ffd84a"); d.rr(X - bw / 2, top, bw, bh, 2, "#22123e"); d.R(X - bw / 2 + 3, top + 3, bw - 6, bh - 6, "#2c1850");
    d.R(X - bw / 2, top + 12, bw, 2, "#a87a12");
    const pulse = 0.6 + 0.4 * Math.sin(t * 3); d.glow(X, top + 38, 28, "#ffd84a", 0.35 * pulse, 22); d.bmp(QMARK, X - 10, top + 20, 4, "#ffd84a");
    // 균열(열기 시작하면 점점 늘어난다)
    if (ot >= 0) { const n = Math.floor(clamp(ot / 2.2) * M.cracks.length); for (let i = 0; i < n; i++) { const [a, b2, c2, e2] = M.cracks[i]; d.line(X + a, top + b2, X + c2, top + e2, "#fff6c8"); } }
    // 뚜껑
    const lt = ot >= 2.6 ? ot - 2.6 : -1;
    if (lt < 0) { d.rr(X - bw / 2 - 4, top - 10, bw + 8, 10, 2, "#2c1850"); d.R(X - bw / 2 - 4, top - 10, bw + 8, 2, "#ffd84a"); d.R(X - bw / 2 - 4, top - 2, bw + 8, 2, "#ffd84a"); }
    else { const ly = top - 10 - lt * 260, rot = lt * 3; E.g.save(); E.g.translate(X, ly + 5); E.g.rotate(rot); d.rr(-bw / 2 - 4, -5, bw + 8, 10, 2, "#2c1850"); d.R(-bw / 2 - 4, -5, bw + 8, 2, "#ffd84a"); E.g.restore(); }
    // 자물쇠
    if (ot < 2.3) { d.arc(X, top - 3, 5, 2, Math.PI * 1.5, Math.PI * 2, "#e0b030"); d.arc(X, top - 3, 5, 2, 0, Math.PI * 0.5, "#e0b030"); d.rr(X - 6, top - 2, 12, 10, 2, "#ffcc33"); d.R(X - 1, top + 2, 2, 4, "#5a3a08"); }
    else { const lk = ot - 2.3; d.rr(X - 6 + lk * 60, top - 2 - lk * 90 + lk * lk * 300, 12, 10, 2, "#ffcc33"); }
    if (lt >= 0) { const bw2 = 18 + lt * 40; for (let y = 0; y < top; y += 2) { const w = bw2 + (top - y) * 0.25; d.R(X - w, y, w * 2, 2, "#fff6c8", Math.min(0.75, (1 - lt * 0.3)) * (0.4 + 0.6 * y / top)); } }
    if (Math.random() < 0.35) E.parts.push({ x: cx + (Math.random() - 0.5) * 120, y: 150, vx: 0, vy: -14 - Math.random() * 18, g: 0, l: 2.2, c: "#9a6aff" });
  }
  function mysteryLoop(my) {
    let last = now();
    const step = () => {
      if (my !== run) return;
      const n = now(), dt = Math.min(0.05, n - last); last = n;
      for (const ev of E.ev) if (!ev[2] && n - M.base >= ev[0]) { ev[2] = 1; ev[1](); }
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, E.W, VH);
      E.shake = Math.max(0, E.shake - dt * 10); if (E.shake > 0) g.translate(Math.round((Math.random() - 0.5) * E.shake * 2), Math.round((Math.random() - 0.5) * E.shake * 2));
      if (M.fin) finalDraw(E, n - M.base); else mysteryDraw(E, n - M.base);
      E.parts = E.parts.filter((p) => (p.l -= dt) > 0);
      for (const p of E.parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.g || 0) * dt; const a = Math.min(1, p.l * 1.5); if (p.kind === "spark") E.d.sparkle(p.x, p.y, 2, p.c, a); else E.d.R(p.x, p.y, p.s || 1, p.s || 1, p.c, a); }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }
  function finalDraw(E, t) {
    const { W, d } = E, cx = W / 2;
    for (let y = 0; y < VH; y++) d.R(0, y, W, 1, "#0b0720");
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2 + t * 0.25; d.poly([[cx, 92], [cx + Math.cos(a) * 400, 92 + Math.sin(a) * 400], [cx + Math.cos(a + 0.12) * 400, 92 + Math.sin(a + 0.12) * 400]], i % 2 ? "#ffd84a" : "#b060ff", 0.08); }
    d.glow(cx, 92, 90, "#ffd84a", 0.35, 70);
    if (Math.random() < 0.3) E.parts.push({ x: Math.random() * W, y: Math.random() * VH, vx: 0, vy: -6, g: 0, l: 0.8, kind: "spark", c: Math.random() < 0.5 ? "#ffd84a" : "#ffffff" });
  }
  function mysteryDom(sp) {
    clear(); layer.innerHTML = `<div class="ga-t ga-mchip">★ SPECIAL REWARD</div><div class="ga-t ga-mtitle">MYSTERY BOX</div><div class="ga-t ga-msub">모든 뽑기 끝… 아직 하나 남았습니다</div>`;
  }
  function finalDom(sp) {
    clear(); const src = sp.photo || ipadPixel();
    layer.innerHTML = `<div class="ga-fin"><div class="ga-t ga-mchip">★ SPECIAL REWARD</div><div class="ga-ph${sp.photo ? "" : " px"}"><img alt="" src="${src}"></div><div class="fn">${esc(sp.name || "특별 보상")}</div><div class="fs">축하합니다!</div></div>`;
  }
  function startMystery(sp, instant) {
    const my = ++run; cancelAnimationFrame(raf); E = env({}); show(); mysteryDom(sp);
    M.base = now(); M.t0 = 0; M.open = -1; M.fin = false; M.instant = instant;
    M.cracks = Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2, r0 = 7 + (i % 3) * 5, r1 = Math.min(38, r0 + 12 + Math.random() * 20); return [Math.cos(a) * r0, 38 + Math.sin(a) * r0 * 0.7, Math.cos(a) * r1, 38 + Math.sin(a) * r1 * 0.7]; }).sort(() => Math.random() - 0.5);
    if (!instant) { E.at(0.15, () => adfx.chain()); E.at(1.0, () => { adfx.boom(); E.shake = 4; for (let k = 0; k < 30; k++) E.parts.push({ x: E.W / 2 + (Math.random() - 0.5) * 80, y: 150, vx: (Math.random() - 0.5) * 120, vy: -Math.random() * 50, g: 120, l: 0.8, s: 2, c: "#5a4a7a" }); }); }
    let k = 0; const rat = () => { if (my !== run || M.open >= 0) return; adfx.rumble(0.3); k++; setTimeout(rat, 2800); }; setTimeout(rat, instant ? 2500 : 3300);
    mysteryLoop(my); return my;
  }
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  return {
    sceneFor,
    get busy() { return !!raf; },
    play(gift, ctx = {}) { return playScene(sceneFor(gift), gift, ctx); },
    // 덮은 채 멈춘 광고를 걷어낸다(뒤에 목록을 다시 그린 다음 부른다)
    hide() { cancelAnimationFrame(raf); raf = 0; run++; adbed.stop(); duckBgm(false); root.classList.add("hide"); host.classList.remove("ga-on"); setTimeout(() => { if (root.classList.contains("hide")) { root.classList.remove("on"); clear(); } }, 420); },
    stop() { run++; cancelAnimationFrame(raf); raf = 0; adbed.stop(); duckBgm(false); root.classList.remove("on", "hide"); host.classList.remove("ga-on"); clear(); M.fin = false; },
    mystery(sp, { instant = false } = {}) { startMystery(sp, instant); },
    final(sp) { const my = startMystery(sp, true); M.fin = true; finalDom(sp); return my; },
    async openMystery(sp, ctx = {}, hooks = {}) {
      if (!E || M.open >= 0 || !root.classList.contains("on")) startMystery(sp, true);
      const my = run; M.open = now() - M.base; adfx.drumroll(2.3);
      const at = (s) => new Promise((r) => setTimeout(r, s * 1000)), live = () => my === run;
      for (let i = 0; i < 5; i++) setTimeout(() => live() && adfx.crack(), 400 + i * 380);
      await at(2.3); if (!live()) return false; adfx.pop(); E.shake = 3;
      await at(0.3); if (!live()) return false;
      adfx.boom(); E.shake = 6; layer.querySelectorAll(".ga-t").forEach((el) => el.classList.add("out")); outL.innerHTML = `<div class="ga-flash"></div>`; hooks.burst?.();
      await at(1.1); if (!live()) return false;
      outL.innerHTML = `<div class="ga-flash"></div>`;
      const pr = playScene("ipad", { name: sp.name, photo: sp.photo, pixel: sp.photo ? "" : ipadPixel() }, ctx, { special: true, outro: 3.2 }), mine = run;
      if (!(await pr) || run !== mine) return false;
      adbed.stop(); duckBgm(false);
      const m2 = ++run; E = env({}); M.base = now(); M.fin = true; finalDom(sp); hooks.final?.(); mysteryLoop(m2); return true;
    },
  };
}
