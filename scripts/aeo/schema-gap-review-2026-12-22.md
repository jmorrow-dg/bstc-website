# BSTC schema gap review, 22 Dec 2026

1 - AEO SCHEMA (handover BSTC-2). Static source review on the draft #42 branch after incorporating main's approved #113 January cancellations. The pre-existing uncommitted lockfile and untracked breadcrumb note were left alone. Swap exceeded 85%, so no build, test run, server or browser check was made.

## Event date and canonical route

The 22 Dec work order names `/events/how-i-ai-edition-25` as the 3 February 2027 event. Main #113 removed Edition 25 through 28 and the January dinner because those nights were cancelled. The first listed How I AI session is **Edition 29** at `/events/how-i-ai-edition-29`, dated 3 February 2027 at 18:00 Bali time in its frontmatter. `getEventSchema` derives `startDate` as `2027-02-03T18:00:00+08:00` and `eventStatus` as `https://schema.org/EventScheduled`. The canonical edition route and `/events` both returned HTTP 200 and contained that timestamp in their live HTML on 22 Dec. The Edition 29 page also contained `EventScheduled`. No `2027-01` date remained under `content/events`, `src/app/events`, `src/app/how-i-build-with-ai` or `src/lib/schema.ts` after the merge. The cancelled Edition 25 route timed out during a read-only HTTP check, so its redirect was not verified.

## How I AI series

The evergreen `/how-i-build-with-ai` page already emitted EventSeries for the next listed event. Draft #42 now proposes the existing hub fragment as the stable EventSeries `@id`, includes archived edition Event nodes in `subEvent`, and gives each edition Event a `superEvent` back-link. The canonical `/events/<slug>` edition template also links visibly to the series hub. **PROPOSED (NEEDS JOSH APPROVAL):** the stable identity and new visible link. #49 overlaps the schema and event templates and needs file-by-file reconciliation before merge.

## Organisation identity

The existing sitewide Organization already has a Canggu/Bali postal address and Meetup, LinkedIn and Instagram `sameAs` values. Draft #42 adds a matching Place `location` without a street address. It does not add Luma event URLs or the Remote Builders directory to `sameAs`: an event URL is not a confirmed BSTC organisation profile, and Remote Builders is identified in this repo as a separate directory. A 22 Dec read-only URL check returned HTTP 200 for the Luma Edition 29 event and the Remote Builders directory, redirected the LinkedIn group to login, and timed out for Meetup and Instagram. These checks do not verify a same-entity profile. **PROPOSED (NEEDS JOSH APPROVAL):** any future `sameAs` expansion, with the exact BSTC-owned profile URLs supplied first.

## Question coverage and held answer work

The Q01 to Q18 source table remains in `question-coverage-2026-12-21.md`; the 22 Dec handover records the full refreshed table. The exact questions and FAQ gaps are unchanged in source. Main's January cancellation merge updates the date check for Q05 to Q08 and Q18 to Edition 29 on 3 February. Read-only HTML checks returned `/events` HTTP 200 with no FAQPage or exact Q05 to Q08 question and `/blog/digital-nomad-community-bali` HTTP 200 with FAQPage but no exact Q09 to Q12 question. The other four owner-page requests timed out, so their live HTML is unavailable. The Q05 to Q08 and holiday wording patches under `~/orca/evidence/bstc/` each still pass `git apply --check` but remain unapplied while #49 edits `/events` and visible answer wording waits for Josh.

Full test, typecheck, lint, build, rendered route and browser validation: **NOT RUN**, high-swap static-only guard. Read-only HTTP checks and source inspection are partial evidence, not a release gate.
