# BSTC schema gap review, 22 Dec 2026

1 - AEO SCHEMA (handover BSTC-2). Static source review on the draft #42 branch after incorporating main's approved #113 January cancellations. The pre-existing uncommitted lockfile and untracked breadcrumb note were left alone. Swap exceeded 85%, so no build, test run, server or browser check was made.

## Event date and canonical route

The 22 Dec work order names `/events/how-i-ai-edition-25` as the 3 February 2027 event. Main #113 removed Edition 25 through 28 and the January dinner because those nights were cancelled. The first listed How I AI session is **Edition 29** at `/events/how-i-ai-edition-29`, dated 3 February 2027 at 18:00 Bali time in its frontmatter. `getEventSchema` derives `startDate` as `2027-02-03T18:00:00+08:00` and `eventStatus` as `https://schema.org/EventScheduled`. The canonical edition route and `/events` both returned HTTP 200 and contained that timestamp in their live HTML on 22 Dec. The Edition 29 page also contained `EventScheduled`. No `2027-01` date remained under `content/events`, `src/app/events`, `src/app/how-i-build-with-ai` or `src/lib/schema.ts` after the merge. The cancelled Edition 25 route timed out during a read-only HTTP check, so its redirect was not verified.

## How I AI series

The evergreen `/how-i-build-with-ai` page already emitted EventSeries for the next listed event. Draft #42 now proposes the existing hub fragment as the stable EventSeries `@id`, includes archived edition Event nodes in `subEvent`, and gives each edition Event a `superEvent` back-link. The canonical `/events/<slug>` edition template also links visibly to the series hub. **PROPOSED (NEEDS JOSH APPROVAL):** the stable identity and new visible link. #49 overlaps the schema and event templates and needs file-by-file reconciliation before merge.

At 22 Dec source status the hub has nine future How I AI editions and fourteen past editions. Its EventSeries `subEvent` currently contains the next future edition and all fourteen past ones, omitting the other eight future cards even though the upcoming ItemList includes them. A held patch adds those eight source-backed reverse links without a weekly Schedule or January restoration. It passes `git apply --check` but remains outside the branch while #39/#49 overlap the hub and helper and Josh's series identity decision is open. See `~/orca/evidence/bstc/aeo-schema-series-subevent-2026-12-22.patch` and its `.md` note; rendered graph validation is NOT RUN.

## Organisation identity

The existing sitewide Organization already has a Canggu/Bali postal address and Meetup, LinkedIn and Instagram `sameAs` values. Draft #42 adds a matching Place `location` without a street address. It does not add Luma event URLs or the Remote Builders directory to `sameAs`: an event URL is not a confirmed BSTC organisation profile, and Remote Builders is identified in this repo as a separate directory. A 22 Dec read-only URL check returned HTTP 200 for the Luma Edition 29 event and the Remote Builders directory, redirected the LinkedIn group to login, and timed out for Meetup and Instagram. These checks do not verify a same-entity profile. **PROPOSED (NEEDS JOSH APPROVAL):** any future `sameAs` expansion, with the exact BSTC-owned profile URLs supplied first.

## Question coverage and held answer work

The Q01 to Q18 source table remains in `question-coverage-2026-12-21.md`; the 22 Dec handover records the full refreshed table. The exact questions and FAQ gaps are unchanged in source. Main's January cancellation merge updates the date check for Q05 to Q08 and Q18 to Edition 29 on 3 February. Read-only HTML checks returned `/events` HTTP 200 with no FAQPage or exact Q05 to Q08 question and `/blog/digital-nomad-community-bali` HTTP 200 with FAQPage but no exact Q09 to Q12 question. The other four owner-page requests timed out, so their live HTML is unavailable. The Q05 to Q08 and holiday wording patches under `~/orca/evidence/bstc/` each still pass `git apply --check` but remain unapplied while #49 edits `/events` and visible answer wording waits for Josh.

Full test, typecheck, lint, build, rendered route and browser validation: **NOT RUN**, high-swap static-only guard. Read-only HTTP checks and source inspection are partial evidence, not a release gate.

## Evening source review, 22 Dec 2026

Lever: acquisition through a dated, answerable `/events` page and its owned `/join` path; measurement through the Q05 to Q08 baseline and a merge-date-plus-14-day check. This is a static review. The exact-head rendered gate remains not run.

