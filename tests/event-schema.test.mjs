// Run with: npm test
// Asserts that every event page's Event JSON-LD carries `organizer` and, when
// it advertises an offer, `offers.validFrom`. Uses the same frontmatter as the
// pages and the same getEventSchema, with the page's argument shape.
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

// Transpile the three schema modules to CommonJS in a temp dir (no build needed).
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "bstc-schema-test-"));
for (const name of ["schema", "constants", "event-status", "venues", "og"]) {
  const src = fs.readFileSync(path.join(root, "src/lib", `${name}.ts`), "utf8");
  let out = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true, resolveJsonModule: true },
  }).outputText;
  // "./venues" and "@/lib/constants" (og.ts) both name a module compiled into this folder.
  out = out.replace(/require\("(?:\.|@\/lib)\/([\w-]+)"\)/g, 'require("./$1.cjs")');
  // "@/data/x.json" (og.ts, since 30 Nov) names a file in src/data.
  out = out.replace(/require\("(?:\.\.|@)\/data\/([\w-]+\.json)"\)/g, (_, f) => `require(${JSON.stringify(path.join(root, "src/data", f))})`);
  fs.writeFileSync(path.join(tmp, `${name}.cjs`), out);
}
const { getArticleSchema, getEventSchema, getEventOrganizer, getEventSeriesSchema, isIsoDateTimeWithZone } = require(path.join(tmp, "schema.cjs"));
const { SITE } = require(path.join(tmp, "constants.cjs"));
const { organizerWebsite } = require(path.join(tmp, "venues.cjs"));

test("Article schema distinguishes the BSTC organisation from a founder byline", () => {
  const post = {
    slug: "founder-networking-bali-2027",
    title: "Founder Networking in Bali",
    excerpt: "A dated guide to founder networking.",
    date: "2026-12-22",
    author: SITE.fullName,
  };
  const organisationArticle = getArticleSchema(post, [{ name: "Josh Morrow" }]);
  assert.equal(organisationArticle.author["@type"], "Organization");
  assert.equal(organisationArticle.author["@id"], `${SITE.url}#organization`);
  assert.equal(organisationArticle.publisher["@id"], `${SITE.url}#organization`);

  const personArticle = getArticleSchema({ ...post, author: "Josh Morrow", authorRole: "Co-founder" }, [{ name: "Josh Morrow" }]);
  assert.equal(personArticle.author["@type"], "Person");
  assert.equal(personArticle.author["@id"], `${SITE.url}/leadership#josh-morrow`);
  assert.equal(personArticle.author.url, personArticle.author["@id"]);
  assert.equal(personArticle.author.jobTitle, "Co-founder");
});

// Official organiser sites, checked 15 Nov 2026. A name with no entry must not
// gain a made-up url, and the community homepage is not a stand-in.
const ORGANIZER_URLS = {
  "Yema Kitchen": "https://yemabali.com/",
  "Seoul Soul Project": "https://seoulsoulproject.com/",
  "Mata Berawa": "https://mataberawa.com/",
  "Outpost Coworking": "https://destinationoutpost.co/",
};

const dir = path.join(root, "content/events");
const events = fs
  .readdirSync(dir)
  .filter((f) => f.endsWith(".md"))
  .map((f) => matter(fs.readFileSync(path.join(dir, f), "utf8")).data);

// The site checks "now" on the Bali calendar; pin it so the test is stable.
const NOW = new Date("2026-11-10T08:00:00+08:00");

function schemaFor(e, now = NOW) {
  return getEventSchema(
    {
      title: e.title,
      description: e.description,
      date: e.date,
      time: e.time,
      endTime: e.endTime,
      venueAddress: e.venueAddress,
      series: e.type === "how-i-build-with-ai" ? "how-i-ai" : e.series,
      venue: e.venue,
      url: `${SITE.url}/events/${e.slug}`,
      image: e.coverImage,
      status: e.status,
      rsvpUrl: e.rsvpUrl,
      announced: e.announced,
      organizer: getEventOrganizer(e),
    },
    now
  );
}

