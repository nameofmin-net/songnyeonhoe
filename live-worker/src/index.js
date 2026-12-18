// 송년회 광장 중계 서버: 명단 보관 + 입장/건배 신호를 모든 화면(WebSocket)에 전달.
// 캐릭터 위치는 주고받지 않는다(각 화면이 랜덤으로 움직임).
import { DurableObject } from "cloudflare:workers";
import { ROSTER } from "../../src/roster.js";

// 명단 인원은 roster.js에서 센다(사람을 추가해도 서버 숫자를 따로 고치지 않게)
const ROSTER_N = ROSTER.filter((p) => !p.guest).length, GUESTS = ROSTER.length - ROSTER_N, MAX = ROSTER_N + GUESTS, MSG = 40;
const ORIGINS = ["https://nameofmin-net.github.io", "http://localhost:8931"];

function cors(req) {
  const o = req.headers.get("Origin") || "";
  return {
    "Access-Control-Allow-Origin": ORIGINS.includes(o) ? o : ORIGINS[0],
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, X-Admin-Key",
    "Vary": "Origin",
  };
}
// 게임 문제마다 제한시간(OX·초성·싱크로율). 끝난 뒤 LATE ms까지는 네트워크 지연으로 보고 받아 준다
const GAME_T = 20000, QUIZ_T = 10000, LATE = 1500; // 문제마다 제한시간: 초성·싱크로율 20초, OX 퀴즈 10초
// 🔤 초성 퀴즈: 먼저 맞힌 1~5등에게 차례로 점수(맞힌 사람의 테이블에). 달리기 1등 +300, 싱크로율 +100과 같은 단위로 50점씩 내려간다
const CHO_PTS = [300, 250, 200, 150, 100];
const json = (req, data, status = 200) => new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json; charset=utf-8", ...cors(req) } });

export default {
  async fetch(req, env) {
    if (req.method === "OPTIONS") return new Response(null, { headers: cors(req) });
    const url = new URL(req.url);
    if (!url.pathname.startsWith("/api/") && url.pathname !== "/ws") return json(req, { ok: true, name: "songnyeonhoe-live" });
    const room = env.ROOM.get(env.ROOM.idFromName("2026"));
    return room.fetch(req);
  },
};

