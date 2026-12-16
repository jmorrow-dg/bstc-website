#!/usr/bin/env node
// Compare source FAQs, rendered FAQPage nodes and visible answers on every
// blog and event route, then check the main FAQ-capable pages. No packages.
// Usage: node scripts/aeo/check-faq-parity.mjs --base http://localhost:3000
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

function inspectRoute(html, expected, label) {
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

async function routesFromContent() {
  const routes = [];
  for (const family of ["blog", "events"]) {
    const dir = join(process.cwd(), "content", family);
    for (const file of (await readdir(dir)).filter((name) => name.endsWith(".md")).sort()) {
      const source = await readFile(join(dir, file), "utf8");
      routes.push({ route: `/${family}/${file.slice(0, -3)}`, label: `content/${family}/${file}`, expected: sourceFaqs(source) });
    }
  }
  return routes;
}

async function main() {
  const args = process.argv.slice(2);
  let base = "http://localhost:3000";
  if (args.length) {
    if (args.length !== 2 || args[0] !== "--base" || !args[1]) {
      throw new Error("Usage: node scripts/aeo/check-faq-parity.mjs [--base URL]");
    }
    base = args[1];
  }
  const routes = [
    ...(await routesFromContent()),
    ...["/events", "/faq", "/about", "/"].map((route) => ({ route, label: route, expected: null })),
  ];
  const problems = [];
  let questions = 0;
  for (const { route, label, expected } of routes) {
    try {
      const response = await fetch(new URL(route, base), { redirect: "manual", signal: AbortSignal.timeout(30000) });
      if (response.status !== 200) { problems.push(`${label}: HTTP ${response.status}`); continue; }
      const result = inspectRoute(await response.text(), expected, label);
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
