// 소리: Web Audio로 직접 합성한 효과음 + 광장 BGM(사옥 LED 스크린과 같은 audio/office.mp3)
// 시상식·게임 BGM은 직접 합성한 루프. mp3를 못 불러오면 예전 8비트 캐롤(퍼블릭 도메인)로 대신한다.
// 브라우저는 사용자가 한 번 눌러야 소리를 낼 수 있어서, 켜기 버튼(또는 첫 클릭)으로 시작한다.

let ac = null, master, bgmBus, sfxBus, noiseBuf, adBus;
let enabled = false, bgmOn = true;
const PREF = "songnyeonhoe-sound";

function init() {
  if (ac) return;
  ac = new (window.AudioContext || window.webkitAudioContext)();
  master = ac.createGain(); master.gain.value = 0.9; master.connect(ac.destination);
  const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.connect(master);
  bgmBus = ac.createGain(); bgmBus.gain.value = 0.16; bgmBus.connect(comp);
  sfxBus = ac.createGain(); sfxBus.gain.value = 0.42; sfxBus.connect(comp);
  adBus = ac.createGain(); adBus.gain.value = 0; adBus.connect(comp); // 📺 광고 음악(adbed) — 광고마다 켰다 끈다
  noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
  const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}

export const soundOn = () => enabled;
export function savedPref() { try { return localStorage.getItem(PREF) === "on"; } catch { return false; } }
export async function setSound(on) {
  enabled = on;
  try { localStorage.setItem(PREF, on ? "on" : "off"); } catch {}
  if (on) { init(); if (ac.state !== "running") ac.resume().catch(() => {}); startBgm(); }
  else if (ac) { stopBgm(); }
}

// ---------- 합성 도구 ----------
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const midi = (n) => { const m = /^([A-G])(#?)(\d)$/.exec(n); return 12 * (+m[3] + 1) + NOTE[m[1]] + (m[2] ? 1 : 0); };

function tone(bus, { f, f2, t = 0, dur = 0.2, type = "sine", vol = 0.5, a = 0.005, cut }) {
  const s = ac.currentTime + t, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, s);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, s + dur);
  g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(vol, s + a); g.gain.exponentialRampToValueAtTime(0.0001, s + dur);
  let out = g;
  if (cut) { const fl = ac.createBiquadFilter(); fl.type = "lowpass"; fl.frequency.value = cut; g.connect(fl); out = fl; }
  o.connect(g); out.connect(bus); o.start(s); o.stop(s + dur + 0.05);
}
function noise(bus, { t = 0, dur = 0.3, vol = 0.4, type = "bandpass", f = 2000, f2, q = 1 }) {
  const s = ac.currentTime + t, src = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain();
  src.buffer = noiseBuf; src.loop = true;
  fl.type = type; fl.frequency.setValueAtTime(f, s); fl.Q.value = q;
  if (f2) fl.frequency.exponentialRampToValueAtTime(f2, s + dur);
  g.gain.setValueAtTime(vol, s); g.gain.exponentialRampToValueAtTime(0.0001, s + dur);
  src.connect(fl); fl.connect(g); g.connect(bus); src.start(s); src.stop(s + dur + 0.05);
}
const bell = (f, t, vol = 0.35, dur = 0.6) => { tone(sfxBus, { f, t, dur, vol }); tone(sfxBus, { f: f * 2.76, t, dur: dur * 0.5, vol: vol * 0.3 }); };

// ---------- 효과음 ----------
let lastAt = {};
const gate = (k, ms) => { const n = performance.now(); if (n - (lastAt[k] || 0) < ms) return false; lastAt[k] = n; return true; };
const ok = (k, ms = 60) => enabled && ac && gate(k, ms);

