// Run with: node --test tests/hero-photos.test.mjs
// Hero photos (30 Nov 2026): the about, events, Drinks & Dinner, How I AI, community and sponsors
// pages show a real crowd photo in their first screen through HeroPhoto (next/image with priority in a
// fixed 4:3 box), /sponsors adds a 4-photo strip by its stat tiles, and those six pages share the room
// card (public/og-room.jpg). Reads files only: no build, no network.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");

// Transpile event-photos.ts to CommonJS in a temp dir (no build needed).
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "bstc-hero-photos-test-"));
{
  let out = ts.transpileModule(read("src/lib/event-photos.ts"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true, resolveJsonModule: true },
  }).outputText;
  out = out.replace(/require\("\.\.\/data\/([\w-]+\.json)"\)/g, (_, f) => `require(${JSON.stringify(path.join(root, "src/data", f))})`);
  fs.writeFileSync(path.join(tmp, "event-photos.cjs"), out);
}
const P = require(path.join(tmp, "event-photos.cjs"));
test.after(() => fs.rmSync(tmp, { recursive: true, force: true }));

const PAGES = {
  "src/app/about/page.tsx": "about",
  "src/app/events/page.tsx": "events",
  "src/app/drinks-and-dinner/page.tsx": "drinksAndDinner",
  "src/app/how-i-build-with-ai/page.tsx": "howIBuildWithAi",
  "src/app/community/page.tsx": "community",
  "src/app/sponsors/page.tsx": "sponsors",
};
// 6 Dec 2026: faces, most of them smiling, in a full room.
const WANT = {
  about: "night-12",
  events: "smiling-crowd-by-the-bar",
  drinksAndDinner: "long-table-dinner-group",
  howIBuildWithAi: "speaker-and-packed-garden",
  community: "long-table-smiles",
  sponsors: "networking-busy-room",
};

test("HeroPhoto loads with priority, in a fixed 4:3 box, with sizes and the neutral caption", () => {
  const src = read("src/components/ui/HeroPhoto.tsx");
  assert.match(src, /from "next\/image"/);
  assert.match(src, /<Image[\s\S]*?\bpriority\b[\s\S]*?\/>/, "the hero photo must be a priority image");
  assert.match(src, /<Image[\s\S]*?\bfill\b[\s\S]*?\/>/);
  assert.match(src, /<Image[\s\S]*?\bsizes="[^"]+"[\s\S]*?\/>/);
  assert.match(src, /className="relative aspect-\[4\/3\][^"]*"/, "a fixed aspect box keeps the layout from shifting");
  assert.match(src, /alt=\{photo\.alt\}/, "alt comes from the photo data");
  assert.match(src, /HERO_PHOTO_CAPTION = "A Bali Startup & Tech night\."/);
  assert.doesNotMatch(src, /^"use client"/m, "a server component, so the image is in the first HTML");
});

test("each listed page renders its hero photo once, inside the hero, and has no other priority image", () => {
  assert.deepEqual({ ...P.HERO_PHOTOS }, WANT);
  for (const [file, key] of Object.entries(PAGES)) {
    const src = read(file);
    assert.match(src, /^import HeroPhoto from "@\/components\/ui\/HeroPhoto";$/m, file);
    const uses = src.match(/<HeroPhoto\b[^>]*\/>/g) ?? [];
    assert.equal(uses.length, 1, `${file}: one hero photo`);
    assert.match(uses[0], new RegExp(`name=\\{HERO_PHOTOS\\.${key}\\}`), file);
    const hero = src.slice(src.indexOf("{/* Hero */}"), src.indexOf("</section>", src.indexOf("{/* Hero */}")));
    assert.ok(hero.includes(uses[0]), `${file}: the photo sits in the hero section`);
    assert.ok(hero.indexOf("<h1") < hero.indexOf("<HeroPhoto"), `${file}: the photo comes after the copy, so phones get it under the buttons`);
    assert.doesNotMatch(src, /\bpriority\b/, `${file}: a second priority image would compete with the hero for the first paint`);
  }
});

