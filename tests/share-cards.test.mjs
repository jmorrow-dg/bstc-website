// Run with: node --test tests/share-cards.test.mjs
// Share cards (30 Nov 2026): every link to the site shows a real image card in WhatsApp, Telegram,
// LinkedIn, X, Slack and iMessage. The default card and the /join card are PNGs in public/, rendered by
// scripts/og-cards/render.mjs; every page's metadata goes through withShareCard() (src/lib/og.ts) or sets
// its own openGraph images, so a page can't ship without one. Reads files only: no build, no network.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const EM_DASH = "—";

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
    d.isDirectory() ? walk(path.join(dir, d.name)) : [path.join(dir, d.name)]);
}
const routeFiles = walk(path.join(root, "src/app"))
  .filter((f) => /[\\/](page|layout)\.tsx$/.test(f))
  .map((f) => path.relative(root, f).split(path.sep).join("/"));

test("both share cards exist, are 1200x630 PNGs (IHDR) and under 300 KB", () => {
  for (const file of ["public/og-image.png", "public/og-join.png"]) {
    assert.ok(fs.existsSync(path.join(root, file)), `${file} is missing`);
    const buf = fs.readFileSync(path.join(root, file));
    assert.deepEqual([...buf.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10], `${file} is not a PNG`);
    assert.equal(buf.subarray(12, 16).toString("ascii"), "IHDR", `${file} has no IHDR first`);
    assert.equal(buf.readUInt32BE(16), 1200, `${file} width`);
    assert.equal(buf.readUInt32BE(20), 630, `${file} height`);
    assert.ok(buf.length < 300 * 1024, `${file} is ${buf.length} bytes`);
  }
});

test("og.ts names the default card, the join card and the 1200x630 size", () => {
  const og = read("src/lib/og.ts");
  assert.match(og, /OG_IMAGE_PATH = "\/og-image\.png"/);
  assert.match(og, /OG_JOIN_IMAGE_PATH = "\/og-join\.png"/);
  assert.match(og, /OG_WIDTH = 1200/);
  assert.match(og, /OG_HEIGHT = 630/);
  assert.match(read("src/lib/schema.ts"), /OG_IMAGE_PATH/, "schema.ts should use the shared constant");
});

test("every page or layout that exports metadata or generateMetadata gives it a share card", () => {
  // The home page inherits the root layout's card, and the home URL is the right og:url for it.
  const homePage = "src/app/page.tsx";
  const offenders = [];
  for (const f of routeFiles) {
    const src = read(f);
    if (!/export (const metadata\b|async function generateMetadata\b|function generateMetadata\b)/.test(src)) continue;
    if (f === homePage) continue;
    if (f === "src/app/layout.tsx") {
      if (!/\bogImage\(/.test(src) || !/\bimages\s*:/.test(src)) offenders.push(f);
      continue;
    }
    // withShareCard fills the image, url, title and Twitter card; the one exception sets images inline
    // from ogImage() (perks, to stay off the lines other PRs change).
    if (!/withShareCard\(/.test(src) && !(/\bimages\s*:\s*\[ogImage\(/.test(src) && /\btwitter\s*:/.test(src))) {
      offenders.push(f);
    }
  }
  assert.deepEqual(offenders, []);
});

test("every openGraph block gives images (or the file uses withShareCard)", () => {
  const offenders = [];
  for (const f of routeFiles) {
    const src = read(f);
    if (!/\bopenGraph\b/.test(src)) continue;
    if (/withShareCard\(/.test(src)) continue;
    if (!/\bimages\s*:/.test(src)) offenders.push(f);
  }
  assert.deepEqual(offenders, []);
});

test("the root layout names the card through ogImage(), not a literal path", () => {
  const layout = read("src/app/layout.tsx");
  assert.match(layout, /ogImage\(/);
  assert.doesNotMatch(layout, /og-image\.png/);
});

test("Twitter cards are summary_large_image wherever one is defined", () => {
  const cards = [];
  for (const f of [...routeFiles, "src/lib/og.ts"]) {
    for (const m of read(f).matchAll(/\bcard\s*:\s*"([^"]+)"/g)) cards.push([f, m[1]]);
  }
  assert.ok(cards.length >= 3, "expected the layout, perks and og.ts to define a card");
  for (const [f, card] of cards) assert.equal(card, "summary_large_image", f);
});

test("no em dash in the cards' alt text, og.ts or the card source", () => {
  const og = read("src/lib/og.ts");
  const alts = [...og.matchAll(/OG_(?:JOIN_)?IMAGE_ALT\s*=\s*\n?\s*"([^"]*)"/g)].map((m) => m[1]);
  assert.equal(alts.length, 2, "expected OG_IMAGE_ALT and OG_JOIN_IMAGE_ALT");
  for (const a of alts) assert.ok(!a.includes(EM_DASH), `em dash in alt text: ${a}`);
  assert.ok(!og.includes(EM_DASH), "em dash in og.ts");
  const html = read("scripts/og-cards/card.html");
  assert.ok(!html.includes(EM_DASH), "em dash in card.html");
  assert.match(html, /Southeast Asia's/);
  assert.match(html, /Join Bali/);
  assert.match(html, /balistartupandtech\.com\/join/);
});

test("the render script is in the repo", () => {
  assert.ok(fs.existsSync(path.join(root, "scripts/og-cards/render.mjs")));
});
