# BM-3 recovery and retired route audit, 30 December 2026

Source: `origin/main` at `7c8aca49f3885be5520779a8eed0e42819359cec`. This is a source inspection, not a deployed status or redirect test.

## Recovery paths

- The global `src/app/not-found.tsx` has a home link, an events link, a blog link and a plain `/join?src=404-recovery` anchor. BM-3 adds `/community` as another recovery path.
- Unknown blog and event slugs call `notFound()` and have local recovery links to `/blog` and `/events`. The city comparison and How I AI detail routes also call `notFound()` on unknown slugs and fall back to the global recovery page.
- `/join` is proxied by `next.config.mjs`; it must remain a plain anchor in the 404 page to avoid Next link prefetch against the external app.
- All global 404 internal targets have page sources except `/join`, which has the explicit rewrite. Route responses and browser behaviour need CI or preview verification.

## Retired routes

`next.config.mjs` contains permanent redirects from eight older event slugs to their series hubs, five cancelled January 2027 slugs to their series hubs, the unrun hackathon slug to `/events`, and the duplicate June networking slug to its fuller event page. How I AI aliases under `/how-i-build-with-ai/<slug>` are included for the relevant retired events. None of the cancelled January slugs or retired hackathon and Edition 19 slugs has a current `content/events` file.

The config also retains temporary short links for `/new-to-bali` and `/chapters`, and temporary member sign-in aliases. Those are live navigation aids, not retired event redirects. The `/join` rewrite was not changed.

No redirect or destination was changed in this phase. The event and schema lanes own any event content or route changes. CI or a preview check should verify each retired route status, `Location` header and final destination after deploy.
