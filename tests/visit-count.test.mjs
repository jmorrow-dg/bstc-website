// Page-load counts (21 Dec 2026): src/lib/visit-count.mjs, sent by
// src/components/layout/VisitCount.tsx from the root layout. Run with the rest: npm test
//
// One count per page load to the community's own counter: the kind of page and
// how the load arrived (search engine, AI assistant, direct, another site, or one
// of our own pages). Counts only. These tests hold that line: nothing about the
// visitor or the address is sent, automated browsers and hidden tabs are skipped,
// only the live site counts, and a failure is silent.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  VISIT_COUNT_URL,
  arrivedBy,
  cameFrom,
  isAutomated,
  pageFamily,
  sendVisitCount,
  visitFields,
} from "../src/lib/visit-count.mjs";

const root = path.resolve(import.meta.dirname, "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");

const CHROME =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

// A browser on the live site, with the tab showing. Each test changes one thing.
function browser(over = {}) {
  const sent = [];
  const win = {
    location: {
      hostname: "www.balistartupandtech.com",
      pathname: "/blog/banking-in-bali-for-foreigners",
      search: "",
      ...over.location,
    },
    document: { referrer: "", visibilityState: "visible", ...over.document },
    navigator: {
      userAgent: CHROME,
      webdriver: false,
      sendBeacon: (url, body) => {
        sent.push({ url, body: String(body) });
        return true;
      },
      ...over.navigator,
    },
  };
  return { win, sent };
}

test("each page is counted by its kind, never its address", () => {
  const kinds = {
    "/": "home",
    "/blog": "blog",
    "/blog/banking-in-bali-for-foreigners": "post",
    "/events": "events",
    "/events/how-i-ai-edition-29": "event",
    "/how-i-build-with-ai": "how-i-ai",
    "/how-i-build-with-ai/how-i-ai-edition-20": "event",
    "/drinks-and-dinner": "drinks-dinner",
    "/bali-vs/da-nang": "bali-vs",
    "/perks": "perks",
    "/perks/": "perks",
    "/sponsors/apply": "sponsors",
    "/members": "members",
    "/wp-login.php": "other",
    "/no-such-page": "other",
    "": "home",
  };
  for (const [pathname, kind] of Object.entries(kinds)) {
    assert.equal(pageFamily(pathname), kind, pathname);
  }
});

