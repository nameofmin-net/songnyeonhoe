// 입장(메인 팝업 · 모바일 입장 페이지 공용): 이름+한마디 입장 → 내 캐릭터(복장·한마디 수정)
import { makePopulation, renderSprite, applyStyle, optionsFor, LABELS, SW, SH, isDress, FIXED_TOPS } from "./characters.js";
import { timerTag, startPhoneTimers, serverNow, clockSample, clockHint } from "./gametimer.js";
import { createFrame, clearFrame, painterFor, composite } from "../pixelfx/core/index.js";
import { drawSpecial, floatOf } from "./special.js";

import { ROSTER } from "./roster.js";
export const ALL = makePopulation(0, 2026, ROSTER);
ALL.forEach((d, i) => { d.rank = ROSTER[i].rank; d.guest = !!ROSTER[i].guest; d.gone = !!ROSTER[i].gone; if (d.guest) d.name = "손님"; });
export const MAX = ALL.length;
export const ROSTER_NAMES = ALL.filter((d) => !d.guest && !d.gone).map((d) => d.name);
export const byId = (id) => ALL[id];
export const sortedByName = (ids) => [...ids].sort((a, b) => ALL[a].name.localeCompare(ALL[b].name, "ko"));

export const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// ---------- 복장 덮어쓰기 ----------
const overrides = new Map(); // id -> 사용자가 고른 항목
export function setOverride(id, ov) { overrides.set(id, ov && typeof ov === "object" ? ov : {}); if (ALL[id]?.guest && ov?.nm) ALL[id].name = ov.nm; }
export const styleOf = (id, ov = overrides.get(id)) => applyStyle(ALL[id].style, ov);

// ---------- 실시간 중계 서버 ----------
// 명단·복장과 입장·건배 신호만 주고받는다. 캐릭터 위치는 화면마다 랜덤.
export const API = "https://songnyeonhoe-live.dkdldb3144.workers.dev";

// 🔌 로컬 전용 모드(local-tv.html·local-ctl.html): 서버 대신 브라우저 안의 Room(localroom.js)과 주고받는다
const LB = () => globalThis.__localBus;
/** 🎁 선물 이미지 주소(로컬 모드면 스냅샷에 든 그림) */
export const giftURL = (sid, g) => (!g || !g.v ? "" : LB() ? LB().gift(sid, g.n) : `${API}/api/gift/img?sid=${sid}&n=${g.n}&v=${g.v}`);
async function post(path, body, headers = {}) {
  if (LB()) return LB().post(path, body);
  const r = await fetch(API + path, { method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(body ?? {}) });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || `HTTP ${r.status}`);
  return data;
}
export const sendJoin = (id, message, guest) => post("/api/join", guest ? { guest: guest.name, gender: guest.gender, message } : { id, message });
export const sendUpdate = (id, patch) => post("/api/update", { id, ...patch });
export const sendCheers = () => post("/api/cheers");
export const sendChat = (id, text) => post("/api/chat", { id, text });
export const sendEmote = (id, kind, target) => post("/api/emote", target === undefined ? { id, kind } : { id, kind, target });
/** 채팅 이모티콘: 누르면 광장의 내 캐릭터가 그 동작을 한다 */
export const EMOTES = [
  ["cheers", "🍻", "건배"], ["wave", "👋", "인사"], ["heart", "❤️", "하트"], ["party", "🎉", "축하"],
  ["dance", "💃", "댄스"], ["laugh", "😂", "웃음"], ["wow", "❗", "놀람"], ["sleepy", "😴", "졸려"], ["focus", "📢", "집중!!"], ["kick", "👊", "퇴장"],
];
export const emoteOf = (k) => EMOTES.find((e) => e[0] === k);
export const resetAll = (key, keep) => post("/api/reset", keep === undefined ? {} : { keep }, { "X-Admin-Key": key });
// 어드민(컨트롤러)
export const ADMIN_NAME = "최민우";
export const ADMIN_ID = ALL.findIndex((d) => d.name === ADMIN_NAME);
// 관리자로 지정된 사람들(서버가 알려줌, 아직 지정 전이면 기본 관리자 한 명)
let adminIds = null;
export const isAdmin = (id) => (adminIds ? adminIds.includes(id) : id === ADMIN_ID);
// 📺 광장 보기: 광장 화면만 가로로 꽉 차게(가능하면 전체화면+가로 고정, 안 되면 광장이 알아서 90° 돌아감)
function watchPlaza() {
  const v = document.createElement("div"); v.className = "watchv";
  v.innerHTML = `<iframe src="index.html?watch" allow="fullscreen" title="광장"></iframe><button type="button">✕ 닫기</button>`;
  const close = () => { v.remove(); try { screen.orientation?.unlock?.(); } catch {} if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {}); };
  v.querySelector("button").addEventListener("click", close);
  document.body.appendChild(v);
  const fs = document.documentElement.requestFullscreen?.({ navigationUI: "hide" });
  if (fs) fs.then(() => screen.orientation?.lock?.("landscape")).catch(() => {});
  addEventListener("fullscreenchange", function f() { if (!document.fullscreenElement && v.isConnected) { removeEventListener("fullscreenchange", f); close(); } });
}
// 👊 날리기는 관리자만: 관리자 명단이 바뀌면 버튼도 다시 보이거나 숨긴다
let adminWatch = null;
const kickVis = () => { adminWatch?.(); const me = readMe(); for (const b of document.querySelectorAll('[data-emo="kick"]')) b.hidden = !(me !== null && isAdmin(me)); };
export const setAdmins = (ids) => { adminIds = Array.isArray(ids) ? ids : null; kickVis(); };
// 🍽 테이블 배정(이름 → 테이블). 관리자 페이지에서 정하고 서버가 모두에게 알려 준다
let tables = {}, tableWatch = null, tablesIn = false;
export const tableLabel = (t) => (!t ? "" : /^\d+$/.test(t) ? `${t}번 테이블` : /테이블$/.test(t) ? t : `${t} 테이블`);
export const allTables = () => tables;
export const tableOf = (id) => (ALL[id]?.name ? tables[ALL[id].name] || "" : "");
function setTables(map) { const prev = tables, first = !tablesIn; tablesIn = true; tables = map && typeof map === "object" ? map : {}; tableWatch?.(prev, first); }
const ADMIN_LS = "songnyeonhoe-admin";
export const adminKey = { get: () => { try { return localStorage.getItem(ADMIN_LS) || ""; } catch { return ""; } }, set: (k) => { try { k ? localStorage.setItem(ADMIN_LS, k) : localStorage.removeItem(ADMIN_LS); } catch {} } };
// 🏃 달리기 카운트다운·게임 제한시간: 모든 화면이 같은 서버 시계로 센다(왕복 측정으로 맞춤 — gametimer.js serverNow)
export const raceNow = serverNow;
startPhoneTimers(raceNow); // 게임 제한시간 표시(서버 시각 기준)
export const sendRaceTap = (id, n, table) => post("/api/race/tap", { id, n, table });
export const sendChoAnswer = (id, text, table) => post("/api/cho/answer", { id, text, table });
export const sendSyncVote = (id, pick) => post("/api/sync/vote", { id, pick });
export const SYNC_COLORS = ["#ff5a7a", "#3ad0ff", "#ffd84a", "#5ae08a"];
export const sendQuizVote = (id, pick) => post("/api/quiz/vote", { id, pick });
export const adminPost = (path, body) => post(path, body, { "X-Admin-Key": adminKey.get() });

/**
 * 서버와 WebSocket으로 연결해 신호를 받는다. 끊기면 자동 재연결.
 * handlers: { state(list), join(e), update(e), cheers(), status(connected) }
 */
// 🔒 준비중 가림막: 관리자 비밀번호가 저장된 기기만 통과
function closedGate(on) {
  let g = document.getElementById("closedGate");
  if (!on || adminKey.get()) { g?.remove(); return; }
  if (g) return;
  g = document.createElement("div"); g.id = "closedGate";
  g.style.cssText = "position:fixed;inset:0;z-index:2147483000;background:#000;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;text-align:center;padding:24px;font-family:Galmuri14,sans-serif";
  g.innerHTML = `<div style="display:flex;gap:6px"><span style="background:#0029d2;padding:10px 18px;font-size:clamp(22px,5vw,56px)">송년회 준비중</span></div>
    <p style="margin:0;font-size:clamp(13px,1.6vw,20px);color:#c7d3ff;line-height:1.6">광장을 꾸미고 있어요.<br>잠시 후에 다시 와 주세요 🎄</p>
    <a href="admin.html" style="position:absolute;right:14px;bottom:12px;font-size:11px;color:#333;text-decoration:none">관리자</a>`;
  document.body.appendChild(g);
}
export function connectLive(h) {
  if (LB()) return void LB().connect((m) => onLive(h, m, Date.now()), h.status);
  let ws, wait = 1000, ping;
  // ⏲ 서버 시계 맞추기("t<보낸 시각>" → {type:"clock"}): 연결되면 0.3초 간격 5번, 그 뒤엔 25초마다 1번(연결 유지 ping 겸), 화면으로 돌아오면 3번
  const clockReq = (n) => { for (let i = 0; i < n; i++) setTimeout(() => { if (ws?.readyState === 1) try { ws.send("t" + Date.now()); } catch {} }, i * 300); };
  document.addEventListener("visibilitychange", () => { if (!document.hidden) clockReq(3); });
  const open = () => {
    ws = new WebSocket(API.replace(/^http/, "ws") + "/ws");
    ws.onopen = () => { wait = 1000; h.status?.(true); clockReq(5); ping = setInterval(() => clockReq(1), 25000); };
    ws.onmessage = (e) => {
      const at = Date.now(); // 받은 시각은 맨 먼저(시계 측정용)
      if (e.data === "pong") return;
      let m; try { m = JSON.parse(e.data); } catch { return; }
      onLive(h, m, at);
    };
    ws.onclose = () => { clearInterval(ping); h.status?.(false); setTimeout(open, wait); wait = Math.min(wait * 2, 15000); };
    ws.onerror = () => { try { ws.close(); } catch {} };
  };
  open();
}
// 받은 신호 하나 → 화면 처리(서버 WebSocket·로컬 공용)
function onLive(h, m, at) {
      if (m.type === "state") { for (const a of m.attendees || []) setOverride(a.id, a.style); h.state?.(m.attendees || []); }
      else if (m.type === "join") { setOverride(m.id, m.style); h.join?.(m); }
      else if (m.type === "update") { setOverride(m.id, m.style); h.update?.(m); }
      else if (m.type === "cheers") h.cheers?.();
      else if (m.type === "reset") h.reset?.();
      else if (m.type === "office") h.office?.(m.on);
      else if (m.type === "reload") h.reload?.();
      else if (m.type === "admins") { setAdmins(m.ids); h.admins?.(m.ids); }
      else if (m.type === "adminreq") h.adminreq?.();
      else if (m.type === "closed") { if (!h.noGate) closedGate(m.on); h.closed?.(m.on); }
      else if (m.type === "tables") { setTables(m.map); h.tables?.(tables); }
      else if (m.type === "music") h.music?.(m.play);
      else if (m.type === "chatlog") h.chatlog?.(m.items || []);
      else if (m.type === "chat") h.chat?.(m);
      else if (m.type === "emote") h.emote?.(m);
      else if (m.type === "out") h.out?.(m.id);
      else if (m.type === "show") h.show?.(m.show);
      else if (m.type === "mode") h.mode?.(m.mode);
      else if (m.type === "quiz") h.quiz?.(m.quiz, m.votes || {});
      else if (m.type === "vote") h.vote?.(m);
      else if (m.type === "sync") h.sync?.(m.sync, m.votes || {});
      else if (m.type === "scores") h.scores?.(m.scores || {});
      else if (m.type === "cho") h.cho?.(m.cho);
      else if (m.type === "clock") clockSample(m.c, m.s, at);
      else if (m.type === "race") { clockHint(m.now); h.race?.(m.race); }
      else if (m.type === "svote") h.svote?.(m);
}

// ---------- 아바타 ----------
const avCache = new Map();
function spriteURL(style, k, head) {
  const key = JSON.stringify(style) + k + head;
  if (avCache.has(key)) return avCache.get(key);
  const spr = renderSprite(style, 0, 0, false), h = head ? 17 : SH;
  const c = document.createElement("canvas");
  c.width = SW * k; c.height = h * k;
  const g = c.getContext("2d");
  for (let y = 0; y < h; y++)
    for (let x = 0; x < SW; x++) {
      const v = spr[y * SW + x];
      if (!v) continue;
      g.fillStyle = `rgb(${v & 255},${(v >>> 8) & 255},${(v >>> 16) & 255})`;
      g.fillRect(x * k, y * k, k, k);
    }
  const url = c.toDataURL();
  avCache.set(key, url);
  return url;
}
/** 캐릭터 정면 그림(data URL). 사용자가 바꾼 복장을 반영. head=true면 머리·어깨만. */
export const avatarURL = (id, k = 3, head = false) => spriteURL(styleOf(id), k, head);

