# BSTC B1 to B5 question coverage, 22 Dec 2026

Lever: acquisition through owned `/join?src=` signups, supported by a dated
answer and citation baseline. This is an internal source board, not new page
copy or a live answer-engine result. It carries forward the frozen Q01 to Q18
map in the lane's `prompt-map.csv`. The bstc-hub P-number mapping remains
TODO(lachlan). Do not edit its P01 to P48 prompts when access arrives.

The last completed manual question check was Google AI Overview on 23 Nov
2026, 3:16pm to 3:24pm WITA, in a signed-in Google profile with `hl=en&gl=id`.
Its raw CSV and answer files are at
`~/orca/evidence/bstc/citations/citation-log-2026-11-23.csv` and
`~/orca/evidence/bstc/citations/answers-2026-11-23/`. It recorded 18 of 18
overviews, 14 answers naming BSTC and 13 linking to the BSTC site. Every cited
BSTC page linked to `/join` when checked that day. This was a personalised
Google sample, not a fresh 22 Dec check. The other four engines yielded no
usable answer in that run.

The scheduled 21 Dec five-engine sheet has 90 pending slots, zero collected.
Source: `~/orca/evidence/bstc/citations/2026-12-21/citation-log-2026-12-21.csv`
and its weekly note. Pending is neither a missed mention nor a loss. Josh's
static-only instruction prevents browser collection in this session.

| Q | Cluster | Owner page from frozen map | 23 Nov Google: named / BSTC site link | 21 Dec five-engine status |
| --- | --- | --- | --- | --- |
| Q01 | B1 | `/blog/tech-communities-in-bali` | yes / yes | 5 pending |
| Q02 | B1 | `/blog/tech-communities-in-bali` | yes / yes | 5 pending |
| Q03 | B1 | `/blog/tech-communities-in-bali` | yes / yes | 5 pending |
| Q04 | B1 | `/blog/tech-communities-in-bali` | yes / yes | 5 pending |
| Q05 | B2 | `/events`; `/blog/best-tech-events-bali` | yes / no | 5 pending |
| Q06 | B2 | `/events`; `/blog/best-tech-events-bali` | yes / no | 5 pending |
| Q07 | B2 | `/events`; `/blog/best-tech-events-bali` | yes / yes | 5 pending |
| Q08 | B2 | `/events`; `/blog/best-tech-events-bali` | yes / yes | 5 pending |
| Q09 | B4 | `/blog/digital-nomad-community-bali`; `/blog/meet-founders-in-bali` | no / no | 5 pending |
| Q10 | B4 | `/blog/digital-nomad-community-bali`; `/blog/meet-founders-in-bali` | yes / yes | 5 pending |
| Q11 | B4 | `/blog/digital-nomad-community-bali`; `/blog/meet-founders-in-bali` | no / no | 5 pending |
| Q12 | B4 | `/blog/digital-nomad-community-bali`; `/blog/meet-founders-in-bali` | yes / yes | 5 pending |
| Q13 | B5 | `/blog/bali-angel-investors-2026` | no / yes, source chip only | 5 pending |
| Q14 | B5 | `/blog/bali-angel-investors-2026` | no / no | 5 pending |
| Q15 | B5 | `/blog/bali-angel-investors-2026` | yes / yes | 5 pending |
| Q16 | B1, accuracy | `/faq` | yes / yes | 5 pending |
| Q17 | B1, accuracy | `/faq` | yes / yes | 5 pending |
| Q18 | B2, accuracy | `/how-i-build-with-ai` | yes / yes | 5 pending |

The 9 Dec DataForSEO Indonesia desktop SERP pack sampled 38 different queries:
BSTC appeared in organic results for 13 and as an AI Overview source for 14.
The assigned B1 to B5 target and query summary is in
`baseline-2026-12-22.md`. The pack did not preserve the ranking BSTC URL,
so its domain positions cannot be assigned to a page. The 18 Dec
DataForSEO LLM Mentions aggregate used another query set and found zero BSTC
domain mentions and 13 Meetup mentions. Neither product updates the 23 Nov
manual Q01 to Q18 outcomes, and no provider call was made today.

Open source work to review after integration: B1 #40 and #116 plus overlapping
#69; B2 #42 and #49; B3 to B5 #39, #51, #80, #102 and #115. These drafts do not
establish live answer coverage. #41 and #117 are measurement and site-health
drafts, not owner-page copy. The 21 Dec #113 merge removed January 2027 event
listings, so Q05 to Q08 and Q18 need a date check on the combined site before
a new citation comparison. Exact-head rendered QA remains NOT RUN under the
static-only guard.

For each owner-page PR that actually merges, record its merge date and check
the same query, Search Console clicks and impressions if Josh grants read
access, and owned `/join?src=` signups 14 calendar days later. Until then the
check date is `source needed (merge date + 14 days)`. GSC and GA4 are
`source needed`; the bstc-hub scoreboard path and Q-to-P map are
`TODO(lachlan)`. No scoreboard figure yet.

## 23 Dec status and owner routing

No new Q01 to Q18 answer was collected on 23 Dec. The table above remains the
dated 23 Nov Google sample plus the pending 21 Dec five-engine slots; it is
not a current mention rate. The 28 Dec sheet is prepared with 90 pending
slots and no inferred outcomes. The 9 Dec 38-query Indonesia SERP sample is
at the inclusive end of its 14-day cache window today; the 18 Dec aggregate
still reports zero BSTC-domain mentions on its separate query set. Neither
source changes an individual Q row.

Open owner work after the 22 Dec branch clean-up: B1 #40 and #116 must be
folded under Josh's approved default, with #69's homepage overlap reviewed;
B2 #42 and #39 need their event/template overlap resolved; B3 to B5 #39,
#51, #71, #80 and #115 need owner and copy review. #49, #102 and #110 were
closed unmerged, so they are not release inputs. Q14's proposed comparison
line and investor-events FAQ were not approved and must stay out of page copy.
The source audit accepted 31 exact inherited member-figure findings on
23 Dec. A 24 Dec static-only review added the current `/resources` 2,100+
claim to the detector, making 32 exact inherited source findings. They are
accepted only for #117 tooling and remain public content issues for owners.

| Measurement row | 23 Dec status | Next check |
| --- | --- | --- |
| Q01 to Q18 manual five-engine answers | 21 Dec: 90 pending; 28 Dec: 90 prepared and pending | Collect complete answers with dates and citation URLs; do not score pending as absent. |
| B1 to B5 owner-page clicks and impressions | GSC source needed | 14 calendar days after each actual owner-page merge, if Josh grants read access. |
| B1 to B5 owned `/join?src=` signups | No scoreboard figure yet; TODO(lachlan) bstc-hub path and Q-to-P map | Same post-merge date, using the owned signup definition and `src` attribution. |