export const sfx = {
  /** 입장: 빛기둥 슈웅 + 차임 */
  enter() {
    if (!ok("enter", 300)) return;
    noise(sfxBus, { dur: 0.9, vol: 0.25, f: 400, f2: 5000, q: 3 });
    tone(sfxBus, { f: 300, f2: 1400, dur: 0.7, type: "triangle", vol: 0.25 });
    ["C6", "E6", "G6", "C7"].forEach((n, i) => bell(hz(midi(n)), 0.75 + i * 0.09, 0.3));
  },
  /** 선물 촤라라락: 쉭 하고 흩어지며 방울이 빠르게 굴러간다(선물 수만큼, 최대 16) */
  scatter(n = 10) {
    if (!ok("scatter", 400)) return;
    noise(sfxBus, { dur: 0.55, vol: 0.22, f: 2500, f2: 9000, q: 2 });
    const NS = ["C6", "E6", "G6", "A6", "C7", "D7", "E7", "G7"];
    for (let i = 0; i < Math.min(16, Math.max(6, n)); i++) bell(hz(midi(NS[i % NS.length])), 0.04 + i * 0.055, 0.16, 0.35);
  },
  /** 폭죽 팡 */
  pop() {
    if (!ok("pop", 120)) return;
    noise(sfxBus, { dur: 0.15, vol: 0.5, type: "highpass", f: 1500 });
    for (let i = 0; i < 5; i++) tone(sfxBus, { f: 900 + Math.random() * 1600, t: 0.05 + i * 0.05, dur: 0.08, type: "square", vol: 0.06 });
  },
  /** 건배: 잔이 두 번 짠! (beer.js 타이밍) */
  cheers() {
    if (!ok("cheers", 90)) return;
    const d = (Math.random() - 0.5) * 120;
    for (const [t, v] of [[0.32, 0.4], [0.72, 0.28]]) { tone(sfxBus, { f: 2350 + d, t, dur: 0.35, vol: v }); tone(sfxBus, { f: 3520 + d, t, dur: 0.25, vol: v * 0.5 }); noise(sfxBus, { t, dur: 0.05, vol: 0.15, type: "highpass", f: 5000 }); }
  },
  /** 변신: 반짝이 상승 아르페지오 + 섬광 */
  transform() {
    if (!ok("transform", 200)) return;
    const sc = ["C5", "E5", "G5", "B5", "D6", "E6", "G6", "B6", "D7"];
    sc.forEach((n, i) => tone(sfxBus, { f: hz(midi(n)), t: i * 0.045, dur: 0.25, type: "triangle", vol: 0.18 }));
    noise(sfxBus, { t: 0.45, dur: 0.6, vol: 0.2, type: "highpass", f: 6000 });
    ["C6", "G6", "C7"].forEach((n, i) => bell(hz(midi(n)), 0.5 + i * 0.12, 0.25, 0.9));
  },
  /** 채팅 뽁 */
  chat() { if (ok("chat", 80)) { tone(sfxBus, { f: 700, f2: 1100, dur: 0.09, type: "triangle", vol: 0.22 }); } },
  /** 캐릭터 클릭 / 이모티콘 */
  blip() { if (ok("blip", 60)) tone(sfxBus, { f: 1000 + Math.random() * 300, f2: 1600, dur: 0.07, type: "square", vol: 0.06 }); },
  /** 트리 두드리기: 누를수록 음이 올라감 */
  treeTap(n) { if (ok("tap", 30)) bell(hz(72 + [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19][Math.min(11, n - 1)]), 0, 0.3, 0.4); },
  /** 트리 폭발 */
  boom() {
    if (!enabled || !ac) return;
    tone(sfxBus, { f: 140, f2: 30, dur: 1.2, type: "sine", vol: 0.9 });
    noise(sfxBus, { dur: 1.6, vol: 0.8, type: "lowpass", f: 3000, f2: 200 });
    noise(sfxBus, { dur: 0.3, vol: 0.5, type: "highpass", f: 3000 });
    for (let i = 0; i < 10; i++) bell(1500 + Math.random() * 3000, 0.1 + Math.random() * 0.8, 0.08, 0.3);
  },
  /** 가루로 흩어짐: 사르르 */
  dust() { if (ok("dust", 1500)) { noise(sfxBus, { dur: 2.2, vol: 0.28, f: 2500, f2: 9000, q: 0.6 }); noise(sfxBus, { t: 0.2, dur: 1.8, vol: 0.15, f: 800, f2: 400, q: 0.8 }); } },
  /** 트리가 다시 자람: 샤라라라랄 */
  regrow() {
    if (!ok("regrow", 1000)) return;
    const sc = ["C5", "D5", "E5", "G5", "A5", "C6", "D6", "E6", "G6", "A6", "C7", "D7", "E7"];
    for (let i = 0; i < 26; i++) tone(sfxBus, { f: hz(midi(sc[Math.floor(i / 2)])), t: i * 0.068, dur: 0.3, type: "triangle", vol: 0.12 });
    noise(sfxBus, { dur: 1.8, vol: 0.12, type: "highpass", f: 7000 });
    ["C6", "E6", "G6", "C7"].forEach((n) => bell(hz(midi(n)), 1.85, 0.22, 1.4));
  },
  /** 레이저 피융 */
  alarm() { if (ok("alarm", 1200)) for (let i = 0; i < 3; i++) { tone(sfxBus, { f: 880, f2: 660, t: i * 0.36, dur: 0.3, type: "square", vol: 0.13, cut: 3000 }); } },
  laser() { if (ok("laser", 80)) { tone(sfxBus, { f: 2400, f2: 300, dur: 0.22, type: "sawtooth", vol: 0.18, cut: 5000 }); noise(sfxBus, { dur: 0.12, vol: 0.2, type: "highpass", f: 3000 }); } },
  /** 동전 짤랑 */
  coins() { if (ok("coins", 400)) for (let i = 0; i < 9; i++) { const f = 2600 + Math.random() * 1800, t = i * 0.05 + Math.random() * 0.03; tone(sfxBus, { f, t, dur: 0.18, vol: 0.12, type: "square", cut: 6000 }); tone(sfxBus, { f: f * 1.5, t: t + 0.03, dur: 0.12, vol: 0.06 }); } },
  /** 커튼 쓸리는 소리 */
  curtain() { if (ok("curtain", 400)) { noise(sfxBus, { dur: 1.0, vol: 0.35, f: 500, f2: 1800, q: 0.7 }); noise(sfxBus, { t: 0.1, dur: 0.9, vol: 0.15, type: "lowpass", f: 400 }); } },
  /** 두구두구 */
  drumroll(dur = 1.2) {
    if (!ok("drum", 300)) return;
    for (let t = 0; t < dur; t += 0.045) { const v = 0.12 + 0.25 * (t / dur); noise(sfxBus, { t, dur: 0.06, vol: v, type: "bandpass", f: 220, q: 1.5 }); tone(sfxBus, { f: 110, f2: 80, t, dur: 0.05, vol: v * 0.6 }); }
    noise(sfxBus, { t: dur, dur: 0.6, vol: 0.5, type: "highpass", f: 4000 }); // 심벌
  },
  /** 빰빠밤~ 팡파르 */
  fanfare() {
    if (!ok("fanfare", 800)) return;
    const seq = [["G4", 0, 0.12], ["G4", 0.14, 0.12], ["G4", 0.28, 0.12], ["C5", 0.42, 0.5], ["E5", 0.95, 0.16], ["G5", 1.13, 0.7]];
    for (const [n, t, d] of seq) { const f = hz(midi(n)); tone(sfxBus, { f, t, dur: d + 0.1, type: "sawtooth", vol: 0.16, cut: 2600 }); tone(sfxBus, { f: f * 1.5, t, dur: d + 0.1, type: "square", vol: 0.06, cut: 2400 }); tone(sfxBus, { f: f / 2, t, dur: d + 0.1, type: "triangle", vol: 0.25 }); }
    noise(sfxBus, { t: 1.13, dur: 0.8, vol: 0.35, type: "highpass", f: 5000 });
  },
  /** 박수 짝짝짝 */
  applause(dur = 2.5) {
    if (!ok("applause", 800)) return;
    for (let i = 0; i < dur * 40; i++) { const t = Math.random() * dur, fade = 1 - t / dur; noise(sfxBus, { t, dur: 0.03, vol: (0.08 + Math.random() * 0.12) * fade, type: "bandpass", f: 1200 + Math.random() * 1800, q: 1.2 }); }
  },
  /** 루돌프가 산타를 업음: 방울 딸랑 */
  jingle() { if (ok("jingle", 500)) for (let i = 0; i < 6; i++) noise(sfxBus, { t: i * 0.09, dur: 0.12, vol: 0.25, f: 6500, q: 8 }); },
};