At the start of this evening pass the branch head was `10b008845cff75f159cd4978d12fd4214e13ac00`; main was its merge base. PR #42 is open and draft. PR #49 is an older draft stacked on an earlier #42 head, and PR #39 is a separate content draft. The initial merge-tree simulation found four content conflicts with #49, and eleven content conflicts plus five modify/delete conflicts with #39 before #39 incorporated main #113. The five deleted paths are the January 2027 event files removed by approved main PR #113; they must remain deleted. The simulated merge changed no worktree files. A later #39 recheck is below.

### SERP gap from the supplied data pack

Source: DataForSEO Google organic and AI Overview SERPs, Indonesia, desktop, English, 9 Dec 2026, as transcribed in the 22 Dec brief. No competing page was opened under the static-only machine rule. The SERP pack establishes results and sometimes snippets, but not the full pages' answers or proof. The named teardown is kept in the handoff only.

The target already has a dated next-event line, visible event cards, series links and a source-tagged `/join?src=events-cta` link. Missing in its first screen are the exact Q05 to Q08 answers, a no-event-this-week case and the approved January cancellation. The source still says How I AI runs every Wednesday in the hero, metadata and series card, despite the January break. The held answer and holiday patches address those gaps, but both edit a template also changed by #49. Competing pages' questions, evidence, entities and depth remain `source needed` because the pack contains no page bodies.

A wider source sweep found the same unconditional cadence on the homepage, sponsors page, `/faq` and seven blog guides. The homepage belongs to its own lane, sponsors is unowned, `/faq` overlaps #80 and blog Markdown belongs to the content lane. Dated November/December guide history should be distinguished from a current promise. None of those files was edited here. Exact source lines and owner handling: `~/orca/evidence/bstc/aeo-schema-holiday-cadence-sweep-2026-12-22.md`. Current-facing wording and the sponsors page's pricing/room-size claims remain held for Josh's typed SHIP.

### #49 to #42 file-by-file reconciliation for the integrator

| File | Preserve from #42 and approved main | Selective #49 idea or decision |
|---|---|---|
| `src/app/events/[slug]/page.tsx` | Canonical URL, source cover alt, validated start and end times, venue line and credit, RSVP attribution, Going panel, proof and photos, visible series hub link, and `dynamicParams = false` | #49's `getEventPageSchema` wrapper duplicates the existing `getEventSchema` call and removes those page features. Keep #42; do not restore cancelled January pages. |
| `src/app/events/page.tsx` | Upcoming Event ItemList, dated next-night line, source cover alt, Going pill, proof and photos, history links, owned join CTA | #49 proposes an all-event ItemList. Review only if every item matches a visible card and keeps past events distinct; its current file removes most of the target answer and proof. Apply the held holiday and Q05 to Q08 patches only after this resolution. |
| `src/app/how-i-build-with-ai/[slug]/page.tsx` | Canonical `/events/<slug>` identity, image alt text, validated event times, RSVP attribution, Going/proof content and link to the series | #49's wrapper is redundant with the existing Event helper and drops those page features. Keep #42's page. |
| `src/lib/schema.ts` | Venue organiser lookup, BSTC contributor, source venue address, valid `endDate`, offer `validFrom`, event photos, stable EventSeries `@id`, `subEvent`/`superEvent` links | #49's `venueAddress` and embedded ItemList approach need review against the existing venue registry and visible list. Its global organiser fallback can assert the wrong host, and its weekly EventSeries schedule contradicts the January break. Currency differs (USD in #42, IDR in #49): TODO(josh) if a currency code is retained for zero-price offers. |

`src/lib/content.ts` auto-merges in the simulation but still needs a frontmatter-type review. Both branches must use the current main event set: Editions 25 to 28 and the January dinner stay removed; Edition 29 on 3 February 2027 is next. No #49 branch file was edited.

