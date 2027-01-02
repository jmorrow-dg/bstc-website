#!/usr/bin/env node
// Read-only check of the dated event sources used by Event JSON-LD.
// Example: node scripts/aeo/check-event-source-dates.mjs --as-of 2026-12-30 --expected-next-how-i-ai 2027-02-03 --no-upcoming-month 2027-01
import { readFile, readdir } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const eventDir = join(root, 'content/events');

function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value ?? '')) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function validTimestamp(value) {
  return typeof value === 'string' &&
    /^\d{4}-\d{2}-\d{2}T([01]\d|2[0-3]):[0-5]\d(:[0-5]\d(\.\d+)?)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/.test(value) &&
    validDate(value.slice(0, 10)) &&
    !Number.isNaN(Date.parse(value));
}

function baliToday() {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Makassar', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(new Date());
  const part = (type) => parts.find((entry) => entry.type === type)?.value;
  return `${part('year')}-${part('month')}-${part('day')}`;
}

function frontmatter(source, file) {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!match) throw new Error(`${file}: missing frontmatter`);
  const fields = {};
  for (const line of match[1].split(/\r?\n/)) {
    const field = line.match(/^([A-Za-z][\w-]*):\s*(.*)$/);
    if (!field) continue;
    const raw = field[2].trim();
    const value = raw.match(/^"([^"]*)"/)?.[1] ??
      raw.match(/^'([^']*)'/)?.[1] ?? raw.split(/\s+#/)[0].trim();
    fields[field[1]] = value;
  }
  return fields;
}

function options(args) {
  const result = { asOf: baliToday() };
  while (args.length) {
    const flag = args.shift();
    if (!['--as-of', '--expected-next-how-i-ai', '--no-upcoming-month'].includes(flag)) {
      throw new Error(`Unknown option: ${flag}`);
    }
    const value = args.shift();
    if (!value) throw new Error(`Missing value for ${flag}`);
    if (flag === '--as-of') result.asOf = value;
    if (flag === '--expected-next-how-i-ai') result.expectedNext = value;
    if (flag === '--no-upcoming-month') result.blockedMonth = value;
  }
  if (!validDate(result.asOf)) throw new Error(`Invalid --as-of date: ${result.asOf}`);
  if (result.expectedNext && !validDate(result.expectedNext)) throw new Error(`Invalid expected date: ${result.expectedNext}`);
  if (result.blockedMonth && !/^\d{4}-(0[1-9]|1[0-2])$/.test(result.blockedMonth)) {
    throw new Error(`Invalid --no-upcoming-month: ${result.blockedMonth}`);
  }
  return result;
}

async function main() {
  const { asOf, expectedNext, blockedMonth } = options(process.argv.slice(2));
  const files = (await readdir(eventDir)).filter((name) => name.endsWith('.md'));
  const errors = [];
  const slugs = new Set();
  const future = [];
  let elapsedWithUpcomingStatus = 0;

  for (const file of files) {
    let event;
    try { event = frontmatter(await readFile(join(eventDir, file), 'utf8'), file); }
    catch (error) { errors.push(error.message); continue; }
    if (!validDate(event.date)) errors.push(`${file}: invalid date ${event.date ?? '(missing)'}`);
    if (!event.slug) errors.push(`${file}: missing slug`);
    else if (event.slug !== file.slice(0, -3)) errors.push(`${file}: slug ${event.slug} does not match filename`);
    else if (slugs.has(event.slug)) errors.push(`${file}: duplicate slug ${event.slug}`);
    else slugs.add(event.slug);
    if (!event.time || !/^([01]\d|2[0-3]):[0-5]\d$/.test(event.time)) errors.push(`${file}: invalid or missing start time ${event.time ?? '(missing)'}`);
    if (event.endTime && !/^([01]\d|2[0-3]):[0-5]\d$/.test(event.endTime)) errors.push(`${file}: invalid end time ${event.endTime}`);
    if (event.time && event.endTime && event.endTime <= event.time) errors.push(`${file}: end time does not follow start time`);
    if (event.announced) {
      if (!validTimestamp(event.announced)) errors.push(`${file}: invalid announced timestamp ${event.announced}`);
      else if (validDate(event.date) && /^([01]\d|2[0-3]):[0-5]\d$/.test(event.time ?? '') &&
        Date.parse(event.announced) > Date.parse(`${event.date}T${event.time}:00+08:00`)) {
        errors.push(`${file}: announcement follows event start`);
      }
    }
    if (!validDate(event.date)) continue;
    if (event.date < asOf && event.status === 'upcoming') elapsedWithUpcomingStatus++;
    if (event.date >= asOf && event.status === 'completed') errors.push(`${file}: completed status has a future date`);
    if (event.date >= asOf && event.status === 'upcoming') future.push({ file, ...event });
  }

  future.sort((a, b) => a.date.localeCompare(b.date) || (a.slug ?? '').localeCompare(b.slug ?? ''));
  const nextHowIAi = future.find((event) => event.type === 'how-i-build-with-ai');
  if (expectedNext && nextHowIAi?.date !== expectedNext) {
    errors.push(`Next How I AI is ${nextHowIAi?.date ?? '(none)'}, expected ${expectedNext}`);
  }
  if (blockedMonth) {
    for (const event of future.filter((item) => item.date.startsWith(blockedMonth))) {
      errors.push(`${event.file}: upcoming event in blocked month ${blockedMonth}`);
    }
  }
  console.log(`${files.length} event files checked as of ${asOf}; ${future.length} future upcoming events`);
  console.log(`Next How I AI: ${nextHowIAi ? `${nextHowIAi.date} (${nextHowIAi.file})` : 'none'}`);
  console.log(`${elapsedWithUpcomingStatus} elapsed files retain upcoming frontmatter; page state is derived from the Bali date`);
  for (const error of errors) console.error(error);
  if (errors.length) process.exitCode = 1;
}

main().catch((error) => { console.error(error.message); process.exitCode = 1; });
