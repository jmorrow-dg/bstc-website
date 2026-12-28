# BSTC question coverage, 21 December 2026

## 28 Dec 2026 source and public-page check

The B6 assignment has no target keyword or query-specific competitor SERP, so
the top-three page teardown, secondary-keyword gaps and competitor proof are
`source needed`. The supplied 9 Dec cross-query sample is historical and past
its 14-day cache window. No ranking change, citation gain or signup result is
inferred from it. The Monday 28 Dec citation sheet still has 90 pending slots
and no collected answer; pending is not a loss. GSC clicks and impressions are
`source needed`, and there is no owned-signups scoreboard figure yet.

Main at `7b0ffba5708e9fcb807c622d6eb614068f1bb502` changed homepage,
event, FAQ and sponsor source through #129. The homepage remains lane 4's page
and is also in open drafts; this lane did not edit its opening, H2s, metadata,
FAQ, schema or links. A read-only public homepage view on 28 Dec showed the
approved dated member sentence in the hero and older dynamic counters in the
numbers block. The scanner in #41 now flags any visible “new members” count,
including a changed counter value, while leaving visitor copy untouched.
This public-page observation is not exact-head rendered QA.

The #41 source diff against current main still contains only the approved
404 recovery controls, two footer guide links, first-paint change and narrow
retired chat-count correction on `/sponsors` in visitor files. Main's #129
sponsor FAQ additions are preserved. The sponsor copy, 404 and footer wording
remain held for Josh's typed SHIP on the final head. The `/resources` member
claim is unowned and must go to Josh for an owner and copy decision; lane 2
owns FAQ parity and breadcrumb templates, lane 3 owns blog wording, and lane 4
owns homepage counters. No other owner's file was edited here.

Join attribution still needs an owner convention before #117's full-slug
source check becomes an integration gate: #39 and #115 use shortened article
aliases, while #42 proposes bounded footer aliases for long slugs. The
receiver's final attribution behaviour is untested in this lane. The 14-day
measurement check remains the actual merge date plus 14 calendar days; there
is no merge date yet. Static source checks can run today. Current-head HTTP,
JSON-LD, mobile and desktop renders, Lighthouse and the full suite are NOT RUN
under today's static-only instruction.

## 27 Dec 2026 source addendum after main PR #126

This addendum is a source review at `origin/main` `3af180eea4a048d2aa210d804758fa8d279532d2`, merged into the lane branch. It does not change the dated 21 Dec table or establish a fresh answer-engine observation. PR #126 changed the `/faq` membership questions to the frozen Q16 wording, “How do I join Bali Startup & Tech Community?”, and Q17 wording, “Is BSTC free?”. The Q17 visible answer explicitly says joining and every BSTC event are free and that people pay for their own food and drinks. The FAQ data feeds the visible answer and `getFAQSchema`; rendered word-for-word parity is still NOT RUN under the static-only Mac guard. This is a source-level improvement for Q16 and Q17, not a new citation or signup result.

PR #126 also updated six existing guides' stale event dates and the approved member figure. The next listed event files on main still date How I AI Edition 29 to 3 Feb 2027 and dinner #42 to 11 Feb 2027. These files are date evidence only, not proof of external RSVP availability. Q05 to Q08 and Q18 still need a dated answer-engine check, and the 28 Dec five-engine sheet remains 90 pending slots. The 9 Dec DataForSEO SERP sample has aged beyond the 14-day cache window; no fresh ranking or competitor claim is made. GSC clicks and impressions are `source needed`; owned signups are “no scoreboard figure yet” pending TODO(lachlan). The 14-day review date is the actual merge date plus 14 calendar days, still unknown for PR #41.

Static review by lane 5 - SITE HEALTH & MEASUREMENTS (handover BSTC-5), 21 December 2026 AEDT. The question set is the frozen Q01-Q18 `prompt-map.csv`. Source baseline is `origin/main` at `bc0bee7193524ff241eda4accf9b45d1794758a8`, with open drafts #39, #42, #49, #51 and #102 checked at their fetched heads. This is a source review, not a live page or rendered JSON-LD check: swap was above 85%, so browser, capture, build and full test work were barred. Every live-page result below remains **unverified**.

For blog pages, `src/app/blog/[slug]/page.tsx` emits `getFAQSchema(p.faq)` when frontmatter has `faq`; the content is rendered from Markdown. This supports a source-level parity check, not a rendered parity pass. The `/events` page emits an upcoming Event ItemList but no FAQPage. `/faq` and `/how-i-build-with-ai` build FAQPage data from the same answer values rendered visibly. “Near top” means the page introduction or first roughly 200 body words, not a buried FAQ. Exact means the frozen prompt appears verbatim in the owner page source, ignoring case.

## Owner-page coverage