test("every section of the site has a name, so a new one can't count as 'other' unnoticed", () => {
  const app = path.join(root, "src/app");
  const sections = fs
    .readdirSync(app, { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name !== "api")
    .filter((d) => fs.readdirSync(path.join(app, d.name), { recursive: true }).some((f) => /(^|\/)page\.tsx$/.test(f)))
    .map((d) => d.name);
  assert.ok(sections.length >= 15, `found the site's sections (${sections.length})`);
  for (const section of sections) {
    assert.notEqual(pageFamily(`/${section}`), "other", `/${section} needs a name in src/lib/visit-count.mjs`);
  }
});

test("how a load arrived: search engines and AI assistants by name, then direct or other", () => {
  const ref = {
    "www.google.com": "search-google-ref",
    "google.com.au": "search-google-ref",
    "www.bing.com": "search-bing-ref",
    "duckduckgo.com": "search-duckduckgo-ref",
    "search.brave.com": "search-brave-ref",
    "au.search.yahoo.com": "search-yahoo-ref",
    "chatgpt.com": "ai-chatgpt-ref",
    "chat.openai.com": "ai-chatgpt-ref",
    "www.perplexity.ai": "ai-perplexity-ref",
    "claude.ai": "ai-claude-ref",
    "gemini.google.com": "ai-gemini-ref",
    "copilot.microsoft.com": "ai-copilot-ref",
    "mail.google.com": "other-ref",
    "www.linkedin.com": "other-ref",
  };
  for (const [host, group] of Object.entries(ref)) assert.equal(cameFrom(host, ""), group, host);
  // No referrer: only the link's own tag can name where it came from.
  assert.equal(cameFrom("", "chatgpt.com"), "ai-chatgpt-tag");
  assert.equal(cameFrom("", "perplexity.ai"), "ai-perplexity-tag");
  assert.equal(cameFrom("", "partner-outpost"), "other-tag");
  assert.equal(cameFrom("", ""), "direct");
  assert.equal(cameFrom("", null), "direct");
  // The referrer wins over a tag.
  assert.equal(cameFrom("www.google.com", "chatgpt.com"), "search-google-ref");
});

test("the first load reads the referrer, then utm_source, then src; our own pages are 'in'", () => {
  const first = (referrer, search = "") => arrivedBy({ referrer, search, firstLoad: true });
  assert.equal(first("https://www.google.com/"), "search-google-ref");
  assert.equal(first("https://chatgpt.com/c/abc"), "ai-chatgpt-ref");
  assert.equal(first("", "?utm_source=chatgpt.com"), "ai-chatgpt-tag");
  assert.equal(first("", "?src=partner-outpost"), "other-tag");
  assert.equal(first("", "?utm_source=perplexity.ai&src=partner-outpost"), "ai-perplexity-tag", "utm_source before src");
  assert.equal(first(""), "direct");
  assert.equal(first("not a url"), "direct", "a referrer that can't be read counts as none");
  assert.equal(first("https://www.balistartupandtech.com/perks"), "in");
  assert.equal(first("https://balistartupandtech.com/join?src=nav"), "in");
  // A move between pages without a reload is never a landing, whatever the first referrer was.
  assert.equal(arrivedBy({ referrer: "https://www.google.com/", search: "", firstLoad: false }), "in");
});

test("a count is three fields: the door, the step, and kind_arrival", () => {
  const { win } = browser({ document: { referrer: "https://www.google.com/search?q=open+bank+account+bali" } });
  assert.deepEqual(visitFields(win, true), { door: "bstc-site", src: "post_search-google-ref", step: "page" });
  const home = browser({ location: { pathname: "/", search: "?utm_source=chatgpt.com" } });
  assert.deepEqual(visitFields(home.win, true), { door: "bstc-site", src: "home_ai-chatgpt-tag", step: "page" });
  assert.deepEqual(visitFields(browser({ location: { pathname: "/perks" } }).win, false), {
    door: "bstc-site",
    src: "perks_in",
    step: "page",
  });
});

test("nothing about the visitor or the address is in a count", () => {
  const { win, sent } = browser({
    location: { search: "?utm_source=chatgpt.com&email=someone%40example.com" },
    document: { referrer: "https://www.google.com/search?q=private+words" },
  });
  assert.equal(sendVisitCount(win, true), true);
  assert.equal(sent.length, 1);
  const fields = new URLSearchParams(sent[0].body);
  assert.deepEqual([...fields.keys()].sort(), ["door", "src", "step"]);
  for (const leak of ["banking", "private", "someone", "example", "google.com", "balistartupandtech", "Mozilla"]) {
    assert.ok(!sent[0].body.includes(leak), `${leak} isn't sent`);
  }
});

test("every tag fits the counter: kind up to 16 characters, the whole tag up to 40", () => {
  const paths = [
    "/",
    "/blog",
    "/blog/x",
    "/events",
    "/events/x",
    "/how-i-build-with-ai",
    "/how-i-build-with-ai/x",
    "/drinks-and-dinner",
    "/bali-vs/x",
    "/perks",
    "/members",
    "/community",
    "/about",
    "/faq",
    "/sponsors",
    "/podcast",
    "/resources",
    "/leadership",
    "/contact",
    "/privacy",
    "/anything-else",
  ];
  const longest = ["search-duckduckgo-ref", "search-startpage-tag", "ai-perplexity-ref", "other-ref", "direct", "in"];
  for (const p of paths) {
    const kind = pageFamily(p);
    assert.match(kind, /^[a-z0-9-]{1,16}$/, p);
    for (const group of longest) assert.ok(`${kind}_${group}`.length <= 40, `${kind}_${group}`);
  }
});

test("automated browsers, hidden tabs and anything but the live site are never counted", () => {
  const skipped = {
    "a hidden tab": { document: { visibilityState: "hidden" } },
    "a prerendered page": { document: { visibilityState: "prerender" } },
    "an automated browser": { navigator: { webdriver: true } },
    "a crawler": { navigator: { userAgent: "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)" } },
    "a headless browser": { navigator: { userAgent: CHROME.replace("Chrome/", "HeadlessChrome/") } },
    "a speed test": { navigator: { userAgent: `${CHROME} Chrome-Lighthouse` } },
    "a browser with no beacon": { navigator: { sendBeacon: undefined } },
    "a preview build": { location: { hostname: "bstc-website-git-some-branch.vercel.app" } },
    "a local copy": { location: { hostname: "localhost" } },
  };
  for (const [name, over] of Object.entries(skipped)) {
    const { win, sent } = browser(over);
    assert.equal(visitFields(win, true), null, name);
    assert.equal(sendVisitCount(win, true), false, name);
    assert.equal(sent.length, 0, name);
  }
  assert.equal(isAutomated({ userAgent: CHROME, webdriver: false, sendBeacon() {} }), false);
  for (const host of ["www.balistartupandtech.com", "balistartupandtech.com"]) {
    assert.ok(visitFields(browser({ location: { hostname: host } }).win, true), host);
  }
});

test("with no address set, nothing is sent", () => {
  for (const off of ["", null]) {
    const { win, sent } = browser();
    assert.equal(sendVisitCount(win, true, off), false);
    assert.equal(sent.length, 0);
  }
});

test("a failure is silent: the page never sees an error", () => {
  const throws = browser({
    navigator: {
      sendBeacon() {
        throw new Error("blocked");
      },
    },
  });
  assert.doesNotThrow(() => sendVisitCount(throws.win, true));
  assert.equal(sendVisitCount(throws.win, true), false);
  assert.doesNotThrow(() => sendVisitCount({}, true), "no browser at all");
  assert.doesNotThrow(() => sendVisitCount(undefined, true));
  assert.equal(sendVisitCount(browser({ navigator: { sendBeacon: () => false } }).win, true), false);
});

// The live site's hosts, as src/lib/constants.ts names them.
test("the live hosts are the site's own domain, with and without www", () => {
  const domain = /domain: "([^"]+)"/.exec(read("src/lib/constants.ts"))[1];
  const lib = read("src/lib/visit-count.mjs");
  assert.ok(lib.includes(`"${domain}"`) && lib.includes(`"www.${domain}"`));
});