// ---------- BGM: 캐롤 메들리 ----------
// [음, 박] (박 = 4분음표). "R" = 쉼표. 베이스는 마디마다 [근음, 5음].
const SONGS = [
  { name: "Jingle Bells", bpm: 152, beats: 4, bells: true,
    mel: "E4 1 E4 1 E4 2 E4 1 E4 1 E4 2 E4 1 G4 1 C4 1.5 D4 .5 E4 4 F4 1 F4 1 F4 1.5 F4 .5 F4 1 E4 1 E4 1 E4 .5 E4 .5 E4 1 D4 1 D4 1 E4 1 D4 2 G4 2 E4 1 E4 1 E4 2 E4 1 E4 1 E4 2 E4 1 G4 1 C4 1.5 D4 .5 E4 4 F4 1 F4 1 F4 1.5 F4 .5 F4 1 E4 1 E4 1 E4 .5 E4 .5 G4 1 G4 1 F4 1 D4 1 C4 4",
    bass: "C C C C F C D G C C C C F C G C" },
  { name: "We Wish You a Merry Christmas", bpm: 138, beats: 3, pickup: 1,
    mel: "G4 1 C5 1 C5 .5 D5 .5 C5 .5 B4 .5 A4 1 A4 1 A4 1 D5 1 D5 .5 E5 .5 D5 .5 C5 .5 B4 1 G4 1 G4 1 E5 1 E5 .5 F5 .5 E5 .5 D5 .5 C5 1 A4 1 G4 .5 G4 .5 A4 1 D5 1 B4 1 C5 2 R 1",
    bass: "C F D G E F G C" },
  { name: "Deck the Halls", bpm: 132, beats: 4,
    mel: "D5 1.5 C5 .5 B4 1 A4 1 G4 1 A4 1 B4 1 G4 1 A4 .5 B4 .5 C5 .5 A4 .5 B4 1.5 A4 .5 G4 1 F#4 1 G4 2 D5 1.5 C5 .5 B4 1 A4 1 G4 1 A4 1 B4 1 G4 1 A4 .5 B4 .5 C5 .5 A4 .5 B4 1.5 A4 .5 G4 1 F#4 1 G4 2",
    bass: "G G D G G G D G" },
];
const parse = (s) => { const a = s.split(/\s+/), out = []; for (let i = 0; i < a.length; i += 2) out.push([a[i], +a[i + 1]]); return out; };
SONGS.forEach((s) => (s.notes = parse(s.mel)));
const ROOT = { C: 48, D: 50, E: 52, F: 53, G: 55, A: 57, B: 59 };

let bgmTimer = null, songIx = 0, nextT = 0, queue = [];
function stopBgm() { clearInterval(bgmTimer); bgmTimer = null; queue.forEach((o) => { try { o.stop(); } catch {} }); queue = []; mp3Stop(); }
function startBgm() { if (!bgmOn || bgmTimer || !ac || track === "none") return; if (track === "carol" && !mp3Bad) return mp3Play(); nextT = ac.currentTime + 0.3; scheduleSong(); bgmTimer = setInterval(() => { if (ac.currentTime > nextT - 2) scheduleSong(); }, 500); }
function voice(f, s, dur, type, vol, cut) {
  const o = ac.createOscillator(), g = ac.createGain(), fl = ac.createBiquadFilter();
  o.type = type; o.frequency.value = f; fl.type = "lowpass"; fl.frequency.value = cut;
  g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(vol, s + 0.01); g.gain.setValueAtTime(vol * 0.7, s + Math.min(dur * 0.5, 0.12)); g.gain.exponentialRampToValueAtTime(0.0001, s + dur * 0.95);
  o.connect(g); g.connect(fl); fl.connect(bgmBus); o.start(s); o.stop(s + dur);
  queue.push(o); if (queue.length > 400) queue.splice(0, 200);
}

