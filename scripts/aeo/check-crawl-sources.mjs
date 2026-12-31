#!/usr/bin/env node
// Static crawl source check. No server, build, network request or package install.
// Example: node scripts/aeo/check-crawl-sources.mjs --as-of 2026-12-30
import { readFile, readdir } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const site = 'https://www.balistartupandtech.com';

function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value ?? '')) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function baliToday() {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Makassar', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(new Date());
  const part = (type) => parts.find((entry) => entry.type === type)?.value;
  return `${part('year')}-${part('month')}-${part('day')}`;
}

function robotsGroups(source) {
  const groups = [];
  let agents = [], rules = [];
  const finish = () => {
    if (agents.length) groups.push({ agents, rules });
    agents = []; rules = [];
  };
  for (const line of [...source.split(/\r?\n/), '']) {
    const text = line.trim();
    if (!text) { finish(); continue; }
    if (text.startsWith('#')) continue;
    const directive = text.match(/^(User-agent|Allow|Disallow):\s*(.*)$/i);
    if (!directive) continue;
    const kind = directive[1].toLowerCase();
    if (kind === 'user-agent') agents.push(directive[2]);
    else rules.push(`${kind}:${directive[2]}`);
  }
  return groups;
}

function frontmatterValue(source, key) {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!match) return null;
  const line = match[1].split(/\r?\n/).find((entry) => entry.startsWith(`${key}:`));
  return line?.slice(key.length + 1).trim().match(/^["']?([^"'\s#]+)/)?.[1] ?? null;
}

async function main() {
  const args = process.argv.slice(2);
  let asOf = baliToday();
  while (args.length) {
    const flag = args.shift();
    if (flag !== '--as-of' || !args.length) throw new Error(`Expected --as-of YYYY-MM-DD, got ${flag}`);
    asOf = args.shift();
  }
  if (!validDate(asOf)) throw new Error(`Invalid as-of date: ${asOf}`);

  const errors = [];
  const [robots, sitemap, constants] = await Promise.all([
    readFile(join(root, 'public/robots.txt'), 'utf8'),
    readFile(join(root, 'src/app/sitemap.ts'), 'utf8'),
    readFile(join(root, 'src/lib/constants.ts'), 'utf8'),
  ]);
  if (!constants.includes(`url: "${site}"`)) errors.push('SITE.url is not the canonical www URL');
  if (robots.match(/^Sitemap:/gm)?.length !== 1 || !robots.includes(`Sitemap: ${site}/sitemap.xml`)) {
    errors.push('robots.txt must declare one canonical www sitemap');
  }
  const groups = robotsGroups(robots);
  if (!groups.some((group) => group.agents.includes('*'))) errors.push('robots.txt has no wildcard group');
  for (const group of groups) {
    for (const rule of ['allow:/', 'allow:/api/og', 'disallow:/api/']) {
      if (!group.rules.includes(rule)) errors.push(`${group.agents.join(', ')}: missing ${rule}`);
    }
  }
  if (!sitemap.includes('const BASE_URL = SITE.url;')) errors.push('Sitemap does not use SITE.url');
  for (const route of ['/community', '/events', '/blog', '/faq', '/about', '/how-i-build-with-ai']) {
    if (!sitemap.includes('`${BASE_URL}' + route + '`')) errors.push(`Sitemap omits ${route}`);
  }
  if (sitemap.includes('`${BASE_URL}/join`')) errors.push('Sitemap lists the noindex join form');
  if (!sitemap.includes('event.frontmatter.updated ? eventLastModified(event.frontmatter.updated) : undefined')) {
    errors.push('Event lastModified is not guarded by the verified edit date');
  }

  const blogDir = join(root, 'content/blog');
  const files = (await readdir(blogDir)).filter((file) => file.endsWith('.md'));
  for (const file of files) {
    const source = await readFile(join(blogDir, file), 'utf8');
    const slug = frontmatterValue(source, 'slug');
    const date = frontmatterValue(source, 'date');
    const updated = frontmatterValue(source, 'updated');
    if (slug !== file.slice(0, -3)) errors.push(`${file}: slug ${slug ?? '(missing)'} does not match filename`);
    if (!validDate(date)) errors.push(`${file}: invalid publication date ${date ?? '(missing)'}`);
    if (updated && !validDate(updated)) errors.push(`${file}: invalid update date ${updated}`);
    if (validDate(date) && date > asOf) errors.push(`${file}: future publication date ${date}`);
    if (validDate(updated) && updated > asOf) errors.push(`${file}: future update date ${updated}`);
    if (validDate(date) && validDate(updated) && updated < date) errors.push(`${file}: update predates publication`);
  }

  console.log(`${groups.length} robots groups and ${files.length} blog dates checked as of ${asOf}`);
  console.log('Breadcrumb source gaps under PR #80: /faq and /about');
  for (const error of errors) console.error(error);
  if (errors.length) process.exitCode = 1;
}

main().catch((error) => { console.error(error.message); process.exitCode = 1; });
