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
and position tag. A blog article may use its full slug with or without the
`blog-` prefix, followed by a position; a shortened page alias still needs
owner review to keep attribution unambiguous. Literal `src` tags longer than
60 characters fail, except for one exact inherited blog tag reported by the
test; generated tags still require the HTML audit. The source checks report known
failures owned by other lanes; they do not change visitor copy or attribution.

The HTML audit verifies what each captured route actually emits: one absolute
canonical on `https://www.balistartupandtech.com`, valid `BreadcrumbList`
positions and URLs, no duplicate lists, zero retired member figures in visible
text, metadata and JSON-LD, and valid
`?src=<page>-<position>` tags for `/join` CTAs on the four requested route
families. It rejects tags longer than 60 characters, matching the website's
session-carry limit. It also requires a saved sitemap and reports any sitemap route absent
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

23 Dec update: Josh approved default 17, so the source test now reports these
31 exact inherited findings as expected and fails on any newly introduced
finding. This is a tooling exception for this PR, not approval of the public
claims. The captured HTML audit still reports every retired figure as an
issue. The test's line-specific exceptions should be removed as owner fixes
land; line movement or a new occurrence fails and requires a fresh review.

24 Dec PM update: an additional current `2,100+ members` claim on
`/resources` was found by static source review. The detector now reports
**32** exact inherited source findings and rejects any new one. The page is
unowned; this PR changes only its detector and owner record, not visitor copy.

| Owner | Exact source lines flagged by the static audit | Coordination |
| --- | --- | --- |
| Lane 2 | `src/app/faq/page.tsx:35,124` (1,200) | Review against #80 and any FAQ source updates. |
| Lane 5, Josh approved default 18 | `src/app/sponsors/page.tsx:100,272` (1,200) | The correction is on separate draft #41, commit `1eb3896`; it has not merged into this tooling branch or main. Josh's typed SHIP remains required. |
| Unowned `/resources` | `src/app/resources/page.tsx:189` (2,100) | Current community member claim, not a dated historical milestone. Request owner and Josh claim review; do not edit this visitor page in lane 5. |
| Lane 3 | `content/blog/ai-tools-founders-2026.md:107`; `bali-tech-ecosystem-2026-guide.md:93`; `bali-vs-jakarta-for-founders-2026.md:188`; `best-tech-events-bali.md:113`; `digital-nomad-community-bali.md:36`; `ecommerce-business-from-bali.md:143`; `find-technical-cofounder-bali.md:50`; `founder-spotlight-building-from-bali.md:104`; `how-to-network-at-tech-events.md:123`; `new-to-bali-first-week-checklist.md:175`; `rise-of-ai-agencies-bali.md:53`; `running-an-agency-from-bali.md:135`; `singapore-vcs-guide-southeast-asia-founders-2026.md:158`; `state-of-ai-southeast-asia-2026.md:139`; `why-bali-for-startups.md:135` (2,700) | Coordinate #39 with #51, #71 and #102 before integration. Paths in this row are under `content/blog/`. |
| Lane 3 | `content/blog/tech-communities-in-bali.md:13,55,144` (2,700, 1,200 and 3,900 on each line); `content/blog/what-is-bstc.md:7,10,15` (2,700) | These owner pages overlap #39 and #102; recheck the combined head. |

