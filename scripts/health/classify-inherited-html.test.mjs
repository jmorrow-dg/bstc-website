import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { classifyInheritedHtmlIssues } from "./classify-inherited-html.mjs";

const snapshot = JSON.parse(readFileSync(new URL("./inherited-html-issues-2026-12-23.json", import.meta.url), "utf8"));

test("dated snapshot contains only the documented FAQ and breadcrumb findings", () => {
  assert.equal(snapshot.head, "203fa368290b4dd9a2849aaf93e3b621450008a3");
  assert.equal(snapshot.issues.length, 167);
  assert.equal(snapshot.issues.filter(issue => issue.includes("FAQPage answer absent")).length, 31);
  assert.equal(snapshot.issues.filter(issue => issue.includes("BreadcrumbList")).length, 136);
  assert.equal(new Set(snapshot.issues).size, snapshot.issues.length);
});

test("only exact inherited issues are marked expected and new duplicates fail classification", () => {
  const recorded = ["/faq: FAQPage answer absent from visible text: old answer", "/blog/x: 2 BreadcrumbList blocks"];
  const issues = [recorded[0], recorded[0], recorded[1], "/faq: FAQPage answer absent from visible text: changed answer"];
  const result = classifyInheritedHtmlIssues(issues, recorded);
  assert.deepEqual(result.inherited, recorded);
  assert.deepEqual(result.newIssues, [recorded[0], issues[3]]);
  assert.deepEqual(classifyInheritedHtmlIssues([recorded[1]], recorded), { inherited: [recorded[1]], newIssues: [] });
});