// ---------- 광장 BGM: 사옥과 같은 mp3. 재생 위치는 사옥 TV와 같은 키에 기억해서 오가도 이어서 들린다 ----------
const MP3_SRC = "audio/office.mp3", MP3_POS = "songnyeonhoe-mp3pos", MP3_VOL = 0.8;
let mp3 = null, mp3Gain = null, mp3Bad = false, mp3Hold = false, mp3Saved = 0, mp3T = 0;
const mp3SavePos = () => { if (mp3 && mp3.currentTime > 0) try { localStorage.setItem(MP3_POS, String(mp3.currentTime)); } catch {} };
function mp3Ensure() {
  if (mp3 || !ac) return;
  mp3 = new Audio(MP3_SRC); mp3.loop = true; mp3.preload = "auto";
  mp3.addEventListener("error", () => { mp3Bad = true; if (track === "carol" && enabled) { stopBgm(); startBgm(); } }, { once: true });
  mp3.addEventListener("timeupdate", () => { const t = performance.now(); if (t - mp3Saved > 3000 && !mp3.paused) { mp3Saved = t; mp3SavePos(); } });
  try { const src = ac.createMediaElementSource(mp3); mp3Gain = ac.createGain(); mp3Gain.gain.value = 0; src.connect(mp3Gain); mp3Gain.connect(ac.destination); } catch { mp3Gain = null; }
}
// 다른 화면(사옥 TV)에서 더 들었으면 그 자리로 옮겨서 이어 튼다
function mp3Seek() {
  let p = 0; try { p = +localStorage.getItem(MP3_POS) || 0; } catch {}
  if (p <= 3) return;
  const go = () => { const d = mp3.duration || 1e9, to = Math.max(0, p - 1) % d; if (Math.abs(mp3.currentTime - to) > 4) mp3.currentTime = to; };
  if (mp3.readyState >= 1) go(); else mp3.addEventListener("loadedmetadata", go, { once: true });
}
function mp3Play() {
  mp3Ensure(); if (!mp3 || mp3Hold) return;
  clearTimeout(mp3T);
  if (mp3.paused) mp3Seek();
  mp3.play().catch(() => {});
  if (mp3Gain) { const g = mp3Gain.gain, now = ac.currentTime; g.cancelScheduledValues(now); g.setValueAtTime(g.value, now); g.linearRampToValueAtTime(MP3_VOL, now + 0.8); }
  else mp3.volume = MP3_VOL;
}
function mp3Stop() {
  if (!mp3 || mp3.paused) return;
  clearTimeout(mp3T); mp3SavePos();
  if (mp3Gain) { const g = mp3Gain.gain, now = ac.currentTime; g.cancelScheduledValues(now); g.setValueAtTime(g.value, now); g.linearRampToValueAtTime(0.0001, now + 0.6); }
  mp3T = setTimeout(() => { mp3SavePos(); mp3.pause(); }, 650);
}
// 관리자 '음악 정지/재생' 신호: 광장 mp3도 같이 멈추고 튼다
export function setMusic(play) {
  mp3Hold = !play;
  if (!play) mp3Stop(); else if (enabled && track === "carol" && !mp3Bad) mp3Play();
}
// 시상식 BGM: 직접 만든 웅장한 행진풍 루프(C장조, 느린 템포) — 패드 화음 + 금관 멜로디 + 팀파니
let track = "carol";
export function setTrack(t) {
  if (t === track) return; track = t;
  if (!ac || !enabled) return;
  if (t !== "carol") mp3Stop();
  // 지금 큐를 페이드아웃하고 새 트랙으로
  const g = bgmBus.gain, now = ac.currentTime;
  g.cancelScheduledValues(now); g.setValueAtTime(g.value, now); g.linearRampToValueAtTime(0.0001, now + 0.6);
  setTimeout(() => { stopBgm(); g.cancelScheduledValues(ac.currentTime); g.setValueAtTime(0.16, ac.currentTime); startBgm(); }, 650);
}
const AWARD = { bpm: 84, chords: [["C3", "E3", "G3"], ["A2", "E3", "A3"], ["F2", "C3", "A3"], ["G2", "D3", "B3"], ["C3", "E3", "G3"], ["F2", "A3", "C4"], ["D3", "F3", "A3"], ["G2", "D3", "G3"]],
  mel: "G4 1.5 C5 .5 E5 2 D5 1 C5 1 A4 2 C5 1 A4 1 F4 1.5 A4 .5 C5 2 B4 2 G4 1.5 C5 .5 E5 2 G5 1 F5 1 A4 2 D5 1 F5 1 E5 1.5 D5 .5 C5 4" };