// ---------- 채팅 한 줄 ----------
const hhmm = (t) => { const d = new Date(t); return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`; };
export function chatItemHTML(m, meId = null) {
  const d = ALL[m.who]; if (!d) return "";
  if (m.kind) { const e = emoteOf(m.kind); return `<li class="ce${m.who === meId ? " mine" : ""}"><img src="${avatarURL(m.who, 2, true)}" alt=""><span class="${d.style.gender}">${esc(d.name)}</span>${d.rank ? `<small class="rk">${d.rank}</small>` : ""} ${m.kind === "kick" && ALL[m.target] ? `👊 <span class="${ALL[m.target].style.gender}">${esc(ALL[m.target].name)}</span> 님을 광장 밖으로 날려 보냈다!` : e ? e[1] + " " + e[2] + "!" : ""}</li>`; }
  const mine = m.who === meId;
  return `<li class="ci${mine ? " mine" : ""}" data-cid="${m.cid}"><img src="${avatarURL(m.who, 2, true)}" alt=""><div class="cb"><span class="cn ${d.style.gender}">${esc(d.name)}${d.rank ? `<small class="rk">${d.rank}</small>` : ""}<time>${hhmm(m.at)}</time></span><p>${esc(m.text)}</p></div></li>`;
}

// ---------- 화면 ----------
const CSS = `
.jf { display: flex; flex-direction: column; gap: 14px; font-family: Galmuri14, "Apple SD Gothic Neo", sans-serif; color: #f4eefc; }
.jf-head { display: flex; align-items: center; gap: 14px; }
.jf-av { width: 72px; height: 112px; flex: none; display: grid; place-items: center; background: #1c1630; border: 2px solid #4a3f6a; }
.jf-av img { width: 54px; height: 84px; image-rendering: pixelated; }
.jf-av .q { color: #6a5f8a; font-size: 28px; }
.jf-title { font-size: 18px; line-height: 1.4; }
.jf-title small { display: block; color: #9a90b0; font-size: 12px; margin-top: 4px; line-height: 1.5; word-break: keep-all; text-wrap: balance; }
.jf label, .jf .lab { display: flex; flex-direction: column; gap: 6px; font-size: 13px; color: #c9c0dc; }
.jf select, .jf textarea { font: inherit; font-size: 16px; color: #f4eefc; background: #15101f; border: 2px solid #4a3f6a; padding: 10px 12px; border-radius: 0; width: 100%; }
.jf input[type=search] { font: inherit; font-size: 16px; color: #f4eefc; background: #15101f; border: 2px solid #4a3f6a; padding: 10px 12px; border-radius: 0; width: 100%; -webkit-appearance: none; appearance: none; }
.jf input[type=search]:focus { outline: none; border-color: #ffd84a; }
.jf input.picked { border-color: #ffd84a; color: #ffd84a; cursor: pointer; }
.jf .hits { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 4px; }
.jf .hits:empty { display: none; }
.jf .hits button { font: inherit; font-size: 15px; width: 100%; display: flex; align-items: center; gap: 10px; padding: 6px 10px; color: #f4eefc; background: #221a36; border: 2px solid #4a3f6a; cursor: pointer; text-align: left; }
.jf .hits button img { width: 24px; height: 36px; image-rendering: pixelated; }
.jf .hits button em { margin-left: auto; font-style: normal; font-size: 11px; color: #9a90b0; }
.jf .hits .rk { font-size: 11px; color: #9a90b0; }
.jf .hits .direct { justify-content: center; color: #1c1624; background: #ffd84a; border-color: #fff3b0; padding: 10px; }
.jf .hits .none { font-size: 13px; line-height: 1.5; color: #c9c0dc; padding: 6px 2px; }
.jf .gst-row { display: flex; align-items: center; gap: 6px; font-size: 13px; flex-wrap: wrap; }
.jf .gst-nm { color: #ffd84a; font-size: 15px; margin-right: auto; }
.jf .gsx { font: inherit; font-size: 13px; padding: 6px 12px; color: #f4eefc; background: #221a36; border: 2px solid #4a3f6a; cursor: pointer; }
.jf .gsx.on { background: #ffd84a; color: #1c1624; border-color: #fff3b0; }
.jf .gsx.x { color: #9a90b0; }
.agate { position: fixed; inset: 0; z-index: 100; background: #0b0812cc; display: grid; place-items: center; padding: 16px; }
.agate-box { width: min(360px, 100%); background: #1a1426; border: 3px solid #ffd84a; padding: 18px; display: flex; flex-direction: column; gap: 10px; }
.agate-box b { font-size: 17px; color: #ffd84a; }
.agate-box p { margin: 0; font-size: 13px; line-height: 1.6; color: #c9c0dc; }
.agate-box input { font: inherit; font-size: 16px; color: #f4eefc; background: #15101f; border: 2px solid #4a3f6a; padding: 10px 12px; }
.agate-box input:focus { outline: none; border-color: #ffd84a; }
.agate-f { margin: 0; } .agate-f input { width: 100%; box-sizing: border-box; }
.agate-box .btn.sub { background: #2a2140; color: #f4eefc; border-color: #4a3f6a; box-shadow: 0 3px 0 #0008; font-size: 14px; padding: 10px; }
.kpick .hits { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 4px; max-height: 50vh; overflow-y: auto; }
.kpick .hits button { font: inherit; font-size: 15px; width: 100%; display: flex; align-items: center; gap: 10px; padding: 6px 10px; color: #f4eefc; background: #221a36; border: 2px solid #4a3f6a; cursor: pointer; text-align: left; }
.kpick .hits button:active { background: #ffd84a; color: #1c1624; }
.kpick .hits img { width: 24px; height: 36px; image-rendering: pixelated; }
.kpick .hits .rk { font-size: 11px; color: #9a90b0; }
.kpick .none { font-size: 13px; color: #9a90b0; padding: 8px 2px; }
.tbl-box { text-align: center; align-items: stretch; }
.tbl-box .tbl-ic { font-size: 40px; line-height: 1; }
.tbl-box .tbl-who { font-size: 15px; color: #c9c0dc; }
.tbl-box .tbl-no { font-size: 30px; color: #ffd84a; margin: 2px 0 6px; }
.me-tbl { display: inline-block; margin-top: 6px; font-size: 13px; color: #1c1624; background: #ffd84a; padding: 2px 8px; }
.me-tbl:empty { display: none; }
.mob-head .who small .me-tbl { margin: 0 6px 0 0; padding: 0 5px; font-size: 11px; }
.agate-box .btn { font: inherit; font-size: 16px; padding: 12px; color: #1c1624; background: #ffd84a; border: 2px solid #fff3b0; box-shadow: 0 4px 0 #8a6a10; cursor: pointer; }
.agate-box .btn:active { transform: translateY(2px); box-shadow: none; }
.agate-msg { font-size: 13px; color: #ffd84a; min-height: 1.2em; }
.jf select:focus, .jf textarea:focus { outline: none; border-color: #ffd84a; }
.jf textarea { resize: none; height: 72px; line-height: 1.5; }
.jf .cnt { align-self: flex-end; font-size: 11px; color: #7a7090; }
.jf .btn, .mob .btn { font: inherit; font-size: 16px; padding: 12px; color: #1c1624; background: #ffd84a; border: 2px solid #fff3b0; box-shadow: 0 4px 0 #8a6a10; cursor: pointer; }
.jf .btn:disabled, .mob .btn:disabled { background: #4a3f6a; border-color: #5a4f7a; color: #9a90b0; box-shadow: none; cursor: default; }
.jf .btn.sub, .mob .btn.sub { background: #2a2140; color: #f4eefc; border-color: #4a3f6a; box-shadow: 0 3px 0 #0008; font-size: 14px; padding: 10px; }
.jf .note { font-size: 13px; line-height: 1.5; padding: 10px 12px; background: #2a2140; border: 1px solid #5a4a30; color: #fff3c0; }
.jf .note:empty { display: none; }
.jf .msg { text-align: center; font-size: 13px; color: #ffd84a; min-height: 1.2em; }
/* 내 캐릭터 */
.me-stage { display: flex; gap: 16px; align-items: center; }
.me-pv { width: 108px; height: 156px; flex: none; display: grid; place-items: center; background: radial-gradient(#2c2444, #1a1428); border: 2px solid #4a3f6a; }
.me-pv canvas { width: 120px; height: 138px; image-rendering: pixelated; }
.me-name { font-size: 22px; } .me-name.M { color: #a8d4ff; } .me-name.F { color: #ffc2dc; }
.me-sub { font-size: 12px; color: #9a90b0; margin-top: 6px; line-height: 1.5; }
.sec { border-top: 2px solid #2e2546; padding-top: 12px; display: flex; flex-direction: column; gap: 10px; }
.sec h3 { margin: 0; font-size: 14px; font-weight: normal; color: #ffd84a; }
.row2 { display: flex; gap: 8px; }
.row2 .btn { flex: 1; }
.parts { display: flex; flex-direction: column; gap: 14px; }
.opt { display: flex; flex-direction: column; gap: 6px; }
.opt > span { font-size: 12px; color: #9a90b0; }
.chips { display: flex; flex-wrap: wrap; gap: 6px; }
.chip { font: inherit; font-size: 13px; color: #d8cfe8; background: #15101f; border: 2px solid #3a2f52; padding: 6px 10px; cursor: pointer; }
.chip.on { color: #1c1624; background: #ffd84a; border-color: #fff3b0; }
.tabs { display: flex; gap: 0; border: 2px solid #4a3f6a; }
.tabs button { flex: 1; font: inherit; font-size: 14px; padding: 10px; color: #9a90b0; background: #15101f; border: 0; cursor: pointer; }
.tabs button.on { color: #1c1624; background: #ffd84a; }
.tabs button:not(.on).sp { color: #ff8ad8; }
.spgrid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.spcard { font: inherit; text-align: left; color: #d8cfe8; background: #15101f; border: 2px solid #3a2f52; padding: 10px; cursor: pointer; display: flex; flex-direction: column; gap: 4px; }
.spcard b { font-size: 14px; font-weight: normal; color: #f4eefc; }
.spcard small { font-size: 11px; color: #9a90b0; line-height: 1.4; }
.spcard.on { border-color: #ffd84a; background: #2a2140; box-shadow: 0 0 0 2px #ffd84a55; }
.spcard.on b { color: #ffd84a; }
.spnote { font-size: 12px; color: #ff8ad8; line-height: 1.5; padding: 8px 10px; background: #2a1830; border: 1px solid #5a3050; }
.sw { width: 30px; height: 30px; border: 2px solid #3a2f52; cursor: pointer; padding: 0; }
.sw.on { border-color: #fff; outline: 2px solid #ffd84a; outline-offset: 1px; }
/* 채팅 공통 */
.ci { display: flex; gap: 8px; align-items: flex-start; padding: 6px 4px; }
.ci img { width: 27px; height: 25px; image-rendering: pixelated; flex: none; margin-top: 2px; }
.ci .cb { min-width: 0; }
.ci .cn { font-size: 12px; display: flex; gap: 6px; align-items: baseline; }
.ci .cn.M { color: #a8d4ff; } .ci .cn.F { color: #ffc2dc; }
.ci time { font-size: 10px; color: #6a6084; }
.rk { font-size: 10px; color: #9a90b0; margin-left: 3px; }
.ci p { margin: 3px 0 0; font-size: 14px; line-height: 1.45; color: #f4eefc; background: #2a2140; padding: 6px 10px; display: inline-block; word-break: keep-all; overflow-wrap: anywhere; }
.ci.mine { flex-direction: row-reverse; text-align: right; }
.ci.mine .cn { justify-content: flex-end; }
.ci.mine p { background: #ffd84a; color: #1c1624; }
.ce { display: flex; align-items: center; gap: 6px; padding: 3px 4px; font-size: 12px; color: #9a90b0; }
.ce img { width: 18px; height: 17px; image-rendering: pixelated; }
.ce .M { color: #a8d4ff; } .ce .F { color: #ffc2dc; }
.ce.mine { justify-content: flex-end; }
/* 모바일: 입장 후 채팅 화면 */
.mob { height: 100dvh; display: flex; flex-direction: column; font-family: Galmuri14, "Apple SD Gothic Neo", sans-serif; color: #f4eefc; }
.mob-head { display: flex; align-items: center; gap: 8px; padding: 12px 14px; background: #0b0812; border-bottom: 3px solid #2f5bff; flex: none; }
.mob-head img { width: 36px; height: 56px; image-rendering: pixelated; }
.mob-head .who { flex: 1; min-width: 0; }
.mob-head .who b { font-size: 17px; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } .mob-head .who b.M { color: #a8d4ff; } .mob-head .who b.F { color: #ffc2dc; }
.mob-head .who small { font-size: 11px; color: #9a90b0; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mob-head .btn { flex: none; white-space: nowrap; }
.mob-head .btn { padding: 8px 12px; font-size: 13px; }
/* 버튼 프레스 인터랙션 (채팅·메뉴·컨트롤러 공통) */
button, .btn, [data-act], [data-emo], label[data-row], label:has(> input[type=checkbox]), [role=button] { -webkit-tap-highlight-color: transparent; touch-action: manipulation; user-select: none; -webkit-user-select: none; transition: transform .12s cubic-bezier(.22,1,.36,1), box-shadow .12s, filter .15s, background-color .15s; }
@media (hover: hover) { button:hover:not(:disabled), .btn:hover { filter: brightness(1.12); } }
button.down:not(:disabled), .btn.down, button:active:not(:disabled), .btn:active, label.down, [role=button].down { transform: translateY(3px) scale(.96); filter: brightness(.92); box-shadow: 0 1px 0 #00000066 !important; transition-duration: .04s; }
.mob-emo button.down i, .mob-emo button:active i { display: inline-block; transform: scale(1.35) rotate(-8deg); }
.mob-emo button i { transition: transform .18s cubic-bezier(.34,1.8,.5,1); }
label.down { transform: scale(.985) !important; filter: brightness(1.25) !important; box-shadow: none !important; }
.qz-btns button.down:not(:disabled), .qz-btns button:active:not(:disabled) { transform: translateY(6px) scale(.94); }
button:disabled { opacity: .45; filter: grayscale(.6); cursor: default; }
.btn.pressed, button.pressed { animation: pressPop .32s cubic-bezier(.34,1.6,.5,1); }
@keyframes pressPop { 0% { transform: scale(.92); } 60% { transform: scale(1.06); } 100% { transform: none; } }

.mob-quiz { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px; padding: 20px 16px; text-align: center; background: #e8d6b0; color: #3a2a1a; }
.mob-quiz[hidden] { display: none; }
.mob.choing .mob-chat, .mob.choing .mob-in, .mob.choing .mob-quiz, .mob.choing .mob-sync { display: none; }
.mob-cho { flex: 1; overflow-y: auto; background: #10162e; color: #fff; display: flex; } .mob-cho[hidden] { display: none; }
.ch-tiles { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; } .ch-tiles i { font-style: normal; width: 52px; height: 52px; display: flex; align-items: center; justify-content: center; font-size: 30px; background: #0029d2; box-shadow: 0 4px 0 #001a8a; } .ch-tiles i.sp { width: 14px; background: none; box-shadow: none; }
.ch-form { display: flex; gap: 8px; width: 100%; } .ch-form input { flex: 1; min-width: 0; font: inherit; font-size: 18px; padding: 12px; color: #fff; background: #0b0f20; border: 2px solid #4a5a9a; border-radius: 0; }
.ch-form input.ng { animation: chNg .3s; border-color: #ff5a5a; } @keyframes chNg { 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
.ch-form .btn { flex: none; padding: 12px 16px; }
.ch-rank { font-size: 72px; color: #ffd84a; display: flex; align-items: baseline; gap: 6px; } .ch-rank small { font-size: 18px; color: #c9d0ff; }
.ch-rank u { align-self: center; margin-left: 8px; text-decoration: none; font-size: 24px; color: #1c1624; background: #5ae08a; padding: 4px 10px; } .ch-win { margin-top: -8px; font-size: 14px; color: #5ae08a; }
/* 실시간 정답자(광장과 같은 명단): 1~5등 점수 칸, 빈 칸은 점선+'?', 6등부터는 흐리게, 내 줄은 초록 */
.ch-live { width: 100%; display: flex; flex-direction: column; gap: 6px; text-align: left; }
.ch-lh { font-size: 13px; color: #9ab0ff; } .ch-lh b { font-weight: normal; font-size: 16px; color: #ffd84a; }
.ch-sv { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 4px; }
.ch-sv li { display: flex; align-items: center; gap: 8px; min-height: 36px; padding: 4px 10px; background: #0b0f20; border: 2px solid #2f3f86; font-size: 15px; }
.ch-sv li.new { animation: syIn .4s both; } .ch-sv li:first-child { border-color: #ffd84a; }
.ch-sv li b { flex: none; width: 34px; font-weight: normal; color: #ffd84a; } .ch-sv li img { flex: none; height: 24px; image-rendering: pixelated; }
.ch-sv li span { flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } .ch-sv li span small { font-size: 11px; color: #1c1624; background: #5ae08a; padding: 0 4px; }
.ch-sv li i { flex: none; font-style: normal; font-size: 12px; color: #9ab0ff; }
.ch-sv li u { flex: none; text-decoration: none; font-size: 13px; color: #1c1624; background: #5ae08a; padding: 1px 5px; }
.ch-sv li.slot { background: none; border-style: dashed; border-color: #2f3f86; color: #6f7cb0; } .ch-sv li.slot:first-child { border-color: #ffd84a88; }
.ch-sv li.slot s { flex: none; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; text-decoration: none; background: #ffffff10; }
.ch-sv li.slot u { background: none; color: #5ae08a; box-shadow: inset 0 0 0 1px #5ae08a99; }
.ch-sv li.nr > * { opacity: .7; } .ch-sv li.me { background: #173a2a; border-color: #5ae08a; } .ch-sv li.me > * { opacity: 1; }
.ch-more { font-size: 13px; color: #9ab0ff; text-align: center; }
.ch-lad { width: 100%; display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 4px; } .ch-lad span { display: flex; flex-direction: column; align-items: center; gap: 2px; font-size: 15px; padding: 6px 0; background: #0b0f20; border: 2px solid #2f3f86; color: #5ae08a; } .ch-lad span:first-child { border-color: #ffd84a; } .ch-lad b { font-weight: normal; color: #ffd84a; }
.mob.racing .mob-chat, .mob.racing .mob-in, .mob.racing .mob-quiz, .mob.racing .mob-sync, .mob.racing .mob-emo { display: none; }
.mob-race { flex: 1; background: #0b1a12; color: #fff; display: flex; user-select: none; -webkit-user-select: none; touch-action: manipulation; } .mob-race[hidden] { display: none; }
.rc-in { margin: auto; width: 100%; padding: 20px 16px; display: flex; flex-direction: column; align-items: center; gap: 14px; text-align: center; }
.rc-in p { margin: 0; font-size: 14px; line-height: 1.6; color: #c9e0d0; }
.rc-tb { font-size: 16px; color: #c9e0d0; } .rc-tb b { color: #ffd84a; font-weight: normal; font-size: 22px; }
.rc-time { font-size: 30px; color: #ffd84a; min-height: 1.2em; } .rc-time.cd { font-size: 72px; color: #fff; }
.rc-tap { width: min(78vw, 320px); aspect-ratio: 1; border-radius: 50%; font: inherit; color: #1c1624; background: #ffd84a; border: 6px solid #fff3b0; box-shadow: 0 10px 0 #8a6a10; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; touch-action: manipulation; cursor: pointer; }
.rc-tap span { font-size: 40px; } .rc-tap b { font-size: 30px; font-weight: normal; }
.rc-tap.wait, .rc-tap:disabled { opacity: .35; }
.rc-feet { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; width: 100%; } .rc-feet.wait .rc-foot { opacity: .35; }
.rc-foot { width: 100%; aspect-ratio: 3 / 4; border-radius: 28px; flex-direction: column; gap: 6px; touch-action: none; user-select: none; -webkit-user-select: none; }
.rc-foot .ft { width: 42%; fill: #1c1624; } .rc-foot.l .ft { transform: scaleX(-1); } /* 그림은 오른발(엄지가 왼쪽) → 왼발은 뒤집기 */ .rc-foot b { font-size: 20px; }
/* 발 버튼은 애니메이션·전환 없이 상태만 즉시 바뀐다(연타 속도보다 연출이 길면 눌림이 안 보임). 공통 버튼의 .down/:active/.pressed 연출도 끈다 */
.mob-race .rc-foot, .mob-race .rc-foot.down, .mob-race .rc-foot:active, .mob-race .rc-foot.pressed { transition: none !important; animation: none !important; transform: none; filter: none; box-shadow: 0 10px 0 #8a6a10 !important; }
.mob-race .rc-foot.next { border-color: #fff; box-shadow: 0 10px 0 #8a6a10, 0 0 0 4px #5ae08a !important; }
.mob-race .rc-foot.on { transform: translateY(8px); background: #ffe680; box-shadow: 0 2px 0 #8a6a10 !important; } /* 손가락이 닿아 있는 동안 */
.mob-race .rc-foot.off { opacity: .3; filter: grayscale(1); } /* 반대 발을 누르고 있는 동안 잠김 */
.rc-big { font-size: 64px; color: #ffd84a; display: flex; flex-direction: column; } .rc-big small { font-size: 15px; color: #c9e0d0; }
.rc-rank { list-style: none; margin: 0; padding: 0; width: 100%; display: flex; flex-direction: column; gap: 6px; }
.rc-rank li { display: flex; align-items: center; gap: 10px; padding: 8px 12px; background: #13281c; font-size: 16px; } .rc-rank li.me { outline: 2px solid #ffd84a; }
.rc-avg { font-size: 12px; color: #9ad8b0; margin-left: 6px; }
.rc-rank li b { font-weight: normal; color: #ffd84a; width: 20px; } .rc-rank li i { margin-left: auto; font-style: normal; color: #9ad8b0; font-size: 13px; }
.mob.syncing .mob-chat, .mob.syncing .mob-in, .mob.syncing .mob-quiz { display: none; }
.mob-sync { flex: 1; overflow-y: auto; background: #0b0a1a; color: #fff; display: flex; } .mob-sync[hidden] { display: none; }
.sy-in { margin: auto; width: 100%; padding: 22px 16px; display: flex; flex-direction: column; align-items: center; gap: 16px; text-align: center; }
.sy-n { font-size: 13px; letter-spacing: .08em; color: #ff8ad8; } .sy-q { font-size: 24px; line-height: 1.4; word-break: keep-all; text-wrap: balance; }
.sy-in p { margin: 0; font-size: 14px; line-height: 1.6; color: #c9c0dc; } .sy-in p b { color: #ffd84a; font-weight: normal; }
.sy-btns { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; width: 100%; } .sy-btns.n3 button:last-child { grid-column: 1 / -1; }
.sy-btns button { font: inherit; font-size: 20px; min-height: 92px; padding: 10px; color: #1c1624; background: var(--c); border: 3px solid #0b0a1a; box-shadow: 0 5px 0 #000; cursor: pointer; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; word-break: keep-all; text-wrap: balance; overflow-wrap: anywhere; }
.sy-btns button.on { outline: 4px solid #fff; transform: translateY(3px); box-shadow: 0 2px 0 #000; }
.sy-btns button:disabled { opacity: .35; } .sy-btns button.best { opacity: 1; outline: 5px solid #fff; box-shadow: 0 0 24px var(--c); }
.sy-btns button small { font-size: 14px; }
.sy-btns.long button { font-size: 16px; line-height: 1.3; } .sy-btns.xl button { font-size: 15px; padding: 10px 6px; }
.sy-tie { font-size: 15px; color: #1c1624; background: #ffd84a; padding: 2px 8px; }
.sy-st { font-size: 15px; color: #c9c0dc; min-height: 1.4em; } .sy-st b { font-size: 22px; color: #ffd84a; font-weight: normal; }
.sy-win { width: 100%; padding: 12px; background: #1c1630; border: 2px solid #3a2f52; display: flex; flex-direction: column; gap: 8px; align-items: center; }
.sy-win small { font-size: 13px; color: #c9c0dc; } .sy-win div { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; }
.sy-win b { font-weight: normal; font-size: 20px; padding: 4px 10px; background: #2a2140; color: #fff; border: 2px solid #ffd84a; } .sy-win b.me { background: #ffd84a; color: #1c1624; }
.sy-win p { margin: 0; font-size: 18px; color: #5ae08a; }
.sy-myr { font-weight: normal; color: #ffd84a; font-size: 1.3em; }
.sy-rank { list-style: none; margin: 0; padding: 0; width: 100%; display: flex; flex-direction: column; gap: 4px; text-align: left; }
.sy-rank li { display: flex; align-items: center; gap: 8px; padding: 6px 10px; background: #15101f; font-size: 14px; color: #9a90b0; animation: syIn .4s both; }
.sy-rank li b { width: 26px; font-weight: normal; color: #ffd84a; text-align: center; } .sy-rank li span { flex: 1; color: #d6defc; } .sy-rank li span small { font-size: 11px; color: #1c1624; background: #5ae08a; padding: 0 4px; }
.sy-rank li i { font-style: normal; font-size: 12px; color: #1c1624; background: #5ae08a; padding: 0 4px; } .sy-rank li em { font-style: normal; font-size: 12px; width: 30px; text-align: right; } .sy-rank li em.up { color: #5ae08a; } .sy-rank li em.dn { color: #ff6a7a; }
.sy-rank li strong { font-weight: normal; width: 48px; text-align: right; color: #fff; }
.sy-rank li.top { font-size: 20px; padding: 12px 10px; background: #241c3c; } .sy-rank li.top b { font-size: 24px; }
.sy-rank li.r1 { background: #4a3510; box-shadow: inset 0 0 0 3px #ffd84a; } .sy-rank li.r2 { box-shadow: inset 0 0 0 3px #d6defc; } .sy-rank li.r3 { box-shadow: inset 0 0 0 3px #d08a4a; }
.sy-rank li.me { outline: 3px solid #5ae08a; outline-offset: -3px; }
/* 4등부터: 격자 칸(폭에 맞춰 3칸 안팎). 윗줄 [등수][테이블][▲▼], 아랫줄 [+점수][현재 점수 크게] — 메인 화면 순위판과 같은 배치 */
.sy-rank { display: grid; grid-template-columns: repeat(auto-fill, minmax(96px, 1fr)); }
.sy-rank li.top { grid-column: 1 / -1; }
.sy-rank .sh, .sy-rank li.cell .lg { display: none; } .sy-rank li.cell .sh { display: inline; }
.sy-rank li.cell { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; grid-template-rows: auto auto; gap: 4px 6px; align-items: center; padding: 8px 9px; background: #1c1630; box-shadow: inset 0 0 0 2px #3a3260; color: #fff; overflow: hidden; }
.sy-rank li.cell b { grid-area: 1 / 1; width: auto; font-size: 13px; text-align: left; }
.sy-rank li.cell > span { grid-area: 1 / 2; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-size: 14px; color: #fff; }
.sy-rank li.cell > span small { display: none; } .sy-rank li.cell.me { background: #173a2a; } /* 칸에선 '우리' 글자 대신 초록 바탕+테두리(위 제목에 '우리 테이블 N등') */
.sy-rank li.top > span { min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
@media (max-width: 340px) { .sy-rank li.top { font-size: 16px; gap: 6px; } .sy-rank li.top b { font-size: 20px; width: 20px; } } /* 아주 좁은 폰: 1~3등 이름이 한 줄에 들어가게 */
.sy-rank li.cell em { grid-area: 1 / 3; width: auto; font-size: 11px; }
.sy-rank li.cell i { grid-area: 2 / 1 / 3 / 3; justify-self: start; font-size: 11px; }
.sy-rank li.cell strong { grid-area: 2 / 2 / 3 / 4; justify-self: end; width: auto; font-size: 22px; line-height: 1; color: #ffd84a; }
.sy-rank li:nth-child(2) { animation-delay: .08s; } .sy-rank li:nth-child(3) { animation-delay: .16s; } .sy-rank li:nth-child(n+4) { animation-delay: .3s; }
@keyframes syIn { from { opacity: 0; transform: translateY(8px); } }
.sy-rate { font-size: 64px; color: #ffd84a; text-shadow: 4px 4px 0 #0029d2; }
.mob.awarding .mob-chat, .mob.awarding .mob-in, .mob.awarding .mob-quiz { display: none; }
.mob-award { flex: 1; overflow-y: auto; background: #000; color: #fff; display: flex; }
.mob-award[hidden] { display: none; }
.aw-in { margin: auto; width: 100%; padding: 24px 18px; display: flex; flex-direction: column; align-items: center; gap: 14px; text-align: center; }
.aw-chips { display: flex; gap: 6px; flex-wrap: wrap; justify-content: center; }
.aw-chip { background: #0029d2; color: #fff; padding: 6px 12px; font-size: 14px; }
.aw-chip.line { background: #000; box-shadow: inset 0 0 0 2px #0029d2; color: #c7d3ff; }
.aw-big { font-size: 36px; line-height: 1.2; color: #ffd84a; text-shadow: 3px 3px 0 #0029d2; word-break: keep-all; }
.aw-mid { font-size: 24px; line-height: 1.35; color: #fff; text-shadow: 2px 2px 0 #0029d2; word-break: keep-all; white-space: pre-line; }
.mob-award p { margin: 0; font-size: 15px; line-height: 1.6; color: #d6defc; word-break: keep-all; white-space: pre-line; }
.aw-glist { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; } .aw-glist span { font-size: 13px; padding: 4px 8px; box-shadow: inset 0 0 0 2px #2f5bff; color: #dfe6ff; } .aw-glist span { display: inline-flex; align-items: center; gap: 4px; } .aw-glist img { width: 22px; height: 22px; object-fit: cover; background: #fff; } .aw-gimg { width: 160px; height: 160px; object-fit: cover; background: #fff; box-shadow: 0 0 0 4px #ffd84a; }
.aw-glist span.got { opacity: .35; text-decoration: line-through; }
.aw-gnum { display: grid; grid-template-columns: repeat(6, 1fr); gap: 6px; width: 100%; } .aw-gnum span { aspect-ratio: 1; display: flex; align-items: center; justify-content: center; background: #0029d2; font-size: 16px; } .aw-gnum span.off { background: #222; color: #555; }
.aw-tiles { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; width: 100%; }
.aw-tiles > div { aspect-ratio: 1; position: relative; display: flex; flex-direction: column; background: #0a1440; box-shadow: inset 0 0 0 2px #2f5bff; overflow: hidden; }
.aw-tiles img, .aw-tiles span { flex: 1; min-height: 0; width: 100%; object-fit: cover; background: #fff; display: flex; align-items: center; justify-content: center; font-size: 28px; } .aw-tiles span { background: #0029d2; }
.aw-tiles b { font-size: 11px; font-weight: normal; padding: 3px; background: #0029d2; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.aw-tiles i { position: absolute; left: 0; top: 0; font-style: normal; font-size: 12px; padding: 1px 5px; background: #ffd84a; color: #1c1624; }
.aw-tiles > div.off { opacity: .3; filter: grayscale(1); }
.aw-prize { font-size: 18px; color: #39ff7a; }
.aw-cg { font-size: 14px; letter-spacing: .08em; color: #39ff7a; }
.aw-ppl { display: flex; flex-wrap: wrap; justify-content: center; gap: 14px 10px; margin-top: 6px; }
.aw-ppl > div { display: flex; flex-direction: column; align-items: center; gap: 4px; width: 72px; }
.aw-ppl img { width: 54px; height: auto; image-rendering: pixelated; }
.aw-ppl b { font-size: 15px; color: #ffd84a; font-weight: normal; } .aw-ppl small { font-size: 11px; color: #9a90b0; }
.mob.quizzing .mob-chat, .mob.quizzing .mob-in { display: none; }
.qz-n { font-size: 14px; color: #c8327a; letter-spacing: .06em; }
.qz-q { font-size: 22px; line-height: 1.5; word-break: keep-all; color: #1c1624; }
.qz-btns { display: flex; gap: 16px; width: 100%; }
.qz-btns button { flex: 1; aspect-ratio: 1; font: inherit; font-size: 72px; line-height: 1; border: 4px solid #1c1624; box-shadow: 0 6px 0 #1c1624; cursor: pointer; color: #fff; }
.qz-btns .o { background: #2f6ad8; } .qz-btns .x { background: #d83a3a; }
.qz-btns button.on { transform: translateY(4px); box-shadow: 0 2px 0 #1c1624; outline: 4px solid #ffd84a; }
.qz-btns button:disabled { opacity: .35; } .qz-btns button.ans { opacity: 1; outline: 5px solid #5ae08a; }
.qz-st { font-size: 15px; min-height: 1.4em; } .qz-st .ok { color: #1a8a3a; font-size: 20px; } .qz-st .ng { color: #c81e2a; font-size: 20px; }
.qz-exp { margin: 10px 0 0; padding: 10px 12px; font-size: 13.5px; line-height: 1.5; color: #3a3450; background: #f4f1fa; text-align: left; word-break: keep-all; }
.qz-end { font-size: 22px; line-height: 1.6; } .qz-end small { font-size: 14px; color: #6a5a4a; }
.mob-admin { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; padding: 6px 10px; border-bottom: 1px solid #ffffff14; }
.mob-admin .btn { flex: 1; padding: 8px 6px; font-size: 13px; }
.mob-head .btn.ctl-btn { padding: 6px 10px; font-size: 20px; }
a.ctl-btn { text-decoration: none; display: inline-block; line-height: 1.2; }
.mob-chat { flex: 1; overflow-y: auto; padding: 8px 10px; list-style: none; margin: 0; }
.mob-chat .empty { color: #7a7090; text-align: center; padding: 40px 10px; font-size: 13px; line-height: 1.6; }
.mob-emo { display: flex; gap: 6px; overflow-x: auto; padding: 8px 10px max(10px, env(safe-area-inset-bottom)); background: #1a1426; border-top: 2px solid #3a2f52; flex: none; scrollbar-width: none; }
/* 홈(게임 전): 내 캐릭터·이름·테이블 크게 + 게임 안내 + 이모티콘 큰 격자. 게임 중엔 홈은 숨고 이모티콘은 아래 한 줄로 */
.mob-brand { display: none; flex: 1; min-width: 0; font-size: 15px; color: #fff; text-shadow: 2px 2px 0 #2f5bff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mob:not(.quizzing):not(.awarding):not(.syncing):not(.racing):not(.choing) .mob-brand { display: block; }
.mob:not(.quizzing):not(.awarding):not(.syncing):not(.racing):not(.choing) .mob-head :is(.mob-av, .who) { display: none; }
.mob-home { flex: 1 1 auto; min-height: 0; overflow-y: auto; scrollbar-width: none; display: flex; flex-direction: column; gap: 12px; padding: 14px 14px 4px; }
.mob:is(.quizzing, .awarding, .syncing, .racing, .choing) .mob-home { display: none; }
.mob-home::-webkit-scrollbar { display: none; }
/* 홈: 레트로 게임 화면(꾸미기 화면과 같은 무대) */
.hm-card { display: flex; flex-direction: column; gap: 10px; }
.hm-stage { position: relative; height: clamp(170px, 28dvh, 230px); overflow: hidden; border: 4px solid #2f5bff; box-shadow: 0 0 0 3px #0b0812, 0 0 0 6px #1d2fa8, inset 0 0 0 3px #0b0812; background: linear-gradient(#5ab4ff 0%, #8fd0ff 58%, #c4ecff 100%); margin: 6px 6px 0; }
.hm-hud { position: absolute; z-index: 3; top: 8px; left: 10px; right: 10px; pointer-events: none; display: flex; justify-content: space-between; align-items: center; }
.hm-p1 { font-size: 11px; letter-spacing: .1em; color: #fff; background: #0b0812cc; padding: 2px 6px; }
.hm-hp { font-size: 15px; color: #ff4a6a; text-shadow: 1px 1px 0 #0b0812, -1px 0 0 #0b0812, 0 -1px 0 #0b0812; letter-spacing: 1px; }
.hm-fig { position: absolute; z-index: 2; left: 25%; bottom: calc(20% - 4px); transform: translateX(-50%); height: 64%; display: flex; align-items: flex-end; }
.hm-av { position: relative; height: 100%; width: auto; image-rendering: pixelated; animation: hmIdle 1.6s steps(2) infinite; filter: drop-shadow(0 3px 0 #0003); }
.hm-av.hop { animation: hop .6s ease-out; }
@keyframes hmIdle { 50% { transform: translateY(-3px); } }
.hm-pop { position: absolute; z-index: 3; bottom: 92%; left: 50%; font-size: 40px; line-height: 1; transform: translateX(-50%); opacity: 0; pointer-events: none; }
.hm-pop.go { animation: hmPop 1.1s cubic-bezier(.22,1,.36,1); }
@keyframes hmPop { 0% { opacity: 0; transform: translate(-50%, 24px) scale(.4); } 25% { opacity: 1; transform: translate(-50%, -6px) scale(1.25); } 70% { opacity: 1; transform: translate(-50%, -14px) scale(1); } 100% { opacity: 0; transform: translate(-50%, -30px) scale(.9); } }
/* 무대 오른쪽: 이름 + 테이블 */
.hm-id { position: absolute; z-index: 3; left: 46%; right: 10px; top: 0; bottom: 20%; display: flex; flex-direction: column; align-items: flex-start; justify-content: center; gap: 8px; padding-top: 14px; }
.hm-name { max-width: 100%; font-size: 30px; line-height: 1.1; color: #fff; text-shadow: 2px 2px 0 #2f5bff, 4px 4px 0 #0b0812, -1px -1px 0 #0b0812, 1px -1px 0 #0b0812, -1px 1px 0 #0b0812; word-break: keep-all; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding: 2px 4px 4px 1px; }
.hm-name.M, .hm-name.F { color: #fff; }
.hm-name small { font-size: 15px; margin-left: 3px; color: #fff; text-shadow: 1px 1px 0 #0b0812; }
.hm-tbl { flex: none; display: flex; flex-direction: column; align-items: center; gap: 2px; background: #ffd84a; color: #1c1624; padding: 4px 10px 8px; box-shadow: inset 0 0 0 2px #fff3b0, inset 0 -4px 0 #e0a92a, 0 0 0 3px #0b0812; }
.hm-tbl small { font-size: 10px; letter-spacing: .08em; background: #1c1624; color: #ffd84a; padding: 1px 6px; }
.hm-tbl b { font-size: 20px; font-weight: normal; line-height: 1.1; white-space: nowrap; }
.hm-live { font-size: 12px; color: #9aa6e0; min-height: 1.3em; padding: 0 6px; }
.hm-game { position: relative; padding: 12px 14px 12px; margin: 4px 3px 0; background: #0d0a1c; box-shadow: inset 0 0 0 3px #39ff7a, 0 0 0 3px #0b0812; text-align: center; }
.hm-gh { position: absolute; top: -10px; left: 50%; transform: translateX(-50%); font-size: 12px; letter-spacing: .12em; color: #0b0812; background: #39ff7a; padding: 2px 10px; white-space: nowrap; }
.hm-game b { display: block; font-size: 17px; font-weight: normal; color: #fff; margin: 6px 0 6px; }
.hm-game p { margin: 0; font-size: 13.5px; line-height: 1.65; color: #d6d0e8; word-break: keep-all; }
.hm-game u { text-decoration: none; color: #39ff7a; }
.hm-blink { margin-top: 8px; font-size: 13px; letter-spacing: .06em; color: #ffd84a; animation: hmBlink 1.1s steps(1) infinite; }
@keyframes hmBlink { 50% { opacity: .15; } }
.hm-h { font-size: 12px; color: #9a90b0; text-align: center; margin-top: 2px; }
.hm-h b { font-weight: normal; color: #ff6ad5; letter-spacing: .1em; margin-right: 6px; }
/* 키 작은 폰(SE 등): 무대 낮게 · 이름/테이블 한 줄 유지 */
@media (max-height: 760px) {
  .hm-stage { height: clamp(150px, 27dvh, 190px); } .hm-name { font-size: 26px; } .hm-tbl b { font-size: 17px; } .hm-id { gap: 6px; }
  .mob-home { gap: 10px; padding-top: 8px; }
  .hm-game { padding: 10px 12px; } .hm-game b { font-size: 15px; margin: 4px 0; } .hm-game p { font-size: 12.5px; line-height: 1.5; } .hm-blink { margin-top: 5px; }
  .hm-live { display: none; }
}
/* 이모티콘 = 파워업 카드(칸마다 테두리 색) */
.mob:not(.quizzing):not(.awarding):not(.syncing):not(.racing):not(.choing) .mob-emo { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; overflow: visible; padding: 10px 14px max(14px, env(safe-area-inset-bottom)); background: #0b0812; border-top: 3px solid #2f5bff; }
.mob:not(.quizzing):not(.awarding):not(.syncing):not(.racing):not(.choing) .mob-emo button { min-width: 0; aspect-ratio: 1; justify-content: center; padding: 0; gap: 0; font-size: 13px; background: #120e22; color: #e6e0f2; border: 0; box-shadow: inset 0 0 0 2px var(--c), 0 3px 0 #000; }
.mob:not(.quizzing):not(.awarding):not(.syncing):not(.racing):not(.choing) .mob-emo button i { font-size: clamp(26px, 7.5vw, 34px); }
.mob:not(.quizzing):not(.awarding):not(.syncing):not(.racing):not(.choing) .mob-emo button span { display: none; }
.mob-emo button { --c: #4aa8ff; } .mob-emo button:nth-child(6n+1) { --c: #ff6ad5; } .mob-emo button:nth-child(6n+2) { --c: #4aa8ff; } .mob-emo button:nth-child(6n+3) { --c: #39d98a; }
.mob-emo button:nth-child(6n+4) { --c: #ffb84a; } .mob-emo button:nth-child(6n+5) { --c: #b07aff; } .mob-emo button:nth-child(6n) { --c: #ffd84a; }
.mob .mob-emo button:active, .mob .mob-emo button.on { background: var(--c) !important; color: #0b0812 !important; }
.mob-emo button { flex: none; font: inherit; display: flex; flex-direction: column; align-items: center; gap: 2px; min-width: 52px; padding: 6px 4px; background: #241c36; color: #d8cfe8; border: 2px solid #3a2f52; cursor: pointer; font-size: 11px; }
.mob-emo button[hidden] { display: none; }
.mob-emo button i { font-style: normal; font-size: 22px; line-height: 1; }
.mob-emo button:active, .mob-emo button.on { background: #ffd84a; color: #1c1624; border-color: #fff3b0; }
.mob-emo + .mob-in { border-top: 0; }
.watchv { position: fixed; inset: 0; z-index: 200; background: #000; }
.watchv iframe { width: 100%; height: 100%; border: 0; display: block; }
.watchv button { position: fixed; z-index: 201; top: max(10px, env(safe-area-inset-top)); left: 10px; font: inherit; font-size: 14px; padding: 6px 10px; color: #fff; background: #000a; border: 2px solid #fff6; }
.mob-head img.hop { animation: hop .6s ease-out; }
@keyframes hop { 0%,100% { transform: translateY(0); } 30% { transform: translateY(-10px); } 60% { transform: translateY(0); } 80% { transform: translateY(-4px); } }
.mob-in { display: flex; gap: 8px; padding: 10px; padding-bottom: max(10px, env(safe-area-inset-bottom)); background: #1a1426; border-top: 2px solid #3a2f52; flex: none; }
.mob-in input { flex: 1; min-width: 0; font: inherit; font-size: 16px; color: #f4eefc; background: #15101f; border: 2px solid #4a3f6a; padding: 10px 12px; border-radius: 0; }
.mob-in input:focus { outline: none; border-color: #ffd84a; }
.mob-in .btn { padding: 10px 16px; font-size: 15px; }
.mob-sheet { position: fixed; inset: 0; background: #110d18; overflow-y: auto; padding: 0 16px; z-index: 5; }
.mob-sheet[hidden] { display: none; }
.first-note { display: none; margin: 12px 0 2px; padding: 12px 14px; background: #0029d2; box-shadow: inset 0 0 0 2px #2f5bff; font-size: 13px; line-height: 1.6; color: #dfe6ff; word-break: keep-all; }
.first-note b { display: block; font-size: 16px; font-weight: normal; color: #ffd84a; margin-bottom: 4px; } .first-note u { text-decoration: none; color: #fff; background: #ffffff26; padding: 0 3px; }
.mob-sheet.first .first-note { display: block; }
.mob-sheet.first .close { display: none; }
/* 하단 고정 CTA */
.cta-bar { position: sticky; bottom: 0; z-index: 4; display: flex; flex-direction: column; gap: 6px; margin: 4px -16px 0; padding: 12px 16px calc(12px + env(safe-area-inset-bottom)); background: #110d18; box-shadow: 0 -10px 16px #110d18; }
.cta-bar .btn { width: 100%; }
.cta-bar .msg:empty { display: none; }
.mob-sheet .close { position: fixed; top: 12px; right: 12px; z-index: 3; padding: 6px 10px; font-size: 13px; }
/* 스크롤해도 내 캐릭터 미리보기는 위에 고정 */
/* ===== 입장 화면(레트로 게임 시작 화면) ===== */
.jf.entry { gap: 14px; }
.jf.entry .ed-top { padding-right: 0; }
.jf-stage { position: relative; height: 150px; overflow: hidden; border: 4px solid #2f5bff; box-shadow: 0 0 0 3px #0b0812, 0 0 0 6px #1d2fa8, inset 0 0 0 3px #0b0812; background: linear-gradient(#5ab4ff 0%, #8fd0ff 58%, #c4ecff 100%); margin: 4px 4px 2px; }
.jf-stage .jf-av { position: absolute; z-index: 2; left: 50%; bottom: calc(20% - 4px); transform: translateX(-50%); width: auto; height: 72%; background: none; border: 0; display: flex; align-items: flex-end; }
.jf-stage .jf-av img { width: auto; height: 100%; image-rendering: pixelated; animation: hop .6s ease-out; filter: drop-shadow(0 3px 0 #0003); }
.jf-stage .jf-av .q { align-self: center; font-size: 46px; color: #fff; text-shadow: 3px 3px 0 #2f5bff, 5px 5px 0 #0b0812; animation: hmIdle 1.2s steps(2) infinite; }
.jf-step { position: absolute; z-index: 3; left: 0; right: 0; bottom: 4px; height: calc(20% - 8px); display: flex; align-items: center; justify-content: center; gap: 4px; font-size: 11px; color: #fff; text-shadow: 1px 1px 0 #0b0812; white-space: nowrap; }
.jf-step b { font-weight: normal; display: inline-grid; place-items: center; width: 15px; height: 15px; font-size: 10px; background: #ffd84a; color: #0b0812; box-shadow: 0 0 0 1px #0b0812; }
.jf-step i { font-style: normal; font-size: 8px; color: #ffd84a; margin: 0 2px; }
.jf-lb { display: flex; align-items: center; gap: 6px; font-size: 14px; color: #fff; }
.jf-lb b { font-weight: normal; display: inline-grid; place-items: center; width: 20px; height: 20px; font-size: 12px; background: #ffd84a; color: #0b0812; }
.jf-lb small { font-size: 11px; color: #8a90c0; }
.jf.entry input[type=search], .jf.entry textarea { background: #0b0812; border: 0; box-shadow: inset 0 0 0 3px #2f5bff; color: #dfe6ff; padding: 12px 14px; }
.jf.entry input[type=search]:focus, .jf.entry textarea:focus { box-shadow: inset 0 0 0 3px #ffd84a; }
.jf.entry input.picked { box-shadow: inset 0 0 0 3px #ffd84a; color: #ffd84a; }
.jf.entry .hits button { background: #120e22; border: 0; box-shadow: inset 0 0 0 2px #4aa8ff; padding: 7px 12px; }
.jf.entry .hits li:nth-child(3n+2) button { box-shadow: inset 0 0 0 2px #ff6ad5; } .jf.entry .hits li:nth-child(3n) button { box-shadow: inset 0 0 0 2px #39d98a; }
.jf.entry .hits .direct { box-shadow: inset 0 0 0 2px #fff3b0, 0 3px 0 #8a6a10 !important; background: #ffd84a; }
.jf [hidden] { display: none !important; }
.jf.entry .note { border: 0; background: #1a1430; box-shadow: inset 0 0 0 2px #ffd84a; color: #fff3c0; }
.jf.entry .cta-bar { margin: 4px -18px 0; padding-left: 18px; padding-right: 18px; background: #0d0a1c; box-shadow: 0 -10px 16px #0d0a1c; }
.jf.entry .cta-bar .btn { font-size: 17px; padding: 14px; }
/* ===== 캐릭터 꾸미기(레트로 게임 화면 스타일) ===== */
.ed { gap: 14px; padding-bottom: 4px; }
.ed-top { padding: 16px 70px 0 0; }
.ed-chip { display: inline-block; font-size: 11px; letter-spacing: .12em; color: #c7d3ff; padding: 3px 8px; box-shadow: inset 0 0 0 2px #2f5bff; }
.ed-top h2 { margin: 8px 0 0; font-size: 28px; font-weight: normal; line-height: 1.15; color: #fff; text-shadow: 3px 3px 0 #2f5bff, 5px 5px 0 #0b0812; }
.ed-top .me-sub { margin: 8px 0 0; }
.ed-screen { position: sticky; top: 0; z-index: 2; margin: 0 -16px; padding: 10px 16px 12px; background: #110d18; box-shadow: 0 10px 14px #110d18; display: flex; flex-direction: column; gap: 10px; }
.ed-frame { position: relative; height: clamp(170px, 29dvh, 236px); overflow: hidden; border: 4px solid #2f5bff; box-shadow: 0 0 0 3px #0b0812, 0 0 0 6px #1d2fa8, inset 0 0 0 3px #0b0812;
  background: linear-gradient(#5ab4ff 0%, #8fd0ff 58%, #c4ecff 100%); }
.ed-cloud { position: absolute; width: 8px; height: 8px; background: #fff; box-shadow: 8px 0 #fff, 16px 0 #fff, 24px 0 #fff, 8px -8px #fff, 16px -8px #fff, -8px 8px #fff, 0 8px #fff, 8px 8px #fff, 16px 8px #fff, 24px 8px #fff, 32px 8px #fff; opacity: .95; animation: edCloud 26s linear infinite; }
.ed-cloud.c1 { top: 30%; left: 8%; } .ed-cloud.c2 { top: 18%; left: 64%; transform: scale(.75); animation-duration: 34s; animation-delay: -12s; }
@keyframes edCloud { from { translate: -60px 0; } to { translate: 420px 0; } }
.ed-hill { position: absolute; left: 0; right: 0; bottom: 20%; height: 34%;
  background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 40' preserveAspectRatio='none' shape-rendering='crispEdges'%3E%3Cpath d='M0 40V26h8v-6h8v-8h8v-6h8v6h8v8h8v6h8v-10h8v-8h8v-6h8v6h8v8h8v10h8v6h8v4h8v10z' fill='%235a7fe0'/%3E%3Cpath d='M24 6h8v6h-8zM72 2h8v6h-8z' fill='%23fff'/%3E%3C/svg%3E") bottom / 100% 100% no-repeat; }
.ed-ground { position: absolute; left: 0; right: 0; bottom: 0; height: 20%; background: linear-gradient(#5ed14a 0 7px, #2e8a2a 7px 10px, transparent 10px), repeating-linear-gradient(90deg, #8a5a2e 0 8px, #7a4c24 8px 16px); box-shadow: inset 0 3px 0 #9cf07a; }
.ed-pv { position: absolute; z-index: 2; left: 50%; bottom: calc(20% - 7px); transform: translateX(-50%); height: 86%; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; }
.ed-pv canvas { height: 100%; width: auto; aspect-ratio: 40 / 46; image-rendering: pixelated; filter: drop-shadow(0 3px 0 #0003); }
.ed-bub { position: absolute; bottom: 76%; left: 50%; transform: translateX(-50%); width: max-content; max-width: 230px; padding: 5px 9px; margin-bottom: 2px; font-size: 12px; line-height: 1.4; color: #1c1624; background: #fff; box-shadow: 0 0 0 2px #1c1624, 3px 3px 0 2px #1c162455; word-break: keep-all; text-align: center; }
.ed-bub::after { content: ""; position: absolute; top: 100%; left: 50%; margin-left: -4px; border: 4px solid transparent; border-top-color: #1c1624; border-bottom: 0; }
.ed-bub[hidden] { display: none; }
.ed-hud { position: absolute; z-index: 3; bottom: 4px; left: 8px; right: 8px; height: calc(20% - 10px); display: flex; justify-content: space-between; align-items: center; gap: 6px; }
.ed-hud b { font-size: 14px; font-weight: normal; color: #fff; text-shadow: 2px 2px 0 #0b0812; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ed-hud .me-tbl { margin: 0; font-size: 12px; box-shadow: 0 0 0 2px #0b0812; flex: none; }
.ed-say { flex-direction: row !important; align-items: center; gap: 8px !important; padding: 0 12px; background: #0b0812; box-shadow: inset 0 0 0 3px #2f5bff; }
.ed-say span { font-size: 16px; }
.ed-say input { flex: 1; min-width: 0; font: inherit; font-size: 16px; color: #c7d3ff; background: none; border: 0; padding: 12px 0; outline: none; }
.ed-say input::placeholder { color: #6a74b0; }
.ed-say:focus-within { box-shadow: inset 0 0 0 3px #ffd84a; }
.ed-say .cnt { font-style: normal; font-size: 11px; color: #6a74b0; }
.ed-cats { display: grid; grid-template-columns: repeat(6, 1fr); gap: 6px; }
.ed-cat { font: inherit; display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 9px 0 7px; color: #d8cfe8; background: #0b0812; border: 0; box-shadow: inset 0 0 0 2px var(--c); cursor: pointer; position: relative; }
.ed-cat i { font-style: normal; font-size: 22px; line-height: 1; }
.ed-cat b { font-size: 12px; font-weight: normal; }
.ed-cat.on { background: var(--c); color: #0b0812; box-shadow: inset 0 0 0 2px #fff, 0 4px 0 #0b0812; transform: translateY(-3px); }
.ed-cat.on::after { content: ""; position: absolute; top: 100%; left: 50%; margin: 3px 0 0 -6px; border: 6px solid transparent; border-top-color: var(--c); border-bottom: 0; }
.ed-panel { padding: 12px 12px 14px; background: #0d0a1c; box-shadow: inset 0 0 0 3px var(--c), 0 0 0 3px #0b0812; margin-top: 4px; }
.ed-ph { text-align: center; font-size: 16px; color: var(--c); letter-spacing: .1em; margin-bottom: 10px; }
.ed .parts { gap: 14px; }
.ed .opt > span { font-size: 12px; color: #a99fc4; }
.ed .chip { font-size: 14px; padding: 8px 11px; background: #1a1430; border-color: #3a2f5a; }
.ed .chip.on { background: var(--c); border-color: #fff; color: #0b0812; }
.ed .sws { gap: 8px; }
.ed .sw { width: 36px; height: 36px; border: 2px solid #0b0812; box-shadow: 0 0 0 2px #3a2f5a; }
.ed .sw.on { border-color: #0b0812; outline: 3px solid #fff; outline-offset: 1px; box-shadow: 0 0 0 5px var(--c); }
.ed .spcard.on { border-color: var(--c); box-shadow: 0 0 0 2px #ffd84a55; }
.ed-tools { display: flex; gap: 10px; justify-content: center; }
.ed-ab { font: inherit; font-size: 13px; display: flex; align-items: center; gap: 6px; padding: 9px 16px; color: #fff; border: 0; cursor: pointer; box-shadow: inset 0 0 0 2px #0b0812, 0 4px 0 #0b0812; }
.ed-ab i { font-style: normal; font-size: 16px; }
.ed-ab.pink { background: #d8327a; } .ed-ab.blue { background: #2f5bff; }
.ed .cta-bar .btn { font-size: 17px; padding: 14px; letter-spacing: .02em; }
.mob-sheet .me-stage { position: sticky; top: 0; z-index: 2; background: #110d18; margin: 0 -16px; padding: 14px 16px 12px; border-bottom: 2px solid #2e2546; box-shadow: 0 8px 16px #110d18; }
.mob-sheet .me-stage .me-pv { width: 84px; height: 120px; }
.mob-sheet .me-stage .me-pv canvas { width: 84px; height: 97px; }
.mob-sheet .me-stage > div:last-child { padding-right: 64px; }
`;
let cssOn = false;
const ME_KEY = "songnyeonhoe-me-v1";
export const readMe = () => { try { const v = localStorage.getItem(ME_KEY); return v === null ? null : +v; } catch { return null; } };
// 처음 한 번은 캐릭터 꾸미기를 꼭 거치게: 이 기기에서 '저장'을 한 번 누른 사람(또는 서버에 이미 복장이 있는 사람)은 통과
const STYLED_KEY = "songnyeonhoe-styled-v1";
const styledMark = (id) => { try { localStorage.setItem(STYLED_KEY, String(id)); } catch {} };
const styledHere = (id) => { try { return localStorage.getItem(STYLED_KEY) === String(id); } catch { return true; } };
const writeMe = (id) => { try { id === null ? localStorage.removeItem(ME_KEY) : localStorage.setItem(ME_KEY, String(id)); } catch {} };

// 복장 항목: [키, 이름, 종류]
const PARTS = [
  ["hair", "헤어", "chip"], ["hairColor", "머리 색", "color"], ["skin", "피부", "color"],
  ["top", "상의", "chip"], ["topColor", "상의 색", "color"], ["top2", "포인트 색", "color"],
  ["bottom", "하의", "chip"], ["bottomColor", "하의 색", "color"], ["shoes", "신발", "color"],
  ["hat", "모자", "chip"], ["hatColor", "모자 색", "color"],
  ["acc", "소품", "chip"], ["accColor", "소품 색", "color"],
  ["sp", "특수 복장", "special"],
];
const SP_DESC = {
  none: "특수 복장을 벗고 기본 복장으로",
  gold: "금빛 수트에 왕관, 온몸에서 반짝이와 금가루가 흩날려요",
  disco: "머리 위에 미러볼이 돌고, 발밑에 조명이 빙글빙글",
  tree: "내가 트리가 된다. 전구가 깜빡이고 별이 빛나요",
  neon: "외곽선이 무지개 네온으로 흘러가며 빛나요",
  angel: "날개가 퍼덕이고 머리 위에 링, 둥실 떠다녀요",
};
const PW = 40, PH = 46;

/**
 * 입장 화면을 root에 그린다.
 * lock: true면 이 기기는 한 사람만(모바일 입장 페이지). false면 여러 명 테스트 가능(메인 팝업).
 * entries(): 서버 명단 Map(id -> {message, style})
 * 반환: { sync() — 명단이 바뀌면 호출, focus() }
 */
export function mountEntry(root, { lock = true, entries, onEntered, onController }) {
  if (!cssOn) { const s = document.createElement("style"); s.textContent = CSS; document.head.append(s); cssOn = true; }
  let view = null, me = null, timer = null, chatItems = [], renderChat = null;
  let mobScores = {}, quizState = null, myPick = {}, renderQuiz = null, awardState = null, renderAward = null, syncState = null, syncPick = {}, renderSync = null, raceState = null, renderRace = null, choState = null, renderCho = null;
  // 게임 마무리 공통(폰): 현재 테이블 등수(1~3등 크게, 4등부터 격자 칸, 우리 테이블 강조, 게임 전보다 오르내린 칸)
  const mobRank = (label, before) => {
    const myT = me !== null ? tableOf(me) : "", after = mobScores;
    const ts = [...new Set([...Object.values(tables), ...Object.keys(after)])].filter(Boolean);
    const ord = (sc) => [...ts].sort((a, b) => (sc[b] || 0) - (sc[a] || 0) || a.localeCompare(b, "ko", { numeric: true }));
    const o0 = ord(before), o1 = ord(after), myR = o1.indexOf(myT);
    const row = (t, i) => { const d = o0.indexOf(t) - i, g = (after[t] || 0) - (before[t] || 0);
      return `<li class="${i < 3 ? "top r" + (i + 1) : "cell"}${t === myT ? " me" : ""}"><b>${i + 1}</b><span><span class="lg">${esc(tableLabel(t))}</span><span class="sh">${esc(/^\d+$/.test(t) ? t + "번" : String(t).replace(/\s*테이블$/, ""))}</span>${t === myT ? " <small>우리</small>" : ""}</span>${g ? `<i>+${g}</i>` : ""}<em class="${d > 0 ? "up" : d < 0 ? "dn" : ""}">${d > 0 ? "▲" + d : d < 0 ? "▼" + -d : ""}</em><strong>${after[t] || 0}</strong></li>`; };
    return `<div class="sy-in"><div class="sy-n">${label}</div><div class="sy-q">${myR >= 0 ? `우리 테이블 <b class="sy-myr">${myR + 1}등</b>` : "현재 테이블 등수"}</div><ol class="sy-rank">${o1.map(row).join("")}</ol></div>`;
  };

  function showForm(note = "") {
    view = "form"; me = null; clearInterval(timer); renderChat = null; renderQuiz = null; renderAward = null; renderSync = null; renderRace = null; renderCho = null;
    document.body.classList.remove("chatting");
    root.innerHTML = `
      <form class="jf entry" autocomplete="off">
        <div class="ed-top"><span class="ed-chip">PRESS START</span><h2>2026 송년회 입장</h2><p class="me-sub">내 이름을 찾으면 내 캐릭터가 무대에 나와요</p></div>
        <div class="jf-stage"><div class="ed-cloud c1"></div><div class="ed-cloud c2"></div><div class="ed-hill"></div><div class="ed-ground"></div>
          <div class="jf-av"><span class="q">?</span></div><div class="jf-step"><b>1</b>이름 찾기 <i>▶</i> <b>2</b>한마디 <i>▶</i> <b>3</b>입장</div></div>
        <div class="note">${esc(note)}</div>
        <div class="lab"><span class="jf-lb"><b>1</b>내 이름</span>
          <input name="q" type="search" placeholder="이름을 검색하세요" autocomplete="off" enterkeyhint="search">
          <ul class="hits"></ul>
          <div class="gst" hidden>
            <div class="gst-row"><b class="gst-nm"></b><span>성별</span><button type="button" class="gsx on" data-g="M">남</button><button type="button" class="gsx" data-g="F">여</button><button type="button" class="gsx x" data-act="gx">다시 검색</button></div>
          </div>
        </div>
        <label class="msgbox"><span class="jf-lb"><b>2</b>올해 한마디 <small>광장에서 말풍선으로 나와요</small></span>
          <textarea name="msg" maxlength="40" placeholder="예) 올해 다들 고생 많았어요!"></textarea>
          <span class="cnt">0 / 40</span>
        </label>
        <div class="cta-bar"><button class="btn" type="submit" disabled>► 입장하기 🎉</button><div class="msg"></div></div>
      </form>`;
    const f = root.querySelector("form"), q = f.q, hits = f.querySelector(".hits"), gst = f.querySelector(".gst"), msg = f.msg, btn = f.querySelector(".btn"), av = f.querySelector(".jf-av"), cnt = f.querySelector(".cnt"), out = f.querySelector(".msg"), noteEl = f.querySelector(".note"), box = f.querySelector(".msgbox");
    let pickId = null, guest = null; // guest = { name, gender }
    const norm = (t) => t.replace(/\s+/g, "");
    const fill = () => {
      const E = entries(), t = norm(q.value);
      if (pickId !== null || guest) { hits.innerHTML = ""; return; }
      if (!t) { hits.innerHTML = ""; return; }
      const ids = sortedByName(ALL.filter((d) => d.gone ? false : !d.guest ? d.name.includes(t) : E.has(d.id) && d.name.includes(t)).map((d) => d.id)).slice(0, 8);
      hits.innerHTML = ids.map((id) => `<li><button type="button" data-id="${id}"><img alt="" src="${avatarURL(id, 2, true)}"><span>${esc(ALL[id].name)}</span>${ALL[id].rank ? `<small class="rk">${ALL[id].rank}</small>` : ""}${E.has(id) ? `<em>입장 완료</em>` : ""}</button></li>`).join("") +
        (ids.length ? "" : `<li class="none">앗, “${esc(t)}” 님이 명단에 없네요.<br>저희가 미처 챙기지 못했어요, 죄송해요 🙏</li>` +
          (t.length >= 2 ? `<li><button type="button" class="direct" data-act="direct">✏️ “${esc(t)}” 이름으로 입장하기</button></li>` : `<li class="none">이름을 끝까지 입력해 주세요</li>`));
    };
    const check = () => {
      const id = pickId, done = id !== null && entries().has(id);
      av.innerHTML = id !== null ? `<img alt="" src="${avatarURL(id, 3)}">` : `<span class="q">${guest ? "✏️" : "?"}</span>`;
      q.readOnly = id !== null || !!guest; q.classList.toggle("picked", q.readOnly);
      gst.hidden = !guest;
      if (guest) { gst.querySelector(".gst-nm").textContent = guest.name + " 님"; gst.querySelectorAll("[data-g]").forEach((b) => b.classList.toggle("on", b.dataset.g === guest.gender)); }
      box.hidden = done;
      if (done) noteEl.textContent = "이미 입장한 이름이에요. 아래 버튼으로 내 캐릭터를 열 수 있어요.";
      else if (noteEl.textContent.startsWith("이미 입장한")) noteEl.textContent = "";
      btn.textContent = done ? "► 내 캐릭터 열기" : "► 입장하기 🎉";
      btn.disabled = (id === null && !guest) || (!done && !msg.value.trim());
      cnt.textContent = `${msg.value.length} / 40`;
    };
    const unpick = () => { pickId = null; guest = null; q.value = ""; out.textContent = ""; fill(); check(); q.focus(); };
    // 한글 입력 중(조합 중)에 목록을 누르면, 키보드가 조합 글자("김")를 뒤늦게 확정하면서 이름을 덮어쓴다 → 고른 이름으로 되돌림
    const shown = () => (pickId !== null ? ALL[pickId].name : guest ? guest.name : null);
    const keep = () => { const n = shown(); if (n !== null && q.value !== n) q.value = n; };
    q.addEventListener("input", () => { if (shown() !== null) return keep(); out.textContent = ""; fill(); });
    q.addEventListener("compositionend", () => setTimeout(keep, 0));
    q.addEventListener("blur", () => setTimeout(keep, 0));
    q.addEventListener("click", () => { if (q.readOnly) unpick(); });
    q.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); hits.querySelector("button")?.click(); } });
    hits.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.act === "direct") { guest = { name: norm(q.value).slice(0, 10), gender: "M" }; q.value = guest.name; }
      else { pickId = +b.dataset.id; q.value = ALL[pickId].name; }
      q.blur(); [0, 60, 250].forEach((ms) => setTimeout(keep, ms));
      fill(); check(); if (!box.hidden) msg.focus();
    });
    gst.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.act === "gx") return unpick();
      guest.gender = b.dataset.g; check();
    });
    msg.addEventListener("input", check);
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (btn.disabled) return;
      // 관리자로 지정된 이름이면 비밀번호(또는 관리자 승인)를 먼저 받는다
      if (pickId !== null && isAdmin(pickId) && !(await adminOk())) { adminGate(pickId, () => f.requestSubmit ? f.requestSubmit() : f.dispatchEvent(new Event("submit", { cancelable: true }))); return; }
      if (pickId !== null && entries().has(pickId)) { open(pickId, "already"); return; }
      btn.disabled = true; out.textContent = "보내는 중…";
      try {
        const r = await sendJoin(pickId, msg.value.trim(), guest);
        const id = r.entry ? r.entry.id : pickId;
        open(id, r.already ? "already" : "new", r.entry);
        onEntered?.(id);
      } catch (err) { out.textContent = err.message === "full" ? "직접 입력 자리가 다 찼어요. 관리자에게 알려 주세요." : "전송에 실패했어요. 잠시 후 다시 눌러 주세요."; check(); }
    });
    const adminOk = async () => { if (!adminKey.get()) return false; try { await adminPost("/api/admin/check", {}); return true; } catch { adminKey.set(""); return false; } };
    function adminGate(aid, done) {
      document.querySelectorAll(".agate.admin").forEach((x) => x.remove()); // 이미 떠 있으면 하나만
      const g = document.createElement("div"); g.className = "agate admin";
      g.innerHTML = `<div class="agate-box"><b>🔒 관리자 이름이에요</b><p>${esc(ALL[aid].name)} 님은 관리자로 지정돼 있어요.<br>비밀번호를 넣거나, 관리자에게 권한을 요청해 주세요.</p>
        <form class="agate-f"><input type="password" placeholder="비밀번호" autocomplete="current-password" enterkeyhint="done"></form><div class="agate-msg"></div>
        <button type="button" class="btn" data-g="pw">확인</button><button type="button" class="btn sub" data-g="req">🙋 권한 요청하기</button><button type="button" class="btn sub" data-g="x">취소</button></div>`;
      document.body.appendChild(g); // 입장 폼 밖에 띄워서 키보드 '완료'가 입장 폼을 제출하지 않게
      const pw = g.querySelector("input"), gm = g.querySelector(".agate-msg");
      g.querySelector(".agate-f").addEventListener("submit", (e) => { e.preventDefault(); g.querySelector('[data-g="pw"]').click(); });
      let poll = 0;
      const close = () => { clearInterval(poll); g.remove(); };
      const pass = () => { close(); done(); };
      pw.focus();
      pw.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); g.querySelector('[data-g="pw"]').click(); } });
      g.addEventListener("click", async (e) => {
        const k = e.target.closest("[data-g]")?.dataset.g; if (!k) return;
        if (k === "x") return close();
        if (k === "pw") {
          adminKey.set(pw.value.trim()); gm.textContent = "확인 중…";
          if (await adminOk()) pass(); else { gm.textContent = "비밀번호가 맞지 않아요."; pw.select(); }
        }
        if (k === "req") {
          gm.textContent = "요청 보내는 중…";
          try {
            const { rid } = await post("/api/admin/request", { id: aid });
            gm.textContent = "관리자 승인을 기다리는 중이에요… ⏳"; e.target.disabled = true;
            clearInterval(poll);
            poll = setInterval(async () => {
              try {
                const r = await post("/api/admin/status", { rid });
                if (r.status === "ok") { adminKey.set(r.key); pass(); }
                else if (r.status === "no" || r.status === "gone") { clearInterval(poll); gm.textContent = r.status === "no" ? "요청이 거절됐어요." : "요청이 만료됐어요. 다시 요청해 주세요."; e.target.disabled = false; }
              } catch {}
            }, 2000);
          } catch { gm.textContent = "요청을 보내지 못했어요."; }
        }
      });
    }
    fill(); check();
    showForm.fill = () => { fill(); check(); };
  }

  function open(id, why, entry) {
    if (lock) writeMe(id);
    if (entry) setOverride(id, entry.style);
    showMe(id, why);
    if (lock && (why === "new" || why === "already")) tablePop(id, false, () => firstSetup(id)); // 테이블 확인 → 캐릭터 꾸미기(처음 한 번)
  }
  // 처음 한 번은 꾸미기 화면을 강제로 연다(닫기 없음). '이 모습으로 광장 입장'을 눌러 저장해야 홈으로
  function firstSetup(id) {
    if (!lock || view !== "me" || me !== id) return;
    const E = entries().get(id), has = E?.style && Object.keys(E.style).length;
    if (styledHere(id) || has) return;
    const sh = root.querySelector(".mob-sheet"); if (!sh) return;
    sh.classList.add("first"); sh.hidden = false; sh.scrollTop = 0;
    const b = sh.querySelector('[data-act="save"]'); if (b) b.textContent = "✅ 이 모습으로 광장 입장";
  }
  // 🍽 입장하면 "OO 님은 3번 테이블입니다" 확인창(배정이 없으면 띄우지 않음)
  function tablePop(id, changed = false, done = null) {
    const t = tableOf(id); if (!t) { done?.(); return; }
    root.ownerDocument.querySelector(".agate.tbl")?.remove();
    const g = document.createElement("div"); g.className = "agate tbl";
    g.innerHTML = `<div class="agate-box tbl-box"><div class="tbl-ic">🍽</div><div class="tbl-who">${changed ? "테이블이 바뀌었어요!<br>" : ""}${esc(ALL[id].name)} 님은</div><div class="tbl-no">${esc(tableLabel(t))}</div><p>입니다. 자리에 앉아 주세요 😊</p><button type="button" class="btn">확인</button></div>`;
    g.querySelector("button").addEventListener("click", () => { g.remove(); done?.(); });
    document.body.appendChild(g);
    try { navigator.vibrate?.(120); } catch {}
  }
  // 관리자 명단은 입장 명단보다 늦게 도착한다 → 내 관리자 여부가 바뀌면 상단(🎮·⚙️)을 다시 그린다
  let wasAdmin = null;
  if (lock) adminWatch = () => {
    if (view !== "me" || me === null || !root.querySelector(".mob")) return;
    if (isAdmin(me) !== wasAdmin) showMe(me);
  };
  if (lock) tableWatch = (prev, first) => {
    if (view !== "me" || me === null) return;
    for (const el of root.querySelectorAll(".me-tbl")) el.textContent = tableOf(me) ? "🍽 " + tableLabel(tableOf(me)) : "";
    for (const el of root.querySelectorAll(".hm-tbl")) el.innerHTML = tableOf(me) ? `<small>우리 팀</small><b>${esc(tableLabel(tableOf(me)))}</b>` : `<small>테이블</small><b>배정 전</b>`;
    const nm = ALL[me].name, t = tableOf(me);
    if (t && !first && prev[nm] !== t) tablePop(me, !!prev[nm]);
  };

  function showMe(id, why = "") {
    view = "me"; me = id; clearInterval(timer);
    const d = ALL[id], E = entries().get(id) || { message: "", style: {} };
    const opt = optionsFor(d.style.gender);
    let draft = { ...(E.style || overrides.get(id) || {}) };
    const sub = why === "new" ? "입장 완료! 광장에 내 캐릭터가 등장했어요 🎉" : why === "already" ? "이미 입장한 이름이에요. 내 캐릭터를 꾸며 보세요." : "언제든 복장과 한마디를 바꿀 수 있어요.";
    const editor = `
      <div class="jf ed">
        <div class="ed-top"><span class="ed-chip">CHARACTER EDIT</span><h2>내 캐릭터 꾸미기</h2><p class="me-sub">${sub}</p></div>
        <div class="first-note"><b>✨ 처음 한 번, 내 캐릭터를 꾸며 주세요!</b>부위를 고르고 마음에 드는 걸 누른 뒤 맨 아래 <u>이 모습으로 광장 입장</u>을 누르면 끝이에요.<br>그대로가 좋으면 바로 눌러도 돼요.</div>
        <div class="ed-screen">
          <div class="ed-frame">
            <div class="ed-hud"><b class="${d.style.gender}">${esc(d.name)}</b><span class="me-tbl">${tableOf(id) ? "🍽 " + esc(tableLabel(tableOf(id))) : ""}</span></div>
            <div class="ed-cloud c1"></div><div class="ed-cloud c2"></div>
            <div class="ed-hill"></div>
            <div class="ed-ground"></div>
            <div class="ed-pv"><div class="ed-bub" hidden></div><canvas width="${PW}" height="${PH}"></canvas></div>
          </div>
          <label class="ed-say"><span>💬</span><input maxlength="40" value="${esc(E.message)}" placeholder="올해 한마디 (말풍선으로 나와요)" enterkeyhint="done"><i class="cnt">0/40</i></label>
        </div>
        <div class="ed-cats"></div>
        <div class="ed-panel"><div class="ed-ph"></div><div class="parts"></div></div>
        <div class="ed-tools"><button class="ed-ab pink" data-act="rand"><i>🎲</i>랜덤</button><button class="ed-ab blue" data-act="undo"><i>↺</i>처음대로</button></div>
        <div class="cta-bar"><button class="btn" data-act="save">► 저장하고 광장에 반영</button><div class="msg"></div></div>
        ${lock ? "" : `<button class="btn sub" data-act="other">다른 사람 입장하기</button>`}
      </div>`;
    if (lock) {
      document.body.classList.add("chatting"); wasAdmin = isAdmin(id);
      root.innerHTML = `
        <div class="mob">
          <header class="mob-head">
            <div class="mob-brand">🎄 2026 유플리트 송년회</div>
            <img class="mob-av" src="${avatarURL(id, 2)}" alt="">
            <div class="who"><b class="${d.style.gender}">${esc(d.name)} 님</b><small><span class="me-tbl">${tableOf(id) ? "🍽 " + esc(tableLabel(tableOf(id))) : ""}</span>2026 유플리트 송년회</small></div>
            ${isAdmin(id) && onController ? `<button class="btn ctl-btn" data-act="ctl">🎮</button>` : ""}${isAdmin(id) ? `<a class="btn ctl-btn" href="admin.html" aria-label="관리자 설정">⚙️</a>` : ""}
            <button class="btn sub ctl-btn" data-act="watch" aria-label="광장 보기">📺</button>
            <button class="btn sub${isAdmin(id) ? " ctl-btn" : ""}" data-act="edit" aria-label="캐릭터 수정">${isAdmin(id) ? "✏️" : "캐릭터 수정"}</button>
          </header>
          <div class="mob-quiz" hidden></div>
          <div class="mob-award" hidden></div>
          <div class="mob-sync" hidden></div>
          <div class="mob-race" hidden></div>
          <div class="mob-cho" hidden></div>
          <div class="mob-home">
            <div class="hm-card">
              <div class="hm-stage">
                <div class="ed-cloud c1"></div><div class="ed-cloud c2"></div><div class="ed-hill"></div><div class="ed-ground"></div>
                <div class="hm-fig"><span class="hm-pop"></span><img class="hm-av" src="${avatarURL(id, 6)}" alt=""></div>
                <div class="hm-id">
                  <div class="hm-name ${d.style.gender}">${esc(d.name)}<small>님</small></div>
                  <div class="hm-tbl">${tableOf(id) ? `<small>우리 팀</small><b>${esc(tableLabel(tableOf(id)))}</b>` : `<small>테이블</small><b>배정 전</b>`}</div>
                </div>
              </div>
              <div class="hm-live mob-live">${sub}</div>
            </div>
            <div class="hm-game"><div class="hm-gh">◆ NEXT STAGE ◆</div><b>🎮 잠시 후 테이블 대항 게임!</b><p>진행자가 게임을 시작하면 <u>이 화면이 바로 게임판으로</u> 바뀌어요.<br>휴대폰을 켜 둔 채 기다려 주세요 📱</p><div class="hm-blink">► 게임 시작 대기 중 ◄</div></div>
            <div class="hm-h"><b>POWER-UPS</b> 누르면 광장의 내 캐릭터가 따라 해요</div>
          </div>
          <div class="mob-emo">${EMOTES.map(([k, e, l]) => `<button type="button" data-emo="${k}" aria-label="${l}" title="${l}"${k === "kick" && !isAdmin(id) ? " hidden" : ""}><i>${e}</i><span>${l}</span></button>`).join("")}</div>
          <div class="mob-sheet" hidden><button class="btn sub close" data-act="close">닫기 ✕</button>${editor}</div>
        </div>`;
      const sheet = root.querySelector(".mob-sheet");
      // OX 퀴즈: 진행 중엔 채팅 대신 문제 + O/X 버튼(이모티콘은 그대로)
      const qbox = root.querySelector(".mob-quiz"), mob = root.querySelector(".mob");
      renderQuiz = () => {
        const q = quizState;
        mob.classList.toggle("quizzing", !!q);
        qbox.hidden = !q;
        if (!q) return;
        if (q.board) { qbox.innerHTML = mobRank("OX QUIZ · 중간 점수", q.startScores || {}); return; } // 📊 운영자가 중간 점수판을 띄웠을 때
        if (q.phase === "ready") { qbox.innerHTML = `<div class="qz-end">⭕❌ OX 퀴즈 운동장에 도착!<br><small>곧 첫 문제가 나와요. 휴대폰을 들고 기다려 주세요</small></div>`; return; }
        if (q.phase === "end") { qbox.innerHTML = mobRank("OX QUIZ RESULT", q.startScores || {}); return; }
        if (q.phase === "award") { const myT = me !== null ? tableOf(me) : "", ks = Object.keys(q.gain || {}); qbox.innerHTML = `<div class="sy-in"><div class="sy-n">SURVIVORS</div><div class="sy-q">끝까지 살아남은 테이블</div><div class="sy-win"><small>테이블마다 +100</small><div>${ks.map((t) => `<b class="${t === myT ? "me" : ""}">${esc(tableLabel(t))}</b>`).join("") || "<small>없어요</small>"}</div>${q.gain?.[myT] ? "<p>🎉 우리 테이블 +100점!</p>" : ""}</div></div>`; return; }
        const pick = myPick[q.idx], out = (q.out || []).includes(id) && q.phase !== "reveal", rev = q.phase === "reveal" || out;
        const res = out || (q.void && q.phase === "reveal" && (q.out || []).includes(id)) ? `<b class="ng">탈락했어요 💀 구경 모드</b>` : q.void && q.phase === "reveal" ? `<b class="ok">🚫 이번 문제는 무효! 다시 살아났어요 😮‍💨</b>` : rev ? (pick ? (pick === q.a ? `<b class="ok">⭕ 정답! 살아남았어요 🎉</b>` : `<b class="ng">탈락… 💀</b>`) : `<b class="ng">안 골라서 탈락… 💀</b>`) : pick ? `${pick} 쪽으로 이동했어요` : "O 또는 X를 골라 주세요";
        qbox.innerHTML = `${q.phase === "ask" && !out ? timerTag(q.endAt, q.dur) : ""}<div class="qz-n">Q${q.idx + 1}${q.total ? ` / ${q.total}` : ""}</div><div class="qz-q">${esc(q.q)}</div>
          <div class="qz-btns"><button data-pick="O" class="o ${pick === "O" ? "on" : ""} ${rev && q.a === "O" ? "ans" : ""}" ${rev ? "disabled" : ""}>O</button><button data-pick="X" class="x ${pick === "X" ? "on" : ""} ${rev && q.a === "X" ? "ans" : ""}" ${rev ? "disabled" : ""}>X</button></div>
          <div class="qz-st">${res}</div>${q.phase === "reveal" && q.exp ? `<p class="qz-exp">${esc(q.exp)}</p>` : ""}`;
      };
      qbox.addEventListener("click", async (e) => {
        const b = e.target.closest("[data-pick]"); if (!b || !quizState || quizState.phase !== "ask") return;
        const prev = myPick[quizState.idx]; myPick[quizState.idx] = b.dataset.pick; renderQuiz();
        try { await sendQuizVote(id, b.dataset.pick); } catch (err) { myPick[quizState.idx] = prev; renderQuiz(); if (err.message === "closed") alert("투표가 마감됐어요"); }
      });
      renderQuiz();
      // 🏆 시상 중: 광장 무대와 같은 내용을 폰에도 크게(멀리서 스크린이 안 보여도 OK)
      const abox = root.querySelector(".mob-award");
      renderAward = () => {
        const sh = awardState;
        mob.classList.toggle("awarding", !!sh);
        abox.hidden = !sh;
        if (!sh) return;
        const chip = (t, line) => `<span class="aw-chip${line ? " line" : ""}">${esc(t)}</span>`;
        const names = (ids) => `<div class="aw-ppl">${ids.filter((i) => ALL[i]).map((i) => `<div><img alt="" src="${avatarURL(i, 3)}"><b>${esc(ALL[i].name)}</b>${ALL[i].rank ? `<small>${esc(ALL[i].rank)}</small>` : ""}</div>`).join("")}</div>`;
        let h = "";
        if (sh.kind === "gift") {
          const gs = (sh.gifts || []).filter((g) => typeof g === "object"), op = new Set(sh.opened || []);
          const src = (g) => (g.v ? `${API}/api/gift/img?sid=${sh.sid}&n=${g.n}&v=${g.v}` : "");
          const lg = sh.last && Date.now() - (sh.lastAt || 0) < 15000 ? gs.find((g) => g.n === sh.last) : null;
          const lg2 = lg && sh.last2 ? gs.find((g) => g.n === sh.last2) : null;
          h = `${chip("2026 UPPY AWARD")}<div class="aw-big">${esc(sh.title)}</div>${[lg, lg2].filter(Boolean).map((x) => `<div class="aw-mid">🎁 ${x.n}번 · ${esc(x.name)}</div>${x.v ? `<img class="aw-gimg" alt="" src="${src(x)}">` : ""}`).join("")}
            <div class="aw-tiles">${gs.map((g) => [g, Math.sin(sh.sid * 97.13 + g.n * 12.9898) * 43758.5453 % 1]).sort((a, b) => a[1] - b[1]).map(([g]) => `<div class="${op.has(g.n) ? "off" : ""}">${g.v ? `<img alt="" src="${src(g)}">` : `<span>🎁</span>`}<b>${esc(g.name)}</b></div>`).join("")}</div>`;
        } else if (sh.kind === "cover") h = `${chip("2026 UPPY AWARD")}<div class="aw-big">${esc(sh.title)}</div>`;
        else if (sh.kind === "ranking") h = sh.step === 0 ? `${chip("2026 UPPY AWARD")}<div class="aw-big">${esc(sh.title)}</div><p>🏆 테이블 게임 점수<br>최종 등수를 곧 공개합니다!</p>` : mobRank(sh.title || "최종 순위", mobScores); // 공개: 우리 테이블 등수 + 전체 순위
        else if (sh.kind === "upleaders") {
          const c = [sh.winner, ...(sh.rivals || [])].filter((i) => i >= 0);
          h = sh.step === 0 ? `${chip("올해의 유플리더스")}<div class="aw-big">${esc(sh.title)}</div>${sh.desc ? `<p>${esc(sh.desc)}</p>` : ""}${sh.prizeOn && sh.prize ? `<div class="aw-prize">상금 : ${esc(sh.prize)}</div>` : ""}`
            : sh.step === 1 ? `${chip("올해의 유플리더스")}<div class="aw-big">${esc(sh.title)}</div><div class="aw-mid">후보</div>${names(c)}`
            : `${chip(sh.title)}${sh.descTitle ? `<div class="aw-mid">${esc(sh.descTitle)}</div>` : ""}${sh.quote ? `<p>${esc(sh.quote)}</p>` : ""}`;
        } else if (sh.kind === "longsvc") {
          const big = esc(sh.years && !sh.title.includes(sh.years) ? `${sh.years} ${sh.title}` : sh.title);
          h = sh.step === 0 ? `<div class="aw-big">${big}</div>` // 작은 '장기근속상' 칩 없이 상 이름만
            : sh.step === 1 ? `<div class="aw-mid">${big}</div>${sh.prize ? `<div class="aw-prize">상금 : ${esc(sh.prize)}</div>` : ""}${names(sh.people || [])}`
            : `<div class="aw-chips"><span class="aw-chip">${big}</span></div>${sh.descTitle ? `<div class="aw-mid">${esc(sh.descTitle)}</div>` : ""}${sh.desc ? `<p>${esc(sh.desc)}</p>` : ""}`;
        } else if (sh.kind === "special") {
          h = sh.step === 0 ? `${chip("특별상")}<div class="aw-big">${esc(sh.title)}</div>` // ① 수상자는 아직 비밀
            : sh.step === 1 ? `${chip("특별상")}<div class="aw-big">${esc(sh.title)}</div>${names(sh.people || [])}`
            : `${chip("특별상")}<div class="aw-big">${esc(sh.title)}</div>${names(sh.people || [])}${sh.desc ? `<p>${esc(sh.desc)}</p>` : ""}<div class="aw-cg">CONGRATULATIONS!</div>`;
        } else if (sh.kind === "credits") {
          // 🎬 엔딩 크레딧: ① 상영(내 캐릭터·이름) ② 타이틀(NEW GAME 잠금 해제) ③ 새 게임 타이틀
          h = sh.step === 0 ? `${chip("ENDING CREDITS")}<div class="aw-big">${esc(sh.title || "1회차 CLEAR")}</div><p>🎬 올해의 수상자 이름이<br>스크린에 올라가요.</p>${me !== null && ALL[me] ? names([me]) : ""}`
            : sh.step === 1 ? `${chip("U PLEAT · 1회차")}<div class="aw-mid" style="color:#6a6488;text-shadow:none">CONTINUE</div><div class="aw-big"><i style="display:inline-block;width:.42em;height:.55em;margin-right:.25em;background:#ffd84a;clip-path:polygon(0 0,100% 50%,0 100%)"></i>NEW GAME</div><p>🔓 NEW GAME 잠금 해제</p>`
            : `${chip("NEW GAME")}<div class="aw-big">${esc(sh.sub || "2027")}</div><div class="aw-mid">U PLEAT · 2회차</div><div class="aw-cg">PRESS START${sh.sub ? " · 2027" : ""}</div>`;
        } else {
          h = sh.step === 0 ? `${chip("프로젝트 공로상")}<div class="aw-big">${esc(sh.title)}</div>`
            : sh.step === 1 ? `${chip(sh.title)}${sh.sub ? `<div class="aw-mid">${esc(sh.sub)}</div>` : ""}${names(sh.people || [])}`
            : `<div class="aw-chips">${chip(sh.sub || "프로젝트 공로상")}</div><div class="aw-mid">${esc(sh.descTitle || sh.title)}</div>${sh.desc ? `<p>${esc(sh.desc)}</p>` : ""}<div class="aw-cg">CONGRATULATIONS!</div>`;
        }
        abox.innerHTML = `<div class="aw-in">${h}</div>`;
      };
      renderAward();
      // 🔗 싱크로율: 다 같이 같은 답을 골라야 하는 게임(말하지 않고!)
      const sbox = root.querySelector(".mob-sync");
      renderSync = () => {
        const q = syncState;
        mob.classList.toggle("syncing", !!q);
        sbox.hidden = !q;
        if (!q) return;
        if (q.board) { sbox.innerHTML = mobRank("SYNC TEST · 중간 점수", q.startScores || {}); return; }
        if (q.phase === "ready") { sbox.innerHTML = `<div class="sy-in"><div class="sy-n">SYNC TEST</div><div class="sy-q">🔗 싱크로율 테스트</div><p>① 질문이 나오면 <b>가장 많은 사람이 고를 것 같은 답</b>을 골라요.<br>② 공개하면 다 같이 고른 답으로 모여요.<br>③ 정답 자리에 선 <b>한 사람마다 우리 테이블 +100점!</b><br>답이 동점이면 모두 정답이에요.<br>말하면 반칙! 눈빛으로만 🤫</p></div>`; return; }
        const myT = me !== null ? tableOf(me) : "";
        if (q.phase === "end") { sbox.innerHTML = mobRank("RESULT", q.startScores || {}); return; }
        const pick = syncPick[q.idx], rev = q.phase === "reveal", len = Math.max(...q.opts.map((o) => [...o].length));
        // 정답 = 가장 많이 고른 답(동점이면 모두). 예전 서버 형식(best 하나)도 읽는다
        const B = !rev ? [] : Array.isArray(q.bests) ? q.bests : q.best >= 0 && q.counts?.[q.best] ? [q.best] : [];
        sbox.innerHTML = `<div class="sy-in">${q.phase === "ask" ? timerTag(q.endAt, q.dur) : ""}<div class="sy-n">Q${q.idx + 1} / ${q.total}</div><div class="sy-q">${esc(q.q)}</div>
          <div class="sy-btns n${q.opts.length}${len > 10 ? " long" : ""}${len > 15 ? " xl" : ""}">${q.opts.map((o, i) => `<button data-spick="${i}" class="${pick === i ? "on" : ""} ${B.includes(i) ? "best" : ""}" style="--c:${SYNC_COLORS[i]}" ${rev ? "disabled" : ""}>${esc(o)}${rev ? `<small>${q.counts?.[i] ?? 0}명</small>` : ""}</button>`).join("")}</div>
          ${rev ? `<div class="sy-win">${B.length > 1 ? `<span class="sy-tie">🤝 동점! 정답이 ${B.length}개</span>` : ""}${Object.keys(q.gain || {}).length ? `<small>정답 고른 사람 1명당 +100</small><div>${Object.keys(q.gain).sort((a, b) => q.gain[b] - q.gain[a] || a.localeCompare(b, "ko", { numeric: true })).map((t) => `<b class="${t === myT ? "me" : ""}">${esc(tableLabel(t))} +${q.gain[t]}</b>`).join("")}</div>${q.gain[myT] ? `<p>🎉 우리 테이블 +${q.gain[myT]}점!</p>` : ""}` : `<small>점수 받은 팀이 없어요</small>`}</div>` : ""}
          <div class="sy-st">${rev ? (B.includes(pick) ? "찌찌뽕! 🙌 나도 정답" : pick === undefined ? "안 골랐어요" : "아깝다 😅") : pick !== undefined ? "골랐어요! 바꿔도 돼요" : "모두가 고를 것 같은 답은?"}</div></div>`;
      };
      sbox.addEventListener("click", async (e) => {
        const b = e.target.closest("[data-spick]"); if (!b || !syncState || syncState.phase !== "ask") return;
        const prev = syncPick[syncState.idx]; syncPick[syncState.idx] = +b.dataset.spick; renderSync();
        try { await sendSyncVote(id, +b.dataset.spick); } catch { syncPick[syncState.idx] = prev; renderSync(); }
      });
      renderSync();
      // 🏃 테이블 달리기: 화면을 연타 → 5초마다 모아서 전송(끝나면 남은 것도)
      const rbox = root.querySelector(".mob-race");
      let taps = 0, sent = 0, myTotal = 0, flushT = 0, tick = 0, raceKey = "", raceAbort = null;
      const flush = async () => { const n = taps - sent; if (n <= 0 || !raceState || /[?&]syncdemo/.test(location.search)) return; // 미리보기는 서버로 안 보냄
        sent = taps; try { await sendRaceTap(id, n, tableOf(id)); } catch { sent -= n; } };
      renderRace = () => {
        const r = raceState, myT = tableOf(id);
        mob.classList.toggle("racing", !!r); rbox.hidden = !r;
        const key = r ? r.phase + (r.startAt || "") : "";
        // 달리는 중엔 합계 알림이 0.8초마다 와도 화면·타이머를 다시 만들지 않는다
        if (r && r.phase === "run" && key === raceKey && rbox.querySelector(".rc-tap")) return;
        clearInterval(tick); clearInterval(flushT); raceAbort?.abort(); raceAbort = null;
        if (!r) { raceKey = ""; return; }
        if (key !== raceKey) { if (raceKey.startsWith("run") && r.phase === "end") flush(); raceKey = key; if (r.phase !== "end") { taps = 0; sent = 0; } }
        if (r.phase === "ready") { rbox.innerHTML = `<div class="rc-in"><div class="sy-n">TABLE RACE${r.practice ? " · 연습 판" : ""}</div><div class="sy-q">🏃 테이블 달리기</div><div class="rc-tb">${myT ? `우리 팀 <b>${esc(tableLabel(myT))}</b>` : "테이블 배정이 없어서 응원만 해요 📣"}</div><p>출발 신호가 나오면 20초 동안<br><b>왼발 · 오른발을 번갈아</b> 최대한 빨리!<br>같은 발을 연속으로 누르면 안 쳐져요<br>${r.practice ? "<b>🧪 연습 판 · 점수는 없어요</b>" : "1·2·3등 테이블 +300 · +200 · +100"}</p></div>`; return; }
        if (r.phase === "end" && r.showRank) { rbox.innerHTML = mobRank("TABLE RACE RESULT", r.startScores || {}); return; }
        if (r.phase === "end") {
          const tbs = Object.keys(r.totals || {}).map((t) => ({ t, avg: (r.totals[t] || 0) / (r.players[t] || 1) })).sort((a, b) => b.avg - a.avg), rank = tbs.findIndex((x) => x.t === myT) + 1;
          rbox.innerHTML = `<div class="rc-in"><div class="sy-n">${r.practice ? "🧪 연습 끝! 곧 본게임" : "FINISH"}</div><div class="sy-q">${rank === 1 ? "🏆 우리 팀 1등!" : rank ? `우리 팀 ${rank}등` : "경기 끝!"}</div>
            ${r.gain?.[myT] ? `<div class="sy-win"><p>우리 테이블 +${r.gain[myT]}점!</p></div>` : ""}<ol class="rc-rank">${tbs.slice(0, 5).map((x, i) => `<li class="${x.t === myT ? "me" : ""}"><b>${i + 1}</b>${esc(tableLabel(x.t))}<small class="rc-avg">평균 ${x.avg.toFixed(1)}걸음 · ${r.players?.[x.t] || 0}명</small>${r.gain?.[x.t] ? `<i>+${r.gain[x.t]}</i>` : ""}</li>`).join("")}</ol></div>`;
          return;
        }
        // 달리는 중(카운트다운 포함)
        rbox.innerHTML = `<div class="rc-in run"><div class="rc-time"></div><div class="rc-feet"><button class="rc-tap rc-foot l" data-f="L" ${myT ? "" : "disabled"}><svg viewBox="0 0 40 56" class="ft" aria-hidden="true"><path d="M13 22c-5 6-6 16-4 24 2 7 8 9 13 8 6-1 9-7 8-14-1-6-3-9-2-14 1-4-1-6-4-7-4-1-8 0-11 3z"/><circle cx="9" cy="12" r="5"/><circle cx="17" cy="7" r="3.6"/><circle cx="24" cy="7" r="3.2"/><circle cx="30" cy="10" r="2.8"/><circle cx="34" cy="15" r="2.4"/></svg><b>왼발</b></button><button class="rc-tap rc-foot r" data-f="R" ${myT ? "" : "disabled"}><svg viewBox="0 0 40 56" class="ft" aria-hidden="true"><path d="M13 22c-5 6-6 16-4 24 2 7 8 9 13 8 6-1 9-7 8-14-1-6-3-9-2-14 1-4-1-6-4-7-4-1-8 0-11 3z"/><circle cx="9" cy="12" r="5"/><circle cx="17" cy="7" r="3.6"/><circle cx="24" cy="7" r="3.2"/><circle cx="30" cy="10" r="2.8"/><circle cx="34" cy="15" r="2.4"/></svg><b>오른발</b></button></div><div class="rc-tb">${myT ? esc(tableLabel(myT)) : "응원 중 📣"}</div></div>`;
        const tm = rbox.querySelector(".rc-time"), btn = rbox.querySelector(".rc-feet"), feet = [...rbox.querySelectorAll(".rc-foot")];
        // 왼발·오른발을 번갈아 눌러야 1번(어느 발로 시작해도 OK). 같은 발 연타는 무시
        // 두 손가락 동시 연타 방지: ① 한 발을 누르고 있는 동안 반대 발은 잠김(손을 떼야 풀림)
        // ② 앞 걸음과 STEP_GAP ms 안에 들어온 터치는 '동시'로 보고 버림(사람이 번갈아 누르는 최고 속도보다 짧게)
        const STEP_GAP = 70;
        let lastFoot = "", lastAt = 0;
        const held = new Map(); // pointerId → "L"/"R"
        const isHeld = (s) => [...held.values()].includes(s);
        const paint = () => feet.forEach((f) => { const s = f.dataset.f, other = s === "L" ? "R" : "L";
          f.classList.toggle("on", isHeld(s)); f.classList.toggle("off", isHeld(other)); f.classList.toggle("next", !!lastFoot && s !== lastFoot && !isHeld(s) && !isHeld(other)); });
        const release = (e) => { if (held.delete(e.pointerId)) paint(); };
        for (const f of feet) f.addEventListener("pointerdown", (e) => {
          e.preventDefault(); const s = f.dataset.f, other = s === "L" ? "R" : "L";
          if (isHeld(other)) return; // 반대 발을 아직 누르고 있음 → 잠김(흔들지도 않음)
          held.set(e.pointerId, s); try { f.releasePointerCapture?.(e.pointerId); } catch {} paint();
          const t = raceNow(); if (t < r.startAt || t > r.endAt) return;
          if (s === lastFoot) return; // 같은 발 연속은 안 쳐짐(누른 모양만 보임)
          const now = performance.now(); if (now - lastAt < STEP_GAP) return; // 거의 동시에 들어온 터치
          lastFoot = s; lastAt = now; taps++; paint();
        });
        // 손을 뗀 곳이 버튼 밖이어도 풀리도록 문서 전체에서 받는다(다음 화면을 그리면 held도 새로 만들어짐)
        raceAbort = new AbortController(); const sig = { signal: raceAbort.signal };
        for (const ev of ["pointerup", "pointercancel"]) document.addEventListener(ev, release, sig);
        window.addEventListener("blur", () => { held.clear(); paint(); }, sig);
        const upd = () => {
          const t = raceNow();
          if (t < r.startAt) { tm.textContent = Math.ceil((r.startAt - t) / 1000) || "GO"; tm.className = "rc-time cd"; btn.classList.add("wait"); }
          else if (t <= r.endAt) { tm.textContent = ((r.endAt - t) / 1000).toFixed(1) + "초"; tm.className = "rc-time"; btn.classList.remove("wait"); }
          else { tm.textContent = "끝! 집계 중…"; btn.classList.add("wait"); clearInterval(tick); clearInterval(flushT); flush(); }
        };
        upd(); tick = setInterval(upd, 100); flushT = setInterval(flush, 5000);
      };
      renderRace();
      // 🔤 초성 퀴즈: 초성을 보고 정답 입력 → 맞히면 몇 등인지(+점수). 아래엔 광장과 같은 실시간 정답자 명단
      const cbox = root.querySelector(".mob-cho");
      let choKey = "", choMsg = "", choSeen = 0, choDone = ""; // choDone: 서버가 '우리 테이블은 이미 맞힘'이라고 답한 문제(방송이 늦게 와도 바로 막음)
      // 실시간 정답자: 1~5등 점수 칸(문제 푸는 중엔 빈 칸도 '?'로 보여 남은 보상을 알림) + 내가 그 밖이면 내 줄 + 나머지 수
      const choLive = (c) => {
        const sv = c.solved || [], lad = c.pts || [], n = Math.max(c.phase === "ask" ? lad.length : 0, Math.min(sv.length, 5)), mi = sv.findIndex((x) => x.id === id);
        const row = (x, i) => `<li class="${x.id === id ? "me" : ""}${lad.length && i >= lad.length ? " nr" : ""}${i >= choSeen ? " new" : ""}"><b>${i + 1}등</b><img alt="" src="${avatarURL(x.id, 2, true)}"><span>${esc(ALL[x.id]?.name || "")}${x.id === id ? " <small>나</small>" : ""}</span><i>${esc(tableLabel(x.t))}</i>${x.pts ? `<u>+${x.pts}</u>` : ""}</li>`;
        const rows = Array.from({ length: n }, (_, i) => (sv[i] ? row(sv[i], i) : `<li class="slot"><b>${i + 1}등</b><s>?</s><span></span><u>+${lad[i]}</u></li>`)).join("") + (mi >= n ? row(sv[mi], mi) : "");
        const more = sv.length - Math.min(sv.length, n) - (mi >= n ? 1 : 0);
        choSeen = sv.length;
        return `<div class="ch-lh">실시간 정답자 <b>${sv.length}</b>명</div><ol class="ch-sv">${rows}</ol>${more > 0 ? `<div class="ch-more">외 ${more}명 정답</div>` : ""}`;
      };
      renderCho = () => {
        const c = choState; mob.classList.toggle("choing", !!c); cbox.hidden = !c;
        if (!c) { choKey = ""; return; }
        if (c.board) { cbox.innerHTML = mobRank("INITIAL QUIZ · 중간 점수", c.startScores || {}); choKey = "board"; return; }
        const key = c.phase + c.idx, sv = c.solved || [], lad = c.pts || [], mine = sv.findIndex((x) => x.id === id), my = sv[mine];
        // 테이블마다 한 번만: 같은 테이블 사람이 이미 맞혔으면 내 입력은 막고 누가 몇 등으로 맞혔는지 보여 준다
        const myT = tableOf(id), mi2 = !my && myT ? sv.findIndex((x) => x.t === myT) : -1, mate = mi2 >= 0 ? sv[mi2] : null, tdone = !my && (mate || choDone === "ask" + c.idx);
        // 입력 중엔 입력칸(키보드·쓰던 글자)은 그대로 두고 정답자 명단만 바꾼다
        if (c.phase === "ask" && key === choKey && mine < 0 && !tdone && cbox.querySelector("input")) { const lv = cbox.querySelector(".ch-live"); if (lv) lv.innerHTML = choLive(c); return; }
        if (key !== choKey) { choMsg = ""; if (!key.startsWith("reveal")) choSeen = 0; } choKey = key;
        if (c.phase === "ready") { cbox.innerHTML = `<div class="sy-in"><div class="sy-n">INITIAL QUIZ</div><div class="sy-q">🔤 초성 퀴즈</div><p>초성을 보고 정답을 입력해요.<br><b>먼저 맞힌 ${lad.length ? `${lad.length}명` : "순서"}</b>${lad.length ? "의 테이블에 점수!" : "대로 기록돼요!"}<br>한 테이블은 한 명만 — 누가 맞히면 그 테이블은 끝!</p>${lad.length ? `<div class="ch-lad">${lad.map((p, i) => `<span><b>${i + 1}등</b>+${p}</span>`).join("")}</div>` : ""}</div>`; return; }
        if (c.phase === "end") { cbox.innerHTML = mobRank("INITIAL QUIZ RESULT", c.startScores || {}); return; }
        const tiles = `<div class="ch-tiles">${[...(c.cho || "")].map((ch) => ch === " " ? `<i class="sp"></i>` : `<i>${esc(ch)}</i>`).join("")}</div>`;
        const live = `<div class="ch-live">${choLive(c)}</div>`;
        // 내 결과: 'N등' 크게 + 우리 테이블 +점수(점수 칸 밖이거나 테이블이 없으면 그 이유)
        const myRes = my ? `<div class="ch-rank">${mine + 1}<small>등</small>${my.pts ? `<u>+${my.pts}점</u>` : ""}</div>${my.pts ? `<div class="ch-win">${esc(tableLabel(my.t))} 점수에 더했어요</div>` : `<div class="sy-st">${lad.length && mine >= lad.length ? `점수는 ${lad.length}등까지예요` : my.t ? "" : "테이블이 없어 점수는 없어요"}</div>`}` : "";
        if (c.phase === "reveal") { cbox.innerHTML = `<div class="sy-in"><div class="sy-n">Q${c.idx + 1} / ${c.total}</div>${tiles}<div class="sy-q">정답: ${esc(c.answer || "")}</div>${my ? myRes : `<div class="sy-st">다음 문제를 기다려요</div>`}${live}</div>`; return; }
        if (my) { cbox.innerHTML = `<div class="sy-in">${timerTag(c.endAt, c.dur)}<div class="sy-n">Q${c.idx + 1} / ${c.total}</div>${tiles}<div class="sy-q">정답! 🎉</div>${myRes}${live}</div>`; return; }
        if (tdone) { cbox.innerHTML = `<div class="sy-in">${timerTag(c.endAt, c.dur)}<div class="sy-n">Q${c.idx + 1} / ${c.total}</div>${tiles}<div class="sy-q">이미 정답을 맞췄어요! 🎉</div><div class="ch-win">${esc(tableLabel(myT))}${mate ? ` · ${esc(ALL[mate.id]?.name || "")}님이 ${mi2 + 1}등${mate.pts ? ` +${mate.pts}점` : ""}` : ""}</div><div class="sy-st">한 테이블은 한 번만 맞힐 수 있어요</div>${live}</div>`; return; }
        cbox.innerHTML = `<div class="sy-in">${timerTag(c.endAt, c.dur)}<div class="sy-n">Q${c.idx + 1} / ${c.total}</div>${tiles}${c.hint ? `<p>💡 ${esc(c.hint)}</p>` : ""}
          <form class="ch-form"><input type="text" autocomplete="off" enterkeyhint="send" placeholder="정답 입력"><button class="btn">제출</button></form><div class="sy-st">${esc(choMsg)}</div>${live}</div>`;
        const f = cbox.querySelector("form"), inp = f.querySelector("input");
        f.addEventListener("submit", async (e) => {
          e.preventDefault(); const v = inp.value.trim(); if (!v) return;
          const st = (t) => { if (inp.isConnected) cbox.querySelector(".sy-st").textContent = t; }; // 그새 화면이 바뀌었으면(정답 공개 등) 건드리지 않음
          try { const r = await sendChoAnswer(id, v, tableOf(id)); if (r.ok) { choMsg = ""; st("⭕ 정답!"); return; } if (r.tableDone) { choDone = "ask" + c.idx; renderCho(); return; } choMsg = "❌ 땡! 다시 해 봐요"; if (!inp.isConnected) return; inp.value = ""; inp.focus(); st(choMsg); inp.classList.remove("ng"); void inp.offsetWidth; inp.classList.add("ng"); }
          catch (err) { st(err.message === "closed" ? "⏱ 시간이 끝났어요" : "전송에 실패했어요"); }
        });
      };
      renderCho();
      // 채팅은 없앴다(메인 화면 채팅창 삭제) — 홈은 내 캐릭터·이름·테이블 + 이모티콘 + 게임 안내
      const live = root.querySelector(".mob-live"), av = root.querySelector(".mob-av"), hav = root.querySelector(".hm-av"), pop = root.querySelector(".hm-pop");
      const hop = (emo) => {
        for (const el of [av, hav]) { el.classList.remove("hop"); void el.offsetWidth; el.classList.add("hop"); }
        if (emo) { pop.textContent = emo; pop.classList.remove("go"); void pop.offsetWidth; pop.classList.add("go"); }
      };
      let liveT = 0;
      root.querySelector(".mob-emo").addEventListener("click", async (e) => {
        const b = e.target.closest("[data-emo]"); if (!b) return;
        const em = emoteOf(b.dataset.emo);
        if (em[0] === "kick") { if (isAdmin(id)) kickPick(); return; }
        hop(em[1]);
        b.classList.add("on"); setTimeout(() => b.classList.remove("on"), 300);
        try {
          await sendEmote(id, em[0]);
          live.textContent = `${em[1]} 광장에서 ${em[2]} 중!`;
        } catch (err) { live.textContent = err.message === "slow down" ? "조금 천천히 눌러 주세요" : "전송에 실패했어요"; }
        clearTimeout(liveT); liveT = setTimeout(() => (live.textContent = "광장에 내 캐릭터가 있어요"), 2200);
      });
      // 👊 날리기: 광장에 있는 사람 중 한 명을 골라서 날린다
      const kickPick = () => {
        const E = entries(), ids = [...E.keys()].filter((i) => i !== id && ALL[i]).sort((a, b) => ALL[a].name.localeCompare(ALL[b].name, "ko"));
        const box = document.createElement("div"); box.className = "agate kpick";
        box.innerHTML = `<div class="agate-box"><b>👊 누구를 퇴장시킬까요?</b><p>고르면 내 캐릭터가 달려가서 광장 밖으로 날려 보내고, 명단에서도 빠져요.</p><input type="search" placeholder="이름 검색" autocomplete="off"><ul class="hits"></ul><button type="button" class="btn sub" data-x>취소</button></div>`;
        const qi = box.querySelector("input"), ul = box.querySelector(".hits");
        const fill = () => {
          const t = qi.value.replace(/\s+/g, ""), hit = ids.filter((i) => !t || ALL[i].name.includes(t));
          ul.innerHTML = hit.length ? hit.slice(0, 40).map((i) => `<li><button type="button" data-k="${i}"><img src="${avatarURL(i, 2, true)}" alt=""><span class="${ALL[i].style.gender}">${esc(ALL[i].name)}</span>${ALL[i].rank ? `<small class="rk">${ALL[i].rank}</small>` : ""}</button></li>`).join("") : `<li class="none">${ids.length ? "그런 이름은 광장에 없어요" : "아직 광장에 아무도 없어요"}</li>`;
        };
        qi.addEventListener("input", fill); qi.addEventListener("compositionend", fill);
        box.addEventListener("click", async (ev) => {
          if (ev.target === box || ev.target.closest("[data-x]")) { box.remove(); return; }
          const k = ev.target.closest("[data-k]"); if (!k) return;
          const tid = +k.dataset.k;
          if (!confirm(`${ALL[tid].name} 님을 퇴장시킬까요?`)) return;
          box.remove();
          hop("👊");
          try { await sendEmote(id, "kick", tid); live.textContent = `👊 ${ALL[tid].name} 님 퇴장시키는 중!`; }
          catch (err) { live.textContent = err.message === "slow down" ? "퇴장은 5초에 한 번만 돼요" : "전송에 실패했어요"; }
          clearTimeout(liveT); liveT = setTimeout(() => (live.textContent = "광장에 내 캐릭터가 있어요"), 2600);
        });
        fill(); document.body.appendChild(box);
      };
      root.querySelector(".mob").addEventListener("click", (e) => {
        const act = e.target.closest("[data-act]")?.dataset.act;
        if (act === "ctl") { onController(); return; }
        if (act === "watch") { watchPlaza(); return; }
        // 관리자 버튼은 관리자 화면에서만(꾸미기의 🎲 랜덤과 이름이 겹쳐 사고 났던 적 있음)
        if (["adminrand", "wipe", "office", "cheersall", "mplay", "mpause", "reload"].includes(act) && !isAdmin(id)) return;
        if (act === "adminrand") { adminRandom(entries); return; }
        if (act === "wipe") { adminWipe(id); return; }
        if (act === "office") { adminSignal("/api/office", { toggle: true }); return; }
        if (act === "cheersall") { sendCheers().catch(() => {}); return; }
        if (act === "mplay" || act === "mpause") { adminSignal("/api/music", { play: act === "mplay" }); return; }
        if (act === "reload") { if (confirm("🔄 광장 모니터 화면을 새로고침할까요?\n(참가자 휴대폰은 그대로예요)")) adminSignal("/api/reload", {}); return; }
        if (act === "edit") { sheet.hidden = false; sheet.scrollTop = 0; }
        if (act === "close") { sheet.hidden = true; root.querySelector(".mob-av").src = avatarURL(id, 2); root.querySelector(".hm-av").src = avatarURL(id, 6); }
      });
    } else root.innerHTML = editor;
    const cv = root.querySelector("canvas"), g = cv.getContext("2d"), parts = root.querySelector(".parts"), out = root.querySelector(".msg");
    const ta = root.querySelector(".ed-say input"), cnt = root.querySelector(".ed-say .cnt"), bub = root.querySelector(".ed-bub");
    const cur = () => applyStyle(d.style, draft);
    // 미리보기: 앞 → 옆 → 뒤로 돌며 걷기
    const pf = createFrame(PW, PH), img = g.createImageData(PW, PH), t0 = performance.now();
    let sprKey = "", sprCache = new Map();
    const paint = () => {
      const t = (performance.now() - t0) / 1000, f = Math.floor(t / 0.16);
      const seq = [[0, 0], [0, 1], [0, 0], [0, 3], [2, 0], [2, 1], [2, 0], [2, 3], [1, 0], [1, 1], [1, 0], [1, 3]];
      const [dir, step] = seq[Math.floor(f / 2) % seq.length];
      const st = cur(), key = JSON.stringify(st);
      if (key !== sprKey) { sprKey = key; sprCache = new Map(); }
      let spr = sprCache.get(dir * 10 + step);
      if (!spr) sprCache.set(dir * 10 + step, (spr = renderSprite(st, dir, step, false)));
      clearFrame(pf);
      const cx = PW / 2, fy = PH - 3, x0 = cx - SW / 2, y0 = fy - SH - floatOf(st.sp, t);
      const o = { x0, y0, cx, fy, t, spr, flip: false, seed: id };
      const p = painterFor(pf);
      drawSpecial(p, st.sp, "back", o);
      for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) { const v = spr[y * SW + x]; if (v && y0 + y >= 0) pf.color[(y0 + y) * PW + x0 + x] = v; }
      drawSpecial(painterFor(pf), st.sp, "front", o);
      img.data.fill(0); composite(pf, img.data, null);
      g.putImageData(img, 0, 0);
    };
    timer = setInterval(paint, 50); paint();
    // 부위별 카드(레트로 게임 '파워업' 카드처럼) → 고른 부위의 선택지만 아래 패널에
    const CATS = [["hair", "💇", "헤어", "#ff6ad5"], ["top", "👕", "상의", "#4aa8ff"], ["bottom", "👖", "하의", "#39d98a"], ["hat", "🧢", "모자", "#ffb84a"], ["acc", "🕶️", "소품", "#b07aff"], ["sp", "✨", "특수", "#ffd84a"]];
    const CAT_KEYS = { hair: ["hair", "hairColor", "skin"], top: ["top", "topColor", "top2"], bottom: ["bottom", "bottomColor", "shoes"], hat: ["hat", "hatColor"], acc: ["acc", "accColor"], sp: ["sp"] };
    const PART_OF = Object.fromEntries(PARTS.map((x) => [x[0], x]));
    let tab = cur().sp && cur().sp !== "none" ? "sp" : "hair";
    const cats = root.querySelector(".ed-cats"), ph = root.querySelector(".ed-ph"), panel = root.querySelector(".ed-panel");
    const drawParts = () => {
      const st = cur(), cat = CATS.find((c) => c[0] === tab);
      cats.innerHTML = CATS.map(([k, ic, nm, c]) => `<button type="button" class="ed-cat${k === tab ? " on" : ""}" data-tab="${k}" style="--c:${c}"><i>${ic}</i><b>${nm}</b></button>`).join("");
      panel.style.setProperty("--c", cat[3]);
      ph.innerHTML = `◆ ${cat[2]} ◆`;
      if (tab === "sp") {
        parts.innerHTML = `<div class="spgrid">${opt.sp.map((v) => `<button class="spcard ${(st.sp || "none") === v ? "on" : ""}" data-k="sp" data-v="${v}"><b>${LABELS.sp[v]}</b><small>${SP_DESC[v]}</small></button>`).join("")}</div>`;
        return;
      }
      const note = st.sp && st.sp !== "none" ? `<div class="spnote">✨ 지금 특수 복장(${LABELS.sp[st.sp]})을 입고 있어요. 여기서 하나라도 고르면 특수 복장을 벗어요.</div>` : "";
      const keys = CAT_KEYS[tab].filter((k) => !(k === "hatColor" && st.hat === "none") && !(k === "accColor" && !["headphones", "backpack", "scarf"].includes(st.acc)) && !(k === "bottom" && isDress(st.top)) && !((k === "topColor" || k === "top2") && FIXED_TOPS.includes(st.top)));
      parts.innerHTML = note + (keys.length ? keys.map((k) => { const [, name, kind] = PART_OF[k];
        return `<div class="opt"><span>${name}</span><div class="chips${kind === "chip" ? "" : " sws"}">${
          opt[k].map((v) => kind === "chip"
            ? `<button class="chip ${st[k] === v ? "on" : ""}" data-k="${k}" data-v="${v}">${LABELS[k]?.[v] ?? v}</button>`
            : `<button class="sw ${st[k] === v ? "on" : ""}" data-k="${k}" data-v="${v}" style="background:${v}" aria-label="${name} ${v}"></button>`).join("")
        }</div></div>`; }).join("") : `<div class="spnote">원피스를 입고 있어서 하의는 고를 게 없어요. 신발 색만 바꿀 수 있어요.</div>`);
    };
    cats.addEventListener("click", (e) => {
      const b = e.target.closest("[data-tab]"); if (!b) return;
      tab = b.dataset.tab; drawParts();
    });
    parts.addEventListener("click", (e) => {
      const b = e.target.closest("[data-k]"); if (!b) return;
      draft = { ...draft, [b.dataset.k]: b.dataset.v };
      if (b.dataset.k !== "sp") draft.sp = "none";
      if (b.dataset.k === "top" && !isDress(b.dataset.v) && cur().bottom === "dress") draft.bottom = optionsFor(d.style.gender).bottom[0];
      out.textContent = ""; drawParts();
    });
    const counter = () => { cnt.textContent = `${ta.value.length}/40`; const v = ta.value.trim(); bub.hidden = !v; bub.textContent = v; };
    ta.addEventListener("input", counter); counter();
    ta.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); ta.blur(); } });
    root.querySelector(".jf").addEventListener("click", async (e) => {
      const act = e.target.closest("[data-act]")?.dataset.act; if (!act) return;
      if (act === "rand") { const r = (a) => a[Math.floor(Math.random() * a.length)]; draft = {}; for (const [k] of PARTS) if (k !== "sp") draft[k] = r(opt[k]); drawParts(); }
      if (act === "undo") { draft = {}; drawParts(); }
      if (act === "other") { showForm(); return; }
      if (act === "save") {
        const btn = e.target; btn.disabled = true; out.textContent = "보내는 중…";
        try {
          const st = cur(), clean = {};
          for (const [k] of PARTS) if (st[k] !== d.style[k]) clean[k] = st[k];
          const msg = ta.value.trim(), r = await sendUpdate(id, msg ? { message: msg, style: clean } : { style: clean }); // 한마디·복장 한 번에
          setOverride(id, r.entry.style);
          out.textContent = "저장했어요! 광장 캐릭터에 반영됐어요 ✨";
          if (act === "save" && lock) {
            styledMark(id);
            const sh = root.querySelector(".mob-sheet");
            if (sh?.classList.contains("first")) { // 첫 꾸미기 끝 → 홈으로
              sh.classList.remove("first"); btn.textContent = "► 저장하고 광장에 반영"; out.textContent = "";
              sh.hidden = true; root.querySelector(".mob-av").src = avatarURL(id, 2); root.querySelector(".hm-av").src = avatarURL(id, 6);
              const live = root.querySelector(".mob-live"); if (live) live.textContent = "광장에 내 캐릭터가 등장했어요 🎉";
              root.querySelector(".hm-av")?.classList.add("hop");
            }
          }
        } catch (err) { out.textContent = err.message === "not joined" ? "명단에서 빠져 있어요. 다시 입장해 주세요." : "전송에 실패했어요. 잠시 후 다시 눌러 주세요."; }
        btn.disabled = false;
      }
    });
    drawParts();
    if (lock && !why) firstSetup(id); // 새로고침 등으로 다시 열렸는데 아직 꾸미기를 안 끝냈으면 다시
  }

  function sync() {
    const E = entries();
    if (view === "me") {
      // 초기화 등으로 명단에서 빠졌으면 입장 폼으로
      if (!E.has(me)) { if (lock) writeMe(null); showForm("명단이 초기화됐어요. 다시 입장해 주세요."); }
      return;
    }
    const saved = lock ? readMe() : null;
    if (saved !== null && E.has(saved)) { showMe(saved); return; }
    if (saved !== null && !E.has(saved) && ready) writeMe(null);
    if (view !== "form") showForm(); else showForm.fill?.();
  }
  let ready = false;
  showForm();
  return {
    sync: () => { ready = true; sync(); },
    focus: () => root.querySelector("input[name=q]")?.focus(),
    reset: () => showForm(),
    chatlog: (items) => { chatItems = items.slice(-150); renderChat?.(); },
    chat: (m) => { chatItems.push(m); if (chatItems.length > 150) chatItems.shift(); renderChat?.(); },
    emote: (m) => { chatItems.push(m); if (chatItems.length > 150) chatItems.shift(); renderChat?.(); },
    race: (r) => { raceState = r && r.on ? r : null; renderRace?.(); },
    cho: (c) => { choState = c && c.on ? c : null; renderCho?.(); },
    scores: (sc) => { mobScores = sc || {}; if (syncState?.phase === "end" || syncState?.board) renderSync?.(); if (quizState?.phase === "end" || quizState?.board) renderQuiz?.(); if (choState?.phase === "end" || choState?.board) renderCho?.(); if (raceState?.showRank) renderRace?.(); },
    syncGame: (q, votes) => { syncState = q && q.on ? q : null; if (q && me !== null && votes && votes[me] !== undefined) syncPick[q.idx] = votes[me]; renderSync?.(); },
    award: (sh) => { awardState = sh || null; renderAward?.(); },
    quiz: (q, votes) => { quizState = q && q.on ? q : null; if (q && me !== null && votes && votes[me]) myPick[q.idx] = votes[me]; renderQuiz?.(); },
  };
}

const RAND_MSG = ["올해 정말 고생 많으셨어요!", "내년에도 잘 부탁드립니다 🙏", "다들 건강하세요!", "올해 최고의 팀이었어요 👏", "새해 복 많이 받으세요", "맛있는 거 먹으러 왔어요 🍗", "내년엔 더 재밌게!", "올 한 해 감사했습니다", "회식 2차 갑니다 🍻", "다들 사랑합니다 ❤️"];
export function adminRandom(entries, n = 5) {
  const here = entries?.() || new Map(), has = (i) => (here.has ? here.has(i) : here[i]);
  const waiting = ALL.filter((d) => !d.guest && !d.gone).map((d) => d.id).filter((i) => !has(i));
  if (!waiting.length) { alert("모두 입장했어요."); return; }
  for (let i = 0; i < n && waiting.length; i++) {
    const pick = waiting.splice(Math.floor(Math.random() * waiting.length), 1)[0];
    setTimeout(() => sendJoin(pick, RAND_MSG[Math.floor(Math.random() * RAND_MSG.length)]).catch(() => {}), i * 600);
  }
}
export async function adminWipe(me) {
  if (!confirm("💥 광장을 초기화할까요?\n모든 기기의 입장 명단과 채팅이 지워져요. (관리자 본인은 남아요)")) return;
  let key = adminKey.get();
  if (!key) { key = (prompt("관리자 코드를 입력하세요.") || "").trim(); if (!key) return; }
  try { await resetAll(key, me); adminKey.set(key); }
  catch (e) { alert(e.message === "forbidden" ? "관리자 코드가 맞지 않아요." : "초기화에 실패했어요."); }
}

const PRESS = "button, .btn, label[data-row], label:has(> input[type=checkbox]), [role=button]";
// 손을 뗄 때 톡 튀어오르는 반동 + 짧은 진동
if (typeof document !== "undefined") document.addEventListener("click", (e) => {
  const b = e.target.closest?.(PRESS); if (!b || b.disabled) return;
  b.classList.remove("pressed"); void b.offsetWidth; b.classList.add("pressed");
}, true);

// 누르는 동안 눌린 모양(.down) 유지 → 손을 떼면 그때 동작(click). 손가락이 버튼 밖으로 나가면 취소.
if (typeof document !== "undefined") {
  document.addEventListener("touchstart", () => {}, { passive: true }); // iOS :active 활성화
  let held = null;
  const up = () => { if (held) { const b = held; held = null; setTimeout(() => b.classList.remove("down"), 70); } };
  document.addEventListener("pointerdown", (e) => { const b = e.target.closest?.(PRESS); if (!b || b.disabled) return; held = b; b.classList.add("down"); try { navigator.vibrate?.(6); } catch {} }, true);
  document.addEventListener("pointerup", up, true);
  document.addEventListener("pointercancel", up, true);
  document.addEventListener("pointermove", (e) => { if (!held) return; const r = held.getBoundingClientRect(); if (e.clientX < r.left - 8 || e.clientX > r.right + 8 || e.clientY < r.top - 8 || e.clientY > r.bottom + 8) { held.classList.remove("down"); held = null; } }, true);
}

export async function adminSignal(path, body) {
  let key = adminKey.get();
  if (!key) { key = (prompt("관리자 코드를 입력하세요.") || "").trim(); if (!key) return; adminKey.set(key); }
  try { await adminPost(path, body); } catch (e) { if (e.message === "forbidden") adminKey.set(""); alert(e.message === "forbidden" ? "관리자 코드가 맞지 않아요." : "전송에 실패했어요."); }
}
