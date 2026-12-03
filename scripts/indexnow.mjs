/**
 * IndexNow：部署後通知 Bing（還有 Yandex、Naver、Seznam）這些網址有更新，請來重新抓。
 * ChatGPT 搜尋和 Microsoft Copilot 用的是 Bing 的索引，Bing 收得快，AI 搜尋才找得到。
 *
 * 金鑰：public/<32 位十六進位>.txt（檔名＝內容），IndexNow 會回來讀它確認網站是我們的。不要刪。
 *
 * 用法（GitHub Actions 的部署流程會自動執行）：
 *   node scripts/indexnow.mjs snapshot          # 部署「前」：把線上的 sitemap.xml、llms.txt 存到 .indexnow/
 *   node scripts/indexnow.mjs submit            # 部署「後」：和 snapshot 比，只送新增或 lastmod 改變的網址
 *   node scripts/indexnow.mjs submit --all      # 整份 sitemap 都送一次
 *   加 --dry-run 只列出要送的網址，不送出。
 * 失敗不影響網站（workflow 設 continue-on-error）。
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const SITE = "https://xn--5usa33m461dd8g.app";
const HOST = new URL(SITE).host;
const SNAPSHOT_DIR = path.join(ROOT, ".indexnow");
const args = process.argv.slice(2);
const mode = args[0];
const dryRun = args.includes("--dry-run");

function key() {
  const file = fs.readdirSync(path.join(ROOT, "public")).find((name) => {
    const m = name.match(/^([0-9a-f]{32})\.txt$/);
    return m && fs.readFileSync(path.join(ROOT, "public", name), "utf8").trim() === m[1];
  });
  if (!file) throw new Error("找不到 IndexNow 金鑰檔（public/<32 位十六進位>.txt）");
  return file.slice(0, 32);
}

/** sitemap.xml → Map(網址 → lastmod) */
function parseSitemap(xml) {
  const entries = new Map();
  for (const block of xml.match(/<url>[\s\S]*?<\/url>/g) ?? []) {
    const loc = block.match(/<loc>([^<]+)<\/loc>/)?.[1]?.trim();
    const lastmod = block.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1]?.trim() ?? "";
    if (loc) entries.set(loc, lastmod);
  }
  return entries;
}

async function fetchText(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(20_000) });
  if (!res.ok) throw new Error(`${url} HTTP ${res.status}`);
  const type = res.headers.get("content-type") ?? "";
  // 舊版網站對任何網址都回首頁 HTML；那種情況當成「沒有舊資料」
  if (type.includes("text/html")) return "";
  return res.text();
}

async function snapshot() {
  fs.mkdirSync(SNAPSHOT_DIR, { recursive: true });
  for (const name of ["sitemap.xml", "llms.txt"]) {
    let text = "";
    try {
      text = await fetchText(`${SITE}/${name}`);
    } catch (error) {
      console.warn(`讀不到線上的 ${name}：${error.message}`);
    }
    fs.writeFileSync(path.join(SNAPSHOT_DIR, name), text);
  }
  console.log("已存下部署前的 sitemap.xml、llms.txt");
}

async function submit() {
  const current = parseSitemap(fs.readFileSync(path.join(ROOT, "out", "sitemap.xml"), "utf8"));
  const read = (name) => {
    const p = path.join(SNAPSHOT_DIR, name);
    return fs.existsSync(p) ? fs.readFileSync(p, "utf8") : "";
  };
  const previous = parseSitemap(read("sitemap.xml"));
  const all = args.includes("--all") || previous.size === 0;

  const urls = [...current].filter(([loc, lastmod]) => all || previous.get(loc) !== lastmod).map(([loc]) => loc);
  const llms = fs.readFileSync(path.join(ROOT, "out", "llms.txt"), "utf8");
  if (all || llms !== read("llms.txt")) urls.push(`${SITE}/llms.txt`);

  console.log(`IndexNow：${urls.length} 個網址${all ? "（整份）" : "（有更新的）"}`);
  for (const url of urls.slice(0, 30)) console.log(`  ${url}`);
  if (urls.length > 30) console.log(`  …還有 ${urls.length - 30} 個`);
  if (urls.length === 0 || dryRun) return;

  const k = key();
  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: HOST, key: k, keyLocation: `${SITE}/${k}.txt`, urlList: urls }),
    signal: AbortSignal.timeout(30_000),
  });
  console.log(`送出：HTTP ${res.status}（200／202 都是收到了）`);
  if (!res.ok) {
    console.log((await res.text()).slice(0, 300));
    process.exit(1);
  }
}

if (mode === "snapshot") await snapshot();
else if (mode === "submit") await submit();
else {
  console.error("用法：node scripts/indexnow.mjs snapshot | submit [--all] [--dry-run]");
  process.exit(2);
}
