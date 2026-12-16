// Saves each named company's logo from its own website into
// public/perks/logos/<id>.png and records the mapping in
// src/data/perk-logos.json.
//
// The mapping stays out of perks.json and member-offers.json, so
// scripts/refresh-perks.mjs can refresh programme copy without dropping it.
// Example listings (exclusive) and unnamed local partners are skipped: those
// cards keep the monogram.
//
// Run: node scripts/fetch-perk-logos.mjs
// Needs Python with Pillow and CairoSVG (used by scripts/normalise-logo.py).

import { spawn } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const OUT_DIR = path.join(ROOT, "public/perks/logos");
const MAP_FILE = path.join(ROOT, "src/data/perk-logos.json");
const NORMALISE = path.join(ROOT, "scripts/normalise-logo.py");
const CONCURRENCY = 8;
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

const perks = JSON.parse(readFileSync(path.join(ROOT, "src/data/perks.json"), "utf8"));
const members = JSON.parse(readFileSync(path.join(ROOT, "src/data/member-offers.json"), "utf8"));

const only = new Set(
  (process.env.PERK_LOGO_IDS || "")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean)
);
const targets = [...perks.perks, ...members.perks].filter(
  (p) =>
    p.type !== "exclusive" &&
    p.type !== "local" &&
    p.website &&
    (only.size === 0 || only.has(p.id))
);

function attrs(tag) {
  const out = {};
  for (const m of tag.matchAll(/([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/g)) {
    out[m[1].toLowerCase()] = (m[2] ?? m[3] ?? m[4] ?? "").trim();
  }
  return out;
}

function absUrl(base, href) {
  if (!href || href.startsWith("data:")) return null;
  try {
    const url = new URL(href, base);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    url.hash = "";
    return url.href;
  } catch {
    return null;
  }
}

function declaredSize(sizes) {
  if (!sizes || sizes === "any") return 0;
  let best = 0;
  for (const part of sizes.split(/\s+/)) {
    const m = part.match(/(\d+)/);
    if (m) best = Math.max(best, Number(m[1]));
  }
  return best;
}

async function fetchBuf(url, accept, max) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15000);
  try {
    const res = await fetch(url, {
      redirect: "follow",
      signal: ctrl.signal,
      headers: {
        "User-Agent": UA,
        Accept: accept,
        "Accept-Language": "en-AU,en;q=0.9",
      },
    });
    if (!res.ok) throw new Error(String(res.status));
    const reader = res.body?.getReader();
    if (!reader) throw new Error("empty");
    const chunks = [];
    let total = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > max) {
        await reader.cancel();
        // Icon tags sit in the head, so a long homepage is still useful.
        if (accept.includes("text/html")) break;
        throw new Error("too big");
      }
      chunks.push(Buffer.from(value));
    }
    return { buf: Buffer.concat(chunks), type: res.headers.get("content-type") || "", final: res.url };
  } finally {
    clearTimeout(timer);
  }
}

function candidatesFromHtml(html, pageUrl) {
  const found = [];
  const origin = new URL(pageUrl).origin;
  for (const tag of html.match(/<link\b[^>]*>/gi) || []) {
    const a = attrs(tag);
    const rel = (a.rel || "").toLowerCase().split(/\s+/);
    const url = absUrl(pageUrl, a.href);
    if (!url) continue;
    const size = declaredSize(a.sizes);
    if (rel.includes("apple-touch-icon") || rel.includes("apple-touch-icon-precomposed")) {
      found.push({ url, score: 2000 + (size || 180), kind: "apple-touch-icon" });
    } else if (rel.some((r) => r === "icon" || r === "shortcut" || r === "favicon")) {
      const type = (a.type || "").toLowerCase();
      let score = 300 + (size || (type.includes("svg") ? 192 : 32));
      if (type.includes("svg")) score += 900;
      if (size >= 128) score += 800;
      if (size && size <= 16) score -= 80;
      found.push({ url, score, kind: "icon" });
    } else if (rel.includes("manifest")) {
      found.push({ url, score: 0, kind: "manifest" });
    }
  }
  for (const tag of html.match(/<meta\b[^>]*>/gi) || []) {
    const a = attrs(tag);
    const name = (a.name || a.property || "").toLowerCase();
    if (name === "msapplication-tileimage" && a.content) {
      const url = absUrl(pageUrl, a.content);
      if (!url) continue;
      found.push({ url, score: 720, kind: name });
    }
  }
  for (const block of html.match(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>/gi) || []) {
    const body = block.replace(/<\/?script\b[^>]*>/gi, "");
    try {
      walk(JSON.parse(body));
    } catch {
      /* a broken block is not a logo */
    }
  }
  function walk(node) {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) {
      node.forEach(walk);
      return;
    }
    const logo = node.logo;
    const href = typeof logo === "string" ? logo : logo && typeof logo.url === "string" ? logo.url : null;
    const url = href ? absUrl(pageUrl, href) : null;
    // Below a real favicon so a marketing image in the page data does not win.
    if (url) found.push({ url, score: 200, kind: "ld-json" });
    for (const value of Object.values(node)) {
      if (value && typeof value === "object") walk(value);
    }
  }
  found.push(
    { url: `${origin}/apple-touch-icon.png`, score: 1600, kind: "guess" },
    { url: `${origin}/apple-touch-icon-precomposed.png`, score: 1580, kind: "guess" },
    { url: `${origin}/android-chrome-512x512.png`, score: 1480, kind: "guess" },
    { url: `${origin}/favicon.ico`, score: 80, kind: "guess" }
  );
  return found;
}

