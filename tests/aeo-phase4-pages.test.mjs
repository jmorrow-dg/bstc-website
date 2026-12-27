// Phase 4 AEO pages: meet founders, events, technical cofounder, How I AI speakers.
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

test("meet founders guide has an answer-first block, first-weeks FAQ, and February 2027 dates", () => {
  const page = read("content/blog/meet-founders-in-bali.md");
  assert.match(page, /How to Meet Founders in Bali: A First-Weeks Plan for Remote Founders/);
  assert.match(page, /The fastest way to meet founders in Bali is to go to the same recurring event more than once/);
  assert.match(page, /I'm a remote founder moving to Bali\. How do I meet other founders\?/);
  assert.match(page, /How do I meet AI founders and builders in Bali\?/);
  assert.match(page, /Are these events free\?/);
  assert.match(page, /3 February 2027/);
  assert.match(page, /11 February 2027/);
  assert.match(page, /faq:/);
  assert.doesNotMatch(page, /2,500\+/);
  assert.doesNotMatch(page, /2,700\+/);
  assert.doesNotMatch(page, DASH);
  assert.doesNotMatch(page, /vendor-blind/);
});

test("events page answers free founder nights with FAQ schema and the approved January pause line", () => {
  const page = read("src/app/events/page.tsx");
  assert.match(page, /Free startup and tech events in Canggu/);
  assert.match(page, /Are there free startup events in Bali\?/);
  assert.match(page, /Is there a monthly founder dinner in Canggu\?/);
  assert.match(page, /Are there AI events in Canggu\?/);
  assert.match(page, /getFAQSchema\(faqs\)/);
  assert.match(page, /\/join\?src=events-answer/);
  assert.match(page, /JANUARY_PAUSE_NOTE/);
  assert.match(page, /remove from 1 Feb 2027/);
  assert.doesNotMatch(page, /not the Bali Tech and Startup Summit/);
  assert.doesNotMatch(page, /vendor-blind/);
});

test("technical cofounder guide uses the approved member stat and drops hackathon matching copy", () => {
  const page = read("content/blog/find-technical-cofounder-bali.md");
  assert.match(page, /How to find a technical co-founder in Bali/);
  assert.match(page, /How do I find a technical co-founder in Bali\?/);
  assert.match(page, /Can I find a co-founder through the BSTC community\?/);
  assert.match(page, new RegExp(MEMBER_STAT.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  assert.match(page, /3 February 2027/);
  assert.doesNotMatch(page, /2,700\+/);
  assert.doesNotMatch(page, /2,500\+/);
  assert.doesNotMatch(page, /hackathon/i);
  assert.doesNotMatch(page, DASH);
  assert.doesNotMatch(page, /vendor-blind/);
});

test("How I AI page explains how to present and keeps the visa note sourced to the existing guide", () => {
  const page = read("src/app/how-i-build-with-ai/page.tsx");
  assert.match(page, /Want to present\?/);
  assert.match(page, /How do I apply to present at How I AI in Canggu\?/);
  assert.match(page, /Can I speak at a BSTC event\?/);
  assert.match(page, /Is How I AI free\?/);
  assert.match(page, /Speaking \/ (?:&quot;|\\"|")How I Build with AI/);
  assert.match(page, /\/blog\/indonesia-startup-visa-guide/);
  assert.match(page, /26 October 2026/);
  assert.match(page, /\/join\?src=how-i-ai-present/);
  assert.doesNotMatch(page, /vendor-blind/);
  assert.doesNotMatch(page, /Meetup messages/);
});

test("phase 4 copy does not add the summit disambiguation on pages other than the investor events guide", () => {
  for (const rel of [
    "content/blog/meet-founders-in-bali.md",
    "content/blog/find-technical-cofounder-bali.md",
    "src/app/events/page.tsx",
    "src/app/how-i-build-with-ai/page.tsx",
  ]) {
    const text = read(rel);
    assert.doesNotMatch(text, /not the Bali Tech and Startup Summit/);
    assert.doesNotMatch(text, /investor events FAQ/i);
  }
});
