// Join links and accessible names (30 Nov 2026).
// /join is a rewrite to the join app. Next 14's <Link> prefetches it with the header RSC: 1, and the site answers that
// with a 404, so every join link on screen logged a console error and made a wasted request (Lighthouse best
// practices 96). Plain <a> links load the join page directly.
// WCAG 2.5.3 (label in name): a link's accessible name has to contain its visible text, so a voice command that
// reads the screen finds it. The logo said "and" where the screen says "&", and the member cards' names left out
// the line and city they show.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");
const sources = (dir) =>
  fs.readdirSync(path.join(root, dir), { recursive: true })
    .filter((f) => /\.(tsx|ts|jsx|js)$/.test(f))
    .map((f) => path.join(dir, f));

test("no next/link points at /join (its prefetch gets a 404 on the rewrite)", () => {
  const bad = [];
  for (const rel of sources("src")) {
    const src = read(rel);
    for (const m of src.matchAll(/<Link\b[^]*?>/g)) {
      if (/href=\{?["`]\/join/.test(m[0])) bad.push(`${rel}: ${m[0].replace(/\s+/g, " ").slice(0, 80)}`);
    }
  }
  assert.deepEqual(bad, [], "join links are plain <a> tags");
});

test("the footer's Join, passed as data, is a plain <a> too", () => {
  // The test above reads <Link href="/join..."> written out; the footer builds its links from a list, so its
  // Join went through next/link until 30 Nov 2026.
  const footer = read("src/components/layout/Footer.tsx");
  const joins = footer.split("\n").filter((l) => l.includes("SITE.joinForm"));
  assert.ok(joins.length > 0, "found the footer's Join entry");
  for (const j of joins) assert.match(j, /plain: true/, j);
  assert.match(footer, /link\.plain \? \(\s*<a href=\{link\.href\}>\{link\.label\}<\/a>/);
});

test("the rewrite that makes /join a different app is still there", () => {
  assert.match(read("next.config.mjs"), /source: "\/join", destination: "https:\/\/bstc-join\.vercel\.app\/join"/);
});

test("every join link still carries its src tag", () => {
  const untagged = [];
  for (const rel of sources("src")) {
    for (const m of read(rel).matchAll(/href=\{?["`](\/join[^"`]*)["`]/g)) {
      if (!/[?&]src=/.test(m[1])) untagged.push(`${rel}: ${m[1]}`);
    }
  }
  assert.deepEqual(untagged, []);
});

test("the logo link's name starts with what the logo shows", () => {
  for (const rel of ["src/components/layout/Navbar.tsx", "src/components/layout/Footer.tsx"]) {
    const src = read(rel);
    assert.match(src, /aria-label="Bali Startup &amp; Tech, home"/, rel);
    assert.match(src, /<span className="gl-brand-name">Bali Startup &amp; Tech<\/span>/, rel);
  }
});

test("member cards take their name from what they show, plus a hidden note", () => {
  const home = read("src/app/page.tsx");
  const card = home.slice(home.indexOf('<ul className="gl-meet-grid">'), home.indexOf('<p className="gl-meet-foot">'));
  assert.ok(card.length > 0, "found the member cards");
  assert.doesNotMatch(card, /aria-label/, "no aria-label replaces the visible text");
  assert.match(card, /alt=""/, "the portrait beside the name is silent");
  assert.match(card, /<span className="sr-only">: public profile on Remote Builders<\/span>/);
});
