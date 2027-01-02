# Home page v6 continuation decision pack, 1 January 2027

> **Needs Josh's yes before applying any visible copy or meta change.** Local-only draft documentation (not pushed). Open PR #69 still holds `src/app/page.tsx`, `src/data/home.ts`, and `src/app/season.css`.

Lane: 3 - HOME PAGE (`4-HOME-PAGE`). Set: `2026-12-31-bstc-v6-cont`.
Base commit: `origin/main` at `7c8aca49f3885be5520779a8eed0e42819359cec`.

## 1. Sponsorship path (all 11 sponsor-cluster questions mapped)

Source: `.aeo/daily/v4-10h-data/bstc-longtail-questions-2026-12-26.csv` and `baseline-top30.csv`.

| ID | Question | Target owner | Current home path (`src/app/page.tsx`) | Gap |
| --- | --- | --- | --- | --- |
| L154 | How can my company sponsor a startup community in Bali? | `/sponsors` | `#partners` (`L1029-1040`) | Generic copy; does not spell out full name or three tiers |
| L155 | How much does it cost to sponsor BSTC? | `/sponsors` | `#partners` (`L1029-1040`) | **No price/tier mention on `/`**. In `baseline-top30.csv` row `B19`, `/blog/how-to-run-tech-hackathon-bali-operator-playbook` ranks organic `#3` while `/sponsors` is outside top 10 |
| L156 | What sponsorship packages does BSTC offer? | `/sponsors` | `#partners` (`L1029-1040`) | Does not name Supporting Sponsor, Community Partner, Strategic Partner |
| L160 | How do I apply to sponsor BSTC? | `/sponsors/apply` | `#partners` -> `/sponsors` only | Add direct link hint to `/sponsors/apply` inside `#partners` |
| L161 | Can my company sponsor the How I AI series in Canggu? | `/sponsors` | `#partners` (`L1029-1040`) | No mention of How I AI series sponsorship or Wed 3 Feb 2027 date |
| L157 | What do sponsors get from sponsoring BSTC events? | `/sponsors` | `#partners` (`L1029-1040`) | Link points to `/sponsors` where inclusions live |
| L158 | Who attends BSTC events, and is it the right audience for a B2B sponsor? | `/sponsors` | `#the-room` (`L610`) + `#partners` | Covered on `/`, but `#partners` does not cross-link back to `/sponsors` inclusions |
| L164 | What are the best ways for a SaaS company to reach founders in Bali? | `/sponsors` | `#partners` (`L1029-1040`) | Generic wording |
| L162 | How can a coworking space or venue partner with BSTC? | `/contact` | None from home | Footer only |
| L163 | Can my company offer a perk or deal to BSTC members? | `/perks` | `#partners` mentions deals + `#perks` (`L746`) | Covered cleanly via `/perks` |
| L159 | Can a sponsor pitch or sell at BSTC events? | `/faq` | `#values` (`"No hard selling"`) | Clarify link to `/faq` on no-hard-selling policy |

**Reconciled sponsor answer and link plan (single consistent version across `#136` and `#159`):**
- Uses existing `SPONSOR_CONFIG.tiers` dynamically (`Supporting Sponsor`, `Community Partner`, `Strategic Partner`). Do **not** confirm `currency: "US$"` (`src/lib/constants.ts:144`) or alter prices without Josh.
- Adds the full entity name `"Bali Startup & Tech Community (BSTC)"`, links to `/sponsors` (`"View sponsorship tiers"`) and `/sponsors/apply` (`"Apply to sponsor"`), and notes the next listed How I AI night is `Wednesday 3 February 2027`.
- **Recommendation for Lane 1 / PR `#157` owner**: `src/app/sponsors/page.tsx:169` says `"How I Build with AI"` while event pages and `/how-i-build-with-ai` H1 use `"How I AI"`. Standardise to `"How I AI"`.

## 2. `"Is BSTC free?"` (Q17), identity, and metadata options

Mapping from `bstc-longtail-questions-2026-12-26.csv` and `baseline-top30.csv`:
- **Q17 (`"Is BSTC free?"`, owner `/faq`, row `B21`)**: `/` sits at organic `#5` behind Rajasthan BSTC exam pages and `bstc-training.com`, with zero AI citations.
- **Q16 (`"How do I join Bali Startup & Tech Community?"`, owner `/join`, row `B20`)**: AI Overview skips `/join`.
- **L182 (`"What is BSTC?"`)**: owner `/blog/what-is-bstc`, reinforced by `/` and `/community` (Lane 1 PR `#145`).

