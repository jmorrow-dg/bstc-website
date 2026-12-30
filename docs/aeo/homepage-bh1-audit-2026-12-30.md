# Home page audit (BH-1), 30 December 2026

Lane: 3 - HOME PAGE (`4-HOME-PAGE`). Set: `2026-12-30-bstc-v4-10h`.
Base commit: `origin/main` at `7c8aca49f3885be5520779a8eed0e42819359cec` (post #42, #39, #40, #41 and #115).
Mode: static source audit only. Mac swap is high, so no builds, dev servers, browsers or Playwright runs were executed.

## Overlap check before editing

Open PRs were checked with `gh pr list --state open`. One open PR overlaps files owned by this lane:

- **PR #69** (`site/perks-18-status-labels`, ready, last updated 2026-11-28, baseRef `9019f58d`): touches `src/app/page.tsx`, `src/data/home.ts`, and `src/app/season.css`.

Because #69 touches all three core home page files, this branch does not edit `src/app/page.tsx`, `src/data/home.ts`, or `src/app/season.css`. Source findings and proposed edits are recorded in phase reports for Josh and the integrator to reconcile once #69 is resolved.

## Search and AI baseline (from `.aeo/daily/v4-10h-data/`)

Ahrefs Site Explorer (30 December 2026, `balistartupandtech.com`, subdomains):

| Keyword | Country | Position | Volume | Est. traffic | URL | SERP features |
| --- | --- | --- | --- | --- | --- | --- |
| `startup bali` | ID | 10 | 50 | 1 | `https://www.balistartupandtech.com/` | `ai_overview`, `image_th`, `question`, `local_pack` |
| `startup di bali` | ID | 11 | 0 | 0 | `https://www.balistartupandtech.com/` | `ai_overview`, `image_th`, `question`, `local_pack` |
| `bali bank` | AU | 4 | 20 | 1 | `/blog/banking-in-bali-for-foreigners` | `question`, `video_th` |
| `bstc` | PH | 7 | 0 | 0 | `/community` | `question` |

No Search Console project is connected for BSTC in Ahrefs, and paid DataForSEO pulls are stopped pending a ledger discrepancy. Cached DataForSEO top-30 baseline (26 December 2026): BSTC named in at least one AI answer for 23 of 30 questions; seven misses are Q14 (investor events), Q11 (coworking with founder events), L160 (apply to sponsor), L155 (sponsor cost), Q17 ("Is BSTC free?"), L102 (PT PMA) and L119 (remote work visa). Weekly citation log (28 December 2026): BSTC named on 17 of 18 questions; the single miss is Q17 ("Is BSTC free?"), where results collided with the Rajasthan BSTC exam.

## Metadata, canonical and schema

- **Canonical**: `src/app/page.tsx` exports `metadata.alternates.canonical = "/"` and RSS alternate `/feed.xml`. `src/app/layout.tsx` sets `metadataBase = new URL(SITE.url)` (`https://www.balistartupandtech.com`), so `/` resolves to the canonical `www` host.
- **Root title and description**: `src/app/page.tsx` inherits `layout.tsx` title default `${SITE.fullName} | ${SITE.tagline}` (`Bali Startup & Tech Community | Southeast Asia's Largest Tech Community`) and `SITE.description` from `src/lib/constants.ts:33`: `"Southeast Asia's largest tech community. 2,850+ members on Meetup from 100+ countries (28 Nov 2026). Free founder and builder events in Bali."`
- **Revalidation**: `export const revalidate = 3600;` (hourly re-render for Bali-date event rollover).
- **JSON-LD**: `src/app/layout.tsx` injects `Organization` and `WebSite` schemas site-wide. `src/app/page.tsx` injects `FAQPage` via `getFAQSchema(HOMEPAGE_FAQS)` from the same `HOMEPAGE_FAQS` array rendered visibly inside `<dl className="gl-faq">`.

## Heading structure (`src/app/page.tsx`)

- **H1** (L253): `Home ground in Bali. Members everywhere.` (single H1 on page)
- **H2** sections:
  - L339: `Bali startup and tech community, in brief`
  - L365: `Bali Startup & Tech Community at a glance` (`gl-vh` screen-reader heading)
  - L412: `See the room before you come`
  - L452: `Members you'll meet`
  - L500: `Next up in the community`
  - L538: `Two ways to connect`
  - L610: `Who's in the room`
  - L618: `What we stand for`
  - L636: `Members building at`
  - L652: `Members`
  - L725: `From the community`
  - L749: `Perks that travel with you`
  - L871: `Latest from the blog`
  - **L890 (hierarchy issue)**: `<h2 id="signal-title" className="gl-signal-title">` inside `#blog`, which already has `<h2 id="blog-title">`. Recorded for BH-6 to change to `<h3>`.
  - L933: `Guides for building from Bali`
  - L990: `Questions people ask`
  - L1031: `Partners and sponsors`
  - L1048: `Ready to join?`
- **H3** headings: fixture row titles (L162), `HOME_ANSWERS` questions (L343), `Guides and events` (L352), format titles (L587), values titles (L623), founder names (L667), `Your spot in Members` (L697), `Open now` (L789), `Member deals` (L817), latest post cards (L907), guide group headings (L943).

## Answer block audit

The page renders three answer-first surfaces near the top:

1. **Hero lede** (`src/app/page.tsx:254-268`): spells out `"Bali Startup & Tech Community (BSTC)"`, states it is a free Bali startup community for founders, engineers, operators, investors and remote builders in Canggu, and includes the approved member figure.
2. **Brief Q&A section** (`HOME_ANSWERS` in `src/data/home.ts:16-41`): covers `"Who is BSTC for?"`, `"Where do founders meet in Bali?"` (links to `/events`), and `"What does it cost?"` (links to `/join?src=home-answers`).
3. **Entity summary line** (`ENTITY` in `src/data/home.ts:9-13`): repeats `"Bali Startup & Tech Community (BSTC)"`, the approved member figure, free policy, and `balistartupandtech.com/join`.

**Gaps against tonight's search and AI baseline**:
- No sentence directly addresses `"startup bali"` / startup founders arriving or building in Bali alongside explicit entity disambiguation (explaining BSTC is not the Batam training centre or the Indian teaching certificate).
- `HOME_ANSWERS` does not directly link to `/drinks-and-dinner`, `/community`, or `/how-i-build-with-ai`.
- Indonesian query `"startup di bali"` (position 11, volume 0) is not addressed in English copy; keep that as an explicit decision for Josh rather than forcing unnatural Indonesian phrasing onto an English home page.
- Q14 (investor events) and Q11 (coworking with founder events) are not directly surfaced in `HOME_GUIDE_LINKS` or `HOME_ANSWERS` (though `HOME_GUIDE_LINKS` already links to `/blog/bali-angel-investors-2026` and `/blog/best-coworking-spaces-bali-founders-2026`).

## Member figure audit

`src/app/page.tsx:62` builds a single template:
`const MEMBER_FIGURE = "${MEMBERS_PLUS} members on Meetup from ${STATS.countries}+ countries (${MEETUP_CHECKED})";`
Using `src/lib/constants.ts` on `origin/main` (`MEMBERS_PLUS = "2,850+"`, `STATS.countries = 100`, `MEETUP_CHECKED = "28 Nov 2026"`), this resolves to:
`"2,850+ members on Meetup from 100+ countries (28 Nov 2026)"`.

- Hero, scoreboard, FAQ visible answers, FAQ JSON-LD, and final CTA all read from `MEMBER_FIGURE`.
- `ENTITY` in `src/data/home.ts:10` uses the exact same constants in the same word order.
- Zero retired counts (`2,700`, `2,734`, `2,500+`, `2,900+`, `40+ countries`, `1,200+`) appear in `src/app/page.tsx` or `src/data/home.ts`.

## Event dates audit (summary; full check in BH-3)

- `content/events/` on `origin/main` has **zero** January 2027 event files.
- `nextHowIAI` resolves to `how-i-ai-edition-29` (Wednesday 3 February 2027, 18:00 to 21:00 WITA, Seoul Soul Project, Canggu).
- `nextDinner` resolves to `networking-drinks-dinner-canggu-42` (Thursday 11 February 2027, 18:30 to 22:00 WITA, Yema Kitchen, Canggu).
- Fixture board shows the next 4 upcoming events in Bali time (WITA): Editions 29, 30, Dinner #42, Edition 31.
- Discrepancy flagged: `src/app/page.tsx:273` writes `"Edition 29"` inside the hero January pause copy, whereas `src/lib/january-pause.ts` explicitly notes the pause wording stays unnumbered.

## Join path inventory

Every `/join` link in `src/app/page.tsx` and `src/data/home.ts` uses a plain `<a>` tag (not Next.js `<Link>`, matching the `/join` rewrite requirement) and includes a `src` attribution parameter:

| Source | `href` |
| --- | --- |
| `src/app/page.tsx:75` (FAQ link) | `/join?src=home-faq` |
| `src/app/page.tsx:88` (FAQ free link) | `/join?src=home-faq-free` |
| `src/app/page.tsx:112` (FAQ join link) | `/join?src=home-faq-join` |
| `src/app/page.tsx:118,124,130,136` (4 FAQ links) | `/join?src=home-faq` |
| `src/app/page.tsx:259` (hero lede 1) | `/join?src=home-intro` |
| `src/app/page.tsx:267` (hero lede 2) | `/join?src=home-biggest` |
| `src/app/page.tsx:288` (hero primary button) | `/join?src=home-hero` |
| `src/app/page.tsx:327` (empty fixture strip fallback) | `/join?src=home-fixtures-empty` |
| `src/app/page.tsx:401` (community links note) | `/join?src=home-community-links` |
| `src/app/page.tsx:487` (meet members footer) | `/join?src=home-meet` |
| `src/app/page.tsx:522` (fixture board footer) | `/join?src=home-board` |
| `src/app/page.tsx:707` (members CTA card) | `/join?src=home-members` |
| `src/app/page.tsx:860` (perks footer button) | `/join?src=home-perks` |
| `src/app/page.tsx:1054` (final CTA button) | `/join?src=home-final` |
| `src/data/home.ts:12` (`ENTITY.joinHref`) | `/join?src=home-entity` |
| `src/data/home.ts:38` (`HOME_ANSWERS` cost card) | `/join?src=home-answers` |

All join links pass the static `<a href="/join?src=...">` check.

## Static checks run on parent source (identical to `origin/main` for lane-4 files)

- Targeted tests (`node --test` on `aeo-homepage-schema`, `home-board`, `home-credibility`, `aeo-phase1-facts`, `aeo-phase2-pages`, `aeo-phase4-pages`, `aeo-phase5-pages`): **36 passed, 0 failed**.
- Exact-head build, dev server, browser, and Playwright checks: **not run** (static-only constraint due to high Mac swap).

## Open items

- Josh decision on the `"biggest startup community in Bali"` occurrences (full inventory in BH-5).
- Josh approval on BH-2 answer-first block copy before editing `src/app/page.tsx` or `src/data/home.ts`.
- Integrator resolution of open PR #69 overlap on `src/app/page.tsx`, `src/data/home.ts`, and `src/app/season.css`.
- Verify whether `"Edition 29"` should stay in `src/app/page.tsx:273` or match the unnumbered `JANUARY_PAUSE_NOTE` wording.
