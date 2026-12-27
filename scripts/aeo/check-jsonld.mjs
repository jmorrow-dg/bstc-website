#!/usr/bin/env node
// Usage: node scripts/aeo/check-jsonld.mjs --base http://localhost:3000 / /faq
// --sitemap checks all routes in the base URL's sitemap. Exit 1 means QA failed.
// Event nodes are counted by field (endDate, isAccessibleForFree, organizer and its url, contributor, offers).
// --strict-events also requires a venue organizer and URL, the BSTC contributor, free entry,
// and zero-price offers with a zone-qualified validFrom before startDate when offers are present.
import { pathToFileURL } from 'node:url';

const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '\u2013', mdash: '\u2014', rsquo: '\u2019', lsquo: '\u2018', rdquo: '\u201d', ldquo: '\u201c' };
export function decode(text) {
  return text.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (all, key) => {
    if (!key.startsWith('#')) return entities[key] ?? all;
    const value = key[1].toLowerCase() === 'x' ? parseInt(key.slice(2), 16) : Number(key.slice(1));
    return value > 0 && value <= 0x10ffff ? String.fromCodePoint(value) : all;
  });
}
export function visibleText(html) {
  return decode(html.replace(/<!--[^]*?-->/g, '').replace(/<(script|style|template)\b[^>]*>[^]*?<\/\1\s*>/gi, '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
}
function* nodes(value) {
  if (!value || typeof value !== 'object') return;
  if (!Array.isArray(value)) yield value;
  for (const child of Object.values(value)) yield* nodes(child);
}
export function hasZoneDateTime(value) {
  if (typeof value !== 'string') return false;
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})T([01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/);
  if (!match || Number.isNaN(Date.parse(value))) return false;
  const [year, month, day] = match.slice(1, 4).map(Number);
  const calendarDate = new Date(Date.UTC(year, month - 1, day));
  return calendarDate.getUTCFullYear() === year &&
    calendarDate.getUTCMonth() + 1 === month &&
    calendarDate.getUTCDate() === day;
}
export function inspect(html) {
  const errors = [];
  let blocks = 0, breadcrumbs = 0, answers = 0;
  const events = [];
  const squashed = visibleText(html).replace(/\s+/g, '');
  for (const match of html.matchAll(/<script\b([^>]*)>([^]*?)<\/script\s*>/gi)) {
    if (!/\btype\s*=\s*(["'])application\/ld\+json\1/i.test(match[1])) continue;
    blocks++;
    let data;
    try { data = JSON.parse(match[2]); } catch (error) { errors.push(`JSON parse: ${error.message}`); continue; }
    for (const node of nodes(data)) {
      const types = [].concat(node['@type'] ?? []);
      if (types.some(type => ['AggregateRating', 'Review'].includes(type))) errors.push('Forbidden Review/AggregateRating');
      if (types.includes('BreadcrumbList')) {
        breadcrumbs++;
        for (const item of node.itemListElement ?? []) if (!item.item) errors.push('Breadcrumb item URL missing');
      }
      if (types.includes('Event')) {
        const offers = [].concat(node.offers ?? []);
        const organizerName = node.organizer?.name ?? '';
        const organizerUrl = node.organizer?.url ?? '';
        events.push({
          id: typeof node['@id'] === 'string' ? node['@id'] : '',
          endDate: Boolean(node.endDate),
          free: node.isAccessibleForFree === true,
          organizer: Boolean(organizerName),
          organizerUrl: /^https?:\/\//.test(organizerUrl),
          organizerIsBstc: organizerName === 'Bali Startup & Tech Community' || organizerName === 'BSTC' ||
            String(organizerUrl).includes('balistartupandtech.com') ||
            node.organizer?.['@id'] === 'https://www.balistartupandtech.com#organization',
          contributor: Boolean(node.contributor),
          contributorIsBstc: node.contributor?.['@id'] === 'https://www.balistartupandtech.com#organization' &&
            node.contributor?.name === 'Bali Startup & Tech Community',
          offers: offers.length > 0,
          priceZero: offers.length > 0 && offers.every(offer => String(offer.price) === '0'),
          offerValidFrom: offers.length > 0 && offers.every(offer => hasZoneDateTime(offer.validFrom)),
          offerValidFromBeforeStart: offers.length > 0 && offers.every(offer =>
            hasZoneDateTime(offer.validFrom) &&
            typeof node.startDate === 'string' &&
            !Number.isNaN(Date.parse(node.startDate)) &&
            Date.parse(offer.validFrom) <= Date.parse(node.startDate)
          ),
          currencies: offers.map(offer => offer.priceCurrency).filter(Boolean),
        });
      }
      if (types.includes('FAQPage')) {
        for (const question of [].concat(node.mainEntity ?? [])) {
          for (const answer of [].concat(question.acceptedAnswer ?? [])) {
            answers++;
            const text = typeof answer.text === 'string' ? visibleText(answer.text) : '';
            // Tags become spaces in visibleText, so a link inside brackets gains spaces. Compare without whitespace.
            if (!text || !squashed.includes(text.replace(/\s+/g, ''))) errors.push(`FAQ answer absent: ${question.name}`);
          }
        }
      }
    }
  }
  if (breadcrumbs > 1) errors.push(`${breadcrumbs} BreadcrumbLists`);
  return { blocks, breadcrumbs, answers, events, errors };
}
async function main() {
  const args = process.argv.slice(2);
  let base = 'http://localhost:3000', sitemap = false, strictEvents = false;
  const routes = [];
  while (args.length) {
    const arg = args.shift();
    if (arg === '--base' || arg === '--base-url') { base = args.shift(); if (!base) throw new Error('Missing base URL'); }
    else if (arg === '--sitemap') sitemap = true;
    else if (arg === '--strict-events') strictEvents = true;
    else if (arg === '--help') { console.log('Usage: node scripts/aeo/check-jsonld.mjs [--base URL] [--sitemap] [--strict-events] [/route ...]'); return; }
    else if (arg.startsWith('--')) throw new Error(`Unknown option: ${arg}`);
    else routes.push(arg);
  }
  if (sitemap) {
    const response = await fetch(new URL('/sitemap.xml', base), { signal: AbortSignal.timeout(30000) });
    if (!response.ok) throw new Error(`Sitemap HTTP ${response.status}`);
    const xml = await response.text();
    for (const match of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) routes.push(new URL(decode(match[1])).pathname);
    if (!routes.length) throw new Error('Sitemap has no routes');
  }
  if (!routes.length) routes.push('/', '/events', '/blog', '/faq', '/community', '/how-i-build-with-ai', '/leadership');
  const rows = [];
  const eventTotals = { nodes: 0, routes: 0, endDate: 0, free: 0, organizer: 0, organizerUrl: 0, contributor: 0, contributorIsBstc: 0, offers: 0, priceZero: 0, offerValidFrom: 0, offerValidFromBeforeStart: 0 };
  const eventIds = new Set();
  const currencies = {};
  let failed = 0;
  for (const route of [...new Set(routes)]) {
    try {
      const response = await fetch(new URL(route, base), { redirect: 'manual', signal: AbortSignal.timeout(30000) });
      const result = inspect(await response.text());
      if (response.status !== 200) result.errors.unshift(`HTTP ${response.status}`);
      if (!result.blocks) result.errors.push('No JSON-LD blocks');
      if (result.events.length) eventTotals.routes++;
      for (const event of result.events) {
        eventTotals.nodes++;
        if (event.id) eventIds.add(event.id);
        for (const key of ['endDate', 'free', 'organizer', 'organizerUrl', 'contributor', 'contributorIsBstc', 'offers', 'priceZero', 'offerValidFrom', 'offerValidFromBeforeStart']) if (event[key]) eventTotals[key]++;
        for (const currency of event.currencies) currencies[currency] = (currencies[currency] ?? 0) + 1;
        if (strictEvents && !event.free) result.errors.push('Event is not isAccessibleForFree');
        if (strictEvents && !event.organizer) result.errors.push('Event has no organizer');
        if (strictEvents && !event.organizerUrl) result.errors.push('Event organizer has no URL');
        if (strictEvents && event.organizerIsBstc) result.errors.push('Event organizer must be the venue, not BSTC');
        if (strictEvents && !event.contributorIsBstc) result.errors.push('Event contributor must identify BSTC');
        if (strictEvents && event.offers && !event.priceZero) result.errors.push('Event offer price is not 0');
        if (strictEvents && event.offers && !event.offerValidFrom) result.errors.push('Event offer validFrom missing or invalid');
        if (strictEvents && event.offers && event.offerValidFrom && !event.offerValidFromBeforeStart) result.errors.push('Event offer validFrom is after startDate');
      }
      if (result.errors.length) failed++;
      rows.push({ route, status: response.status, blocks: result.blocks, breadcrumbs: result.breadcrumbs, answers: result.answers, events: result.events.length, result: result.errors.length ? 'FAIL' : 'PASS' });
      for (const error of result.errors) console.error(`${route}: ${error}`);
    } catch (error) { failed++; rows.push({ route, result: 'FAIL' }); console.error(`${route}: ${error.message}`); }
  }
  console.table(rows);
  if (eventTotals.nodes) {
    const t = eventTotals;
    console.log(`Events: ${t.nodes} nodes (${eventIds.size} distinct @ids) on ${t.routes} routes; endDate ${t.endDate}, isAccessibleForFree ${t.free}, organizer ${t.organizer} (with url ${t.organizerUrl}), contributor ${t.contributor} (BSTC identity ${t.contributorIsBstc}), offers ${t.offers} (price 0: ${t.priceZero}; validFrom with zone: ${t.offerValidFrom}; validFrom before start: ${t.offerValidFromBeforeStart}; currency ${JSON.stringify(currencies)})`);
  }
  console.log(`${new Date().toISOString()}: ${rows.length} routes; ${failed} failed`);
  if (failed) process.exitCode = 1;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main().catch(error => { console.error(error.message); process.exitCode = 1; });
