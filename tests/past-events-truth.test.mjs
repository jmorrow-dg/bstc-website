// Run with: npm test
// Past events match the Meetup record (30 Nov 2026). Every past event page is a night in
// src/data/event-history.json (same series, same Bali date); entries from the site's first build
// with no such night are unpublished and their URLs redirect permanently (308) to the series hub. No event carries a
// recap figure (attended, rating or takeaways). How I AI Edition 19 (Wed 11 Nov 2026) was
// cancelled on Meetup, so it is not shown as a held night. Upcoming nights list every platform
// they're on, and the "Registrations are open on ..." line gives way to the live total. The stat
// boxes say what they count. Every name here is made up.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";
import ts from "typescript";
import nextConfig from "../next.config.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");

// Transpile the modules to CommonJS in a temp dir (no build needed).
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "bstc-truth-test-"));
function build(rel, name, jsx = false) {
  let out = ts.transpileModule(read(rel), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
      resolveJsonModule: true,
      jsx: jsx ? ts.JsxEmit.ReactJSX : undefined,
    },
  }).outputText;
  out = out.replace(/require\("\.\/([\w-]+)"\)/g, 'require("./$1.cjs")');
  out = out.replace(/require\("@\/lib\/([\w-]+)"\)/g, 'require("./$1.cjs")');
  out = out.replace(/require\("\.\.\/data\/([\w-]+\.json)"\)/g, (_, f) => `require(${JSON.stringify(path.join(root, "src/data", f))})`);
  out = out.replace(/require\("(react\/jsx-runtime|react)"\)/g, (_, m) => `require(${JSON.stringify(require.resolve(m))})`);
  fs.writeFileSync(path.join(tmp, `${name}.cjs`), out);
}
build("src/lib/event-history.ts", "event-history");
build("src/lib/event-status.ts", "event-status");
build("src/lib/going.ts", "going");
build("src/lib/going-key.ts", "going-key");
build("src/lib/event-links.ts", "event-links");
build("src/components/events/GoingView.tsx", "GoingView", true);
const H = require(path.join(tmp, "event-history.cjs"));
const { getEventState } = require(path.join(tmp, "event-status.cjs"));
const going = require(path.join(tmp, "going.cjs"));
const { eventRegistrationUrls } = require(path.join(tmp, "going-key.cjs"));
const GV = require(path.join(tmp, "GoingView.cjs"));
const { renderToStaticMarkup } = require("react-dom/server");
const { createElement } = require("react");
test.after(() => fs.rmSync(tmp, { recursive: true, force: true }));

const dir = path.join(root, "content/events");
const files = fs.readdirSync(dir).filter((f) => f.endsWith(".md"));
const events = files.map((f) => matter(fs.readFileSync(path.join(dir, f), "utf8")).data);
// A fixed day, so a night that ends later doesn't fail before the history is refreshed.
const NOW = new Date("2026-11-30T12:00:00+08:00");

// Unpublished: no night in Meetup's history on the same or the next/previous day in the same
// series. Edition 19 was cancelled on Meetup. Each URL redirects permanently to its series hub.
const UNPUBLISHED = {
  "networking-night-january-2026": "/drinks-and-dinner",
  "networking-night-february-2026": "/drinks-and-dinner",
  "networking-night-march-2026": "/drinks-and-dinner",
  "flagship-networking-night-may-2026": "/drinks-and-dinner",
  "builder-session-ai-automation-march-2026": "/how-i-build-with-ai",
  "how-i-build-with-ai-edition-1": "/how-i-build-with-ai",
  "how-i-ai-edition-6": "/how-i-build-with-ai",
  "how-i-ai-edition-19": "/how-i-build-with-ai",
  // Cancelled 21 Dec 2026: BSTC takes January 2027 off.
  "how-i-ai-edition-25": "/how-i-build-with-ai",
  "how-i-ai-edition-26": "/how-i-build-with-ai",
  "how-i-ai-edition-27": "/how-i-build-with-ai",
  "how-i-ai-edition-28": "/how-i-build-with-ai",
  "networking-drinks-dinner-canggu-41": "/drinks-and-dinner",
};

test("no event carries a recap figure: no attended count, rating or takeaways", () => {
  for (const e of events) {
    assert.equal(e.recap?.rating, undefined, `${e.slug}: recap rating`);
    assert.equal(e.recap?.attendees, undefined, `${e.slug}: recap attended figure`);
    assert.equal(e.recap?.keyTakeaways, undefined, `${e.slug}: recap takeaways`);
  }
});

test("every past event is a night in the Meetup history: same series, same Bali date", () => {
  const past = events.filter((e) => getEventState(e, NOW) === "past");
  assert.ok(past.length >= 15, `only ${past.length} past events`);
  for (const e of past) {
    const series = H.seriesOfEventType(e.type);
    assert.ok(series, `${e.slug}: a past ${e.type} event belongs to no series in the history`);
    const night = H.EVENT_HISTORY.nights.find((n) => n.series === series && n.date === e.date);
    assert.ok(night, `${e.slug} (${e.date}): no ${series} night that day in the Meetup history`);
  }
});

test("the April 2026 dinner is Drinks & Dinner #35, Thu 16 Apr at Yema Kitchen, and shows its RSVPs", () => {
  const april = events.find((e) => e.slug === "networking-night-april-2026");
  assert.equal(april.date, "2026-04-16");
  assert.match(april.venue, /^Yema Kitchen/);
  const night = H.nightForEvent(april);
  assert.equal(night?.number, 35);
  assert.equal(H.registrationsLine(night), "64 RSVPs on Meetup");
});

