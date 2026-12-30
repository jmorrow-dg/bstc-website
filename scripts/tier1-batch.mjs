#!/usr/bin/env node
/**
 * Collect open Tier 1 pull requests for the 4:00pm Australia/Melbourne SHIP batch.
 * Never merges. Never enables auto-merge.
 *
 *   node scripts/tier1-batch.mjs --self-test
 *   node scripts/tier1-batch.mjs --dry-run
 */

import { classifyFiles, loadPolicy } from "./risk-tier.mjs";

export function melbourneHour(date = new Date()) {
  const hour = new Intl.DateTimeFormat("en-AU", {
    timeZone: "Australia/Melbourne",
    hour: "2-digit",
    hourCycle: "h23",
  }).format(date);
  return Number(hour);
}

export function isBatchHour(date = new Date()) {
  return melbourneHour(date) === 16;
}

export function selectTier1Batch(pulls) {
  return pulls.filter((pr) => !pr.draft && pr.tier === 1);
}

export function renderBatchCard({ dateLabel, pulls }) {
  const lines = [
    `# SHIP BATCH ${dateLabel}`,
    "",
    "Tier 1 pull requests for Josh's 4:00pm Australia/Melbourne review.",
    "These are not auto-merged. Each still needs Josh's typed SHIP.",
    "",
  ];
  if (!pulls.length) {
    lines.push("No Tier 1 pull requests are waiting.");
    return lines.join("\n");
  }
  for (const pr of pulls) {
    lines.push(`- #${pr.number} ${pr.title} (\`${pr.head}\`)`);
  }
  lines.push("");
  lines.push('Reply with `SHIP BATCH` only after reviewing this list. Do not merge Tier 2 or 3 from this card.');
  return lines.join("\n");
}

async function github(url, token, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "bstc-tier1-batch",
      ...(options.headers || {}),
    },
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(`GitHub API ${response.status} for ${url}`);
  }
  return data;
}

function selfTest() {
  const selected = selectTier1Batch([
    { number: 1, draft: false, tier: 1, title: "meta", head: "seo/a" },
    { number: 2, draft: true, tier: 1, title: "draft", head: "seo/b" },
    { number: 3, draft: false, tier: 2, title: "home", head: "aeo/homepage" },
  ]);
  const card = renderBatchCard({ dateLabel: "2026-12-22", pulls: selected });
  const pass =
    selected.length === 1 &&
    selected[0].number === 1 &&
    card.includes("SHIP BATCH") &&
    card.includes("#1");
  console.log(`${pass ? "PASS" : "FAIL"} Tier 1 batch selects ready Tier 1 PRs only`);
  if (!pass) process.exit(1);
}

async function main() {
  if (process.argv.includes("--self-test")) {
    selfTest();
    return;
  }

  const force = process.argv.includes("--force");
  if (!force && !isBatchHour()) {
    console.log(
      `Not 16:00 Australia/Melbourne (hour ${melbourneHour()}). Tier 1 batch waits.`
    );
    return;
  }

  const repo = process.env.GITHUB_REPOSITORY;
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  if (!repo || !token) {
    console.error("Need GITHUB_REPOSITORY and GITHUB_TOKEN.");
    process.exit(2);
  }

  const policy = loadPolicy();
  const open = await github(
    `https://api.github.com/repos/${repo}/pulls?state=open&per_page=100`,
    token
  );
  const classified = [];
  for (const pr of open) {
    const files = await github(
      `https://api.github.com/repos/${repo}/pulls/${pr.number}/files?per_page=100`,
      token
    );
    const result = classifyFiles(
      files.map((file) => file.filename),
      policy
    );
    classified.push({
      number: pr.number,
      title: pr.title,
      head: pr.head.ref,
      draft: pr.draft,
      tier: result.tier,
    });
  }

  const batch = selectTier1Batch(classified);
  const dateLabel = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Australia/Melbourne",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  const body = renderBatchCard({ dateLabel, pulls: batch });
  console.log(body);

  if (process.argv.includes("--dry-run")) {
    console.log("Dry run: no issue written.");
    return;
  }

  const title = `SHIP BATCH ${dateLabel}`;
  const issues = await github(
    `https://api.github.com/repos/${repo}/issues?state=open&per_page=100`,
    token
  );
  const existing = issues.find((issue) => !issue.pull_request && issue.title === title);
  if (existing) {
    await github(`https://api.github.com/repos/${repo}/issues/${existing.number}`, token, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body }),
    });
    console.log(`Updated issue #${existing.number}`);
    return;
  }
  const created = await github(`https://api.github.com/repos/${repo}/issues`, token, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, body }),
  });
  console.log(`Opened issue #${created.number}`);
}

const isDirect = process.argv[1] && process.argv[1].endsWith("tier1-batch.mjs");
if (isDirect) {
  main().catch((error) => {
    console.error(error.message || error);
    process.exit(1);
  });
}
