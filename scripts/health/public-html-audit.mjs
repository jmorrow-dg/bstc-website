import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export const ORIGIN = "https://www.balistartupandtech.com";
const RETIRED = /(?<![\d,])(?:2,100|2,700|2,858|3,900|4,500|1,200)(?![\d,])/g;

function decodeEntities(value) {
  return value.replace(/&#(x[\da-f]+|\d+);|&(amp|quot|apos|lt|gt|nbsp);/gi, (match, code, name) => {
    if (code) {
      const point = code[0].toLowerCase() === "x" ? parseInt(code.slice(1), 16) : Number(code);
      return point > 0 && point <= 0x10ffff ? String.fromCodePoint(point) : match;
    }
    return { amp: "&", quot: '"', apos: "'", lt: "<", gt: ">", nbsp: " " }[name.toLowerCase()];
  });
}

function textOf(html) {
  return decodeEntities(html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ").trim();
}

function isSiteUrl(value) {
  try {
    const url = new URL(value);
    return url.origin === ORIGIN && url.pathname.startsWith("/") && !url.search && !url.hash;
  } catch {
    return false;
  }
}

function jsonLd(html) {
  const blocks = [];
  for (const match of html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      blocks.push(JSON.parse(match[1]));
    } catch {
      blocks.push(null);
    }
  }
  return blocks;
}

function objectsOfType(value, type) {
  if (!value || typeof value !== "object") return [];
  return [
    ...(value["@type"] === type ? [value] : []),
    ...Object.values(value).flatMap((child) => objectsOfType(child, type)),
  ];
}

