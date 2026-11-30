// Share images for event pages (30 Nov 2026). For every distinct coverImage in content/events/*.md this
// writes public/images/og/events/<cover's base name>.jpg: the cover in a 1200x630 box with object-fit: cover,
// captured by headless Chrome as a JPEG under 300 KB (the best quality that lands under 160 KB). Event pages
// share it as their og:image instead of the cover itself, which can be an original of up to 8 MB. A
// screenshot carries no EXIF, so a phone photo's GPS and camera data don't travel.
//
// A cover with an AI provenance marker (see provenance.mjs) gets no share image, because a re-encoded copy
// would strip the marker. Its event keeps the cover, and this script lists the file for Lachlan to decide.
//
// It also writes src/data/event-share-images.json, which the event pages read: cover -> { url, alt }. The
// alt is used only when an event gives no coverImageAlt: a short description of the photo that names no one.
//
// Run after adding or changing a cover, from anywhere: node scripts/og-cards/event-covers.mjs
// Then look at each new image. If its crop cuts off heads or the speaker, give the file a position in
// COVERS below and run it again. Each run rewrites every image and the list, and deletes images no event
// uses any more. No npm dependencies; needs Google Chrome (CHROME=/path/to/chrome if it's elsewhere).
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, extname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { provenanceMarkers } from "./provenance.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "../..");
const pub = join(root, "public");
const OUT_DIR = join(pub, "images/og/events");
const OUT_URL = "/images/og/events";
const LIST = join(root, "src/data/event-share-images.json");
const WIDTH = 1200;
const HEIGHT = 630;
const MAX_BYTES = 300 * 1024;
const TARGET_BYTES = 160 * 1024;
const QUALITIES = [85, 80, 75, 70, 65, 60, 55, 50]; // the best one that lands under TARGET_BYTES wins
const chrome = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

// Where each crop sits (CSS object-position, "x% y%"), so faces and the speaker stay in the frame.
const DEFAULT_POSITION = "50% 50%";
// Per cover file: position, and alt (a short description that names no one, and no particular night or
// venue). The undated photos' descriptions come from src/data/event-photos.json unless one is given here.
const COVERS = {
  // Keeps the "presents" line and the title, losing the bottom of the laptop instead.
  "how-i-ai-edition-1.png": { position: "50% 30%", alt: "How I AI Edition 1 cover art: an illustrated man holding a laptop, two silhouettes behind him" },
  "2024-05_bstc_networking-and-mingling.jpg": { alt: "People eating at a long table, with a crowd standing and talking behind them" },
  // Lower, so the faces at the front of the table aren't cut in half.
  "2024-05_bstc_packed-venue-networking.jpg": { position: "50% 90%", alt: "A full dinner table in front and a standing crowd under a covered terrace" },
  "2024-08_bstc_full-venue-wide.jpg": { alt: "A garden venue full of people, standing and seated, with a big screen on the right" },
  "2024-08_bstc_garden-view.jpg": { alt: "A crowd in a garden venue at night, facing a speaker by a big screen" },
  "2024-08_bstc_speaker-and-crowd.jpg": { alt: "A crowd watching a speaker beside two screens under a wooden roof" },
  "2024-08_bstc_tropical-atmosphere.jpg": { alt: "People standing and sitting in a leafy garden venue, a speaker by the screen at the back" },
  "2024-08_bstc_venue-crowd-wide.jpg": { alt: "People at tables in front and a standing crowd watching a speaker in a garden venue" },
  "2024-10_bstc_audience-photographing.jpg": { alt: "A standing audience watching slides, one holding up a phone to film them" },
  "2024-10_bstc_full-venue-panoramic.jpg": { alt: "A busy garden venue: people seated at tables and a crowd standing near the screen" },
  "2024-11_bstc_atmospheric-venue.jpg": { alt: "A crowd standing and seated in a garden venue lit by hanging lamps" },
  "2024-11_bstc_packed-house.jpg": { alt: "A packed audience watching a talk on a big screen under a wooden roof" },
  // Low crops for these three, so the crowd's faces fill the frame rather than the roof.
  "2024-11_bstc_crowd-and-presenter.jpg": { position: "50% 100%", alt: "A crowd facing a presenter and a big screen under a wooden roof" },
  "undated_bstc_audience-talk.jpg": { position: "50% 100%" },
  "undated_bstc_night-18.jpg": { position: "50% 90%" },
};
const DEFAULT_ALT = "A photo from a Bali Startup & Tech night";

const photoAlts = Object.fromEntries(
  JSON.parse(readFileSync(join(root, "src/data/event-photos.json"), "utf8")).photos.map((p) => [p.src, p.alt]),
);

