// Read-only, one request at a time, with at least 1.1 seconds between starts.
// Usage: node scripts/health/serial-sweep.mjs [site base] [evidence directory]
// The /join app is deliberately outside this sweep.
import { mkdir, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { resolve } from 'node:path';
import { attrs, inspect, decode, isFutureLastmod, sitemapEntries, witaDate } from './crawl.mjs';

const base = (process.argv[2] ?? 'https://www.balistartupandtech.com').replace(/\/$/, '');
const runId = new Date().toISOString().replace(/[:.]/g, '-');
const output = resolve(process.argv[3] ?? `${homedir()}/orca/evidence/bstc/health-${witaDate()}/serial-${runId}`);
const removed = [
  '/events/builder-session-ai-automation-march-2026',
  '/events/flagship-networking-night-may-2026',
  '/events/how-i-ai-edition-19',
  '/events/how-i-ai-edition-6',
  '/events/how-i-build-with-ai-edition-1',
  '/events/networking-night-february-2026',
  '/events/networking-night-january-2026',
  '/events/networking-night-march-2026',
  '/events/hackathon-edition-1',
];
let lastStart = 0;
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));

async function request(url, redirect = 'follow') {
  const wait = Math.max(0, 1100 - (Date.now() - lastStart));
  if (wait) await pause(wait);
  lastStart = Date.now();
  const response = await fetch(url, {
    redirect,
    signal: AbortSignal.timeout(25000),
    headers: { 'user-agent': 'BSTC-Site-Health/1.0' },
  });
  return { response, html: await response.text() };
}

function faqAnswers(html) {
  const values = [];
  const visit = node => {
    if (!node || typeof node !== 'object') return;
    if ([node['@type']].flat().includes('FAQPage')) {
      for (const question of [node.mainEntity].flat()) {
        const answer = question?.acceptedAnswer?.text;
        if (typeof answer === 'string') values.push(answer);
      }
    }
    for (const value of Object.values(node)) {
      if (Array.isArray(value)) value.forEach(visit);
      else if (typeof value === 'object') visit(value);
    }
  };
  for (const match of html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try { visit(JSON.parse(match[1])); } catch { /* parse errors appear in inspect */ }
  }
  return values;
}

