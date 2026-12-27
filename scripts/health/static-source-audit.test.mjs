import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../..");
const read = (name) => fs.readFileSync(path.join(root, name), "utf8");

function pages(dir = "src/app") {
  return fs.readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap((entry) => {
    const name = `${dir}/${entry.name}`;
    return entry.isDirectory() ? pages(name) : entry.name === "page.tsx" ? [name] : [];
  });
}

test("each public page template has a canonical resolved against the www metadata base", () => {
  assert.match(read("src/lib/constants.ts"), /url: "https:\/\/www\.balistartupandtech\.com"/);
  assert.match(read("src/app/layout.tsx"), /metadataBase: new URL\(SITE\.url\)/);
  const errors = [];
  for (const file of pages()) {
    const route = file.replace(/^src\/app/, "").replace(/\/page\.tsx$/, "") || "/";
    const layout = file.replace(/page\.tsx$/, "layout.tsx");
    const source = read(file) + (fs.existsSync(path.join(root, layout)) ? read(layout) : "");
    const expected = route === "/how-i-build-with-ai/[slug]" ? "`/events/${e.slug}`" :
      route === "/events/[slug]" ? "`/events/${e.slug}`" :
      route === "/blog/[slug]" ? "`/blog/${p.slug}`" :
      route === "/bali-vs/[city]" ? "`${SITE.url}/bali-vs/${c.slug}`" :
      JSON.stringify(route);
    if (!source.includes(`canonical: ${expected}`)) errors.push(`${route}: canonical is missing or differs from ${expected}`);
  }
  assert.deepEqual(errors, []);
});

