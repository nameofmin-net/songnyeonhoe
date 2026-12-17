// ⏱ 게임 제한시간(초성·싱크로율 20초, OX 10초) — 서버가 문제를 열 때 endAt(서버 시각)을 함께 보낸다.
//   모든 화면은 아래 serverNow(왕복 측정으로 맞춘 서버 시계)로 남은 시간을 센다.
//   광장 화면: mountStageTimer(host, getGame, now) → 오른쪽 위 큰 타이머(진행 막대 포함)
//   휴대폰: timerTag(endAt, dur) 를 게임 상자 안에 넣고 startPhoneTimers(now) 한 번 → 0초가 되면 상자에 .timeup(입력 잠금)
//   10초 남으면(제한시간이 짧으면 절반 남았을 때) 붉어지며 깜빡이고, 0초면 '시간 종료!'
export const WARN = 10000;
const warnAt = (dur) => Math.min(WARN, (dur || 20000) / 2);
const left = (endAt, now) => Math.max(0, endAt - now);

// ⏲ 서버 시계: 광장 PC·폰 모두 이 시계로 남은 시간을 센다(기기 시계는 몇 초씩 틀린 경우가 많음).
//   예전엔 접속 때 온 race 메시지 하나의 서버 시각(now)으로 기기 시계 차이를 잡았는데, 그 값엔 네트워크 지연과
//   앞 메시지(명단·채팅 그리기) 처리 시간이 통째로 섞이고(느린 폰일수록 큼), 연결이 이어지는 동안 다시 맞추지도 않아서 기기마다 어긋났다.
//   → NTP처럼 "t<보낸 시각 c>"를 보내 서버 시각 s를 돌려받고(받은 시각 r), 차이 = s - (c + r) / 2.
//     최근 8번 중 왕복(r - c)이 가장 짧았던 측정을 믿는다(오차는 왕복/2 이하, 처리 지연이 섞인 측정은 왕복이 길어 자연히 빠짐).
let clockOff = 0, clockS = [];
export const serverNow = () => Date.now() + clockOff;
export function clockSample(c, s, r = Date.now()) {
  const rtt = r - c; if (!(rtt >= 0 && rtt < 10000 && s > 0)) return;
  const o = s - (c + r) / 2, best = clockS.reduce((a, x) => (!a || x.rtt < a.rtt ? x : a), null);
  if (best && Math.abs(o - best.o) > (rtt + best.rtt) / 2 + 100) clockS = []; // 오차 범위가 안 겹침 = 기기 시계가 바뀜(수동 변경·자동 보정) → 예전 측정은 버림
  clockS.push({ o, rtt }); if (clockS.length > 8) clockS.shift();
  clockOff = clockS.reduce((a, x) => (x.rtt < a.rtt ? x : a)).o;
}
// 왕복 측정이 아직 없을 때만(예전 서버 등): 메시지에 실린 서버 시각으로 대충 맞춘다
export function clockHint(s) { if (!clockS.length && s > 0) clockOff = s - Date.now(); }
const fmtPhone = (l) => (l <= 0 ? "시간 종료!" : `${Math.ceil(l / 1000)}초`);
let phoneNow = serverNow;
// 0.1초마다 그리되, 숫자가 바뀌는 순간(남은 시간이 1000의 배수가 되는 때)에 맞춰 깨어난다
//   → 기기마다 0.1초 틱의 위상이 달라 생기던 0~0.1초 어긋남도 없앰. step()은 다음까지 기다릴 ms를 돌려준다
const untilNext = (l) => (l > 0 ? (l % 1000 || 1000) + 2 : 100);
function run(step) { (function go() { setTimeout(go, Math.max(4, Math.min(100, step()))); })(); }

