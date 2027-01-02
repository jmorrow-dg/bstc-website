import { readdir, readFile } from 'node:fs/promises';
import { join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const DEFAULT_EVENTS = fileURLToPath(new URL('../../content/events/', import.meta.url));
const DAY_MS = 24 * 60 * 60 * 1000;
const todayInWita = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Makassar' }).format(new Date());

function utcDay(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value ?? '');
  if (!match) return null;
  const timestamp = Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return new Date(timestamp).toISOString().slice(0, 10) === value ? timestamp : null;
}

async function markdownFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = await Promise.all(entries.map(entry => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? markdownFiles(path) : entry.isFile() && entry.name.endsWith('.md') ? [path] : [];
  }));
  return files.flat();
}

export async function eventHorizon({ eventsDir = DEFAULT_EVENTS, today = todayInWita() } = {}) {
  const todayTimestamp = utcDay(today);
  if (todayTimestamp === null) throw new Error(`Invalid date: ${today}`);

  const buckets = { past: [], '0-7': [], '8-30': [], '31-90': [], over90: [] };
  for (const path of await markdownFiles(eventsDir)) {
    const source = await readFile(path, 'utf8');
    const frontmatter = source.match(/^---\s*\n([\s\S]*?)\n---\s*(?:\n|$)/)?.[1];
    if (!frontmatter) continue;
    const slug = frontmatter.match(/^slug:\s*["']?([^"'\s]+)["']?\s*$/m)?.[1];
    const date = frontmatter.match(/^date:\s*["']?(\d{4}-\d{2}-\d{2})["']?\s*$/m)?.[1];
    const timestamp = utcDay(date);
    if (!slug || timestamp === null) continue;

    const daysAhead = Math.round((timestamp - todayTimestamp) / DAY_MS);
    const bucket = daysAhead < 0 ? 'past' : daysAhead <= 7 ? '0-7' : daysAhead <= 30 ? '8-30' : daysAhead <= 90 ? '31-90' : 'over90';
    buckets[bucket].push({ url: `/events/${slug}`, date, daysAhead, file: relative(eventsDir, path).split(sep).join('/') });
  }

  for (const events of Object.values(buckets)) events.sort((a, b) => a.date.localeCompare(b.date) || a.url.localeCompare(b.url));
  return { today, counts: Object.fromEntries(Object.entries(buckets).map(([bucket, events]) => [bucket, events.length])), buckets };
}

async function main() {
  const args = process.argv.slice(2);
  const eventsDir = args.find(arg => !arg.startsWith('--'));
  const todayArg = args.find(arg => arg.startsWith('--today='))?.slice('--today='.length);
  const report = await eventHorizon({ ...(eventsDir ? { eventsDir: resolve(eventsDir) } : {}), ...(todayArg ? { today: todayArg } : {}) });
  console.log(`Event dates relative to ${report.today}`);
  for (const [bucket, count] of Object.entries(report.counts)) console.log(`${bucket}: ${count}`);
  console.log('URLs more than 90 days ahead:');
  for (const event of report.buckets.over90) console.log(`${event.url} (${event.date})`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
