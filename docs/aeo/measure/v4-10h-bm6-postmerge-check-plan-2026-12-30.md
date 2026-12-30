# BM-6 post merge check plan, 30 December 2026

This is a plan for the integrator after Josh's typed SHIP and any eventual merge. The six BM phase branches remain separate draft PRs. This phase does not merge or deploy anything.

## Review gate before any merge

1. Confirm each PR is still draft, inspect its exact head and changed files, and resolve any new file overlap. The BM branches were based on `origin/main` at `7c8aca49f3885be5520779a8eed0e42819359cec`. If main advances, merge `origin/main` into the affected branch and rerun its checks. Do not rebase or force push.
2. Review #141 for source accuracy, #144 for desktop header wrapping, #146 for 404 recovery, #150 for data provenance and #153 for claim locations. Check #117 separately because it owns other measurement files. The live digital nomad page already has the approved member figure; integrator should assess draft #133 without this lane changing it.
3. Record risk tier and Vercel checks for each head. On main at this source date, `.github/workflows` contains risk tier and batch workflows, but no lint, type or unit test workflow. Draft #118 proposes minimal CI. A successful risk tier or Vercel preview alone does not establish that lint, type and static tests passed. Arrange those checks on a suitable CI runner before treating them as a gate.
4. Keep any visible home page copy decision with Josh and the home lane. The restricted ranking claim locations and member figure exceptions are in the BM-5 report. This lane made no page copy change.

## Post merge acceptance checks on a CI runner or approved preview

| Check | Expected result | Evidence to retain |
| --- | --- | --- |
| Route and metadata inventory | All 17 top-level page sources and four dynamic route sources resolve as intended. Main routes have appropriate title, description, H1 and canonical output. Dynamic blog, event and city pages use the intended URL. | CI artifact with route, status, title, description, canonical and H1 count. |
| Navigation | Desktop header, mobile menu and footer reach `/events`, `/community`, `/sponsors`, `/podcast` and `/faq`. Desktop FAQ appears once and wraps acceptably. `/join` is a plain anchor with its `src` tag. | Static link test result and preview review notes. |
| Recovery | Unknown route returns 404 and offers home, events, community, blog and join recovery. Unknown blog and event slugs use their local recovery pages. | Status and link report. |
| Retired routes | Cancelled January editions and dinner, the unrun hackathon and duplicate event routes redirect to their configured hubs or canonical event page. Verify status and `Location` headers. | Redirect matrix from CI request checks. |
| Current figures and dates | Public output uses the approved member figure and does not present cancelled January 2027 BSTC nights as upcoming. The next approved How I AI listing is Wednesday 3 February 2027. | Static source sweep plus rendered HTML evidence. |
| Measurement | Preserve the dated Ahrefs and cached Google AI answer baselines. Do not fill Search Console clicks, impressions, CTR or conversion cells until authorised source data exists. | Source file names, query settings and dated result snapshots. |
| Performance | Compare the header, 404 and main route Web Vitals on a remote runner. `ScrollToTop` has a global scroll listener and the root layout wraps every route in Framer Motion, so profile those only if a measured regression appears. | Remote performance report with route and device settings. |

## Handoff outcomes to record

For each merged phase, record the merge SHA, deployment or preview identifier, check result, checked route list, unresolved exceptions and owner. Repeat the AI answer question set with the same country, language, device and engine when paid calls are authorised again; label cached answers separately. The source baseline is not a traffic or conversion forecast.
