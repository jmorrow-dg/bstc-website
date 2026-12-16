// Run with: npm test
// Past nights' registrations (30 Nov 2026). The history tables show, for each past night, the registrations
// across every platform it was listed on (Meetup, Luma, BaliSquad, Nomeo), copied from Remote Builders'
// content/event-history.json, where the weekly refresh reads them. Older nights show Meetup's RSVPs only and
// say so. Counts only: no names.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);

// Transpile the history module to CommonJS in a temp dir (no build needed).
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "bstc-history-test-"));
{
  const src = fs.readFileSync(path.join(root, "src/lib/event-history.ts"), "utf8");
  let out = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true, resolveJsonModule: true },
  }).outputText;
  out = out.replace(/require\("\.\.\/data\/([\w-]+\.json)"\)/g, (_, f) => `require(${JSON.stringify(path.join(root, "src/data", f))})`);
  fs.writeFileSync(path.join(tmp, "event-history.cjs"), out);
}
const H = require(path.join(tmp, "event-history.cjs"));
test.after(() => fs.rmSync(tmp, { recursive: true, force: true }));

const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");

test("a night's registrations add up every platform it was listed on, naming those with any", () => {
  assert.deepEqual(H.registrationsOf({ rsvps: 22, registrations: { meetup: 22, luma: 32, balisquad: 7, nomeo: 2 } }), {
    total: 63,
    label: "on Meetup, Luma, BaliSquad and Nomeo",
  });
  assert.deepEqual(H.registrationsOf({ rsvps: 19, registrations: { meetup: 19, luma: 18, balisquad: 10, nomeo: 0 } }), {
    total: 47,
    label: "on Meetup, Luma and BaliSquad",
  });
  assert.deepEqual(H.registrationsOf({ rsvps: 900, registrations: { meetup: 900, luma: 400 } }), { total: 1300, label: "on Meetup and Luma" });
});

test("an older night shows Meetup's RSVPs and says so, and Meetup's figure is always the night's own RSVPs", () => {
  assert.deepEqual(H.registrationsOf({ rsvps: 19 }), { total: 19, label: "on Meetup" });
  assert.deepEqual(H.registrationsOf({ rsvps: 19, registrations: { meetup: 19, luma: 0, nomeo: 0 } }), { total: 19, label: "on Meetup" });
  assert.deepEqual(H.registrationsOf({ rsvps: 22, registrations: { meetup: 5, luma: 1 } }), { total: 23, label: "on Meetup and Luma" });
});

test("the copied history matches Remote Builders' registrations, read 30 Nov 2026", () => {
  const night = (date) => H.EVENT_HISTORY.nights.find((n) => n.series === "how-i-ai" && n.date === date);
  assert.deepEqual(H.registrationsOf(night("2026-11-25")), { total: 63, label: "on Meetup, Luma, BaliSquad and Nomeo" });
  assert.deepEqual(H.registrationsOf(night("2026-11-17")), { total: 47, label: "on Meetup, Luma and BaliSquad" });
  assert.equal(H.EVENT_HISTORY.nights.filter((n) => n.registrations).length, 13);
});

test("every stored registrations entry is whole counts from the four platforms, Meetup's matching the RSVPs", () => {
  for (const n of H.EVENT_HISTORY.nights.filter((x) => x.registrations)) {
    const r = n.registrations;
    assert.equal(r.meetup, n.rsvps, `${n.date}: Meetup's figure is the night's RSVPs`);
    for (const [p, c] of Object.entries(r)) {
      assert.ok(["meetup", "luma", "balisquad", "nomeo"].includes(p), `${n.date}: ${p}`);
      assert.ok(Number.isInteger(c) && c >= 0, `${n.date} ${p}: ${c}`);
    }
  }
});

test("the history table's last column is Registrations, with the platforms under each number", () => {
  const table = read("src/components/events/HistoryTable.tsx");
  assert.match(table, />Registrations</);
  assert.match(table, /registrationsOf\(/);
  assert.doesNotMatch(table, /RSVPs on Meetup|Meetup RSVPs/);
});

test("the two hubs' table captions say what the registrations add up, and that older nights are Meetup's only", () => {
  for (const page of ["src/app/how-i-build-with-ai/page.tsx", "src/app/drinks-and-dinner/page.tsx"]) {
    const src = read(page);
    assert.match(src, /Registrations add up Meetup, Luma, BaliSquad and Nomeo/, page);
    assert.match(src, /marked "on Meetup" counts Meetup RSVPs only/, page);
    assert.doesNotMatch(src, /so these are Meetup RSVPs only/, page);
  }
});

test("a past night's own page names its registrations, or its RSVPs when Meetup is all there is", () => {
  assert.equal(
    H.registrationsLine({ rsvps: 41, registrations: { meetup: 41, luma: 49, balisquad: 14 } }),
    "104 registrations on Meetup, Luma and BaliSquad. Some people register on more than one platform."
  );
  assert.equal(H.registrationsLine({ rsvps: 19 }), "19 RSVPs on Meetup");
  assert.equal(H.registrationsLine({ rsvps: 19, registrations: { meetup: 19, luma: 0 } }), "19 RSVPs on Meetup");
  assert.equal(H.registrationsLine({ rsvps: 0, registrations: { meetup: 0, luma: 15 } }), "15 registrations on Luma");
  // The overlap note follows Remote Builders' page: only when more than one platform is named.
  assert.equal(
    H.registrationsLine({ rsvps: 5, registrations: { meetup: 5, luma: 1 } }),
    "6 registrations on Meetup and Luma. Some people register on more than one platform."
  );
  assert.doesNotMatch(H.registrationsLine({ rsvps: 19 }), /more than one platform/);
  assert.doesNotMatch(H.registrationsLine({ rsvps: 0, registrations: { meetup: 0, luma: 15 } }), /more than one platform/);
  // This site's page for a night finds the night: same series, Bali date and number.
  const dinner39 = { slug: "bstc-networking-drinks-dinner-canggu-39", title: "Drinks & Dinner #39", date: "2026-11-12", type: "networking" };
  assert.equal(H.nightForEvent(dinner39)?.number, 39);
  assert.equal(H.nightForEvent({ ...dinner39, date: "2026-11-13" }), undefined, "another day");
  assert.equal(H.nightForEvent({ ...dinner39, type: "workshop" }), undefined, "another kind of event");
});
