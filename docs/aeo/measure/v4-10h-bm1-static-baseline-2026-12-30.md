# BM-1 static site health baseline, 30 December 2026

Source: `origin/main` at `7c8aca49f3885be5520779a8eed0e42819359cec`. This is a source review only. It does not assert what a browser, crawler or deployed response rendered. No new paid data was collected.

## Route and metadata inventory

| Route group | Source | Static finding |
| --- | --- | --- |
| Home | `src/app/page.tsx` | One H1 and a self canonical. Title and description inherit the root layout defaults. |
| Main static pages | `src/app/{about,blog,community,drinks-and-dinner,events,faq,how-i-build-with-ai,leadership,members,perks,podcast,privacy,resources,sponsors}/page.tsx` | Fourteen page sources. Each has an H1 and explicit route title, description and canonical, including metadata returned by `/members`. |
| Contact and sponsor application | `src/app/contact/layout.tsx`, `src/app/sponsors/apply/layout.tsx` | Their client pages have H1s; titles, descriptions and self canonicals live in the segment layouts. |
| Blog and event detail | `src/app/blog/[slug]/page.tsx`, `src/app/events/[slug]/page.tsx` | Metadata uses content title, description and slug self canonical. Unknown slugs call `notFound()`. |
| How I AI detail | `src/app/how-i-build-with-ai/[slug]/page.tsx` | Valid detail pages canonicalise to their matching `/events/<slug>` page; unknown or wrong-type slugs call `notFound()`. |
| City comparison detail | `src/app/bali-vs/[city]/page.tsx` | Metadata uses each city comparison title and description with a `www.balistartupandtech.com` canonical. Unknown cities call `notFound()`. |

The root layout sets `metadataBase` from `SITE.url`, which is `https://www.balistartupandtech.com`. It deliberately has no site-wide canonical. The sitemap lists the main routes, content detail pages and city comparisons; `/members` is conditional and the proxied `/join` is excluded. Route inventory covers 17 top-level page sources and four dynamic detail sources. It excludes API, feed and metadata routes.

## Internal link and heading checks

- `NAV_LINKS` points to `/events`, `/drinks-and-dinner`, `/how-i-build-with-ai`, `/#members`, `/perks`, `/podcast`, `/community`, `/sponsors` and `/blog`. The home source has `id="members"`; all other destinations have page sources.
- The mobile menu adds `/about` and `/faq`. The footer also exposes `/events`, `/community`, `/sponsors`, `/podcast` and `/faq`.
- The header, footer and 404 recovery links use plain anchors for `/join`, which is an external app behind a rewrite. This was checked as source wiring only.
- Each of the 17 top-level page sources contains at least one H1. Source inspection does not prove that every runtime branch renders exactly one H1. The contact and sponsor application pages have separate success and normal branches.
- The home page links to `/events`, `/community`, `/sponsors` and `/faq` in its body. Blog and dynamic event links depend on content and runtime data.

## Follow-up for owning lanes and CI

- Home page title and description are inherited. The home lane can assess whether explicit copy would better address the measured `startup bali` and `startup di bali` queries. Any visible copy change needs Josh's yes.
- Schema and page owners should verify canonical and metadata output in CI or a lower-memory environment, especially dynamic pages and runtime branches. Source inspection alone cannot verify rendered HTML, status codes or indexability.
- PR #117 already changes `docs/aeo/measure` files, including its own static audit and 30 December baseline. This phase uses a distinct filename and does not edit #117's files.
