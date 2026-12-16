import { startPixmoji } from "./pixmoji.js";
// 모바일 입장 페이지: 한 기기 = 한 사람. 입장 후엔 내 캐릭터(복장·한마디) 화면.
import { mountEntry, connectLive, readMe, isAdmin } from "./joinform.js";
import { mountController } from "./controller.js";

const entries = new Map(); // id -> { message, style, at }
const ctl = mountController({ entries: () => entries });
const ui = mountEntry(document.getElementById("join"), { lock: true, entries: () => entries, onController: () => ctl.open() });
const live = document.getElementById("live");
connectLive({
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
  scores: (sc) => ctl.onScores(sc),
  cho: (c) => { ui.cho(c); ctl.onCho(c); },
  vote: (m) => ctl.onVote(m),
  status: (on) => { live.textContent = on ? "● 광장과 연결됨" : "○ 광장에 연결 중…"; live.className = on ? "on" : ""; },
});
startPixmoji();