The later line-by-line read of #49's source adds these explicit choices. #49's proposed Luma and Telegram Organization `sameAs` URLs lack Josh's same-entity confirmation; do not carry them into #42. Its `foundingDate: "2023-10"` and raw `STATS.members` JoinAction counter also need an approved source and must not silently reappear. Its `getHowIAISeriesSchema` publishes an unbroken weekly `Schedule` across the cancelled January nights, so reject that schedule and keep #42's source-date `subEvent` set. The new `getEventPageSchema` and embedded-Event option duplicate #42's existing Event helper/ItemList and lose its venue registry, `validFrom` and event-photo handling; preserve the current helper. #49's previous/next event navigation and `getPastEvents` filter are already present on #42. The only type field in #49's `src/lib/content.ts` that is absent from #42 is `venueAddress`; no current event source file uses it, and #42 already resolves venue addresses from the venue registry. Review it only if content adds a sourced value. These are integration choices, not edits to #49.

### #39 conflict decision update

The previous nine-file conflict table predates #113. The initial 22 Dec merge-tree found these content conflicts before #39 incorporated #113:

| Conflict | Integrator decision |
|---|---|
| `public/llms.txt` | Keep #42's current event dates, approved member wording and owned join paths; review any new guide links separately. |
| `public/robots.txt` | Keep #42's crawler groups and public share-image exception. |
| `src/app/bali-vs/[city]/page.tsx` | Keep #42's single breadcrumb, visible FAQ, canonical and join attribution. |
| `src/app/blog/[slug]/page.tsx` | Keep #42's single breadcrumb, update date, table scroll and join attribution; #39's guide text belongs in Markdown. |
| `src/app/blog/page.tsx` | Added at the later #39 recheck: keep #42's shorter approved title/meta, visible-card ItemList, Australian date order and owned join source. The conflict comes from the branches' merge history; #39's final file matches main here. |
| `src/app/events/[slug]/page.tsx` | Keep #42's event schema, series link, venue credit, RSVP attribution and proof. |
| `src/app/events/page.tsx` | Keep #42's date-led index and upcoming Event ItemList; review held January answers after #49. |
| `src/app/how-i-build-with-ai/[slug]/page.tsx` | Keep #42's canonical Event identity and page features. |
| `src/app/how-i-build-with-ai/page.tsx` | Keep #42's listed-date wording, EventSeries, visible FAQ and join attribution. |
| `src/app/sitemap.ts` | Keep #42's verified update-date rule and event-state frequency. |
| `src/lib/schema.ts` | Keep #42's organiser, contributor, date, offer and series identity helpers. |
| `tests/event-schema.test.mjs` | Keep #42's schema assertions, then run on the resolved exact head. |

At the latest #39 head `e35069b9263409cec0cbddce5992b6add43837fa`, #39 has merged main #113 and GitHub reports it clean against main. A read-only merge-tree of that head with #42 at `b54afb56fc8adf44e0b87096058a2801b3b995d3` now reports twelve content conflicts, the eleven routes/helpers above plus `/blog`, and zero modify/delete conflicts. The five January event files are absent from both trees; keep them deleted. The merge-tree's stage-one virtual ancestor can contain conflict markers because of branch history, even when a final #39 file matches main, so resolve by the reviewed file content rather than treating every stage-one blob as main. Blog and event Markdown from #39 are lane 3 content and need their own fact review. Neither branch worktree was changed by this simulation.

### Held visitor notice and answer block

The content lane's 22 Dec handover proposes a short January notice for `/events`. Use the approved source fact: January 2027 BSTC nights were cancelled, and the next confirmed How I AI Edition 29 is Wednesday 3 February 2027 at 6pm Bali time in Canggu. The old Edition 25 route redirects to `/how-i-build-with-ai` under #113; retain that redirect and place a concise notice on the destination for those visitors. Do not restore Edition 25 or offer a January RSVP. Draft wording and placement are in `~/orca/evidence/bstc/aeo-schema-january-notice-2026-12-22.md`. Both notices are visible copy and need Josh's typed SHIP before merge.

The held `aeo-schema-events-q05-q08-2026-12-21.patch` derives this-week answers from Bali time and the sourced event files, and sends the same strings to visible text and FAQPage. Its next free night is Edition 29 on 3 February after #113. Apply it with the holiday wording patch only after the #49 resolution, then run rendered FAQ parity, canonical, breadcrumb and date checks. Neither held patch is part of this commit.

### Static source audit and conversion gaps

A source sample covered all 37 current event Markdown files and the five blog guides that own tracked questions. Required event frontmatter fields were present. The five guides lack `keyTakeaways`; two lack `faq`. Three guides contain retired-figure patterns, and inherited event credits still carry the wrong community-name spelling. The content lane owns those files. The per-file line list is in `~/orca/evidence/bstc/aeo-schema-source-sample-2026-12-22.md`. Rendered Event and FAQPage JSON-LD remain unverified.

