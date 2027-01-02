# BSTC category answer scoreboard, saved-data checkpoint

Prepared 1 January 2027 for the `2026-12-31-bstc-v6` round. This is a source-only checkpoint from `.aeo/daily/v4-10h-data/`, not a fresh search, live crawl or traffic forecast. The companion `v6-question-owner-map-2027-01-01.csv` joins all 30 top-priority rows and all 18 weekly citation rows by question ID. It has 39 distinct IDs because nine questions occur in both sources. Question wording remains in the source CSV files.

## Category scoreboard

`Named` means Bali Startup & Tech Community (BSTC) was named. `Cited` means the BSTC site or Meetup was cited. The top 30 source is Google AI Overview or AI Mode via DataForSEO, Indonesia, English, desktop, 26 December 2026. The weekly source is a 28 December web search proxy, not a direct test of ChatGPT, Perplexity, Gemini or Claude. The measures are shown separately because the methods differ.

| Category and included IDs | Top 30 named | Top 30 cited | Weekly named | Weekly cited | Owner pages and current direct PRs |
| --- | ---: | ---: | ---: | ---: | --- |
| Sponsorship: L154, L156, L160, L155 | 2/4 | 2/4 |  |  | `/sponsors` #157; `/sponsors/apply` has no direct open PR. Both routes are unowned for this lane. |
| Free membership: Q17 | 0/1 | 0/1 | 0/1 | 0/1 | `/faq` #80 held. `/community` #145 is a supporting identity path. |
| Investors: Q13, Q14, L152; weekly Q13, Q14, Q15 | 2/3 | 2/3 | 3/3 | 3/3 | `/faq#meet-investors-bali` #80 held; `/blog/bali-angel-investors-2026` #51 held. The supporting investor events guide is in #135. |
| Co-working: Q11 | 0/1 | 0/1 | 1/1 | 1/1 | `/faq#founder-event-venues` #80 held. The supporting coworking guide is in #51 held. |
| Startup and tech events: Q05, L070, L072, Q08, L069, L051; weekly Q05, Q06, Q08 | 6/6 | 6/6 | 3/3 | 3/3 | `/events` and `/how-i-build-with-ai` #51 held; `/drinks-and-dinner` has no direct open PR. Event details are in #137. |

These are explicit question sets for this scoreboard, not all questions that could belong to each theme. Q07 is a networking question and is in the full owner map. L045 is about meeting AI builders and is also in the full map. Blank weekly sponsorship cells mean no sponsorship question was in the 18-question log; they do not mean zero visibility.

The top 30 has seven questions with no BSTC mention in either Google AI answer: L160, L155, Q17, Q14, Q11, L102 and L119. The 28 December proxy names BSTC for Q14 and Q11 but not Q17. That is a difference between sources and dates, not evidence of an improvement caused by an unmerged PR. Q05, Q07 and Q14 reused 14 December AI Overview answers under the source cache rule; their AI Mode answers were pulled 26 December.

## Ranked answer gaps for owner review

This is a triage order from the saved 26 December Google baseline, 28 December web search proxy and the `priority_score` in `bstc-longtail-questions-2026-12-26.csv`. A repeat miss across both sources ranks first. Baseline misses with no weekly observation rank next, then baseline misses that the weekly proxy named. Within each group, the saved priority score sets the order. The two methods are not interchangeable, and this ranking is not a traffic forecast or a claim that a draft PR changed an answer.

| Rank | Question and source score | One owner page | Evidence and owner status |
| ---: | --- | --- | --- |
| 1 | Q17, free membership, 79 | `/faq` | BSTC absent and uncited in both sources. Schema lane owns the page; #80 is held. #145 updates `/community` as a supporting answer path. |
| 2 | L160, sponsor application, 90 | `/sponsors/apply` | BSTC absent and uncited in the baseline; no weekly row. This route is unowned for this lane and has no direct open PR. |
| 3 | L155, sponsorship cost, 86 | `/sponsors` | BSTC absent and uncited in the baseline; no weekly row. This route is unowned for this lane; #157 changes its FAQ schema. |
| 4 | Q14, investor events, 88 | `/faq#meet-investors-bali` | BSTC absent and uncited in the baseline, but named and cited by the later web search proxy. Schema lane owns the target; #80 is held. |
| 5 | Q11, coworking and founder events, 76 | `/faq#founder-event-venues` | BSTC absent and uncited in the baseline, but named and cited by the later web search proxy. Schema lane owns the target; #80 is held. |

L156 is already named and cited in the baseline, but its answer misstates the site's sponsorship tiers and mixes in another organisation. The `/sponsors` owner should review answer accuracy alongside L155. No new page fact or price is proposed here.

## Owner and link actions

- The page targets in the owner map come from `bstc-longtail-questions-2026-12-26.csv`. Direct PR references were checked against the live open PR file list on 1 January 2027. A blank PR cell means no open PR directly changed that target source file at the check time. `#51`, `#71`, `#80`, `#133` and `#69` are held; this lane did not edit their files.
- The FAQ and community owners can review Q17 with the full name Bali Startup & Tech Community alongside BSTC. The sponsorship route owner can review L160 and L155 using the existing site facts. The events and blog owner can review Q14 and Q11 with the supporting guides. These are owner requests, not page copy proposals.
- The shared footer in draft #144 now adds direct routes to the investor events and coworking guides. The current main source has direct `/community`, `/faq` and `/sponsors` footer routes; draft #144 adds FAQ to the desktop header, and #146 adds Community to global 404 recovery.
- The source-only link scan found the intentional `/chapters` redirect and no confirmed broken internal destination. The blog index and sitemap add dynamic paths, so lack of a literal link is not proof of an orphan. Live status codes and redirect chains were not tested under the static-only rule.

## Measurement breaks and blanks

| Metric | Value | Reason |
| --- | --- | --- |
| BSTC Search Console clicks |  | No BSTC Search Console project or export was supplied. |
| BSTC Search Console impressions |  | No BSTC Search Console project or export was supplied. |
| BSTC Search Console CTR |  | No BSTC Search Console project or export was supplied. |
| Organic join sign-ups |  | No source-backed attribution data was supplied. |
| Organic event sign-ups |  | No source-backed attribution data was supplied. |
| Organic sponsor enquiries |  | No source-backed attribution data was supplied. |

Do not infer these values from keyword volume, AI citations or the web search proxy. Compare a later answer check only with the same question, engine, country, language, device and cache status. Keep the 26 December Google answer baseline distinct from the 28 December proxy log.
