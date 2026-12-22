# Homepage AEO gap review, 22 Dec 2026

Lane: 3 - HOME PAGE (handover BSTC-4). This branch is a held draft for Josh. It starts from `origin/main` and does not edit the branches for PR #40 or #103. The intended outcome is more owned signups through `/join`; no owned-signups scoreboard figure is available.

## Question coverage

Source wording and owner routes: `~/orca/evidence/bstc/citations/kit/prompt-map.csv`. The last completed citation sample is Google AI Overview, 23 Nov 2026, potentially personalised. The 21 Dec five-engine sample remains pending. The 22 Dec read-only HTTP check returned 200 and parsed question/schema coverage for `/blog/tech-communities-in-bali` and `/events`. A later request returned 200 for `/how-i-build-with-ai` without a question parse. Other requests timed out intermittently. For those routes, the exact-question and FAQ findings below carry forward the 21 Dec checked audit, rather than asserting a new live check. The local draft's four added FAQs are separate from the live results. “Named” means BSTC appeared in the 23 Nov answer.

| Q | Live owner route | Exact visible / FAQPage | Direct opening answer and date | Last citation, 23 Nov Google |
|---|---|---|---|---|
| Q01 | `/blog/tech-communities-in-bali` | yes / yes | Exact answer late, directory checked 25 Oct | named, homepage cited |
| Q02 | `/blog/tech-communities-in-bali` | no / no | No direct answer, checked 25 Oct | named, homepage cited |
| Q03 | `/blog/tech-communities-in-bali` | no / no | No direct answer, checked 25 Oct | named, homepage cited |
| Q04 | `/blog/tech-communities-in-bali` | no / no | No direct answer, checked 25 Oct | named, meet-founders guide cited |
| Q05 | `/events` | no / no FAQPage | No this-week answer; next listed 3 Feb 2027 | named, no BSTC page cited |
| Q06 | `/events` | no / no FAQPage | How I AI near top; January break conflicts with weekly wording | named, no BSTC page cited |
| Q07 | `/events` | no / no FAQPage | No this-week answer; January dinner cancelled | named, event page cited |
| Q08 | `/events` | no / no FAQPage | Free entry near top, exact question absent | named, event page cited |
| Q09 | `/blog/digital-nomad-community-bali` | no / no exact FAQ | Topical opening, dated 26 Oct | not named, no citation |
| Q10 | `/blog/digital-nomad-community-bali` | no / no exact FAQ | Topic covered, dated 26 Oct | named, meet-founders guide cited |
| Q11 | `/blog/digital-nomad-community-bali` | no / no exact FAQ | Coworking covered, dated 26 Oct | not named, no citation |
| Q12 | `/blog/digital-nomad-community-bali` | no / no exact FAQ | No direct answer, dated 26 Oct | named, meet-founders guide cited |
| Q13 | `/blog/bali-angel-investors-2026` | no / no FAQPage | Live guide dated 8 Jun; #39 draft has exact FAQ | not named, investor guide cited |
| Q14 | `/blog/bali-angel-investors-2026` | no / no FAQPage | Same live gap; #39 draft has exact FAQ | not named, no citation |
| Q15 | `/blog/bali-angel-investors-2026` | no / no FAQPage | Same live gap; #39 draft has exact FAQ | named, meet-founders guide cited |
| Q16 | `/faq` | no / shorter variant | Opening points to `/join` | named, homepage cited |
| Q17 | `/faq` | no / shorter variant | Opening says events are free | named, `/community` cited |
| Q18 | `/how-i-build-with-ai` | yes / yes | Exact FAQ late; next listed 3 Feb 2027 | named, Edition 21 cited |

Q01 to Q04 are the homepage's B1 contribution. Q16 to Q18 are brand-path checks. Q05 to Q15 belong to other owner routes. The new homepage FAQ draft uses four visible answers and the existing shared `getFAQSchema` call, so the JSON-LD reads from the same question and answer list. Rendered parity is not yet checked under the static-only guard.

## B1 gaps and proposed copy

The 9 Dec DataForSEO sample ranked the homepage at #2 for `bali startup community` and `bali tech community`, and #4 for `canggu startup`, without an AI Overview citation for those terms. `bali founders`, `bali entrepreneurs` and `bali technology` neither ranked nor appeared as cited sources in that returned set. The 21 Dec #40 draft already answers community and Canggu intent near the first screen. This separate branch proposes an entity H1, a free events subhead and four startup-in-Bali FAQs; it must be reconciled with #40 before shipping. The `bali technology` query may concern the broader technology sector, so no sector claim was added.