27 Dec refresh after main `7b0ffba5708e9fcb807c622d6eb614068f1bb502`
(#126 to #129): the table above is the historical 24 Dec source snapshot.
The current source scan has 30 inherited findings. Its current app lines are
`src/app/faq/page.tsx:125` (one `1,200`),
`src/app/sponsors/page.tsx:100,357` (two `1,200`) and
`src/app/resources/page.tsx:189` (one `2,100`). The old
`find-technical-cofounder-bali.md:50` member claim is absent on main. The
other blog findings remain in their owner files; `tech-communities-in-bali.md`
now has its three multi-figure lines at 13, 55 and 144. No visitor page was
edited in this tooling branch.

The 27 Dec source test allowed the recorded number of inherited occurrences
per file and figure, independent of line number. It passed 4/4 on that head.
HTTP, JSON-LD, browser and build gates remained NOT RUN under the static-only
instruction.

28 Dec refinement: `scripts/health/inherited-figure-lines.json` records each
of the 30 inherited source lines by file and figure. The source audit now
accepts a recorded line after a line-number move but rejects a changed line,
an added occurrence or a replacement claim with the same figure. Its focused
test covers all three cases. The snapshot is an exception for tooling only;
it does not approve any public claim. Remove an entry when the page owner
fixes the corresponding claim. Current-head rendered and browser checks
remain NOT RUN under today's static-only instruction.

These are source flags, not a fresh live HTML observation. The page sources do
not include runtime counters; the homepage's observed counters remain a
separate Josh decision in the lane handoff. #102, #53 and #110 were closed
unmerged on 22 Dec; their branches are no longer owner edit targets. Lane 2
still owns the FAQ and breadcrumb helpers; lane 3 owns the listed blog files;
lane 4 owns homepage claims found only in live output. #103 remains an open
member-figure tooling draft that touches off-limits `package.json`; #29 remains
a footer capture readiness decision for the integrator and Josh.

Closed #110 had attempted to add the missing final breadcrumb URL on
`/drinks-and-dinner`, but depended on the `currentUrl` prop in open draft #42.
Its closed branch is not a release input. Lane 2 should decide whether a fresh
owner patch is needed and verify the final URL and exactly one emitted
`BreadcrumbList` after #42 is integrated.

## 23 Dec captured HTML gate

With the Mac below its 85% swap threshold and above the 10 GiB disk floor,
the built #117 worktree served 103 local sitemap routes. All 103 returned
HTTP 200 and were audited from transient HTML captures. The sitemap,
manifest, per-route hashes, aggregate findings and audit log remain at
`~/orca/evidence/bstc/site-health-2026-12-23/pr117-capture/`; raw HTML was
cleared after the audit so public member profiles were not retained in the
evidence folder. The manifest needs a fresh capture before it can be rerun.
The audit
normalises the root canonical's optional trailing slash, decodes common HTML
entities for visible FAQ comparison, and checks for forbidden rating schema.
Its current result is **FAILED**, with 248 inherited page findings: 136
breadcrumb findings (49 duplicate lists and 87 final items without a valid
URL), 81 retired member-figure instances and 31 FAQPage answers absent
word for word from visible text. The local capture had no missing sitemap
route, invalid JSON-LD, invalid join tag, non-root canonical mismatch, Review
or AggregateRating schema finding. Full output is `audit-faq-schema.log` in
that evidence folder. These are page-owner release issues, not exceptions in
the HTML audit. #41's separate sponsor correction is not in this #117 build.

Lane 2 owns the shared breadcrumb component, FAQ page and comparison
templates; lane 3 owns the flagged blog wording. Lane 4 owns the homepage
figures. The 31 FAQ mismatches include two on `/faq`, one on the digital nomad
guide and two on each of 14 city comparisons. Confirm rendered wording with
each owner after its draft is combined; no cross-lane page was changed here.

24 Dec PM static-only update: the 60-character rule is in #117 at
`a75224cdf5d8b052df7fa345421bd339f0d88f83`. Replaying that auditor
against the saved built HTML from preceding head `203fa368290b4dd9a2849aaf93e3b621450008a3`
failed with 250 findings: the same 248 owner findings plus two overlength
`/join?src=` tags on one blog route (70 and 63 characters). No new build,
server or browser check was run. The native join form is outside this repo,
so the overlength result establishes a mismatch with the website's carry
contract, not the form's final attribution behaviour. Owner draft #39 at
`848a18c` had 14 overlength literal Markdown tags across 13 articles.
At newer head `43bf747b0564be788f28a56a333faea976f113db`, all fourteen
were shortened to at most 50 characters and are unique across articles.
They satisfy the receiver and segmented-shape rules but not #117's
full-slug page-prefix rule. The current source audit therefore still needs
an agreed short-alias convention before #39 can pass it.
#42's bounded dynamic footer would fail this audit on two current article
slugs longer than its 48-character slice; one of those also produces a
double hyphen. Combining #39's 81 articles would raise that count to 14,
including five double-hyphen cases. The receiver accepts the bounded
60-character tags, but the current auditor still requires the full page
prefix. A bounded alias convention and collision check need owner and lane 5
agreement. Owner decisions and dated
heads are in the PM lane handoff and evidence folder.

The 24 Dec expanded retired-figure detector adds the `/resources` claim.
Replaying it against the same saved built HTML, with the join-length rule,
failed **251** on #117's earlier build and **248** on #41's saved build.
Each gained one `/resources` figure finding; no new build or live page read
was made. #41's site-wide retired-figure tally is now 79 instances across
61 routes under the expanded detector, while `/sponsors` remains clean.

That 79/61 tally covers sitemap routes only. A further read of all 127
saved HTML files in each prior build found 23 linked alternate How I AI
event routes outside the sitemap, each with one shared retired figure in
visible text. The saved #41 build therefore has 102 figure instances on
84 built routes; #117 has 105 on 85, with the same three sponsor findings
as the only difference. `_not-found` has no figure. These aliases are
canonical to `/events/<slug>` but are still public HTML. A future
all-public-route capture should include them with `canonicalRoute` set to
their event route; `auditCapture` accepts extra entries beyond the sitemap.
This was a static read of prior build output, not a new current-head build
or HTTP pass. The PM evidence folder contains an alias route-only CSV.

### Owner route matrix from the #41 local sweep

The saved 103-route row-level matrix is at
`~/orca/evidence/bstc/site-health-2026-12-23/owner-route-matrix.csv`. Counts
below are routes with a finding, not numbers of distinct issues or new
production observations. The 72 blog/event detail pages have split ownership:
lane 2 owns the shared templates; lane 3 owns the Markdown content. A title
or description may come from content while a duplicate breadcrumb comes from
the template.

| Owner group | Routes | Title >60 | Description >155 | Duplicate breadcrumb | FAQ mismatch route | Retired-figure route | Heading jump |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Lane 4 homepage | 1 | 1 | 1 | 0 | 0 | 1 | 0 |
| Lane 2 pages and comparisons | 21 | 11 | 11 | 14 | 15 | 6 | 1 |
| Lane 2 template / lane 3 content details | 72 | 44 | 60 | 35 | 1 | 54 | 0 |
| Lane 5 narrow sponsor correction, other claims held | 1 | 1 | 1 | 0 | 0 | 0 on #41 | 0 |
| Unowned pages | 8 | 2 | 5 | 0 | 0 | 2 | 1 |

Main-page titles and metas, all visible claim changes and any shared-file
integration still need the appropriate owner review and Josh's typed SHIP.
The sponsor row reflects #41's separate corrected build, not #117's capture.
