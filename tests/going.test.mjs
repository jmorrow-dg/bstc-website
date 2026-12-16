// Run with: npm test
// "Who's going" (30 Nov 2026): registration numbers on upcoming nights, read in
// the browser from Remote Builders' endpoint. Covers matching a BSTC night to
// the answer's nights, the show-from-10 rule, the read line, the one-read store,
// people and faces, and that nothing about a figure is in the server-rendered
// pages. The endpoint is stubbed; every name here is made up.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";
import ts from "typescript";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);

// Transpile the modules to CommonJS in a temp dir (no build needed).
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "bstc-going-test-"));
function build(rel, name, jsx = false) {
  const src = fs.readFileSync(path.join(root, rel), "utf8");
  let out = ts.transpileModule(src, {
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
build("src/lib/going.ts", "going");
build("src/lib/going-store.ts", "going-store");
build("src/lib/event-history.ts", "event-history");
build("src/lib/going-key.ts", "going-key");
build("src/lib/event-links.ts", "event-links");
build("src/components/events/GoingView.tsx", "GoingView", true);

const going = require(path.join(tmp, "going.cjs"));
const { createGoingStore } = require(path.join(tmp, "going-store.cjs"));
const { goingKeyFor, eventRegistrationUrls } = require(path.join(tmp, "going-key.cjs"));
const { PanelView, PillView } = require(path.join(tmp, "GoingView.cjs"));
const { renderToStaticMarkup } = require("react-dom/server");
const { createElement } = require("react");

const NOW = new Date("2026-12-01T00:00:00Z");

function night(over = {}) {
  return {
    slug: "how-i-ai-e22",
    series: "how-i-ai",
    number: 22,
    starts: "2026-12-02T18:00:00+08:00",
    ends: "2026-12-02T21:00:00+08:00",
    total: 23,
    platforms: {
      meetup: { count: 7, url: "https://www.meetup.com/some-group/events/111/" },
      luma: { count: 9, url: "https://luma.com/abc123" },
      balisquad: { count: 7, url: "https://balisquad.example/e/1" },
      nomeo: { error: "unread", url: "https://nomeo.example/e/1" },
    },
    people: [],
    more: 23,
    ...over,
  };
}
const answer = (events) => ({ read: "2026-11-30T09:08:00.000Z", events });

function frontmatter(file) {
  return matter(fs.readFileSync(path.join(root, "content/events", file), "utf8")).data;
}

// --- reading the answer -----------------------------------------------------

test("parseGoing keeps good nights and drops malformed ones", () => {
  const a = going.parseGoing({ read: "2026-11-30T09:08:00.000Z", events: [night(), { nope: 1 }, null] });
  assert.equal(a.events.length, 1);
  assert.equal(going.parseGoing(null), null);
  assert.equal(going.parseGoing({ read: 5, events: [] }), null);
  assert.equal(going.parseGoing({ read: "x" }), null);
});

test("parseGoing refuses non-https links and photos, and links only members", () => {
  const a = going.parseGoing(
    answer([
      night({
        platforms: { luma: { count: 12, url: "javascript:alert(1)" } },
        people: [
          { name: "Test Person", photo: "http://example.com/a.jpg", member: true, href: "https://example.com/p" },
          { name: "Other Person", photo: null, member: false, href: "https://example.com/q" },
        ],
      }),
    ])
  );
  const n = a.events[0];
  assert.equal(n.platforms.luma.url, undefined);
  assert.equal(n.people[0].photo, null);
  assert.equal(n.people[0].href, "https://example.com/p");
  assert.equal(n.people[1].href, undefined);
});

test("loadGoing asks for the exact URL, omits credentials, and treats failures as nothing", async () => {
  const calls = [];
  const ok = await going.loadGoing(async (url, init) => {
    calls.push([url, init.credentials]);
    return { ok: true, json: async () => answer([night()]) };
  });
  assert.equal(ok.events.length, 1);
  assert.deepEqual(calls[0], ["https://remotebuilders.io/api/going/", "omit"]);
  assert.ok(!calls[0][0].includes("?"));
  assert.equal(await going.loadGoing(async () => ({ ok: false, json: async () => answer([]) })), null);
  assert.equal(await going.loadGoing(async () => ({ ok: true, json: async () => ({ junk: true }) })), null);
  assert.equal(await going.loadGoing(async () => { throw new Error("offline"); }), null);
});

// --- matching ---------------------------------------------------------------

test("normaliseUrl treats lu.ma and luma.com, www, query and trailing slash as one", () => {
  const n = going.normaliseUrl;
  assert.equal(n("https://lu.ma/ELVMMH6B/"), n("https://luma.com/elvmmh6b?utm_source=website"));
  assert.equal(n("https://www.meetup.com/g/events/1/"), n("https://meetup.com/g/events/1"));
  assert.notEqual(n("https://luma.com/aaa"), n("https://luma.com/bbb"));
  assert.equal(n("not a url"), null);
  assert.equal(n(undefined), null);
});

test("matches a BSTC night by its Luma link, whatever the day says", () => {
  const events = [night({ platforms: { luma: { count: 9, url: "https://lu.ma/elvmmh6b/" } }, starts: "2026-12-05T18:00:00+08:00" })];
  const key = { urls: ["https://luma.com/elvmmh6b?utm_source=website"], date: "2026-12-02", series: "how-i-ai", number: 22 };
  assert.equal(going.matchNight(events, key), events[0]);
});

test("matches by the Meetup link too", () => {
  const events = [night({ platforms: { meetup: { count: 3, url: "https://www.meetup.com/g/events/317128200" } } })];
  const key = { urls: ["https://www.meetup.com/g/events/317128200/"], date: "2030-01-01", series: null, number: null };
  assert.equal(going.matchNight(events, key), events[0]);
});

test("falls back to the same Bali day and series, and number when both give one", () => {
  const events = [night({ platforms: {} })];
  const base = { urls: ["https://luma.com/other"], date: "2026-12-02", series: "how-i-ai", number: 22 };
  assert.equal(going.matchNight(events, base), events[0]);
  assert.equal(going.matchNight(events, { ...base, number: 23 }), null);
  assert.equal(going.matchNight(events, { ...base, number: null }), events[0]);
  assert.equal(going.matchNight(events, { ...base, date: "2026-12-03" }), null);
  assert.equal(going.matchNight(events, { ...base, series: "drinks-and-dinner" }), null);
  assert.equal(going.matchNight(events, { ...base, series: null }), null);
});

test("the Bali day is used, not the UTC day (a 7am Bali start is the evening before in UTC)", () => {
  const events = [night({ platforms: {}, starts: "2026-12-02T07:00:00+08:00" })];
  assert.equal(going.baliDate("2026-12-02T07:00:00+08:00"), "2026-12-02");
  assert.equal(going.matchNight(events, { urls: [], date: "2026-12-02", series: "how-i-ai", number: 22 }), events[0]);
});

test("dinners match the answer's dinner series", () => {
  const events = [night({ platforms: {}, series: "drinks-and-dinner", number: 40, starts: "2026-12-10T18:30:00+08:00" })];
  assert.equal(going.matchNight(events, { urls: [], date: "2026-12-10", series: "drinks-and-dinner", number: 40 }), events[0]);
});

test("real BSTC event data: every upcoming night yields a key with its link, day, series and number", () => {
  const fm = frontmatter("how-i-ai-edition-22.md");
  const key = goingKeyFor(fm);
  assert.deepEqual(key, { urls: ["https://luma.com/elvmmh6b", "https://www.meetup.com/bali-start-ups-tech-community/events/317128211/", "https://balisquad.com/event/bali-startup-tech-community-S0sbI4", "https://nomeo.io/m/4wX9a"], date: "2026-12-02", series: "how-i-ai", number: 22 });
  const dinnerFm = frontmatter("networking-drinks-dinner-canggu-40.md");
  const dinner = goingKeyFor(dinnerFm);
  assert.equal(dinner.series, "drinks-and-dinner");
  assert.equal(dinner.number, 40);
  // The night's own RSVP link comes first, whichever platform it is on (Dinner #40 moved to Luma on 30 Nov).
  assert.equal(dinner.urls[0], dinnerFm.rsvpUrl);
  assert.ok(dinner.urls.some((u) => u.includes("meetup.com")), "the Meetup listing is among the links");
  // The example night in the endpoint's documentation lines up with Edition 22 by link.
  const events = [night({ platforms: { luma: { count: 9, url: "https://luma.com/elvmmh6b" } } })];
  assert.equal(going.matchNight(events, key), events[0]);
});

test("every upcoming event file has a registration link the match can use", () => {
  const files = fs.readdirSync(path.join(root, "content/events")).filter((f) => f.endsWith(".md"));
  let upcoming = 0;
  for (const f of files) {
    const fm = frontmatter(f);
    if (fm.status !== "upcoming") continue;
    upcoming++;
    const key = goingKeyFor(fm);
    assert.ok(going.normaliseUrl(key.urls[0]), `${f} has no usable registration link`);
    assert.ok(key.series, `${f} is outside both series`);
  }
  assert.ok(upcoming > 0);
});

// --- what shows -------------------------------------------------------------

test("a total shows only from 10; under 10 no number anywhere", () => {
  for (const total of [0, 1, 9]) {
    const n = night({ total });
    assert.equal(going.visibleTotal(n, NOW), null);
    assert.equal(going.pillText(n, NOW), null);
    assert.equal(going.viewNight(n, "2026-11-30T09:08:00.000Z", NOW), null);
  }
  assert.equal(going.visibleTotal(night({ total: 10 }), NOW), 10);
  assert.equal(going.pillText(night({ total: 10 }), NOW), "10 registered");
  assert.equal(going.pillText(night(), NOW), "23 registered");
  assert.equal(going.pillText(null, NOW), null);
});

test("a night that has ended is never filled in, even if the answer lists it", () => {
  const n = night();
  assert.equal(going.visibleTotal(n, new Date("2026-12-02T12:59:00Z")), 23); // 20:59 Bali
  assert.equal(going.visibleTotal(n, new Date("2026-12-02T13:01:00Z")), null); // 21:01 Bali
  assert.equal(going.viewNight(n, "2026-11-30T09:08:00.000Z", new Date("2026-12-03T00:00:00Z")), null);
});

test("the read line: counted platforms as links, unread ones named, read time in Bali", () => {
  const v = going.viewNight(night(), "2026-11-30T09:08:00.000Z", NOW);
  assert.equal(v.total, 23);
  assert.deepEqual(v.platforms.map((p) => `${p.label} ${p.count}`), ["Meetup 7", "Luma 9", "BaliSquad 7"]);
  assert.deepEqual(v.unread, ["Nomeo"]);
  assert.equal(v.readTime, "5:08pm");
  assert.equal(v.overlapNote, true);
});

test("a platform with an error is never shown as 0, and a zero count is left out", () => {
  const n = night({ platforms: { meetup: { count: 0, url: "https://meetup.com/x" }, luma: { count: 12, url: "https://luma.com/x" }, nomeo: { error: "unread" } } });
  const v = going.viewNight(n, "2026-11-30T09:08:00.000Z", NOW);
  assert.deepEqual(v.platforms.map((p) => p.label), ["Luma"]);
  assert.deepEqual(v.unread, ["Nomeo"]);
  assert.equal(v.overlapNote, false);
});

test("formatReadTime: en-AU, lowercase, no space, Asia/Makassar", () => {
  assert.equal(going.formatReadTime("2026-11-30T09:08:00.000Z"), "5:08pm");
  assert.equal(going.formatReadTime("2026-11-30T00:05:00.000Z"), "8:05am");
  assert.equal(going.formatReadTime("2026-11-30T04:00:00.000Z"), "12:00pm");
  assert.equal(going.formatReadTime("garbage"), null);
});

test("a last initial stays with its first name", () => {
  assert.equal(going.keepInitialWithName("Gus J."), "Gus\u00a0J.");
  assert.equal(going.keepInitialWithName("Gus J"), "Gus\u00a0J");
  assert.equal(going.keepInitialWithName("Gus Jones"), "Gus Jones");
  assert.equal(going.keepInitialWithName("Gus"), "Gus");
});

test("the going line: up to 12 names, then 'and N more'", () => {
  const people = (n) => Array.from({ length: n }, (_, i) => ({ name: `Test ${String.fromCharCode(65 + i)}`, photo: null }));
  const view = (p, more) => going.viewNight(night({ people: p, more }), "2026-11-30T09:08:00.000Z", NOW);
  assert.equal(view([], 23).goingText, null);
  assert.equal(view(people(1), 0).goingText, "Going: Test\u00a0A.");
  assert.equal(view(people(3), 0).goingText, "Going: Test\u00a0A, Test\u00a0B, Test\u00a0C.");
  assert.equal(view(people(2), 21).goingText, "Going: Test\u00a0A, Test\u00a0B and 21 more.");
  const many = view(people(15), 8);
  assert.equal(many.faces.length, 12);
  assert.ok(many.goingText.endsWith(" and 11 more."));
});

test("people under 10: faces and names show, with no number anywhere", () => {
  const people = ["Ana Example", "Sarah K.", "Tom B.", "Wayan", "Priya S."].map((name) => ({ name, photo: null }));
  const n = night({
    total: 9,
    more: 4,
    people,
    platforms: { meetup: { count: 4, url: "https://www.meetup.com/x/events/1/" }, luma: { count: 5, url: "https://luma.com/x" } },
  });
  const v = going.viewNight(n, "2026-11-30T09:08:00.000Z", NOW);
  assert.ok(v, "people under 10 still show");
  assert.equal(v.total, null);
  assert.deepEqual(v.platforms, []);
  assert.deepEqual(v.unread, []);
  assert.equal(v.readTime, null);
  assert.equal(v.overlapNote, false);
  assert.equal(v.faces.length, 5);
  assert.equal(v.goingText.replace(/\u00a0/g, " "), "Going: Ana Example, Sarah K., Tom B., Wayan, Priya S.");
  const html = renderToStaticMarkup(createElement(PanelView, { view: v }));
  assert.ok(!/\d/.test(html.replace(/<[^>]*>/g, "")), "no digit anywhere in the visible text");
  assert.ok(!html.includes("registrations"));
  assert.ok(!html.includes(" more"));
  // The card pill stays hidden under 10.
  assert.equal(going.pillText(n, NOW), null);
});

test("under 10 with no people shows nothing, and an ended night shows no people either", () => {
  assert.equal(going.viewNight(night({ total: 9, more: 9, people: [] }), "2026-11-30T09:08:00.000Z", NOW), null);
  const people = [{ name: "Test Aaa", photo: null }];
  assert.equal(going.viewNight(night({ total: 9, people }), "2026-11-30T09:08:00.000Z", new Date("2026-12-03T00:00:00Z")), null);
});

test("'and N more' appears only when the total itself shows", () => {
  const people = [{ name: "Test Aaa", photo: null }];
  assert.ok(going.viewNight(night({ total: 10, more: 9, people }), "2026-11-30T09:08:00.000Z", NOW).goingText.endsWith("and 9 more."));
  assert.ok(!going.viewNight(night({ total: 9, more: 8, people }), "2026-11-30T09:08:00.000Z", NOW).goingText.includes("more"));
});

test("the four real listing hosts are recognised, lu.ma stays a Luma alias", () => {
  const p = going.platformOfUrl;
  assert.equal(p("https://www.meetup.com/some-group/events/1/"), "meetup");
  assert.equal(p("https://luma.com/abc123"), "luma");
  assert.equal(p("https://lu.ma/abc123"), "luma");
  assert.equal(p("https://balisquad.com/events/x"), "balisquad");
  assert.equal(p("https://nomeo.io/events/x"), "nomeo");
  assert.equal(p("https://nomeo.com/events/x"), null);
  assert.equal(p("https://nomeo.app/events/x"), null);
  assert.equal(p("https://example.com/x"), null);
});

test("the default endpoint is exactly https://remotebuilders.io/api/going/", () => {
  assert.equal(going.GOING_URL, "https://remotebuilders.io/api/going/");
});

// --- one read per page ------------------------------------------------------

test("however many cards ask, the endpoint is read once", async () => {
  let reads = 0;
  const store = createGoingStore(async () => {
    reads++;
    return answer([night()]);
  });
  for (let i = 0; i < 12; i++) store.ensure();
  await new Promise((r) => setTimeout(r, 10));
  store.ensure();
  assert.equal(reads, 1);
  assert.equal(store.getSnapshot().events.length, 1);
});

test("subscribers hear about the answer; a failed read leaves nothing, then retries after a wait", async () => {
  let clock = 0;
  let fail = true;
  let reads = 0;
  const store = createGoingStore(
    async () => {
      reads++;
      return fail ? null : answer([night()]);
    },
    { clock: () => clock, retryMs: 1000, freshMs: 5000 }
  );
  let heard = 0;
  store.subscribe(() => heard++);
  store.ensure();
  await new Promise((r) => setTimeout(r, 10));
  assert.equal(store.getSnapshot(), null);
  assert.equal(heard, 0);
  clock = 500;
  store.ensure();
  await new Promise((r) => setTimeout(r, 10));
  assert.equal(reads, 1, "no retry inside the wait");
  clock = 1500;
  fail = false;
  store.ensure();
  await new Promise((r) => setTimeout(r, 10));
  assert.equal(reads, 2);
  assert.equal(heard, 1);
  assert.ok(store.getSnapshot());
});

test("a later failed read keeps the earlier answer", async () => {
  let clock = 0;
  let ok = true;
  const store = createGoingStore(async () => (ok ? answer([night()]) : null), { clock: () => clock, freshMs: 100, retryMs: 100 });
  store.ensure();
  await new Promise((r) => setTimeout(r, 10));
  ok = false;
  clock = 1000;
  store.ensure();
  await new Promise((r) => setTimeout(r, 10));
  assert.ok(store.getSnapshot());
});

// --- markup -----------------------------------------------------------------

test("panel markup: bold total, read line, overlap note, nothing else about numbers", () => {
  const v = going.viewNight(night(), "2026-11-30T09:08:00.000Z", NOW);
  const html = renderToStaticMarkup(createElement(PanelView, { view: v }));
  assert.match(html, /<strong>23 registrations<\/strong> so far/);
  assert.match(html, />Meetup 7<\/a>/);
  assert.match(html, /href="https:\/\/www\.meetup\.com\/some-group\/events\/111\/"/);
  assert.match(html, /Nomeo couldn(&#x27;|')t be read/);
  assert.match(html, /read 5:08pm/);
  assert.ok(html.includes(" · "));
  assert.match(html, /Some people register on more than one platform\./);
});

test("no overlap note when only one platform has a count", () => {
  const n = night({ platforms: { luma: { count: 14, url: "https://luma.com/x" } }, total: 14 });
  const html = renderToStaticMarkup(createElement(PanelView, { view: going.viewNight(n, "2026-11-30T09:08:00.000Z", NOW) }));
  assert.ok(!html.includes("more than one platform"));
});

test("faces: 40x40 images with the name as alt and no referrer, initials without a photo, members linked", () => {
  const n = night({
    people: [
      { name: "Test Aaa", photo: "https://img.example/a.jpg", member: true, href: "https://example.com/m/aaa" },
      { name: "Test Bbb", photo: null, member: false },
    ],
    more: 21,
  });
  const html = renderToStaticMarkup(createElement(PanelView, { view: going.viewNight(parse(n), "2026-11-30T09:08:00.000Z", NOW) }));
  assert.match(html, /<img[^>]*src="https:\/\/img\.example\/a\.jpg"/);
  assert.match(html, /alt="Test Aaa"/);
  assert.match(html, /width="40"/);
  assert.match(html, /height="40"/);
  assert.match(html, /referrerPolicy="no-referrer"|referrerpolicy="no-referrer"/i);
  assert.match(html, /<a href="https:\/\/example\.com\/m\/aaa"/);
  assert.match(html, />TB<\/span>/);
  assert.ok(html.includes("Going: Test Aaa, Test Bbb and 21 more."));
});
function parse(n) {
  return going.parseGoing(answer([n])).events[0];
}

test("pill markup", () => {
  assert.match(renderToStaticMarkup(createElement(PillView, { text: "23 registered", variant: "card" })), />23 registered</);
});

// --- the page source --------------------------------------------------------

test("registration line comes only from links the event data already has", () => {
  const two = going.openPlatforms(["https://luma.com/abc", "https://www.meetup.com/g/events/1/", "https://example.com/x", undefined]);
  assert.deepEqual(two.map((p) => p.label), ["Meetup", "Luma"]);
  assert.deepEqual(going.openPlatforms([]), []);
  assert.deepEqual(going.openPlatforms(["https://example.com/x"]), []);
  assert.deepEqual(eventRegistrationUrls({ rsvpUrl: "https://luma.com/a", registerUrls: { meetup: "https://meetup.com/b" } }), ["https://luma.com/a", "https://meetup.com/b"]);
});

test("the figure is read in the browser only: no page, layout or library module fetches it", () => {
  const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");
  const walk = (dir) =>
    fs.readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap((d) =>
      d.isDirectory() ? walk(path.join(dir, d.name)) : [path.join(dir, d.name)]
    );
  const holders = walk("src").filter((f) => /\.(tsx?|mjs)$/.test(f) && read(f).includes("remotebuilders.io/api/going"));
  assert.deepEqual(holders, ["src/lib/going.ts"]);
  // The only module that calls loadGoing is the client component.
  const callers = walk("src").filter((f) => /\.(tsx?|mjs)$/.test(f) && /\bloadGoing\(/.test(read(f)) && f !== "src/lib/going.ts");
  assert.deepEqual(callers, ["src/components/events/Going.tsx"]);
  assert.ok(read("src/components/events/Going.tsx").startsWith('"use client"'));
  // Server pages pass a key, never a number.
  for (const f of ["src/app/events/page.tsx", "src/app/events/[slug]/page.tsx", "src/app/drinks-and-dinner/page.tsx", "src/app/how-i-build-with-ai/page.tsx", "src/app/how-i-build-with-ai/[slug]/page.tsx", "src/app/page.tsx"]) {
    const src = read(f);
    assert.ok(/Going(Pill|Panel)/.test(src), `${f} should show the registration numbers`);
    assert.ok(!/loadGoing|fetch\(/.test(src), `${f} must not fetch the numbers on the server`);
  }
});
