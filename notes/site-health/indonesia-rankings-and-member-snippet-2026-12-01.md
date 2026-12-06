# Why Indonesia rankings lag Meetup, and why 2,700+ is still cited

Draft briefing, 1 Dec 2026. Not an email. Not for sending. Not a change to the site.

Approved member figure, unchanged by this note: 2,850+ members on Meetup from 100+ countries, from a count of 2,858 read on 28 Nov 2026.

## What the two sources say

Ahrefs Site Explorer on 1 Dec 2026 (target `balistartupandtech.com`, mode subdomains) reports 0 organic keywords and 0 organic traffic worldwide. That zero includes Indonesia, the United States, Australia, and the www prefix.

DataForSEO Labs the same day, all locations, finds only two keywords. Neither is in Indonesia. Combined estimated traffic value is 12.47.

Ahrefs keyword coverage is incomplete, so the zero is not proof the official site has no rankings anywhere. Both sources still show no Indonesia keywords in the local set they measured.

Full link counts, spam patterns and the question for Josh are in `notes/site-health/backlink-profile-2026-12-01.md`.

## Why the official site lags Meetup for Indonesia

Meetup.com is Domain Rating 92 in that export. Luma.com is Domain Rating 91. The official site is Domain Rating 11 on 1 Dec 2026. It was 8 on 1 Nov 2026, 5 from August to October 2026, and 0 as late as 1 June 2026. The domain's ranking history is short.

Those two high-DR domains barely pass equity in the Ahrefs export. Meetup has 2 dofollow links. Luma has 0. The dofollow mass sits elsewhere: `remotebuilders.io` (DR 6) accounts for 2,325 of 4,399 live links, all dofollow. From 1 Nov to 1 Dec, live links rose by 871 while referring domains rose by 2. A not-spam query returned 14 domains. A spam query hit a 100-row cap, so at least 100 of 918 live referring domains are marked spam.

The pages Google can read on the official site are in English. `src/app/layout.tsx` sets `html lang="en"`. WebSite schema sets `inLanguage` to `en` (`src/lib/schema.ts`). Open Graph locale is `en_US`. A repo search found no `hreflang` and no Bahasa Indonesia route. Meetup's group is the Canggu listing, on a domain Google has ranked for years, and it is where the events and the member count already live.

The apex URL 307-redirects to www. That redirect is correct: HTTP 307 on 1 Dec 2026, location `https://www.balistartupandtech.com/`. Ahrefs still splits the links around it (2,045 links from 907 domains on the apex, with an empty title because the 307 returns no HTML title; 1,975 links from 706 domains on the www homepage). Event URLs and join-parameter URLs hold the rest.

## Why a citation can still say 2,700+

The live homepage meta description and Open Graph description, fetched 1 Dec 2026, already say "2,850+ members (Meetup, 28 Nov 2026)". That string is `SITE.description` in `src/lib/constants.ts`, updated in commit `31ddfc1` on 28 Nov 2026.

The same homepage still publishes an older sentence in the visible FAQ and in FAQPage schema. The first answer says the community "connects 2,700+ funded founders, ex-FAANG engineers, VCs, and operators from 100+ countries". On 1 Dec 2026 the live homepage HTML contained `2,700` four times, in that FAQ block (`src/app/page.tsx`). Google often lifts FAQ schema into snippets, so a snippet can quote 2,700+ after the meta description has moved to 2,850+.

The phrase in that FAQ is "2,700+ funded founders". The approved public figure is "2,850+ members". They are different sentences. This note does not treat the funded-founders wording as a current count.

Older URLs still carry the 25 Oct 2026 wording. Live on 1 Dec 2026:

- `/blog/what-is-bstc` meta description: "2,700+ members on Meetup (25 Oct 2026)". The HTML contained `2,700` twelve times and `2,850` six times.
- `/blog/tech-communities-in-bali` contained `2,700` six times and `2,850` six times.
- A web search the same day still returned those two URLs, and a past Meetup event description that repeats 2,700+.
- `/sponsors` had already moved. Its meta description said 2,850+ Meetup members (28 Nov 2026), and the HTML contained `2,700` zero times.
- `/faq` contained `2,700` zero times and `2,850` sixteen times.

In the repo on `main` at `9c1ce78`, these posts still include a 2,700+ line dated to the 25 Oct 2026 Meetup read. They were left unchanged:

- `content/blog/ai-tools-founders-2026.md`
- `content/blog/bali-tech-ecosystem-2026-guide.md`
- `content/blog/bali-vs-jakarta-for-founders-2026.md`
- `content/blog/best-tech-events-bali.md`
- `content/blog/digital-nomad-community-bali.md`
- `content/blog/ecommerce-business-from-bali.md`
- `content/blog/find-technical-cofounder-bali.md`
- `content/blog/founder-spotlight-building-from-bali.md`
- `content/blog/how-to-network-at-tech-events.md`
- `content/blog/new-to-bali-first-week-checklist.md`
- `content/blog/rise-of-ai-agencies-bali.md`
- `content/blog/running-an-agency-from-bali.md`
- `content/blog/singapore-vcs-guide-southeast-asia-founders-2026.md`
- `content/blog/state-of-ai-southeast-asia-2026.md`
- `content/blog/tech-communities-in-bali.md`
- `content/blog/what-is-bstc.md`
- `content/blog/why-bali-for-startups.md`

From the 28 Nov meta update to the 1 Dec check is a short recrawl window. Snippets can keep the FAQ sentence and the October blog sentences while the homepage meta already says 2,850+.

## Left with other open work

Homepage copy, the homepage FAQ, Event schema pointed at Edition 22, and `/llms-full.txt` are with another agent. This note does not edit them. Live check, 1 Dec 2026: `/llms-full.txt` returned HTTP 404.

Pull request #80 (draft) owns `src/app/about/page.tsx`, `src/app/faq/page.tsx`, `public/llms.txt`, and `content/blog/where-to-pitch-and-meet-investors-in-bali.md`. Not edited here. The about page on `main` still has an older 2025 milestone line ("2,500+ members"); that line is inside #80's diff.
