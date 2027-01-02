// Run with: npm test
// Homepage upcoming board: the soonest four upcoming events, from content/events, rolling
// forward on the Bali calendar date. These pin "now" to two dates so a past night can never
// lead the board, and the board needs no edit when an edition passes.
// Uses Node's built-in TypeScript stripping to load the real event-status.ts and fixtures.ts,
// and reads frontmatter directly, so it needs no installed packages.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { registerHooks } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

// fixtures.ts imports extensionless TypeScript helpers. Its Going helper also
// reaches event-history.json, which Node 24 requires an import attribute for.
// Serve that local fixture as an ES module so this test can load the same code
// without changing production imports.
registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith(".") && !path.extname(specifier) && context.parentURL?.endsWith(".ts")) {
      return next(`${specifier}.ts`, context);
    }
    return next(specifier, context);
  },
  load(url, context, next) {
    if (url.endsWith("/src/data/event-history.json")) {
      return { format: "module", shortCircuit: true, source: `export default ${fs.readFileSync(fileURLToPath(url), "utf8")};` };
    }
    return next(url, context);
  },
});

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { getEventState } = await import(pathToFileURL(path.join(root, "src/lib/event-status.ts")).href);
const { toFixture, fixtureLabel } = await import(pathToFileURL(path.join(root, "src/lib/fixtures.ts")).href);

// Top-level scalar keys only, which is all the board reads.
function frontmatter(text) {
  const block = /^---\n([\s\S]*?)\n---/.exec(text)?.[1] ?? "";
  const data = {};
  for (const line of block.split("\n")) {
    const m = /^([A-Za-z][\w]*):\s*(.*)$/.exec(line);
    if (!m) continue;
    let value = m[2].replace(/\s+#.*$/, "").trim();
    // Keep endTime so the board can close a night at its verified finish.
    if (/^(["']).*\1$/.test(value)) value = value.slice(1, -1);
    data[m[1]] = value;
  }
  return data;
}

const dir = path.join(root, "content/events");
const events = fs
  .readdirSync(dir)
  .filter((f) => f.endsWith(".md"))
  .map((f) => ({ frontmatter: frontmatter(fs.readFileSync(path.join(dir, f), "utf8")) }));

// Same steps as src/app/page.tsx: getUpcomingEvents (content.ts), then toFixture, then four.
function board(now) {
  return events
    .filter((e) => getEventState(e.frontmatter, now) === "upcoming")
    .sort((a, b) => new Date(a.frontmatter.date).getTime() - new Date(b.frontmatter.date).getTime())
    .map(toFixture)
    .filter(Boolean)
    .slice(0, 4);
}

// 9am Bali time (UTC+8) on the given date.
const baliMorning = (date) => new Date(`${date}T09:00:00+08:00`);

test("21 Nov 2026: Edition 21 leads, then Editions 22 and 23, then dinner #40", () => {
  const rows = board(baliMorning("2026-11-21"));
  assert.deepEqual(
    rows.map((f) => f.slug),
    ["how-i-ai-edition-21", "how-i-ai-edition-22", "how-i-ai-edition-23", "networking-drinks-dinner-canggu-40"],
  );
  assert.equal(rows[0].longDate, "Wednesday 25 November");
  assert.equal(fixtureLabel(rows[0]), "How I AI, edition 21.");
  assert.equal(rows[3].longDate, "Thursday 10 December");
});

test("26 Nov 2026: Edition 21 has left and the board rolls forward to Edition 24", () => {
  const rows = board(baliMorning("2026-11-26"));
  assert.deepEqual(
    rows.map((f) => f.slug),
    ["how-i-ai-edition-22", "how-i-ai-edition-23", "networking-drinks-dinner-canggu-40", "how-i-ai-edition-24"],
  );
  assert.equal(rows[0].longDate, "Wednesday 2 December");
});

test("an edition stays on the board until its verified finish time, then leaves", () => {
  // Edition 21 finishes at 21:00 Bali time on 25 Nov.
  assert.equal(board(new Date("2026-11-25T20:59:00+08:00"))[0].slug, "how-i-ai-edition-21");
  assert.equal(board(new Date("2026-11-25T21:00:00+08:00"))[0].slug, "how-i-ai-edition-22");
  // 12:30am Bali time on 26 Nov is still 25 Nov in UTC; Bali's date wins.
  assert.equal(board(new Date("2026-11-26T00:30:00+08:00"))[0].slug, "how-i-ai-edition-22");
});

test("the board is soonest first, at most four rows, and never shows a past date", () => {
  for (const day of ["2026-11-21", "2026-11-26", "2026-12-10", "2026-12-11"]) {
    const rows = board(baliMorning(day));
    assert.ok(rows.length > 0 && rows.length <= 4, `${day}: ${rows.length} rows`);
    const dates = rows.map((f) => f.isoStart.slice(0, 10));
    assert.deepEqual(dates, [...dates].sort(), `${day}: not soonest first`);
    for (const d of dates) assert.ok(d >= day, `${day}: shows ${d}`);
  }
});

test("the January 2027 break points to Edition 29, then rolls forward after it", () => {
  const before = board(baliMorning("2026-12-23"));
  assert.deepEqual(
    before.map((f) => f.slug),
    [
      "how-i-ai-edition-29",
      "how-i-ai-edition-30",
      "networking-drinks-dinner-canggu-42",
      "how-i-ai-edition-31",
    ],
  );
  assert.equal(before[0].longDate, "Wednesday 3 February");
  assert.equal(board(baliMorning("2027-02-04"))[0].slug, "how-i-ai-edition-30");
});

test("on 30 Dec 2026 and through January 2027, no January edition appears on the board", () => {
  for (const day of ["2026-12-30", "2027-01-06", "2027-01-14", "2027-01-31"]) {
    const rows = board(baliMorning(day));
    assert.equal(rows[0].slug, "how-i-ai-edition-29", `${day}: expected Edition 29 first`);
    assert.equal(rows[0].isoStart.slice(0, 10), "2027-02-03");
    assert.equal(rows[2].slug, "networking-drinks-dinner-canggu-42");
    assert.equal(rows[2].isoStart.slice(0, 10), "2027-02-11");
    for (const r of rows) {
      assert.ok(!r.isoStart.startsWith("2027-01-"), `${day}: unexpected January date ${r.isoStart}`);
    }
  }
});

test("Edition 29 stays first on 1 Feb and 3 Feb until 21:00 WITA, then rolls to Edition 30", () => {
  assert.equal(board(baliMorning("2027-02-01"))[0].slug, "how-i-ai-edition-29");
  assert.equal(board(new Date("2027-02-03T18:00:00+08:00"))[0].slug, "how-i-ai-edition-29");
  assert.equal(board(new Date("2027-02-03T20:59:00+08:00"))[0].slug, "how-i-ai-edition-29");
  const after = board(new Date("2027-02-03T21:00:00+08:00"));
  assert.equal(after[0].slug, "how-i-ai-edition-30");
  assert.equal(after[1].slug, "networking-drinks-dinner-canggu-42");
});