**PROPOSED TITLE POSITIONING (NEEDS JOSH APPROVAL):** Josh approved the exact headline “Southeast Asia's largest tech community” on 28 Oct 2026. The existing title and description use that approved wording or the existing founder-led variant, so this is an editorial positioning decision, not an unsourced-claim correction. If Josh wants an entity-first search title, ask lane 2 to change `SITE.tagline`, `SITE.description` and the root metadata together. Those shared files are unchanged here.

**PROPOSED TITLE (NEEDS JOSH APPROVAL):** “Bali Startup & Tech Community | Free Events in Bali” (51 characters). This is an entity-first option, not a metadata edit. Proposed description: “Bali Startup & Tech Community brings founders, engineers and operators together at free events in Canggu. Join free and see the next listed date.” The approved regional headline may remain in visible copy if Josh chooses this title.

**NEEDS JOSH:** All new visitor copy in this branch, including the H1, subhead, retired-count replacement, FAQ answers and `llms.txt` edits, remains a draft. The weekly series wording needs a date check against the January pause before release. PR #40 changes the homepage source, so integration must preserve its answer and join work while resolving the overlap. PR #103 owns a separate public-figure checker and was not edited.

## Reconciliation for PR #40 and PR #116

Compared `origin/main` at `bc0bee7193524ff241eda4accf9b45d1794758a8`, #40 at `88dce144c9bfd48740a826d7f4b0441537ed174e` and #116 at `50d8f8f7c3e3521f84359a83250a207842f27e15`. Both are clean against main separately, but both edit `src/app/page.tsx`. #40 also edits `src/data/home.ts` and `src/app/season.css`, while #116 edits `public/llms.txt`, which is shared with #42, #69 and #80. No branch was merged into the other for this review.

| Area | #40 | #116 | Integration decision |
|---|---|---|---|
| First screen | Keeps “Home ground in Bali” H1 and adds full entity name in the lede | Changes H1 to the full entity name and adds free event wording | Josh chooses the H1. Keep one H1, the dated Meetup fact and the `/join?src=home-hero` CTA. Check the 375px layout after choosing. |
| Figures | Replaces the scoreboard's retired or unapproved counters with the dated member figure and free status; removes cross-community growth and audience percentages | Replaces the attendee and member figures but retains nights, rating, growth and audience percentages | Prefer #40's fact treatment; review every retained figure against the 1 Dec ruling before publishing. Keep the final band aligned to the one approved member figure. |
| FAQ | Rewrites the original seven answers to remove unsupported counts and cadence claims, with one array for visible answers and FAQPage | Adds four startup-in-Bali answers, but keeps the original seven answers from main | Combine #40's corrected seven with #116's four, removing duplicate intent only after Josh chooses the final copy. Use the same array for visible answers and JSON-LD. Each new FAQ has a tagged `/join` link. |
| Events board | Routes RSVP shortcuts to event detail pages, adds venue credit, free entry, a tagged board join link and a bounded fixture list | Leaves the main board intact | Preserve #40's board work if the combined draft supersedes it. Confirm the February 2027 event appears first. |
| B1 links | Adds entity and answer blocks plus a short guide row using `src/data/home.ts` | Adds guide links beneath the community facts and four FAQ answers | Keep one B1 guide row and the descriptive links to the community, BSTC and meet-founders guides. Avoid duplicate rows. Reverse links belong to other lanes and their open PRs. |
| Shared files | `src/data/home.ts` and `src/app/season.css` also overlap #69 | `public/llms.txt` also overlaps #42, #69 and #80 | Integrator resolves each overlap on the chosen branch; no blind merge of all open PRs. |

**Choice for Josh and integrator:** Fold the four new #116 questions and chosen entity wording into #40 if #40 is the release base, or supersede #40 with a combined branch that explicitly ports its board, fact, answer and join work. Keep both draft PRs open until Josh chooses. Any combined homepage copy still needs Josh's typed SHIP in the main Grok Bot chat before main. The integrator's low-risk authority covers links and metadata only, not this copy.

**January wording check:** `src/app/page.tsx` still says “Free weekly AI builder nights”, “How I AI runs every Wednesday” and “Live AI builds every Wednesday”; `src/data/home.ts` has an “Every Wednesday” format badge. Main cancelled the January 2027 nights, and the next confirmed How I AI listing is Wednesday 3 February 2027. TODO(josh): approve a dated pause note or replacement cadence wording before release. No new event cadence assertion was added here.
