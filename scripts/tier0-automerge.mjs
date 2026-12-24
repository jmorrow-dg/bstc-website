#!/usr/bin/env node
/**
 * Decide whether a Tier 0 PR may have GitHub auto-merge enabled.
 * Never merges immediately. Never checks out pull-request code.
 *
 *   node scripts/tier0-automerge.mjs --self-test
 *   node scripts/tier0-automerge.mjs --pr 123 --dry-run
 */

import { parseVerdictText, verdictMatchesHead } from "./review-verdict.mjs";

const TRUSTED_PERMISSIONS = new Set(["admin", "maintain", "write"]);

export function checksAreGreen(checks) {
  if (!Array.isArray(checks) || checks.length === 0) {
    return { ok: false, reason: "no check runs on the current head; skipped is not green" };
  }
  for (const check of checks) {
    const conclusion = (check.conclusion || "").toLowerCase();
    const status = (check.status || "").toLowerCase();
    if (status && status !== "completed") {
      return { ok: false, reason: `check ${check.name} is ${status}` };
    }
    if (conclusion !== "success") {
      return {
        ok: false,
        reason: `check ${check.name} concluded ${conclusion || "unknown"}; skipped does not count as green`,
      };
    }
  }
  return { ok: true, reason: "every check on the head SHA succeeded" };
}

export function decideAutoMerge(input) {
  const {
    autoMergeEnabled,
    draft,
    fork,
    tier,
    headSha,
    verdict,
    checks,
    labels = [],
  } = input;

  if (!autoMergeEnabled) {
    return { enable: false, reason: "AUTO_MERGE_ENABLED is off" };
  }
  if (fork) {
    return { enable: false, reason: "fork pull requests are never auto-merged" };
  }
  if (draft) {
    return { enable: false, reason: "draft pull requests are never auto-merged" };
  }
  if (tier !== 0) {
    return { enable: false, reason: `Tier ${tier} is never auto-merged` };
  }
  if (labels.includes("risk:1") || labels.includes("risk:2") || labels.includes("risk:3")) {
    return { enable: false, reason: "risk label is not risk:0" };
  }
  if (!verdict) {
    return { enable: false, reason: "no trusted JSON verdict" };
  }
  if (!verdict.approved) {
    return { enable: false, reason: "verdict is not approved" };
  }
  if (verdict.risk_tier !== 0) {
    return { enable: false, reason: `verdict risk_tier is ${verdict.risk_tier}` };
  }
  if (!verdictMatchesHead(verdict, headSha)) {
    return { enable: false, reason: "verdict head_sha does not match the current head" };
  }
  if (verdict.blockers.length) {
    return { enable: false, reason: "verdict has blockers" };
  }
  const green = checksAreGreen(checks);
  if (!green.ok) return { enable: false, reason: green.reason };
  return {
    enable: true,
    reason: "Tier 0, ready, trusted verdict on the current head, checks green",
    mergeMethod: "squash",
    matchHeadCommit: headSha,
  };
}

async function github(url, token, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "bstc-tier0-automerge",
      ...(options.headers || {}),
    },
  });
  const text = await response.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { raw: text };
  }
  return { ok: response.ok, status: response.status, data, link: response.headers.get("link") };
}

async function paginate(url, token) {
  const items = [];
  let next = url;
  while (next) {
    const result = await github(next, token);
    if (!result.ok) {
      throw new Error(`GitHub API ${result.status} for ${next}`);
    }
    items.push(...result.data);
    const link = result.link && result.link.split(",").find((part) => part.includes('rel="next"'));
    next = link ? link.split(";")[0].trim().slice(1, -1) : null;
  }
  return items;
}

async function permissionFor(repo, login, token) {
  const result = await github(
    `https://api.github.com/repos/${repo}/collaborators/${login}/permission`,
    token
  );
  if (!result.ok) return "none";
  return result.data.permission || "none";
}