test("unpublished entries are gone from content, and each URL redirects permanently to its series hub", async () => {
  const redirects = await nextConfig.redirects();
  for (const [slug, hub] of Object.entries(UNPUBLISHED)) {
    assert.ok(!fs.existsSync(path.join(dir, `${slug}.md`)), `${slug}.md is still published`);
    const r = redirects.find((x) => x.source === `/events/${slug}`);
    assert.ok(r, `/events/${slug} has no redirect`);
    assert.equal(r.destination, hub, slug);
    assert.equal(r.permanent, true, `${slug}: permanent`);
  }
  // The How I AI route repeats /events/<slug> for its editions, so those old URLs go to the hub too.
  for (const slug of ["how-i-build-with-ai-edition-1", "how-i-ai-edition-6", "how-i-ai-edition-19"]) {
    const r = redirects.find((x) => x.source === `/how-i-build-with-ai/${slug}`);
    assert.ok(r, `/how-i-build-with-ai/${slug} has no redirect`);
    assert.deepEqual([r.destination, r.permanent], ["/how-i-build-with-ai", true], slug);
  }
});

test("the cancelled Edition 19 (Wed 11 Nov 2026) counts as a held night nowhere", () => {
  assert.equal(events.find((e) => e.date === "2026-11-11"), undefined, "an event page for 11 Nov 2026");
  assert.equal(H.EVENT_HISTORY.nights.find((n) => n.date === "2026-11-11"), undefined, "a history night on 11 Nov 2026");
  assert.ok(!H.getNights("how-i-ai").some((n) => n.number === 19));
  assert.doesNotMatch(read("public/llms.txt"), /Edition 19\b|11 Nov(ember)? 2026/);
});

// --- upcoming nights: every platform, and the open line gives way to the total ---

test("every upcoming night lists Meetup, Luma, BaliSquad and Nomeo, as Remote Builders does", () => {
  const upcoming = events.filter((e) => getEventState(e, NOW) === "upcoming");
  assert.ok(upcoming.length >= 20, `only ${upcoming.length} upcoming nights`);
  for (const e of upcoming) {
    const open = going.openPlatforms(eventRegistrationUrls(e));
    assert.deepEqual(open.map((p) => p.label), ["Meetup", "Luma", "BaliSquad", "Nomeo"], e.slug);
    const r = e.registerUrls ?? {};
    assert.match(r.meetup, /^https:\/\/www\.meetup\.com\/bali-start-ups-tech-community\/events\/\d+\/$/, `${e.slug} meetup`);
    assert.match(r.luma, /^https:\/\/luma\.com\/[a-z0-9]+$/, `${e.slug} luma`);
    assert.match(r.balisquad, /^https:\/\/balisquad\.com\/event\/bali-startup-tech-community-[\w-]+$/, `${e.slug} balisquad`);
    assert.match(r.nomeo, /^https:\/\/nomeo\.io\/m\/\w+$/, `${e.slug} nomeo`);
  }
  // Spot check against Remote Builders' content/events.json, read 30 Nov 2026.
  const d40 = events.find((e) => e.slug === "networking-drinks-dinner-canggu-40");
  assert.equal(d40.registerUrls.meetup, "https://www.meetup.com/bali-start-ups-tech-community/events/317309542/");
  assert.equal(d40.registerUrls.luma, "https://luma.com/bqa10v0m");
});

const view = (over = {}) => ({
  total: 23,
  platforms: [{ key: "meetup", label: "Meetup", count: 23, url: "https://www.meetup.com/g/events/1/" }],
  unread: [],
  readTime: "6:55pm",
  overlapNote: false,
  faces: [],
  goingText: null,
  ...over,
});
const openLine = createElement("p", null, "Registrations are open on Test Platform.");

test("the open line shows until the panel has a total, then the total replaces it", () => {
  const html = (v) => renderToStaticMarkup(createElement(GV.GoingBlockView, { view: v, openLine }));
  assert.match(html(null), /Registrations are open on Test Platform\./, "no read yet, or a failed read");
  assert.match(html(view({ total: null, platforms: [], readTime: null, faces: [{ name: "Test Aaa", photo: null }], goingText: "Going: Test Aaa." })), /Registrations are open on/, "under 10: no number, so the line stays");
  const withTotal = html(view());
  assert.doesNotMatch(withTotal, /Registrations are open on/);
  assert.match(withTotal, /23 registrations<\/strong> so far/);
});

test("the event page hands the open line to the live panel instead of always showing it", () => {
  const page = read("src/app/events/[slug]/page.tsx");
  assert.match(page, /<GoingPanel going=\{goingKeyFor\(e\)\} openLine=\{<RegistrationsOpen urls=\{eventRegistrationUrls\(e\)\} \/>\} \/>/);
  assert.doesNotMatch(page, /\{isUpcoming && <RegistrationsOpen /);
  assert.match(read("src/components/events/Going.tsx"), /<GoingBlockView view=\{view\} openLine=\{openLine\} \/>/);
});

// --- the stat boxes say what they count ---

test("the stat boxes say the RSVP total is Meetup's alone, and a night's registrations add every platform", () => {
  const proof = read("src/components/events/EventProof.tsx");
  assert.doesNotMatch(proof, /aren't counted|register on Luma instead/);
  assert.match(proof, /note: "Meetup RSVPs alone\. A night's registrations add every platform it was on\."/);
  assert.match(proof, /The RSVP total counts Meetup alone; a night's registrations add every platform it was listed on\./);
  const llms = read("public/llms.txt");
  assert.doesNotMatch(llms, /register on Luma instead/);
  assert.match(llms, /2,850\+ members on Meetup from 100\+ countries \(28 Nov 2026\)/);
  assert.doesNotMatch(llms, /1,200\+|2,700\+|3,900\+|2,858 Meetup group members/);
});
