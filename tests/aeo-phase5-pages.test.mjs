// Phase 5 AEO pages: investor events, January pause note, sponsor FAQ prices,
// brand FAQ, and the co-founder guide refresh.
// Run with: npm test
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");

const PAUSE_NOTE =
  "There are no BSTC nights in January 2027. The next free How I AI night is Wednesday 3 February 2027, and the next founder dinner is on 11 February 2027.";
const DISAMBIGUATION =
  "Bali Startup & Tech Community (BSTC) is a free founder community in Canggu. It is separate from the Bali Tech and Startup Summit.";
const BRAND_FAQ =
  "BSTC here means Bali Startup & Tech Community in Bali. It is not related to BSTC training courses in Batam or the BSTC teaching certificate in India.";
const DASH = /[\u2013\u2014]/;

const TOUCHED = [
  "content/blog/investor-events-in-bali.md",
  "content/blog/find-technical-cofounder-bali.md",
  "src/lib/january-pause.ts",
  "src/app/events/page.tsx",
  "src/app/faq/page.tsx",
  "src/app/sponsors/page.tsx",
  "tests/aeo-phase5-pages.test.mjs",
];

test("January pause note uses the approved wording on events listings, without an edition number", () => {
  const helper = read("src/lib/january-pause.ts");
  const events = read("src/app/events/page.tsx");
  const home = read("src/app/page.tsx");
  assert.match(helper, new RegExp(PAUSE_NOTE.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  assert.match(helper, /remove from 1 Feb 2027/);
  assert.match(events, /JANUARY_PAUSE_NOTE/);
  assert.match(events, /remove from 1 Feb 2027/);
  assert.match(home, /JANUARY_PAUSE_NOTE/);
  assert.match(home, /remove from 1 Feb 2027/);
  assert.doesNotMatch(helper, /Edition 29/);
  assert.doesNotMatch(PAUSE_NOTE, /Edition/);
});

test("investor events page carries the approved Summit disambiguation line and FAQ", () => {
  const page = read("content/blog/investor-events-in-bali.md");
  const events = read("src/app/events/page.tsx");
  const llms = read("public/llms.txt");
  assert.match(page, new RegExp(DISAMBIGUATION.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  assert.match(page, /Are there VCs or investor events in Bali\?/);
  assert.match(page, /Are there investor events in Canggu\?/);
  assert.match(page, /faq:/);
  assert.match(events, /\/blog\/investor-events-in-bali/);
  assert.match(llms, /\/blog\/investor-events-in-bali/);
  assert.doesNotMatch(page, /SOURCE NEEDED/);
  assert.doesNotMatch(page, /HUB\.ID|Viva Vita/);
});

test("co-founder guide has no retired 2,700 figure", () => {
  const page = read("content/blog/find-technical-cofounder-bali.md");
  assert.doesNotMatch(page, /2,700/);
  assert.doesNotMatch(page, /hackathon/i);
  assert.match(page, /2,850\+ members on Meetup from 100\+ countries \(28 Nov 2026\)/);
});

test("brand FAQ line is on the main FAQ, with no outbound links", () => {
  const faq = read("src/app/faq/page.tsx");
  assert.match(faq, new RegExp(BRAND_FAQ.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  const brandBlock = faq.slice(
    faq.indexOf("Does BSTC here mean Bali Startup"),
    faq.indexOf("Who founded BSTC?"),
  );
  assert.doesNotMatch(brandBlock, /https?:\/\//);
  assert.doesNotMatch(brandBlock, /href:/);
});

test("sponsor FAQ price matches the live tier data and carries a checked date", () => {
  const constants = read("src/lib/constants.ts");
  const sponsors = read("src/app/sponsors/page.tsx");
  assert.match(constants, /event: \{ price: 2000, period: "per event" \}/);
  assert.match(constants, /quarterly: \{ price: 9600, period: "per quarter" \}/);
  assert.match(constants, /annual: \{ price: 36000, period: "per year" \}/);
  assert.match(sponsors, /SPONSOR_CONFIG\.tiers\.event\.price/);
  assert.match(sponsors, /SPONSOR_CONFIG\.tiers\.quarterly\.price/);
  assert.match(sponsors, /SPONSOR_CONFIG\.tiers\.annual\.price/);
  assert.match(sponsors, /Prices checked \$\{SPONSOR_PRICES_CHECKED\}/);
  assert.match(sponsors, /SPONSOR_PRICES_CHECKED = "27 Dec 2026"/);
  assert.match(sponsors, /limited to 2 per year/);
  assert.match(sponsors, /a: SPONSOR_PRICE_FAQ/);
  assert.match(sponsors, /acceptedAnswer: \{ "@type": "Answer", text: f\.a \}/);
});

test("phase 5 touched content has no em dashes or en dashes", () => {
  for (const rel of TOUCHED) {
    assert.doesNotMatch(read(rel), DASH, rel);
  }
  const home = read("src/app/page.tsx");
  const pauseImport = home.slice(
    home.indexOf("january-pause"),
    home.indexOf("january-pause") + 80,
  );
  assert.doesNotMatch(pauseImport, DASH);
  const llms = read("public/llms.txt");
  const investorLine = llms
    .split("\n")
    .find((line) => line.includes("/blog/investor-events-in-bali"));
  assert.ok(investorLine, "llms.txt lists the investor events guide");
  assert.doesNotMatch(investorLine, DASH);
  assert.doesNotMatch(read("src/app/page.tsx").slice(read("src/app/page.tsx").indexOf("JANUARY_PAUSE_NOTE") - 40, read("src/app/page.tsx").indexOf("JANUARY_PAUSE_NOTE") + 40), DASH);
});