export async function findTrustedVerdict({ repo, prNumber, headSha, token, owner }) {
  const comments = await paginate(
    `https://api.github.com/repos/${repo}/issues/${prNumber}/comments?per_page=100`,
    token
  );
  const reviews = await paginate(
    `https://api.github.com/repos/${repo}/pulls/${prNumber}/reviews?per_page=100`,
    token
  );
  const candidates = [
    ...comments.map((item) => ({ login: item.user?.login, body: item.body })),
    ...reviews.map((item) => ({ login: item.user?.login, body: item.body })),
  ].reverse();

  for (const candidate of candidates) {
    if (!candidate.login || !candidate.body) continue;
    const parsed = parseVerdictText(candidate.body);
    if (!parsed.ok) continue;
    if (!verdictMatchesHead(parsed.verdict, headSha)) continue;
    const permission =
      candidate.login === owner ? "admin" : await permissionFor(repo, candidate.login, token);
    if (!TRUSTED_PERMISSIONS.has(permission) && candidate.login !== owner) continue;
    return { verdict: parsed.verdict, login: candidate.login };
  }
  return { verdict: null, login: null };
}

async function enableAutoMerge({ repo, prNumber, headSha, token }) {
  const pr = await github(`https://api.github.com/repos/${repo}/pulls/${prNumber}`, token);
  if (!pr.ok) throw new Error(`Could not read PR #${prNumber}`);
  const mutation = `
    mutation($id: ID!, $oid: GitObjectID!) {
      enablePullRequestAutoMerge(input: {
        pullRequestId: $id,
        mergeMethod: SQUASH,
        expectedHeadOid: $oid
      }) {
        pullRequest { number autoMergeRequest { enabledAt } }
      }
    }
  `;
  const result = await github("https://api.github.com/graphql", token, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      query: mutation,
      variables: { id: pr.data.node_id, oid: headSha },
    }),
  });
  if (!result.ok || result.data.errors) {
    throw new Error(
      `Could not enable auto-merge: ${JSON.stringify(result.data.errors || result.data)}`
    );
  }
  return result.data;
}

function selfTest() {
  const sha = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";
  const verdict = {
    approved: true,
    risk_tier: 0,
    head_sha: sha,
    blockers: [],
  };
  const green = [{ name: "Lint, type check, build", status: "completed", conclusion: "success" }];
  const cases = [
    [
      "kill switch off",
      decideAutoMerge({
        autoMergeEnabled: false,
        draft: false,
        fork: false,
        tier: 0,
        headSha: sha,
        verdict,
        checks: green,
      }),
      false,
    ],
    [
      "skipped check is not green",
      decideAutoMerge({
        autoMergeEnabled: true,
        draft: false,
        fork: false,
        tier: 0,
        headSha: sha,
        verdict,
        checks: [{ name: "CI", status: "completed", conclusion: "skipped" }],
      }),
      false,
    ],
    [
      "stale verdict SHA",
      decideAutoMerge({
        autoMergeEnabled: true,
        draft: false,
        fork: false,
        tier: 0,
        headSha: sha,
        verdict: { ...verdict, head_sha: "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb" },
        checks: green,
      }),
      false,
    ],
    [
      "Tier 1 never auto-merges",
      decideAutoMerge({
        autoMergeEnabled: true,
        draft: false,
        fork: false,
        tier: 1,
        headSha: sha,
        verdict: { ...verdict, risk_tier: 1 },
        checks: green,
      }),
      false,
    ],
    [
      "Tier 2 never auto-merges",
      decideAutoMerge({
        autoMergeEnabled: true,
        draft: false,
        fork: false,
        tier: 2,
        headSha: sha,
        verdict: { ...verdict, risk_tier: 2 },
        checks: green,
      }),
      false,
    ],
    [
      "Tier 3 never auto-merges",
      decideAutoMerge({
        autoMergeEnabled: true,
        draft: false,
        fork: false,
        tier: 3,
        headSha: sha,
        verdict: { ...verdict, risk_tier: 3 },
        checks: green,
      }),
      false,
    ],
    [
      "draft never auto-merges",
      decideAutoMerge({
        autoMergeEnabled: true,
        draft: true,
        fork: false,
        tier: 0,
        headSha: sha,
        verdict,
        checks: green,
      }),
      false,
    ],
    [
      "valid Tier 0 enables squash auto-merge on the pinned SHA",
      decideAutoMerge({
        autoMergeEnabled: true,
        draft: false,
        fork: false,
        tier: 0,
        headSha: sha,
        verdict,
        checks: green,
        labels: ["risk:0"],
      }),
      true,
    ],
  ];

  let failed = 0;
  for (const [name, result, expectEnable] of cases) {
    const pass = result.enable === expectEnable;
    console.log(`${pass ? "PASS" : "FAIL"} ${name}: ${result.reason}`);
    if (!pass) failed += 1;
  }
  if (failed) process.exit(1);
  console.log(`All ${cases.length} self-tests passed`);
}