Eleven event Markdown files have no owned `/join` link, while both event detail templates end with an RSVP or another event listing. A route-specific footer join link is proposed in `aeo-schema-event-join-path-2026-12-22.md`, held for Josh and #49 integration. The target `/events` title is within the stated limit, but its source meta description resolves to 208 characters and contains the inaccurate every-Wednesday cadence. A shorter held option is in `aeo-schema-events-meta-option-2026-12-22.md`; main-page metadata needs Josh's typed SHIP before merge.

The unowned `EventProof` component formats a precise member count from the dated history JSON instead of displaying Josh's exact approved member statement. Its source trace and owner request are in `aeo-schema-event-proof-status-2026-12-22.md`. `getEventState` has a Bali-time same-day end cutoff by source inspection; its boundary test was not executed under the static-only rule.

The all-event frontmatter pass found eight elapsed source files still marked `upcoming`, ten older files without a cover image source, twelve SEO titles over 60 characters, and 28 SEO descriptions over 155 characters. The source field lengths do not include any site title suffix. Inherited incorrect community-name credits appear in 26 event Markdown bodies. The per-file record is `~/orca/evidence/bstc/aeo-schema-event-detail-audit-2026-12-22.md`. These are lane-3 content findings, some already in its open drafts; no event Markdown was edited here. An elapsed source flag does not make the rendered page upcoming because `getEventState` derives past from the Bali date, but the source should still be reconciled against its listing.

The dated history file was checked 28 Nov and ends on 25 Nov. Of nineteen source event pages dated by 22 Dec, fourteen match a history night by series, date and number. Four December pages postdate the history check and need proof before being counted as held. The fifth, `how-i-ai-edition-7.md`, says Edition 7 on 27 May while history records Edition 6 on that date. No page or history record was changed; the content/history owners need the original listing. Source ledger: `~/orca/evidence/bstc/aeo-schema-history-page-match-2026-12-22.md`. The 56-night history count remains a 28 Nov snapshot, not a current 22 Dec assertion.

### Sitewide description and community figures, 20:48 AEDT

`SITE.description` feeds the default metadata, Open Graph fallback and Organization/WebSite JSON-LD. The draft branch had changed the member phrase but retained `founder-led` as part of the regional superlative and an unsourced founder/engineer claim. This branch now uses Josh's approved largest-tech-community wording, his exact dated member figure and the approved free-event fact. The resolved description is 141 characters. This is visible metadata and schema copy, so #42 remains held for Josh's typed SHIP before a main merge.

The first `/community` pass found separate event-count, rating and rating-count figures from `STATS`, and an attendee-count line from `ATTENDEES_LINE`. They predate Josh's 1 Dec member-figure restriction. A later correction in this draft replaced those displays, as recorded below. The page still has attributed testimonials and chapter wording that need source review. The first-card member phrase resolves to the approved dated wording.

The wider owned-page scan found a raw `STATS.members` JoinAction counter in Organization JSON-LD, which does not represent verified owned `/join` conversions. This draft now omits the unsupported counter; #49/#39 integration must preserve that removal unless a separate interaction source is verified. `/about` and `/faq` overlap #80 and still contain older member, event and rating figures; `/faq` also carries the January-inaccurate weekly cadence. `/leadership` had a 160-character meta, now shortened below; its tier thresholds still need a source. `/faq` has a 190-character meta. The per-route call sites and owner decisions are in `~/orca/evidence/bstc/aeo-schema-b1-owned-page-audit-2026-12-22.md`. No overlapping route was edited.

Current `/about` source description resolves to 196 characters and `/faq` to 190. A held option table proposes 101 and 144 character replacements using only the visible founders, free-event and current-listing facts. The shorter metadata alone would not correct retired figures in those bodies. Both routes overlap #80, so no page or #80 branch edit was made. Evidence: `~/orca/evidence/bstc/aeo-schema-about-faq-meta-options-2026-12-22.md`; Josh's typed SHIP is required for main-page metadata and copy.

### Machine-readable event resource correction

