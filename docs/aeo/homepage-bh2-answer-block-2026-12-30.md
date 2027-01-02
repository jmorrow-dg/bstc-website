# Home page answer-first block proposal (BH-2), 30 December 2026

> **Needs Josh's yes before applying.** This document proposes visible homepage copy changes for `src/app/page.tsx` and `src/data/home.ts`. Neither file was edited on this branch because open PR #69 (`site/perks-18-status-labels`) also touches `src/app/page.tsx`, `src/data/home.ts`, and `src/app/season.css`.

Lane: 3 - HOME PAGE (`4-HOME-PAGE`). Set: `2026-12-30-bstc-v4-10h`.
Base commit: `origin/main` at `7c8aca49f3885be5520779a8eed0e42819359cec`.

## Why this block is needed

From `.aeo/daily/v4-10h-data/`:

- Ahrefs (30 December 2026): the home page ranks position 10 in Indonesia for `"startup bali"` (volume 50) and position 11 for `"startup di bali"` (volume 0). Both SERPs display an AI Overview, People Also Ask questions, and a local pack.
- Cached DataForSEO top-30 baseline (26 December 2026): BSTC is absent from both AI answers on Q17 (`"Is BSTC free?"`), Q14 (investor events), Q11 (coworking with founder events), L160 (apply to sponsor), L155 (sponsor cost), L102 (PT PMA), and L119 (remote work visa).
- Weekly citation log (28 December 2026): BSTC is named on 17 of 18 questions; the sole miss is Q17 (`"Is BSTC free?"`), where the acronym collided with the Rajasthan BSTC exam.

## Rules applied to this copy

- Full community name `"Bali Startup & Tech Community (BSTC)"` paired with the acronym.
- Approved member figure only: `"2,850+ members on Meetup from 100+ countries (28 Nov 2026)"`.
- Current dates only: no January 2027 upcoming nights; next How I AI night is Wednesday 3 February 2027 and next founder dinner is Thursday 11 February 2027.
- Does not use the restricted ranking claim, hackathon references, or unverified attendance/conversion figures.
- Plain active voice, Australian English, zero em dashes or en dashes.
- Uses `<a href="/join?src=...">` (not Next.js `<Link>`) for all `/join` links.

## Proposed copy for `HOME_ANSWERS` in `src/data/home.ts`

Replace or extend the existing three-card `HOME_ANSWERS` array with four focused cards (breaking the three-card default and covering `"startup bali"`, disambiguation, cost/free policy, and events):

```ts
// Proposed replacement for HOME_ANSWERS (needs Josh's yes; do not apply until PR #69 overlap is cleared).
export const HOME_ANSWERS: {
  question: string;
  answer: string;
  href?: string;
  linkLabel?: string;
}[] = [
  {
    question: "What is the Bali startup scene built around?",
    answer:
      "Founders, engineers, operators, investors and remote builders meet in Canggu through Bali Startup & Tech Community (BSTC). It has 2,850+ members on Meetup from 100+ countries (28 Nov 2026).",
    href: "/community",
    linkLabel: "Explore the community",
  },
  {
    question: "Where do startup founders meet in Bali?",
    answer:
      "Bali Startup & Tech Community (BSTC) gathers in Canggu for How I AI builder nights at Seoul Soul Project and monthly networking drinks and dinner at Yema Kitchen. There are no BSTC nights in January 2027; the next confirmed How I AI night is Wednesday 3 February 2027 (18:00 to 21:00 WITA), and the next confirmed dinner is Thursday 11 February 2027 (18:30 to 22:00 WITA).",
    href: "/events",
    linkLabel: "See upcoming events",
  },
  {
    question: "Is Bali Startup & Tech Community (BSTC) free?",
    answer:
      "Yes. Joining Bali Startup & Tech Community (BSTC) and attending every BSTC event are free. You order and pay for your own food and drinks at the venue. BSTC here is the founder and tech community in Canggu, Bali, not BSTC Training in Batam or the Indian teaching certificate.",
    href: "/faq#is-bstc-free",
    linkLabel: "Read the free-membership FAQ",
  },
  {
    question: "How do I join Bali Startup & Tech Community?",
    answer:
      "Sign up free at balistartupandtech.com/join to get the member chat link after signup. Then pick a Canggu event on the calendar and turn up ready to talk about what you are building.",
    href: "/join?src=home-answers-join",
    linkLabel: "Join at balistartupandtech.com/join",
  },
];
```