// On since 21 Dec 2026. Moving or switching off the counter is its own PR, which
// changes this test too, so it never moves as a side effect of some other change.
test("it ships on: counts go to the community's own counter", () => {
  assert.equal(VISIT_COUNT_URL, "https://bstc-community-bot.fly.dev/api/door");
});

test("the layout mounts the counter once, and it works after the page has painted", () => {
  const layout = read("src/app/layout.tsx");
  assert.equal(layout.match(/<VisitCount \/>/g)?.length, 1);
  const component = read("src/components/layout/VisitCount.tsx");
  assert.match(component, /^"use client";/);
  assert.match(component, /useEffect\(/, "an effect runs after the page has painted");
  assert.match(component, /return null;/, "it draws nothing");
  const imports = [...component.matchAll(/from "([^"]+)"/g)].map((m) => m[1]).sort();
  assert.deepEqual(imports, ["@/lib/visit-count.mjs", "next/navigation", "react"], "no new dependency");
});

test("no cookie, no storage and no id, in the counter or its component", () => {
  for (const rel of ["src/lib/visit-count.mjs", "src/components/layout/VisitCount.tsx"]) {
    const code = read(rel)
      .split("\n")
      .filter((line) => !/^\s*(\/\/|\*|\/\*)/.test(line))
      .join("\n");
    assert.doesNotMatch(code, /cookie|localStorage|sessionStorage|indexedDB|randomUUID|Math\.random|fetch\(/, rel);
  }
});
