#!/usr/bin/env node
/**
 * Classify a pull request's changed paths into risk tiers 0-3.
 * Prints JSON: { tier, reasons[] }
 *
 *   node scripts/risk-tier.mjs --files README.md tests/foo.test.mjs
 *   node scripts/risk-tier.mjs --pr 123
 *   node scripts/risk-tier.mjs --self-test
 *   node scripts/risk-tier.mjs --shadow-report /tmp/merged50-files.json
 */

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const POLICY_PATH = join(ROOT, ".github/risk-policy.yaml");

export function parsePolicyYaml(text) {
  const policy = {
    version: 1,
    shadow_mode: false,
    default_tier: 2,
    floor_tier: 2,
    floor_paths: [],
    tier_0: [],
    tier_1: [],
    tier_2: [],
    tier_3: [],
  };
  let listKey = null;
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.replace(/\t/g, "  ");
    if (!line.trim() || line.trim().startsWith("#")) continue;
    const listItem = line.match(/^\s+-\s+(.*)$/);
    if (listItem && listKey) {
      policy[listKey].push(unquote(listItem[1].trim()));
      continue;
    }
    const kv = line.match(/^([A-Za-z0-9_]+):\s*(.*)$/);
    if (!kv) {
      throw new Error(`Cannot parse policy line: ${rawLine}`);
    }
    const [, key, value] = kv;
    if (value === "") {
      if (!(key in policy) || !Array.isArray(policy[key])) {
        throw new Error(`Unknown list key: ${key}`);
      }
      listKey = key;
      continue;
    }
    listKey = null;
    if (value === "true") policy[key] = true;
    else if (value === "false") policy[key] = false;
    else if (/^-?\d+$/.test(value)) policy[key] = Number(value);
    else policy[key] = unquote(value);
  }
  return policy;
}

function unquote(value) {
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    return value.slice(1, -1);
  }
  return value;
}

export function loadPolicy(path = POLICY_PATH) {
  return parsePolicyYaml(readFileSync(path, "utf8"));
}

export function globToRegExp(pattern) {
  let source = "^";
  for (let i = 0; i < pattern.length; i += 1) {
    const char = pattern[i];
    if (char === "*" && pattern[i + 1] === "*") {
      const after = pattern[i + 2];
      if (after === "/") {
        source += "(?:.*/)?";
        i += 2;
      } else {
        source += ".*";
        i += 1;
      }
    } else if (char === "*") {
      source += "[^/]*";
    } else if (char === "?") {
      source += "[^/]";
    } else if ("+.^${}()|[]\\".includes(char)) {
      source += `\\${char}`;
    } else {
      source += char;
    }
  }
  source += "$";
  return new RegExp(source);
}

export function pathMatches(path, pattern) {
  const normalised = path.replace(/^\.\//, "");
  return globToRegExp(pattern).test(normalised);
}

function matchingTier(path, patterns) {
  return patterns.some((pattern) => pathMatches(path, pattern));
}

export function classifyPath(path, policy) {
  const reasons = [];
  const matched = [];
  if (matchingTier(path, policy.tier_0)) matched.push(0);
  if (matchingTier(path, policy.tier_1)) matched.push(1);
  if (matchingTier(path, policy.tier_2)) matched.push(2);
  if (matchingTier(path, policy.tier_3)) matched.push(3);

  let tier;
  if (matched.length) {
    tier = Math.max(...matched);
    reasons.push(`${path}: listed as Tier ${tier}`);
  } else {
    tier = policy.default_tier;
    reasons.push(`${path}: unlisted path defaults to Tier ${policy.default_tier}`);
  }

  if (matchingTier(path, policy.floor_paths) && tier < policy.floor_tier) {
    reasons.push(
      `${path}: floor path raises tier from ${tier} to ${policy.floor_tier}`
    );
    tier = policy.floor_tier;
  }

  return { tier, reasons };
}

export function classifyFiles(files, policy) {
  if (!files.length) {
    return {
      tier: policy.default_tier,
      reasons: ["no changed files; defaulting to Tier 2"],
    };
  }
  let tier = 0;
  const reasons = [];
  for (const file of files) {
    const result = classifyPath(file, policy);
    reasons.push(...result.reasons);
    if (result.tier > tier) tier = result.tier;
  }
  reasons.unshift(`PR tier ${tier} is the highest tier of any changed path`);
  return { tier, reasons };
}

async function githubJson(url, token) {
  const response = await fetch(url, {
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "bstc-risk-tier",
    },
  });
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`GitHub API ${response.status} for ${url}: ${body}`);
  }
  return { data: await response.json(), link: response.headers.get("link") };
}

