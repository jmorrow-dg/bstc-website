import { auditCapture } from "./public-html-audit.mjs";
import { readFileSync } from "node:fs";
import { classifyInheritedHtmlIssues } from "./classify-inherited-html.mjs";

const manifest = process.argv[2];
if (!manifest) {
  console.error("Usage: node scripts/health/audit-captured-html.mjs /path/to/manifest.json");
  process.exitCode = 2;
} else {
  const { routes, issues } = auditCapture(manifest);
  const snapshot = JSON.parse(readFileSync(new URL("./inherited-html-issues-2026-12-23.json", import.meta.url), "utf8"));
  const { inherited, newIssues } = classifyInheritedHtmlIssues(issues, snapshot.issues);
  console.log(`Audited ${routes} captured public routes`);
  console.log(`Known inherited FAQ and breadcrumb findings from ${snapshot.capturedAt}: ${inherited.length}`);
  console.log(`New or other findings: ${newIssues.length}`);
  for (const issue of newIssues) console.error(`NEW: ${issue}`);
  if (inherited.length) console.error(`INHERITED RELEASE FAILURES: ${inherited.length}; exact issues are recorded in the dated snapshot`);
  // Inherited owner findings still fail the rendered release gate.
  if (issues.length) process.exitCode = 1;
}
