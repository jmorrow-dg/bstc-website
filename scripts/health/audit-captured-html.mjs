import { auditCapture } from "./public-html-audit.mjs";

const manifest = process.argv[2];
if (!manifest) {
  console.error("Usage: node scripts/health/audit-captured-html.mjs /path/to/manifest.json");
  process.exitCode = 2;
} else {
  const { routes, issues } = auditCapture(manifest);
  console.log(`Audited ${routes} captured public routes`);
  for (const issue of issues) console.error(issue);
  if (issues.length) process.exitCode = 1;
}
