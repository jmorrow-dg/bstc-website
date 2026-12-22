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

**PROPOSED REMOVAL (NEEDS JOSH APPROVAL):** Remove the unsourced “Southeast Asia's Largest Tech Community” title and meta superlative from `SITE.tagline` and `SITE.description` in `src/lib/constants.ts` and the root metadata in `src/app/layout.tsx`. Those shared files belong to the schema lane and are unchanged here. The same superlative remains in existing homepage FAQ copy and should be resolved in the same approval decision.

**PROPOSED TITLE (NEEDS JOSH APPROVAL):** “Bali Startup & Tech Community (BSTC) | Free Tech, AI & Founder Events in Bali”. This is the requested entity-first title proposal, not a metadata edit. It exceeds the page standard's 60-character title guidance and needs an explicit decision or shorter approved variant. A replacement meta description should use the full entity name, Canggu, free events and the dated Meetup member wording without a regional ranking claim.

**NEEDS JOSH:** All new visitor copy in this branch, including the H1, subhead, retired-count replacement, FAQ answers and `llms.txt` edits, remains a draft. The weekly series wording needs a date check against the January pause before release. PR #40 changes the homepage source, so integration must preserve its answer and join work while resolving the overlap. PR #103 owns a separate public-figure checker and was not edited.
