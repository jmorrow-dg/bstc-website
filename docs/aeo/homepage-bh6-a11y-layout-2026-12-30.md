# Accessibility and layout code review (BH-6), 30 December 2026

Lane: 3 - HOME PAGE (`4-HOME-PAGE`). Set: `2026-12-30-bstc-v4-10h`.
Base commit: `origin/main` at `7c8aca49f3885be5520779a8eed0e42819359cec`.
Mode: static code review only. High Mac swap prevented builds, dev servers, browser rendering and Playwright tests.

## Change shipped on this branch (unblocked file)

`src/components/ui/AnimatedCounter.tsx` (zero open PR overlaps):
- Respects `useReducedMotion()` from `framer-motion` (skips the y-slide animation and count-up timer).
- Guards `value <= 0` so `(duration * 1000) / end` cannot divide by zero into `Infinity`.
- Renders `value.toLocaleString()` before scroll-in rather than `"0"`, so crawlers, no-JS visitors, and screen readers see the real figure.
- Note: `AnimatedCounter` has zero imports inside `src/` today (dead code flagged for Josh, not deleted).

## Findings in PR #69-overlapping files (not edited here)

Apply these after PR #69 (`site/perks-18-status-labels`) is resolved:

| Severity | File and line | Issue | Recommended fix |
| --- | --- | --- | --- |
| Medium | `src/app/page.tsx:890` | `<h2 id="signal-title" className="gl-signal-title">` sits inside `<section id="blog">`, which already has `<h2 id="blog-title">`. It flattens the section outline. | Change to `<h3 id="signal-title" className="gl-signal-title">` (`.gl-signal-title` font size comes from CSS, so visual layout is unchanged). |
| Low | `src/app/season.css:28` | `.gl-vh` relies on deprecated `clip: rect(0 0 0 0)`. | Add `clip-path: inset(50%);` alongside `clip` for modern browser compliance. |
| Low | `src/app/season.css:326` (verify in browser) | On viewports `<= 760px`, `.gl-hero-ctas { padding-left: 80px; }` clears the fixed bottom-left chat button, leaving only ~208px width at 320px (`320 - 32 gut - 80`). | Verify button wrapping and tap spacing at 320px and 375px once browser checks are safe again. |
| Low | `src/app/page.tsx:158` | `<span className="gl-fx-flag">Next up</span>` renders in the DOM for every fixture row and relies on CSS `display: none` to hide on non-first rows. | Render conditionally: `{isNext && <span className="gl-fx-flag">Next up</span>}`. |
| Info | `src/app/page.tsx:417` | Uses Tailwind `sr-only` inside a `gl-` markup block that otherwise uses `gl-vh`. | Optional consistency change; both work with screen readers. |
| Info | `src/app/page.tsx:803` vs `1058` | External perk `Apply` links use `rel="noopener"`, while Meetup link uses `rel="noopener noreferrer"`. | Intentional if referrer attribution matters for perk applications; document if keeping both. |

## Files reviewed with no defect found

- **`src/components/season/LiveClock.tsx`**:
  - Does not attach `aria-live`, preventing screen-reader announcements every 15 seconds.
  - Initializes `now` to `null` until mount, avoiding React hydration mismatch errors between server HTML and client clock.
  - Wraps `Intl.DateTimeFormat` and `resolvedOptions()` in `try/catch` for older environments.
- **`src/app/globals.css`**:
  - Clear `:focus-visible` rule (`outline: 3px solid #13213C; outline-offset: 3px;`).
  - Global `@media (prefers-reduced-motion: reduce)` rule disables smooth scroll and clamps animations and transitions to `0.01ms`.
- **`tailwind.config.ts`**:
  - Semantic tokens map cleanly onto the Season palette.
  - `brand-grey` (`#4A5468`) on `brand-paper` (`#F4F4F1`) measures 6.91:1 contrast.
- **Image alt text (`src/app/page.tsx`)**:
  - Hero photo (`L296-301`) has descriptive alt text and `priority`.
  - Band photos (`L429-435`) pull alt text from `photo.alt`.
  - Member portraits (`L466-471`) intentionally use `alt=""` inside links whose accessible name combines `<strong>{m.name}</strong>` and the hidden profile note.

## WCAG contrast verification (Season palette)

Computed directly from hex values in `src/app/season.css` and `tailwind.config.ts`:

