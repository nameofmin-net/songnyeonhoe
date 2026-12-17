import { startPixmoji } from "./pixmoji.js";
// 관리자 지정 페이지: 비밀번호로 열고, 관리자 이름을 고르고, 권한 요청을 승인/거절한다
import { ALL, ROSTER_NAMES, tableLabel, ADMIN_ID, adminKey, adminPost, avatarURL, esc, sortedByName, connectLive, setOverride, adminRandom, adminWipe, adminSignal, sendCheers, readMe } from "./joinform.js";
const here = new Map(); // 입장한 사람(랜덤 입장용)

const $ = (s) => document.querySelector(s);
const root = $("#app");
let closedOn = false;
const closedUI = () => { const b = document.getElementById("closedBtn"); if (b) { b.textContent = closedOn ? "🔓 준비중 해제 (지금 잠김)" : "🔒 준비중 잠금"; b.classList.toggle("ok", closedOn); b.classList.toggle("sub", !closedOn); } };
let admins = [], reqs = [], q = "", timer = 0, tables = {}, tq = "", tDirty = false;

function login(msg = "") {
  root.innerHTML = `<div class="card"><h1>⚙️ 관리자</h1><p>관리자 비밀번호를 입력하세요.</p>
    <input id="pw" type="password" placeholder="비밀번호" autocomplete="off"><div class="msg">${esc(msg)}</div><button class="btn" id="go">열기</button></div>`;
  const pw = $("#pw"); pw.focus();
  const go = async () => { adminKey.set(pw.value.trim()); await load() ? main() : login("비밀번호가 맞지 않아요."); };
  $("#go").onclick = go; pw.onkeydown = (e) => { if (e.key === "Enter") go(); };
}
async function load() {
  try { const r = await adminPost("/api/admin/list", {}); admins = r.admins || [ADMIN_ID]; reqs = r.reqs || []; if (!tDirty) tables = r.tables || {}; closedOn = !!r.closed; closedUI(); return true; }
  catch (e) { if (e.message === "forbidden") adminKey.set(""); return false; }
}
async function save(ids) {
  try { const r = await adminPost("/api/admin/set", { ids }); admins = r.admins; } catch { alert("저장에 실패했어요."); }
  render();
}
const person = (id, right) => `<li><img src="${avatarURL(id, 2, true)}" alt=""><span>${esc(ALL[id].name)}${ALL[id].rank ? `<small>${esc(ALL[id].rank)}</small>` : ""}</span>${right}</li>`;
function render() {
  const t = q.replace(/\s+/g, "");
  const hits = t ? sortedByName(ALL.filter((d) => !d.gone && d.name && d.name.includes(t) && !admins.includes(d.id)).map((d) => d.id)).slice(0, 8) : [];
  $("#reqs").innerHTML = reqs.length ? reqs.map((r) => person(r.id, `<em>${new Date(r.at).toTimeString().slice(0, 5)}</em><button class="btn ok" data-ok="${r.rid}">승인</button><button class="btn sub" data-no="${r.rid}">거절</button>`)).join("") : `<li class="empty">대기 중인 요청이 없어요</li>`;
  $("#reqN").textContent = reqs.length || "";
  $("#admins").innerHTML = admins.length ? sortedByName(admins.filter((id) => ALL[id])).map((id) => person(id, `<button class="btn sub" data-del="${id}">해제</button>`)).join("") : `<li class="empty">관리자가 없어요</li>`;
  $("#hits").innerHTML = hits.map((id) => person(id, `<button class="btn" data-add="${id}">+ 관리자</button>`)).join("") || (t ? `<li class="empty">찾는 이름이 없어요</li>` : "");
}
function main() {
  root.innerHTML = `<div class="card"><h1>⚙️ 관리자</h1>
    <h2>🎛 광장 컨트롤</h2><div class="ctl">
      <button class="btn sub" data-c="rand">🎲 랜덤 5명 입장</button><button class="btn sub" data-c="wipe">💥 광장 초기화</button>
      <button class="btn sub" data-c="office">🏢 사옥⇄광장</button><button class="btn sub" data-c="reload">🔄 모니터 새로고침</button>
      <button class="btn sub" data-c="cheers">🍻 다같이 건배</button><button class="btn sub" data-c="mplay">▶️ 음악 재생</button>
      <button class="btn sub" data-c="mpause">⏸ 음악 정지</button><button class="btn sub" data-c="closed" id="closedBtn">🔒 준비중 잠금</button></div><div class="ctl-msg" id="cmsg"></div>
    <h2>🍽 테이블 배정</h2><p class="hint">한 줄에 테이블 하나: <code>번호: 이름, 이름 …</code> (번호 대신 “VIP”처럼 글자도 돼요). 입장하면 휴대폰에 “OO 님은 3번 테이블입니다” 확인창이 떠요. 입장한 뒤 바꾸면 그 사람 폰에 바뀐 테이블이 다시 떠요.</p>
    <textarea id="tbl" rows="8" spellcheck="false" placeholder="1: 최근화, 정찬민, 김범석&#10;2: 김해욱, 남희숙&#10;VIP: 이상진 천정열"></textarea>
    <div class="tbl-check" id="tchk"></div>
    <div class="row2"><button class="btn" id="tsave">테이블 저장</button><button class="btn sub" id="tundo">되돌리기</button></div>
    <div class="ctl-msg" id="tmsg"></div>
    <input id="tq" type="search" placeholder="한 명만 바꾸기: 이름 검색" autocomplete="off"><ul id="thits" class="list"></ul>
    <details class="tsum"><summary>테이블별 보기 <span id="tsumN"></span></summary><div id="tsum"></div></details>
    <h2>🙋 권한 요청 <b id="reqN"></b></h2><ul id="reqs" class="list"></ul>
    <h2>👑 관리자</h2><p class="hint">관리자 이름으로 입장하려면 비밀번호나 승인이 필요해요. 관리자 폰엔 컨트롤 버튼이 보여요.</p><ul id="admins" class="list"></ul>
    <h2>➕ 관리자 추가</h2><input id="q" type="search" placeholder="이름 검색" autocomplete="off"><ul id="hits" class="list"></ul>
    <button class="btn sub" id="out">로그아웃</button></div>`;
  $("#q").oninput = (e) => { q = e.target.value; render(); };
  $("#tbl").value = toText(tables); tableCheck();
  $("#tbl").oninput = () => { tDirty = true; tableCheck(); };
  $("#tq").oninput = (e) => { tq = e.target.value; renderTables(); };
  $("#tundo").onclick = () => { tDirty = false; $("#tbl").value = toText(tables); tableCheck(); };
  $("#tsave").onclick = async () => {
    const { map, bad } = parse($("#tbl").value);
    if (bad.length && !confirm(`명단에 없는 이름이 있어요: ${bad.join(", ")}\n직접 입력으로 들어올 손님이면 그대로 저장할까요?`)) return;
    await saveTables(map, "저장했어요. 입장한 사람 폰에도 바로 반영돼요 🍽");
  };
  $("#out").onclick = () => { adminKey.set(""); clearInterval(timer); login(); };
  root.onclick = async (e) => {
    const b = e.target.closest("button"); if (!b) return;
    const c = b.dataset.c;
    if (c) {
      const say = (t) => { $("#cmsg").textContent = t; setTimeout(() => ($("#cmsg").textContent = ""), 2500); };
      if (c === "rand") { adminRandom(() => here); say("🎲 5명 입장시키는 중…"); }
      if (c === "wipe") { const me = readMe(); await adminWipe(me === null ? undefined : me); }
      if (c === "office") { await adminSignal("/api/office", { toggle: true }); say("🏢 전환 신호를 보냈어요"); }
      if (c === "reload" && confirm("🔄 광장 모니터 화면을 새로고침할까요?\n(참가자 휴대폰은 그대로예요)")) { await adminSignal("/api/reload", {}); say("🔄 새로고침 신호를 보냈어요"); }
      if (c === "closed") { try { const r = await adminPost("/api/admin/closed", { toggle: true }); closedOn = r.on; closedUI(); say(r.on ? "🔒 광장·입장을 '송년회 준비중'으로 가렸어요" : "🔓 다시 열었어요"); } catch { alert("전송에 실패했어요."); } }
      if (c === "cheers") { sendCheers().catch(() => {}); say("🍻 건배!"); }
      if (c === "mplay" || c === "mpause") { await adminSignal("/api/music", { play: c === "mplay" }); say(c === "mplay" ? "▶️ 음악 재생" : "⏸ 음악 정지"); }
      return;
    }
    if (b.dataset.tset !== undefined) {
      const nm = b.dataset.tset, v = b.parentElement.querySelector("input").value.trim(), map = { ...tables };
      if (v) map[nm] = v; else delete map[nm];
      await saveTables(map, v ? `${nm} 님 → ${tableLabel(v)}` : `${nm} 님 배정을 뺐어요`);
      return;
    }
    if (b.dataset.add) { await save([...admins, +b.dataset.add]); $("#q").value = ""; q = ""; render(); }
    if (b.dataset.del) { const id = +b.dataset.del; if (admins.length <= 1) return alert("관리자는 최소 한 명 있어야 해요."); if (confirm(`${ALL[id].name} 님을 관리자에서 해제할까요?`)) save(admins.filter((x) => x !== id)); }
    if (b.dataset.ok || b.dataset.no) {
      b.disabled = true;
      try { await adminPost("/api/admin/decide", { rid: b.dataset.ok || b.dataset.no, ok: !!b.dataset.ok }); } catch {}
      await load(); render();
    }
  };
  render(); renderTables();
  clearInterval(timer); timer = setInterval(async () => { if (await load()) { render(); if (document.activeElement?.closest?.("#thits") == null) renderTables(); } }, 4000);
}
connectLive({ noGate: true, closed: (on) => { closedOn = on; closedUI(); }, state: (list) => { here.clear(); for (const a of list) { setOverride(a.id, a.style); here.set(a.id, a); } }, join: (m) => here.set(m.id, m), out: (oid) => here.delete(oid), reset: () => here.clear(), adminreq: async () => { if (await load() && $("#reqs")) render(); try { navigator.vibrate?.(200); } catch {} } });
(async () => ((adminKey.get() && (await load())) ? main() : login()))();

