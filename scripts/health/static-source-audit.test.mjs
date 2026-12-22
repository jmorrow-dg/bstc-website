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

test("the source link audit covers every blog markdown file and the shared CTAs", () => {
  const errors = [];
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
    for (const match of source.matchAll(/(?:\]\(|href\s*=\s*(?:\{|))["`]?\/join(?:\?src=([^\s"`)>)]*))?/g)) {
      const tag = match[1];
      const legacy = legacyTags.get(file)?.has(tag);
      if (!tag || !/^[a-z0-9${}.]+(?:-[a-z0-9${}.]+)*$/.test(tag) ||
          !(tag.startsWith(`${page}-`) || legacy)) {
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
  assert.deepEqual(errors, []);
});

test("public page sources and blog articles contain no retired member figures", () => {
  const errors = [];
  const files = [
    ...pages(),
    "src/data/home.ts",
    "src/lib/constants.ts",
    ...fs.readdirSync(path.join(root, "content/blog"))
      .filter((name) => name.endsWith(".md"))
      .map((name) => `content/blog/${name}`),
  ];
  const retired = /(?<![\d,])(?:2,700|2,858|3,900|4,500|1,200)(?![\d,])/g;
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
  assert.deepEqual(errors, []);
});
