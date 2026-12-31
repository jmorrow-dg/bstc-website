# Home page round-2 review and sponsor-tier proposal (v5), 31 December 2026

> **Needs Josh's yes and PR #69 resolution before applying.** Open PR #69 (`site/perks-18-status-labels`) still holds `src/app/page.tsx`, `src/data/home.ts`, and `src/app/season.css`, so none of those files were edited on this branch.

Lane: 3 - HOME PAGE (`4-HOME-PAGE`). Set: `2026-12-31-bstc-v5`.
Base commit: `origin/main` at `7c8aca49f3885be5520779a8eed0e42819359cec`.
Mode: static only (swap ~90 percent; no dev servers, local builds, browsers, Playwright or heavy tests).

## Why no unheld source file was edited in v5

Checked every unheld file owned by `4 - HOME PAGE`:
- `src/app/globals.css`: base styles and reduced-motion rules only (no copy).
- `tailwind.config.ts`: palette/font tokens only (no copy).
- `src/components/season/LiveClock.tsx`: client clock widget only.
- `src/components/ui/AnimatedCounter.tsx`: already updated in draft PR #148; currently unused in `src/`.

All visible sponsor-tier and How I AI date copy on the home page lives in `src/app/page.tsx` and `src/data/home.ts`, which remain held by open PR #69.

## Proposed `#partners` sponsor-tier copy (`src/app/page.tsx:1029-1040`, needs Josh's yes)

Today, the `#partners` band links to `/sponsors` (`"Partner with BSTC"`) without naming the three priced tiers or spelling out the full community name. Cached DataForSEO AI answers (26 December 2026) stated BSTC lists no tiers or prices on L156 and missed BSTC on L155 (sponsor cost) and L160 (apply to sponsor).

Verified live tier values from `SPONSOR_CONFIG.tiers` (`src/lib/constants.ts:144-152`, matching `src/app/sponsors/page.tsx:156`, checked 27 Dec 2026):
- Supporting Sponsor: `US$2,000 per event`
- Community Partner: `US$9,600 per quarter`
- Strategic Partner: `US$36,000 per year` (limited to 2 per year)

Note: `src/lib/constants.ts:144` flags `currency: "US$"` with `"Confirm the currency before merging."` Josh should confirm the currency label before applying this copy.

Proposed replacement paragraph inside `#partners` (reading prices dynamically from `SPONSOR_CONFIG.tiers` so the home page cannot drift from `/sponsors`):

```tsx
<p>
  Bali Startup &amp; Tech Community (BSTC) lists three sponsorship tiers on our
  sponsors page: Supporting Sponsor (
  {`${SPONSOR_CONFIG.currency}${SPONSOR_CONFIG.tiers.event.price.toLocaleString("en-US")} ${SPONSOR_CONFIG.tiers.event.period}`}
  ), Community Partner (
  {`${SPONSOR_CONFIG.currency}${SPONSOR_CONFIG.tiers.quarterly.price.toLocaleString("en-US")} ${SPONSOR_CONFIG.tiers.quarterly.period}`}
  ), and Strategic Partner (
  {`${SPONSOR_CONFIG.currency}${SPONSOR_CONFIG.tiers.annual.price.toLocaleString("en-US")} ${SPONSOR_CONFIG.tiers.annual.period}`}
  ). The next listed How I AI night is Wednesday 3 February 2027.
</p>
```

Keep the existing `<Link className="gl-btn gl-btn-line" href="/sponsors">Partner with BSTC</Link>` button.

## Round-2 review of all 7 overnight drafts (`2026-12-30-bstc-v4-10h`)

Checked via `gh pr list` and direct worktree scans against `origin/main` (`7c8aca49f3885be5520779a8eed0e42819359cec`) on 31 December 2026:

| Draft PR | Branch | Head SHA | CI checks | Stale Jan 2027 dates | Retired figures | Dashes / restricted terms | Held-PR overlap |
| --- | --- | --- | --- | --- | --- | --- | --- |
| #136 | `aeo/v4-10h-home-bh1-audit` | `caffc89c66cc0a5bd4e0a64f0bfade25530ec40c` | Risk tier, Vercel, Preview Comments: SUCCESS; Agent Review: NEUTRAL | None | None used as claims (line 82 lists retired numbers as absent from `page.tsx`/`home.ts`) | 0 hits | None |
| #138 | `aeo/v4-10h-home-bh2-answer-block` | `89575d57b7ceaea2e99d6047b5c9b3f1a75c8949` | Risk tier, Vercel, Preview Comments: SUCCESS; Agent Review: NEUTRAL | None | None | 0 hits | None (needs Josh's yes) |
| #142 | `aeo/v4-10h-home-bh3-next-events` | `126fbd7ffdcaf3b138602a62e9d1965f5eae733b` | Risk tier, Vercel, Preview Comments: SUCCESS; Agent Review: NEUTRAL | None (adds test blocking Jan 2027 rows) | None | 0 hits | None |
| #143 | `aeo/v4-10h-home-bh4-internal-links` | `f25193cd690ecb11b11cb6b42168271a48107d27` | Risk tier, Vercel, Preview Comments: SUCCESS; Agent Review: NEUTRAL | None | None | 0 hits | None |
| #147 | `aeo/v4-10h-home-bh5-biggest-claim` | `599542720c8d550647a299390f728381aa7f1e18` | Risk tier, Vercel, Preview Comments: SUCCESS; Agent Review: NEUTRAL | None | None | 0 hits | None (inventory only) |
| #148 | `aeo/v4-10h-home-bh6-a11y-layout` | `0050738b06f88ff09ecc2589829b38d6a1a3d751` | Risk tier, Vercel, Preview Comments: SUCCESS; Agent Review: NEUTRAL | None | None | 0 hits | None |
| #151 | `aeo/v4-10h-home-stretch-faq-parity` | `c0c1e7dc560069b8b87104c91567cb1ce82c36e1` | Risk tier, Vercel, Preview Comments: SUCCESS; Agent Review: NEUTRAL | None | None used as claims (quotes `/faq`'s existing WhatsApp count solely as a cross-lane mismatch for Lane 2) | 0 hits | None |

All 7 PRs remain `draft=true` and `MERGEABLE` against `origin/main` (`7c8aca49f3885be5520779a8eed0e42819359cec`). None were merged, marked ready, rebased or force pushed.

## Scan of `origin/main` lane-4 files for retired member figures

- `src/app/page.tsx`, `src/data/home.ts`, `src/app/season.css`, `src/app/globals.css`, `tailwind.config.ts`, `src/components/season/LiveClock.tsx`, `src/components/ui/AnimatedCounter.tsx`: zero retired or separate member counts found.
- Restricted ranking claim locations left untouched on `origin/main` for Josh's decision: `src/app/page.tsx` lines `70`, `72`, `263` (plus `src=home-biggest` at line `267`), coupled assertions in `tests/aeo-homepage-schema.test.mjs` lines `31`, `35`, and cross-lane hits in `content/blog/tech-communities-in-bali.md` lines `18`, `156`.

## Consolidated round-3 (v6) proposed home changes (1 January 2027)

All items below preserve existing content (zero deletions) and wait for Josh's yes plus PR #69 overlap resolution before editing `src/app/page.tsx`, `src/data/home.ts`, or `src/app/season.css`.

