// 로컬 전용 모드용 서버 스냅샷: 메뉴·문제·테이블·점수·입장 명단·선물 이미지 → src/local_snapshot.json
// 사용: node local/snapshot.mjs   (관리자 키: 환경 변수 ADMIN_KEY 또는 레포의 .admin-key)
import { readFileSync, writeFileSync, existsSync } from "fs";
const API = "https://songnyeonhoe-live.dkdldb3144.workers.dev";
const KEY = (process.env.ADMIN_KEY || (existsSync(".admin-key") ? readFileSync(".admin-key", "utf8") : "")).trim();
if (!KEY) { console.error("관리자 키가 없어요(ADMIN_KEY 또는 .admin-key)"); process.exit(1); }
const post = async (p, body = {}) => { const r = await fetch(API + p, { method: "POST", headers: { "Content-Type": "application/json", "X-Admin-Key": KEY }, body: JSON.stringify(body) }); if (!r.ok) throw new Error(`${p} ${r.status}`); return r.json(); };
const m = await post("/api/menus"), a = await post("/api/admin/list");
const st = await (await fetch(API + "/api/state")).json();
// 메뉴: 서버 표(menus) 모양으로 되돌린다(기본 열 + 나머지는 extra)
const BASE = ["sid", "name", "title", "sub", "people", "at"];
const menus = m.menus.map((x, i) => { const extra = {}; for (const k in x) if (!BASE.includes(k)) extra[k] = x[k]; return { sid: x.sid, name: x.name, title: x.title, sub: x.sub, people: JSON.stringify(x.people || []), at: x.at, extra: JSON.stringify(extra), ord: i + 1 }; });
// 선물 이미지(data URL)
const gifts = {};
for (const x of m.menus.filter((x) => x.kind === "gift")) {
  const list = [...(x.gifts || []).filter((g) => g && typeof g === "object" && g.v), ...(x.special?.v ? [{ n: 0, v: x.special.v }] : [])];
  for (const g of list) { const r = await fetch(`${API}/api/gift/img?sid=${x.sid}&n=${g.n}&v=${g.v}`); if (!r.ok) { console.warn("이미지 없음", x.sid, g.n); continue; } gifts[`${x.sid}:${g.n}`] = `data:${r.headers.get("content-type")};base64,${Buffer.from(await r.arrayBuffer()).toString("base64")}`; }
}
const kv = { gameOrder: m.gameOrder || [], quizQs: m.quizQs || [], choQs: m.choQs || [], syncQs: m.syncQs || [], scores: m.scores || {}, tables: a.tables || {}, admins: a.admins || null, office: false, closed: false, show: null, mode: null };
const att = (st.attendees || []).map((x) => ({ id: x.id, message: x.message, at: x.at, style: JSON.stringify(x.style || {}) }));
const out = { at: Date.now(), kv, menus, att, gifts };
writeFileSync("src/local_snapshot.json", JSON.stringify(out));
console.log(`스냅샷: 메뉴 ${menus.length} · 순서 ${kv.gameOrder.length} · OX ${kv.quizQs.length} · 초성 ${kv.choQs.length} · 싱크로율 ${kv.syncQs.length} · 테이블 ${Object.keys(kv.tables).length}명 · 입장 ${att.length}명 · 선물 이미지 ${Object.keys(gifts).length}장 · ${(JSON.stringify(out).length / 1024).toFixed(0)}KB`);
