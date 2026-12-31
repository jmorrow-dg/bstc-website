# Home page FAQ parity audit against `/faq` (stretch), 30 December 2026

Lane: 3 - HOME PAGE (`4-HOME-PAGE`). Set: `2026-12-30-bstc-v4-10h`.
Base commit: `origin/main` at `7c8aca49f3885be5520779a8eed0e42819359cec`.
Mode: static comparison only. Neither `src/app/page.tsx` (PR #69 overlap) nor `src/app/faq/page.tsx` (Lane 2 ownership) was edited.

## Summary

`HOMEPAGE_FAQS` (`src/app/page.tsx:64-138`) has **11** questions rendered visibly and passed to `getFAQSchema()`.
`FAQ_SECTIONS` (`src/app/faq/page.tsx:86-311`) has **28** questions across 7 sections.

Six overlapping question pairs diverge in wording, figures, series naming, or format count:

| Topic | Home (`src/app/page.tsx`) | `/faq` (`src/app/faq/page.tsx`) | Recommended alignment |
| --- | --- | --- | --- |
| What is BSTC? | Approved figure `"2,850+ members on Meetup from 100+ countries (28 Nov 2026)"`; says `"free community"`. | Says `"largest founder-led tech community in Bali and Southeast Asia"`, adds a separate dated WhatsApp member count (`src/app/faq/page.tsx:126`), omits `"100+ countries"`. | Lane 2 to align `/faq` to the sole approved member figure (`"2,850+ members on Meetup from 100+ countries (28 Nov 2026)"`) and remove the separate WhatsApp count unless Josh re-approves it. |
| Free policy (Q17) | Question: `"Is BSTC free to join?"`. Says `"member chat link"` (no Telegram mention). No acronym disambiguation. | Question: `"Is BSTC free?"` (exact Q17 match). Separate disambiguation FAQ exists at `L128`. | Rename home question to `"Is BSTC free?"` (or `"Is Bali Startup & Tech Community (BSTC) free?"`) and include the one-line disambiguation sentence inside the answer to fix Q17 collisions. |
| How to join (Q16) | Question: `"How do I join BSTC?"` (acronym only). Says `"member chat link"`. | Question: `"How do I join Bali Startup & Tech Community?"` (spelled out). Explicitly names `"Telegram member chat"`. | Spell out `"Bali Startup & Tech Community (BSTC)"` on home and align `"Telegram member chat"` wording once Josh confirms. |
| Event formats | Lists **two** formats (`"How I AI builder nights and networking drinks and dinner"`). | Lists **four** formats (`"Networking Night"`, `"How I Build with AI"`, `"Founder Dinners"`, `"Builder Sessions"`). | Confirm with Josh whether `"Builder Sessions"` and separate `"Founder Dinners"` still run; keep home at two confirmed series until confirmed. |
| Series naming | Uses `"How I AI"`. | Uses `"How I Build with AI"`. | Standardise to `"How I AI"` (matching current event pages and `/how-i-build-with-ai` H1) with `"How I Build with AI"` only if kept as an alias. |
| Where BSTC operates | `"Canggu, Bali, Indonesia."` | Lists `"Canggu, Ubud, Sanur, and Uluwatu"` plus specific venues (`Seoul Soul Project`, `Yema Kitchen`) and `"2nd Thursday of every month"`. | Home should name Seoul Soul Project and Yema Kitchen as the confirmed Canggu venues. Lane 2 to verify whether Ubud, Sanur and Uluwatu should stay on `/faq` given no upcoming event files list those areas. |

## High-value `/faq` topics absent from `HOMEPAGE_FAQS`

- **Entity disambiguation** (`faq/page.tsx:128`): Batam training / Indian teaching certificate clarification. Folding this into the home `"Is BSTC free?"` answer helps Q17 without adding an extra card.
- **Founder event venues** (`faq/page.tsx:93`, Q11) and **Meeting investors and VCs** (`faq/page.tsx:109`, Q14): keep the full answers on `/faq`, and surface concise links from home (`HOME_GUIDE_LINKS`, see BH-4).

## Cross-lane requests

- **Lane 2 (`src/app/faq/page.tsx`)**: align `"What is BSTC?"` member figure wording with the approved ruling (`"2,850+ members on Meetup from 100+ countries (28 Nov 2026)"`), verify the 4-format claim and non-Canggu location list, and check `"How I Build with AI"` vs `"How I AI"` naming consistency.
- **Lane 4 (`src/app/page.tsx`, after PR #69 clears and Josh says yes)**: adopt Q16/Q17 spelled-out question wording, add the one-line disambiguation inside the free-policy answer, and name the two Canggu venues.