| ID and frozen question | Owner page on main: exact / direct answer near top / FAQ | Open draft and date check |
| --- | --- | --- |
| Q01 What is the biggest startup community in Bali? | `/blog/tech-communities-in-bali`: yes / partial / yes. The FAQ is lower down; the introduction does not establish a current size ranking. Main still has retired member figures. | #39 keeps the exact FAQ and uses the approved BSTC member snapshot, but still contains other-group member and rating counts that need source and claims review. Its directory facts are checked mostly 25 Oct; its regular Wednesday wording needs the January break. |
| Q02 What are the best tech communities in Bali for founders? | Same: no / partial directory advice / no matching FAQ. | #39 still lacks the exact question and direct answer. Its group checks are mostly 25 Oct. `needs-josh` for any new wording. |
| Q03 Is there a startup or founder community in Canggu? | Same: no / partial BSTC introduction / no matching FAQ. | #39 still lacks the exact question and direct answer; its event rhythm needs the January break. `needs-josh`. |
| Q04 Where do tech people and software engineers meet in Bali? | Same: no / no direct answer / no matching FAQ. | #39 still lacks the exact question; group activity checks are from 25 Oct. `needs-josh`. |
| Q05 What tech events are on in Bali this week? | `/events`: no / no week-specific answer / no FAQ. It has dynamic upcoming Event ItemList. `/blog/best-tech-events-bali` has no FAQ. | #42 has no matching FAQ. #49 overlaps `/events`. Main's event files list no BSTC date in 21-27 Dec; the next source listing is 3 Feb 2027. Live RSVP availability was not checked. `needs-josh` for a visible answer. |
| Q06 Are there any AI meetups in Bali? | Same: no exact question / general How I AI description / no FAQ. | #42/#49 do not add the matching FAQ. The static “every Wednesday” line omits the January break. `needs-josh`. |
| Q07 Is there a founder networking event in Canggu this week? | Same: no / no week-specific answer / no FAQ. | #42/#49 do not add the matching FAQ. A source-derived upcoming listing cannot answer “this week” without current dates. `needs-josh`. |
| Q08 Are there free startup events in Bali? | Same: no / general free-event statement / no FAQ. | #42/#49 do not add the matching FAQ. Date-specific availability needs a current listing. `needs-josh`. |
| Q09 Where do digital nomads network in Bali? | `/blog/digital-nomad-community-bali` and `/blog/meet-founders-in-bali`: no / related advice / no matching FAQ. | #39 and #102 still lack exact wording; #51 also edits the nomad page. Oct group checks and regular-event wording need review. `needs-josh`. |
| Q10 I'm a remote founder moving to Bali. How do I meet other founders? | Same: no / related first-week answer on the secondary page / no matching FAQ. | #39/#102 lack exact wording. #102's dated 2 Dec event examples have passed. `needs-josh` for an exact answer. |
| Q11 Which coworking spaces in Canggu have founder events? | Same: no / no direct answer near top / no matching FAQ. | #39/#102 lack exact wording. Coworking references were checked mostly in Oct. `needs-josh`. |
| Q12 What's the best community for remote entrepreneurs in Bali? | Same: no / related builder-community advice / no matching FAQ. | #39/#102 lack exact wording and a supported comparison. `needs-josh`. |
| Q13 How can I meet angel investors in Bali? | `/blog/bali-angel-investors-2026`: no / unsupported generic claim / no FAQ. | #39, updated 16 Dec, has the exact question, visible answer and matching FAQ frontmatter; its answer is lower on the page. Source-level parity present. Live and claims review pending Josh. |
| Q14 Are there VCs or investor events in Bali? | Same: no / no direct answer / no FAQ. | #39 has exact question, visible answer and matching FAQ, lower on page. Its source checks are dated 14 Dec. Live and claims review pending Josh. |
| Q15 Where can I pitch my startup in Bali? | Same: no / no direct answer / no FAQ. | #39 has exact question, visible answer and matching FAQ; a related answer appears in the first 200 words. It explicitly separates community events from formal pitch slots. Live and claims review pending Josh. |
| Q16 How do I join Bali Startup & Tech Community? | `/faq`: exact wording no; “How do I join BSTC?” has a direct answer in the membership section and source-level FAQ parity. Other FAQ answers still contain retired figures. | No owner-page draft changes this exact question. The answer is below the hero, not near the top. `needs-josh` for exact wording and the separate claims correction. |
| Q17 Is BSTC free? | `/faq`: exact wording no; “Is BSTC free to join?” has a direct answer in the membership section and source-level FAQ parity. | No owner-page draft changes this exact question. The answer is below the hero. `needs-josh` for exact wording. |
| Q18 What is How I AI in Canggu? | `/how-i-build-with-ai`: yes / the hero explains the series, with the exact FAQ lower down / yes; same answer value feeds visible text and FAQPage. | #42 retains the dynamic FAQ. The next source event is 3 Feb 2027, but the static “every Wednesday” wording omits the January break. Render and live result unverified. |

