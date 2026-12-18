import { execSync } from "child_process";
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "fs";
mkdirSync("dist", { recursive: true });
for (const [entry, tpl, out] of [["src/main.js", "index.src.html", "index.html"], ["src/join.js", "join.src.html", "join.html"], ["src/adminpage.js", "admin.src.html", "admin.html"], ["src/introlab.js", "introlab.src.html", "introlab.html"]]) {
  const js = execSync(`npx -y esbuild ${entry} --bundle --format=esm --target=es2019 --minify --charset=utf8`, { maxBuffer: 1 << 26 }).toString();
  const html = readFileSync(tpl, "utf8").replace("/*BUNDLE*/", () => js.replace(/<\/script/g, "<\\/script"));
  writeFileSync("dist/" + out, html);
  writeFileSync(out, html);
  console.log(out, (html.length / 1024).toFixed(0) + "KB");
}
// 🔌 로컬 전용(인터넷 없이): local-tv.html(서버 역할 + TV) · local-ctl.html(컨트롤러만) (local/README.md)
{
  // 스냅샷(src/local_snapshot.json)은 git에 없다 — 없으면 빈 것으로(메뉴 없이) 만들고 안내만
  if (!existsSync("src/local_snapshot.json")) { writeFileSync("src/local_snapshot.json", '{"at":0,"kv":{},"menus":[],"att":[],"gifts":{}}'); console.log("⚠ 로컬 스냅샷이 없어 빈 것으로 빌드해요 — node local/snapshot.mjs 후 다시 빌드"); }
  const bundle = (entry) => execSync(`npx -y esbuild ${entry} --bundle --alias:cloudflare:workers=./src/cf_shim.js --format=esm --target=es2019 --minify --charset=utf8`, { maxBuffer: 1 << 27 }).toString();
  const font = (fam, file, w) => `@font-face{font-family:${fam};font-weight:${w};font-display:block;src:url(data:font/woff2;base64,${readFileSync("local/fonts/" + file).toString("base64")}) format("woff2")}`;
  const fonts = `<style>${font("Galmuri14", "Galmuri14.woff2", 400)}${font("Galmuri11", "Galmuri11.woff2", 400)}${font("Galmuri11", "Galmuri11-Bold.woff2", 700)}</style>`;
  const cdn = '<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/galmuri@2.40.3/dist/galmuri.css">';
  // TV = 광장(main.js) + 로컬 서버 · 컨트롤러 = 컨트롤러만(localctl.js, join.html의 🎮 화면과 같음)
  for (const [role, entry, tplf, out, title] of [["tv", "src/local.js", "index.src.html", "local-tv.html", "송년회 TV (로컬)"], ["ctl", "src/localctl.js", "local/ctl.src.html", "local-ctl.html", "송년회 컨트롤러 (로컬)"]]) {
    const tpl = readFileSync(tplf, "utf8");
    if (!tpl.includes(cdn)) throw new Error(tplf + "의 Galmuri 링크를 못 찾았어요");
    const js = bundle(entry);
    const html = tpl.replace(cdn, () => fonts).replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
      .replace('<script type="module">/*BUNDLE*/</script>', () => `<script>window.__LOCAL = "${role}";</script><script type="module">${js.replace(/<\/script/g, "<\\/script")}</script>`);
    writeFileSync(out, html);
    console.log(out, (html.length / 1024).toFixed(0) + "KB");
  }
}