test("the source link audit covers every blog markdown file and the shared CTAs", (t) => {
  const errors = [];
  const inheritedLongTag = "content/blog/end-of-subsidised-ai-claude-code-pricing-sea-founders-2026.md:blog-end-of-subsidised-ai-claude-code-pricing-sea-founders-2026-inline";
  let inheritedLongTagCount = 0;
  const legacyTags = new Map([
    ["src/app/community/page.tsx", new Set(["community"])],
    ["src/app/blog/[slug]/page.tsx", new Set(["blog-${p.slug}"])],
    ["src/components/layout/Navbar.tsx", new Set(["nav", "nav-mobile"])],
    ["src/components/layout/Footer.tsx", new Set(["footer"])],
    ["src/components/ui/WhatsAppCTA.tsx", new Set(["site-float"])],
  ]);
  const checked = [
    ["src/app/page.tsx", "home"],
    ["src/app/events/page.tsx", "events"],
    ["src/app/community/page.tsx", "community"],
    ["src/app/blog/page.tsx", "blog"],
    ["src/app/blog/[slug]/page.tsx", "blog-${p.slug}"],
    ["src/components/layout/Navbar.tsx", "site"],
    ["src/components/layout/Footer.tsx", "site"],
    ["src/components/ui/WhatsAppCTA.tsx", "site"],
    ...fs.readdirSync(path.join(root, "content/blog"))
      .filter((name) => name.endsWith(".md"))
      .map((name) => [`content/blog/${name}`, `blog-${name.slice(0, -3)}`]),
  ];
  for (const [file, page] of checked) {
    const source = read(file);
    const allowedPages = file.startsWith("content/blog/") ? [page, page.slice("blog-".length)] : [page];
    for (const match of source.matchAll(/(?:\]\(|href\s*=\s*(?:\{|))["`]?\/join(?:\?src=([^\s"`)>)]*))?/g)) {
      const tag = match[1];
      const legacy = legacyTags.get(file)?.has(tag);
      const longTag = tag?.length > 60;
      let inherited = false;
      if (longTag && `${file}:${tag}` === inheritedLongTag) {
        inherited = inheritedLongTagCount === 0;
        inheritedLongTagCount += 1;
      }
      if (!tag || !/^[a-z0-9${}.]+(?:-[a-z0-9${}.]+)*$/.test(tag) ||
          !(allowedPages.some((name) => tag.startsWith(`${name}-`)) || legacy) ||
          (longTag && !inherited)) {
        errors.push(`${file}: ${match[0]}`);
      }
    }
    // SITE.joinForm is a /join CTA too.
    for (const match of source.matchAll(/SITE\.joinForm\}\?src=([a-z0-9-]+)/g)) {
      if (!match[1].startsWith(`${page}-`) && !legacyTags.get(file)?.has(match[1])) {
        errors.push(`${file}: ${match[0]}`);
      }
    }
  }
  t.diagnostic(`${inheritedLongTagCount} known inherited overlength literal join tag; generated tags still need the HTML audit`);
  assert.deepEqual(errors, []);
});

// Josh's 22 Dec default 17 accepts inherited findings while this tooling PR
// lands. Count by file and figure so unrelated edits do not break the audit by
// moving a source line. A new occurrence still exceeds the recorded allowance.
// Reduce an allowance when its owner fixes a claim.
const expectedInheritedCounts = new Map([
  ["src/app/faq/page.tsx: 1,200", 1],
  ["src/app/sponsors/page.tsx: 1,200", 2],
  ["src/app/resources/page.tsx: 2,100", 1],
  ...[
    "ai-tools-founders-2026.md",
    "bali-tech-ecosystem-2026-guide.md",
    "bali-vs-jakarta-for-founders-2026.md",
    "best-tech-events-bali.md",
    "digital-nomad-community-bali.md",
    "ecommerce-business-from-bali.md",
    "founder-spotlight-building-from-bali.md",
    "how-to-network-at-tech-events.md",
    "new-to-bali-first-week-checklist.md",
    "rise-of-ai-agencies-bali.md",
    "running-an-agency-from-bali.md",
    "singapore-vcs-guide-southeast-asia-founders-2026.md",
    "state-of-ai-southeast-asia-2026.md",
    "why-bali-for-startups.md",
  ].map((file) => [`content/blog/${file}: 2,700`, 1]),
  ...["2,700", "1,200", "3,900"].map((figure) =>
    [`content/blog/tech-communities-in-bali.md: ${figure}`, 3]),
  ["content/blog/what-is-bstc.md: 2,700", 3],
]);

function unexpectedInheritedFigures(findings, allowances = expectedInheritedCounts) {
  const observedCounts = new Map();
  return findings.filter((finding) => {
    const match = /^(.*):\d+: ([\d,]+)$/.exec(finding);
    const key = `${match[1]}: ${match[2]}`;
    const count = (observedCounts.get(key) ?? 0) + 1;
    observedCounts.set(key, count);
    return count > (allowances.get(key) ?? 0);
  });
}

test("inherited figure allowances survive line moves but reject added occurrences", () => {
  const findings = [
    "src/app/faq/page.tsx:500: 1,200",
    "src/app/sponsors/page.tsx:2: 1,200",
    "src/app/sponsors/page.tsx:900: 1,200",
    "src/app/sponsors/page.tsx:901: 1,200",
  ];
  assert.deepEqual(unexpectedInheritedFigures(findings), [findings[3]]);
});

test("public source audit reports inherited figures and rejects new ones", (t) => {
  const errors = [];
  const files = [
    ...pages(),
    "src/data/home.ts",
    "src/lib/constants.ts",
    ...fs.readdirSync(path.join(root, "content/blog"))
      .filter((name) => name.endsWith(".md"))
      .map((name) => `content/blog/${name}`),
  ];
  const retired = /(?<![\d,])(?:2,100|2,700|2,858|3,900|4,500|1,200)(?![\d,])/g;
  for (const file of files) {
    read(file).split("\n").forEach((line, index) => {
      if (line.trimStart().startsWith("//")) return;
      for (const match of line.matchAll(retired)) {
        if (/(?:\bRp\s*|[$€])$/i.test(line.slice(Math.max(0, match.index - 8), match.index))) continue;
        const after = line.slice(match.index + match[0].length, match.index + match[0].length + 45).split(/[.!?]/)[0];
        if (/\b(?:members?|founders?|builders?|WhatsApp|Meetup|across)\b/i.test(after)) {
          errors.push(`${file}:${index + 1}: ${match[0]}`);
        }
      }
    });
  }
  const unexpected = unexpectedInheritedFigures(errors);
  t.diagnostic(`${errors.length - unexpected.length} known inherited retired-figure findings; current lines and owners are in docs/aeo/measure/static-route-audits-2026-12-22.md`);
  assert.deepEqual(unexpected, []);
});