async function manifestIcons(url) {
  try {
    const { buf, final } = await fetchBuf(url, "application/manifest+json,application/json,*/*", 1_000_000);
    const data = JSON.parse(buf.toString("utf8"));
    const icons = Array.isArray(data.icons) ? data.icons : [];
    return icons
      .map((icon) => {
        const href = absUrl(final, icon.src);
        if (!href) return null;
        const size = declaredSize(icon.sizes || "");
        return { url: href, score: 1500 + (size || 64), kind: "manifest" };
      })
      .filter(Boolean);
  } catch {
    return [];
  }
}

function normalise(src, dest) {
  return new Promise((resolve) => {
    const child = spawn("python3", [NORMALISE, src, dest], { stdio: ["ignore", "pipe", "pipe"] });
    let out = "";
    let err = "";
    child.stdout.on("data", (chunk) => {
      out += chunk.toString();
    });
    child.stderr.on("data", (chunk) => {
      err += chunk.toString();
    });
    child.on("close", (code) => {
      if (code !== 0) {
        resolve({ ok: false, error: (err || out).trim().split("\n")[0] || `exit ${code}` });
        return;
      }
      const match = out.match(/(\d+)x(\d+)/);
      const min = match ? Math.min(Number(match[1]), Number(match[2])) : 0;
      resolve({ ok: true, min });
    });
  });
}

async function logoFor(perk) {
  let pageUrl = perk.website;
  let html = "";
  try {
    const page = await fetchBuf(pageUrl, "text/html,application/xhtml+xml;q=0.9,*/*;q=0.8", 2_000_000);
    pageUrl = page.final || pageUrl;
    html = page.buf.toString("utf8");
  } catch (error) {
    html = "";
    pageUrl = perk.website;
    if (!html && String(error.message) !== "200") {
      /* the well known icon paths below still get a chance */
    }
  }
  const list = html
    ? candidatesFromHtml(html, pageUrl)
    : candidatesFromHtml("", perk.website).filter((c) => c.kind === "guess");
  const manifests = list.filter((c) => c.kind === "manifest" && c.score === 0);
  for (const manifest of manifests) {
    list.push(...(await manifestIcons(manifest.url)));
  }
  const seen = new Set();
  const ranked = list
    .filter((c) => c.kind !== "manifest" || c.score > 0)
    .sort((a, b) => b.score - a.score)
    .filter((c) => {
      if (seen.has(c.url)) return false;
      seen.add(c.url);
      return true;
    });
  // Keep a mix of kinds. A page with ten apple-touch sizes should not crowd
  // out the favicon when those sizes 404.
  const ordered = [];
  const kindCount = {};
  for (const candidate of ranked) {
    const cap = candidate.kind === "apple-touch-icon" || candidate.kind === "icon" ? 2 : 1;
    kindCount[candidate.kind] = (kindCount[candidate.kind] || 0) + 1;
    if (kindCount[candidate.kind] > cap) continue;
    ordered.push(candidate);
    if (ordered.length >= 8) break;
  }

  const scratch = path.join(tmpdir(), `perk-logo-${perk.id}-${process.pid}`);
  const dest = path.join(OUT_DIR, `${perk.id}.png`);
  let last = html ? "no icon passed" : "homepage did not load";
  let fallback = null;
  let attempt = 0;
  for (const candidate of ordered) {
    const raw = `${scratch}-${attempt}.bin`;
    const staged = `${scratch}-${attempt}.png`;
    attempt += 1;
    try {
      const { buf, type } = await fetchBuf(
        candidate.url,
        "image/png,image/webp,image/avif,image/svg+xml,image/*,*/*;q=0.8",
        4_000_000
      );
      if (/text\/html|application\/json/.test(type) && !type.includes("svg")) {
        last = `${candidate.kind} was not an image`;
        if (process.env.PERK_LOGO_DEBUG) console.log("  skip", candidate.kind, candidate.score, type, candidate.url);
        continue;
      }
      writeFileSync(raw, buf);
      const decoded = await normalise(raw, staged);
      rmSync(raw, { force: true });
      if (!decoded.ok) {
        last = decoded.error;
        if (process.env.PERK_LOGO_DEBUG) console.log("  bad", candidate.kind, candidate.score, decoded.error, candidate.url);
        continue;
      }
      const got = { via: candidate.kind, url: candidate.url, min: decoded.min, file: staged };
      // Page data often points at a campaign photo. Keep a real icon instead.
      if (candidate.kind === "ld-json" && fallback) {
        rmSync(staged, { force: true });
        continue;
      }
      // A tiny favicon is kept only until a sharper icon turns up.
      if (got.min >= 64) {
        copyFileSync(staged, dest);
        rmSync(staged, { force: true });
        if (fallback) rmSync(fallback.file, { force: true });
        return { ok: true, via: got.via, url: got.url, min: got.min };
      }
      if (!fallback || got.min > fallback.min) {
        if (fallback) rmSync(fallback.file, { force: true });
        fallback = got;
      } else {
        rmSync(staged, { force: true });
      }
    } catch (error) {
      rmSync(raw, { force: true });
      rmSync(staged, { force: true });
      last = error.name === "AbortError" ? "timed out" : error.message;
      if (process.env.PERK_LOGO_DEBUG) console.log("  err", candidate.kind, candidate.score, last, candidate.url);
    }
  }
  if (fallback) {
    copyFileSync(fallback.file, dest);
    rmSync(fallback.file, { force: true });
    return { ok: true, via: fallback.via, url: fallback.url, min: fallback.min };
  }
  return { ok: false, reason: last };
}