AWARD.notes = parse(AWARD.mel);
function scheduleAward() {
  const spb = 60 / AWARD.bpm, bar = 4 * spb; let t = nextT;
  AWARD.chords.forEach((ch, i) => {
    const s = nextT + i * bar;
    for (const n of ch) { voice(hz(midi(n)), s, bar * 0.98, "sawtooth", 0.07, 900); voice(hz(midi(n)) * 2, s, bar * 0.98, "triangle", 0.05, 2000); }
    voice(hz(midi(ch[0]) - 12), s, bar * 0.95, "triangle", 0.3, 600);
    // 팀파니
    for (const k of [0, 2.5, 3]) { const ts = s + k * spb; tone(bgmBus, { f: hz(midi(ch[0]) - 12), f2: hz(midi(ch[0]) - 14), t: ts - ac.currentTime, dur: 0.5, vol: k ? 0.18 : 0.3 }); }
  });
  for (const [n, b] of AWARD.notes) { if (n !== "R") { const f = hz(midi(n)); voice(f, t, b * spb, "sawtooth", 0.11, 2200); voice(f / 2, t, b * spb, "square", 0.04, 1500); } t += b * spb; }
  nextT += AWARD.chords.length * bar;
}
// OX 퀴즈 BGM: 직접 만든 오르골풍 긴장감 루프(A단조) + 째깍째깍
const QUIZ = { bpm: 108, mel: "A5 .5 C6 .5 E6 .5 C6 .5 B5 .5 E5 .5 G#5 .5 B5 .5 A5 .5 C6 .5 E6 .5 A6 .5 G#6 1 E6 1 F6 .5 E6 .5 D6 .5 C6 .5 B5 .5 C6 .5 D6 .5 B5 .5 A5 .5 E5 .5 A5 .5 C6 .5 B5 2" };
QUIZ.notes = parse(QUIZ.mel);
function scheduleQuiz() {
  const spb = 60 / QUIZ.bpm; let t = nextT;
  for (const [n, b] of QUIZ.notes) { const f = hz(midi(n)); voice(f, t, Math.max(0.5, b * spb * 1.6), "sine", 0.22, 6000); voice(f * 2, t, 0.25, "sine", 0.05, 8000); t += b * spb; }
  const total = t - nextT;
  for (let k = 0, s = nextT; s < nextT + total; s += spb, k++) { const src = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); src.buffer = noiseBuf; fl.type = "bandpass"; fl.frequency.value = k % 2 ? 2600 : 3400; fl.Q.value = 10; g.gain.setValueAtTime(0.12, s); g.gain.exponentialRampToValueAtTime(0.0001, s + 0.04); src.connect(fl); fl.connect(g); g.connect(bgmBus); src.start(s); src.stop(s + 0.05); }
  ["A2", "F2", "D2", "E2"].forEach((n, i) => voice(hz(midi(n)), nextT + i * total / 4, total / 4, "triangle", 0.22, 700));
  nextT += total + spb;
}
function scheduleSong() {
  if (track === "ending") return scheduleEnding();
  if (track === "award") return scheduleAward();
  if (track === "quiz") return scheduleQuiz();
  const song = SONGS[songIx % SONGS.length]; songIx++;
  const spb = 60 / song.bpm; let t = nextT;
  // 멜로디(사각파) + 한 옥타브 위 반짝 종소리 살짝
  for (const [n, b] of song.notes) {
    if (n !== "R") { const f = hz(midi(n)); voice(f, t, b * spb, "square", 0.22, 2600); voice(f * 2, t, Math.min(b * spb, 0.35), "sine", 0.05, 6000); }
    t += b * spb;
  }
  const total = t - nextT;
  // 베이스(삼각파): 박마다 근음·5음 교대
  const bars = song.bass.split(" "), bar = song.beats * spb, b0 = nextT + (song.pickup || 0) * spb;
  bars.forEach((r, i) => { for (let k = 0; k < song.beats; k++) { const m = ROOT[r] - 12 + (k % 2 ? 7 : 0), s = b0 + i * bar + k * spb; if (s < nextT + total) voice(hz(m), s, spb * 0.9, "triangle", 0.32, 1200); } });
  // 징글벨엔 방울 소리
  if (song.bells) for (let s = nextT; s < nextT + total; s += spb) { const src = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); src.buffer = noiseBuf; fl.type = "bandpass"; fl.frequency.value = 7000; fl.Q.value = 6; g.gain.setValueAtTime(0.18, s); g.gain.exponentialRampToValueAtTime(0.0001, s + 0.08); src.connect(fl); fl.connect(g); g.connect(bgmBus); src.start(s); src.stop(s + 0.1); }
  nextT += total + spb * 2; // 곡 사이 잠깐 쉼
}
// 🎬 엔딩 크레딧 BGM: 올드 랭 사인(전래곡, 퍼블릭 도메인)을 느린 오르골풍 8비트로 — 멜로디 + 화음 패드 + 베이스
const ENDING = { bpm: 80,
  mel: "G4 1 C5 1.5 C5 .5 C5 1 E5 1 D5 1.5 C5 .5 D5 1 E5 1 C5 1.5 C5 .5 E5 1 G5 1 A5 3 A5 1 G5 1.5 E5 .5 E5 1 C5 1 D5 1.5 C5 .5 D5 1 E5 1 C5 1.5 A4 .5 A4 1 G4 1 C5 3 A5 1 G5 1.5 E5 .5 E5 1 C5 1 D5 1.5 C5 .5 D5 1 A5 1 G5 1.5 E5 .5 E5 1 G5 1 A5 3 C6 1 G5 1.5 E5 .5 E5 1 C5 1 D5 1.5 C5 .5 D5 1 E5 1 C5 1.5 A4 .5 A4 1 G4 1 C5 3",
  // 마디마다 화음(못갖춘마디 한 박 뒤부터). "F/G" = 앞 두 박 F, 뒤 두 박 G
  chords: "C G C F C G F/G C C G C F C G F/G C" };
ENDING.notes = parse(ENDING.mel);
const TRI = { C: ["C3", "E3", "G3"], F: ["F2", "A2", "C3"], G: ["G2", "B2", "D3"] };
function scheduleEnding() {
  const spb = 60 / ENDING.bpm; let t = nextT;
  for (const [n, b] of ENDING.notes) { const f = hz(midi(n)); voice(f, t, b * spb * 1.15, "square", 0.12, 2200); voice(f * 2, t, Math.min(0.45, b * spb), "sine", 0.05, 6000); t += b * spb; }
  ENDING.chords.split(" ").forEach((c, i) => {
    const s0 = nextT + spb + i * 4 * spb;
    c.split("/").forEach((k, j, all) => {
      const s = s0 + j * (4 / all.length) * spb, d = (4 / all.length) * spb;
      for (const n of TRI[k]) voice(hz(midi(n)) * 2, s, d * 0.98, "triangle", 0.045, 1600);
      voice(hz(midi(TRI[k][0]) - 12), s, d * 0.9, "triangle", 0.26, 800);
    });
  });
  nextT = t; // 마지막 마디(C5 3박) 넷째 박이 다음 바퀴 못갖춘마디(G4)
}

