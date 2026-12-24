# Homepage AEO gap review, 22 Dec 2026

Lane: 3 - HOME PAGE (handover BSTC-4). This review began on held draft #116. Josh's 22 Dec 2026 defaults now set #40 as the integration base, retain its H1 and regional title, and require a dated January pause note. These are decisions, not a typed SHIP. The intended outcome is more owned signups through `/join`; no owned-signups scoreboard figure is available.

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

The 9 Dec DataForSEO sample ranked the homepage at #2 for `bali startup community` and `bali tech community`, and #4 for `canggu startup`, without an AI Overview citation for those terms. `bali founders`, `bali entrepreneurs` and `bali technology` neither ranked nor appeared as cited sources in that returned set. #40 answers community and Canggu intent near the first screen. Josh chose its H1, so only #116's four startup-in-Bali FAQs and descriptive B1 links are folded into #40. The `bali technology` query may concern the broader technology sector, so no sector claim was added.

**TITLE DECISION:** Josh approved the exact headline “Southeast Asia's largest tech community” on 28 Oct 2026 and chose to keep the existing regional title on 22 Dec. `SITE.tagline`, `SITE.description` and root metadata remain unchanged.

The earlier entity-first title proposal is superseded by that decision. No title or meta change is requested from lane 2.

**HELD FOR TYPED SHIP:** The combined homepage and `llms.txt` copy still require Josh's typed SHIP on the exact final #40 head. The January pause note follows his 22 Dec decision. PR #103 owns a separate public-figure checker and was not edited.

## Reconciliation for PR #40 and PR #116

Pre-integration comparison: `origin/main` at `bc0bee7193524ff241eda4accf9b45d1794758a8`, #40 at `88dce144c9bfd48740a826d7f4b0441537ed174e` and #116 at `5c7fc7232d196f859488be1d9e3808431957f30e`. Both were clean against main separately, but both edited `src/app/page.tsx`. #40 also edited `src/data/home.ts` and `src/app/season.css`, while #116 edited `public/llms.txt`, which is shared with #42, #69 and #80.

| Area | #40 | #116 | Integration decision |
|---|---|---|---|
| First screen | Keeps “Home ground in Bali” H1 and adds full entity name in the lede | Changes H1 to the full entity name and adds free event wording | Keep #40's H1, dated Meetup fact and `/join?src=home-hero` CTA, per Josh's decision. Check the 375px layout. |
| Figures | Replaces the scoreboard's retired or unapproved counters with the dated member figure and free status; removes cross-community growth and audience percentages | Replaces the attendee and member figures but retains nights, rating, growth and audience percentages | Keep #40's fact treatment. Review any retained figure against the 1 Dec ruling. Keep the final band aligned to the one approved member figure. |
| FAQ | Rewrites the original seven answers to remove unsupported counts and cadence claims, with one array for visible answers and FAQPage | Adds four startup-in-Bali answers, but keeps the original seven answers from main | Combine #40's corrected seven with #116's four. Use the same array for visible answers and JSON-LD. Each new FAQ has a tagged `/join` link. |
| Events board | Routes RSVP shortcuts to event detail pages, adds venue credit, free entry, a tagged board join link and a bounded fixture list | Leaves the main board intact | Preserve #40's board work. Confirm the February 2027 event appears first. |
| B1 links | Adds entity and answer blocks plus a short guide row using `src/data/home.ts` | Adds guide links beneath the community facts and four FAQ answers | Keep #40's guide row and extend its community-facts note to the meet-founders guide and tagged join path. Reverse links belong to other lanes and their open PRs. |
| Shared files | `src/data/home.ts` and `src/app/season.css` also overlap #69 | `public/llms.txt` also overlaps #42, #69 and #80 | Integrator resolves each overlap on the chosen branch; no blind merge of all open PRs. |

**Decision and integration:** Josh chose #40 as the base. Its H1, board, fact cleanup, answer blocks and join paths remain. The four #116 questions and its B1 guide path are folded into #40 without duplicate guide rows. Leave #116 open for the integrator to record as superseded. The combined homepage copy still needs Josh's typed SHIP in the main Grok Bot chat before main. The integrator's low-risk authority covers links and metadata only, not this copy.

**January wording decision:** Main cancelled the January 2027 nights, and the next confirmed How I AI listing is Wednesday 3 February 2027. Josh chose a dated pause note on 22 Dec. The combined page and format badge must reflect that date; the exact final copy remains held for typed SHIP.

## 24 Dec carry-forward review of the 23 Dec PM baseline

Source: Josh's PM brief, reporting live Ahrefs data from 23 Dec 2026 for `balistartupandtech.com`. The homepage ranked #10 in Indonesia for `startup bali` (reported volume 40-50, KD 28, estimated traffic 1) and #11 for `startup di bali` (reported volume 0). `/community` ranked #7 in the Philippines for `bstc` (reported volume 0). These are ranking estimates for the cited market and date, not visitor or owned-signup counts. The PM brief marks DataForSEO PARTIAL and paid calls paused; no fresh paid query was made in this review. Recheck the same queries on 6 Jan 2027, and again 14 days after an eventual merge if that date differs.

The combined #40 homepage already puts the full Bali Startup & Tech Community name and a plain description in the first screen, keeps Josh's approved “Home ground in Bali. Members everywhere.” H1 and regional title, and answers whether there is a startup community in Bali, where founders meet, whether events are free, and how to join. The answers and the first-screen button route to tagged `/join` links. A new exact-match `startup bali` phrase would read unnaturally in the English copy, while `startup di bali` is an Indonesian query; neither phrase was inserted solely to mirror the keyword report. Ranking #10 to top five is the review goal, not a promised outcome. The owned-signups scoreboard remains unavailable: no scoreboard figure yet.

### Figure and schema verification, source only

The homepage source uses one `MEMBER_FIGURE` template, assembled from `MEMBERS_PLUS`, `STATS.countries` and `MEETUP_CHECKED`, for its visible answer and FAQPage list. At the checked constants it resolves to the sole approved wording: “2,850+ members on Meetup from 100+ countries (28 Nov 2026).” The FAQPage helper receives that same list. The last built HTML review on #40 found 11 matching visible and schema answers, but it predates the latest text-only edits; no new build or browser run was made while swap exceeded 85%.

`/community` **does not pass** the PM member-figure rule on the current source. `src/app/community/page.tsx` lines 20-24 describe the count as “2,850+ founders, engineers, and operators,” which changes who is counted and omits the approved country wording. Lines 103-108 render the retired about-4,500 attendee claim; lines 116-142 render a 2,850+ Meetup count without the full approved wording plus retired event and rating figures; lines 340-347 repeat the rating count. The page's FAQPage data and visible FAQ share `COMMUNITY_FAQS`, but the page also inherits sitewide Organization schema from `src/app/layout.tsx`. `src/lib/schema.ts` uses numeric `STATS.members` (2850) and `STATS.events` (55) in that schema; `src/lib/constants.ts` supplies the shared metadata description with the approved number in a different word order. These files belong to lane 2 and were read only. TODO(lane 2 and Josh): reconcile `/community`, shared metadata and Organization schema with the 1 Dec ruling; decide how to represent the approved lower-bound member figure in numeric schema fields. Do not substitute an invented count. The homepage title remains Josh's approved regional title.

The PM source also notes a competitor with membership and coworking pages and two Bali event results. Their names and claims are held in internal research only; no other organisation was named in new visitor copy. PR #40 remains draft and needs Josh's typed SHIP on the final head. PR #116 stays open for the integrator to mark superseded after #40 is accepted.