The 21 December merge of #113 removed the January 2027 event listings. The source-derived next How I AI night is 3 February 2027 (`content/events/how-i-ai-edition-29.md`), and the next listed dinner is 11 February 2027 (`content/events/networking-drinks-dinner-canggu-42.md`). This does not prove the external RSVP pages are current. Static weekly claims on `/events`, `/how-i-build-with-ai` and the guides should be corrected by their owning lanes after Josh reviews the visible wording. #39's Q13-Q15 FAQ coverage is more advanced than the 20 December common prompt's known-gap summary; it is still draft, not live.

## Last completed citation sample

The 21 December five-engine log is **0/90 collected, all pending**, due to the static-only instruction. Pending observations are not losses. The last completed manual question sample was 23 November in `~/orca/evidence/bstc/citations/citation-log-2026-11-23.csv`. Only Google AI Overview answered then; it answered all 18. The table reports that historical log, not 21 December performance. Cited URL paths below use `https://www.balistartupandtech.com` as the host. “To /join” is the log's dated check of the cited page, not a new check or proof of a completed signup. A cited BSTC page can appear even when the answer did not name BSTC, as in Q13.

| Q | Google named BSTC, 23 Nov | BSTC cited URL | Cited page linked to `/join` |
| --- | --- | --- | --- |
| Q01 | yes | `/` | yes |
| Q02 | yes | `/` | yes |
| Q03 | yes | `/` | yes |
| Q04 | yes | `/blog/meet-founders-in-bali` | yes |
| Q05 | yes | none logged | not applicable |
| Q06 | yes | none logged | not applicable |
| Q07 | yes | `/events/networking-drinks-dinner-canggu-45` | yes |
| Q08 | yes | `/events/networking-drinks-dinner-canggu-46` | yes |
| Q09 | no | none logged | not applicable |
| Q10 | yes | `/blog/meet-founders-in-bali` | yes |
| Q11 | no | none logged | not applicable |
| Q12 | yes | `/blog/meet-founders-in-bali` | yes |
| Q13 | no | `/blog/bali-angel-investors-2026` | yes |
| Q14 | no | none logged | not applicable |
| Q15 | yes | `/blog/meet-founders-in-bali` | yes |
| Q16 | yes | `/` | yes |
| Q17 | yes | `/community` | yes |
| Q18 | yes | `/how-i-build-with-ai/how-i-ai-edition-21` | yes |

| Other engine, 23 Nov | Q01-Q18 status | 21 Dec status |
| --- | --- | --- |
| ChatGPT with search | unavailable: the signed-in browser opened a Codex workspace, so no neutral search answer was collected | pending |
| Perplexity | unavailable: human verification prompt | pending |
| Gemini | unavailable: Workspace terms required Josh's approval | pending |
| Claude | unavailable: the available account had BSTC context and would bias the sample | pending |

## Integration notes for INT

`git merge-tree --write-tree` on the fetched #39 and #42 heads still reports these nine conflicts. These are proposed resolutions for the owning lanes and integrator, not an attempted merge. Keep #113's January cancellation in the resulting tree.

| Conflicted file | Proposed resolution to review and test |
| --- | --- |
| `public/llms.txt` | Reconcile the two route lists and crawler text, retaining only published pages and current event dates; do not promote #39 draft URLs as live before merge. |
| `public/robots.txt` | Preserve #42's crawl and sitemap directives, then compare #39's changes line by line; keep one valid sitemap declaration. |
| `src/app/bali-vs/[city]/page.tsx` | Keep #42's schema helper use and canonical handling, while retaining #39's current content metadata; check visible text and JSON-LD together. |
| `src/app/blog/[slug]/page.tsx` | Keep one FAQ/Article/Breadcrumb schema path from #42 and #39's answer rendering; verify frontmatter FAQ equals visible answers after integration. |
| `src/app/events/page.tsx` | Retain #42's Event ItemList/date filtering and #39's current visible event text only after checking #113's January break; add any Q05-Q08 FAQ as a separate held, Josh-reviewed change after #49 is resolved. |
| `src/app/how-i-build-with-ai/page.tsx` | Retain the dynamic next-event and FAQ schema path, correct the static weekly wording for the January break after Josh's review, and check FAQ parity. |
| `src/app/sitemap.ts` | Keep one canonical route and date source for each page; exclude cancelled January events and compare `lastModified` after integration. |
| `src/lib/schema.ts` | Combine helper changes under lane 2 ownership; keep the venue as Event organiser and BSTC as contributor, with no duplicate or unsupported schema fields. |
| `tests/event-schema.test.mjs` | Reconcile fixtures and assertions to the merged schema contract, including cancelled/past event filtering and FAQ parity; run only when the swap guard is lifted. |

#49 also edits the `/events` schema path and #110 touches the #42 breadcrumb work. #102 and #51 both edit the nomad guide; #71 overlaps lane 2 metadata. INT should resolve those overlaps with their file owners before calling a combined tree ready. No source or visible copy was changed in this review. New answer wording for the gaps above remains `needs-josh`, held for typed SHIP in the main Grok Bot chat.
