// 🔌 로컬 전용 컨트롤러(local-ctl.html): 광장 없이 컨트롤러만(join.html의 🎮 컨트롤러와 같은 화면). TV 창(local-tv.html)에 명령을 보낸다
import "./localroom.js";
import { connectLive } from "./joinform.js";
import { mountController } from "./controller.js";

const entries = new Map(); // 입장 명단(스냅샷) — 수상자 고를 때 '여기 있는 사람' 정렬용
const ctl = mountController({ entries: () => entries });
const st = document.getElementById("st");
let first = true;
connectLive({
  state: (list) => { entries.clear(); for (const a of list) entries.set(a.id, a); },
  join: (e) => entries.set(e.id, e), update: (e) => entries.set(e.id, e), out: (id) => entries.delete(id),
  show: (sh) => ctl.onShow(sh), mode: (m) => ctl.onMode(m),
  quiz: (q, v) => ctl.onQuiz(q, v), sync: (q, v) => ctl.onSync(q, v), svote: (m) => ctl.onSvote(m), vote: (m) => ctl.onVote(m),
  race: (r) => ctl.onRace(r), scores: (sc) => ctl.onScores(sc), cho: (c) => ctl.onCho(c),
  status: (on) => {
    st.textContent = on ? "🔌 로컬 · TV 창 연결됨" : "⚠ TV 창(local-tv.html)을 먼저 열어 주세요";
    st.className = on ? "on" : "";
    // TV 창과 이어지면 컨트롤러를 연다(처음) / 다시 이어지면 목록을 새로 받는다
    if (on) { if (first) { first = false; ctl.open(); } else ctl.reload(); }
  },
});
document.getElementById("open").addEventListener("click", () => ctl.open());