// 복장 설정: 정해진 항목만, 짧은 영문 키워드나 #rrggbb 색만 허용
const EMOTES = ["cheers", "wave", "heart", "party", "dance", "laugh", "wow", "sleepy", "focus", "kick"];
const STYLE_KEYS = ["skin", "hair", "hairColor", "top", "topColor", "top2", "bottom", "bottomColor", "shoes", "hat", "hatColor", "acc", "accColor", "sp"];
function cleanStyle(v) {
  const out = {};
  if (!v || typeof v !== "object") return out;
  for (const k of STYLE_KEYS) {
    const x = v[k];
    if (typeof x === "string" && /^([a-z]{2,12}|#[0-9a-f]{6})$/i.test(x)) out[k] = x.toLowerCase();
  }
  if (typeof v.nm === "string") { const nm = v.nm.replace(/[^가-힣a-zA-Z0-9]/g, "").slice(0, 10); if (nm) out.nm = nm; }
  return out;
}
const row = (r) => ({ id: r.id, message: r.message, at: r.at, style: JSON.parse(r.style || "{}") });

export class Room extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.env = env;
    ctx.storage.sql.exec("CREATE TABLE IF NOT EXISTS att (id INTEGER PRIMARY KEY, message TEXT NOT NULL, at INTEGER NOT NULL)");
    const cols = ctx.storage.sql.exec("PRAGMA table_info(att)").toArray().map((c) => c.name);
    if (!cols.includes("style")) ctx.storage.sql.exec("ALTER TABLE att ADD COLUMN style TEXT NOT NULL DEFAULT '{}'");
    ctx.storage.sql.exec("CREATE TABLE IF NOT EXISTS chat (cid INTEGER PRIMARY KEY AUTOINCREMENT, who INTEGER NOT NULL, text TEXT NOT NULL, at INTEGER NOT NULL)");
    ctx.storage.sql.exec("CREATE TABLE IF NOT EXISTS menus (sid INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, title TEXT NOT NULL, sub TEXT NOT NULL, people TEXT NOT NULL, at INTEGER NOT NULL)");
    if (!ctx.storage.sql.exec("PRAGMA table_info(menus)").toArray().some((c) => c.name === "ord")) ctx.storage.sql.exec("ALTER TABLE menus ADD COLUMN ord INTEGER NOT NULL DEFAULT 0");
    if (!ctx.storage.sql.exec("PRAGMA table_info(menus)").toArray().some((c) => c.name === "extra")) ctx.storage.sql.exec("ALTER TABLE menus ADD COLUMN extra TEXT NOT NULL DEFAULT '{}'");
    this.lastChat = new Map();
    this.show = null;
    this.mode = null;
    this.quizQs = []; this.quiz = null; this.votes = new Map(); this.syncVotes = new Map();
    ctx.blockConcurrencyWhile(async () => { this.show = (await ctx.storage.get("show")) || null; this.mode = (await ctx.storage.get("mode")) || null; this.quizQs = (await ctx.storage.get("quizQs")) || []; this.quiz = (await ctx.storage.get("quiz")) || null; this.office = !!(await ctx.storage.get("office")); this.admins = (await ctx.storage.get("admins")) || null; this.tables = (await ctx.storage.get("tables")) || {}; this.closed = !!(await ctx.storage.get("closed")); this.syncQs = (await ctx.storage.get("syncQs")) || []; this.sync = (await ctx.storage.get("sync")) || null;
      // 투표는 저장소에도 남겨 둔다(서버가 재시작돼도 집계가 사라지지 않게)
      const toMap = (o) => new Map(Object.entries(o || {}).map(([k, v]) => [Number(k), v]));
      this.scores = (await ctx.storage.get("scores")) || {};
      this.choQs = (await ctx.storage.get("choQs")) || []; this.cho = (await ctx.storage.get("cho")) || null;
      this.race = (await ctx.storage.get("race")) || null; this.raceTaps = toMap(await ctx.storage.get("raceTaps"));
      this.syncVotes = toMap(await ctx.storage.get("syncVotes")); this.votes = toMap(await ctx.storage.get("quizVotes")); });
    this.reqs = new Map(); this.reqN = 0;
  }
  // 🏃 테이블 달리기: 사람별 누적 터치 → 테이블별 합계·평균
  // 달리기 끝: 1인당 평균 탭 순위로 1·2·3등 테이블 +300·+200·+100 (한 판에 한 번)
  finishRace() {
    if (!this.race || this.race.phase !== "run") return;
    const tot = {}, cnt = {}; for (const v of this.raceTaps.values()) { tot[v.t] = (tot[v.t] || 0) + v.n; cnt[v.t] = (cnt[v.t] || 0) + 1; }
    const ord = Object.keys(tot).filter(Boolean).sort((a, b) => tot[b] / cnt[b] - tot[a] / cnt[a]), gain = {};
    if (this.race.practice) { this.race = { ...this.race, phase: "end", gain }; this.ctx.storage.put("race", this.race); return; } // 🧪 연습 판: 순위만 보여 주고 점수는 안 줌
    ord.slice(0, 3).forEach((t, i) => { gain[t] = [300, 200, 100][i]; this.scores[t] = (this.scores[t] || 0) + gain[t]; });
    if (ord.length) { this.ctx.storage.put("scores", this.scores); this.broadcast({ type: "scores", scores: this.scores }); }
    this.race = { ...this.race, phase: "end", gain }; this.ctx.storage.put("race", this.race);
  }
  raceView() {
    if (!this.race) return null;
    if (this.race.phase === "run" && Date.now() > this.race.endAt + 3000) this.finishRace(); // 타이머가 사라졌어도 끝난 걸로
    const tot = {}, cnt = {};
    for (const [id, v] of this.raceTaps) { tot[v.t] = (tot[v.t] || 0) + v.n; cnt[v.t] = (cnt[v.t] || 0) + 1; }
    const view = { ...this.race, totals: tot, players: cnt };
    if (this.race.phase === "end") { let mvp = null; for (const [id, v] of this.raceTaps) if (!mvp || v.n > mvp.n) mvp = { id, n: v.n, t: v.t }; view.mvp = mvp; }
    return view;
  }
  raceCast(now = false) {
    if (now) { clearTimeout(this.raceTimer); this.raceTimer = 0; this.broadcast({ type: "race", race: this.raceView(), now: Date.now() }); return; }
    if (this.raceTimer) return; // 터치 묶음은 0.8초마다 한 번만 모아서 알린다
    this.raceTimer = setTimeout(() => { this.raceTimer = 0; this.broadcast({ type: "race", race: this.raceView(), now: Date.now() }); }, 800);
  }
  // 🔤 초성 퀴즈: 정답은 공개 전까지 폰에 안 보낸다
  choPublic() { if (!this.cho) return null; const { answer, ...c } = this.cho; return c.phase === "reveal" || c.phase === "end" ? { ...c, answer } : c; }
  // 게임·시상은 하나만: 새로 켜는 것 말고는 모두 끈다(전환)
  // id → 테이블(명단은 ROSTER, 직접 입력 손님은 입장 기록의 이름)
  tableOfId(id, guests) { const nm = id < ROSTER_N ? ROSTER[id]?.name : guests?.get(id); return (nm && this.tables[nm]) || ""; }
  guestNames() { return new Map(this.list().filter((x) => x.id >= ROSTER_N).map((x) => [x.id, x.style?.nm || ""])); }
  async stopOthers(keep) {
    if (keep !== "quiz" && this.quiz) { this.quiz = null; this.votes = new Map(); await this.ctx.storage.put("quiz", null); await this.ctx.storage.put("quizVotes", {}); this.broadcast({ type: "quiz", quiz: null, votes: {} }); }
    if (keep !== "sync" && this.sync) { this.sync = null; this.syncVotes = new Map(); await this.ctx.storage.put("sync", null); await this.ctx.storage.put("syncVotes", {}); this.broadcast({ type: "sync", sync: null, votes: {} }); }
    if (keep !== "cho" && this.cho) { this.cho = null; await this.ctx.storage.put("cho", null); this.broadcast({ type: "cho", cho: null }); }
    if (keep !== "race" && this.race) { clearTimeout(this.raceEnd); this.race = null; this.raceTaps = new Map(); await this.ctx.storage.put("race", null); this.raceCast(true); }
    if (keep !== "show" && this.show) { this.show = null; await this.ctx.storage.put("show", null); this.broadcast({ type: "show", show: null }); }
  }
  menus() {
    return this.ctx.storage.sql.exec("SELECT sid, name, title, sub, people, at, extra FROM menus ORDER BY ord, sid").toArray().map(({ extra, ...m }) => ({ kind: "merit", ...JSON.parse(extra || "{}"), ...m, people: JSON.parse(m.people || "[]") }));
  }
  // 🎬 엔딩 크레딧에 올릴 시상: 재생할 때마다 지금 메뉴(진행 순서)에서 상 이름·수상자만 뽑는다
  async creditAwards() {
    const ord = (await this.ctx.storage.get("gameOrder")) || [], at = (m) => { const i = ord.indexOf("m:" + m.sid); return i < 0 ? 1e9 : i; };
    return this.menus().filter((m) => ["merit", "special", "longsvc", "upleaders"].includes(m.kind) && m.people.length).sort((a, b) => at(a) - at(b))
      .map((m) => ({ kind: m.kind, title: m.title, sub: m.kind === "merit" ? m.sub : "", years: m.years || "", people: m.people }));
  }
  list() {
    return this.ctx.storage.sql.exec("SELECT id, message, at, style FROM att ORDER BY at").toArray().map(row);
  }
  chatlog(n = 80) {
    return this.ctx.storage.sql.exec("SELECT cid, who, text, at FROM chat ORDER BY cid DESC LIMIT ?", n).toArray().reverse();
  }
  broadcast(msg) {
    const s = JSON.stringify(msg);
    for (const ws of this.ctx.getWebSockets()) { try { ws.send(s); } catch {} }
  }
  admin(req) {
    return !!this.env.ADMIN_KEY && req.headers.get("X-Admin-Key") === this.env.ADMIN_KEY;
  }
  async fetch(req) {
    const url = new URL(req.url), path = url.pathname;
    if (path === "/ws") {
      if (req.headers.get("Upgrade") !== "websocket") return new Response("websocket only", { status: 426 });
      const [client, server] = Object.values(new WebSocketPair());
      this.ctx.acceptWebSocket(server);
      server.send(JSON.stringify({ type: "state", attendees: this.list() }));
      server.send(JSON.stringify({ type: "chatlog", items: this.chatlog() }));
      server.send(JSON.stringify({ type: "show", show: this.show }));
      server.send(JSON.stringify({ type: "mode", mode: this.mode }));
      server.send(JSON.stringify({ type: "office", on: this.office }));
      server.send(JSON.stringify({ type: "admins", ids: this.admins }));
      server.send(JSON.stringify({ type: "tables", map: this.tables }));
      server.send(JSON.stringify({ type: "closed", on: this.closed }));
      server.send(JSON.stringify({ type: "race", race: this.raceView(), now: Date.now() }));
      server.send(JSON.stringify({ type: "scores", scores: this.scores }));
      server.send(JSON.stringify({ type: "cho", cho: this.choPublic() }));
      server.send(JSON.stringify({ type: "sync", sync: this.sync, votes: Object.fromEntries(this.syncVotes) }));
      server.send(JSON.stringify({ type: "quiz", quiz: this.quiz, votes: Object.fromEntries(this.votes) }));
      return new Response(null, { status: 101, webSocket: client });
    }
    // 🎁 선물 이미지(저장은 data URL, 내보낼 땐 그림 파일로). v로 캐시를 바꾼다
    if (path === "/api/gift/img" && req.method === "GET") {
      const d = await this.ctx.storage.get(`gimg:${Number(url.searchParams.get("sid"))}:${Number(url.searchParams.get("n"))}`);
      const m = typeof d === "string" && d.match(/^data:(image\/[a-z+]+);base64,(.*)$/);
      if (!m) return new Response("no image", { status: 404, headers: cors(req) });
      const bin = Uint8Array.from(atob(m[2]), (c) => c.charCodeAt(0));
      return new Response(bin, { headers: { "Content-Type": m[1], "Cache-Control": "public, max-age=31536000, immutable", ...cors(req) } });
    }
    if (path === "/api/state" && req.method === "GET") return json(req, { attendees: this.list() });
    if (req.method !== "POST") return json(req, { error: "not found" }, 404);
    let body = {};
    try { body = await req.json(); } catch {}

    if (path === "/api/join") {
      let id = Number(body.id); const message = String(body.message ?? "").trim().slice(0, MSG);
      let gstyle = null;
      if (typeof body.guest === "string") {
        // 직접 입력: 같은 이름이 이미 있으면 그 자리, 없으면 성별에 맞는 빈 손님 자리를 서버가 고른다
        const nm = cleanStyle({ nm: body.guest }).nm; if (!nm) return json(req, { error: "bad name" }, 400);
        const used = this.list().filter((a) => a.id >= ROSTER_N);
        const same = used.find((a) => a.style.nm === nm);
        if (same) id = same.id;
        else {
          const taken = new Set(used.map((a) => a.id)), odd = body.gender === "F" ? 1 : 0;
          id = -1; for (let i = 0; i < GUESTS; i++) if (i % 2 === odd && !taken.has(ROSTER_N + i)) { id = ROSTER_N + i; break; }
          if (id < 0) return json(req, { error: "full" }, 409);
          gstyle = { nm };
        }
      }
      if (!Number.isInteger(id) || id < 0 || id >= MAX) return json(req, { error: "bad id" }, 400);
      if (!message) return json(req, { error: "empty message" }, 400);
      const had = this.ctx.storage.sql.exec("SELECT id, message, at, style FROM att WHERE id = ?", id).toArray()[0];
      // 이미 입장한 이름이면 새로 넣지 않고 그 사람의 정보를 돌려준다
      if (had) return json(req, { ok: false, already: true, entry: row(had) });
      const at = Date.now(), style = { ...cleanStyle(body.style), ...(gstyle || {}) };
      this.ctx.storage.sql.exec("INSERT INTO att (id, message, at, style) VALUES (?, ?, ?, ?)", id, message, at, JSON.stringify(style));
      this.broadcast({ type: "join", id, message, at, style });
      return json(req, { ok: true, entry: { id, message, at, style } });
    }
    if (path === "/api/update") {
      const id = Number(body.id);
      const had = this.ctx.storage.sql.exec("SELECT id, message, at, style FROM att WHERE id = ?", id).toArray()[0];
      if (!had) return json(req, { error: "not joined" }, 404);
      const cur = row(had);
      const message = body.message === undefined ? cur.message : String(body.message).trim().slice(0, MSG) || cur.message;
      const style = body.style === undefined ? cur.style : { ...cleanStyle(body.style), ...(cur.style.nm ? { nm: cur.style.nm } : {}) };
      this.ctx.storage.sql.exec("UPDATE att SET message = ?, style = ? WHERE id = ?", message, JSON.stringify(style), id);
      const e = { id, message, at: cur.at, style };
      this.broadcast({ type: "update", ...e });
      return json(req, { ok: true, entry: e });
    }
    if (path === "/api/me" ) {
      const id = Number(body.id);
      const had = this.ctx.storage.sql.exec("SELECT id, message, at, style FROM att WHERE id = ?", id).toArray()[0];
      return json(req, { entry: had ? row(had) : null });
    }
    if (path === "/api/chat") {
      const who = Number(body.id), text = String(body.text ?? "").replace(/\s+/g, " ").trim().slice(0, 100);
      if (!text) return json(req, { error: "empty" }, 400);
      if (!this.ctx.storage.sql.exec("SELECT id FROM att WHERE id = ?", who).toArray().length) return json(req, { error: "not joined" }, 403);
      const now = Date.now(), last = this.lastChat.get(who) || 0;
      if (now - last < 1200) return json(req, { error: "slow down" }, 429);
      this.lastChat.set(who, now);
      const cid = this.ctx.storage.sql.exec("INSERT INTO chat (who, text, at) VALUES (?, ?, ?) RETURNING cid", who, text, now).one().cid;
      this.ctx.storage.sql.exec("DELETE FROM chat WHERE cid <= ?", cid - 300);
      this.broadcast({ type: "chat", cid, who, text, at: now });
      return json(req, { ok: true });
    }
    if (path === "/api/emote") {
      const who = Number(body.id), kind = String(body.kind || "");
      if (!EMOTES.includes(kind)) return json(req, { error: "bad emote" }, 400);
      if (!this.ctx.storage.sql.exec("SELECT id FROM att WHERE id = ?", who).toArray().length) return json(req, { error: "not joined" }, 403);
      const now = Date.now(), key = "e" + who, last = this.lastChat.get(key) || 0;
      if (now - last < 900) return json(req, { error: "slow down" }, 429);
      if (kind === "focus") { const lf = this.lastChat.get("f" + who) || 0; if (now - lf < 8000) return json(req, { error: "slow down" }, 429); this.lastChat.set("f" + who, now); }
      let target;
      if (kind === "kick") {
        if (Array.isArray(this.admins) && !this.admins.includes(who)) return json(req, { error: "admin only" }, 403);
        target = Number(body.target);
        if (target === who || !this.ctx.storage.sql.exec("SELECT id FROM att WHERE id = ?", target).toArray().length) return json(req, { error: "no target" }, 400);
        const lk = this.lastChat.get("k" + who) || 0; if (now - lk < 5000) return json(req, { error: "slow down" }, 429); this.lastChat.set("k" + who, now);
      }
      this.lastChat.set(key, now);
      this.broadcast(kind === "kick" ? { type: "emote", who, kind, target, at: now } : { type: "emote", who, kind, at: now });
      // 👊 퇴장: 명단에서 빼고 모두에게 알린다(광장은 날려 보낸 뒤 목록에서 지움)
      if (kind === "kick") { this.ctx.storage.sql.exec("DELETE FROM att WHERE id = ?", target); this.broadcast({ type: "out", id: target }); }
      return json(req, { ok: true });
    }
    if (path === "/api/cheers") {
      const now = Date.now();
      if (this.lastCheers && now - this.lastCheers < 3000) return json(req, { ok: true, throttled: true });
      this.lastCheers = now;
      this.broadcast({ type: "cheers" });
      return json(req, { ok: true });
    }
    // ---------- 어드민 컨트롤러: 시상 메뉴 만들기 · 재생 ----------
    // OX 퀴즈 투표(입장한 사람만, 문제가 열려 있을 때만)
    if (path === "/api/quiz/vote") {
      const id = Number(body.id), pick = body.pick === "O" || body.pick === "X" ? body.pick : null;
      if (!pick || !this.quiz || this.quiz.phase !== "ask" || (this.quiz.endAt && Date.now() > this.quiz.endAt + LATE)) return json(req, { error: "closed" }, 409);
      if ((this.quiz.out || []).includes(id)) return json(req, { error: "out" }, 403);
      if (!this.ctx.storage.sql.exec("SELECT id FROM att WHERE id = ?", id).toArray().length) return json(req, { error: "not joined" }, 403);
      if (this.votes.get(id) === pick) return json(req, { ok: true });
      this.votes.set(id, pick); this.ctx.storage.put("quizVotes", Object.fromEntries(this.votes));
      this.broadcast({ type: "vote", id, pick, idx: this.quiz.idx });
      return json(req, { ok: true });
    }
    // 🔤 초성 퀴즈 답 제출: 맞히면 순서대로 기록(테이블·이름), 틀리면 본인에게만 알림
    if (path === "/api/cho/answer") {
      const id = Number(body.id), c = this.cho;
      if (!c || c.phase !== "ask" || (c.endAt && Date.now() > c.endAt + LATE)) return json(req, { error: "closed" }, 409);
      if (!this.ctx.storage.sql.exec("SELECT id FROM att WHERE id = ?", id).toArray().length) return json(req, { error: "not joined" }, 403);
      if ((c.solved || []).some((x) => x.id === id)) return json(req, { ok: true, already: true });
      // 테이블마다 한 번만: 같은 테이블의 누가 이미 맞혔으면 그 테이블 사람은 더 못 낸다(테이블 없는 손님은 각자)
      const t = this.tableOfId(id, this.guestNames()) || String(body.table || "").slice(0, 10), mate = t && (c.solved || []).find((x) => x.t === t);
      if (mate) return json(req, { ok: false, tableDone: true, by: mate.id });
      const norm = (t) => String(t ?? "").replace(/[\s.,!?~·]/g, "").toLowerCase();
      if (!norm(body.text) || norm(body.text) !== norm(c.answer)) return json(req, { ok: false });
      const now = Date.now(), lim = (this.lastChat.get("c" + id) || 0); this.lastChat.set("c" + id, now);
      // 1~5번째로 맞힌 사람의 테이블에 CHO_PTS(+300·+250·+200·+150·+100) (서버가 테이블을 직접 찾음)
      const rank = (c.solved || []).filter((x) => x.t).length, pts = t ? CHO_PTS[rank] || 0 : 0; // 테이블 없는 손님은 점수 등수 자리를 차지하지 않음
      if (pts) { this.scores[t] = (this.scores[t] || 0) + pts; await this.ctx.storage.put("scores", this.scores); this.broadcast({ type: "scores", scores: this.scores }); }
      const solved = [...(c.solved || []), { id, t, at: now - c.at, pts }];
      this.cho = { ...c, solved }; await this.ctx.storage.put("cho", this.cho);
      // 정답자 명단(순서·테이블·점수)은 광장과 모든 폰에 같이 보낸다 → 폰에서도 실시간 정답자를 본다
      this.broadcast({ type: "cho", cho: this.choPublic() });
      return json(req, { ok: true, rank: solved.length, pts });
    }
    // 🏃 달리기 터치 묶음(5초마다 폰이 모아서 보냄): 달리는 중 + 끝난 뒤 3초까지 받음
    if (path === "/api/race/tap") {
      const id = Number(body.id), n = Math.max(0, Math.min(120, Math.floor(Number(body.n) || 0))), t = String(body.table || "").slice(0, 10);
      const r = this.race, now = Date.now();
      if (!r || r.phase !== "run" || now < r.startAt - 500 || now > r.endAt + 3000) return json(req, { error: "closed" }, 409);
      if (!t || !Object.values(this.tables || {}).includes(t)) return json(req, { error: "no table" }, 400);
      if (!this.ctx.storage.sql.exec("SELECT id FROM att WHERE id = ?", id).toArray().length) return json(req, { error: "not joined" }, 403);
      const cur = this.raceTaps.get(id) || { n: 0, t };
      this.raceTaps.set(id, { n: cur.n + n, t });
      this.ctx.storage.put("raceTaps", Object.fromEntries(this.raceTaps));
      this.raceCast();
      return json(req, { ok: true, total: cur.n + n });
    }
    // 🔗 싱크로율 투표(입장한 사람만, 질문이 열려 있을 때만)
    if (path === "/api/sync/vote") {
      const id = Number(body.id), pick = Number(body.pick);
      if (!this.sync || this.sync.phase !== "ask" || (this.sync.endAt && Date.now() > this.sync.endAt + LATE)) return json(req, { error: "closed" }, 409);
      if (!Number.isInteger(pick) || pick < 0 || pick >= (this.sync.opts || []).length) return json(req, { error: "bad pick" }, 400);
      if (!this.ctx.storage.sql.exec("SELECT id FROM att WHERE id = ?", id).toArray().length) return json(req, { error: "not joined" }, 403);
      if (this.syncVotes.get(id) === pick) return json(req, { ok: true });
      this.syncVotes.set(id, pick); this.ctx.storage.put("syncVotes", Object.fromEntries(this.syncVotes));
      this.broadcast({ type: "svote", id, pick, idx: this.sync.idx });
      return json(req, { ok: true });
    }
    // 관리자 권한 요청(누구나): 관리자로 지정된 이름으로 입장하려는데 비밀번호를 모를 때
    if (path === "/api/admin/request") {
      const id = Number(body.id);
      if (!Number.isInteger(id) || id < 0 || id >= MAX) return json(req, { error: "bad id" }, 400);
      for (const [k, r] of this.reqs) if (Date.now() - r.at > 30 * 60000) this.reqs.delete(k);
      if (this.reqs.size > 50) return json(req, { error: "busy" }, 429);
      const rid = Math.random().toString(36).slice(2, 10) + (++this.reqN);
      this.reqs.set(rid, { rid, id, at: Date.now(), status: "wait" });
      this.broadcast({ type: "adminreq" });
      return json(req, { ok: true, rid });
    }
    if (path === "/api/admin/status") {
      const r = this.reqs.get(String(body.rid || ""));
      if (!r) return json(req, { status: "gone" });
      return json(req, r.status === "ok" ? { status: "ok", key: this.env.ADMIN_KEY } : { status: r.status });
    }
    if (path.startsWith("/api/admin/")) {
      if (!this.admin(req)) return json(req, { error: "forbidden" }, 403);
      if (path === "/api/admin/check") return json(req, { ok: true });
      // 🏆 테이블 점수: { 테이블: 점수 } 더하기·빼기·초기화
      if (path === "/api/admin/score") {
        if (body.reset) this.scores = {};
        else for (const t of (Array.isArray(body.tables) ? body.tables : [body.table]).slice(0, 60)) { const k = String(t ?? "").slice(0, 10), d = Math.max(-1000, Math.min(1000, Math.round(Number(body.delta) || 0))); if (k) this.scores[k] = Math.max(0, (this.scores[k] || 0) + d); }
        await this.ctx.storage.put("scores", this.scores);
        this.broadcast({ type: "scores", scores: this.scores });
        return json(req, { ok: true, scores: this.scores });
      }
      if (path === "/api/admin/list") return json(req, { ok: true, admins: this.admins, tables: this.tables, closed: this.closed, reqs: [...this.reqs.values()].filter((r) => r.status === "wait") });
      if (path === "/api/admin/set") {
        this.admins = (Array.isArray(body.ids) ? body.ids : []).map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n < MAX).slice(0, 30);
        await this.ctx.storage.put("admins", this.admins);
        this.broadcast({ type: "admins", ids: this.admins });
        return json(req, { ok: true, admins: this.admins });
      }
      // 🍽 테이블 배정: { 이름: 테이블 } 통째로 저장(직접 입력 손님도 이름으로 맞춘다)
      if (path === "/api/admin/tables") {
        const map = {}, src = body.map && typeof body.map === "object" ? body.map : {};
        for (const [k, v] of Object.entries(src).slice(0, 300)) {
          const nm = cleanStyle({ nm: k }).nm, t = String(v ?? "").replace(/\s+/g, " ").trim().slice(0, 10);
          if (nm && t) map[nm] = t;
        }
        this.tables = map;
        await this.ctx.storage.put("tables", map);
        this.broadcast({ type: "tables", map });
        return json(req, { ok: true, map });
      }
      // 🔒 준비중 잠금: 광장·입장·시상 화면을 가린다(관리자 기기는 그대로)
      if (path === "/api/admin/closed") {
        this.closed = body.toggle ? !this.closed : !!body.on;
        await this.ctx.storage.put("closed", this.closed);
        this.broadcast({ type: "closed", on: this.closed });
        return json(req, { ok: true, on: this.closed });
      }
      if (path === "/api/admin/decide") {
        const r = this.reqs.get(String(body.rid || "")); if (!r) return json(req, { error: "gone" }, 404);
        r.status = body.ok ? "ok" : "no";
        if (body.ok && Array.isArray(this.admins) && !this.admins.includes(r.id)) { this.admins.push(r.id); await this.ctx.storage.put("admins", this.admins); this.broadcast({ type: "admins", ids: this.admins }); }
        return json(req, { ok: true });
      }
      return json(req, { error: "not found" }, 404);
    }
    if (path.startsWith("/api/menu") || path === "/api/show" || path === "/api/mode" || path === "/api/office" || path === "/api/reload" || path === "/api/music" || path.startsWith("/api/quiz") || path.startsWith("/api/gift/") || path.startsWith("/api/sync/") || path === "/api/race/ctl" || path === "/api/cho/save" || path === "/api/cho/ctl") {
      if (!this.admin(req)) return json(req, { error: "forbidden" }, 403);
      const txt = (v, n) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, n);
      if (path === "/api/menus") return json(req, { ok: true, gameOrder: (await this.ctx.storage.get("gameOrder")) || [], menus: this.menus(), show: this.show, mode: this.mode, quizQs: this.quizQs, quiz: this.quiz, votes: Object.fromEntries(this.votes), race: this.raceView(), scores: this.scores, choQs: this.choQs, cho: this.cho, syncQs: this.syncQs, sync: this.sync, svotes: Object.fromEntries(this.syncVotes) });
      if (path === "/api/quiz/save") {
        this.quizQs = (Array.isArray(body.questions) ? body.questions : []).slice(0, 50).map((q) => ({ q: txt(q.q, 120), a: q.a === "X" ? "X" : "O", exp: txt(q.exp, 200) })).filter((q) => q.q);
        await this.ctx.storage.put("quizQs", this.quizQs);
        return json(req, { ok: true, quizQs: this.quizQs });
      }
      if (path === "/api/quiz/ctl") {
        const act = String(body.action || ""), n = this.quizQs.length;
        const ask = (idx, out) => { this.votes = new Map(); this.quiz = { on: true, idx, total: n, phase: "ask", q: this.quizQs[idx].q, out, startScores: this.quiz?.startScores || { ...this.scores }, at: Date.now(), endAt: Date.now() + QUIZ_T, dur: QUIZ_T }; };
        // ① 마무리 점수: 끝까지 살아남은 사람이 있는 테이블마다 +100 (마지막 문제 뒤 '다음', 또는 🏁 여기서 끝내기)
        const award = async () => {
          const out = new Set(this.quiz.out || []), g = this.guestNames(), gain = {}, alive = {};
          for (const a of this.list()) { if (out.has(a.id)) continue; const t = this.tableOfId(a.id, g); if (!t) continue; gain[t] = 100; (alive[t] ||= []).push(a.id); }
          for (const t in gain) this.scores[t] = (this.scores[t] || 0) + 100;
          if (Object.keys(gain).length) { await this.ctx.storage.put("scores", this.scores); this.broadcast({ type: "scores", scores: this.scores }); }
          this.quiz = { ...this.quiz, phase: "award", gain, alive };
        };
        // 📊 중간 점수판(board)은 다른 버튼을 누르면 닫힌다
        if (act !== "board" && this.quiz?.board) this.quiz = { ...this.quiz, board: false };
        if (act === "board" && this.quiz?.phase === "reveal") this.quiz = { ...this.quiz, board: !!body.on };
        // 🏁 여기서 끝내기: 남은 문제는 건너뛰고 생존 점수로(문제 중이면 그 문제는 채점 안 함)
        else if (act === "finish" && (this.quiz?.phase === "ask" || this.quiz?.phase === "reveal")) { if (this.quiz.phase === "ask") this.votes = new Map(); await award(); }
        else if (act === "start") { if (!n) return json(req, { error: "no questions" }, 400); await this.stopOthers("quiz"); this.votes = new Map(); this.quiz = { on: true, idx: -1, total: n, phase: "ready", q: "", out: [], startScores: { ...this.scores }, at: Date.now() }; }
        // 공개는 문제 중에만(두 번 눌러 무효 기록이 덮이지 않게)
        else if (act === "reveal" && this.quiz?.phase === "ask") { const qq = this.quizQs[this.quiz.idx]; const c = { O: 0, X: 0 }; for (const v of this.votes.values()) c[v]++; const ans = qq ? qq.a : "O", out = new Set(this.quiz.out || []); for (const [k, v] of this.votes) if (v !== ans) out.add(k);
          for (const a of this.list()) if (!this.votes.has(a.id)) out.add(a.id); /* 입력 안 한 사람도 탈락 */ /* 무효는 운영자 버튼으로만(아래 void): 공개 때 이전 탈락(prevOut)·이번 탈락(cutOut)을 기억해 둔다 */ const prev = new Set(this.quiz.out || []); this.quiz = { ...this.quiz, phase: "reveal", a: ans, exp: qq?.exp || "", counts: c, out: [...out], void: false, prevOut: [...prev], cutOut: [...out] }; }
        // 🚫 수동 무효(운영자): 정답 공개 뒤 이번 문제의 탈락을 되돌린다 / ↩ 무효 취소: 다시 탈락시킨다
        else if (act === "void" && this.quiz?.phase === "reveal") this.quiz = { ...this.quiz, out: this.quiz.prevOut || this.quiz.out, void: true };
        else if (act === "unvoid" && this.quiz?.phase === "reveal" && this.quiz.void) this.quiz = { ...this.quiz, out: this.quiz.cutOut || this.quiz.out, void: false };
        else if (act === "next" && this.quiz && this.quiz.phase === "ready") ask(0, []);
        else if (act === "next" && this.quiz && this.quiz.phase !== "end") { // 등수(end)에서 '다음'이 또 와도(관리자 두 명 등) 생존 점수를 다시 주지 않음
          if (this.quiz.phase === "award") this.quiz = { ...this.quiz, phase: "end" }; // ② 등수
          else if (this.quiz.idx + 1 >= n) await award();
          else ask(this.quiz.idx + 1, this.quiz.out || []);
        }
        else if (act === "goto" && this.quiz) { const i = Number(body.idx); if (i >= 0 && i < n) ask(i, this.quiz.out || []); }
        else if (act === "stop") { this.quiz = null; this.votes = new Map(); }
        await this.ctx.storage.put("quiz", this.quiz); await this.ctx.storage.put("quizVotes", Object.fromEntries(this.votes));
        this.broadcast({ type: "quiz", quiz: this.quiz, votes: Object.fromEntries(this.votes) });
        return json(req, { ok: true, quiz: this.quiz });
      }
      // 🔗 싱크로율 테스트: 질문(+보기 2~4개) 저장 / 진행
      // 🔤 초성 퀴즈: 문제(정답 + 힌트) 저장 / 진행
      if (path === "/api/cho/save") {
        this.choQs = (Array.isArray(body.questions) ? body.questions : []).slice(0, 60).map((q) => ({ a: txt(q.a, 20), hint: txt(q.hint, 40) })).filter((q) => q.a);
        await this.ctx.storage.put("choQs", this.choQs);
        return json(req, { ok: true, choQs: this.choQs });
      }
      if (path === "/api/cho/ctl") {
        const act = String(body.action || ""), n = this.choQs.length;
        const CHO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ", cho = (t) => [...t].map((ch) => { const c = ch.charCodeAt(0) - 0xac00; return c >= 0 && c < 11172 ? CHO[Math.floor(c / 588)] : ch; }).join("");
        // pts: 등수별 점수표(화면이 '1등 +300 … 5등 +100' 칸을 그릴 때 씀)
        const ask = (idx) => { const q = this.choQs[idx]; this.cho = { on: true, idx, total: n, phase: "ask", cho: cho(q.a), hint: q.hint, answer: q.a, solved: [], pts: CHO_PTS, startScores: this.cho?.startScores || { ...this.scores }, at: Date.now(), endAt: Date.now() + GAME_T, dur: GAME_T }; };
        if (act !== "board" && this.cho?.board) this.cho = { ...this.cho, board: false };
        if (act === "board" && this.cho?.phase === "reveal") this.cho = { ...this.cho, board: !!body.on };
        else if (act === "finish" && (this.cho?.phase === "ask" || this.cho?.phase === "reveal")) this.cho = { ...this.cho, phase: "end" }; // 🏁 남은 문제 건너뛰고 등수로
        else if (act === "start") { if (!n) return json(req, { error: "no questions" }, 400); await this.stopOthers("cho"); this.cho = { on: true, idx: -1, total: n, phase: "ready", solved: [], pts: CHO_PTS, startScores: { ...this.scores }, at: Date.now() }; }
        else if (act === "reveal" && this.cho?.phase === "ask") this.cho = { ...this.cho, phase: "reveal" };
        else if (act === "next" && this.cho) { if (this.cho.idx + 1 >= n) this.cho = { ...this.cho, phase: "end" }; else ask(this.cho.idx + 1); }
        else if (act === "stop") this.cho = null;
        await this.ctx.storage.put("cho", this.cho);
        this.broadcast({ type: "cho", cho: this.choPublic() });
        return json(req, { ok: true, cho: this.cho });
      }
      // 🏃 달리기 진행: ready(트랙 열기, practice=연습 판 여부) → start(3초 카운트다운 후 20초) → 자동 end → stop
      //   연습 판(practice)은 점수를 주지 않는다. 대기 중 practice 액션으로 연습/본게임을 바꿀 수 있고, 다시 달리기(start)는 같은 종류로 한 번 더
      if (path === "/api/race/ctl") {
        const act = String(body.action || ""), now = Date.now(), DUR = 20000;
        clearTimeout(this.raceEnd);
        if (act === "ready") { await this.stopOthers("race"); this.raceTaps = new Map(); this.race = { on: true, phase: "ready", dur: DUR, practice: !!body.practice, startScores: { ...this.scores } }; }
        else if (act === "practice" && this.race?.phase === "ready") this.race = { ...this.race, practice: !!body.practice };
        else if (act === "rank" && this.race?.phase === "end") this.race = { ...this.race, showRank: true };
        else if (act === "start" && this.race) {
          this.raceTaps = new Map();
          this.race = { on: true, phase: "run", dur: DUR, practice: !!this.race.practice, startAt: now + 3500, endAt: now + 3500 + DUR, startScores: this.race.startScores || { ...this.scores } };
          // 끝나고 3초 동안 마지막 묶음을 받은 뒤 결과 발표
          this.raceEnd = setTimeout(() => { if (this.race?.phase !== "run") return; this.finishRace(); this.raceCast(true); }, 3500 + DUR + 3000);
        }
        else if (act === "stop") { this.race = null; this.raceTaps = new Map(); }
        await this.ctx.storage.put("race", this.race); await this.ctx.storage.put("raceTaps", Object.fromEntries(this.raceTaps));
        this.raceCast(true);
        return json(req, { ok: true, race: this.raceView() });
      }
      if (path === "/api/sync/save") {
        this.syncQs = (Array.isArray(body.questions) ? body.questions : []).slice(0, 50).map((q) => ({ q: txt(q.q, 80), opts: (Array.isArray(q.opts) ? q.opts : []).map((o) => txt(o, 30)).filter(Boolean).slice(0, 4) })).filter((q) => q.q && q.opts.length >= 2);
        await this.ctx.storage.put("syncQs", this.syncQs);
        return json(req, { ok: true, syncQs: this.syncQs });
      }
      if (path === "/api/sync/ctl") {
        const act = String(body.action || ""), n = this.syncQs.length, prev = this.sync;
        const ask = (idx) => { this.syncVotes = new Map(); const q = this.syncQs[idx]; this.sync = { on: true, idx, total: n, phase: "ask", q: q.q, opts: q.opts, scores: prev?.scores || [], startScores: prev?.startScores || { ...this.scores }, at: Date.now(), endAt: Date.now() + GAME_T, dur: GAME_T }; };
        if (act !== "board" && this.sync?.board) this.sync = { ...this.sync, board: false };
        if (act === "board" && this.sync?.phase === "reveal") this.sync = { ...this.sync, board: !!body.on };
        else if (act === "finish" && (this.sync?.phase === "ask" || this.sync?.phase === "reveal")) { this.syncVotes = new Map(); this.sync = { ...this.sync, phase: "end" }; } // 🏁 문제 중이면 그 문제는 채점 안 함
        else if (act === "start") { if (!n) return json(req, { error: "no questions" }, 400); await this.stopOthers("sync"); this.syncVotes = new Map(); this.sync = { on: true, idx: -1, total: n, phase: "ready", q: "", opts: [], scores: [], startScores: { ...this.scores }, at: Date.now() }; }
        else if (act === "reveal" && this.sync?.phase === "ask") {
          const c = this.sync.opts.map(() => 0); for (const v of this.syncVotes.values()) c[v]++;
          const tot = c.reduce((a, b) => a + b, 0), top = Math.max(0, ...c), rate = tot ? Math.round((top / tot) * 100) : 0;
          // 정답 = 가장 많이 고른 답. 동점이면 모두 정답(예: 2명·2명), 아무도 안 골랐으면 없음. best는 예전 화면용(첫 정답)
          const bests = top ? c.map((n, i) => (n === top ? i : -1)).filter((i) => i >= 0) : [], best = bests.length ? bests[0] : -1;
          // 테이블 점수: 정답마다 그 답에 가장 많은 인원이 모인 테이블 +100 (테이블 동점이면 모두, 한 문제에 테이블당 최대 +100)
          // 서버가 id → 이름 → 테이블로 직접 계산
          const guestNm = new Map(this.list().filter((x) => x.id >= ROSTER_N).map((x) => [x.id, x.style?.nm || ""]));
          const nameOf = (id) => (id < ROSTER_N ? ROSTER[id]?.name : guestNm.get(id)) || "";
          const gain = {};
          for (const b of bests) {
            const bt = {}; for (const [id, v] of this.syncVotes) { if (v !== b) continue; const t = this.tables[nameOf(Number(id))]; if (t) bt[t] = (bt[t] || 0) + 1; }
            const topN = Math.max(0, ...Object.values(bt)); if (topN) for (const t in bt) if (bt[t] === topN) gain[t] = 100;
          }
          for (const [t, d] of Object.entries(gain)) this.scores[t] = (this.scores[t] || 0) + d;
          if (Object.keys(gain).length) { await this.ctx.storage.put("scores", this.scores); this.broadcast({ type: "scores", scores: this.scores }); }
          this.sync = { ...this.sync, phase: "reveal", counts: c, rate, best, bests, gain, scores: [...(this.sync.scores || []), rate] };
        }
        else if (act === "next" && this.sync) { if (this.sync.idx + 1 >= n) this.sync = { ...this.sync, phase: "end" }; else ask(this.sync.idx + 1); }
        else if (act === "stop") { this.sync = null; this.syncVotes = new Map(); }
        await this.ctx.storage.put("sync", this.sync); await this.ctx.storage.put("syncVotes", Object.fromEntries(this.syncVotes));
        this.broadcast({ type: "sync", sync: this.sync, votes: Object.fromEntries(this.syncVotes) });
        return json(req, { ok: true, sync: this.sync });
      }
      if (path === "/api/office") {
        this.office = body.toggle ? !this.office : !!body.on;
        await this.ctx.storage.put("office", this.office);
        this.broadcast({ type: "office", on: this.office });
        return json(req, { ok: true, on: this.office });
      }
      if (path === "/api/music") { this.broadcast({ type: "music", play: !!body.play }); return json(req, { ok: true }); }
      if (path === "/api/reload") { this.broadcast({ type: "reload" }); return json(req, { ok: true }); }
      // 기본 메뉴: 시상식 준비 모드(모두 앉아서 단상을 봄)
      if (path === "/api/mode") {
        this.mode = body.mode === "ceremony" ? "ceremony" : null;
        await this.ctx.storage.put("mode", this.mode);
        this.broadcast({ type: "mode", mode: this.mode });
        return json(req, { ok: true, mode: this.mode });
      }
      if (path === "/api/menu/save") {
        const name = txt(body.name, 30), title = txt(body.title, 40), sub = txt(body.sub, 60);
        const people = [...new Set((Array.isArray(body.people) ? body.people : []).map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n < MAX))].slice(0, 60);
        if (!name || !title) return json(req, { error: "name and title required" }, 400);
        // 종류별 추가 항목: 공로상(merit) / 올해의 유플리더스(upleaders)
        const ids = (v) => [...new Set((Array.isArray(v) ? v : []).map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n < MAX))];
        const kind = ["upleaders", "cover", "gift", "longsvc", "special", "credits", "ranking"].includes(body.kind) ? body.kind : "merit";
        const extra = { kind, prizeOn: !!body.prizeOn, prize: txt(body.prize, 24) };
        if (kind === "upleaders") {
          extra.award = txt(body.award, 20); extra.descTitle = String(body.descTitle ?? "").replace(/[ \t]+/g, " ").replace(/\n{2,}/g, "\n").trim().slice(0, 80); extra.desc = String(body.desc ?? "").slice(0, 300).trim(); extra.quote = String(body.quote ?? "").slice(0, 160).trim();
          const w = Number(body.winner); extra.winner = Number.isInteger(w) && w >= 0 && w < MAX ? w : -1;
          extra.rivals = ids(body.rivals).filter((n) => n !== extra.winner).slice(0, 12);
        } else if (kind === "gift") {
          // 🎁 선물: 관리자가 번호·선물명·이미지를 직접 정한다. 이미지는 따로 저장(gimg:sid:n)
          const oldM = Number(body.sid) > 0 ? this.menus().find((x) => x.sid === Number(body.sid)) : null;
          const oldG = new Map(((oldM && Array.isArray(oldM.gifts) && typeof oldM.gifts[0] === "object") ? oldM.gifts : []).map((g) => [g.n, g]));
          const seen = new Set(); extra.gifts = []; var giftImgs = [];
          for (const g of (Array.isArray(body.gifts) ? body.gifts : []).slice(0, 60)) {
            const n = Number(g?.n), name = txt(g?.name, 30);
            if (!Number.isInteger(n) || n < 1 || n > 999 || seen.has(n) || !name) continue;
            seen.add(n);
            let v = g.keep ? oldG.get(n)?.v || 0 : 0;
            if (typeof g.imgData === "string" && /^data:image\/(jpeg|png|webp);base64,/.test(g.imgData) && g.imgData.length < 300000) { v = Date.now() + n; giftImgs.push([n, g.imgData]); }
            extra.gifts.push({ n, name, v });
          }
          extra.gifts.sort((a, b) => a.n - b.n);
          if (!extra.gifts.length) return json(req, { error: "no gifts" }, 400);
          extra.opened = (oldM?.opened || []).filter((n) => seen.has(n));
          // ⭐ 특별 보상(뽑기를 다 한 뒤 미스터리 박스로 공개) — 이미지는 gimg:sid:0
          const sp = body.special && txt(body.special.name, 30);
          if (sp) {
            let v = body.special.keep ? oldM?.special?.v || 0 : 0;
            if (typeof body.special.imgData === "string" && /^data:image\/(jpeg|png|webp);base64,/.test(body.special.imgData) && body.special.imgData.length < 300000) { v = Date.now(); giftImgs.push([0, body.special.imgData]); }
            extra.special = { name: sp, v };
          }
          extra.ads = body.ads !== false; // 📺 한 개씩 열 때 상품 광고
        } else if (kind === "longsvc") { extra.years = txt(body.years, 12); extra.prizeOn = !!txt(body.prize, 24); extra.descTitle = String(body.descTitle ?? "").replace(/[ \t]+/g, " ").replace(/\n{2,}/g, "\n").trim().slice(0, 80); extra.desc = String(body.desc ?? "").slice(0, 300).trim(); }
        else if (kind === "cover" || kind === "credits" || kind === "ranking") { /* 표지·엔딩 크레딧·최종 순위: 제목·작은 문구만(순위는 점수에서) */ } else { extra.descTitle = String(body.descTitle ?? "").replace(/[ \t]+/g, " ").replace(/\n{2,}/g, "\n").trim().slice(0, 80); extra.desc = String(body.desc ?? "").slice(0, 300).trim(); extra.intro = txt(body.intro, 20); }
        const sid = Number(body.sid);
        if (sid > 0) this.ctx.storage.sql.exec("UPDATE menus SET name = ?, title = ?, sub = ?, people = ?, extra = ? WHERE sid = ?", name, title, sub, JSON.stringify(people), JSON.stringify(extra), sid);
        const newSid = sid > 0 ? sid : this.ctx.storage.sql.exec("INSERT INTO menus (name, title, sub, people, at, extra, ord) VALUES (?, ?, ?, ?, ?, ?, (SELECT COALESCE(MAX(ord), 0) + 1 FROM menus)) RETURNING sid", name, title, sub, JSON.stringify(people), Date.now(), JSON.stringify(extra)).one().sid;
        if (kind === "gift") for (const [n, d] of giftImgs) await this.ctx.storage.put(`gimg:${newSid}:${n}`, d);
        return json(req, { ok: true, menus: this.menus() });
      }
      // 🎁 번호 열기 / 전부 닫기: 메뉴에 저장하고, 지금 재생 중이면 광장에 바로 알림
      if (path === "/api/gift/open" || path === "/api/gift/reset") {
        const m = this.menus().find((x) => x.sid === Number(body.sid) && x.kind === "gift");
        if (!m) return json(req, { error: "no menu" }, 404);
        const { sid, name, title, sub, people, at, ...ex } = m;
        let last = null, last2 = null;
        if (path === "/api/gift/reset") ex.opened = [];
        else {
          const n = Number(body.n); if (!(m.gifts || []).some((g) => g.n === n)) return json(req, { error: "bad n" }, 400);
          // 2개만 남았으면 무엇을 눌러도 둘 다 같이 연다
          const left = (m.gifts || []).map((g) => g.n).filter((k) => !ex.opened.includes(k));
          if (left.length === 2 && left.includes(n)) { last2 = left.find((k) => k !== n); ex.opened = [...ex.opened, n, last2]; }
          else if (!ex.opened.includes(n)) ex.opened = [...ex.opened, n];
          last = n;
        }
        this.ctx.storage.sql.exec("UPDATE menus SET extra = ? WHERE sid = ?", JSON.stringify(ex), sid);
        if (this.show && this.show.sid === sid) {
          this.show = { ...this.menus().find((x) => x.sid === sid), step: 0, at: this.show.at, last, last2, lastAt: Date.now() };
          await this.ctx.storage.put("show", this.show);
          this.broadcast({ type: "show", show: this.show });
        }
        return json(req, { ok: true, menus: this.menus() });
      }
      // 메뉴 순서(드래그로 바꾼 sid 순서)
      if (path === "/api/menu/gameorder") {
        const order = (Array.isArray(body.order) ? body.order : []).map(String).filter((k) => /^(g:[a-z]{2,10}|m:\d{1,6})$/.test(k)).slice(0, 300);
        await this.ctx.storage.put("gameOrder", order);
        return json(req, { ok: true, gameOrder: order });
      }
      if (path === "/api/menu/order") {
        (Array.isArray(body.sids) ? body.sids : []).slice(0, 200).forEach((sid, i) => this.ctx.storage.sql.exec("UPDATE menus SET ord = ? WHERE sid = ?", i + 1, Number(sid)));
        return json(req, { ok: true, menus: this.menus() });
      }
      if (path === "/api/menu/delete") {
        this.ctx.storage.sql.exec("DELETE FROM menus WHERE sid = ?", Number(body.sid));
        return json(req, { ok: true, menus: this.menus() });
      }
      if (path === "/api/show") {
        const step = Number(body.step);
        if (step < 0 || !body.sid) { this.show = null; }
        else {
          const m = this.menus().find((x) => x.sid === Number(body.sid));
          if (!m) return json(req, { error: "no menu" }, 404);
          if (!this.show) await this.stopOthers("show");
          const maxStep = m.kind === "upleaders" ? 2 : m.kind === "longsvc" ? 2 : m.kind === "special" ? 2 : m.kind === "gift" ? (m.special ? 2 : 0) : m.kind === "cover" ? 0 : m.kind === "ranking" ? 1 : 2;
          this.show = { ...m, step: Math.min(maxStep, Math.max(0, step)), at: Date.now() };
          if (m.kind === "credits") this.show.awards = await this.creditAwards(); // ① 상영·② 타이틀·③ NEW GAME (maxStep 2)
        }
        await this.ctx.storage.put("show", this.show);
        this.broadcast({ type: "show", show: this.show });
        return json(req, { ok: true, show: this.show });
      }
      return json(req, { error: "not found" }, 404);
    }
    if (path === "/api/chatclear") {
      if (!this.admin(req)) return json(req, { error: "forbidden" }, 403);
      this.ctx.storage.sql.exec("DELETE FROM chat");
      this.broadcast({ type: "chatlog", items: [] });
      return json(req, { ok: true });
    }
    if (path === "/api/reset") {
      if (!this.admin(req)) return json(req, { error: "forbidden" }, 403);
      const keep = Number.isInteger(body?.keep) ? body.keep : -1;
      this.ctx.storage.sql.exec("DELETE FROM att WHERE id != ?", keep);
      this.ctx.storage.sql.exec("DELETE FROM chat");
      this.broadcast({ type: "reset" });
      const left = this.ctx.storage.sql.exec("SELECT id, message, at, style FROM att").toArray().map(row);
      this.broadcast({ type: "state", attendees: left });
      this.broadcast({ type: "chatlog", items: [] });
      return json(req, { ok: true });
    }
    return json(req, { error: "not found" }, 404);
  }
  // ⏲ "t<보낸 시각>"이 오면 서버 시각을 붙여 바로 돌려준다 → 광장 PC·폰이 왕복 시간으로 서버 시계를 맞춰 남은 시간을 똑같이 센다
  webSocketMessage(ws, msg) {
    if (msg === "ping") ws.send("pong");
    else if (typeof msg === "string" && msg[0] === "t" && msg.length < 24) ws.send(`{"type":"clock","c":${Math.floor(Number(msg.slice(1))) || 0},"s":${Date.now()}}`);
  }
  webSocketClose(ws, code) { try { ws.close(code, "bye"); } catch {} }
}
