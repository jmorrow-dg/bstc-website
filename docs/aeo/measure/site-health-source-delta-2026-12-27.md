# BSTC site health source delta, 27 Dec 2026

Lever: acquisition through recoverable routes and attributed `/join?src=` links; measurement second. This is a source-only checkpoint on `origin/main` at `6fc3fd37cb0a6ffa436bd825bedb117e2cd1b311`. It is not a live crawl, a rendered check, or a new answer-engine result.

## Main and draft boundary

Main includes #126's free-joining FAQ, corrected event dates and approved member wording, followed by #127 and #128. This lane did not edit or recreate any of those routes. The B6 target `/` belongs to the homepage lane and is in open drafts. An answer-first opening, metadata, FAQ text or schema change there needs its owner and Josh's typed SHIP on the final copy head.

PR #41 and PR #117 remain the lane's open drafts. This older `measure/site-health-2026-10-30` branch is not either PR branch. The repository setting `allow_auto_merge` was false when checked on 27 Dec. No main merge, ready transition or auto-merge request was made.

## Source findings to route to owners

| Finding | Evidence on current main or open draft | Owner and next step |
| --- | --- | --- |
| `/resources` retains an unsupported `2,100+ members` sentence. | `src/app/resources/page.tsx:189` on main. | Unowned page: assign an owner and seek Josh's copy decision. Do not reuse the number. |
| `/sponsors` retains old chat-member placements on main. | `src/app/sponsors/page.tsx:100,254,352` on main. #41's draft removes those placements; #127 also changed this file on main. | #41 owner must reconcile against current main with main's #127 additions preserved. Visitor copy needs typed SHIP. |
| `/drinks-and-dinner` has an established footer signup tag without a position suffix. | `src/app/drinks-and-dinner/page.tsx:309` uses `/join?src=drinks-and-dinner`; its hero tag has a position suffix. | Unowned page: attribution owner decision. Do not alter the page in this lane. |
| Shortened article signup aliases differ from #117's full-slug source rule. | Prior lane handoff records #39 and #115 aliases, and #42's bounded footer convention. | Lane 2, lane 3 and lane 5 need one length-safe convention before making #117's audit an integration gate. |
| #117's inherited-figure allowlist uses exact source line numbers that have moved. | Its source test expects `/faq` findings at lines 35 and 124 and `/sponsors` at lines 100 and 272. A read-only run against current main failed on `src/app/faq/page.tsx:125` and `src/app/sponsors/page.tsx:352`, both for the same retired chat figure. | #117 owner should refresh the expected inherited set against current main and keep it explicit. The failed static gate is not a current-head rendered result. |
| Historical saved HTML found retired figures, FAQ parity and breadcrumb issues. | 23 Dec capture and 27 Dec lane handoff. The capture predates main #126, #127 and #128. | Lane 2 handles FAQ and breadcrumb templates; lane 3 handles article copy; lane 4 handles homepage counters. Recheck on a permitted exact-head render before reporting a current count. |

The nine unowned page sources were hashed into the ignored handoff evidence file `site-health-unowned-source-2026-12-27.csv`. Literal page-specific signup tags appear on `/drinks-and-dinner`, `/perks`, `/podcast` and `/members`. The remaining pages may still inherit the shared layout CTA; source absence is not a rendered no-CTA finding. `/contact` and `/sponsors/apply` each contain two H1 tags in mutually exclusive form states, so their source count is not a two-H1 rendered finding. `/sponsors/apply` and `/contact` have no route-local canonical literal; their resolved metadata needs the rendered gate.

## Measurement frame

| Cluster and questions | Owner page frame | Current baseline | Follow-up |
| --- | --- | --- | --- |
| B1, Q01 to Q04 | `/blog/tech-communities-in-bali` | 9 Dec DataForSEO cross-query sample only; current page-level clicks, impressions and owned signups: `source needed`. | Fourteen calendar days after the relevant PR merges. |
| B2, Q05 to Q08 and Q18 | `/events`, `/blog/best-tech-events-bali`, `/how-i-build-with-ai` | Same historical sample; current page-level values: `source needed`. | Fourteen days after merge. |
| B4, Q09 to Q12 | `/blog/digital-nomad-community-bali`, `/blog/meet-founders-in-bali` | Same historical sample; current page-level values: `source needed`. | Fourteen days after merge. |
| B5, Q13 to Q15 | `/blog/bali-angel-investors-2026` | Same historical sample; current page-level values: `source needed`. | Fourteen days after merge. |
| Brand accuracy, Q16 and Q17 | `/faq` | #126 changed the source answer; no new answer-engine observation. | Check the visible answer and schema together on an authorised render. |
| B6, homepage and site health | `/` and the sitemap route set | No B6 keyword or competitor page supplied. GSC and GA4: `source needed`. Owned signups: no scoreboard figure yet. | Date from actual #41 merge plus 14 days; no merge date yet. |

The supplied 9 Dec Indonesia desktop SERP sample covered 38 queries, with BSTC appearing organically on 13 and cited inside the AI Overview on 14. That sample is outside its 14-day cache window as of this checkpoint and is historical, not a current rank. The B6 pack is PARTIAL and contains no competitor page for a teardown. Monday 28 Dec's Q01 to Q18 five-engine sheet has 90 pending slots; pending observations are not losses. Recheck the supplied 23 Dec Ahrefs site-level snapshot on 6 Jan 2027 only from an authorised source or a new supplied snapshot. No provider credits were used here.

In the current main files from #127 and #128, source tags for the new links are within the 60-character carry limit. The edited visa, technical cofounder and meet-founders guides reuse one `inline` tag at multiple positions, so those positions cannot be distinguished by the `src` value alone. This is an attribution limitation to review with the content owner; those guides were not edited here.

## Exact-head source QA

The current branch contains the older `scripts/health/crawl.mjs` addition plus the main sync merge. `node --check scripts/health/crawl.mjs` and `git diff --check origin/main` passed. The source-only main tests for #126, #127 and #128 passed 15 of 15 on this checkout; this verifies their checked source assertions, not rendered output. A read-only copy of #117's source audit against current main passed canonical and link checks, then FAILED the inherited-figure check on the two shifted lines above. The owner test was not edited or rerun after the known failure. A source grep on the crawler found no banned phrase, retired figure or em/en dash match. The modified `package-lock.json` and pre-existing untracked measurement files were not staged. `npm ci`, TypeScript, lint, build, full tests, JSON-LD, route HTTP, 375px and 1280px renders, and Lighthouse were NOT RUN under the static-only instruction. No skipped check is presented as a pass.