// Josh, 10 Nov 2026: the venue is the organiser of every event, the BSTC team is
// the moderator (schema `contributor`). An event whose venue is still TBA has no
// venue data, so it gets no organiser (never an invented one, never BSTC).
const hasVenue = (e) => !/^(tba|tbc|tbd)$/i.test(String(e.venue).split(",")[0].trim());
const isBstc = (o) => /bali start-?up (&|and) tech|bstc/i.test(o?.name ?? "") || String(o?.url ?? "").includes("balistartupandtech.com");

test("every event with venue data has an Organization organizer that is the venue, never BSTC", () => {
  assert.ok(events.length > 0);
  for (const e of events.filter(hasVenue)) {
    const s = schemaFor(e);
    assert.ok(s, `${e.slug}: no Event schema`);
    assert.equal(s["@type"], "Event");
    assert.equal(s.organizer?.["@type"], "Organization", `${e.slug}: organizer missing`);
    assert.ok(s.organizer.name, `${e.slug}: organizer.name empty`);
    assert.ok(!isBstc(s.organizer), `${e.slug}: organizer must be the venue, not BSTC`);
    const venueName = String(e.venue).split(",")[0].trim();
    const own = typeof e.organizer === "string" ? e.organizer : e.organizer?.name;
    assert.equal(s.organizer.name, own || venueName, `${e.slug}: organizer is not the venue`);
  }
});

test("events with no venue data (TBA) get no organizer, not an invented one", () => {
  for (const e of events.filter((x) => !hasVenue(x))) {
    assert.equal(schemaFor(e).organizer, undefined, `${e.slug}`);
  }
});

test("every venue organiser has its verified https url", () => {
  assert.equal(organizerWebsite("not a venue"), undefined);
  assert.equal(organizerWebsite("TBA"), undefined);
  for (const e of events.filter(hasVenue)) {
    const s = schemaFor(e);
    const expected = ORGANIZER_URLS[s.organizer.name];
    assert.ok(expected, `${e.slug}: no verified url on record for ${s.organizer.name}`);
    assert.equal(s.organizer.url, expected, `${e.slug}: organizer.url`);
    assert.equal(getEventOrganizer(e).url, expected, `${e.slug}: getEventOrganizer url`);
    assert.match(s.organizer.url, /^https:\/\/.+/);
  }
});

test("getEventSchema fills a missing organiser url, and an explicit url wins", () => {
  const e = events.find((x) => String(x.venue).startsWith("Yema Kitchen"));
  const base = {
    title: e.title,
    description: e.description,
    date: e.date,
    time: e.time,
    venue: e.venue,
    url: `${SITE.url}/events/${e.slug}`,
  };
  const filled = getEventSchema({ ...base, organizer: { name: "Yema Kitchen" } }, NOW);
  assert.equal(filled.organizer.url, ORGANIZER_URLS["Yema Kitchen"]);
  const explicit = getEventSchema({ ...base, organizer: { name: "Yema Kitchen", url: "https://example.com/yema" } }, NOW);
  assert.equal(explicit.organizer.url, "https://example.com/yema");
  const unknown = getEventSchema({ ...base, organizer: { name: "Some Other Room" } }, NOW);
  assert.equal(unknown.organizer.name, "Some Other Room");
  assert.equal(unknown.organizer.url, undefined);
});

test("an unmapped venue does not gain an invented address", () => {
  const e = events.find((x) => x.status === "upcoming");
  const schema = schemaFor({ ...e, venue: "Unmapped Room, Ubud" });
  assert.equal(schema.location.name, "Unmapped Room, Ubud");
  assert.equal(schema.location.address, undefined);
  assert.equal(schema.location.geo, undefined);
});

