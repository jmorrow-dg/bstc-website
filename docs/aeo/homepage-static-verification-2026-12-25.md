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

## 27 Dec 2026 source recheck after main #126

The lane merged `origin/main` at `3af180e` into draft #40 without a rebase or force push. Main's #126 fixes the `/faq` answer to “Is BSTC free?”, updates stale dates in six existing guides and adds a source-level test. Those changes are already in main; this lane made no replacement FAQ, event or long-tail route. PRs #127 and #128 and their branches were untouched.

At the 27 Dec source recheck, `content/events/how-i-ai-edition-29.md` still lists 3 February 2027, and `networking-drinks-dinner-canggu-42.md` lists 11 February 2027. The homepage derives the January pause return date from Edition 29, rather than embedding a second date. Its first-screen `/join` links, FAQ links, answer-card link and entity link all carry `src`; the homepage still has one source `<h1>` and a `/` canonical. The FAQPage helper and visible FAQ map still use the same `HOMEPAGE_FAQS` array. These are source observations, not rendered results.

Lightweight static tests passed 9/9: `node --test tests/home-board.test.mjs tests/aeo-phase1-facts.test.mjs`. They cover the homepage event-board rollover and #126's joining, date and retired-figure assertions. `git diff --check origin/main` passed. No install, TypeScript, lint, full suite, build, server, JSON-LD parser, route request or viewport render ran on this head under Josh's explicit static-only Mac instruction. The older rendered checks above do not establish a pass for this head.

Owner holds remain: lane 2's `/community` and shared metadata/schema figure treatment, and inherited non-approved figures elsewhere on `/faq`. The separate `/join` form and cached retired-figure snippet are also outside this lane. No new figure or replacement claim was written. The cached SERP pack remains **PARTIAL** and no fresh paid query or signup figure is available. Recheck the 23 Dec ranking baseline on 6 Jan 2027 and use merge date plus 14 days for the post-merge citation and owned-signup comparison.

## 27 Dec 2026 afternoon recheck after main moved again

The lane fetched and merged `origin/main` at `6fc3fd37c` into the existing branch with a normal merge commit and no conflict. Main contains the already merged phase 2 and phase 4 answers. Their routes, content, event and series pages, tests and branches were not edited here. The merge brought only main's edits to `public/llms.txt` into this draft's changed-file set; it did not alter `src/app/page.tsx`, `src/data/home.ts` or `src/app/season.css` from the prior pushed head. The FAQ and event-date fixes from main's earlier #126 remain present.

Source review still finds one homepage `<h1>`, `/` canonical metadata, a first-screen entity answer and the approved dated Meetup member wording. `HOMEPAGE_FAQS` supplies both visible answers and `getFAQSchema`, and homepage `/join` literals retain `src`. The next How I AI fixture is dated 3 February 2027; the dinner fixture is dated 11 February 2027. The January pause sentence derives its return date from Edition 29. Main's newly merged long-tail answers are left to their owners; this lane adds no overlapping route or answer.

The cached Indonesia search pack is **PARTIAL**. The 1 Dec nine-result sample omitted the owned site for `bali startup community`, while the separate 9 Dec 38-query sample placed the homepage #2 for that term and `bali tech community` and #4 for `canggu startup`, without an AI Overview citation for those three. Those are dated snapshots, not a current ranking or evidence of improvement from this draft. The existing competitor teardown and Q01-Q04/Q16-Q18 coverage remain in the lane handoff. No fresh search, paid provider call, signup figure or uplift claim was made. The follow-up remains 6 January 2027 for the 23 Dec Ahrefs baseline and merge date plus 14 calendar days for like-for-like citations and owned signups once the scoreboard exists.

