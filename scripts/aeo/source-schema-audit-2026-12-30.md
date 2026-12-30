# BSTC source schema audit, 30 December 2026

Static inspection of `origin/main` at `7c8aca49f3885be5520779a8eed0e42819359cec`.
Rendered HTML and rich result eligibility still need CI or a separate render check.

| Route | Route schema in source | Breadcrumb in source | Finding |
| --- | --- | --- | --- |
| `/` | FAQPage | No | Organization and WebSite come from the root layout. |
| `/community` | FAQPage | Yes | The free membership answer is visible and in the shared FAQ data. The metadata description uses the acronym without expanding it. |
| `/events` | ItemList with Event nodes, FAQPage | Yes | Upcoming nodes come from dated event files. |
| `/blog` | ItemList | Yes | Article schema is on each blog detail route. |
| `/faq` | FAQPage | No | Existing PR #80 edits this file. |
| `/about` | None | No | Existing PR #80 edits this file. |
| `/how-i-build-with-ai` | EventSeries, Event, ItemList, FAQPage | Yes | The next Event is repeated in the series, standalone Event and ItemList, with the same `@id`. |
| `/events/[slug]` | Event when enabled in frontmatter | Yes | The event date and time come from its event file. |
| `/blog/[slug]` | Article, optional FAQPage | Yes | An explicit BreadcrumbList replaces the component's schema. |

The root layout emits one Organization and one WebSite node on every route. The repeated Event nodes on the How I AI hub share identity, but add redundant JSON-LD. No second BreadcrumbList was found by source inspection on the routes checked.

The next dated How I AI file is `content/events/how-i-ai-edition-29.md`, 3 February 2027. No event file dated January 2027 was found. Several elapsed 2026 event files retain `status: upcoming`, but `getEventState` derives past display from the Bali date and `canRsvpToEvent` prevents old ticket offers. `EventScheduled` is used for completed events in JSON-LD, which describes their scheduled status rather than claiming that they are future events.

Open PR #51 edits the Event schema helper, event routes, sitemap, robots and the existing JSON-LD checker. PR #80 edits `/faq`, `/about` and `llms.txt`. PR #69 also edits `llms.txt`; PR #114 edits the root layout. Those files are left for their PR owners or integrator. This audit makes no claim about rendered output.
