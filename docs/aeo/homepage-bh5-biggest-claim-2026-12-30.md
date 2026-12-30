# Inventory of the "biggest startup community in Bali" claim (BH-5), 30 December 2026

> **Inventory only. Nothing was removed, edited or repeated in page copy.** Removing or keeping this wording is Josh's decision.

Lane: 3 - HOME PAGE (`4-HOME-PAGE`). Set: `2026-12-30-bstc-v4-10h`.
Base commit: `origin/main` at `7c8aca49f3885be5520779a8eed0e42819359cec`.

## Occurrences in lane-4 owned files

| File | Line | Role | Exact text (verbatim quote for inventory) |
| --- | --- | --- | --- |
| `src/app/page.tsx` | 70 | `HOMEPAGE_FAQS[0].question` (visible FAQ + `FAQPage` JSON-LD) | `question: "What is the biggest startup community in Bali?",` |
| `src/app/page.tsx` | 72 | `HOMEPAGE_FAQS[0].answer` (visible FAQ + `FAQPage` JSON-LD) | `` `Bali Startup & Tech Community (BSTC) is the biggest startup community in Bali. It has ${MEMBER_FIGURE}. ...` `` |
| `src/app/page.tsx` | 263 | Hero second lede paragraph (visible above the fold) | `<strong>BSTC is the biggest startup community in Bali.</strong>{" "}` |

Related identifier in `src/app/page.tsx` (not visible text, attribution tag only):

| File | Line | Role | Exact text |
| --- | --- | --- | --- |
| `src/app/page.tsx` | 267 | Join link attribution tag inside hero second lede | `<a className="gl-link" href="/join?src=home-biggest">join the community</a>.` |

## Test assertions coupled to this wording

If Josh decides to remove or reword the lines above, these test assertions must be updated in the same PR so `npm test` stays green:

| File | Line | Assertion |
| --- | --- | --- |
| `tests/aeo-homepage-schema.test.mjs` | 31 | `assert.match(home, /What is the biggest startup community in Bali\?/);` |
| `tests/aeo-homepage-schema.test.mjs` | 35 | `assert.match(home, /<a className="gl-link" href="\/join\?src=home-biggest">/);` |

## Cross-lane occurrences (read only; for Lane 3 and Josh)

| File | Line | Note |
| --- | --- | --- |
| `content/blog/tech-communities-in-bali.md` | 18 | Frontmatter FAQ question string (owned by Lane 3) |
| `content/blog/tech-communities-in-bali.md` | 156 | Markdown `###` heading (owned by Lane 3) |

## Separate superlative claims noted for completeness (not the same phrase)

These use `"Southeast Asia's largest"` rather than `"biggest startup community in Bali"` and were previously marked confirmed by Lachlan (28 Oct 2026) in source comments:

| File | Line | Note |
| --- | --- | --- |
| `src/app/page.tsx` | 57 | Code comment only |
| `src/data/home.ts` | 10 | `ENTITY.text`: `"Southeast Asia's largest tech community"` |
| `src/lib/constants.ts` | 29, 33 | `SITE.tagline` and `SITE.description` (owned by Lane 2) |

Non-claim occurrences in lane-4 files excluded from the table above:
- `src/app/page.tsx:406`: code comment `{/* Inside the nights: real photos, the biggest rooms first (30 Nov 2026) */}`.

## Decision options for Josh

1. **Remove the superlative claim** from `src/app/page.tsx:70,72,263`, replace the hero line and FAQ answer with the factual approved member figure (`"2,850+ members on Meetup from 100+ countries (28 Nov 2026)"`), and update `tests/aeo-homepage-schema.test.mjs:31,35` (plus decide whether to keep or rename `src=home-biggest`).
2. **Keep the claim** as-is because it mirrors the tracked question Q01, and add a source note confirming how it is substantiated.

No source code was changed on this branch. Open PR #69 also overlaps `src/app/page.tsx` and `src/data/home.ts`.