async function pool(items, limit, fn) {
  const out = new Array(items.length);
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const index = next++;
      out[index] = await fn(items[index], index);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return out;
}

mkdirSync(OUT_DIR, { recursive: true });
const results = await pool(targets, CONCURRENCY, async (perk, index) => {
  const result = await logoFor(perk).catch((error) => ({
    ok: false,
    reason: error instanceof Error ? error.message : String(error),
  }));
  const mark = result.ok ? "ok" : "miss";
  console.log(
    `${String(index + 1).padStart(3, " ")}/${targets.length} ${mark} ${perk.id} ${result.ok ? `${result.via} ${result.min}px` : result.reason}`
  );
  return { perk, result };
});

const logos = {};
try {
  Object.assign(logos, JSON.parse(readFileSync(MAP_FILE, "utf8")).logos || {});
} catch {
  /* first run has no map yet */
}
const missed = [];
const kept = [];
for (const { perk, result } of results) {
  const file = `${perk.id}.png`;
  if (result.ok) logos[perk.id] = file;
  else if (logos[perk.id] === file && existsSync(path.join(OUT_DIR, file))) {
    kept.push({ id: perk.id, company: perk.company, reason: result.reason });
  } else {
    delete logos[perk.id];
    missed.push({ id: perk.id, company: perk.company, website: perk.website, reason: result.reason });
  }
}

if (!only.size) {
  const allowed = new Set(targets.map((perk) => perk.id));
  for (const id of Object.keys(logos)) {
    if (!allowed.has(id)) delete logos[id];
  }
}
const ordered = Object.fromEntries(Object.entries(logos).sort(([a], [b]) => a.localeCompare(b)));
writeFileSync(
  MAP_FILE,
  JSON.stringify(
    {
      note: "Local company marks for perk cards, keyed by perk id. Kept out of perks.json and member-offers.json so scripts/refresh-perks.mjs cannot drop them. Each file was saved from that company's own site (apple touch icon, a large favicon, or another icon on the page). Example listings and unnamed local partners are omitted on purpose and the card shows a monogram. Refresh with: node scripts/fetch-perk-logos.mjs",
      logos: ordered,
    },
    null,
    2
  ) + "\n"
);

console.log(
  `\n${Object.keys(ordered).length} logos, ${missed.length} monogram fallbacks, ${kept.length} kept from the previous run`
);
if (missed.length) {
  console.log(missed.map((m) => `${m.company} (${m.id}): ${m.reason}`).join("\n"));
}
if (kept.length) {
  console.log(kept.map((m) => `kept ${m.company} (${m.id}): ${m.reason}`).join("\n"));
}