// ---------- 🍽 테이블 배정 ----------
const KNOWN = new Set(ROSTER_NAMES);
const sortT = (a, b) => (/^\d+$/.test(a) && /^\d+$/.test(b) ? a - b : a.localeCompare(b, "ko", { numeric: true }));
function groups(map) {
  const g = new Map();
  for (const [nm, t] of Object.entries(map)) { if (!g.has(t)) g.set(t, []); g.get(t).push(nm); }
  return [...g.entries()].sort((a, b) => sortT(a[0], b[0]));
}
const toText = (map) => groups(map).map(([t, ns]) => `${t}: ${ns.join(", ")}`).join("\n");
function parse(text) {
  const map = {}, dup = [], bad = [];
  for (const line of text.split(/\n/)) {
    const m = line.trim().match(/^([^:：]+?)\s*(?:번\s*테이블|테이블|번)?\s*[:：]\s*(.*)$/) || line.trim().match(/^(\S+)\s+(.*)$/);
    if (!m) continue;
    const t = m[1].trim().slice(0, 10);
    for (const raw of m[2].split(/[,，、·\/\s]+/)) {
      const nm = raw.replace(/[^가-힣a-zA-Z0-9]/g, "").slice(0, 10); if (!nm) continue;
      if (map[nm] && map[nm] !== t) dup.push(nm);
      map[nm] = t; if (!KNOWN.has(nm) && !bad.includes(nm)) bad.push(nm);
    }
  }
  return { map, dup: [...new Set(dup)], bad };
}
function tableCheck() {
  const { map, dup, bad } = parse($("#tbl").value);
  const n = Object.keys(map).length, miss = ROSTER_NAMES.filter((nm) => !map[nm]);
  $("#tchk").innerHTML = `<span>✅ ${groups(map).length}개 테이블 · ${n}명 배정</span>` +
    (dup.length ? `<span class="warn">⚠️ 두 테이블에 적힌 이름(뒤쪽으로 배정): ${esc(dup.join(", "))}</span>` : "") +
    (bad.length ? `<span class="warn">❓ 명단에 없는 이름: ${esc(bad.join(", "))}</span>` : "") +
    (miss.length ? `<details><summary>미배정 ${miss.length}명</summary>${esc(miss.join(", "))}</details>` : `<span>🎉 명단 전원 배정</span>`) +
    (tDirty ? `<span class="warn">✏️ 아직 저장 안 했어요</span>` : "");
}
async function saveTables(map, ok) {
  const say = (t) => { $("#tmsg").textContent = t; setTimeout(() => ($("#tmsg").textContent = ""), 3000); };
  try { const r = await adminPost("/api/admin/tables", { map }); tables = r.map; tDirty = false; $("#tbl").value = toText(tables); tableCheck(); renderTables(); say(ok); }
  catch (e) { alert(e.message === "forbidden" ? "관리자 비밀번호가 맞지 않아요." : "저장에 실패했어요."); }
}
function renderTables() {
  const t = tq.replace(/\s+/g, "");
  const hits = t ? sortedByName(ALL.filter((d) => !d.gone && d.name && d.name.includes(t)).map((d) => d.id)).slice(0, 6) : [];
  const extra = t && !hits.length && t.length >= 2 ? [t] : [];
  const one = (nm, img) => `<li>${img}<span>${esc(nm)}</span><input class="tin" value="${esc(tables[nm] || "")}" placeholder="테이블" maxlength="10"><button class="btn" data-tset="${esc(nm)}">저장</button></li>`;
  $("#thits").innerHTML = hits.map((id) => one(ALL[id].name, `<img src="${avatarURL(id, 2, true)}" alt="">`)).join("") + extra.map((nm) => one(nm, "")).join("");
  const gs = groups(tables);
  $("#tsumN").textContent = gs.length ? `(${gs.length}개)` : "";
  $("#tsum").innerHTML = gs.map(([tb, ns]) => `<div class="tg"><b>${esc(tableLabel(tb))} <small>${ns.length}명</small></b><span>${esc(ns.join(", "))}</span></div>`).join("") || `<p class="hint">아직 배정이 없어요</p>`;
}
startPixmoji();