test("every Event has the BSTC team as contributor (Organization, name and url)", () => {
  for (const e of events) {
    const s = schemaFor(e);
    assert.equal(s.contributor?.["@type"], "Organization", `${e.slug}: contributor missing`);
    assert.equal(s.contributor.name, "Bali Startup & Tech Community");
    assert.equal(s.contributor.url, SITE.url);
    assert.equal(s.contributor.name, SITE.fullName);
  }
});

test("every event that offers an RSVP has offers.validFrom (ISO 8601 with offset, before startDate)", () => {
  let withOffers = 0;
  for (const e of events) {
    const s = schemaFor(e);
    if (!s.offers) continue;
    withOffers++;
    assert.ok(isIsoDateTimeWithZone(s.offers.validFrom), `${e.slug}: offers.validFrom missing or invalid (add frontmatter "announced")`);
    assert.ok(
      Date.parse(s.offers.validFrom) <= Date.parse(s.startDate),
      `${e.slug}: validFrom is after startDate`
    );
    assert.ok(
      // Against the real clock: NOW is pinned to 10 Nov for the upcoming/past split, but a listing announced later is still not "in the future".
      Date.parse(s.offers.validFrom) <= Date.now(),
      `${e.slug}: validFrom is in the future`
    );
  }
  assert.ok(withOffers >= 16, `expected the 16 open events to carry offers, got ${withOffers}`);
});

test("every 23 Dec future RSVP listing emits a free offer", () => {
  const checkpoint = new Date("2026-12-23T12:00:00+08:00");
  const future = events.filter((e) => e.date > "2026-12-23" && e.status === "upcoming" && e.rsvpUrl);
  assert.equal(future.length, 18, "review the future source set when the calendar changes");
  for (const e of future) {
    const offer = schemaFor(e, checkpoint)?.offers;
    assert.ok(offer, `${e.slug}: future RSVP listing has no Offer`);
    assert.equal(offer.url, e.rsvpUrl, `${e.slug}: Offer URL`);
    assert.equal(offer.price, "0", `${e.slug}: Offer price`);
    assert.equal(offer.priceCurrency, "USD", `${e.slug}: Offer currency`);
    assert.ok(isIsoDateTimeWithZone(offer.validFrom), `${e.slug}: Offer validFrom`);
  }
});

test("upcoming events with an RSVP link all have an announced date in frontmatter", () => {
  for (const e of events.filter((x) => x.status === "upcoming" && x.rsvpUrl)) {
    assert.ok(isIsoDateTimeWithZone(e.announced), `${e.slug}: frontmatter "announced" missing or invalid`);
  }
});

test("How I AI edition 22 schema is Wednesday 2 December 2026, free, at Seoul Soul Project", () => {
  const e = events.find((x) => x.slug === "how-i-ai-edition-22");
  assert.ok(e, "edition 22 markdown is missing");
  const s = schemaFor(e, new Date("2026-12-01T08:00:00+08:00"));
  assert.equal(s.startDate, "2026-12-02T18:00:00+08:00");
  assert.equal(s.endDate, "2026-12-02T21:00:00+08:00");
  assert.equal(s.location.name, "Seoul Soul Project");
  assert.equal(s.isAccessibleForFree, true);
  assert.equal(s.offers.price, "0");
  assert.equal(s.offers.priceCurrency, "USD");
  assert.equal(s.url, `${SITE.url}/events/how-i-ai-edition-22`);
  assert.equal(s.organizer.name, "Seoul Soul Project");
});

test("next listed How I AI night is Edition 29 on 3 February 2027, with a series back-link", () => {
  const e = events.find((event) => event.slug === "how-i-ai-edition-29");
  assert.ok(e, "Edition 29 markdown is missing");
  const s = schemaFor(e, new Date("2026-12-22T08:00:00+08:00"));
  assert.equal(s.startDate, "2027-02-03T18:00:00+08:00");
  assert.equal(s.eventStatus, "https://schema.org/EventScheduled");
  assert.equal(s.superEvent?.["@id"], `${SITE.url}/how-i-build-with-ai#how-i-ai`);
  assert.equal(s.url, `${SITE.url}/events/how-i-ai-edition-29`);
  for (const slug of ["how-i-ai-edition-25", "how-i-ai-edition-26", "how-i-ai-edition-27", "how-i-ai-edition-28", "networking-drinks-dinner-canggu-41"]) {
    assert.ok(!events.some((event) => event.slug === slug), `${slug}: cancelled January file returned`);
  }
});