export function auditPublicHtml(route, html, canonicalRoute = route) {
  const issues = [];
  const canonicals = [...html.matchAll(/<link\b[^>]*rel=["']canonical["'][^>]*>/gi)]
    .map(([tag]) => tag.match(/\bhref=["']([^"']+)["']/i)?.[1]);
  const expected = `${ORIGIN}${canonicalRoute}`;
  const actualUrl = canonicals[0] && isSiteUrl(canonicals[0]) ? new URL(canonicals[0]).href : null;
  if (canonicals.length !== 1 || actualUrl !== new URL(expected).href) {
    issues.push(`${route}: expected one canonical ${expected}, found ${canonicals.join(", ") || "none"}`);
  }

  const blocks = jsonLd(html);
  if (blocks.includes(null)) issues.push(`${route}: invalid JSON-LD`);
  const visible = textOf(html);
  for (const type of ["AggregateRating", "Review"]) {
    const count = blocks.flatMap((block) => objectsOfType(block, type)).length;
    if (count) issues.push(`${route}: prohibited ${type} schema (${count})`);
  }
  for (const faq of blocks.flatMap((block) => objectsOfType(block, "FAQPage"))) {
    for (const question of [faq.mainEntity].flat()) {
      const answer = question?.acceptedAnswer?.text;
      if (typeof answer !== "string" || !visible.includes(textOf(answer))) {
        issues.push(`${route}: FAQPage answer absent from visible text: ${String(answer ?? "none").slice(0, 80)}`);
      }
    }
  }
  const breadcrumbs = blocks.flatMap((block) => objectsOfType(block, "BreadcrumbList"));
  if (breadcrumbs.length > 1) issues.push(`${route}: ${breadcrumbs.length} BreadcrumbList blocks`);
  for (const breadcrumb of breadcrumbs) {
    const items = breadcrumb.itemListElement;
    if (!Array.isArray(items) || items.length === 0) {
      issues.push(`${route}: empty BreadcrumbList`);
      continue;
    }
    items.forEach((item, index) => {
      const url = typeof item.item === "string" ? item.item : item.item?.["@id"];
      if (item.position !== index + 1 || !isSiteUrl(url)) {
        issues.push(`${route}: BreadcrumbList item ${index + 1} has invalid position or URL: ${url ?? "none"}`);
      }
    });
  }

  const metadata = [...html.matchAll(/<meta\b[^>]*\bcontent=["']([^"']+)["'][^>]*>/gi)]
    .map((match) => match[1]).join(" ");
  for (const [where, content] of [["visible text", visible], ["metadata", metadata], ["JSON-LD", JSON.stringify(blocks)]]) {
    for (const match of content.matchAll(RETIRED)) {
      const around = content.slice(Math.max(0, match.index - 8), match.index + match[0].length + 55);
      if (/(?:\bRp\s*|[$€])$/i.test(content.slice(Math.max(0, match.index - 8), match.index))) continue;
      const after = content.slice(match.index + match[0].length, match.index + match[0].length + 45).split(/[.!?]/)[0];
      if (/\b(?:members?|founders?|builders?|WhatsApp|Meetup|across)\b/i.test(after)) {
        issues.push(`${route}: retired member figure ${match[0]} in ${where}: ${around.trim()}`);
      }
    }
  }
  return issues;
}

export function auditJoinCtas(route, html) {
  const issues = [];
  const page = route === "/" ? "home" : route.slice(1).replaceAll("/", "-");
  const sharedLegacyTags = new Set(["nav", "nav-mobile", "footer", "site-float"]);
  const pageLegacyTag = route === "/community" ? "community" :
    route.startsWith("/blog/") ? `blog-${route.slice("/blog/".length)}` : null;
  const blogSlug = route.startsWith("/blog/") ? route.slice("/blog/".length) : null;
  for (const match of html.matchAll(/<a\b[^>]*\bhref=["']([^"']+)["'][^>]*>/gi)) {
    const href = match[1].replaceAll("&amp;", "&");
    let url;
    try { url = new URL(href, ORIGIN); } catch { continue; }
    if (url.origin !== ORIGIN || url.pathname !== "/join") continue;
    const values = url.searchParams.getAll("src");
    const tag = values[0];
    const pagePosition = tag?.startsWith(`${page}-`) && tag.length > page.length + 1;
    const fullSlugPosition = blogSlug && tag?.startsWith(`${blogSlug}-`) && tag.length > blogSlug.length + 1;
    const legacy = sharedLegacyTags.has(tag) || tag === pageLegacyTag;
    if (values.length !== 1 || !tag || tag.length > 60 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(tag) ||
        !(pagePosition || fullSlugPosition || legacy)) {
      issues.push(`${route}: /join CTA has invalid src: ${href}`);
    }
  }
  return issues;
}

export function auditCapture(manifestPath) {
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  if (!Array.isArray(manifest.routes) || !manifest.sitemapFile) {
    throw new Error("capture manifest needs routes[] and a saved sitemapFile");
  }
  const sitemap = readFileSync(new URL(manifest.sitemapFile, pathToFileURL(manifestPath)), "utf8");
  const sitemapRoutes = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => {
    const url = new URL(match[1].replaceAll("&amp;", "&"));
    if (url.origin !== ORIGIN) throw new Error(`foreign sitemap URL: ${url}`);
    return url.pathname;
  });
  if (sitemapRoutes.length === 0) throw new Error("saved sitemap has no routes");
  const seen = new Set();
  const issues = [];
  for (const entry of manifest.routes) {
    if (!entry.route || !entry.file || seen.has(entry.route)) {
      issues.push(`invalid or duplicate route entry: ${JSON.stringify(entry)}`);
      continue;
    }
    seen.add(entry.route);
    const html = readFileSync(new URL(entry.file, pathToFileURL(manifestPath)), "utf8");
    issues.push(...auditPublicHtml(entry.route, html, entry.canonicalRoute));
    if (["/", "/events", "/community", "/blog"].includes(entry.route) || entry.route.startsWith("/blog/")) {
      issues.push(...auditJoinCtas(entry.route, html));
    }
  }
  for (const route of new Set([...sitemapRoutes, "/", "/events", "/community"])) {
    if (!seen.has(route)) issues.push(`${route}: missing from capture`);
  }
  return { routes: seen.size, issues };
}