// ---------- 📺 LUCKY DRAW 상품 광고(giftads.js) 효과음 ----------
// 시상식 BGM을 잠깐 끈다(헤드폰 광고의 '뚝 끊기는 정적'). duckBgm(false)로 되돌린다
export function duckBgm(on) {
  if (!ac) return;
  const now = ac.currentTime, g = bgmBus.gain;
  g.cancelScheduledValues(now); g.setValueAtTime(g.value, now); g.linearRampToValueAtTime(on ? 0.0001 : 0.16, now + (on ? 0.06 : 0.9));
  if (mp3Gain && mp3 && !mp3.paused) { const m = mp3Gain.gain; m.cancelScheduledValues(now); m.setValueAtTime(m.value, now); m.linearRampToValueAtTime(on ? 0.0001 : MP3_VOL, now + (on ? 0.06 : 0.9)); }
}
const PENTA = [62, 64, 67, 69, 71, 74, 76, 79]; // D 평조 느낌(가야금)
export const adfx = {
  thump() { if (!ok("a-thump", 120)) return; tone(sfxBus, { f: 92, f2: 36, dur: 0.5, vol: 1, type: "sine" }); tone(sfxBus, { f: 180, f2: 60, dur: 0.12, vol: 0.45, type: "triangle" }); noise(sfxBus, { dur: 0.14, vol: 0.5, type: "lowpass", f: 260 }); },
  zip() { if (!ok("a-zip", 200)) return; noise(sfxBus, { dur: 0.42, vol: 0.22, f: 2200, f2: 3600, q: 3 }); for (let i = 0; i < 8; i++) tone(sfxBus, { f: 90, t: i * 0.05, dur: 0.03, vol: 0.08, type: "square", cut: 900 }); },
  click() { if (!ok("a-click", 80)) return; noise(sfxBus, { dur: 0.035, vol: 0.6, type: "highpass", f: 3500 }); tone(sfxBus, { f: 1900, dur: 0.03, vol: 0.12, type: "square" }); },
  buzz(dur = 1.2) { if (!ok("a-buzz", 300)) return; tone(sfxBus, { f: 150, f2: 175, dur, vol: 0.14, type: "sawtooth", a: 0.08, cut: 1300 }); tone(sfxBus, { f: 75, dur, vol: 0.1, type: "square", a: 0.08, cut: 500 }); noise(sfxBus, { dur, vol: 0.14, f: 900, q: 0.8 }); },
  pluck(m, t = 0, vol = 0.32) { if (!ac || !enabled) return; const f = hz(m); tone(sfxBus, { f, t, dur: 1.3, vol, type: "triangle", a: 0.002 }); tone(sfxBus, { f: f * 2, t, dur: 0.45, vol: vol * 0.3, a: 0.002 }); noise(sfxBus, { t, dur: 0.04, vol: 0.12, type: "highpass", f: 3000 }); },
  gayageum() { if (!ok("a-gaya", 800)) return; [[0, 4], [0.32, 5], [0.62, 3], [0.9, 2], [1.5, 4], [1.72, 6], [2.05, 5], [2.4, 3]].forEach(([t, i]) => adfx.pluck(PENTA[i], t)); adfx.pluck(PENTA[0] - 12, 0, 0.22); adfx.pluck(PENTA[0] - 12, 1.5, 0.22); },
  tick(t = 0) { if (!ac || !enabled) return; noise(sfxBus, { t, dur: 0.025, vol: 0.35, f: 3600, q: 8 }); tone(sfxBus, { f: 4200, t, dur: 0.02, vol: 0.06, type: "square" }); },
  ring() { if (!ok("a-ring", 400)) return; for (let i = 0; i < 12; i++) tone(sfxBus, { f: i % 2 ? 1580 : 1320, t: i * 0.045, dur: 0.045, vol: 0.07, type: "square", cut: 4000 }); },
  typing(dur = 1.8) { if (!ok("a-type", 300)) return; for (let t = 0; t < dur; t += 0.06 + Math.random() * 0.07) noise(sfxBus, { t, dur: 0.025, vol: 0.16 + Math.random() * 0.1, f: 2400 + Math.random() * 1800, q: 4 }); },
  whoosh() { if (!ok("a-whoosh", 150)) return; noise(sfxBus, { dur: 0.55, vol: 0.3, f: 350, f2: 3200, q: 0.9 }); },
  scan() { if (!ok("a-scan", 300)) return; tone(sfxBus, { f: 220, f2: 1760, dur: 0.8, vol: 0.12, type: "sawtooth", cut: 3000 }); for (let i = 0; i < 6; i++) tone(sfxBus, { f: 600 + Math.random() * 1600, t: i * 0.12, dur: 0.05, vol: 0.06, type: "square" }); },
  lullaby() { if (!ok("a-lull", 800)) return; [[0, 76], [0.32, 79], [0.64, 84], [0.96, 83], [1.4, 79], [1.72, 76]].forEach(([t, m]) => { tone(sfxBus, { f: hz(m), t, dur: 0.9, vol: 0.16 }); tone(sfxBus, { f: hz(m) * 2.76, t, dur: 0.4, vol: 0.04 }); }); },
  warm() { if (!ok("a-warm", 800)) return; [60, 64, 67, 71].forEach((m, i) => tone(sfxBus, { f: hz(m), t: i * 0.05, dur: 2.4, vol: 0.09, a: 0.35 })); },
  calm() { if (!ok("a-calm", 800)) return; [[0, 72], [0.45, 76], [0.9, 79], [1.35, 77], [1.8, 76]].forEach(([t, m]) => { tone(sfxBus, { f: hz(m), t, dur: 1.1, vol: 0.14, a: 0.04 }); tone(sfxBus, { f: hz(m - 12), t, dur: 1.2, vol: 0.06, a: 0.1 }); }); },
  slurp() { if (!ok("a-slurp", 300)) return; noise(sfxBus, { dur: 0.35, vol: 0.3, f: 1400, f2: 500, q: 2 }); tone(sfxBus, { f: 660, f2: 990, t: 0.4, dur: 0.18, vol: 0.18, type: "triangle" }); },
  haptic() { if (!ok("a-hap", 150)) return; for (let i = 0; i < 2; i++) tone(sfxBus, { f: 150, t: i * 0.16, dur: 0.12, vol: 0.22, type: "square", cut: 360 }); },
  chime() { if (!ok("a-chime", 300)) return; [[0, 1046], [0.09, 1318], [0.18, 1568], [0.3, 2093]].forEach(([t, f]) => bell(f, t, 0.22, 0.7)); },
  plop() { if (!ok("a-plop", 70)) return; tone(sfxBus, { f: 420, f2: 160, dur: 0.12, vol: 0.3, type: "sine" }); },
  firework() { if (!ok("a-fw", 200)) return; noise(sfxBus, { dur: 0.5, vol: 0.5, type: "lowpass", f: 500 }); for (let i = 0; i < 14; i++) noise(sfxBus, { t: 0.15 + Math.random() * 0.7, dur: 0.03, vol: 0.18, type: "highpass", f: 4000 + Math.random() * 3000 }); },
  scribble() { if (!ok("a-scrib", 100)) return; for (let i = 0; i < 9; i++) noise(sfxBus, { t: i * 0.11, dur: 0.08, vol: 0.12, f: 3000 + Math.random() * 2000, q: 2 }); },
  rumble(dur = 0.4) { if (!ok("a-rumble", 200)) return; noise(sfxBus, { dur, vol: 0.55, type: "lowpass", f: 140 }); tone(sfxBus, { f: 48, dur, vol: 0.3, type: "triangle" }); },
  crack() { if (!ok("a-crack", 120)) return; noise(sfxBus, { dur: 0.09, vol: 0.5, type: "highpass", f: 2500 }); tone(sfxBus, { f: 1200, f2: 300, dur: 0.12, vol: 0.12, type: "sawtooth", cut: 4000 }); },
  chain() { if (!ok("a-chain", 120)) return; for (let i = 0; i < 7; i++) noise(sfxBus, { t: i * 0.07 + Math.random() * 0.03, dur: 0.05, vol: 0.2, f: 5000 + Math.random() * 2000, q: 6 }); },
  fly(dur = 2) { if (!ok("a-fly", 500)) return; for (let t = 0; t < dur; t += 0.05) tone(sfxBus, { f: 190 + Math.random() * 70, t, dur: 0.06, vol: 0.035 * (1 - t / dur), type: "sawtooth", a: 0.01, cut: 1400 }); },
  mist(dur = 2.5) { if (!ok("a-mist", 500)) return; noise(sfxBus, { dur, vol: 0.09, type: "highpass", f: 3500 }); noise(sfxBus, { t: 0.05, dur: dur * 0.9, vol: 0.05, f: 7000, q: 1.5 }); },
  pop: () => sfx.pop(), boom: () => sfx.boom(), laser: () => sfx.laser(), coins: () => sfx.coins(), fanfare: () => sfx.fanfare(), applause: (d) => sfx.applause(d), drumroll: (d) => sfx.drumroll(d), blip: () => sfx.blip(), chat: () => sfx.chat(), jingle: () => sfx.jingle(),
};

