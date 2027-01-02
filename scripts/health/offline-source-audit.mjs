import { readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import nextConfig from "../../next.config.mjs";

const ORIGIN = "https://www.balistartupandtech.com";
const root = resolve(import.meta.dirname, "../..");

function filesUnder(directory, extensions) {
  return readdirSync(join(root, directory), { withFileTypes: true }).flatMap(entry => {
    const file = join(directory, entry.name);
    return entry.isDirectory() ? filesUnder(file, extensions) :
      extensions.some(extension => file.endsWith(extension)) ? [file] : [];
  });
}

export function literalLinks(source) {
  const targets = [];
  const html = /\bhref\s*(?:=|:)\s*(?:\{\s*)?["'`]([^"'`]+)["'`]/g;
  const markdown = /\]\((\/[^\s)]+)(?:\s+[^)]*)?\)/g;
  for (const pattern of [html, markdown]) {
    for (const match of source.matchAll(pattern)) targets.push(match[1]);
  }
  return targets;
}

export function sitePath(target) {
  if (target.includes("${") || target.startsWith("#")) return null;
  if (!target.startsWith("/") && !target.startsWith("http://") && !target.startsWith("https://")) return null;
  let url;
  try { url = new URL(target, ORIGIN); } catch { return null; }
  if (url.origin !== ORIGIN || !url.pathname.startsWith("/")) return null;
  if (/^\/(?:api|_next|images|fonts)\//.test(url.pathname) ||
      /\.(?:png|jpe?g|webp|avif|svg|ico|pdf|xml|txt|css|js|mjs)$/i.test(url.pathname)) return null;
  return url.pathname.replace(/\/$/, "") || "/";
}

export function classifyTarget(target, routes, redirects, rewrites) {
  const path = sitePath(target);
  if (!path) return { kind: "out-of-scope", path: null };
  if (redirects.has(path)) return { kind: "redirect", path };
  if (routes.has(path) || rewrites.has(path)) return { kind: "resolved", path };
  return { kind: "unresolved", path };
}

export async function auditSource() {
  const pages = filesUnder("src/app", ["/page.tsx"]);
  const blog = filesUnder("content/blog", [".md"]);
  const events = filesUnder("content/events", [".md"]);
  const staticRoutes = pages.filter(file => !file.includes("[")).map(file =>
    file.replace(/^src\/app/, "").replace(/\/page\.tsx$/, "") || "/");
  const routes = new Set([
    ...staticRoutes,
    ...blog.map(file => `/blog/${file.split("/").at(-1).slice(0, -3)}`),
    ...events.map(file => `/events/${file.split("/").at(-1).slice(0, -3)}`),
    ...events.map(file => `/how-i-build-with-ai/${file.split("/").at(-1).slice(0, -3)}`),
    ...[...readFileSync(join(root, "src/data/city-comparisons.ts"), "utf8").matchAll(/\bslug:\s*"([a-z0-9-]+)"/g)]
      .map(match => `/bali-vs/${match[1]}`),
  ]);
  const redirects = new Map((await nextConfig.redirects()).map(entry => [entry.source, entry.destination]));
  const rewrites = new Set((await nextConfig.rewrites()).map(entry => entry.source));
  const invalidRedirectDestinations = [...redirects].filter(([, destination]) => {
    if (!destination.startsWith("/")) return false;
    return !routes.has(destination) && !rewrites.has(destination);
  });
  const sources = [...filesUnder("src", [".tsx", ".ts"]), ...blog, ...events];
  const findings = [];
  let linkCount = 0;
  for (const file of sources) {
    for (const target of literalLinks(readFileSync(join(root, file), "utf8"))) {
      const result = classifyTarget(target, routes, redirects, rewrites);
      if (result.kind === "out-of-scope") continue;
      linkCount++;
      if (result.kind !== "resolved") findings.push({ file, target, ...result, destination: redirects.get(result.path) });
    }
  }
  const sitemapSource = readFileSync(join(root, "src/app/sitemap.ts"), "utf8");
  const sitemapStatic = new Set(["/", ...[...sitemapSource.matchAll(/\{ url: `\$\{BASE_URL\}(\/[^`]+)`/g)].map(match => match[1])]);
  const notInSitemapSource = staticRoutes.filter(route => !["/members"].includes(route) && !sitemapStatic.has(route));
  return { files: sources.length, linkCount, staticRoutes: staticRoutes.length,
    sitemapStatic: sitemapStatic.size, redirectRules: redirects.size,
    invalidRedirectDestinations, notInSitemapSource, findings };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const report = await auditSource();
  console.log(JSON.stringify(report, null, 2));
  if (report.findings.length || report.invalidRedirectDestinations.length || report.notInSitemapSource.length) process.exitCode = 1;
}
