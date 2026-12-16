// 이모지 → 픽셀아트 아이콘
// 이모지를 16×16 칸에 작게 찍고, 반투명 가장자리를 잘라 색을 계단식으로 줄인 뒤 어두운 테두리를 둘러
// 화면 어디서든(버튼·말풍선·목록) 픽셀 아이콘 <img>로 바꿔 끼운다.
export const EMO_RE = /(?:\p{Extended_Pictographic}|[☀-➿⭐⭕↺✕➕])(?:️|‍(?:\p{Extended_Pictographic}|[☀-➿]))*/gu;
const cache = new Map();
const N = 16;
export function pixURL(e) {
  if (cache.has(e)) return cache.get(e);
  const c = document.createElement("canvas"); c.width = c.height = N;
  const g = c.getContext("2d", { willReadFrequently: true });
  g.textAlign = "center"; g.textBaseline = "middle";
  g.font = `${N - 2}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
  g.fillStyle = "#fff"; g.fillText(e, N / 2, N / 2 + 1);
  const im = g.getImageData(0, 0, N, N), d = im.data, solid = new Uint8Array(N * N);
  for (let i = 0; i < N * N; i++) {
    const a = d[i * 4 + 3];
    if (a < 120) { d[i * 4 + 3] = 0; continue; }
    solid[i] = 1; d[i * 4 + 3] = 255;
    for (let k = 0; k < 3; k++) d[i * 4 + k] = Math.min(255, Math.round(d[i * 4 + k] / 48) * 48 + 16); // 색 단계 줄이기
  }
  // 바깥 1px 어두운 테두리
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x; if (solid[i]) continue;
    if ((x > 0 && solid[i - 1]) || (x < N - 1 && solid[i + 1]) || (y > 0 && solid[i - N]) || (y < N - 1 && solid[i + N])) { d[i * 4] = 28; d[i * 4 + 1] = 22; d[i * 4 + 2] = 36; d[i * 4 + 3] = 255; }
  }
  g.putImageData(im, 0, 0);
  const url = c.toDataURL();
  cache.set(e, url);
  return url;
}
export const pixImg = (e) => { const im = new Image(); im.src = pixURL(e); im.alt = e; im.className = "pxe"; im.draggable = false; return im; };

const SKIP = new Set(["SCRIPT", "STYLE", "TEXTAREA", "INPUT", "CANVAS", "TITLE", "OPTION"]);
function swapText(node) {
  const t = node.nodeValue; if (!t) return;
  EMO_RE.lastIndex = 0; if (!EMO_RE.test(t)) return;
  EMO_RE.lastIndex = 0;
  const frag = document.createDocumentFragment(); let last = 0, m;
  while ((m = EMO_RE.exec(t))) {
    if (m.index > last) frag.append(t.slice(last, m.index));
    frag.append(pixImg(m[0])); last = m.index + m[0].length;
  }
  if (last < t.length) frag.append(t.slice(last));
  node.replaceWith(frag);
}
export function pixify(root) {
  if (!root) return;
  if (root.nodeType === 3) { if (root.parentNode && !SKIP.has(root.parentNode.nodeName)) swapText(root); return; }
  if (root.nodeType !== 1 || SKIP.has(root.nodeName)) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.parentNode && !SKIP.has(n.parentNode.nodeName) && !n.parentNode.closest?.("[contenteditable]") ? 1 : 2) });
  const list = []; while (w.nextNode()) list.push(w.currentNode);
  list.forEach(swapText);
}
// 화면에 새로 들어오는 글자도 계속 바꾼다
export function startPixmoji() {
  const st = document.createElement("style");
  st.textContent = `img.pxe,#show .pp img.pxe,#show img.pxe{height:1.15em!important;width:auto!important;max-width:none!important;vertical-align:-.2em;image-rendering:pixelated;image-rendering:crisp-edges;display:inline-block!important;margin:0 .04em;filter:none!important;animation:none!important;position:static!important;transform:none!important;object-fit:contain!important;background:none!important;box-shadow:none!important}`;
  document.head.appendChild(st);
  pixify(document.body);
  new MutationObserver((ms) => { for (const m of ms) { if (m.type === "characterData") pixify(m.target); else m.addedNodes.forEach(pixify); } })
    .observe(document.body, { childList: true, subtree: true, characterData: true });
}
// 캔버스 글자(광장 말풍선)용: 이모지는 픽셀 아이콘으로 그려 넣는다
const imgs = new Map();
const imgOf = (e) => { let im = imgs.get(e); if (!im) { im = new Image(); im.src = pixURL(e); imgs.set(e, im); } return im; };
export function fillPixText(c, text, x, y, size) {
  EMO_RE.lastIndex = 0;
  if (!EMO_RE.test(text)) { c.fillText(text, x, y); return; }
  const parts = []; let last = 0, m; EMO_RE.lastIndex = 0;
  while ((m = EMO_RE.exec(text))) { if (m.index > last) parts.push(text.slice(last, m.index)); parts.push({ e: m[0] }); last = m.index + m[0].length; }
  if (last < text.length) parts.push(text.slice(last));
  const es = size * 1.15, wOf = (p) => (typeof p === "string" ? c.measureText(p).width : es);
  const total = parts.reduce((a, p) => a + wOf(p), 0), align = c.textAlign;
  let cx = align === "center" ? x - total / 2 : align === "right" || align === "end" ? x - total : x;
  c.save(); c.textAlign = "left"; c.imageSmoothingEnabled = false;
  for (const p of parts) {
    if (typeof p === "string") c.fillText(p, cx, y);
    else { const im = imgOf(p.e); if (im.complete) c.drawImage(im, Math.round(cx), Math.round(y - es / 2 - size * 0.05), Math.round(es), Math.round(es)); }
    cx += wOf(p);
  }
  c.restore();
}