The draft's `public/llms.txt` addition still listed Edition 24 as upcoming and cancelled January Edition 25 and dinner #41 as future nights. It also used blanket weekly wording through the break and repeated an unsupported weekly room-size figure from `/faq`. The resource now points to the approved source's next confirmed event, How I AI Edition 29 on 3 February 2027 at 18:00 Bali time, and sends date checks to `/events`. It retains the owned `/join?src=llms-events` path. This is public wording in a file also touched by #69 and #80; retain the `needs-josh` hold and reconcile the final resource line by line with those PRs. No cancelled event file was restored.

The schedule block is explicitly dated 22 Dec 2026 so that its Edition 29 claim remains a historical source snapshot after that night passes. At merge, re-check the event files and update or remove the block if the date is no longer useful; `/events` remains the current schedule owner.

### RSS event publication dates

The RSS route previously assigned an upcoming event's start date to `<pubDate>`, making a November-announced February listing look like a February publication. The draft now uses the event's zone-qualified `announced` timestamp and omits the item date if that source is missing or invalid. This changes feed metadata, not the public event start time. A static pass found valid announcement timestamps on all 18 event files dated after 22 Dec 2026; Edition 29's sourced announcement resolves to 13 Nov 2026 at 11:30 UTC. No feed was rendered under the static-only rule, so XML output and feed-reader behaviour remain NOT RUN.

### Blog metadata length audit

`pageTitle` makes a title containing `BSTC` absolute; otherwise the root layout adds ` | BSTC`. A static pass over all 35 blog frontmatter files found 32 resolved titles over 60 characters and 32 source SEO descriptions over 155. The blog index title itself is 60 before the layout suffix and 67 after it; its description is 152. The per-file lengths are in `~/orca/evidence/bstc/aeo-schema-blog-metadata-audit-2026-12-22.md`. The content lane owns the Markdown and has overlapping drafts; it should rewrite source metadata with factual review. Main-page title changes, including `/blog`, remain held for Josh. Rendered metadata was not checked.

### Owned-template link source audit

A static scan of lane-2 templates found thirteen distinct literal internal destinations. Twelve resolve to a local page, a source-backed blog route or the protected `/join` rewrite. `/community` links to `/chapters`, which intentionally redirects off-site through `next.config.mjs`; this fails the no-redirect source criterion unless the owner approves that exception. All eight literal `/join` occurrences carry lower-case `src` tags. The blog and city detail templates build source-tagged joins dynamically; event details still lack a template-owned join, as noted above. The complete source trace is `~/orca/evidence/bstc/aeo-schema-link-source-audit-2026-12-22.md`. No live link status or redirect was checked under the machine rule.

The dynamic route source graph also covers all 37 current event pages through `/events` cards and all 35 blog posts through `/blog` cards. Blog guides link into the city comparison set; each city page links to the other thirteen, covering all 14 variants. At the 22 Dec Bali date, event source status divides into 18 future and 19 past cards, with no `pastList: false` or unavailable source. This is source expression coverage for 86 dynamic routes, not a rendered no-orphan or no-redirect pass. Evidence: `~/orca/evidence/bstc/aeo-schema-dynamic-link-coverage-2026-12-22.md`.

A separate read-only scan of all 72 blog and event Markdown files found 220 root-relative inline links. All resolve to a local static page, current content/city slug or the protected `/join` route by source; all 35 inline join links carry lower-case `src` values. None points to a cancelled January slug or `/chapters`. This excludes raw HTML and generated links and does not prove public status or no redirect. Evidence: `~/orca/evidence/bstc/aeo-schema-markdown-link-audit-2026-12-22.md`; no content file was edited.

### Schema logo asset

Organization and blog Article JSON-LD both used `/images/logo.svg`, which has no source file or route in this repo. The existing `/images/logo.png` is a 248 by 216 PNG and is already used by the site and RSS feed. Both JSON-LD references now use that asset; the Organization ImageObject dimensions match the actual file. `src/lib/schema.ts` overlaps #49 and #39, and the blog template overlaps #39, so retain this fix in the integration resolution. Asset presence and dimensions were checked statically; public HTTP and rendered JSON-LD were NOT RUN.

The wider asset source pass found the 1200 by 630 Organization Open Graph image, all 27 explicit event cover paths, all 27 mapped event share-image paths and all 57 event-photo manifest paths present locally. Every manifest entry has nonempty alt text. The ten historical event files without a cover source remain a content-owner question. Details and limits are in `~/orca/evidence/bstc/aeo-schema-asset-source-audit-2026-12-22.md`; no rendered or visual validation was run.

