import { readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const root = resolve(import.meta.dirname, "../..");
const reports = join(root, "docs/aeo/measure");
const approvedMemberStat = "2,850+ members on Meetup from 100+ countries (28 Nov 2026)";
const memberCount = /\b\d[\d,]*\+?\s+(?:Meetup\s+)?(?:members?|founders?|builders?)\b/gi;
const otherLargeCount = /\b\d{1,3},\d{3}\+(?!\d)/g;
const januaryDate = String.raw`(?:January\s+2027|\b\d{1,2}\s+January\s+2027|\b2027-01-\d{2})`;
const upcomingJanuary = new RegExp(
  String.raw`(?:\b(?:next|upcoming|confirmed|scheduled)\b[^.!?\n]{0,100}${januaryDate}|${januaryDate}[^.!?\n]{0,100}\b(?:next|upcoming|confirmed|scheduled)\b)`,
  "i",
);
const historicalContext = /\b(?:cancelled|canceled|no|not|never|wrong|incorrect|stale|retired|historical|formerly)\b/i;

export function auditReportText(source) {
  const findings = [];
  source.split("\n").forEach((line, index) => {
    const withoutApprovedStat = line.replaceAll(approvedMemberStat, "");
    if (memberCount.test(withoutApprovedStat) || otherLargeCount.test(withoutApprovedStat)) {
      findings.push({ line: index + 1, kind: "unapproved member figure" });
    }
    memberCount.lastIndex = 0;
    otherLargeCount.lastIndex = 0;
    if (upcomingJanuary.test(line) && !historicalContext.test(line)) {
      findings.push({ line: index + 1, kind: "January 2027 presented as upcoming" });
    }
  });
  return findings;
}

export function auditCurrentReports(directory = reports) {
  return readdirSync(directory)
    .filter((name) => /^(?:v4-10h|v6)-.*\.md$/.test(name))
    .flatMap((name) => auditReportText(readFileSync(join(directory, name), "utf8"))
      .map((finding) => ({ file: name, ...finding })));
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const findings = auditCurrentReports();
  for (const finding of findings) {
    console.error(`${finding.file}:${finding.line}: ${finding.kind}`);
  }
  if (findings.length) process.exitCode = 1;
  else console.log("Current measurement reports: no unapproved member figure or upcoming January date found.");
}