// Every distinct cover named in an event's front matter.
const eventsDir = join(root, "content/events");
const covers = [...new Set(readdirSync(eventsDir).filter((f) => f.endsWith(".md")).flatMap((f) => {
  const front = readFileSync(join(eventsDir, f), "utf8").match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? "";
  const m = front.match(/^coverImage:\s*["']?([^"'\r\n]+?)["']?\s*$/m);
  return m ? [m[1]] : [];
}))].sort();

const jobs = [];
const skipped = [];
const names = new Map();
for (const cover of covers) {
  if (!cover.startsWith("/")) { console.log(`${cover}: not a file in public/, so its event keeps it`); continue; }
  const file = join(pub, cover);
  if (!existsSync(file)) throw new Error(`${cover} is an event's coverImage but isn't in public/`);
  const name = `${basename(cover, extname(cover))}.jpg`;
  if (names.has(name)) throw new Error(`${cover} and ${names.get(name)} would both write ${name}: rename one`);
  names.set(name, cover);
  const markers = provenanceMarkers(readFileSync(file));
  if (markers.length) { skipped.push({ cover, markers }); continue; }
  const conf = COVERS[basename(cover)] ?? {};
  const alt = conf.alt ?? photoAlts[cover];
  if (!alt) console.warn(`${cover}: no description, so the default alt; add one to COVERS`);
  jobs.push({ cover, file, name, position: conf.position ?? DEFAULT_POSITION, alt: alt ?? DEFAULT_ALT });
}

const work = mkdtempSync(join(tmpdir(), "og-event-covers-"));
const page = join(work, "cover.html");
writeFileSync(page, `<!doctype html><meta charset="utf-8">
<style>html,body{margin:0;background:#fff}img{display:block;width:${WIDTH}px;height:${HEIGHT}px;object-fit:cover}</style>
<img alt=""><script>
const q = new URLSearchParams(location.search), img = document.querySelector("img");
img.style.objectPosition = q.get("pos");
window.ready = new Promise((ok, fail) => { img.onload = () => img.decode().then(ok, fail); img.onerror = () => fail(new Error("load")); });
img.src = q.get("src");
</script>`);

const proc = spawn(chrome, ["--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check",
  "--disable-extensions", "--hide-scrollbars", "--allow-file-access-from-files", "--force-color-profile=srgb",
  `--user-data-dir=${join(work, "profile")}`, "--remote-debugging-port=0", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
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
  await send("Emulation.setDeviceMetricsOverride", { width: WIDTH, height: HEIGHT, deviceScaleFactor: 1, mobile: false });

  mkdirSync(OUT_DIR, { recursive: true });
  const shareImages = {};
  for (const job of jobs) {
    const url = `${pathToFileURL(page).href}?src=${encodeURIComponent(pathToFileURL(job.file).href)}&pos=${encodeURIComponent(job.position)}`;
    const loaded = once("Page.loadEventFired");
    await send("Page.navigate", { url });
    await Promise.race([loaded, new Promise((r) => setTimeout(r, 30000))]);
    const ready = await send("Runtime.evaluate", { awaitPromise: true, returnByValue: true, expression:
      "window.ready.then(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))))" });
    if (ready.result?.result?.value !== true) throw new Error(`${job.cover}: the image did not load in Chrome`);
    let shot;
    for (const quality of QUALITIES) {
      const res = await send("Page.captureScreenshot", { format: "jpeg", quality, clip: { x: 0, y: 0, width: WIDTH, height: HEIGHT, scale: 1 } });
      shot = { quality, data: Buffer.from(res.result.data, "base64") };
      if (shot.data.length <= TARGET_BYTES) break;
    }
    if (shot.data.length > MAX_BYTES) throw new Error(`${job.cover}: ${shot.data.length} bytes even at quality ${shot.quality}`);
    writeFileSync(join(OUT_DIR, job.name), shot.data);
    shareImages[job.cover] = { url: `${OUT_URL}/${job.name}`, alt: job.alt };
    console.log(`${job.name}  ${statSync(job.file).size} -> ${shot.data.length} bytes (quality ${shot.quality})`);
  }

  writeFileSync(LIST, `${JSON.stringify(shareImages, null, 2)}\n`);
  for (const f of readdirSync(OUT_DIR)) {
    if (!jobs.some((j) => j.name === f)) { rmSync(join(OUT_DIR, f)); console.log(`removed ${f}: its cover is no longer used, or now carries a marker`); }
  }
  for (const s of skipped) console.log(`SKIPPED ${s.cover}: AI provenance marker (${s.markers.join(", ")}). Its event keeps the cover; ask Lachlan.`);
  console.log(`Share images made: ${jobs.length}. Skipped for a marker: ${skipped.length}. List: ${LIST}`);
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
} finally {
  try { ws?.close(); } catch {}
  proc.kill("SIGTERM");
  setTimeout(() => { try { rmSync(work, { recursive: true, force: true }); } catch {} process.exit(process.exitCode || 0); }, 500);
}