### Community page copy correction

The lane-owned `/community` page was already changed by #42 and still displayed retired event, rating and attendee figures, plus two conflicting signup-duration promises. The draft now keeps its four-card grid but shows Josh's exact dated Meetup member statement, free event entry, free joining and Canggu/Bali location; the rating strip is removed while testimonial cards stay. The hero uses Josh's approved largest-tech-community phrase and free-event fact. Both duration promises became the approved free-joining fact. This is visible copy and a claim correction, held for Josh's typed SHIP before main merge. Testimonials with numbers and named entities, the intro format and chapter copy remain inherited and need separate source review. The exact before/after is `~/orca/evidence/bstc/aeo-schema-community-copy-2026-12-22.md`. Rendered FAQ parity and responsive layout are NOT RUN.

### Held metadata corrections on owned pages

The `/blog` index source title was exactly 60 characters before the root layout added ` | BSTC`, giving a 67-character rendered title. Its draft replacement is 28 characters before the suffix and 35 after it. The old description used a different largest-community claim; the new 99-character description uses Josh's approved largest-tech-community wording. `/leadership` had a 160-character description; the draft uses a 77-character description tied to its visible co-founder content. These are main-page metadata edits and remain held for Josh's typed SHIP. All 35 blog Markdown metadata rows and the unsourced leadership tier thresholds remain untouched. Rendered titles, share cards and route checks are NOT RUN.

The same `/blog` template also called BSTC Southeast Asia's "most active founder community" in its visible intro, a separate unsourced ranking. The draft now uses Josh's approved "Southeast Asia's largest tech community" phrase in that sentence. The surrounding subject and links remain. This visible claim correction stays in draft until Josh's typed SHIP; rendered output is NOT RUN.

The `/drinks-and-dinner` source title resolved to 65 characters after the layout's ` | BSTC` suffix, and its source description exceeded 155 characters. The draft title now resolves to 52 and the description is 134. The new description uses the existing free-entry and venue facts and points to the page's source-derived next confirmed date instead of repeating a historical count in search copy. The page's dated history and FAQ remain visible. Main-page metadata is held for Josh's typed SHIP; rendered head and share-card output are NOT RUN.

A consolidated source metadata pass over eight lane-owned main pages leaves five within the 60/155 length standard after draft corrections. `/events` remains 38/208, `/about` 12/196 and `/faq` 50/190. Their metadata stays held because of #49/#80 overlaps, January cadence or retired claims and Josh's main-page metadata rule. The FAQ title also repeats BSTC after the root suffix, and the About Open Graph/body claims need source review. Exact route and length detail is `~/orca/evidence/bstc/aeo-schema-owned-main-metadata-2026-12-22.md`; no rendered head was checked.

### Breadcrumb source trace and Organization counter

`Breadcrumbs` emits JSON-LD by default. `/drinks-and-dinner` and canonical `/events/<slug>` each use it once with `currentUrl` for the final item. `/blog/<slug>` and `/bali-vs/<city>` each emit an explicit BreadcrumbList and pass `schema={false}` to their visible component. `/perks` and `/members` each have one explicit helper call. The How I AI edition alias has no breadcrumb emitter and canonicals to `/events/<slug>`. This is one source path per audited canonical route, not a rendered count. The exact source trace is in `~/orca/evidence/bstc/aeo-schema-breadcrumb-source-audit-2026-12-22.md`; exact-head JSON-LD node counts remain NOT RUN.

Organization JSON-LD no longer emits the raw `STATS.members` value as a `JoinAction` InteractionCounter. A Meetup member statement does not establish a count of actions through the owned join path. No replacement count was invented. Keep this omission when reconciling the overlapping schema drafts; the public description retains Josh's exact dated member wording. Rendered Organization JSON-LD remains NOT RUN.

The three visible `/leadership` founder names match the three Organization Person `@id` inputs, and all 35 blog author fields name one of those founders. The blog Article helper links those authors to the same `personId` scheme. No additional Person `sameAs` was added. The leadership tier count and feedback thresholds still need an approved source. Evidence: `~/orca/evidence/bstc/aeo-schema-person-identity-source-2026-12-22.md`; rendered identity nodes remain NOT RUN.

