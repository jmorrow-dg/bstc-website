import { test } from "node:test";
import assert from "node:assert/strict";
import { classifyFiles, loadPolicy } from "./risk-tier.mjs";

const policy = loadPolicy();

test("docs-only classifies as Tier 0", () => {
  assert.equal(classifyFiles(["README.md"], policy).tier, 0);
});

test("AEO metadata classifies as Tier 1", () => {
  assert.equal(classifyFiles(["src/lib/seo.ts"], policy).tier, 1);
});

test("an unlisted path defaults to Tier 2", () => {
  assert.equal(classifyFiles(["mystery/unlisted-file.txt"], policy).tier, 2);
});

test("a Tier 0 docs change that also touches supabase/migrations is Tier 2", () => {
  const result = classifyFiles(
    ["README.md", "supabase/migrations/20261222_init.sql"],
    policy
  );
  assert.equal(result.tier, 2);
});

test("editing risk-policy.yaml is Tier 2 or higher", () => {
  assert.ok(classifyFiles([".github/risk-policy.yaml"], policy).tier >= 2);
});

test("privacy copy is Tier 3", () => {
  assert.equal(classifyFiles(["src/app/privacy/page.tsx"], policy).tier, 3);
});

test("the highest path tier wins", () => {
  assert.equal(
    classifyFiles(["README.md", "src/lib/seo.ts", "src/app/page.tsx"], policy).tier,
    2
  );
});