const CSS = `
.gtimer { position: absolute; right: 1.6%; top: 2.2%; z-index: 60; display: none; align-items: center; gap: .35em; padding: .25em .55em .3em; font-family: Galmuri11, Galmuri14, "Apple SD Gothic Neo", sans-serif; font-size: clamp(22px, 3.4vw, 64px); line-height: 1; color: #fff; background: #0029d2; box-shadow: 0 0 0 .08em #fff, .12em .12em 0 .08em #0008; letter-spacing: 0; }
.gtimer.on { display: flex; }
.gtimer i { font-style: normal; font-size: .6em; }
.gtimer b { min-width: 1.3em; text-align: right; font-variant-numeric: tabular-nums; }
.gtimer small { font-size: .42em; opacity: .85; }
.gtimer .bar { position: absolute; left: 0; right: 0; bottom: -.32em; height: .14em; background: #fff3; }
.gtimer .bar u { display: block; height: 100%; background: #ffd84a; transform-origin: left; }
.gtimer.warn { background: #d8202e; animation: gtWarn .5s steps(2) infinite; }
.gtimer.warn .bar u { background: #fff; }
.gtimer.over { background: #6a0d16; animation: none; }
.gtimer.over b { min-width: 0; }
@keyframes gtWarn { 50% { background: #ff4a4a; transform: scale(1.06); } }
/* 휴대폰 */
.gt { display: flex; align-items: center; justify-content: center; gap: 6px; margin: 0 auto 10px; width: max-content; padding: 4px 12px; font-size: 18px; font-weight: 700; color: #fff; background: #0029d2; border-radius: 999px; font-variant-numeric: tabular-nums; letter-spacing: 0; }
.gt.warn { background: #d8202e; animation: gtWarn .5s steps(2) infinite; }
.gt.over { background: #6a0d16; animation: none; }
.timeup button:not(.btn-keep), .timeup input { pointer-events: none; opacity: .45; }
`;
function injectCSS() { if (document.getElementById("gtimer-css")) return; const st = document.createElement("style"); st.id = "gtimer-css"; st.textContent = CSS; document.head.appendChild(st); }

// 광장 화면: getGame()이 { phase, endAt, dur }를 돌려주면(문제 푸는 중) 보이고, 아니면 숨긴다
export function mountStageTimer(host, getGame, now = serverNow) {
  injectCSS();
  const el = document.createElement("div"); el.className = "gtimer";
  el.innerHTML = `<i>⏱</i><b></b><small>초</small><div class="bar"><u></u></div>`;
  host.appendChild(el);
  const num = el.querySelector("b"), unit = el.querySelector("small"), bar = el.querySelector(".bar u");
  let lastTxt = "";
  run(() => {
    const g = getGame();
    const on = !!(g && g.phase === "ask" && g.endAt);
    el.classList.toggle("on", on); if (!on) { lastTxt = ""; return 100; }
    const l = left(g.endAt, now()), over = l <= 0, warn = !over && l <= warnAt(g.dur);
    const txt = over ? "시간 종료!" : String(Math.ceil(l / 1000));
    if (txt !== lastTxt) { num.textContent = txt; unit.hidden = over; lastTxt = txt; }
    el.classList.toggle("warn", warn); el.classList.toggle("over", over);
    bar.style.transform = `scaleX(${(l / (g.dur || 20000)).toFixed(3)})`;
    return untilNext(l);
  });
  return el;
}

// 휴대폰: 게임 상자 안에 넣을 타이머 태그(그리는 순간부터 숫자를 채워 둔다 — 다음 0.1초 틱까지 빈칸으로 깜빡이지 않게)
export const timerTag = (endAt, dur) => { if (!endAt) return ""; const l = left(endAt, phoneNow());
  return `<div class="gt${l <= 0 ? " over" : l <= warnAt(dur) ? " warn" : ""}" data-end="${endAt}" data-dur="${dur || 20000}">⏱ <span>${fmtPhone(l)}</span></div>`; };
export function startPhoneTimers(now = serverNow) {
  injectCSS(); phoneNow = now;
  run(() => {
    let next = 100;
    for (const t of document.querySelectorAll(".gt[data-end]")) {
      const l = left(+t.dataset.end, now()), over = l <= 0; next = Math.min(next, untilNext(l));
      const txt = fmtPhone(l);
      const sp = t.querySelector("span"); if (sp.textContent !== txt) sp.textContent = txt;
      t.classList.toggle("warn", !over && l <= warnAt(+t.dataset.dur)); t.classList.toggle("over", over);
      // 0초: 이 게임 상자의 버튼·입력을 잠근다(서버도 마감 뒤 답은 받지 않음)
      const box = t.closest(".mob-quiz, .mob-sync, .mob-cho"); if (box) box.classList.toggle("timeup", over);
    }
    // 새 화면(공개·다음 문제)으로 바뀌어 끝난 타이머가 없어지면 잠금도 푼다
    for (const b of document.querySelectorAll(".timeup")) if (!b.querySelector(".gt.over")) b.classList.remove("timeup");
    return next;
  });
}
