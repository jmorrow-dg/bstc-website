#!/usr/bin/env node
/**
 * Parse a reviewer JSON verdict for auto-merge.
 * Required fields: approved, risk_tier, head_sha, blockers[]
 *
 *   node scripts/review-verdict.mjs --self-test
 */

const JSON_FENCE = /```json\s*([\s\S]*?)```/gi;
const SHA_RE = /^[0-9a-f]{40}$/i;

export function extractJsonBlocks(text) {
  if (!text) return [];
  const blocks = [];
  for (const match of text.matchAll(JSON_FENCE)) {
    blocks.push(match[1].trim());
  }
  const trimmed = text.trim();
  if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
    blocks.push(trimmed);
  }
  return blocks;
}

export function parseVerdictObject(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return { ok: false, reason: "verdict is not a JSON object" };
  }
  if (typeof value.approved !== "boolean") {
    return { ok: false, reason: "approved must be a boolean" };
  }
  if (![0, 1, 2, 3].includes(value.risk_tier)) {
    return { ok: false, reason: "risk_tier must be 0, 1, 2 or 3" };
  }
  if (typeof value.head_sha !== "string" || !SHA_RE.test(value.head_sha)) {
    return { ok: false, reason: "head_sha must be a 40-character hex SHA" };
  }
  if (!Array.isArray(value.blockers) || value.blockers.some((item) => typeof item !== "string")) {
    return { ok: false, reason: "blockers must be an array of strings" };
  }
  if (value.approved && value.blockers.length) {
    return { ok: false, reason: "approved true with non-empty blockers is invalid" };
  }
  if (value.schema && value.schema !== "dg.review.v1") {
    return { ok: false, reason: `unknown schema ${value.schema}` };
  }
  return {
    ok: true,
    verdict: {
      approved: value.approved,
      risk_tier: value.risk_tier,
      head_sha: value.head_sha.toLowerCase(),
      blockers: value.blockers,
    },
  };
}

export function parseVerdictText(text) {
  const blocks = extractJsonBlocks(text);
  if (!blocks.length) {
    return { ok: false, reason: "no JSON verdict found" };
  }
  let lastError = "no JSON verdict found";
  for (const block of blocks) {
    try {
      const parsed = parseVerdictObject(JSON.parse(block));
      if (parsed.ok) return parsed;
      lastError = parsed.reason;
    } catch {
      lastError = "JSON verdict did not parse";
    }
  }
  return { ok: false, reason: lastError };
}

export function verdictMatchesHead(verdict, headSha) {
  return Boolean(verdict && headSha && verdict.head_sha === headSha.toLowerCase());
}

function selfTest() {
  const sha = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";
  const good = parseVerdictText(
    'REVIEW\n```json\n{"approved":true,"risk_tier":0,"head_sha":"' +
      sha +
      '","blockers":[]}\n```\n'
  );
  const stale = parseVerdictObject({
    approved: true,
    risk_tier: 0,
    head_sha: "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
    blockers: [],
  });
  const blocked = parseVerdictObject({
    approved: true,
    risk_tier: 0,
    head_sha: sha,
    blockers: ["needs work"],
  });
  const cases = [
    ["valid fenced verdict", good.ok === true],
    ["stale SHA still parses", stale.ok === true && !verdictMatchesHead(stale.verdict, sha)],
    ["approved with blockers is invalid", blocked.ok === false],
  ];
  let failed = 0;
  for (const [name, pass] of cases) {
    console.log(`${pass ? "PASS" : "FAIL"} ${name}`);
    if (!pass) failed += 1;
  }
  if (failed) process.exit(1);
  console.log(`All ${cases.length} self-tests passed`);
}

const isDirect = process.argv[1] && process.argv[1].endsWith("review-verdict.mjs");
if (isDirect && process.argv.includes("--self-test")) {
  selfTest();
}
