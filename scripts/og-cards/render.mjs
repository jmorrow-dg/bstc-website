// Renders the share cards: public/og-image.png (default), public/og-join.png (the /join link) and
// public/og-room.jpg (the room card: a crowd photo, so a JPEG). Headless Chrome over the DevTools protocol,
// 1200x630 at deviceScaleFactor 1; PNGs then go through pngquant to a palette so each stays under 300 KB.
// No npm dependencies; needs Google Chrome and pngquant (brew install pngquant).
// Run from anywhere: node scripts/og-cards/render.mjs [card ...]   (no names renders them all)
import { spawn, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync, statSync, renameSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const pub = resolve(here, "../../public");
const ALL_CARDS = [
  { card: "default", out: join(pub, "og-image.png") },
  { card: "join", out: join(pub, "og-join.png") },
  { card: "room", out: join(pub, "og-room.jpg"), jpeg: 82 },
];
const only = process.argv.slice(2);
const CARDS = only.length ? ALL_CARDS.filter((c) => only.includes(c.card)) : ALL_CARDS;
if (!CARDS.length) throw new Error(`No card named ${only.join(", ")}; cards: ${ALL_CARDS.map((c) => c.card).join(", ")}`);
const MAX_BYTES = 300 * 1024;
const chrome = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const udd = mkdtempSync(join(tmpdir(), "og-cards-"));
const proc = spawn(chrome, ["--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check",
  "--disable-extensions", "--hide-scrollbars", "--allow-file-access-from-files", `--user-data-dir=${udd}`,
  "--remote-debugging-port=0", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
const port = await new Promise((res, rej) => {
  let buf = "";
  const t = setTimeout(() => rej(new Error("Chrome did not start")), 30000);
  proc.stderr.on("data", (d) => { buf += d; const m = buf.match(/DevTools listening on ws:\/\/127\.0\.0\.1:(\d+)\//); if (m) { clearTimeout(t); res(m[1]); } });
});
let ws;
try {
  const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  ws = new WebSocket(list.find((x) => x.type === "page").webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener("open", r, { once: true }));
  let id = 0; const pending = new Map(); const waiters = [];
  ws.addEventListener("message", (e) => {
    const msg = JSON.parse(e.data);
    if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
    else if (msg.method) for (const w of waiters.splice(0)) (w.method === msg.method ? w.resolve(msg) : waiters.push(w));
  });
  const send = (method, params = {}) => new Promise((res) => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
  const once = (method) => new Promise((res) => waiters.push({ method, resolve: res }));
  await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 1200, height: 630, deviceScaleFactor: 1, mobile: false });
  for (const { card, out, jpeg } of CARDS) {
    const url = `${pathToFileURL(join(here, "card.html")).href}?card=${card}`;
    const loaded = once("Page.loadEventFired");
    await send("Page.navigate", { url });
    await Promise.race([loaded, new Promise((r) => setTimeout(r, 30000))]);
    await send("Runtime.evaluate", { expression: "document.fonts.ready.then(() => true)", awaitPromise: true });
    const ok = await send("Runtime.evaluate", { returnByValue: true, expression:
      "[...document.images].every(i => i.complete && i.naturalWidth > 0) && document.fonts.check('900 40px \"Big Shoulders Display\"')" });
    if (ok.result?.result?.value !== true) throw new Error(`${card}: an image or font did not load`);
    const clip = { x: 0, y: 0, width: 1200, height: 630, scale: 1 };
    if (jpeg) {
      const shot = await send("Page.captureScreenshot", { format: "jpeg", quality: jpeg, clip });
      writeFileSync(out, Buffer.from(shot.result.data, "base64"));
    } else {
      const shot = await send("Page.captureScreenshot", { format: "png", clip });
      const raw = `${out}.raw.png`;
      writeFileSync(raw, Buffer.from(shot.result.data, "base64"));
      const q = spawnSync("pngquant", ["--quality=80-95", "--speed", "1", "--strip", "--force", "--output", out, raw]);
      if (q.status !== 0) renameSync(raw, out); else rmSync(raw);
    }
    const size = statSync(out).size;
    console.log(`${card}: ${out} ${size} bytes${size > MAX_BYTES ? "  OVER 300 KB" : ""}`);
    if (size > MAX_BYTES) process.exitCode = 1;
  }
} finally {
  try { ws?.close(); } catch {}
  proc.kill("SIGTERM");
  setTimeout(() => { try { rmSync(udd, { recursive: true, force: true }); } catch {} process.exit(process.exitCode || 0); }, 500);
}
