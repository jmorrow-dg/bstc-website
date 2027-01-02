# BM-6 post merge check plan, 30 December 2026

This is a plan for the integrator after Josh's typed SHIP and any eventual merge. The six BM phase branches remain separate draft PRs. This phase does not merge or deploy anything.

## Review gate before any merge

1. Confirm each PR is still draft, inspect its exact head and changed files, and resolve any new file overlap. The BM branches were based on `origin/main` at `7c8aca49f3885be5520779a8eed0e42819359cec`. If main advances, merge `origin/main` into the affected branch and rerun its checks. Do not rebase or force push.
2. Review #141 for source accuracy, #144 for desktop header and footer wrapping, #146 for 404 recovery, #150 for data provenance, #153 for claim locations and #162 for the saved-data scoreboard and report guard. Check #117 separately because it owns other measurement files. The live digital nomad page already has the approved member figure; integrator should assess draft #133 without this lane changing it.
3. Recheck v5 and v6 owner drafts before route review: schema #145, #149, #154, #156 and #157; events and blog #135, #137, #139, #158 and #163; home #142, #148, #151 and #159. #160 is separate shared-rules work. Keep #51, #69, #71, #80, #117, #133, #147 and #160 held. A draft head or status can change after this plan is written.
4. Record risk tier and Vercel checks for each head. On main at this source date, `.github/workflows` contains risk tier and batch workflows, but no lint, type or unit test workflow. Draft #118 proposes minimal CI. A successful risk tier or Vercel preview alone does not establish that lint, type and static tests passed. Arrange those checks on a suitable CI runner before treating them as a gate.
5. Keep any visible home page copy decision with Josh and the home lane. The restricted ranking claim locations and member figure exceptions are in the BM-5 report. This lane made no page copy change.
6. Resolve the #162 test-path scope finding before SHIP. The new `tests/measure-report-facts.test.mjs` path is outside this lane's stated scope. This round does not delete or move the file. Josh can permit the path or approve a non-destructive resolution.

## 1 January 2027 v7 owner-head checkpoint

These were live open draft heads at the 10:28 AEDT read, not merge approvals. Recheck each exact head before using its acceptance result.

| Draft | Head at checkpoint | Acceptance focus |
| --- | --- | --- |
| #139, event and blog links | `6bd0a7a4297f2595c1691a4b11fc2965627e0d44` | Resolve contextual links from the 18 changed guides and check each target is an intended canonical route. |
| #142, home event board | `8fc79e548213f0528ff7c4a979041f3894c88308` | Confirm the home board handles the January pause and next dated event without presenting cancelled nights as upcoming. |
| #159, home decision pack | `1e49bf4c8b28a650421c841aca24fc1d64a2eb6e` | Keep the sponsor-band proposal in review documents pending Josh's decision; do not treat it as approved page copy. |
| #163, five SEA guides | `80ff3129f4236d9a83aa476de9c569ff32604bc6` | Check route, title, description, canonical and visible FAQ parity for each changed guide after a permitted merge. |

### Cross-PR route dependencies from added links

- #139 links to `/blog/founder-networking-bali-2027`, added only by draft #135 at `0685566cffa2bf63393532c232083dc0b0c9aa5c`. #135 links back to `/blog/state-of-southeast-asia-venture-capital-2026`, added only by #139. This is a reciprocal route dependency. Neither draft alone has all linked routes on current main; their owners need a coordinated exact-head release or a link change before either is accepted as route-complete.
- #158 at `80194201c7bae0999016f745540727bf6d254594` links to four guides added only by #139: cross-border team setup, distribution from Bali, the first enterprise pilot and Indonesian press coverage. #163 links to the cross-border team guide in #139 and to five guides added only by #158: Thailand engineering and grants, Philippine company options, and Vietnam startup support and visa. After the #135 and #139 cycle is resolved, verify #139's routes before #158, then #139 and #158 routes before #163.
- These are source dependencies, not approval to merge any PR. Recheck exact heads and HTTP route results on the permitted composition after Josh's typed SHIP. The other added targets inspected in #135, #139, #158 and #163 had source on main or in their own draft at this checkpoint.

## Post merge acceptance checks on a CI runner or approved preview

| Check | Expected result | Evidence to retain |
| --- | --- | --- |
| Route and metadata inventory | All 17 top-level page sources and four dynamic route sources resolve as intended. Main routes have appropriate title, description, H1 and canonical output. Dynamic blog, event and city pages use the intended URL. | CI artifact with route, status, title, description, canonical and H1 count. |
| Navigation | Desktop header, mobile menu and footer reach `/events`, `/community`, `/sponsors`, `/podcast` and `/faq`. Footer also reaches the investor events and coworking guides from #144. Check contextual links from #139 and #163 against their final targets. Desktop FAQ appears once and header and footer wrap acceptably. `/join` is a plain anchor with its `src` tag. | Static link test result and preview review notes. |
| Recovery | Unknown route returns 404 and offers home, events, community, blog and join recovery. Unknown blog and event slugs use their local recovery pages. | Status and link report. |
| Retired routes | Cancelled January editions and dinner, the unrun hackathon and duplicate event routes redirect to their configured hubs or canonical event page. Verify status and `Location` headers. | Redirect matrix from CI request checks. |
| Crawl and schema | Confirm the sitemap, robots rules, noindex behaviour of the proxied `/join`, self canonicals, and article, event, FAQ and breadcrumb JSON-LD output. Verify visible FAQ wording matches schema word for word, especially blog frontmatter FAQs. Review the root and page JSON-LD blocks against the one-graph requirement. Recheck static sitemap `lastModified` values against real content changes. | #154 and #156 source check results, then remote rendered JSON-LD and HTTP evidence. |
| Current figures and dates | Public output uses the approved member figure and does not present cancelled January 2027 BSTC nights as upcoming. The next approved How I AI listing is Wednesday 3 February 2027. | Static source sweep plus rendered HTML evidence. |
| Measurement | Preserve the dated Ahrefs and cached Google AI answer baselines. Reconcile all 30 baseline and 18 weekly citation rows with #162's 39-ID owner map. Keep the Google baseline and weekly web search proxy distinct. Do not fill Search Console clicks, impressions, CTR or conversion cells until authorised source data exists. Run #162's report guard after #153 lands. | Source file names, query settings, dated result snapshots and the report guard result. |
| Performance | Compare the header, 404 and main route Web Vitals on a remote runner. `ScrollToTop` has a global scroll listener and the root layout wraps every route in Framer Motion, so profile those only if a measured regression appears. | Remote performance report with route and device settings. |

## Handoff outcomes to record

For each merged phase, record the merge SHA, deployment or preview identifier, check result, checked route list, unresolved exceptions and owner. Repeat the AI answer question set with the same country, language, device, engine and cache status when paid calls are authorised again; label cached answers separately. The source baseline is not a traffic or conversion forecast.
