import { test } from "node:test";
import assert from "node:assert/strict";
import { decideAutoMerge } from "./tier0-automerge.mjs";
import { parseVerdictObject } from "./review-verdict.mjs";

const sha = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";
const verdict = {
  approved: true,
  risk_tier: 0,
  head_sha: sha,
  blockers: [],
};
const green = [{ name: "CI", status: "completed", conclusion: "success" }];

test("AUTO_MERGE_ENABLED off does not enable auto-merge", () => {
  const result = decideAutoMerge({
    autoMergeEnabled: false,
    draft: false,
    fork: false,
    tier: 0,
    headSha: sha,
    verdict,
    checks: green,
  });
  assert.equal(result.enable, false);
});

test("a skipped required check does not enable auto-merge", () => {
  const result = decideAutoMerge({
    autoMergeEnabled: true,
    draft: false,
    fork: false,
    tier: 0,
    headSha: sha,
    verdict,
    checks: [{ name: "CI", status: "completed", conclusion: "skipped" }],
  });
  assert.equal(result.enable, false);
});

test("a stale verdict SHA does not enable auto-merge", () => {
  const result = decideAutoMerge({
    autoMergeEnabled: true,
    draft: false,
    fork: false,
    tier: 0,
    headSha: sha,
    verdict: { ...verdict, head_sha: "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb" },
    checks: green,
  });
  assert.equal(result.enable, false);
});

test("Tiers 1, 2 and 3 never enable auto-merge", () => {
  for (const tier of [1, 2, 3]) {
    const result = decideAutoMerge({
      autoMergeEnabled: true,
      draft: false,
      fork: false,
      tier,
      headSha: sha,
      verdict: { ...verdict, risk_tier: tier },
      checks: green,
    });
    assert.equal(result.enable, false);
  }
});

test("approved true with blockers is an invalid verdict", () => {
  const parsed = parseVerdictObject({
    approved: true,
    risk_tier: 0,
    head_sha: sha,
    blockers: ["no"],
  });
  assert.equal(parsed.ok, false);
});
