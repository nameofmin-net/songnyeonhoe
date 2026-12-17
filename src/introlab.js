// 공로상 인트로 미리보기 페이지(introlab.html): 서버 연결 없이 인트로만 골라 재생한다.
//   ?k=hammer 로 바로 재생, &cap 이면 메뉴 없이 화면만(캡처용)
import { INTROS, revealIntro } from "./intros.js";
import { ALL } from "./joinform.js";

const qs = new URLSearchParams(location.search);
if (qs.has("cap")) document.body.classList.add("cap");
// &t=3000 : 인트로 시계를 그 시각에 멈춘다(검수 캡처용, window.__T로 시각을 옮길 수 있음)
if (qs.has("t")) { window.__T = +qs.get("t"); const raf = requestAnimationFrame.bind(window); performance.now = () => 0; window.requestAnimationFrame = (cb) => raf(() => cb(window.__T)); }
const list = Object.entries(INTROS).filter(([, v]) => v.preview).sort((a, b) => a[1].preview.no - b[1].preview.no);
const idOf = (name) => ALL.findIndex((d) => d.name === name && !d.guest);
const nav = document.querySelector("nav"), host = document.querySelector("#show");
let cur = qs.get("k") || list[0][0];

function play(k) {
  cur = k; history.replaceState(null, "", "?" + new URLSearchParams({ ...Object.fromEntries(qs), k }));
  nav.querySelectorAll("[data-k]").forEach((b) => b.classList.toggle("on", b.dataset.k === k));
  host.innerHTML = "";
  const pv = INTROS[k].preview;
  const people = pv.names.map(idOf).filter((i) => i >= 0);
  INTROS[k].play(host, { title: pv.title, sub: pv.sub, people, desc: pv.desc }, Promise.resolve());
}
nav.innerHTML = `<b>공로상 인트로</b>${list.map(([k, v]) => `<button data-k="${k}">${v.preview.no}. ${v.preview.title}<small>${v.preview.names.length}명</small></button>`).join("")}<button class="again">↻ 다시</button><button class="rev">⭐ 공개</button>`;
window.__reveal = (on = true) => revealIntro(on);
nav.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; if (b.classList.contains("rev")) return void revealIntro(true); play(b.dataset.k || cur); });
addEventListener("keydown", (e) => { if (e.key === "r" || e.key === " ") play(cur); if (e.key === "Enter") revealIntro(true); });
document.fonts.ready.then(() => play(cur));