function normalise(value) {
  return decode(value.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
}

function figureFlags(text) {
  const flags = [];
  // Follow the public-HTML figure check in #103 for older member figures:
  // match with or without commas/plus, but exclude prices and longer numbers.
  const patterns = [
    ['retired-2700', /(?<![0-9,$])(?:2,700|2700)(?:\+|-plus)?(?![0-9])/],
    ['retired-2734', /(?<![0-9,$])(?:2,734|2734)\+?(?![0-9])/],
    ['retired-2858', /(?<![0-9,$])(?:2,858|2858)(?![0-9])/],
    ['retired-3900', /(?<![0-9,$])(?:3,900|3900)\+(?![0-9])/],
    ['retired-1200', /(?<![0-9,$])(?:1,200|1200)\+(?![0-9])/],
    ['retired-2500', /(?<![0-9,$])(?:2,500|2500)(?:\+|-plus|(?=\s+members?\b))(?![0-9])/],
    ['retired-1300', /(?<![0-9,$])(?:1,300|1300)\+(?![0-9])/],
    ['retired-4500-members', /(?<![0-9,$])(?:4,500|4500)\s+(?:members?|founders?|people)\b/i],
    ['retired-315-new-members', /(?<![0-9,$])\+?\s*315\s+new\s+members?\b/i],
    ['retired-4400-attendees', /(?<![0-9,$])(?:4,400|4400)\+\s+attendees\b/i],
    ['retired-3400-attendees', /(?<![0-9,$])(?:3,400|3400)\+\s+attendees\b/i],
    ['retired-60-events', /(?<![0-9,$])60\+\s+events\b/i],
    ['retired-audience-percent', /(?:40\s*%\s*(?:startup )?founders|25\s*%\s*engineers|10\s*%\s*investors)/i],
  ];
  for (const [name, pattern] of patterns) if (pattern.test(text)) flags.push(name);
  return flags;
}

await mkdir(output, { recursive: true });
const startedAt = new Date().toISOString();
const { response: sitemapResponse, html: xml } = await request(`${base}/sitemap.xml`);
if (!sitemapResponse.ok) throw new Error(`Sitemap HTTP ${sitemapResponse.status}`);
const entries = sitemapEntries(xml);
const futureLastmods = entries.filter(entry => isFutureLastmod(entry.lastmod));
const urls = entries.map(e => e.loc);
const rows = [];
for (let i = 0; i < urls.length; i++) {
  const url = urls[i];
  try {
    const { response, html } = await request(url);
    const data = inspect(html, response.url, Object.fromEntries(response.headers));
    const visible = data.visibleText;
    const answers = faqAnswers(html);
    const faqAbsent = answers.filter(a => !visible.includes(normalise(a)));
    const canonicals = [...html.matchAll(/<link\b[^>]*rel=["']canonical["'][^>]*>/gi)];
    const joinLinks = [...html.matchAll(/<a\b[^>]*>/gi)]
      .map(match => attrs(match[0]).href)
      .filter(href => {
        if (!href) return false;
        try { const target = new URL(href, response.url); return target.origin === new URL(base).origin && target.pathname === '/join'; }
        catch { return false; }
      });
    const joinWithoutSrc = joinLinks.filter(href => !new URL(href, response.url).searchParams.get('src')?.trim());
    rows.push({ url, path: new URL(url).pathname, sampledAt: new Date().toISOString(), status: response.status,
      finalUrl: response.url, title: data.title, titleLength: data.titleLength,
      descriptionLength: data.descriptionLength, canonical: data.canonical,
      canonicalCount: canonicals.length, noindex: data.noindex, h1Count: data.h1Count,
      breadcrumbCount: data.breadcrumbCount, jsonldParseErrors: data.jsonldParseErrors,
      faqAnswers: answers.length, faqAbsent: faqAbsent.length, htmlKiB: data.htmlKiB,
      imgNoAlt: data.imgNoAlt, unnamedLinks: data.unnamedLinks, unnamedButtons: data.unnamedButtons,
      headingSkips: data.headingSkips, joinLinkCount: joinLinks.length, joinWithoutSrc,
      figureFlags: figureFlags(visible),
      memberCount: new URL(url).pathname === '/members' ? visible.match(/\b(\d+) members? in Bali\b/i)?.[1] ?? null : undefined });
  } catch (error) {
    rows.push({ url, path: new URL(url).pathname, sampledAt: new Date().toISOString(), status: 0, error: error.message });
  }
  if ((i + 1) % 20 === 0 || i + 1 === urls.length) console.log(`Checked ${i + 1}/${urls.length}`);
}
const removedResults = [];
for (const path of removed) {
  try {
    const { response } = await request(`${base}${path}`, 'manual');
    removedResults.push({ path, status: response.status, location: response.headers.get('location'), inSitemap: urls.includes(`${base}${path}`) });
  } catch (error) { removedResults.push({ path, status: 0, error: error.message }); }
}
const result = { startedAt, finishedAt: new Date().toISOString(), sitemapStatus: sitemapResponse.status,
  sitemapCount: urls.length, futureLastmods, rows, removedResults };
await writeFile(`${output}/serial-sweep.json`, JSON.stringify(result, null, 2));
const count = predicate => rows.filter(predicate).length;
const summary = [
  `# Live sitemap sweep, ${witaDate(new Date(startedAt))} (WITA)`, '',
  `Started: ${startedAt}. Finished: ${result.finishedAt}. At least 1.1 seconds between request starts.`,
  `Sitemap: HTTP ${sitemapResponse.status}, ${urls.length} URLs, ${futureLastmods.length} future lastmod values.`, '',
  `HTTP 200: ${count(r => r.status === 200)}. Non-200 or request error: ${count(r => r.status !== 200)}.`,
  `Missing or multiple canonicals: ${count(r => r.canonicalCount !== 1)}. Non-self canonical: ${count(r => r.canonical && r.canonical !== r.url)}. Noindex URLs in sitemap: ${count(r => r.noindex)}.`,
  `Pages without an owned join link: ${count(r => r.status === 200 && r.joinLinkCount === 0)}. Pages with a join link lacking src: ${count(r => r.joinWithoutSrc?.length)}.`,
  `Title over 60: ${count(r => r.titleLength > 60)}. Description over 155: ${count(r => r.descriptionLength > 155)}. H1 count other than one: ${count(r => r.h1Count !== 1)}.`,
  `Duplicate BreadcrumbList: ${count(r => r.breadcrumbCount > 1)}. JSON-LD parse error pages: ${count(r => r.jsonldParseErrors?.length)}. FAQ answer absent pages: ${count(r => r.faqAbsent > 0)}.`,
  `Pages flagged with retired figures: ${count(r => r.figureFlags?.length)}.`, '',
  '## Pages requiring review', '',
  '| Path | Status | Title length | Description length | H1 | Canonicals | Breadcrumbs | FAQ absent | Join without src | Figure flags |',
  '| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |',
  ...rows.filter(r => r.status !== 200 || r.titleLength > 60 || r.descriptionLength > 155 || r.h1Count !== 1 || r.canonicalCount !== 1 || r.breadcrumbCount > 1 || r.faqAbsent > 0 || r.joinLinkCount === 0 || r.joinWithoutSrc?.length || r.figureFlags?.length)
    .map(r => `| ${r.path} | ${r.status} | ${r.titleLength ?? ''} | ${r.descriptionLength ?? ''} | ${r.h1Count ?? ''} | ${r.canonicalCount ?? ''} | ${r.breadcrumbCount ?? ''} | ${r.faqAbsent ?? ''} | ${r.joinWithoutSrc?.length ?? ''} | ${(r.figureFlags ?? []).join(', ')} |`),
  '', '## Future sitemap lastmod values', '',
  ...futureLastmods.map(entry => `- ${entry.loc}: ${entry.lastmod}`),
  ...(futureLastmods.length ? [] : ['None.']),
  '', '## Removed URL probes', '',
  '| Path | Status | Location | In sitemap |', '| --- | ---: | --- | --- |',
  ...removedResults.map(r => `| ${r.path} | ${r.status} | ${r.location ?? ''} | ${r.inSitemap ? 'yes' : 'no'} |`), '',
  'This reads server HTML only. It does not measure browser layout, CSS visibility, Lighthouse or Search Console.', ''
].join('\n');
await writeFile(`${output}/serial-sweep.md`, summary);
console.log(JSON.stringify({ output, sitemapCount: urls.length, status200: count(r => r.status === 200), futureLastmods: futureLastmods.length, pagesWithJoinWithoutSrc: count(r => r.joinWithoutSrc?.length), flaggedPages: count(r => r.figureFlags?.length), removedResults }, null, 2));
