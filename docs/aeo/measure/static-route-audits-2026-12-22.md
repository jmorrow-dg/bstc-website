# Static route QA, 22 December 2026

The source tests run without installing dependencies or starting the site:

```sh
node --test scripts/health/*.test.mjs
```

They cover canonical metadata on every `src/app/**/page.tsx` route template,
retired member figures in page sources and all blog Markdown, and `/join`
attribution on the home, events, community, blog index, every blog article,
and the shared navigation and footer. Existing source tags are accepted only
at their current shared or page-specific placement. New links require a page
and position tag. The source checks report known failures owned by other
lanes; they do not change visitor copy or attribution.

The HTML audit verifies what each captured route actually emits: one absolute
canonical on `https://www.balistartupandtech.com`, valid `BreadcrumbList`
positions and URLs, no duplicate lists, zero retired member figures in visible
text, metadata and JSON-LD, and valid
`?src=<page>-<position>` tags for `/join` CTAs on the four requested route
families. It also requires a saved sitemap and reports any sitemap route absent
from the capture. The `/join` rewrite and redirects are outside this HTML
audit. Duplicate `/how-i-build-with-ai/<slug>` pages may be included with
`canonicalRoute` set to their `/events/<slug>` URL.

Capture manifest example, with paths relative to the manifest file:

```json
{
  "sitemapFile": "sitemap.xml",
  "routes": [
    { "route": "/", "file": "html/home.html" },
    { "route": "/events", "file": "html/events.html" },
    { "route": "/community", "file": "html/community.html" },
    { "route": "/blog/example", "file": "html/blog-example.html" }
  ]
}
```

Run `node scripts/health/audit-captured-html.mjs /path/to/manifest.json` after
capturing every sitemap route at the same head. Captures and sitemap files are
evidence outside the repository. This run did not capture HTML because the
machine's swap usage required static-only work. Source checks cannot establish
rendered output; the capture audit remains a release check.

## Source audit triage for the file owners

The first #117 source check called five existing `/join` tags invalid because
it applied the new page-position rule to links already in the site. No tag was
missing, and changing these would disrupt existing attribution. The audit now
accepts only these specific existing tags at their existing placement:

| Owner | Source line at this head | Existing tag | Action |
| --- | --- | --- | --- |
| Lane 2 | `src/app/community/page.tsx:421` | `community` | Keep the existing tag; use `community-<position>` on a new link. |
| Lane 2 | `src/app/blog/[slug]/page.tsx:320` | `blog-${p.slug}` | Keep the existing article tag; use a position suffix on a new article link. |
| Lane 5 | `src/components/layout/Navbar.tsx:65,101` | `nav`, `nav-mobile` | Keep both established navigation tags. |
| Lane 5 | `src/components/layout/Footer.tsx:30` | `footer` | Keep the established footer tag. |

The remaining source failure is retired member copy. The lines below are from
main at `bc0bee7193524ff241eda4accf9b45d1794758a8`, which is an ancestor
of this PR. Recheck each owner's current draft before making a visible-copy
correction. The only figure allowed in new work is "2,850+ members on Meetup
from 100+ countries (28 Nov 2026)". Josh's typed SHIP is needed before any
copy or claims change merges.

| Owner | Exact source lines flagged by the static audit | Coordination |
| --- | --- | --- |
| Lane 2 | `src/app/faq/page.tsx:35,124` (1,200) | Review against #80 and any FAQ source updates. |
| Unowned, integrator and Josh | `src/app/sponsors/page.tsx:100,272` (1,200) | Measure only in lane 5; assign the page owner before editing. |
| Lane 3 | `content/blog/ai-tools-founders-2026.md:107`; `bali-tech-ecosystem-2026-guide.md:93`; `bali-vs-jakarta-for-founders-2026.md:188`; `best-tech-events-bali.md:113`; `digital-nomad-community-bali.md:36`; `ecommerce-business-from-bali.md:143`; `find-technical-cofounder-bali.md:50`; `founder-spotlight-building-from-bali.md:104`; `how-to-network-at-tech-events.md:123`; `new-to-bali-first-week-checklist.md:175`; `rise-of-ai-agencies-bali.md:53`; `running-an-agency-from-bali.md:135`; `singapore-vcs-guide-southeast-asia-founders-2026.md:158`; `state-of-ai-southeast-asia-2026.md:139`; `why-bali-for-startups.md:135` (2,700) | Coordinate #39 with #51, #71 and #102 before integration. Paths in this row are under `content/blog/`. |
| Lane 3 | `content/blog/tech-communities-in-bali.md:13,55,144` (2,700, 1,200 and 3,900 on each line); `content/blog/what-is-bstc.md:7,10,15` (2,700) | These owner pages overlap #39 and #102; recheck the combined head. |

These are source flags, not a fresh live HTML observation. The page sources do
not include runtime counters; the homepage's observed counters remain a
separate Josh decision in the lane handoff.

PR #110 attempts to add the missing final breadcrumb URL on
`/drinks-and-dinner`. At its head, `src/app/drinks-and-dinner/page.tsx:94`
passes `currentUrl` to `Breadcrumbs`, but the component on main accepts only
`items` and omits the final item's URL. Draft #42 adds that prop to the
component, so #110 depends on #42 and fails type checking alone against main.
The integrator should combine them under lane 2 ownership, check the final
URL, and ensure the page emits exactly one `BreadcrumbList`. Adding a second
page-level breadcrumb script would create a duplicate. Keep #110's branch
separate. PR #29, footer newsletter capture, is a P1 readiness item for the
integrator and Josh.
