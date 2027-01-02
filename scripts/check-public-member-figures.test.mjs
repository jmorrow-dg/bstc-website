import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { isArchivedPost, problemsIn, routeFromFile, staleFigures } from "./check-public-member-figures.mjs";

const script = fileURLToPath(new URL("./check-public-member-figures.mjs", import.meta.url));

test("flags retired member figures and leaves the current figure and prices", () => {
  assert.deepEqual(staleFigures("it connects 2,700+ funded founders"), ["2,700+"]);
  assert.deepEqual(staleFigures("2,700 members"), ["2,700"]);
  assert.deepEqual(staleFigures("2700+ members"), ["2700+"]);
  assert.deepEqual(staleFigures("2,500+ members. 50+ events hosted."), ["2,500+"]);
  assert.deepEqual(staleFigures("2,500 members"), ["2,500"]);
  assert.deepEqual(staleFigures("2,734 on 27 Oct 2026"), ["2,734"]);
  assert.deepEqual(staleFigures("2&#44;700+ funded founders"), ["2,700+"]);
  assert.deepEqual(staleFigures("Built in Bali with 2,850+ members (Meetup, 28 Nov 2026)."), []);
  assert.deepEqual(staleFigures("extra credits capped at $2,500 a month"), []);
  assert.deepEqual(staleFigures("up to $2,500 for Model APIs"), []);
  assert.deepEqual(staleFigures("12,700 people attended"), []);
});

test("skips archived posts and still checks the blog index", () => {
  assert.equal(isArchivedPost("/blog/what-is-bstc"), true);
  assert.equal(isArchivedPost("/blog"), false);
  assert.equal(isArchivedPost("/about"), false);
  assert.deepEqual(problemsIn("/blog/what-is-bstc", "2,700+ members (Meetup, 25 Oct 2026)."), []);
  assert.deepEqual(problemsIn("/blog", "2,700+ founders, engineers, and VCs"), ["2,700+"]);
  assert.deepEqual(problemsIn("/", "<script>{\"answer\":\"2,700+ funded founders\"}</script>"), ["2,700+"]);
  assert.deepEqual(problemsIn("/perks", "capped at $2,500 a month, plus $2,500 for APIs"), []);
  assert.deepEqual(problemsIn("/about", "2025 2,500+ members."), ["2,500+"]);
});

test("maps saved files to routes and the command fails only outside archived posts", () => {
  const dir = mkdtempSync(join(tmpdir(), "bstc-figures-"));
  try {
    writeFileSync(join(dir, "index.html"), "<p>2,850+ members (Meetup, 28 Nov 2026).</p>");
    mkdirSync(join(dir, "blog"));
    writeFileSync(join(dir, "blog", "what-is-bstc.html"), "<p>2,700+ members (Meetup, 25 Oct 2026).</p>");
    writeFileSync(join(dir, "perks.html"), "<p>capped at $2,500 a month.</p>");
    assert.equal(routeFromFile(dir, join(dir, "index.html")), "/");
    assert.equal(routeFromFile(dir, join(dir, "blog", "what-is-bstc.html")), "/blog/what-is-bstc");
    assert.equal(routeFromFile(dir, join(dir, "perks.html")), "/perks");

    const ok = spawnSync(process.execPath, [script, dir], { encoding: "utf8" });
    assert.equal(ok.status, 0, ok.stderr);
    assert.match(ok.stdout, /3 files/);

    writeFileSync(join(dir, "index.html"), "<p>2,700+ funded founders</p>");
    const bad = spawnSync(process.execPath, [script, dir], { encoding: "utf8" });
    assert.equal(bad.status, 1);
    assert.match(bad.stderr, /\/: 2,700\+/);
    assert.doesNotMatch(bad.stderr, /what-is-bstc/);

    const usage = spawnSync(process.execPath, [script], { encoding: "utf8" });
    assert.equal(usage.status, 2);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
