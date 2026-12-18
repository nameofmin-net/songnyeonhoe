// 🔌 로컬 전용 모드(네트워크가 끊겨도 진행): 서버(live-worker의 Room)를 브라우저 안에서 그대로 돌린다
//
//   local-tv.html  = 서버 역할 + TV 화면(무대). 이 창이 메뉴·게임 상태를 들고 있다
//   local-ctl.html = PC 컨트롤러(왼쪽 칸) + 광장 미리보기. TV 창에 명령을 보낸다
//   두 창은 같은 PC·같은 브라우저에서 BroadcastChannel로 주고받는다(인터넷 필요 없음)
//
//   메뉴·문제·테이블·점수·입장 명단·선물 이미지는 서버 스냅샷(local_snapshot.json, `node local/snapshot.mjs`)에서 시작한다.
//   폰 입장·투표는 없다 → 게임은 화면만 나오고 사람(투표·터치)은 반영되지 않는다.
//   진행 상태(지금 무대·점수 등)는 TV 창이 브라우저 저장소에 남겨서, TV 창을 새로 고쳐도 이어진다(?fresh면 스냅샷부터 다시).
//
//   이 파일은 local.js(로컬 빌드 전용 입구)에서만 불러온다 — 온라인 페이지(index·join·admin)에는 들어가지 않는다.
import { Room } from "../live-worker/src/index.js";
import { setOverride } from "./joinform.js";
import SNAP from "./local_snapshot.json";

const ROLE = (typeof window !== "undefined" && window.__LOCAL) || ""; // "tv" | "ctl"
const CH = "songnyeonhoe-local-v1", SAVE = "songnyeonhoe-local-state-v1";
const KEY = "local"; // 로컬 Room의 관리자 키(밖으로 나가지 않음)
const bc = ROLE ? new BroadcastChannel(CH) : null;
const gifts = SNAP.gifts || {}; // "sid:n" → data URL

// ── 저장소 흉내: 키-값(ctx.storage.get/put) + 쓰이는 SQL 몇 개(att·chat·menus 표) ──
function makeStorage(init) {
  const kv = new Map(Object.entries(init.kv || {}));
  const T = { att: init.att || [], chat: init.chat || [], menus: init.menus || [] };
  let save = null;
  const persist = () => { clearTimeout(save); save = setTimeout(() => { try { localStorage.setItem(SAVE, JSON.stringify({ snapAt: SNAP.at || 0, kv: Object.fromEntries([...kv].filter(([k]) => !k.startsWith("gimg:"))), ...T })); } catch {} }, 250); };
  const res = (rows) => ({ toArray: () => rows.map((r) => ({ ...r })), one: () => ({ ...rows[0] }) });
  const Q = {
    "PRAGMA table_info(att)": () => ["id", "message", "at", "style"].map((name) => ({ name })),
    "PRAGMA table_info(menus)": () => ["sid", "name", "title", "sub", "people", "at", "ord", "extra"].map((name) => ({ name })),
    "SELECT id, message, at, style FROM att ORDER BY at": () => [...T.att].sort((a, b) => a.at - b.at),
    "SELECT id, message, at, style FROM att": () => T.att,
    "SELECT id, message, at, style FROM att WHERE id = ?": (id) => T.att.filter((r) => r.id === id),
    "SELECT id FROM att WHERE id = ?": (id) => T.att.filter((r) => r.id === id).map((r) => ({ id: r.id })),
    "INSERT INTO att (id, message, at, style) VALUES (?, ?, ?, ?)": (id, message, at, style) => { T.att = T.att.filter((r) => r.id !== id); T.att.push({ id, message, at, style }); persist(); return []; },
    "UPDATE att SET message = ?, style = ? WHERE id = ?": (message, style, id) => { for (const r of T.att) if (r.id === id) Object.assign(r, { message, style }); persist(); return []; },
    "DELETE FROM att WHERE id = ?": (id) => { T.att = T.att.filter((r) => r.id !== id); persist(); return []; },
    "DELETE FROM att WHERE id != ?": (id) => { T.att = T.att.filter((r) => r.id === id); persist(); return []; },
    "SELECT cid, who, text, at FROM chat ORDER BY cid DESC LIMIT ?": (n) => [...T.chat].sort((a, b) => b.cid - a.cid).slice(0, n),
    "INSERT INTO chat (who, text, at) VALUES (?, ?, ?) RETURNING cid": (who, text, at) => { const cid = Math.max(0, ...T.chat.map((r) => r.cid)) + 1; T.chat.push({ cid, who, text, at }); persist(); return [{ cid }]; },
    "DELETE FROM chat WHERE cid <= ?": (c) => { T.chat = T.chat.filter((r) => r.cid > c); return []; },
    "DELETE FROM chat": () => { T.chat = []; persist(); return []; },
    "SELECT sid, name, title, sub, people, at, extra FROM menus ORDER BY ord, sid": () => [...T.menus].sort((a, b) => a.ord - b.ord || a.sid - b.sid).map(({ ord, ...m }) => m),
    "INSERT INTO menus (name, title, sub, people, at, extra, ord) VALUES (?, ?, ?, ?, ?, ?, (SELECT COALESCE(MAX(ord), 0) + 1 FROM menus)) RETURNING sid": (name, title, sub, people, at, extra) => {
      const sid = Math.max(0, ...T.menus.map((r) => r.sid)) + 1; T.menus.push({ sid, name, title, sub, people, at, extra, ord: Math.max(0, ...T.menus.map((r) => r.ord)) + 1 }); persist(); return [{ sid }]; },
    "UPDATE menus SET name = ?, title = ?, sub = ?, people = ?, extra = ? WHERE sid = ?": (name, title, sub, people, extra, sid) => { for (const r of T.menus) if (r.sid === sid) Object.assign(r, { name, title, sub, people, extra }); persist(); return []; },
    "UPDATE menus SET extra = ? WHERE sid = ?": (extra, sid) => { for (const r of T.menus) if (r.sid === sid) r.extra = extra; persist(); return []; },
    "UPDATE menus SET ord = ? WHERE sid = ?": (ord, sid) => { for (const r of T.menus) if (r.sid === sid) r.ord = ord; persist(); return []; },
    "DELETE FROM menus WHERE sid = ?": (sid) => { T.menus = T.menus.filter((r) => r.sid !== sid); persist(); return []; },
  };
  return {
    sql: { exec(q, ...a) { if (/^\s*(CREATE|ALTER)\b/.test(q)) return res([]); const f = Q[q]; if (!f) { console.warn("[local] 모르는 SQL", q); return res([]); } return res(f(...a)); } },
    async get(k) { const v = kv.get(k); return v === undefined ? undefined : structuredClone(v); },
    async put(k, v) { kv.set(k, structuredClone(v)); persist(); },
    async delete(k) { const had = kv.delete(k); persist(); return had; },
  };
}