### 1. Search and AI targets (from `.aeo/daily/v4-10h-data/`)
- `"startup bali"` (ID pos 10, vol 50, AI Overview + local pack): spell out `"Bali Startup & Tech Community (BSTC)"` in the `HOME_ANSWERS` proposal (PR #138) using approved facts only.
- `"startup di bali"` (ID pos 11, vol 0, AI Overview + local pack): Indonesian query; keep `/` in English and ask Josh whether a separate Indonesian guide is wanted later.
- Q17 `"Is BSTC free?"` (`baseline-top30.csv` row B21: `/` at organic #5, missed in both AI answers due to Rajasthan BSTC / `bstc-training.com` collision): add one-line entity disambiguation inside the free-membership answer (PR #138 and PR #151).
- Sponsorship L154, L155, L156, L160 (`baseline-top30.csv` rows B02, B03, B04, B19): use the proposed dynamic `SPONSOR_CONFIG.tiers` paragraph in `#partners` above. Do not confirm `currency: "US$"` (`src/lib/constants.ts:144`) or alter prices without Josh.

### 2. Stale 2026 and January 2027 wording check (`main`, `#69`, `#142`, `#148`)
- `src/app/page.tsx` (`origin/main`): zero stale 2026 event dates in visible copy. Only line `272` says `"How I AI is paused in January 2027. The next confirmed builder night is Edition 29 on {januaryPauseReturn} at Seoul Soul Project in Canggu."` Proposed tightening once `januaryPause` ends on 1 Feb 2027: gate the pause sentence with `januaryPause && ...` or change `"is paused"` to `"was paused"` while `nextHowIAI?.slug === "how-i-ai-edition-29"` (through 3 Feb 2027). Keep Edition 29 vs unnumbered `JANUARY_PAUSE_NOTE` question open for Josh.
- `src/data/home.ts`: `-2026` strings are existing indexed blog URL slugs (`cost-of-living-bali-founder-2026`, `best-coworking-spaces-bali-founders-2026`, `bali-angel-investors-2026`, and others). Do not rename slugs without redirects.
- PR `#69` (`page.tsx`, `home.ts`, `season.css` hunks), PR `#142`, and PR `#148`: zero stale 2026 or January 2027 upcoming event claims found.

### 3. Heading order, link labels, and duplicate sections (content-preserving)
- `src/app/page.tsx:890` (`#blog` featured article): change `<h2 id="signal-title">` to `<h3 id="signal-title">` (visual style comes from `.gl-signal-title`).
- `src/app/page.tsx:649` (`#members`): two sections use `"Members"` in their H2 (`#meet` `"Members you'll meet"` vs `#members` `"Members"`, which shows co-founders and directory CTA). Propose renaming `#members` H2 to `"Co-founders and member directory"` while keeping `id="members"` unchanged so `/#members` links keep working.
- `src/app/page.tsx:964-966` (`#guides` bottom tile): `/events` is mislabelled `"Past events"`. Propose `"All events"` (`"Upcoming and past nights, with recaps where we have them."`).
- `src/data/home.ts:59` (`FORMATS[0]`): `"See upcoming dinners"` links to `/events` instead of `/drinks-and-dinner`. Propose `href: "/drinks-and-dinner"`, `linkLabel: "About Drinks & Dinner"` (BH-4, PR #143).
- `src/app/season.css:28`: add `clip-path: inset(50%);` alongside deprecated `clip: rect(0 0 0 0);` (BH-6, PR #148).
- Duplicate `HOME_ANSWERS`, `ENTITY`, hero lede, and `HOMEPAGE_FAQS`: retain every section (never delete or thin content); align copy only after Josh approves PR #138. All six `"Join the community"` links keep distinct `src=` attribution parameters.

### 4. Competing pages (owner-page recommendations for other lanes)
- **L155 (`"How much does it cost to sponsor BSTC?"`)**: `baseline-top30.csv` row B19 shows `/blog/how-to-run-tech-hackathon-bali-operator-playbook` ranking organic #3 while `/sponsors` is absent from top 10. Owner page should be `/sponsors` (align internal links and review PR #157).
- **Q17 (`"Is BSTC free?"`)**: row B21 shows `/` at organic #5. Owner page is `/faq` (with `/` reinforcing via the disambiguation line).
- **Q11 (`"Which coworking spaces in Canggu have founder events?"`)**: row B25 shows `/` at organic #9. Owner page is `/blog/best-coworking-spaces-bali-founders-2026`.

### 5. Unowned PR #157 review note (read-only)
- Draft PR #157 (`src/app/sponsors/page.tsx`) cleanly connects `FAQPage` `@id` and `about` to `${SITE.url}#organization`, spells out `"Bali Startup & Tech Community (BSTC)"`, and keeps prices tied to `SPONSOR_CONFIG.tiers`. Minor note for Lane 1/Josh: line `169` uses `"How I Build with AI"` while event pages use `"How I AI"`.
