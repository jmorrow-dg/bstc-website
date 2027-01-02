# BSTC site health and measurement

Lever: acquisition through a reliable path from cited pages to owned
`/join?src=` signups. The documents here are internal measurement records,
not new visitor copy. They do not claim a signup uplift. No scoreboard figure
yet. The bstc-hub scoreboard path and Q-to-P map are TODO(lachlan); GSC and
GA4 read access are source needed.

## Current records

- `baseline-2026-12-30.md`: existing local and repository measurements
  refreshed without treating missing values as losses.
- `site-health-source-2026-12-30.md`: offline link, redirect, sitemap and 404
  review, dated inherited FAQ and breadcrumb classification, and a proposed
  bounded join-tag convention.
- `baseline-2026-12-22.md`: B1 to B5 assigned page and query register, with a
  23 Dec continuation. The supplied B6 keyword pack is PARTIAL and has no
  returned keyword or competitor SERP.
- `coverage-board-2026-12-22.md`: frozen Q01 to Q18 owner pages, the completed
  23 Nov Google AI Overview sample, and 21 Dec pending five-engine slots.
  Pending observations are never scored as losses. The separate 28 Dec sheet
  is prepared outside the repo, with zero collected answers.
- `static-route-audits-2026-12-22.md`: source and captured-HTML checks,
  exact inherited figure findings, owner routing and the 23 Dec rendered
  failure list. The 32 exact inherited source findings are expected only for
  this tooling PR; the HTML audit still reports them in public output.
- `citation-method-2026-12-22.md`, `prompt-map.csv`,
  `weekly-note-template.md` and `citation-log.csv`: the frozen manual citation
  workflow and empty log template. Actual answers and screenshots stay in
  `~/orca/evidence/bstc/`, never in the repository.

## Run the checks

From this branch's repository root, when the Mac's swap and disk guard permits
full QA:

```sh
node --test scripts/health/*.test.mjs scripts/measure/*.test.mjs
node scripts/health/offline-source-audit.mjs
node scripts/health/audit-captured-html.mjs /path/to/manifest.json
```

The captured-HTML command requires a saved sitemap and every listed route in
the manifest, as shown in the static-route audit document. A nonzero exit is
a release finding. Source checks do not substitute for built HTML, browser
renders, the site test suite or the post-merge 14-day comparison. Recheck the
machine guard before any build or browser work: static only at swap 85% or
higher, and no heavy job below 10 GiB free disk.

Keep raw route HTML only while the audit runs in this lane's own temporary
evidence folder. A public page may include member profiles or event details.
After recording per-route hashes, aggregate results and the audit log, clear
the raw HTML. The manifest then requires a fresh capture for a rerun. Never
copy member or attendee contacts into reports or tools.

Prepare a future Monday sheet with `scripts/measure/prepare-run.mjs` and
validate it with `scripts/measure/citation-summary.mjs` using the method
document's exact commands. Neither preparation nor an empty sheet is a new
answer-engine result. Every main merge still requires Josh's typed SHIP in
the main Grok Bot chat on the final head.