// ── 서버(TV 창) ──
function startHost() {
  // 진행 상태: 같은 스냅샷에서 이어서(?fresh면 스냅샷부터)
  let saved = null;
  try { if (!/[?&]fresh\b/.test(location.search)) { const s = JSON.parse(localStorage.getItem(SAVE) || "null"); if (s && s.snapAt === (SNAP.at || 0)) saved = s; } else localStorage.removeItem(SAVE); } catch {}
  // 입장 명단은 비운다: 폰이 없으니 광장·게임에 사람이 없다(OX 탈락·생존 점수·투표 집계가 생기지 않게). 옷은 아래 setOverride로만
  const base = { kv: { ...(SNAP.kv || {}), closed: false }, att: [], chat: [], menus: SNAP.menus || [] };
  const init = saved ? { ...saved, att: [], kv: { ...saved.kv, closed: false } } : base;
  for (const [k, d] of Object.entries(gifts)) init.kv["gimg:" + k] = d;
  const socks = new Set(); let pend = null;
  const mkSock = (deliver) => ({ deliver, send(s) { try { this.deliver(String(s)); } catch {} }, close() { socks.delete(this); } });
  globalThis.WebSocketPair = class { constructor() { const s = pend; this[0] = s; this[1] = s; } };
  let ready = Promise.resolve();
  const ctx = {
    storage: makeStorage(init),
    blockConcurrencyWhile(fn) { const p = Promise.resolve().then(fn); ready = ready.then(() => p); return p; },
    acceptWebSocket(s) { socks.add(s); },
    getWebSockets() { return [...socks]; },
  };
  const room = new Room(ctx, { ADMIN_KEY: KEY });
  const fakeReq = (path, method, body) => {
    const h = new Map([["x-admin-key", KEY], ["origin", "http://localhost:8931"], ...(path === "/ws" ? [["upgrade", "websocket"]] : [])]);
    return { url: "http://local" + path, method, headers: { get: (k) => h.get(String(k).toLowerCase()) ?? null }, json: async () => structuredClone(body ?? {}) };
  };
  // 요청(컨트롤러의 POST·GET) → Room.fetch → JSON
  const handle = async (path, body, method = "POST") => {
    await ready;
    // OX 마지막 문제 뒤 '다음'·🏁 여기서 끝내기: 생존 점수 단계(살아남은 사람이 없다)를 건너뛰고 바로 등수
    if (path === "/api/quiz/ctl" && room.quiz && room.quiz.phase !== "ready" && room.quiz.phase !== "end" && room.quiz.phase !== "award"
      && ((body?.action === "next" && room.quiz.phase === "reveal" && room.quiz.idx + 1 >= room.quizQs.length) || (body?.action === "finish" && (room.quiz.phase === "ask" || room.quiz.phase === "reveal")))) {
      room.quiz = { ...room.quiz, phase: "award", gain: {}, alive: {} }; body = { ...body, action: "next" };
    }
    const r = await room.fetch(fakeReq(path, method, body));
    let data = {}; try { data = await r.json(); } catch {}
    return { ok: r.ok, status: r.status, data };
  };
  // 화면 연결(/ws 흉내): 연결하면 지금 상태를 한 번에 받고, 그 뒤로 방송을 받는다
  const connect = async (deliver) => {
    await ready;
    const s = mkSock(deliver); pend = s;
    try { await room.fetch(fakeReq("/ws", "GET")); } catch { /* 브라우저 Response는 101을 못 만든다 — 상태 전송은 이미 끝남 */ }
    pend = null; return s;
  };
  // 다른 창(컨트롤러)
  const remote = new Map(); // cid → { sock, seen }
  bc.onmessage = async ({ data: m }) => {
    if (!m || typeof m !== "object") return;
    if (m.k === "hello") { remote.get(m.cid)?.sock.close(); const sock = await connect((s) => bc.postMessage({ k: "msg", to: m.cid, s })); remote.set(m.cid, { sock, seen: Date.now() }); }
    else if (m.k === "ping") { const r = remote.get(m.cid); if (r) r.seen = Date.now(); else bc.postMessage({ k: "who", to: m.cid }); }
    else if (m.k === "req") { let out; try { out = await handle(m.path, m.body, m.method); } catch (e) { out = { ok: false, status: 500, data: { error: String(e?.message || e) } }; } bc.postMessage({ k: "res", to: m.cid, id: m.id, ...out }); }
    else if (m.k === "bye") { remote.get(m.cid)?.sock.close(); remote.delete(m.cid); }
  };
  setInterval(() => { const now = Date.now(); for (const [cid, r] of remote) if (now - r.seen > 12000) { r.sock.close(); remote.delete(cid); } bc.postMessage({ k: "beat" }); }, 2000);
  bc.postMessage({ k: "up" }); // 새로 켜졌어요 → 컨트롤러가 다시 연결
  return {
    post: async (path, body) => { const r = await handle(path, body); if (!r.ok) throw new Error(r.data.error || `HTTP ${r.status}`); return r.data; },
    connect: (onMsg, onStatus) => { connect((s) => { try { onMsg(JSON.parse(s)); } catch {} }).then(() => onStatus?.(true)); },
  };
}

