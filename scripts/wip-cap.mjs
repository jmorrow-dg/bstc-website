#!/usr/bin/env node
/**
 * WIP cap: at most 3 open pull requests per lane, identified by branch prefix.
 * Used by .github/workflows/wip-cap.yml. Local fixture mode needs no network.
 *
 *   node scripts/wip-cap.mjs --self-test
 *   node scripts/wip-cap.mjs --fixture scripts/fixtures/wip-cap/fourth-pr.json
 *   node scripts/wip-cap.mjs --pr 123
 */

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const CONFIG_PATH = join(ROOT, ".github/wip-cap.json");

export function loadConfig(path = CONFIG_PATH) {
  return JSON.parse(readFileSync(path, "utf8"));
}

export function laneForBranch(branch, lanes) {
  let best = null;
  let bestLen = -1;
  for (const lane of lanes) {
    for (const prefix of lane.prefixes) {
      if (branch.startsWith(prefix) && prefix.length > bestLen) {
        best = { id: lane.id, prefix };
        bestLen = prefix.length;
      }
    }
  }
  return best;
}

export function evaluateWipCap({
  current,
  openPulls,
  config,
}) {
  const cap = config.cap ?? 3;
  const override = config.override_label ?? "override-wip";
  const labels = (current.labels ?? []).map((label) =>
    typeof label === "string" ? label : label.name
  );
  const lane = laneForBranch(current.head, config.lanes);

  if (!lane) {
    return {
      ok: true,
      skipped: true,
      lane: null,
      count: 0,
      cap,
      message: `Branch ${current.head} matches no lane prefix; WIP cap does not apply.`,
    };
  }

  const sameLane = openPulls.filter((pr) => {
    const other = laneForBranch(pr.head, config.lanes);
    return other && other.id === lane.id;
  });

  const numbers = sameLane.map((pr) => pr.number).sort((a, b) => a - b);
  const count = sameLane.length;
  const listed = numbers.map((n) => `#${n}`).join(", ");

  if (count <= cap) {
    return {
      ok: true,
      skipped: false,
      lane: lane.id,
      prefix: lane.prefix,
      count,
      cap,
      pulls: numbers,
      message: `Lane ${lane.id} (${lane.prefix}) has ${count} open PR(s): ${listed || "none"}. Cap is ${cap}.`,
    };
  }

  if (labels.includes(override)) {
    return {
      ok: true,
      skipped: false,
      overridden: true,
      lane: lane.id,
      prefix: lane.prefix,
      count,
      cap,
      pulls: numbers,
      message: `Lane ${lane.id} (${lane.prefix}) has ${count} open PR(s) (${listed}), over the cap of ${cap}, but ${override} is present.`,
    };
  }

  return {
    ok: false,
    skipped: false,
    lane: lane.id,
    prefix: lane.prefix,
    count,
    cap,
    pulls: numbers,
    message: `WIP cap exceeded: lane ${lane.id} (${lane.prefix}) already has ${count} open PRs (${listed}). Cap is ${cap}. Land or close one first, or ask Josh to add the ${override} label.`,
  };
}

async function githubJson(url, token) {
  const response = await fetch(url, {
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "bstc-wip-cap",
    },
  });
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`GitHub API ${response.status} for ${url}: ${body}`);
  }
  return { data: await response.json(), link: response.headers.get("link") };
}

async function listOpenPulls(repo, token) {
  const pulls = [];
  let url = `https://api.github.com/repos/${repo}/pulls?state=open&per_page=100`;
  while (url) {
    const { data, link } = await githubJson(url, token);
    for (const pr of data) {
      pulls.push({
        number: pr.number,
        head: pr.head.ref,
        labels: pr.labels,
        draft: pr.draft,
      });
    }
    const next = link && link.split(",").find((part) => part.includes('rel="next"'));
    url = next ? next.split(";")[0].trim().slice(1, -1) : null;
  }
  return pulls;
}

async function getPull(repo, number, token) {
  const { data } = await githubJson(
    `https://api.github.com/repos/${repo}/pulls/${number}`,
    token
  );
  return {
    number: data.number,
    head: data.head.ref,
    labels: data.labels,
    draft: data.draft,
  };
}

