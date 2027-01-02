# Internal links from home audit and plan (BH-4), 30 December 2026

> **Proposal only (blocked on PR #69 overlap).** Open PR #69 (`site/perks-18-status-labels`) touches `src/app/page.tsx`, `src/data/home.ts`, and `src/app/season.css`, so those files were not edited on this branch. Apply these surgical link additions after #69 is resolved.

Lane: 3 - HOME PAGE (`4-HOME-PAGE`). Set: `2026-12-30-bstc-v4-10h`.
Base commit: `origin/main` at `7c8aca49f3885be5520779a8eed0e42819359cec`.

## Top-level app routes vs home page links

Checked all directories under `src/app/` (excluding `api`, `fonts`, `feed.xml`, `llms-full.txt`) against `src/app/page.tsx` and `src/data/home.ts`:

| Route | Linked from home today? | Notes |
| --- | --- | --- |
| `/events` | Yes | Hero, scoreboard, fixture board, formats, FAQ, guides hub |
| `/community` | Yes | Photo band caption (`page.tsx:439`) |
| `/how-i-build-with-ai` | Yes | Hero AI note, formats card (`home.ts:68`), guides hub footer |
| **`/drinks-and-dinner`** | **NO** | Linked from header (`NAV_LINKS`), **missing** from `src/app/page.tsx` and `src/data/home.ts` |
| `/faq` | Yes | FAQ section header (`page.tsx:994`) |
| `/sponsors` | Yes | Partners band (`page.tsx:1037`) |
| `/perks` | Yes | Perks teaser footer (`page.tsx:857`) |
| `/members` | Yes | Members CTA (`page.tsx:710`) |
| `/leadership` | Yes | Founder cards (`page.tsx:693`) |
| `/resources` | Yes | Guides hub footer (`page.tsx:969`) |
| `/blog` | Yes | Blog footer (`page.tsx:921`) and guides hub footer (`page.tsx:973`) |
| `/bali-vs` | Yes | `CITY_COMPARISONS` links (`page.tsx:952`) and `HOME_GUIDE_LINKS` |
| `/about` | NO | Owned by Lane 2; optional link from community/members section |
| `/podcast` | NO | Optional link once episodes ship |
| `/contact` | NO | Optional link from partners/FAQ (already in footer) |
| `/privacy` | NO | Footer only (appropriate) |

### Priority fix 1: link `/drinks-and-dinner` from `FORMATS` in `src/data/home.ts`

In `src/data/home.ts:52-61`, the `"Networking Night"` card links to `/events` instead of the dedicated `/drinks-and-dinner` hub page:

```ts
  {
    title: "Networking Night",
    desc: "Founders, engineers and investors meet for introductions and conversations over drinks and dinner. Check the event calendar for the next date.",
    image: "/images/photos/events/2024-08_bstc_full-venue-wide.jpg",
    alt: "A packed room at a Bali Startup & Tech night in Canggu",
    href: "/drinks-and-dinner",
    linkLabel: "About Drinks & Dinner",
    badge: "See dates",
    imagePosition: "50% 50%",
  },
```

This keeps the existing two-card format grid intact while sending dinner intent directly to the canonical `/drinks-and-dinner` hub (which itself links out to `/events` and upcoming dinner dates).

## Priority fix 2: `HOME_GUIDE_LINKS` in `src/data/home.ts`

Today (`src/data/home.ts:44-50`), `HOME_GUIDE_LINKS` links five pages:
- `/events`
- `/blog/cost-of-living-bali-founder-2026`
- `/blog/best-coworking-spaces-bali-founders-2026`
- `/blog/bali-angel-investors-2026`
- `/bali-vs/chiang-mai`

It misses **three** high-priority pages directly tied to tonight's Ahrefs and DataForSEO findings:

| Target | Why it matters |
| --- | --- |
| `/blog/banking-in-bali-for-foreigners` | Our #1 organic ranking: `"bali bank"` position 4 (volume 20, AU, Ahrefs 30 Dec 2026) |
| `/blog/investor-events-in-bali` | Directly answers Q14 (missed in both AI Overview and AI Mode baseline) |
| `/blog/founder-networking-bali-2027` | Newly merged tonight (#115); targets 2027 founder networking in Bali |
| `/drinks-and-dinner` | Dedicated hub for the monthly Canggu founder dinner |

Proposed `HOME_GUIDE_LINKS` replacement (six links, no bloat):

```ts
export const HOME_GUIDE_LINKS: { href: string; label: string }[] = [
  { href: "/events", label: "Upcoming tech events in Bali" },
  { href: "/drinks-and-dinner", label: "Monthly Drinks & Dinner in Canggu" },
  { href: "/blog/founder-networking-bali-2027", label: "Founder networking in Bali (2027)" },
  { href: "/blog/investor-events-in-bali", label: "Investor events in Bali" },
  { href: "/blog/best-coworking-spaces-bali-founders-2026", label: "Coworking spaces in Bali for founders" },
  { href: "/blog/banking-in-bali-for-foreigners", label: "Banking in Bali for foreigners" },
];
```

Note: `/blog/cost-of-living-bali-founder-2026`, `/blog/bali-angel-investors-2026`, and `/bali-vs/chiang-mai` remain linked lower down inside `#guides` (`GUIDE_TOPICS` and `CITY_COMPARISONS`).

## Priority fix 3: `GUIDE_TOPICS` gaps (48 of 83 blog posts unlisted)

On `origin/main` (`7c8aca4`), `content/blog/` contains **83** markdown posts:
- **35** are organised inside `GUIDE_TOPICS` (`src/data/home.ts:144-230`).
- **48** are unlisted and dump alphabetically into the single `"More guides"` bucket (`src/app/page.tsx:229-230`).

The highest-value unlisted posts to place into existing `GUIDE_TOPICS` groups first:

| Slug | Suggested `GUIDE_TOPICS` group |
| --- | --- |
| `founder-networking-bali-2027` | `"Finding your people in Bali"` or `"Events and community"` |
| `how-i-ai-editions-history` | `"Events and community"` |
| `host-tech-event-bali-founder-checklist-2026` | `"Events and community"` |
| `investor-events-in-bali` | `"Investors"` |
| `state-of-southeast-asia-venture-capital-2026` | `"Investors"` |
| `pre-seed-to-series-a-southeast-asia-founder-playbook-2026` | `"Investors"` |

## Friction / cross-lane notes

- Because `src/app/page.tsx` renders all 48 unlisted posts inside `"More guides"`, the home page HTML weight and link count grow every time Lane 3 merges a new guide. Consider asking Josh whether `#guides` should show a curated set per topic (linking `"View all posts"` to `/blog`) rather than rendering all 83 posts on `/`.
- Also verify `/community` and `/how-i-build-with-ai` link back to `/` and `/drinks-and-dinner` (Lane 2 ownership; no edit made here).

## Round-4 continuation (v7-cont) prioritised verified links and beyond-top-30 proposals (1 January 2027, Needs Josh's yes)

All 36 referenced route and content targets checked directly against `origin/main` (`7c8aca4`): **0 missing**.

### Prioritised home link additions (after PR `#69` clears)

| Priority | Target (verified in source) | Category | Proposed home placement |
| --- | --- | --- | --- |
| P1 | `/drinks-and-dinner` | Events / founder dinner | `FORMATS[0]` and `HOME_GUIDE_LINKS` |
| P1 | `/blog/investor-events-in-bali` | Investors (Q14) | `HOME_GUIDE_LINKS` and `GUIDE_TOPICS` (`Investors`) |
| P1 | `/blog/founder-networking-bali-2027` | Founder networking | `HOME_GUIDE_LINKS` and `GUIDE_TOPICS` (`Events and community`) |
| P1 | `/blog/banking-in-bali-for-foreigners` | Ranking #4 `"bali bank"` | `HOME_GUIDE_LINKS` (already in `New to Bali`) |
| P2 | `/blog/how-i-ai-editions-history` | How I AI series archive | `GUIDE_TOPICS` (`Events and community`) |
| P2 | `/blog/state-of-southeast-asia-venture-capital-2026` | Investors | `GUIDE_TOPICS` (`Investors`) |
| P2 | `/blog/pre-seed-to-series-a-southeast-asia-founder-playbook-2026` | Investors | `GUIDE_TOPICS` (`Investors`) |
| P2 | `/blog/host-tech-event-bali-founder-checklist-2026` | Events and community | `GUIDE_TOPICS` (`Events and community`) |
| P3 | `/blog/bangkok-for-tech-founders-2026` | Regional founders | `GUIDE_TOPICS` (`City comparisons`) |
| P3 | `/blog/ho-chi-minh-city-vs-hanoi-founders-2026` | Regional founders | `GUIDE_TOPICS` (`City comparisons`) |
| P3 | `/blog/manila-vs-cebu-for-founders-2026` | Regional founders | `GUIDE_TOPICS` (`City comparisons`) |

### Beyond-top-30 high-priority queries (`score >= 70`, cached CSV) and owner-page proposals

Proposed metadata and answer hooks for distinct owner pages (for Lane 1 / Lane 2 and Josh; not edited here, all lengths verified):

| Query ID (score) | Target owner page | Proposed `<title>` (<=60) / meta (<=155) | Opening answer hook |
| --- | --- | --- | --- |
| `L057` (85), `L096` (76) | `/drinks-and-dinner` | `Drinks & Dinner Canggu \| Free Founder Networking` (48) / `Monthly free founder dinner at Yema Kitchen, Canggu. Next confirmed night: Thursday 11 February 2027 (18:30 to 22:00 WITA). Pay your own tab.` (141) | State next confirmed dinner date (`Thursday 11 February 2027`, Yema Kitchen, Canggu) and free entry in sentence 1. |
| `L048` (78), `L049` (78) | `/events` | Keep `/events` proposal in PR `#159` (`43` / `140`) | State clearly that January 2027 BSTC nights were cancelled and list `Wednesday 3 February 2027` + `Thursday 11 February 2027` first. |
| `L065` (78), `L056` (75) | `/how-i-build-with-ai` | Keep PR `#159` meta proposal (`132`) | Answer day/venue directly (`Wednesdays at Seoul Soul Project, Canggu`, paused in January 2027, next confirmed `Wednesday 3 February 2027`). |
| `L050` (76) | `/blog/founder-networking-bali-2027` | `Founder Networking in Bali: Free 2027 Guide \| BSTC` (50) / `Free founder networking in Bali for 2027. No January BSTC nights; next How I AI is Wed 3 Feb and next dinner is Thu 11 Feb 2027 in Canggu.` (138) | Cross-link `/drinks-and-dinner` and `/how-i-build-with-ai` hubs directly from the opening table. |
| `L148` (78), `L150` (78) | `/blog/investor-events-in-bali` | `Investor Events in Bali: Where Founders Meet VCs` (48) / `Find investor and VC events in Bali. Meet founders, angels and VCs at free BSTC nights in Canggu starting Wednesday 3 February 2027.` (132) | Keep Q14 disambiguation clear and cross-link `/blog/founder-networking-bali-2027` and `/community`. |
| `L134` (78) | `/blog/find-technical-cofounder-bali` | `Find a Technical Co-Founder in Bali \| BSTC Guide` (48) / `Meet technical co-founders in Canggu at free Bali Startup & Tech Community (BSTC) builder nights and dinners starting 3 February 2027.` (134) | Lead with free Canggu builder nights and dinners where founders meet engineers. |
| `L085` (72) | `/faq#founder-event-venues` | Already owned by `/faq` | Clarify Seoul Soul Project and Yema Kitchen are event venues, not coworking spaces. |
| `L175` (78) | `/community` | Keep `/community` title/desc (Lane 1) | Link chapter-lead registration directly from the Remote Builders section. |