### Current sitemap and guide answer fields

The current source has 37 event files, 35 blog files and 14 city variants, with unique Markdown slugs matching their filenames. `sitemap.ts` maps these to canonical paths alongside 16 fixed routes and an optional `/members` entry. With the current source inputs it would emit 102 URLs, or 103 if `/members` meets its indexability condition. The How I AI edition alias and noindex `/join` are intentionally omitted. The cancelled January slugs exist only in redirects after approved main #113, not in event content. This is a source count; generated sitemap, route status and redirects are NOT RUN. Evidence: `~/orca/evidence/bstc/aeo-schema-sitemap-source-audit-2026-12-22.md`.

All 16 fixed sitemap entries have local page sources and self-canonical declarations by source trace. Fourteen declare them in `page.tsx`; the client-rendered `/contact` and `/sponsors/apply` routes declare them in sibling `layout.tsx`. The root layout has no inherited canonical. This does not verify generated tags, 200 responses or redirect behaviour.

A frontmatter presence scan of all 35 blog guides found `keyTakeaways` in five and `faq` in eleven. Thirty lack the first field and 24 lack the second. The five Q-owner guides were sampled separately above; this wider count is in `~/orca/evidence/bstc/aeo-schema-blog-faq-source-audit-2026-12-22.md`. The content lane owns these files and has overlapping drafts. It should add sourced answers and verify visible/schema parity, rather than adding empty fields. No blog Markdown was edited here.

The blog Article constructor is local to `src/app/blog/[slug]/page.tsx`, although the written page standard calls for a shared helper in `src/lib/schema.ts`. The current repository has no Article helper there. The local node already carries the corrected PNG publisher logo and founder Person IDs, so moving it is a post-#39/#49 integration refactor, not a reason to discard its fields now. See `~/orca/evidence/bstc/aeo-schema-article-helper-source-2026-12-22.md`; rendered Article nodes remain NOT RUN.

### RSS XML text and inherited member claims

The feed source inserted `SITE.fullName`, which contains an ampersand, into two plain XML `<title>` nodes. This draft now escapes those text nodes and the dynamic blog author/category nodes. It retains the sourced announcement `pubDate` rule and the existing CDATA item titles/descriptions; no current Markdown contains a CDATA terminator. The exact trace is in `~/orca/evidence/bstc/aeo-schema-rss-xml-source-audit-2026-12-22.md`. Rendered `/feed.xml` XML parsing and feed-reader checks are NOT RUN.

A wider source trace found inherited member-count wording on `/about`, `/faq`, the homepage, `/sponsors`, `/resources`, the dynamic share image and the floating chat CTA that does not match Josh's exact 1 Dec member statement or adds retired companion figures. The edited sitewide description, `/community`, blog and city footers, RSS channel and event resource use the approved phrase. The unowned, off-limits and in-flight surfaces were not changed. Owner assignments and exact source paths are in `~/orca/evidence/bstc/aeo-schema-member-claim-source-audit-2026-12-22.md`.

The machine-readable `llms.txt` resource has 70 local URL occurrences, all mapping to current source routes or the protected join/feed/sitemap paths. Its two FAQ fragment IDs exist in the FAQ source. The resource's detailed perks counts match current local `perkFacts()` inputs, but #69 and other drafts can change those inputs; refresh the resource at integration rather than treating the 28 Oct vendor checks as live. This is a source-link/count check, not public HTTP, external offer or rendered anchor QA. Evidence: `~/orca/evidence/bstc/aeo-schema-llms-source-links-2026-12-22.md`.

### Canonical alias and future source fields

A source search of `src/`, `content/` and `public/` found no internal links to the duplicate `/how-i-build-with-ai/<slug>` edition alias. Homepage fixtures, event and series pages, sitemap, feed and Event JSON-LD point to canonical `/events/<slug>` routes; the alias metadata itself declares that canonical. The current future event set has 18 source files after 22 Dec 2026. Each has a venue, HH:MM start and same-day later end time, HTTPS RSVP URL and zone-qualified announcement timestamp by a static field scan. Source presence does not establish that external listings resolve or that generated HTML matches. Evidence: `~/orca/evidence/bstc/aeo-schema-link-source-audit-2026-12-22.md` and `aeo-schema-event-detail-audit-2026-12-22.md`; rendered checks remain NOT RUN.