async function main() {
  if (process.argv.includes("--self-test")) {
    selfTest();
    return;
  }

  const dryRun = process.argv.includes("--dry-run");
  const prFlag = process.argv.indexOf("--pr");
  const prNumber = prFlag >= 0 ? Number(process.argv[prFlag + 1]) : Number(process.env.PR_NUMBER);
  const repo = process.env.GITHUB_REPOSITORY;
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  const autoMergeEnabled = ["on", "true", "1", "yes"].includes(
    String(process.env.AUTO_MERGE_ENABLED || "").toLowerCase()
  );

  if (!repo || !token || !prNumber) {
    console.error("Need GITHUB_REPOSITORY, GITHUB_TOKEN and --pr.");
    process.exit(2);
  }

  const prResult = await github(`https://api.github.com/repos/${repo}/pulls/${prNumber}`, token);
  if (!prResult.ok) throw new Error(`Could not read PR #${prNumber}`);
  const pr = prResult.data;
  const headSha = pr.head.sha;
  const fork = Boolean(pr.head.repo && pr.base.repo && pr.head.repo.full_name !== pr.base.repo.full_name);

  const files = await paginate(
    `https://api.github.com/repos/${repo}/pulls/${prNumber}/files?per_page=100`,
    token
  );
  const { classifyFiles, loadPolicy } = await import("./risk-tier.mjs");
  const classified = classifyFiles(
    files.map((file) => file.filename),
    loadPolicy()
  );

  const owner = repo.split("/")[0];
  const trusted = await findTrustedVerdict({
    repo,
    prNumber,
    headSha,
    token,
    owner,
  });

  const checkRuns = await github(
    `https://api.github.com/repos/${repo}/commits/${headSha}/check-runs?per_page=100`,
    token
  );
  const checks = (checkRuns.data.check_runs || []).map((check) => ({
    name: check.name,
    status: check.status,
    conclusion: check.conclusion,
  }));

  const decision = decideAutoMerge({
    autoMergeEnabled,
    draft: pr.draft,
    fork,
    tier: classified.tier,
    headSha,
    verdict: trusted.verdict,
    checks,
    labels: (pr.labels || []).map((label) => label.name),
  });

  console.log(JSON.stringify({ pr: prNumber, headSha, tier: classified.tier, decision }, null, 2));

  if (!decision.enable) {
    console.log(`Auto-merge not enabled: ${decision.reason}`);
    return;
  }
  if (dryRun) {
    console.log("Dry run: would enable squash auto-merge on the pinned head SHA.");
    return;
  }
  await enableAutoMerge({ repo, prNumber, headSha, token });
  console.log(`Enabled squash auto-merge for #${prNumber} at ${headSha}.`);
}

const isDirect = process.argv[1] && process.argv[1].endsWith("tier0-automerge.mjs");
if (isDirect) {
  main().catch((error) => {
    console.error(error.message || error);
    process.exit(1);
  });
}