## Optional hero/intro entity sentence (`ENTITY` in `src/data/home.ts`)

Keep the existing H1 (`"Home ground in Bali. Members everywhere."`) and regional title (`SITE.tagline`) unchanged as previously decided by Josh. Optional single-line tightening for `ENTITY.text` to spell out the founder-meeting intent without adding any unapproved claim:

> `Bali Startup & Tech Community (BSTC) is a free startup and tech community in Canggu, Bali, with 2,850+ members on Meetup from 100+ countries (28 Nov 2026). Joining and every event are free. Join at`

Note: the current `ENTITY.text` in `src/data/home.ts:10` includes `"Southeast Asia's largest tech community"` (confirmed by Lachlan on 28 Oct 2026). Decide whether to keep that phrase or use the shorter sentence above; do not silently remove it.

## Layout note if expanding `HOME_ANSWERS` to four cards

In `src/app/season.css`, `.gl-answer-grid` currently uses:
`grid-template-columns: repeat(3, minmax(0, 1fr));`
If four cards are approved, update desktop to `repeat(2, minmax(0, 1fr))` (clean 2x2 grid) or `repeat(4, minmax(0, 1fr))` with `@media (max-width: 1080px) { grid-template-columns: repeat(2, minmax(0, 1fr)); }` so no orphan fourth card wraps alone.

## `"startup di bali"` decision (for Josh)

`"startup di bali"` is an Indonesian search query ranking position 11 (volume 0, Ahrefs 30 December 2026). Adding unnatural Indonesian phrases to an English home page hurts readability and tone. Recommendation: leave the English home page in English, and ask Josh whether a dedicated Indonesian guide page (`/id/` or a bilingual blog post) is ever wanted later.

## Verification notes

- All dates verified against `content/events/how-i-ai-edition-29.md` (`2027-02-03`), `content/events/networking-drinks-dinner-canggu-42.md` (`2027-02-11`), and `src/lib/january-pause.ts`.
- Member figure matches `src/lib/constants.ts` (`MEMBERS_PLUS = "2,850+"`, `STATS.countries = 100`, `MEETUP_CHECKED = "28 Nov 2026"`).
- Venues verified against `content/events/how-i-ai-edition-29.md` (Seoul Soul Project, Canggu) and `content/events/networking-drinks-dinner-canggu-42.md` (Yema Kitchen, Canggu).
- Disambiguation line matches `src/app/faq/page.tsx:128-131` (existing approved wording on `origin/main`).
- Friction to watch: the four-card answer grid adds roughly 180px of vertical height on mobile before the scoreboard, so Josh should approve the card count versus staying at three cards.

## Consistent current-events and disambiguation link set (round 4 / v7, Needs Josh's yes)

To keep Q17 (`"Is BSTC free?"`) and current-events routing identical across `HOME_ANSWERS` and `HOMEPAGE_FAQS` (and aligned word-for-word with PR #151, without touching PR #159's sponsor band, PR #69, or PR #147):

- **Exact disambiguation sentence**: `"BSTC here is the founder and tech community in Canggu, Bali, not BSTC Training in Batam or the Indian teaching certificate."`
- **How I AI**: link `/how-i-build-with-ai` and `/events/how-i-ai-edition-29` (`Wednesday 3 February 2027`, `18:00 to 21:00 WITA`, Seoul Soul Project, Canggu).
- **Drinks & Dinner**: link `/drinks-and-dinner` and `/events/networking-drinks-dinner-canggu-42` (`Thursday 11 February 2027`, `18:30 to 22:00 WITA`, Yema Kitchen, Canggu).
- **All upcoming events**: link `/events`.
- **Investor events (Q14)**: link `/blog/investor-events-in-bali` and `/faq#meet-investors-bali`.
- **2027 founder networking**: link `/blog/founder-networking-bali-2027`.
- **Free-membership owner FAQ (Q17)**: link `/faq#is-bstc-free` from `HOME_ANSWERS` card 3 (keeping `<a href="/join?src=home-answers-join">` in card 4 and `HOMEPAGE_FAQS` join links).

Note: `Vercel` preview deployment `dpl_4p8W9MzEkaQfwqvkoTgBM8rAcqky` on the previous doc-only commit (`7932490`) failed after ~19.6 minutes with no GitHub error detail while `Risk tier` passed. Recheck Vercel after this push.