All 18 future event venue names also match the local venue registry, split equally between Seoul Soul Project and Yema Kitchen. The registry has an official site URL for each, and no future source file overrides its organiser. By source wiring, Event `organizer` is the venue with its URL and BSTC is `contributor`. This is not a rendered rich-result check or a fresh external URL verification.

Extending the same source trace to all 37 current event files found 23 Seoul Soul Project, 13 Yema Kitchen and one Mata Berawa venue line. All three names have local registry Place and official-site fields, and no event file overrides `organizer`. The content detail, Event ItemList and alias templates use the shared helper. This covers source wiring for all current Event nodes; rendered organiser URLs, rich-result eligibility and external destination status remain NOT RUN.

The strict JSON-LD checker already reported Event organiser and organiser-URL coverage but did not make either field a failure. It now fails an Event missing either field when `--strict-events` is used, alongside its existing free-entry, contributor and zero-price checks. This guards the venue credit during #49/#39 integration without changing public schema output. Script syntax was checked statically; the rendered checker remains NOT RUN under the Mac rule.

### FAQ parity gate coverage

The draft FAQ parity checker previously enumerated blog and event Markdown routes plus only four main pages. It omitted FAQ-bearing `/how-i-build-with-ai`, `/community`, `/drinks-and-dinner` and all 14 city comparisons. Its source route list now includes those pages, deriving the city slugs from the existing comparison data and requiring at least two FAQ answers per city and one on each of the three added hubs. On the current source set it would check 93 routes: 35 blog, 37 event, 14 city and seven main routes. `node --check` and a 14-unique-slug source scan passed. The checker itself was NOT RUN against rendered pages under Josh's static-only Mac rule, so this is coverage preparation, not a FAQ parity pass.

The city comparison template's two quick-verdict cards already displayed the answer fields used by its FAQPage, but the cards' shorter headings omitted the FAQ questions. The template now reads both card questions and answers from the same `getCityComparisonFaqs(c)` array passed to `getFAQSchema`. This covers all 14 static city variants without editing their comparison claims. It is a visible-copy change in an overlapping template and remains held for Josh's typed SHIP. Source wiring and `git diff --check` passed; rendered parity and responsive layout remain NOT RUN.

The fourteen 2026 city variants need an editorial source review before any 2027 rollover. Each has a numeric monthly-cost estimate and a tax note, the shared template has an additional Bali cost and a numerical travel-cycle claim, and six variants contain eight unconditional weekly-event phrases across the approved January break. A source inventory with the per-city amounts and wording counts is `~/orca/evidence/bstc/aeo-schema-city-2027-review-2026-12-22.md`. Cost, legal, visa and cadence claims remain untouched, including the 2026 title, H1, description and Open Graph subtitle; #39 overlaps the template, and changes need dated sources and Josh's typed SHIP.

The shared `formatEventDate` helper still emits `en-US` month-first dates at four event-family call sites. A held patch uses `en-AU` and the Bali time zone for date-only source strings; `git apply --check` passed, but `src/lib/content.ts` overlaps #49, so no formatter edit was made. The patch and source trace are `~/orca/evidence/bstc/aeo-schema-event-date-format-2026-12-22.patch` and its `.md` note. Visible output and responsive date layout remain NOT RUN.

The blog template itself does not add a separate FAQ block because the content lane's eleven guides with `faq` frontmatter each contain a visible FAQ section in the Markdown body. A source-text scan matched all 59 frontmatter question and answer pairs to their corresponding body entries after whitespace and Markdown-link normalisation. The extra closing paragraph after one guide's final answer does not change that answer. No blog template or Markdown change was needed. This is source parity only; the 93-route rendered checker remains NOT RUN.

### Event cover descriptions

All 27 event files with a cover image have a nonempty `coverImageAlt` source field. The canonical `/events/<slug>` template already uses it for the hero image and share card, but the How I AI edition alias used the event title for its hero alt. The alias now uses `coverImageAlt` with the title as a fallback, matching the canonical route. The remaining ten historical event files have no source cover; those belong to the content lane. Event schema also selects a generic photo from the shared archive for every night because photos are not tagged to particular events. Keep that provenance caveat visible in review; do not imply the archive photo depicts the specific edition. This is source wiring only; rendered image and schema checks are NOT RUN.