function parseArgs(argv) {
  const args = { selfTest: false, fixture: null, pr: null };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--self-test") args.selfTest = true;
    else if (arg === "--fixture") args.fixture = argv[++i];
    else if (arg === "--pr") args.pr = Number(argv[++i]);
  }
  return args;
}

function runFixture(path) {
  const fixture = JSON.parse(readFileSync(path, "utf8"));
  const config = fixture.config ?? loadConfig();
  return evaluateWipCap({
    current: fixture.current,
    openPulls: fixture.openPulls,
    config,
  });
}

function selfTest() {
  const config = loadConfig();
  const cases = [
    {
      name: "lane with 2 open PRs passes",
      current: { number: 2, head: "aeo/homepage-b", labels: [] },
      openPulls: [
        { number: 1, head: "aeo/homepage-a" },
        { number: 2, head: "aeo/homepage-b" },
      ],
      expectOk: true,
    },
    {
      name: "lane with 3 open PRs passes",
      current: { number: 3, head: "aeo/homepage-c", labels: [] },
      openPulls: [
        { number: 1, head: "aeo/homepage-a" },
        { number: 2, head: "aeo/homepage-b" },
        { number: 3, head: "aeo/homepage-c" },
      ],
      expectOk: true,
    },
    {
      name: "fourth PR from the same lane fails",
      current: { number: 4, head: "aeo/homepage-d", labels: [] },
      openPulls: [
        { number: 1, head: "aeo/homepage-a" },
        { number: 2, head: "aeo/homepage-b" },
        { number: 3, head: "aeo/homepage-c" },
        { number: 4, head: "aeo/homepage-d" },
      ],
      expectOk: false,
    },
    {
      name: "fourth PR passes with override-wip",
      current: {
        number: 4,
        head: "aeo/homepage-d",
        labels: ["override-wip"],
      },
      openPulls: [
        { number: 1, head: "aeo/homepage-a" },
        { number: 2, head: "aeo/homepage-b" },
        { number: 3, head: "aeo/homepage-c" },
        { number: 4, head: "aeo/homepage-d" },
      ],
      expectOk: true,
    },
    {
      name: "other homepage prefix is a different lane",
      current: { number: 10, head: "aeo/events-blog-x", labels: [] },
      openPulls: [
        { number: 1, head: "aeo/homepage-a" },
        { number: 2, head: "aeo/homepage-b" },
        { number: 3, head: "aeo/homepage-c" },
        { number: 10, head: "aeo/events-blog-x" },
      ],
      expectOk: true,
    },
    {
      name: "unprefixed branch is skipped",
      current: { number: 20, head: "cursor/example", labels: [] },
      openPulls: [{ number: 20, head: "cursor/example" }],
      expectOk: true,
    },
  ];

  let failed = 0;
  for (const testCase of cases) {
    const result = evaluateWipCap({
      current: testCase.current,
      openPulls: testCase.openPulls,
      config,
    });
    const pass = result.ok === testCase.expectOk;
    console.log(`${pass ? "PASS" : "FAIL"} ${testCase.name}: ${result.message}`);
    if (!pass) failed += 1;
  }
  if (failed) {
    console.error(`${failed} self-test(s) failed`);
    process.exit(1);
  }
  console.log(`All ${cases.length} self-tests passed`);
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.selfTest) {
    selfTest();
    return;
  }
  if (args.fixture) {
    const result = runFixture(args.fixture);
    console.log(result.message);
    process.exit(result.ok ? 0 : 1);
  }

  const repo = process.env.GITHUB_REPOSITORY;
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  const prNumber = args.pr || Number(process.env.PR_NUMBER);
  if (!repo || !token || !prNumber) {
    console.error("Need GITHUB_REPOSITORY, GITHUB_TOKEN, and --pr or PR_NUMBER.");
    process.exit(2);
  }

  const config = loadConfig();
  const [current, openPulls] = await Promise.all([
    getPull(repo, prNumber, token),
    listOpenPulls(repo, token),
  ]);
  const result = evaluateWipCap({ current, openPulls, config });
  console.log(result.message);
  if (!result.ok) {
    process.exit(1);
  }
}

const isDirect = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isDirect) {
  main().catch((error) => {
    console.error(error.message || error);
    process.exit(1);
  });
}
