# BSTC source-only site health review, 30 Dec 2026

This is an offline review of `origin/main` at
`7b0ffba5708e9fcb807c622d6eb614068f1bb502`, carried on draft #117.
No server, browser, build, live request or signup request was made. The
source scan cannot prove rendered status, responsive layout or runtime links.

## Routes, redirects and recovery

`node scripts/health/offline-source-audit.mjs` inspected 158 source files and
417 literal same-site link occurrences. It found 17 static page templates and
17 matching static sitemap declarations. `/members` is conditional in the
sitemap and excluded from the static equality check. All 28 redirect rules
have destinations that resolve in source or point off-site. Dynamic link
expressions and generated sitemap rows need a rendered gate.

The audit has one inherited redirect finding: `/community` links to
`/chapters`, an intentional redirect to an external application. That link
does not resolve without a redirect, so the source audit exits 1. The
`/community` page is lane 2's in-flight file; its owner and Josh should decide
whether to keep the redirect path. This lane did not edit it. There were no
unresolved literal internal targets in the scanned source.

The draft #41 404 component exposes direct links to `/`, `/events`, `/blog`
and `/join?src=404-recovery`. The first three resolve to source routes; the
last is the existing rewrite. The source scan does not prove the rewrite's
response. The draft #41 footer and navbar links were included in the 417
occurrences. No lane-owned link correction was established.

The existing canonical-source test on #117 passed for every page template
against the www metadata base. The dated 23 Dec HTML capture found the
FAQ and breadcrumb failures below, so a source pass is not a rendered pass.
The known inherited event-photo full-suite failure was not repeated.

## Inherited rendered findings

The 23 Dec #117 capture at `203fa368290b4dd9a2849aaf93e3b621450008a3`
recorded 31 exact FAQPage answer mismatches and 136 exact BreadcrumbList
issues. `scripts/health/inherited-html-issues-2026-12-23.json` records only
those 167 strings. The classifier consumes an exact issue once; a changed
answer, changed route, changed breadcrumb issue or duplicate is new. It does
not allow inherited failures to pass the rendered release gate. The same
capture also had 81 retired-figure issues, which are not in this snapshot.
Current-head rendered QA is not run under the Mac swap guard. Lane 2 owns the
FAQ and breadcrumb templates, lane 3 owns flagged blog wording, and lane 4
owns homepage runtime figures. The unowned `/resources` member claim remains
for an assigned owner and Josh.

## Proposed join-tag convention

`proposedJoinTag(route, position)` uses `<page>-<position>` when it fits in
60 characters. Longer tags retain a trimmed page prefix and append a
12-hex-character SHA-256 suffix derived from the full route and position.
The function rejects malformed route and position tokens. The collision
checker found no collisions among the current blog source routes at the
`inline` and `footer` positions, and tests cover length, stability and
different routes and positions. A 12-character digest is a practical
identifier, while a registry collision check remains required before use.

This is a tested proposal within lane-owned tooling. It does not rewrite
existing tags or change the join receiver. #39 and #115 already use short
manual aliases; #42 has a sliced footer tag. Their owners should agree on a
shared convention and verify collisions across the combined route set before
#117's full-slug source rule becomes an integration gate. Until then, their
known aliases are an integration gap, not an attribution result.
