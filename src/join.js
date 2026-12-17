import { startPixmoji } from "./pixmoji.js";
// 모바일 입장 페이지: 한 기기 = 한 사람. 입장 후엔 내 캐릭터(복장·한마디) 화면.
import { mountEntry, connectLive, readMe, isAdmin } from "./joinform.js";
import { mountController } from "./controller.js";

const DEMO = new URLSearchParams(location.search).has("syncdemo");
const entries = new Map(); // id -> { message, style, at }
const ctl = mountController({ entries: () => entries });
const ui = mountEntry(document.getElementById("join"), { lock: true, entries: () => entries, onController: () => ctl.open() });
const live = document.getElementById("live");
(DEMO ? () => {} : connectLive)({
  state: (list) => { entries.clear(); for (const a of list) entries.set(a.id, a); ui.sync(); },
  join: (e) => { entries.set(e.id, e); ui.sync(); },
  update: (e) => { entries.set(e.id, e); },
  chatlog: (items) => ui.chatlog(items),
  chat: (m) => ui.chat(m),
  emote: (m) => ui.emote(m),
  out: (oid) => { entries.delete(oid); if (oid === readMe()) setTimeout(() => alert("👊 광장에서 퇴장당했어요!\n다시 입장할 수 있어요."), 300); ui.sync(); },
  admins: () => { const me = readMe(); if (me !== null && entries.has(me) && isAdmin(me)) ctl.restore(); },
  show: (sh) => { ctl.onShow(sh); ui.award(sh); },
  mode: (m) => ctl.onMode(m),
  quiz: (q, v) => { ui.quiz(q, v); ctl.onQuiz(q, v); },
  sync: (q, v) => { ui.syncGame(q, v); ctl.onSync(q, v); },
  svote: (m) => ctl.onSvote(m),
  race: (r) => { ui.race(r); ctl.onRace(r); },
  scores: (sc) => { ctl.onScores(sc); ui.scores?.(sc); },
  cho: (c) => { ui.cho(c); ctl.onCho(c); },
  vote: (m) => ctl.onVote(m),
  status: (on) => { live.textContent = on ? "● 광장과 연결됨" : "○ 광장에 연결 중…"; live.className = on ? "on" : ""; },
});
startPixmoji();
// 미리보기: join.html?syncdemo — 폰의 싱크로율 화면(룰 → 질문 → 공개 → 등수)만 가짜 데이터로 재생
if (DEMO) {
  // 실제 입장 기록은 건드리지 않고, 이 탭에서만 5번 사람으로 입장한 척
  const gi = Storage.prototype.getItem; Storage.prototype.getItem = function (k) { return k === "songnyeonhoe-me-v1" ? "5" : gi.call(this, k); };
  Storage.prototype.setItem = ((si) => function (k, v) { if (k !== "songnyeonhoe-me-v1") si.call(this, k, v); })(Storage.prototype.setItem);
  entries.set(5, { id: 5, message: "", style: {}, at: Date.now() }); ui.sync();
  const q = { on: true, idx: 0, total: 3, phase: "ask", q: "회식 메뉴는?", opts: ["삼겹살", "회", "치킨"] };
  const sc0 = { "1": 500, "9": 100, "10": 100 }, sc1 = { ...sc0, "2": 300, "3": 100 };
  ui.scores?.(sc0);
  // join.html?syncdemo&game — 재생 없이 콘솔(window.__ui)로 게임 화면을 직접 띄워 보는 검수용
  if (new URLSearchParams(location.search).has("game")) window.__ui = ui;
  else {
    if (!new URLSearchParams(location.search).has("race")) setTimeout(() => ui.syncGame({ ...q, idx: -1, phase: "ready", q: "", opts: [] }, {}), 800);
    setTimeout(() => ui.syncGame(q, {}), 4000);
    setTimeout(() => ui.syncGame({ ...q, phase: "reveal", counts: [17, 54, 18], best: 1, gain: { "3": 100 } }, {}), 7000);
    setTimeout(() => { ui.scores?.(sc1); ui.syncGame({ ...q, phase: "end", startScores: sc0 }, {}); }, 11000);
  }
}
// 미리보기: join.html?syncdemo&race — 폰 달리기 화면(발 두 개)만
if (DEMO && new URLSearchParams(location.search).has("race")) setTimeout(() => { const n = Date.now(); ui.race({ on: true, phase: "run", dur: 20000, startAt: n + 1500, endAt: n + 21500 }); }, 1200);
