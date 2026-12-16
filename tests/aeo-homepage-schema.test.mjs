// Homepage member figure, FAQ answer, and the /llms-full.txt redirect.
// Run with: npm test
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");

const home = read("src/app/page.tsx");
const schema = read("src/lib/schema.ts");
const constants = read("src/lib/constants.ts");
const eventsPage = read("src/app/events/page.tsx");
const hiwaPage = read("src/app/how-i-build-with-ai/page.tsx");
const hiwaEpisode = read("src/app/how-i-build-with-ai/[slug]/page.tsx");
const llmsFull = read("src/app/llms-full.txt/route.ts");

const STALE = /2,700|2,734|2,500\+|40\+ countries|25 Oct 2026|ticket fee|hackathon/i;

test("homepage copy and schema constants no longer carry the stale member figure", () => {
  for (const [name, text] of [
    ["src/app/page.tsx", home],
    ["src/lib/schema.ts", schema],
  ]) {
    assert.doesNotMatch(text, STALE, name);
  }
  assert.doesNotMatch(constants, /2,700|2,734|2,500\+|40\+ countries/);
  assert.match(constants, /MEMBERS_PLUS = "2,850\+"/);
  assert.match(home, /What is the biggest startup community in Bali\?/);
  assert.match(home, /Bali startup community/);
  assert.match(home, /\$\{MEMBERS_PLUS\} members on Meetup from \$\{STATS\.countries\}\+ countries \(\$\{MEETUP_CHECKED\}\)/);
  assert.match(home, /href="\/events"/);
  assert.match(home, /<a className="gl-link" href="\/join\?src=home-biggest">/);
  assert.match(home, /href: "\/join\?src=home-faq"/);
  assert.doesNotMatch(home, /<Link\b[^>]*href="\/join/);
  assert.match(home, /All BSTC events are free/);
  assert.match(home, /every BSTC event is free/);
  assert.doesNotMatch(home, /funded founders, ex-FAANG engineers, VCs, and operators from/);
});

test("series templates cite the next night as Event JSON-LD on the canonical URL", () => {
  assert.match(eventsPage, /getEventItemListSchema/);
  assert.match(hiwaPage, /getEventItemListSchema/);
  assert.match(hiwaPage, /getEventSeriesSchema/);
  assert.match(hiwaPage, /What is How I AI in Canggu\?/);
  assert.match(hiwaEpisode, /url: `\$\{SITE\.url\}\/events\/\$\{e\.slug\}`/);
  assert.doesNotMatch(hiwaEpisode, /how-i-build-with-ai\/\$\{e\.slug\}/);
  assert.doesNotMatch(eventsPage, /Bali hackathons/);
});

test("/llms-full.txt is a 301 to /llms.txt and not a second file in public", () => {
  assert.match(llmsFull, /NextResponse\.redirect\(new URL\("\/llms\.txt", request\.url\), 301\)/);
  assert.equal(fs.existsSync(path.join(root, "public/llms-full.txt")), false);
});
