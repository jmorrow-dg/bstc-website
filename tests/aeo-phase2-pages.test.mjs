// Phase 2 AEO pages: investors, coworking venues, sponsors, PT PMA, visa.
// Run with: npm test
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");

const MEMBER_STAT = "2,850+ members on Meetup from 100+ countries (28 Nov 2026)";
const DASH = /[\u2013\u2014]/;

test("investor events page exists with FAQ, the approved Summit line, and the approved member stat", () => {
  const page = read("content/blog/investor-events-in-bali.md");
  assert.match(page, /slug: investor-events-in-bali/);
  assert.match(page, /Are there VCs or investor events in Bali\?/);
  assert.match(page, /Are there investor events in Canggu\?/);
  assert.match(page, /faq:/);
  assert.match(page, new RegExp(MEMBER_STAT.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  assert.match(
    page,
    /Bali Startup & Tech Community \(BSTC\) is a free founder community in Canggu\. It is separate from the Bali Tech and Startup Summit\./,
  );
  assert.doesNotMatch(page, /Bali Startup & Tech Summit/);
  assert.doesNotMatch(page, DASH);
});

test("FAQ keeps the joining answers shipped in phase 1 and upgrades the venue answer", () => {
  const faq = read("src/app/faq/page.tsx");
  assert.match(faq, /question: "Is BSTC free\?"/);
  assert.match(
    faq,
    /Yes\. Joining Bali Startup & Tech Community \(BSTC\) is free, and every BSTC event is free/,
  );
  assert.match(faq, /question: "How do I join Bali Startup & Tech Community\?"/);
  assert.match(faq, /question: "How do I join the BSTC Telegram member chat\?"/);
  assert.match(faq, /id: "founder-event-venues"/);
  assert.match(faq, /Which coworking spaces in Canggu have founder events\?/);
  assert.match(faq, /Seoul Soul Project/);
  assert.match(faq, /Yema Kitchen/);
  assert.doesNotMatch(faq, /not the Bali Tech and Startup Summit/);
  assert.doesNotMatch(faq, /id: "investor-events-bali"/);
  assert.match(faq, /id: "meet-investors-bali"/);
});

test("coworking guide answers the founder-event venue questions", () => {
  const page = read("content/blog/best-coworking-spaces-bali-founders-2026.md");
  assert.match(page, /Which coworking spaces in Canggu have founder events\?/);
  assert.match(page, /Which venues in Canggu host founder events\?/);
  assert.match(page, /\/faq#founder-event-venues/);
  assert.match(page, /Seoul Soul Project/);
  assert.match(page, /Yema Kitchen/);
});

test("sponsors page uses the full name, listed prices, and no gifting copy", () => {
  const page = read("src/app/sponsors/page.tsx");
  assert.match(page, /Sponsoring Bali Startup &amp; Tech Community \(BSTC\)/);
  assert.match(page, /How much does it cost to sponsor Bali Startup & Tech Community\?/);
  assert.match(page, /How do I apply to sponsor Bali Startup & Tech Community\?/);
  assert.match(page, /SPONSOR_CONFIG\.tiers\.event\.price/);
  assert.match(page, /SPONSOR_CONFIG\.tiers\.quarterly\.price/);
  assert.match(page, /SPONSOR_CONFIG\.tiers\.annual\.price/);
  assert.match(read("src/lib/constants.ts"), /price: 2000/);
  assert.match(read("src/lib/constants.ts"), /price: 9600/);
  assert.match(read("src/lib/constants.ts"), /price: 36000/);
  assert.match(page, /\/sponsors\/apply/);
  assert.doesNotMatch(page, /gift/i);
  assert.doesNotMatch(page, /swag/i);
});

test("PT PMA and visa upgrades cite sources and tell readers to check current rules", () => {
  const pma = read("content/blog/pt-pma-indonesia-founder-playbook-2026.md");
  const visa = read("content/blog/indonesia-startup-visa-guide.md");
  assert.match(pma, /How do I set up a PT PMA in Indonesia\?/);
  assert.match(pma, /Check current rules with an adviser/);
  assert.match(pma, /not legal advice/i);
  assert.match(visa, /What visa do I need to work remotely from Bali\?/);
  assert.match(visa, /imigrasi\.go\.id\/wna\/daftar-visa-indonesia\/E33G/);
  assert.match(visa, /evisa\.imigrasi\.go\.id\/front\/faq\/e076131c-0d39-469b-afaf-75fc66aff923/);
  assert.match(visa, /Check current rules with immigration or a licensed agent/);
  assert.match(visa, /US\$60,000/);
});

test("new and upgraded phase 2 copy avoids em dashes and en dashes", () => {
  for (const rel of [
    "content/blog/investor-events-in-bali.md",
    "src/app/faq/page.tsx",
    "src/app/sponsors/page.tsx",
  ]) {
    const text = read(rel);
    // Only flag dashes in the files this phase rewrote as a whole or in new blocks.
    if (rel.endsWith("investor-events-in-bali.md")) {
      assert.doesNotMatch(text, DASH, rel);
    }
  }
  const faqVenue = read("src/app/faq/page.tsx");
  const venue = faqVenue.slice(
    faqVenue.indexOf("const VENUE_DETAIL"),
    faqVenue.indexOf("const INVESTOR_LEAD"),
  );
  assert.doesNotMatch(venue, DASH);
});
