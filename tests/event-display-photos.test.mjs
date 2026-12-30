// Run with: npm test
// An event's picture is a real photo (6 Dec 2026). Wherever an event is pictured (its card on
// /events, the cover on its own page, and the two regular nights' cards on the home page) the
// picture is a photo from public/images/photos/, never a drawn date card or a poster.
// A cover is a photo of an earlier night, so its alt text says so and never reads as this night.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const dir = path.join(root, "content/events");
const events = fs.readdirSync(dir).filter((f) => f.endsWith(".md")).map((f) => matter(fs.readFileSync(path.join(dir, f), "utf8")).data);
const PHOTO = /^\/images\/photos\/events\/[\w.-]+\.jpg$/;
const editionOf = (e) => Number(String(e.slug).match(/^how-i-ai-edition-(\d+)$/)?.[1]);
// The edition pages still listed from Edition 20 on. Cancelled January pages
// are absent, so the count is not a fixed schedule.
const editions = events.filter((e) => editionOf(e) >= 20);

test("every event picture is a photo that exists, with alt text that says it's a past night", () => {
  const pictured = events.filter((e) => e.coverImage);
  assert.ok(pictured.length > 0, "no event has a picture to check");
  for (const e of pictured) {
    assert.match(e.coverImage, PHOTO, `${e.slug}: its picture is not an event photo`);
    assert.ok(fs.existsSync(path.join(root, "public", e.coverImage)), `${e.slug}: ${e.coverImage} is missing`);
    assert.match(e.coverImageAlt ?? "", /past Bali Startup & Tech night/, `${e.slug}: alt must say it's a past night`);
    assert.doesNotMatch(e.coverImageAlt, /[–—]/, e.slug);
  }
});

test("no event names a separate card image, and the events list shows the cover photo", () => {
  for (const e of events) {
    assert.equal(e.cardImage, undefined, `${e.slug}: a card image would replace its photo on /events`);
    assert.equal(e.cardImageAlt, undefined, e.slug);
  }
  const page = read("src/app/events/page.tsx");
  assert.doesNotMatch(page, /cardImage/);
  assert.match(page, /src=\{e\.coverImage\}/);
  assert.match(page, /alt=\{e\.coverImageAlt \|\| e\.title\}/);
  assert.doesNotMatch(read("src/lib/content.ts"), /cardImage/);
});

test("each listed How I AI edition from 20 on has its own photo, and neighbours never share one", () => {
  assert.ok(editions.length > 0, "no How I AI editions to check");
  for (const e of editions) assert.match(e.coverImage ?? "", PHOTO, `${e.slug}: no photo`);
  const sorted = [...editions].sort((a, b) => a.date.localeCompare(b.date));
  for (let i = 1; i < sorted.length; i++) assert.notEqual(sorted[i].coverImage, sorted[i - 1].coverImage, sorted[i].slug);
});

test("the home page pictures both regular nights with photos", () => {
  const home = read("src/data/home.ts");
  const formats = home.slice(home.indexOf("export const FORMATS"), home.indexOf("] as const"));
  const images = [...formats.matchAll(/^\s*image: "([^"]+)",$/gm)].map((m) => m[1]);
  const alts = [...formats.matchAll(/^\s*alt: "([^"]+)",$/gm)].map((m) => m[1]);
  assert.equal(images.length, 2);
  assert.equal(alts.length, 2);
  assert.notEqual(images[0], images[1]);
  for (const image of images) {
    assert.match(image, PHOTO, `${image} is not an event photo`);
    assert.ok(fs.existsSync(path.join(root, "public", image)), `${image} is missing`);
  }
  for (const alt of alts) {
    assert.match(alt, /Bali Startup & Tech night/);
    assert.doesNotMatch(alt, /poster|illustrat|artwork/i);
    assert.doesNotMatch(alt, /[–—]/);
  }
});

test("no page or event points at the drawn images in public/images/events/", () => {
  const sources = [
    "src/data/home.ts",
    "src/app/page.tsx",
    "src/app/events/page.tsx",
    "src/app/events/[slug]/page.tsx",
    "src/app/how-i-build-with-ai/page.tsx",
    "src/app/how-i-build-with-ai/[slug]/page.tsx",
    "src/app/drinks-and-dinner/page.tsx",
  ];
  for (const file of sources) assert.doesNotMatch(read(file), /\/images\/events\//, file);
  for (const f of fs.readdirSync(dir)) assert.doesNotMatch(fs.readFileSync(path.join(dir, f), "utf8"), /\/images\/events\//, f);
});