// ---------- 📺 광고 음악(adbed): 광고 한 편 길이만큼 짧은 CF 음악을 깐다. 시상식 BGM은 giftads가 duckBgm으로 내린다 ----------
// 장면 파일이 직접 소리를 만들 때 쓰는 통로(audio.js를 고치지 않고): adfx.tone({ f, f2, t, dur, type, vol, a, cut }) · adfx.noise({ t, dur, vol, type, f, f2, q })
adfx.tone = (o) => { if (ac && enabled) tone(sfxBus, o); };
adfx.noise = (o) => { if (ac && enabled) noise(sfxBus, o); };
const BEDS = {
  // 경쾌한 팝(기본): C G Am F, 사각파 아르페지오 + 킥·스네어·하이햇
  pop: { bpm: 120, ch: [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]], lead: "square", arp: [0, 1, 2, 1, 0, 1, 2, 3], drums: "k.h.s.h.k.k.s.h.", bass: "triangle" },
  // 잔잔한 로파이: Fmaj7 Em7 Dm7 Cmaj7, 삼각파 패드 + 사인 종 + 느슨한 하이햇
  chill: { bpm: 84, ch: [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59]], lead: "sine", arp: [3, -1, 2, -1, 1, -1, 2, -1], drums: "k..h..h.s..h..h.", bass: "sine", pad: 1 },
  // 가야금: 평조(D 오음음계) 뜯는 소리 + 장구 덩·기덕
  hanok: { bpm: 92, ch: [[50, 57, 62], [50, 55, 62], [48, 55, 60], [50, 57, 62]], lead: "pluck", arp: [2, 1, 0, 1, 2, 3, 2, 1], drums: "k..t..k.t.k.t...", bass: "pluck" },
  // 테크: A단조 톱니파 아르페지오 + 네 박 킥
  tech: { bpm: 128, ch: [[57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 55, 59]], lead: "sawtooth", arp: [0, 1, 2, 3, 2, 1, 0, 1], drums: "k.h.k.h.k.h.k.hh", bass: "square" },
  // 귀여운 종소리: 글로켄 + 피치카토 베이스
  cute: { bpm: 112, ch: [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]], lead: "bell", arp: [2, 0, 1, 2, -1, 2, 1, 0], drums: "k...s...k.k.s...", bass: "triangle" },
  // 그루브: 펑키 베이스 + 클랩
  groove: { bpm: 104, ch: [[57, 60, 64], [57, 60, 64], [55, 59, 62], [53, 57, 60]], lead: "square", arp: [0, -1, 2, -1, 1, 2, -1, 0], drums: "k..ck.k.c..kk.c.", bass: "sawtooth", funk: 1 },
};
export const adbed = {
  play(kind = "pop", dur = 9) {
    if (!ac || !enabled) return;
    const B = BEDS[kind] || BEDS.pop, spb = 60 / B.bpm, s16 = spb / 4, now = ac.currentTime + 0.05, g = adBus.gain;
    g.cancelScheduledValues(now); g.setValueAtTime(0.0001, now); g.linearRampToValueAtTime(0.34, now + 0.25); g.setValueAtTime(0.34, now + Math.max(0.3, dur - 0.9)); g.linearRampToValueAtTime(0.0001, now + dur);
    const note = (m, t, d, vol) => {
      const f = hz(m), at = t - ac.currentTime;
      if (B.lead === "bell" || B.lead === "sine") { tone(adBus, { f, t: at, dur: d * 2.2, vol, a: 0.004 }); tone(adBus, { f: f * 2.76, t: at, dur: d, vol: vol * 0.25 }); }
      else if (B.lead === "pluck") { tone(adBus, { f, t: at, dur: d * 3, vol: vol * 1.2, type: "triangle", a: 0.002 }); tone(adBus, { f: f * 2, t: at, dur: d, vol: vol * 0.35, a: 0.002 }); }
      else tone(adBus, { f, t: at, dur: d * 0.9, vol: vol * 0.55, type: B.lead, cut: B.lead === "sawtooth" ? 1800 + 900 * Math.sin(t * 3) : 3200 });
    };
    for (let i = 0, t = now; t < now + dur; i++, t += s16 * 2) {
      const bar = Math.floor((i * 2) / 16), c = B.ch[bar % B.ch.length], k = B.arp[i % B.arp.length];
      if (k >= 0) note(c[k % c.length] + 12 + (k >= c.length ? 12 : 0), t, s16 * 2, 0.16);
      if (i % 4 === 0) { const b = c[0] - 12, at = t - ac.currentTime; if (B.bass === "pluck") tone(adBus, { f: hz(b), t: at, dur: spb * 2, vol: 0.3, type: "triangle", a: 0.002 }); else tone(adBus, { f: hz(b), t: at, dur: spb * (B.funk ? 0.45 : 0.95), vol: 0.3, type: B.bass, cut: 700 }); if (B.funk) tone(adBus, { f: hz(b + 12), t: at + spb * 0.75, dur: spb * 0.2, vol: 0.18, type: B.bass, cut: 900 }); }
      if (B.pad && i % 16 === 0) for (const m of c) tone(adBus, { f: hz(m), t: t - ac.currentTime, dur: spb * 4, vol: 0.05, type: "triangle", a: 0.3 });
    }
    for (let i = 0, t = now; t < now + dur; i++, t += s16) {
      const ch = B.drums[i % B.drums.length], at = t - ac.currentTime;
      if (ch === "k") tone(adBus, { f: 130, f2: 42, t: at, dur: 0.16, vol: 0.55 });
      else if (ch === "s") { noise(adBus, { t: at, dur: 0.12, vol: 0.22, f: 1900, q: 0.8 }); tone(adBus, { f: 200, f2: 140, t: at, dur: 0.08, vol: 0.12, type: "triangle" }); }
      else if (ch === "h") noise(adBus, { t: at, dur: 0.03, vol: 0.07, type: "highpass", f: 7500 });
      else if (ch === "c") for (let j = 0; j < 3; j++) noise(adBus, { t: at + j * 0.012, dur: 0.05, vol: 0.14, f: 1500, q: 1.2 });
      else if (ch === "t") { tone(adBus, { f: 340, f2: 300, t: at, dur: 0.08, vol: 0.12, type: "triangle" }); noise(adBus, { t: at, dur: 0.03, vol: 0.1, type: "highpass", f: 3000 }); }
    }
  },
  // 광고 음악만 잠깐 끈다(헤드폰 광고의 정적). on=false면 되돌린다
  duck(on) { if (!ac) return; const now = ac.currentTime, g = adBus.gain; g.cancelScheduledValues(now); g.setValueAtTime(g.value, now); g.linearRampToValueAtTime(on ? 0.0001 : 0.34, now + (on ? 0.05 : 0.06)); },
  stop() { if (!ac) return; const now = ac.currentTime, g = adBus.gain; g.cancelScheduledValues(now); g.setValueAtTime(g.value, now); g.linearRampToValueAtTime(0.0001, now + 0.35); },
};
