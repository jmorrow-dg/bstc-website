#!/usr/bin/env node
// Compare source FAQs, rendered FAQPage nodes and visible answers on every
// blog and event route, then check comparison and main FAQ-capable pages. No packages.
// Usage: node scripts/aeo/check-faq-parity.mjs --base http://localhost:3000
//        node scripts/aeo/check-faq-parity.mjs --source-only
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { visibleText } from "./check-jsonld.mjs";

function scalar(value) {
  const trimmed = value.trim();
  if (trimmed.startsWith('"')) return JSON.parse(trimmed);
  if (trimmed.startsWith("'")) {
    if (!trimmed.endsWith("'")) throw new Error("Unclosed quoted FAQ value");
    return trimmed.slice(1, -1).replace(/''/g, "'");
  }
  return trimmed;
}

export function sourceFaqs(source) {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!match) throw new Error("Missing frontmatter");
  const faqs = [];
  let inFaq = false;
  for (const line of match[1].split(/\r?\n/)) {
    if (line === "faq:") { inFaq = true; continue; }
    if (!inFaq) continue;
    if (/^\S/.test(line)) break;
    const question = line.match(/^  - question:\s*(.+)$/);
    if (question) { faqs.push({ question: scalar(question[1]), answer: "" }); continue; }
    const answer = line.match(/^    answer:\s*(.+)$/);
    if (answer) {
      if (!faqs.length) throw new Error("FAQ answer has no question");
      faqs.at(-1).answer = scalar(answer[1]);
    }
  }
  if (faqs.some(({ question, answer }) => !question || !answer)) {
    throw new Error("Incomplete source FAQ");
  }
  return faqs;
}

function* nodes(value) {
  if (!value || typeof value !== "object") return;
  if (!Array.isArray(value)) yield value;
  for (const child of Object.values(value)) yield* nodes(child);
}

