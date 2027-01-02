// Flags retired member figures in rendered public HTML.
// Archived blog posts (/blog/<slug>) may still quote an older dated count.
// Every other saved page should not show 2,700, 2,500+ or 2,734.
// A dollar amount such as $2,500 is a price, not a member figure, and is left alone.
//
//   node scripts/check-public-member-figures.mjs <dir>
//
// The directory is saved HTML or text. index.html is the route "/".
// blog/what-is-bstc.html is /blog/what-is-bstc. This does not fetch the live
// site and it does not edit copy. It is not part of prebuild: other drafts
// still own the pages that fail today.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

// 2,700 with or without a plus, 2,500 only as 2,500+ or "2,500 members",
// and 2,734. A leading $ or digit keeps prices and longer numbers out.
const RETIRED =
  /(?<![0-9,$])(?:(2,700|2700)(?:\+|-plus)?|(2,500|2500)(?:\+|-plus|(?=\s+members?\b))|(2,734|2734)\+?)(?![0-9])/g;

export function decodeEntities(text) {
  return text.replace(/&#(x[0-9a-f]+|\d+);|&(amp|quot|apos|#39|lt|gt|nbsp);/gi, (match, code, name) => {
    if (code) {
      const n = code[0].toLowerCase() === "x" ? parseInt(code.slice(1), 16) : Number(code);
      return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : match;
    }
    const names = { amp: "&", quot: '"', apos: "'", "#39": "'", lt: "<", gt: ">", nbsp: " " };
    return names[name.toLowerCase()] ?? match;
  });
}

export function routeFromFile(root, file) {
  let rel = relative(root, file).split(sep).join("/");
  if (rel === "index.html") rel = "";
  else if (rel.endsWith("/index.html")) rel = rel.slice(0, -"/index.html".length);
  else if (rel.endsWith(".html")) rel = rel.slice(0, -".html".length);
  if (!rel.startsWith("/")) rel = `/${rel}`;
  if (rel.length > 1) rel = rel.replace(/\/$/, "");
  return rel;
}

export function isArchivedPost(route) {
  return /^\/blog\/[^/]+$/.test(route);
}

export function staleFigures(text) {
  const found = [];
  for (const match of decodeEntities(text).matchAll(RETIRED)) found.push(match[0]);
  return found;
}

export function problemsIn(route, text) {
  if (isArchivedPost(route)) return [];
  const seen = new Set();
  const out = [];
  for (const figure of staleFigures(text)) {
    if (seen.has(figure)) continue;
    seen.add(figure);
    out.push(figure);
  }
  return out;
}

function filesIn(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const file = join(dir, name);
    if (statSync(file).isDirectory()) filesIn(file, out);
    else if (name.endsWith(".html") || name.endsWith(".txt")) out.push(file);
  }
  return out;
}

function main(dir) {
  const files = filesIn(dir).sort();
  const problems = [];
  for (const file of files) {
    const route = routeFromFile(dir, file);
    const hits = problemsIn(route, readFileSync(file, "utf8"));
    if (hits.length) problems.push(`${route}: ${hits.join(", ")}`);
  }
  if (problems.length) {
    console.error(
      "Retired member figures in rendered public HTML outside archived blog posts.\n" +
        "Archived posts live at /blog/<slug> and are skipped. This check does not edit copy.\n\n" +
        problems.join("\n"),
    );
    process.exit(1);
  }
  console.log(
    `public member figures: no retired 2,700, 2,500+ or 2,734 figures outside archived posts (${files.length} files)`,
  );
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  if (!process.argv[2]) {
    console.error("Usage: node scripts/check-public-member-figures.mjs <html-dir>");
    process.exit(2);
  }
  main(process.argv[2]);
}
