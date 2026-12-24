import { test } from "node:test";
import assert from "node:assert/strict";
import { auditJoinCtas, auditPublicHtml, ORIGIN } from "./public-html-audit.mjs";

const html = (body, canonical = `${ORIGIN}/events`) => `
  <link rel="canonical" href="${canonical}">
  <script type="application/ld+json">${JSON.stringify({
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, item: ORIGIN },
      { "@type": "ListItem", position: 2, item: `${ORIGIN}/events` },
    ],
  })}</script>${body}`;

test("public HTML requires one absolute www canonical and valid breadcrumb URLs", () => {
  assert.deepEqual(auditPublicHtml("/events", html("<p>Welcome</p>")), []);
  assert.deepEqual(auditPublicHtml("/", '<link rel="canonical" href="https://www.balistartupandtech.com/">'), []);
  assert.deepEqual(auditPublicHtml("/", '<link rel="canonical" href="https://www.balistartupandtech.com">'), []);
  assert.match(auditPublicHtml("/events", html("", "/events"))[0], /expected one canonical/);
  assert.match(auditPublicHtml("/events", html("").replace(`"item":"${ORIGIN}/events"`, '"item":"https://balistartupandtech.com/events"'))[0], /BreadcrumbList/);
  assert.ok(auditPublicHtml("/events", html("") + html("")).some((issue) => /2 BreadcrumbList blocks/.test(issue)));
});

test("retired member figures are found without treating rupiah prices as membership", () => {
  const issues = auditPublicHtml("/events", html("<p>Join 2,700+ founders.</p><p>Rp2,700,000 for a venue.</p><p>About 4,500 people at our nights.</p><p>$4,500/month for a founder lifestyle.</p>"));
  assert.equal(issues.length, 1);
  assert.match(issues[0], /retired member figure 2,700/);
  assert.match(auditPublicHtml("/events", html('<meta name="description" content="Join 3,900 members">'))[0], /metadata/);
  assert.match(auditPublicHtml("/events", html("<p>3,900+ across the two.</p>"))[0], /retired member figure 3,900/);
  assert.match(auditPublicHtml("/resources", html("<p>Where our 2,100+ members register.</p>", `${ORIGIN}/resources`))[0], /retired member figure 2,100/);
});

test("FAQ answers match visible text and rating schemas are refused", () => {
  const schema = (value) => `<script type="application/ld+json">${JSON.stringify(value)}</script>`;
  const faq = { "@type": "FAQPage", mainEntity: [{ acceptedAnswer: { text: "Join & meet founders." } }] };
  assert.deepEqual(auditPublicHtml("/events", html("<p>Join &amp; meet founders.</p>" + schema(faq))), []);
  assert.match(auditPublicHtml("/events", html("<p>Join later.</p>" + schema(faq)))[0], /FAQPage answer absent/);
  assert.match(auditPublicHtml("/events", html(schema({ "@type": "Review" })))[0], /prohibited Review/);
  assert.match(auditPublicHtml("/events", html(schema({ "@type": "AggregateRating" })))[0], /prohibited AggregateRating/);
});

test("join CTAs keep approved legacy tags and require page and position on new tags", () => {
  assert.deepEqual(auditJoinCtas("/community", '<a href="/join?src=community-hero">Join</a>'), []);
  assert.deepEqual(auditJoinCtas("/blog/example", '<a href="/join?src=blog-example-inline">Join</a>'), []);
  assert.deepEqual(auditJoinCtas("/blog/example", '<a href="/join?src=example-bottom">Join</a>'), []);
  assert.deepEqual(auditJoinCtas("/community", '<a href="/join?src=community">Join</a>'), []);
  assert.deepEqual(auditJoinCtas("/blog/example", '<a href="/join?src=blog-example">Join</a>'), []);
  assert.deepEqual(auditJoinCtas("/blog/example", '<a href="/join?src=nav">Join</a><a href="/join?src=nav-mobile">Join</a><a href="/join?src=footer">Join</a><a href="/join?src=site-float">Join</a>'), []);
  assert.match(auditJoinCtas("/events", '<a href="/join?src=community">Join</a>')[0], /invalid src/);
  assert.match(auditJoinCtas("/blog/example", '<a href="/join?src=blog-other">Join</a>')[0], /invalid src/);
  assert.match(auditJoinCtas("/events", '<a href="/join">Join</a>')[0], /invalid src/);
  const sixty = `blog-example-${"a".repeat(47)}`;
  assert.deepEqual(auditJoinCtas("/blog/example", `<a href="/join?src=${sixty}">Join</a>`), []);
  assert.match(auditJoinCtas("/blog/example", `<a href="/join?src=${sixty}a">Join</a>`)[0], /invalid src/);
});