function faqNodes(html) {
  const faqs = [];
  for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)) {
    if (!/\btype\s*=\s*(["'])application\/ld\+json\1/i.test(match[1])) continue;
    const data = JSON.parse(match[2]);
    for (const node of nodes(data)) {
      if ([].concat(node["@type"] ?? []).includes("FAQPage")) faqs.push(node);
    }
  }
  return faqs;
}

function normalise(value) {
  return visibleText(String(value ?? "")).replace(/\s+/g, "").trim();
}

export function inspectRoute(html, expected, label, minQuestions = 0, requiredQuestions = []) {
  const problems = [];
  const faqPages = faqNodes(html);
  if (faqPages.length > 1) problems.push(`${label}: ${faqPages.length} FAQPage nodes`);
  const actual = faqPages.flatMap((page) => [].concat(page.mainEntity ?? []).map((entry) => ({
    question: normalise(entry.name),
    answer: normalise(entry.acceptedAnswer?.text),
  })));
  if (expected && actual.length !== expected.length) {
    problems.push(`${label}: source has ${expected.length} FAQs, schema has ${actual.length}`);
  }
  if (actual.length < minQuestions) {
    problems.push(`${label}: expected at least ${minQuestions} FAQ answers, found ${actual.length}`);
  }
  for (const required of requiredQuestions) {
    if (!actual.some(({ question }) => question === normalise(required))) {
      problems.push(`${label}: required FAQ question absent from schema: ${required}`);
    }
  }
  const visible = normalise(html).replace(/\s+/g, "");
  actual.forEach(({ question, answer }, index) => {
    if (!question || !visible.includes(question.replace(/\s+/g, ""))) {
      problems.push(`${label}: question ${index + 1} absent from visible text`);
    }
    if (!answer || !visible.includes(answer.replace(/\s+/g, ""))) {
      problems.push(`${label}: answer ${index + 1} absent from visible text`);
    }
    if (expected && (question !== normalise(expected[index]?.question) || answer !== normalise(expected[index]?.answer))) {
      problems.push(`${label}: FAQ ${index + 1} differs from source frontmatter`);
    }
  });
  return { problems, questions: actual.length };
}

// This is a source-only check. Markdown links render as their labels, so
// compare that visible label with frontmatter while preserving the wording.
function sourceText(value) {
  return normalise(value.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[\*_`]/g, ""));
}

export function inspectSourceFaqs(source, faqs, label) {
  const frontmatter = source.match(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/);
  if (!frontmatter) throw new Error(`${label}: missing frontmatter`);
  const body = sourceText(source.slice(frontmatter[0].length));
  const problems = [];
  faqs.forEach(({ question, answer }, index) => {
    if (!body.includes(sourceText(question))) problems.push(`${label}: question ${index + 1} absent from source body`);
    if (!body.includes(sourceText(answer))) problems.push(`${label}: answer ${index + 1} absent from source body`);
  });
  return problems;
}

async function routesFromContent() {
  const routes = [];
  for (const family of ["blog", "events"]) {
    const dir = join(process.cwd(), "content", family);
    for (const file of (await readdir(dir)).filter((name) => name.endsWith(".md")).sort()) {
      const source = await readFile(join(dir, file), "utf8");
      routes.push({ route: `/${family}/${file.slice(0, -3)}`, label: `content/${family}/${file}`, expected: sourceFaqs(source), source });
    }
  }
  return routes;
}

async function routesFromCitySource() {
  const source = await readFile(join(process.cwd(), "src/data/city-comparisons.ts"), "utf8");
  const slugs = [...source.matchAll(/^\s+slug:\s*"([a-z0-9-]+)"/gm)].map((match) => match[1]);
  if (!slugs.length || new Set(slugs).size !== slugs.length) {
    throw new Error("Missing or duplicate city comparison slugs");
  }
  return slugs.map((slug) => ({ route: `/bali-vs/${slug}`, label: `city/${slug}`, expected: null, minQuestions: 2 }));
}

async function main() {
  const args = process.argv.slice(2);
  if (args.length === 1 && args[0] === "--source-only") {
    const routes = await routesFromContent();
    const problems = routes.flatMap(({ source, expected, label }) => inspectSourceFaqs(source, expected, label));
    for (const problem of problems) console.error(problem);
    console.log(`SOURCE ONLY: ${routes.length} content files; ${routes.reduce((sum, route) => sum + route.expected.length, 0)} FAQ pairs; ${problems.length} mismatch(es). Rendered parity not checked.`);
    if (problems.length) process.exitCode = 1;
    return;
  }
  let base = "http://localhost:3000";
  if (args.length) {
    if (args.length !== 2 || args[0] !== "--base" || !args[1]) {
      throw new Error("Usage: node scripts/aeo/check-faq-parity.mjs [--base URL | --source-only]");
    }
    base = args[1];
  }
  const routes = [
    ...(await routesFromContent()),
    ...(await routesFromCitySource()),
    ...[
      {
        route: "/events",
        minQuestions: 7,
        requiredQuestions: [
          "What tech events are on in Bali this week?",
          "Is there a founder networking event in Canggu this week?",
          "Are there free startup events in Bali?",
        ],
      },
      { route: "/how-i-build-with-ai", minQuestions: 1 },
      { route: "/community", minQuestions: 1 },
      { route: "/sponsors", minQuestions: 1 },
      { route: "/drinks-and-dinner", minQuestions: 1 },
      { route: "/faq", minQuestions: 1 },
      { route: "/podcast", minQuestions: 1 },
      { route: "/about", minQuestions: 0 },
      { route: "/", minQuestions: 1 },
    ].map(({ route, minQuestions, requiredQuestions }) => ({ route, label: route, expected: null, minQuestions, requiredQuestions })),
  ];
  const problems = [];
  let questions = 0;
  for (const { route, label, expected, minQuestions, requiredQuestions } of routes) {
    try {
      const response = await fetch(new URL(route, base), { redirect: "manual", signal: AbortSignal.timeout(30000) });
      if (response.status !== 200) { problems.push(`${label}: HTTP ${response.status}`); continue; }
      const result = inspectRoute(await response.text(), expected, label, minQuestions, requiredQuestions);
      problems.push(...result.problems);
      questions += result.questions;
    } catch (error) {
      problems.push(`${label}: ${error.message}`);
    }
  }
  for (const problem of problems) console.error(problem);
  console.log(`${routes.length} routes; ${questions} FAQ answers; ${problems.length} mismatch(es)`);
  if (problems.length) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => { console.error(error.message); process.exitCode = 1; });
}
