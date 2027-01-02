// Page-load counts (21 Dec 2026). One count per page load goes to the
// community's own counter, the one the /join page already uses for its form
// steps: which kind of page it was (home, a blog post, an event page), and how
// the load arrived (a search engine, an AI assistant, another site, direct, or
// one of our own pages). That's how we see which pages people land on.
//
// Counts only. No cookie, no storage and no id, and nothing about the visitor
// or the address is sent: not the path, not the query string, not the
// referring page. Automated browsers and hidden tabs are skipped, and only the
// live site counts, so previews and local copies never add to the numbers.
// Same labels as remotebuilders.io's pages, so both sites read the same way.
//
// Plain JavaScript, so tests/visit-count.test.mjs can import it with no build
// step.

// Where counts go. Set it to "" to switch counting off: nothing is sent, and
// the page behaves exactly as it did before. Changing it is its own PR, which
// changes the "it ships on" test too.
/** @type {string} */
export const VISIT_COUNT_URL = "https://bstc-community-bot.fly.dev/api/door";

// The counter keeps page loads apart from the join form's steps.
const DOOR = "bstc-site";
const STEP = "page";

// Only these hosts count (SITE.domain in src/lib/constants.ts, with and
// without www).
const LIVE_HOSTS = ["balistartupandtech.com", "www.balistartupandtech.com"];

// The kind of page, by its top-level section. Short names: the counter takes a
// kind of up to 16 characters. A section added to src/app needs a line here
// (a test checks), or its pages count as "other".
const SECTIONS = new Map([
  ["", "home"],
  ["about", "about"],
  ["bali-vs", "bali-vs"],
  ["blog", "blog"],
  ["community", "community"],
  ["contact", "contact"],
  ["drinks-and-dinner", "drinks-dinner"],
  ["events", "events"],
  ["faq", "faq"],
  ["how-i-build-with-ai", "how-i-ai"],
  ["leadership", "leadership"],
  ["members", "members"],
  ["perks", "perks"],
  ["podcast", "podcast"],
  ["privacy", "privacy"],
  ["resources", "resources"],
  ["sponsors", "sponsors"],
]);

// A page inside one of these sections is its own kind: a blog post, or one
// night's event page (How I AI nights are served under both addresses).
const INSIDE = new Map([
  ["blog", "post"],
  ["events", "event"],
  ["how-i-build-with-ai", "event"],
]);

/**
 * The kind of page at this path: "home", "post", "event", "perks" and so on.
 * Never the address itself, so every blog post counts as "post".
 * @param {string | null | undefined} pathname
 * @returns {string}
 */
export function pageFamily(pathname) {
  const parts = String(pathname ?? "").split("/").filter(Boolean);
  const section = parts[0] ?? "";
  if (!SECTIONS.has(section)) return "other";
  if (parts.length > 1 && INSIDE.has(section)) return /** @type {string} */ (INSIDE.get(section));
  return /** @type {string} */ (SECTIONS.get(section));
}

const AI =
  /(?:^|\.)(chatgpt\.com|chat\.openai\.com|openai\.com|perplexity\.ai|claude\.ai|gemini\.google\.com|copilot\.microsoft\.com|you\.com|phind\.com|chat\.deepseek\.com|meta\.ai|grok\.com)$/;
const SEARCH =
  /(?:^|\.)(bing\.com|duckduckgo\.com|search\.yahoo\.com|yahoo\.com|ecosia\.org|search\.brave\.com|yandex\.[a-z]+|baidu\.com|startpage\.com|kagi\.com)$/;

/**
 * How a load arrived, from the referring site's host name or, with no
 * referrer, the link's own tag: "direct", or ai-<assistant>, search-<engine>
 * or other, then -ref (the referrer named it) or -tag (only the tag did).
 * Never the host itself.
 * @param {string | null | undefined} host
 * @param {string | null | undefined} tag
 * @returns {string}
 */
export function cameFrom(host, tag) {
  const h = String(host || tag || "").toLowerCase().replace(/^www\./, "");
  const how = host ? "-ref" : "-tag";
  if (!h) return "direct";
  let m = AI.exec(h);
  if (m) {
    return "ai-" + m[1].replace(/^chat\./, "").split(".")[0].replace("openai", "chatgpt") + how;
  }
  // google.<tld> only: mail, docs and calendar.google.com are other sites.
  if (/^google\.[a-z.]+$/.test(h)) return "search-google" + how;
  m = SEARCH.exec(h);
  if (m) return "search-" + m[1].replace(/^search\./, "").split(".")[0] + how;
  return "other" + how;
}

/**
 * "in" for a load that came from one of our own pages (so it isn't a
 * landing), otherwise cameFrom() of the referrer, then utm_source, then src.
 * A move between pages without a reload is always "in".
 * @param {{ referrer?: string | null, search?: string | null, firstLoad: boolean }} load
 * @returns {string}
 */
export function arrivedBy({ referrer, search, firstLoad }) {
  if (!firstLoad) return "in";
  let host = "";
  try {
    host = referrer ? new URL(referrer).hostname : "";
  } catch {
    host = "";
  }
  if (LIVE_HOSTS.includes(host)) return "in";
  const query = new URLSearchParams(search ?? "");
  return cameFrom(host, query.get("utm_source") || query.get("src"));
}

/**
 * True for a browser that says it's automated, or that can't send a beacon.
 * @param {{ userAgent?: string, webdriver?: boolean, sendBeacon?: unknown } | null | undefined} nav
 * @returns {boolean}
 */
export function isAutomated(nav) {
  return (
    !nav ||
    typeof nav.sendBeacon !== "function" ||
    Boolean(nav.webdriver) ||
    /bot|crawl|spider|slurp|headless|lighthouse|prerender|preview/i.test(nav.userAgent || "")
  );
}

/**
 * The three fields of one count, or null when this load isn't counted: not
 * the live site, the tab isn't showing, or the browser is automated.
 * @param {any} win the browser's window (location, document, navigator)
 * @param {boolean} firstLoad false for a move between pages without a reload
 * @returns {{ door: string, src: string, step: string } | null}
 */
export function visitFields(win, firstLoad) {
  const { location, document, navigator } = win ?? {};
  if (!location || !document) return null;
  if (!LIVE_HOSTS.includes(location.hostname)) return null;
  if (document.visibilityState !== "visible") return null;
  if (isAutomated(navigator)) return null;
  const arrived = arrivedBy({ referrer: document.referrer, search: location.search, firstLoad });
  return { door: DOOR, src: `${pageFamily(location.pathname)}_${arrived}`, step: STEP };
}

/**
 * Sends one count. Returns whether the browser took it. Never throws: a
 * blocked request, an old browser or a missing address just means no count.
 * @param {any} win the browser's window
 * @param {boolean} firstLoad
 * @param {string | null | undefined} [url]
 * @returns {boolean}
 */
export function sendVisitCount(win, firstLoad, url = VISIT_COUNT_URL) {
  try {
    if (!url) return false;
    const fields = visitFields(win, firstLoad);
    if (!fields) return false;
    return win.navigator.sendBeacon(url, new URLSearchParams(fields)) === true;
  } catch {
    return false;
  }
}
