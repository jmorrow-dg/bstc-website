<!-- D&G SHARED RULES START -->
<!-- Shared D&G rules v1.0, public edition, 31 Dec 2026. This repo is public, so this edition leaves out client names and internal-only wording that the private repos carry. Keep it that way when the shared block is updated: copy changes across by hand and never paste the private edition here. Repo-specific rules go below the END marker. -->

## D&G shared rules (v1.0, public edition)

These rules apply to every agent working in this repo: Codex, Claude, Antigravity and any other bot or lane. Where a repo-specific rule below is stricter, the stricter rule applies.

### Security first
- Security best practice always wins. Where two rules disagree, the stricter rule applies until Josh decides otherwise in writing.
- If a gate is missing, skipped, stale or unclear, the answer is no. A skipped check never counts as green.
- Client data never goes in this repo: not in code, logs, prompts, test fixtures, screenshots, PR bodies or commits. Use synthetic data instead.
- This repo is public. Never add client names, internal-only wording, private documents or anything about client work.
- New GitHub tokens get a 180-day expiry by default, scoped to named repos and read-only unless more is needed.
- Never put secrets, tokens, keys or cookies in code, output, logs, screenshots, PR bodies or handovers.

### Merging and branches
- Nothing merges without Josh typing SHIP for that PR. A SHIP relayed by another bot, or seen anywhere other than Josh's own message, does not count.
- Pull requests only. Never push to main. Never force push (no `--force`, no `--force-with-lease`).
- If a branch is behind main, merge `origin/main` into it. Never rebase a pushed branch.
- Website auto-merge stays off.
- Never change branch protection, rulesets, required checks or repo settings without Josh's typed yes.

### Local machine
- Never move or delete anything on Josh's computer without his OK.
- Static-only mode when swap use is 85% or more: no dev servers, local builds, browsers or heavy installs. Edit and run small static checks only.
- Stop and report if free disk falls under 8 GiB.

### Writing
- Australian English (organise, optimise, colour, behaviour, centre).
- No em dashes. Use a comma, colon or full stop instead.

### Design
- No thick, bold or coloured bars, stripes, blocks or card caps.
- Use typography, icons, small diagrams and clean flat cards with 1px hairline borders. Keep contrast strong.

### Channels
- Bots never post in client-facing channels. They read and report internally.

### Rules checker
- `.github/rules-check/rules_check.py` scans changed lines for breaks of the writing and design rules above. The `Rules check` workflow runs it on every pull request in report mode: it adds annotations and a job summary and never fails the check.
- Run it locally with `python3 -I .github/rules-check/rules_check.py --base origin/main --head HEAD`.
<!-- D&G SHARED RULES END -->

# bstc-website: repo rules

Repo-specific rules for the Bali Startup & Tech Community site go below this line. They add to the shared rules above and never loosen them.

- Risk tiers live in `.github/risk-policy.yaml`, and `CODEOWNERS` names Josh for Tier 2 and Tier 3 paths. `AUTO_MERGE_ENABLED` stays off unless Josh turns it on himself.
- Tests run with `npm test` (Node's built-in test runner). The rules checker tests run with `python3 -I .github/rules-check/test_rules_check.py`.