| Pair | Ratio | WCAG AA (4.5:1 normal text) |
| --- | --- | --- |
| `#13213C` on `#F4F4F1` (navy on paper) | 14.54:1 | Pass |
| `#13213C` on `#FFFFFF` (navy on white) | 16.02:1 | Pass |
| `#FFFFFF` on `#B5241F` (white on red) | 6.49:1 | Pass |
| `#F4F4F1` on `#B5241F` (paper on red) | 5.89:1 | Pass |
| `#7E1714` on `#FFFFFF` (red-deep on white) | 10.40:1 | Pass |
| `#7E1714` on `#F4F4F1` (red-deep on paper) | 9.44:1 | Pass |
| `#7E1714` on `#DCDAD3` (red-deep on chalk) | 7.43:1 | Pass |
| `#B5241F` on `#F4F4F1` (red on paper) | 5.89:1 | Pass |
| `#B5241F` on `#FFFFFF` (red on white) | 6.49:1 | Pass |
| `#FFFFFF` on `#13213C` (white on navy) | 16.02:1 | Pass |
| `#DCDAD3` on `#13213C` (chalk on navy) | 11.46:1 | Pass |
| `#4A5468` on `#F4F4F1` (slate on paper) | 6.91:1 | Pass |
| `#4A5468` on `#FFFFFF` (slate on white) | 7.61:1 | Pass |
| `#3F4859` on `#F4F4F1` (grey-dark on paper) | 8.35:1 | Pass |
| `#5A6274` on `#FFFFFF` (search placeholder) | 6.12:1 | Pass |
| `#FFFFFF` on `#7E1714` (white on red-deep) | 10.40:1 | Pass |
| `#13213C` on `#DCDAD3` (navy on chalk) | 11.46:1 | Pass |

Every checked pair passes WCAG AA with margin (lowest ratio is 5.89:1).

## Visual and interactive checks still required when swap drops

- Rendered 320px, 375px and 1280px screenshots (especially `.gl-hero-ctas`, `.gl-score` wrapping, `.gl-fx` board rows, and `.gl-home-clock` overlay over the hero photo).
- Keyboard focus-order walkthrough through header, skip link, hero, fixture board, member cards, perks, and FAQ.
- Exact-head `next build` and rendered JSON-LD parse check.

## Round-4 continuation (v7-cont) touch-target and 2027 test-regex findings (1 January 2027)

Checked `src/app/season.css`, `src/app/globals.css`, `src/components/season/LiveClock.tsx`, and `tests/home-credibility.test.mjs` against `origin/main` (`7c8aca4`). All `season.css` fixes wait on held PR `#69`:

| Severity | File and line | Issue | Proposed fix |
| --- | --- | --- | --- |
| Low (touch) | `src/app/season.css:121` | `.gl-guide-row a` uses `padding: 8px 12px` (~38px tall with 17px text), below 44px mobile touch target. | Add `display: inline-flex; align-items: center; min-height: 44px;`. |
| Low (touch) | `src/app/season.css:325` | `.gl-cities-vs a` uses `padding: 6px 10px; font-size: 15px;` (~35px tall), below 44px mobile touch target. | Add `display: inline-flex; align-items: center; min-height: 44px;`. |
| Low (touch) | `src/app/season.css:370` | `.gl-foot-col a` uses `padding: 5px 0; font-size: 15px;` (~31px tall), below 44px mobile touch target. | Change to `min-height: 44px; display: inline-flex; align-items: center;` (or `padding: 10px 0;`). |
| Low (2027 test) | `tests/home-credibility.test.mjs:45` | Hardcoded year regex `/^\d{1,2} [A-Z][a-z]{2} 2026$/` will fail the next time `MEET_CHECKED` is refreshed in 2027. | Update to `/^\d{1,2} [A-Z][a-z]{2} 20\d{2}$/` once local tests can run (swap below 85%). Not edited now to avoid pushing an untested test change. |

Additional static review notes:
- `src/components/season/LiveClock.tsx`: verified `offsetMinutes` handles fractional-hour zones, `Number(o.hour) % 24` guards older Safari `hourCycle: "h23"`, and `useNow()` runs one interval per mounted clock instance (acceptable; no correctness defect).
- `src/app/page.tsx` interactive elements: only `gl-initials` (`L663`) and `gl-crest` (`L1046`) use `aria-hidden="true"`, and zero `onClick`/`onKey`/`tabIndex` anti-patterns appear on non-interactive elements.