Static QA on the merged head: `git diff --check origin/main` passed. A source grep of the homepage TSX, home data, season CSS and this note found no em/en dash, banned phrase or retired member count. `node --test tests/home-board.test.mjs tests/home-credibility.test.mjs tests/aeo-phase1-facts.test.mjs` ran 9 passing cases and one failed test file: `home-credibility.test.mjs` could not import the absent `typescript` package because this worktree has no `node_modules`. This is a missing-dependency failure, not a passing homepage assertion. The command was not repeated. `npm ci`, TypeScript, lint, the full suite, build, local server, rendered JSON-LD, HTTP routes and 375px/1280px views were not run under the direct static-only instruction. Source observations are not rendered QA passes.

The homepage source, data and CSS remain in flight in another open PR, so this unit changes documentation only. Shared `llms.txt` has several other open owners and was not manually edited. The existing draft still contains visible homepage copy, claims and a named venue, so Josh's typed SHIP in the main Grok Bot chat on the final head is required before any main merge. Website auto-merge stays off.

## 27 Dec 2026 live-page teardown and later main sync

Public pages were read at about 15:44 AEDT without a paid search query. The cached 1 Dec and 9 Dec Indonesia SERP rows remain **PARTIAL** and are not current rankings. The two Facebook posts in the 1 Dec top three could not be opened; their answer detail is `source needed`.