test("on 1 Dec 2026 the next How I AI is edition 22 and the next dinner is Canggu #40", () => {
  const today = "2026-12-01";
  const upcoming = events
    .filter((e) => e.status === "upcoming" && e.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date));
  const hiwa = upcoming.filter((e) => e.type === "how-i-build-with-ai");
  const dinners = upcoming.filter((e) => e.type === "networking" && /drinks/i.test(e.title));
  assert.equal(hiwa[0].slug, "how-i-ai-edition-22");
  assert.equal(hiwa[0].date, "2026-12-02");
  assert.match(String(hiwa[0].venue), /Seoul Soul Project/);
  assert.equal(dinners[0].slug, "networking-drinks-dinner-canggu-40");
  assert.equal(dinners[0].date, "2026-12-10");
  assert.match(String(dinners[0].venue), /Yema Kitchen/);
});

test("validFrom is omitted, never invented, when no valid announced date is given", () => {
  const e = events.find((x) => x.status === "upcoming");
  const s = schemaFor({ ...e, announced: undefined });
  assert.equal(s.offers.validFrom, undefined);
  const s2 = schemaFor({ ...e, announced: "2026-11-02" });
  assert.equal(s2.offers.validFrom, undefined);
});

test("zoned announcement timestamps reject impossible calendar dates", () => {
  assert.equal(isIsoDateTimeWithZone("2027-02-31T18:00:00+08:00"), false);
  assert.equal(isIsoDateTimeWithZone("2028-02-29T18:00:00+08:00"), true);
});

test("the How I AI EventSeries organiser is the venue with its url, so the built-page check passes", async () => {
  const { organizerProblems } = await import("../scripts/check-event-jsonld.mjs");
  const edition = events.find((event) => event.slug === "how-i-ai-edition-22");
  const next = schemaFor(edition, new Date("2026-12-01T08:00:00+08:00"));
  const followingEdition = events.find((event) => event.slug === "how-i-ai-edition-23");
  const following = schemaFor(followingEdition, new Date("2026-12-01T08:00:00+08:00"));
  const series = getEventSeriesSchema({
    name: "How I AI",
    description: "BSTC builder night",
    url: `${SITE.url}/how-i-build-with-ai`,
    next,
    following: [following],
  });
  assert.ok(series);
  assert.equal(series.organizer.name, "Seoul Soul Project");
  assert.equal(series.organizer.url, ORGANIZER_URLS["Seoul Soul Project"]);
  assert.equal(series["@id"], `${SITE.url}/how-i-build-with-ai#how-i-ai`);
  assert.deepEqual(series.subEvent, [next, following]);
  assert.equal(series.subEvent[1].url, `${SITE.url}/events/how-i-ai-edition-23`);
  assert.deepEqual(organizerProblems(series, { requireName: true }), []);
});

test("the How I AI EventSeries retains its ID during a gap with only archived editions", () => {
  const edition = events.find((event) => event.slug === "how-i-ai-edition-22");
  const archived = schemaFor(edition, new Date("2027-04-01T08:00:00+08:00"));
  const series = getEventSeriesSchema({
    name: "How I AI",
    description: "BSTC builder night",
    url: `${SITE.url}/how-i-build-with-ai`,
    archived: [archived],
  });
  assert.ok(series);
  assert.equal(series["@id"], `${SITE.url}/how-i-build-with-ai#how-i-ai`);
  assert.deepEqual(series.subEvent, [archived]);
  assert.equal(series.location, undefined);
  assert.equal(series.organizer.url, ORGANIZER_URLS["Seoul Soul Project"]);
});

test.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
