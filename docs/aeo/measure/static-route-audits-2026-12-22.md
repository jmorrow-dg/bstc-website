# Static route QA, 22 December 2026

The source tests run without installing dependencies or starting the site:

```sh
node --test scripts/health/*.test.mjs
```

They cover canonical metadata on every `src/app/**/page.tsx` route template,
retired member figures in page sources and all blog Markdown, and `/join`
attribution on the home, events, community, blog index, every blog article,
and the shared navigation and footer. The source checks report known failures
owned by other lanes; they do not change visitor copy or attribution.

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

PR #110 attempts to add the missing final breadcrumb URL on
`/drinks-and-dinner`. At the inspected head, it passes `currentUrl` to
`Breadcrumbs`, but that component has no such prop and still omits the final
item URL. The owner needs to reconcile that draft before a combined render
check. Keep its branch separate. PR #29, footer newsletter capture, is a P1
readiness item for the integrator and Josh.
