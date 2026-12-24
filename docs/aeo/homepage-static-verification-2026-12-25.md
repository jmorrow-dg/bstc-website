# Homepage B1 static verification, 25 Dec 2026

Lane: 4 - HOME PAGE. Lever: acquisition through the owned `/join` signup, then measurement. This checks the source on draft PR #40 after merging `origin/main` at `d3061262b2b23f4e13d49a1040b188c075fcb288`. It is a source review, not a rendered or live-route result. The Mac's static-only rule prevented a build, local server and browser run.

## Search baseline and answer surface

The keyword pack in `.aeo/daily/bstc-4-home-page-2026-12-25-bstc-v3-8h.md` is **PARTIAL**. Its 1 Dec 2026 Indonesia desktop Google sample did not return this domain among nine organic results for `bali startup community`. The later 9 Dec 2026 38-query sample put the homepage at organic #2 for `bali startup community` and `bali tech community`, and #4 for `canggu startup`, without citing the domain inside those queries' AI Overviews. These are different dated samples, not a current position or a measured change caused by #40. DataForSEO Labs' 3 Dec Indonesia volume of 10 for `bali startup community` is a floor for a tiny term, not a signup forecast. No new paid query was made.

The draft already puts the full entity name, Bali and Canggu, the audience, free joining and events, the sole approved dated member wording, an `/events` route and a tagged `/join` path in the first screen. `HOME_ANSWERS` adds short answers and the B1 guide row. Eleven questions render from `HOMEPAGE_FAQS`, and the same array feeds `getFAQSchema`. This is source-level parity only; the final HTML remains unchecked. The four startup-in-Bali questions folded from #116 are present without changing Josh's H1 or the regional title. The optional `bali founders` and `bali technology` sentences remain out.

## Source contract checked

| Check | Source observation | Limit |
|---|---|---|
| Page heading and title | One `<h1>` in `src/app/page.tsx`: “Home ground in Bali. Members everywhere.” The homepage does not override the root title. | A rendered heading tree and final `<title>` need a permitted build. |
| Canonical | `metadata.alternates.canonical` is `/`, using the site's canonical host from layout. | Final absolute canonical needs rendered verification. |
| Member fact | `MEMBER_FIGURE` is shared by the hero, score block, FAQ answers and final CTA; `ENTITY` uses the same constants. At the current constants these resolve to “2,850+ members on Meetup from 100+ countries (28 Nov 2026)”. | Shared metadata and Organization schema are owned by lane 2 and fail the wider sole-figure audit documented in `homepage-gap-review-2026-12-22.md`. |
| January pause | `januaryPauseReturn` appears only when the next How I AI fixture is Edition 29; the hero names the January 2027 pause and derives its 3 February date from that fixture. | The final mobile and desktop rendering is not checked. |
| FAQ schema | `getFAQSchema(HOMEPAGE_FAQS)` and the visible `<dl>` map over the same array. | JSON-LD parsing and final visible-text parity are not checked on the exact head. |
| Owned signup | Every literal homepage `/join` href and the data-driven `ENTITY.joinHref` and `HOME_ANSWERS` join href have a `src` parameter. | The external join rewrite and form are off limits; the final route path needs a permitted route check. |
| Internal routes | Source links to `/events`, `/how-i-build-with-ai`, `/faq` and the B1 guides. The guide filenames exist locally. | Reverse links and routes owned by other lanes were read only. No HTTP status or redirect check was run. |
| Images | The hero has descriptive alt text and `priority`; the band uses the photo metadata's alt text. | No 375px or 1280px image render was run. |

## Release and measurement hold

PR #40 changes visible homepage copy and claims. Josh's typed SHIP in the main Grok Bot chat is required on the final exact head before any merge. The PR integrator's low-risk merge scope does not cover it. #69 overlaps homepage source and #42, #69 and #80 overlap `public/llms.txt`; reconcile these deliberately. The `/community` figure, shared metadata and Organization schema need lane 2's separate correction. The `/join` search snippet in the 1 Dec ranked-keyword cache still showed a retired figure; `/join` is off limits to this lane.

Measure the same Indonesia query and URL pairs plus AI citations 14 calendar days after a permitted merge. The 23 Dec 2026 Ahrefs baseline in the PM brief is due for a like-for-like check on 6 Jan 2027. Compare owned signups only after Lachlan provides the bstc-hub scoreboard path; no scoreboard figure yet, and no uplift is claimed.