// ── 컨트롤러 창(TV 창에 붙는다) ──
function startClient() {
  const cid = Math.random().toString(36).slice(2) + Date.now().toString(36);
  const waits = new Map(); let n = 0, onMsg = null, onStatus = null, lastBeat = 0, live = false;
  const setLive = (v) => { if (v !== live) { live = v; onStatus?.(v); } };
  const hello = () => bc.postMessage({ k: "hello", cid });
  bc.onmessage = ({ data: m }) => {
    if (!m || typeof m !== "object") return;
    if (m.k === "beat") { lastBeat = Date.now(); if (!live && onMsg) hello(); return; }
    if (m.k === "up") { lastBeat = Date.now(); if (onMsg) hello(); return; }
    if (m.to !== cid) return;
    if (m.k === "who") { if (onMsg) hello(); }
    else if (m.k === "msg") { lastBeat = Date.now(); setLive(true); try { onMsg?.(JSON.parse(m.s)); } catch {} }
    else if (m.k === "res") { const w = waits.get(m.id); if (!w) return; waits.delete(m.id); clearTimeout(w.t); m.ok ? w.ok(m.data) : w.no(new Error(m.data?.error || `HTTP ${m.status}`)); }
  };
  setInterval(() => { if (onMsg) bc.postMessage({ k: "ping", cid }); if (Date.now() - lastBeat > 6000) setLive(false); }, 2000);
  addEventListener("pagehide", () => bc.postMessage({ k: "bye", cid }));
  return {
    post: (path, body) => new Promise((ok, no) => { const id = ++n; waits.set(id, { ok, no, t: setTimeout(() => { waits.delete(id); no(new Error("TV 창이 열려 있지 않아요")); }, 6000) }); bc.postMessage({ k: "req", cid, id, path, body: body ?? {} }); }),
    connect: (fn, st) => { onMsg = fn; onStatus = st; st?.(false); hello(); },
  };
}

if (ROLE) {
  // 수상자·광장 캐릭터 옷은 스냅샷 그대로(입장 명단은 비어 있어도)
  for (const a of SNAP.att || []) { try { setOverride(a.id, JSON.parse(a.style || "{}")); } catch {} }
  const bus = ROLE === "tv" ? startHost() : startClient();
  // joinform.js가 이걸 보고 서버 대신 로컬로 보낸다
  globalThis.__localBus = { role: ROLE, post: bus.post, connect: bus.connect, gift: (sid, n) => gifts[`${sid}:${n}`] || "" };
}