test("every hero and sponsor strip photo is a registered, landscape-or-cropped photo whose file exists", () => {
  const names = [...Object.values(P.HERO_PHOTOS), ...P.SPONSOR_STRIP];
  for (const name of names) {
    const photo = P.photoByName(name);
    assert.ok(fs.existsSync(path.join(root, "public", photo.src)), photo.src);
    assert.ok(photo.alt.length > 20, `${name}: alt text`);
    assert.doesNotMatch(photo.alt, /[–—]/, `${name}: no dashes in alt`);
  }
  assert.throws(() => P.photoByName("no-such-photo"), /No event photo named no-such-photo/);
  assert.equal(P.SPONSOR_STRIP.length, 4);
  for (const p of P.photosByName(P.SPONSOR_STRIP)) assert.ok(p.width > p.height, `${p.src}: the strip is 4:3 tiles`);
});

test("the sponsors strip sits with the stat tiles, loads lazily and adds no figures", () => {
  const src = read("src/app/sponsors/page.tsx");
  const at = src.indexOf("photosByName(SPONSOR_STRIP)");
  assert.ok(at > src.indexOf("{/* Stats band */}") && at < src.indexOf("{/* As featured in"), "strip is in the stats band");
  const strip = src.slice(src.lastIndexOf("<figure", at), src.indexOf("</figure>", at));
  assert.doesNotMatch(strip, /\bpriority\b/);
  assert.doesNotMatch(strip.replace(/className="[^"]*"|sizes="[^"]*"/g, ""), /\d/, "no numbers in the strip or its caption");
});

test("the four wave-2 photos are registered with their alt text", () => {
  const want = {
    "shoulder-to-shoulder-crowd": "A shoulder to shoulder crowd facing the screen at a Bali Startup & Tech night",
    "speaker-and-packed-garden": "A speaker talking to a packed garden of founders at a Bali Startup & Tech night",
    "dinner-tables-to-the-bar": "Founders at dinner tables filling the room at a Bali Startup & Tech night",
    "full-room-by-the-bar": "A full room of founders standing by the bar at a Bali Startup & Tech night",
  };
  for (const [name, alt] of Object.entries(want)) assert.equal(P.photoByName(name).alt, alt);
});

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
    d.isDirectory() ? walk(path.join(dir, d.name)) : [path.join(dir, d.name)]);
}

test("every image path named in src/ or content/ exists in public/", () => {
  const files = [...walk(path.join(root, "src")), ...walk(path.join(root, "content"))].filter((f) => /\.(tsx?|json|md|mjs)$/.test(f));
  const missing = new Set();
  let checked = 0;
  for (const f of files) {
    const text = fs.readFileSync(f, "utf8");
    for (const m of text.matchAll(/["'(`\s](\/(?:images\/[\w./-]+|og-[\w-]+)\.(?:jpe?g|png|webp|avif|gif|svg))(?=["')`\s?#])/g)) {
      checked++;
      if (!fs.existsSync(path.join(root, "public", m[1]))) missing.add(`${path.relative(root, f)}: ${m[1]}`);
    }
  }
  assert.ok(checked > 60, `expected many image paths, found ${checked}`);
  assert.deepEqual([...missing], []);
});

function jpegSize(buf) {
  assert.deepEqual([...buf.subarray(0, 2)], [0xff, 0xd8], "not a JPEG");
  let i = 2;
  while (i < buf.length) {
    if (buf[i] !== 0xff) { i++; continue; }
    const marker = buf[i + 1];
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
    }
    i += 2 + buf.readUInt16BE(i + 2);
  }
  throw new Error("no SOF marker");
}

test("the room card is a 1200x630 JPEG under 300 KB, and the six pages use it", () => {
  const buf = fs.readFileSync(path.join(root, "public/og-room.jpg"));
  assert.deepEqual(jpegSize(buf), { width: 1200, height: 630 });
  assert.ok(buf.length < 300 * 1024, `og-room.jpg is ${buf.length} bytes`);
  const og = read("src/lib/og.ts");
  assert.match(og, /OG_ROOM_IMAGE_PATH = "\/og-room\.jpg"/);
  assert.match(og, /export function roomShareImage\(\)/);
  assert.match(read("scripts/og-cards/card.html"), /undated_bstc_smiling-crowd-by-the-bar\.jpg/);
  for (const file of Object.keys(PAGES)) {
    const src = read(file);
    assert.match(src, /withShareCard\(\{[\s\S]*?images: \[roomShareImage\(\)\][\s\S]*?\}\);/, file);
  }
});