export async function filesForPull(repo, number, token) {
  const files = [];
  let url = `https://api.github.com/repos/${repo}/pulls/${number}/files?per_page=100`;
  while (url) {
    const { data, link } = await githubJson(url, token);
    for (const file of data) files.push(file.filename);
    const next = link && link.split(",").find((part) => part.includes('rel="next"'));
    url = next ? next.split(";")[0].trim().slice(1, -1) : null;
  }
  return files;
}

function parseArgs(argv) {
  const args = { files: [], pr: null, selfTest: false, shadowReport: null };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--files") {
      while (argv[i + 1] && !argv[i + 1].startsWith("--")) {
        args.files.push(argv[++i]);
      }
    } else if (arg === "--pr") args.pr = Number(argv[++i]);
    else if (arg === "--self-test") args.selfTest = true;
    else if (arg === "--shadow-report") args.shadowReport = argv[++i];
  }
  return args;
}

function selfTest() {
  const policy = loadPolicy();
  const cases = [
    {
      name: "docs-only is Tier 0",
      files: ["README.md"],
      tier: 0,
    },
    {
      name: "unit tests are Tier 0",
      files: ["tests/past-events-truth.test.mjs"],
      tier: 0,
    },
    {
      name: "AEO metadata is Tier 1",
      files: ["src/lib/seo.ts"],
      tier: 1,
    },
    {
      name: "unlisted path is Tier 2",
      files: ["mystery/unlisted-file.txt"],
      tier: 2,
    },
    {
      name: "docs plus supabase migrations is Tier 2",
      files: ["README.md", "supabase/migrations/20261222_init.sql"],
      tier: 2,
    },
    {
      name: "editing risk-policy.yaml is at least Tier 2",
      files: [".github/risk-policy.yaml"],
      minTier: 2,
    },
    {
      name: "homepage H1 path is Tier 2",
      files: ["src/app/page.tsx"],
      tier: 2,
    },
    {
      name: "privacy legal page is Tier 3",
      files: ["src/app/privacy/page.tsx"],
      tier: 3,
    },
    {
      name: "highest tier wins",
      files: ["README.md", "src/app/privacy/page.tsx"],
      tier: 3,
    },
  ];

  let failed = 0;
  for (const testCase of cases) {
    const result = classifyFiles(testCase.files, policy);
    const pass =
      testCase.minTier != null
        ? result.tier >= testCase.minTier
        : result.tier === testCase.tier;
    console.log(
      `${pass ? "PASS" : "FAIL"} ${testCase.name}: got Tier ${result.tier}`
    );
    if (!pass) failed += 1;
  }
  if (failed) {
    console.error(`${failed} self-test(s) failed`);
    process.exit(1);
  }
  console.log(`All ${cases.length} self-tests passed`);
}

function shadowReport(path, policy) {
  const pulls = JSON.parse(readFileSync(path, "utf8"));
  const counts = { 0: 0, 1: 0, 2: 0, 3: 0 };
  const rows = [];
  for (const pull of pulls) {
    const result = classifyFiles(pull.files, policy);
    counts[result.tier] += 1;
    rows.push({
      number: pull.number,
      title: pull.title,
      merged_at: pull.merged_at,
      files: pull.files.length,
      tier: result.tier,
      reasons: result.reasons,
    });
  }
  return { counts, rows, total: pulls.length };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const policy = loadPolicy();

  if (args.selfTest) {
    selfTest();
    return;
  }

  if (args.shadowReport) {
    const report = shadowReport(args.shadowReport, policy);
    console.log(JSON.stringify(report, null, 2));
    return;
  }

  let files = args.files;
  if (args.pr) {
    const repo = process.env.GITHUB_REPOSITORY;
    const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
    if (!repo || !token) {
      console.error("Need GITHUB_REPOSITORY and GITHUB_TOKEN to read a PR.");
      process.exit(2);
    }
    files = await filesForPull(repo, args.pr, token);
  }

  if (!files.length && !args.pr) {
    console.error("Provide --files, --pr, --self-test, or --shadow-report.");
    process.exit(2);
  }

  const result = classifyFiles(files, policy);
  console.log(JSON.stringify(result, null, 2));
}

const isDirect = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isDirect) {
  main().catch((error) => {
    console.error(error.message || error);
    process.exit(1);
  });
}
