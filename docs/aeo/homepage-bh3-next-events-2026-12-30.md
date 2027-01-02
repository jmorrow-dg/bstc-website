# Next events verification (BH-3), 30 December 2026

Lane: 3 - HOME PAGE (`4-HOME-PAGE`). Set: `2026-12-30-bstc-v4-10h`.
Base commit: `origin/main` at `7c8aca49f3885be5520779a8eed0e42819359cec`.

## Overlap check

Open PR #69 touches `src/app/page.tsx`, `src/data/home.ts`, and `src/app/season.css`, so those files were inspected and not edited. `tests/home-board.test.mjs` has no overlap with any open PR; a regression assertion for 30 December 2026 and January 2027 was added there and executed.

## How every next-event surface on the home page works

All upcoming dates on `src/app/page.tsx` derive dynamically from `content/events/*.md` via `getUpcomingEvents(allEvents, now)` using Bali time (WITA, `Asia/Makassar`):

| Home surface | Source (`src/app/page.tsx`) | Result on 30 Dec 2026 |
| --- | --- | --- |
| Hero How I AI note | `januaryPauseReturn` (L214-216, L270-284) | `How I AI is paused in January 2027. The next confirmed builder night is Edition 29 on Wednesday 3 February 2027 at Seoul Soul Project in Canggu.` |
| Next fixture strip | `next = fixtures[0]` (L314-322) | `How I AI, edition 29.` / Wednesday 3 February 2027 |
| Scoreboard (`Next How I AI builder night`) | `nextHowIAI?.shortDate` (L382-383) | `Wed 3 Feb` |
| Scoreboard (`Next networking drinks and dinner`) | `nextDinner?.shortDate` (L386-387) | `Thu 11 Feb` |
| Fixture board (`#fixtures`, up to 4 rows) | `fixtures = upcomingFixtures.slice(0, 4)` (L211, L508-515) | 1. `how-i-ai-edition-29` (3 Feb 2027), 2. `how-i-ai-edition-30` (10 Feb 2027), 3. `networking-drinks-dinner-canggu-42` (11 Feb 2027), 4. `how-i-ai-edition-31` (17 Feb 2027) |
| Home ground room card A | `nextHowIAI?.shortDate` (L555) | `3 Feb` |
| Home ground room card B | `nextDinner?.shortDate` (L568) | `11 Feb` |
| January pause banner above board | `showJanuaryPauseNote(now)` from `src/lib/january-pause.ts` (L218, L507) | Exact approved `JANUARY_PAUSE_NOTE` string |

## Event file check (`content/events/` on `origin/main`)

- **January 2027 event files**: zero. Cancelled January nights were removed previously in #113.
- **Next How I AI**: `content/events/how-i-ai-edition-29.md` (`2027-02-03`, `18:00` to `21:00` WITA, Seoul Soul Project, Canggu).
- **Next Drinks & Dinner**: `content/events/networking-drinks-dinner-canggu-42.md` (`2027-02-11`, `18:30` to `22:00` WITA, Yema Kitchen, Canggu).
- **Subsequent listed dates**: How I AI Editions 30 to 37 (10 Feb to 31 Mar 2027) and Dinners #43 to #50 (11 Mar to 14 Oct 2027).

## Discrepancy flagged for Josh

`src/lib/january-pause.ts:4` notes: `"No How I AI edition number: the pause note stays unnumbered."`
`JANUARY_PAUSE_NOTE` follows that rule. However, `src/app/page.tsx:273` writes `"Edition 29 on {januaryPauseReturn}"` inside the hero How I AI note. When PR #69 overlap clears, confirm whether Josh wants the hero line to keep `"Edition 29"` or drop the edition number to match `JANUARY_PAUSE_NOTE`.

## Checks run

- `node --test tests/home-board.test.mjs`: passed, including the new 30 Dec 2026 and January 2027 guard test.
- Exact-head build, dev server, browser and Playwright runs: not run (high Mac swap).