**Concise disambiguation answer (same exact wording for `/faq` owner and `/` reinforcing FAQ, needs Josh's yes):**
> Question: `Is Bali Startup & Tech Community (BSTC) free?`
> Answer: `Yes. Joining Bali Startup & Tech Community (BSTC) and attending every BSTC event are free. You order and pay for your own food and drinks at the venue. BSTC here is the founder and tech community in Canggu, Bali, not BSTC Training in Batam or the Indian teaching certificate.`

**Alignment check against current `src/app/faq/page.tsx` and Lane 1 PR `#145`**:
- `/faq` already carries the Batam/India disambiguation as a separate FAQ (`L128`), and `"Is BSTC free?"` (`L181`) without that line. Folding the single disambiguation sentence into Q17 keeps answers self-contained for AI extraction.
- PR `#145` edits `src/app/community/page.tsx` only (does not touch `/faq` or lane-4 files).

**Proposed titles and meta descriptions (exact lengths verified; Needs Josh's yes; Lane 1 owns `layout.tsx`, `/faq`, `/events`, `/how-i-build-with-ai`; `/sponsors` is unowned):**

| Route | Current length | Proposed text | New length |
| --- | --- | --- | --- |
| `/` `<title>` | 71 chars (over 60) | Option A: `Bali Startup & Tech Community \| Free Founder Events in Bali` | 59/60 |
| `/` `<title>` | 71 chars (over 60) | Option B: `Bali Startup & Tech Community (BSTC) \| Startups in Bali` | 55/60 |
| `/` meta description | 141 chars (OK) | `Bali Startup & Tech Community (BSTC): 2,850+ members on Meetup from 100+ countries (28 Nov 2026). Free startup and AI builder events in Canggu, Bali.` | 149/155 |
| `/faq` meta description | 217 chars (over 155) | `Is Bali Startup & Tech Community (BSTC) free? Yes, joining and every Canggu event are free. Find how to join, venues and founder event answers.` | 143/155 |
| `/events` `<title>` | 63 chars (over 60) | `Startup & Tech Events in Bali \| BSTC Canggu` | 43/60 |
| `/events` meta description | 195 chars (over 155) | `Free startup, founder and AI builder events in Canggu, Bali from BSTC. Next How I AI night: Wednesday 3 February 2027. Check dates and RSVP.` | 140/155 |
| `/sponsors` `<title>` | 65 chars (over 60) | `Sponsor Bali Startup & Tech Community (BSTC)` | 44/60 |
| `/sponsors` meta description | 214 chars (over 155) | `Sponsor Bali Startup & Tech Community (BSTC) in Canggu. View event, quarterly and annual tiers, audience profile and how to apply online.` | 137/155 |
| `/how-i-build-with-ai` meta description | 160 chars (over 155) | `How I AI in Canggu: free builder nights from BSTC with live AI demos. Next night is Wednesday 3 February 2027 at Seoul Soul Project.` | 132/155 |

## 3. Investor, event, and guide cross-links (recommendations for BSTC 2; no edits made)

Verified outbound links currently inside BSTC 2's markdown guides on `origin/main` (`7c8aca4`):

| File (owned by `2 - EVENTS & BLOG`) | Recommended contextual links to add | Reason |
| --- | --- | --- |
| `content/blog/bali-angel-investors-2026.md` | `/blog/investor-events-in-bali`, `/drinks-and-dinner`, `/how-i-build-with-ai`, `/faq#meet-investors-bali` | Currently links only to `/events` and three other guides; misses the dedicated investor-events guide and `/faq#meet-investors-bali` |
| `content/blog/investor-events-in-bali.md` | `/blog/founder-networking-bali-2027`, `/community` | Connects Q14 readers to the new 2027 founder networking guide (#115) and `/community` |
| `content/blog/founder-networking-bali-2027.md` | `/drinks-and-dinner`, `/how-i-build-with-ai`, `/blog/investor-events-in-bali` | Links to the two event series hubs directly (currently links only to individual edition pages) |
| `content/blog/meet-founders-in-bali.md` | `/blog/founder-networking-bali-2027`, `/blog/investor-events-in-bali`, `/community` | Closes the loop between founder-meeting, 2027 networking, investor events, and community hub |
| `content/blog/how-to-run-tech-hackathon-bali-operator-playbook.md` | `/sponsors` (contextual note that sponsorship packages live on `/sponsors`) | Row `B19` (`L155`) shows this post ranking organic `#3` for sponsor cost ahead of `/sponsors` |

Home page inbound links (queued in PR `#143`, waiting on `#69`): switch `FORMATS[0]` to `/drinks-and-dinner`, add `/drinks-and-dinner`, `/blog/founder-networking-bali-2027`, `/blog/investor-events-in-bali`, and `/blog/banking-in-bali-for-foreigners` to `HOME_GUIDE_LINKS`, and place the 6 priority unlisted posts inside `GUIDE_TOPICS`.

## 4. Date, alt-text, and transition verification (1 January 2027)

- **Hero transition logic (`src/app/page.tsx:214-218, 270-284` + `src/lib/january-pause.ts`)**:
  - `2027-01-31` (WITA): `showJanuaryPauseNote = true`; `nextHowIAI` = `how-i-ai-edition-29` (`2027-02-03`).
  - `2027-02-01` (WITA): `showJanuaryPauseNote = false` (banner disappears); `januaryPauseReturn` stays `"Wednesday 3 February 2027"` through `2027-02-03T20:59+08:00`, so line `272` still reads `"is paused in January 2027"` in present tense for 3 days. Proposed fix: gate the pause sentence with `januaryPause` or switch to past tense (`"was paused in January 2027"`).
  - `2027-02-03T21:00+08:00` onward: `nextHowIAI` rolls to `how-i-ai-edition-30` (`2027-02-10`); `januaryPauseReturn` turns `null`; hero switches to evergreen line.
  - Regression test added locally in `.v4-10h/BH-3/tests/home-board.test.mjs` (draft `#142` branch, not pushed).
- **Image alt text (`src/app/page.tsx` and `src/data/home.ts`)**: all six `alt` attributes checked. Hero (`L299`), room cards (`L550`, `L562`), and `FORMATS` (`home.ts:57,68`) carry descriptive, date-free alt text. Member portraits (`L467`) intentionally use `alt=""` inside named profile links. Band photos pull `photo.alt`. Zero stale `2026` or `January 2027` wording in any alt text.
- **Unheld lane-4 files (`globals.css`, `tailwind.config.ts`, `LiveClock.tsx`)**: re-verified zero defects. No speculative edits made.

## 5. Master decision table for Josh (exact replacement, source, file, dependency)

| # | Decision | Exact proposed change / question | Source | Affected file(s) | Dependency / owner |
| --- | --- | --- | --- | --- | --- |
| 1 | Resolve PR `#69` | Close or rebase stale PR `#69` (baseRef `9019f58d`, 28 Nov 2026) | Live `gh pr list` | `src/app/page.tsx`, `src/data/home.ts`, `src/app/season.css` | Blocks items 2 to 6; PR integrator / Josh |
| 2 | Sponsor currency + `#partners` copy | Confirm `currency: "US$"` and approve dynamic `SPONSOR_CONFIG.tiers` + `/sponsors/apply` + `"Wednesday 3 February 2027"` paragraph | `constants.ts:144-152`, `baseline-top30.csv` B02/B03/B04/B19 | `src/app/page.tsx:1029-1040` | Needs Josh's yes + `#69` |
| 3 | BH-2 answer-first block & Q17 | Approve 4-card `HOME_ANSWERS` with full name + Q17 disambiguation sentence (see `#138` & section 2 above) | `baseline-top30.csv` B20/B21, Ahrefs 30 Dec | `src/data/home.ts:16-41`, `src/app/season.css` | Needs Josh's yes + `#69` |
| 4 | `"startup di bali"` | Keep `/` English-only or plan separate Indonesian guide later | Ahrefs 30 Dec (pos 11, vol 0) | Decision only | Josh |
| 5 | Title & meta lengths | Approve ≤60 / ≤155 options in section 2 above | Code read (`origin/main`) | `layout.tsx`, `/faq`, `/events`, `/how-i-build-with-ai`, `/sponsors` | Lane 1 + unowned `/sponsors` |
| 6 | Hero pause wording | Match unnumbered `JANUARY_PAUSE_NOTE` or keep `"Edition 29"`; gate `"is paused"` on `januaryPause` | `january-pause.ts:4`, `page.tsx:272-273` | `src/app/page.tsx:270-284` | Needs Josh's yes + `#69` |
| 7 | Heading & link cleanups | `page.tsx:890` `h2->h3`; `#members` H2 -> `"Co-founders and member directory"`; `"Past events"` -> `"All events"`; `FORMATS[0]` -> `/drinks-and-dinner`; `season.css:28` add `clip-path: inset(50%);` | Code read (`origin/main`) | `src/app/page.tsx`, `src/data/home.ts`, `src/app/season.css` | Needs Josh's yes + `#69` |
| 8 | `GUIDE_TOPICS` curation | Place 6 priority guides in `GUIDE_TOPICS` (48 currently in `"More guides"`) | `src/data/home.ts` vs 83 blog files | `src/data/home.ts` | Needs Josh's yes + `#69` |
| 9 | Restricted ranking claim (`#147`) | Keep or replace at `src/app/page.tsx:70,72,263` (and coupled `tests/aeo-homepage-schema.test.mjs:31,35`) | Held PR `#147` | `src/app/page.tsx`, `tests/aeo-homepage-schema.test.mjs` | Josh |
| 10 | Unused `AnimatedCounter` (`#148`) | Merge reduced-motion fix in `#148`; decide retirement later | `grep` shows 0 imports in `src/` | `src/components/ui/AnimatedCounter.tsx` | Josh |
| 11 | Transient Vercel failures (`#138`, `#151`) | Re-trigger Vercel preview builds on doc-only PRs `#138` and `#151` (both show `Risk tier:SUCCESS`) | Live `gh pr view` 1 Jan 2027 | Vercel status | Josh / integrator |
