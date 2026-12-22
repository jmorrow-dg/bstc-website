import { test } from "node:test";
import assert from "node:assert/strict";
import { evaluateWipCap, laneForBranch, loadConfig } from "./wip-cap.mjs";

const config = loadConfig();

test("homepage branches map to BSTC-4", () => {
  assert.equal(laneForBranch("aeo/homepage-gap-2026-12-22", config.lanes).id, "BSTC-4");
});

test("events-blog branches map to BSTC-3, not BSTC-4", () => {
  assert.equal(laneForBranch("aeo/events-blog-gaps-2026-12-22", config.lanes).id, "BSTC-3");
});

test("three open PRs stay within the cap", () => {
  const result = evaluateWipCap({
    current: { number: 3, head: "measure/site-health-c", labels: [] },
    openPulls: [
      { number: 1, head: "measure/site-health-a" },
      { number: 2, head: "measure/site-health-b" },
      { number: 3, head: "measure/site-health-c" },
    ],
    config,
  });
  assert.equal(result.ok, true);
  assert.equal(result.count, 3);
});

test("a fourth PR from the same lane fails", () => {
  const result = evaluateWipCap({
    current: { number: 4, head: "measure/site-health-d", labels: [] },
    openPulls: [
      { number: 1, head: "measure/site-health-a" },
      { number: 2, head: "measure/site-health-b" },
      { number: 3, head: "measure/site-health-c" },
      { number: 4, head: "measure/site-health-d" },
    ],
    config,
  });
  assert.equal(result.ok, false);
  assert.match(result.message, /WIP cap exceeded/);
});

test("override-wip lets a fourth PR pass", () => {
  const result = evaluateWipCap({
    current: { number: 4, head: "measure/site-health-d", labels: ["override-wip"] },
    openPulls: [
      { number: 1, head: "measure/site-health-a" },
      { number: 2, head: "measure/site-health-b" },
      { number: 3, head: "measure/site-health-c" },
      { number: 4, head: "measure/site-health-d" },
    ],
    config,
  });
  assert.equal(result.ok, true);
  assert.equal(result.overridden, true);
});