| Page checked | Answer visible on the public page | Gap or treatment for this draft | Proof |
|---|---|---|---|
| BSTC Meetup group | Canggu location, audience, free entry, an upcoming 3 February 2027 builder night, and an owned join link. | #40 already supplies a shorter owned-site entity answer, event path and tagged join path. Keep the approved 28 Nov member wording rather than importing the live counter. | [Meetup group](https://www.meetup.com/bali-start-ups-tech-community/), read 27 Dec 2026. |
| Startup Grind Bali chapter | Local chapter purpose, event format, an upcoming pitch event, past-event links and a join action. | The homepage answers the community question and links to BSTC events. Pitch-specific detail belongs on the separate event/investor owner pages, not a new homepage answer. | [Chapter page](https://www.startupgrind.com/bali/), read 27 Dec 2026. |
| Bali Startup Camp | A bootcamp path through mentoring, pitching and awards. | Different programme intent. No claim about BSTC offering those stages was added. | [Programme page](https://inbis.primakara.ac.id/en/program/bali-startup-camp), read 27 Dec 2026. |
| Live BSTC homepage | Current public H1 and regional title, a community answer, event path and join action. Its extracted copy still has an older weekly line and unapproved counters. | #40's draft source replaces the first-screen answer and counters with the approved dated Meetup wording. The current live extraction does not establish that the draft or main's new pause note has deployed. | [BSTC homepage](https://www.balistartupandtech.com/), read 27 Dec 2026. |

Main then moved to `7b0ffba5708e9fcb807c622d6eb614068f1bb502` with an approved January pause note and other owner pages. The lane merged main in `05ad29c` and resolved the one homepage conflict by using one `now` value for both main's pause helper and #40's upcoming-event board. Main's exact `JANUARY_PAUSE_NOTE` stays in the fixtures section. #40's earlier first-screen Edition 29 sentence also remains in this held draft; the two pause messages are compatible but duplicate the January explanation. Josh can review both on the final PR head. No page from the newly merged long-tail work was edited.

Static merge checks: `git diff --check` passed; no conflict markers remained. `node --test tests/home-board.test.mjs tests/aeo-phase1-facts.test.mjs tests/aeo-phase5-pages.test.mjs` passed 15/15. The dependency-dependent credibility test remains failed from the earlier attempt because this worktree has no `typescript` package; it was not repeated. Build, local server and rendered QA remain NOT RUN under the direct static-only instruction. No current owned-signups scoreboard figure is available. The 6 January 2027 baseline recheck and merge + 14 calendar day follow-up remain the measurement plan.

## 27 Dec 2026 source route and asset inventory

A read-only filesystem audit of the merged draft found one homepage H1 and the root canonical. All 18 literal homepage `/join` hrefs had `src`, and the data-driven entity join href also had a source tag. All 35 guide slugs in the homepage topic list had a markdown file. Five literal homepage/data image paths, nine member portrait paths and eight home-band photo entries resolved to local files and metadata. Seventeen literal internal hrefs had matching local route or content sources. The audit found no missing source target; it does not prove a rendered link, successful HTTP response or redirect-free path. Dynamic event and city links, the external `/join` rewrite and browser image loading still need permitted runtime checks.

The added homepage TSX/data/CSS lines had no em or en dash, banned entry wording or retired member-count hit. The mobile CSS still gives the hero CTA row left clearance at narrow widths; a 375px and 1280px render has not run on this head. This was a temporary source audit, not a new test or change to the site.

## 27 Dec 2026 reverse-link and freshness check

The draft homepage links descriptively to the B1 community guides and `/events`, and its visible joins use tagged `/join` paths. The blog template gives each guide a Home breadcrumb, so there is a source-level return path, but its anchor is the generic word “Home”. The `/events` and `/faq` page sources have tagged join and event links but no content link back to `/`; their global navigation remains the return path. Reverse-link copy and those templates belong to lane 2, so they were read only here. The phase 4 descriptive reverse-link criterion is therefore not claimed as passed.

The B1 community guide still says the Startup Grind Bali chapter lists no dated upcoming event and no in-person Bali event since September 2025, with its last check dated 25 October 2026. The [public chapter page](https://www.startupgrind.com/bali/) read on 27 December now lists a dated upcoming in-person pitch event in February 2027. This is a source-freshness item for lane 3, which owns the guide. The homepage draft neither repeats nor changes that competitor claim. Off-site group text also remains an owner decision; this lane made no profile edit.

## 27 Dec 2026 dependency-enabled static QA

At about 15:57 AEDT, this worktree had 30 GiB free disk and swap below 85%, so the brief's own-worktree install gate allowed `npm ci`. It installed 517 packages and left tracked files unchanged. `npx tsc --noEmit` passed, `npm run lint` passed with no warnings, and the previously blocked `tests/home-credibility.test.mjs` passed 7/7. This resolves that earlier missing-dependency test failure on the current code. The full `npm test` run had 194 passes and three failures, all in the previously known lane-3 event-photo assertions: two display-photo coverage cases and one unused cover-list entry. The same failing suite was not repeated and no lane-3 file was edited.

The direct no-build instruction still applies. Build, local server, rendered JSON-LD and FAQ parity, HTTP routes, redirects, internal-link navigation and 375px/1280px render remain NOT RUN on this head. The installed dependencies are local and ignored; `package.json` and `package-lock.json` were not changed. The earlier source checks are not presented as rendered passes.

## 28 Dec 2026 exact-head static recheck

At 15:27 AEDT, draft PR #40 was open, draft, CLEAN and already contained `origin/main` at `7b0ffba5708e9fcb807c622d6eb614068f1bb502`. Main had changed the homepage and `public/llms.txt` within the prior 24 hours, and open PR #69 still overlaps the homepage source, data and CSS. This unit therefore changed no visitor copy, shared text, schema, metadata, join form or other lane's source. The current branch already contains the approved January pause note from main and the existing #40 answer-first homepage work. The two January explanations in the held draft still need Josh's copy review before a typed SHIP on the final head.

At the start of this recheck the Mac had 15 GiB free disk and 2,729.31 of 4,096 MiB swap in use. Existing worktree dependencies were present. The 28 Dec brief still directs static-only work: no exact-head build, local server, rendered JSON-LD, HTTP route request, redirect test or 375px/1280px render was run. A skipped check is not a pass.

| Static check on `c64bc219fa63a2311e40360d64b1cab53f752bdb` | Result |
|---|---|
| `npx tsc --noEmit` | PASSED |
| `npm run lint` | PASSED, no warnings or errors |
| Homepage and phase source tests | PASSED, 25/25 |
| `npm test` | FAILED, 194/197 passed. The same three event-photo assertions failed in `tests/event-display-photos.test.mjs` and `tests/event-share-images.test.mjs`, owned by lane 3. The command was not repeated. |
| `node ~/orca/evidence/bstc/homepage-source-audit-2026-12-27.mjs` | PASSED: one source H1, 18 tagged literal join links, 35 guide slugs, five literal images, nine member portraits, eight band photos and 17 static internal href targets; no missing source target. |
| `git diff --check origin/main` and added-line source grep | PASSED; no whitespace, dash, banned phrase, retired member figure or audience-percentage hit in added homepage source/data/CSS/test lines. |
| Exact-head build, rendered FAQ/schema, HTTP routes, redirects, links and viewport renders | NOT RUN under the brief's static-only direction. |

The public pages read on 28 Dec show the live BSTC homepage still uses its previous first-screen wording and historical counters, while #40 remains an unmerged draft. The separate 28 Dec handoff records the competitor teardown and source links; no current ranking, AI citation gain or owned-signup count is claimed. The cached Indonesia keyword pack is **PARTIAL**. The 23 Dec Ahrefs baseline recheck remains due 6 Jan 2027; post-merge comparison remains merge date plus 14 calendar days. No scoreboard figure yet.

## 30 Dec 2026 carry to QA

At 10:02 AEDT, `origin/main` remained `7b0ffba5708e9fcb807c622d6eb614068f1bb502`, already an ancestor of the #40 branch. The local and remote #40 heads both stood at `0b3aa3f3b8872f17265a49525aadee4ab72d984e`; no merge commit was needed. #40 remained open, draft and held. Open #69 still overlaps `src/app/page.tsx`, `src/data/home.ts` and `src/app/season.css`; #116 also overlaps the page. Those visitor-facing files were inspected but not edited. The lane inventory has no further page owned by lane 4.

The exact-head static checks passed: TypeScript, lint, 15 targeted homepage tests, the 7 image/source tests, and the source route/asset audit. That audit counted one H1, 18 tagged literal `/join` hrefs, 35 guide slugs, five literal image paths, nine member portraits, eight home-band photos and 17 static internal href targets, with no missing target. `npm test` failed 3/197 on the same event-photo assertions from the previous session, in lane-3-owned event and photo files. The failure was not repeated. `git diff --check origin/main` and scans of changed home source/data/CSS for em or en dashes, banned wording, retired figures and audience percentages found no relevant hit.

Source inspection found the preserved H1 and `/` canonical, H2 section headings, named event row headings, descriptive alt text for content photos, an empty alt on portraits beside named profile links, and `fill` images inside sized boxes. Five directly referenced home photos had valid pixel dimensions. The FAQ schema and visible FAQ render from the same `HOMEPAGE_FAQS` array. All source `/join` links carry a lowercase `home-` source parameter; the entity link carries `home-entity`. The CSS has responsive grid rules down to 480px and a global reduced-motion rule; the site MotionProvider uses the visitor preference for motion components. No technical change was confirmed from source alone. A browser layout and accessibility check is still needed.

Resource gates barred the rendered run: swap began at about 89% and free disk briefly fell below 10 GiB. When the gate briefly cleared at 10:11 AEDT (10.35 GiB free, 81.7% swap), an exact-head build started under the shared lock. Its prebuild count check and compilation passed, but the monitor stopped only this build during static page generation (34/139 pages) when swap rose to 91.9%. The lock was released. The full build FAILED to complete; no local server, browser, rendered JSON-LD parser, HTTP route/redirect check or 375px/1280px render was run. GitHub reported a successful Vercel check for the prior head, but its preview redirects to a login page, so its HTML could not be audited. The Vercel status is not a substitute for local QA. Recheck the resource gate before closing the session. The existing visible-copy, claims and venue hold still requires Josh's typed SHIP in the main Grok Bot chat on the final head before any main merge.
