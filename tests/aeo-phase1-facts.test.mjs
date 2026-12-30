// Phase 1 AEO factual fixes: joining answers, stale dates, retired member figure.
// Run with: npm test
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");

const faq = read("src/app/faq/page.tsx");
const blogDir = path.join(root, "content/blog");
const blogs = fs
  .readdirSync(blogDir)
  .filter((f) => f.endsWith(".md"))
  .map((f) => [f, fs.readFileSync(path.join(blogDir, f), "utf8")]);

test("FAQ answers Is BSTC free with the full community name and FAQPage schema", () => {
  assert.match(faq, /question: "Is BSTC free\?"/);
  assert.match(
    faq,
    /Yes\. Joining Bali Startup & Tech Community \(BSTC\) is free, and every BSTC event is free/,
  );
  assert.match(faq, /question: "How do I join Bali Startup & Tech Community\?"/);
  assert.match(faq, /getFAQSchema\(ALL_FAQS\)/);
  assert.doesNotMatch(faq, /not the Bali Tech and Startup Summit/);
  assert.doesNotMatch(faq, /investor events FAQ/i);
});

test("blog guides no longer present past November or cancelled January dates as upcoming", () => {
  const stale = [
    /12 November 2026/,
    /12 Nov 2026/,
    /Thursday 12 November/,
    /14 January 2027/,
    /every Wednesday from 4 November/,
    /#39 is on Thursday 12 November/,
    /next one Thursday 12 November/,
  ];
  for (const [name, text] of blogs) {
    for (const pattern of stale) {
      assert.doesNotMatch(text, pattern, `${name} still has ${pattern}`);
    }
  }
});

test("next listed BSTC dates in updated guides match the event files", () => {
  const edition29 = read("content/events/how-i-ai-edition-29.md");
  const dinner42 = read("content/events/networking-drinks-dinner-canggu-42.md");
  assert.match(edition29, /date: "2027-02-03"/);
  assert.match(dinner42, /date: "2027-02-11"/);
  for (const slug of [
    "meet-founders-in-bali.md",
    "new-to-bali-first-week-checklist.md",
    "running-an-agency-from-bali.md",
    "ecommerce-business-from-bali.md",
    "digital-nomad-community-bali.md",
    "tech-communities-in-bali.md",
  ]) {
    const text = read(`content/blog/${slug}`);
    assert.match(text, /3 February 2027|3 Feb 2027/, slug);
  }
});

test("public copy outside the about milestones does not use the retired 2,500+ member figure", () => {
  const publicFiles = [
    "src/app/page.tsx",
    "src/app/faq/page.tsx",
    "src/app/community/page.tsx",
    "src/lib/constants.ts",
    "src/lib/schema.ts",
    "public/llms.txt",
    ...blogs.map(([name]) => `content/blog/${name}`),
  ];
  for (const rel of publicFiles) {
    assert.doesNotMatch(read(rel), /2,500\+/, rel);
  }
});
