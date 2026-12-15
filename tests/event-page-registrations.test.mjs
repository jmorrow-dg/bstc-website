// Run with: npm test
// Past nights' registrations on both pages of a night, and the source tag on Luma links (30 Nov 2026).
// /events/<slug> and /how-i-build-with-ai/<slug> show the same finished-night line from one component,
// with a Ticket icon (a count of registrations, not a headcount). Every luma.com link on either page
// carries utm_source=bstc-event, added at render; stored data is not changed. Fixtures are made up
// except the real event files, which are read only for their dates and links.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";
import ts from "typescript";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "bstc-page-regs-test-"));
function build(rel, name, jsx = false) {
  const src = fs.readFileSync(path.join(root, rel), "utf8");
  let out = ts.transpileModule(src, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
      resolveJsonModule: true,
      jsx: jsx ? ts.JsxEmit.ReactJSX : undefined,
    },
  }).outputText;
  out = out.replace(/require\("\.\/([\w-]+)"\)/g, 'require("./$1.cjs")');
  out = out.replace(/require\("@\/lib\/([\w-]+)"\)/g, 'require("./$1.cjs")');
  out = out.replace(/require\("\.\.\/data\/([\w-]+\.json)"\)/g, (_, f) => `require(${JSON.stringify(path.join(root, "src/data", f))})`);
  out = out.replace(/require\("(react\/jsx-runtime|react|lucide-react)"\)/g, (_, m) => `require(${JSON.stringify(require.resolve(m))})`);
  fs.writeFileSync(path.join(tmp, `${name}.cjs`), out);
}
build("src/lib/event-history.ts", "event-history");
build("src/lib/event-status.ts", "event-status");
build("src/lib/event-links.ts", "event-links");
build("src/lib/going.ts", "going");
build("src/components/events/PastNightRegistrations.tsx", "PastNightRegistrations", true);
build("src/components/events/GoingView.tsx", "GoingView", true);

const { PastNightRegistrations } = require(path.join(tmp, "PastNightRegistrations.cjs"));
const { PanelView } = require(path.join(tmp, "GoingView.cjs"));
const { getEventState } = require(path.join(tmp, "event-status.cjs"));
const { withEventSource, tagEventHtml } = require(path.join(tmp, "event-links.cjs"));
const { renderToStaticMarkup } = require("react-dom/server");
const { createElement } = require("react");
test.after(() => fs.rmSync(tmp, { recursive: true, force: true }));

const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");
const NOW = new Date("2026-11-30T10:00:00+08:00");
const eventFile = (name) => matter(read(`content/events/${name}.md`)).data;
const show = (e, over = {}) =>
  renderToStaticMarkup(
    createElement(PastNightRegistrations, { event: e, eventState: getEventState(e, NOW), hasRecap: false, ...over })
  );

const LINE = "63 registrations on Meetup, Luma, BaliSquad and Nomeo. Some people register on more than one platform.";
const pastEdition = eventFile("how-i-ai-edition-21"); // 25 Nov 2026, in the history with four platforms
const pastDinner = eventFile("networking-drinks-dinner-canggu-39"); // 12 Nov 2026
const upcoming = eventFile("how-i-ai-edition-36"); // 24 Mar 2027

test("a finished night's line names its platforms, ends with the overlap note and wears a Ticket icon", () => {
  const html = show(pastEdition);
  assert.ok(html.includes(LINE), html);
  assert.match(html, /lucide-ticket/);
  assert.doesNotMatch(html, /lucide-users/);
  assert.match(show(pastDinner), /104 registrations on Meetup, Luma and BaliSquad\. Some people register on more than one platform\./);
});

test("an upcoming night, or a night with a recap, shows no registrations line", () => {
  assert.equal(getEventState(upcoming, NOW), "upcoming");
  assert.equal(show(upcoming), "");
  assert.equal(show(pastEdition, { hasRecap: true }), "");
});

test("both routes show the line from the one component, and neither keeps its own copy of the logic", () => {
  for (const page of ["src/app/events/[slug]/page.tsx", "src/app/how-i-build-with-ai/[slug]/page.tsx"]) {
    const src = read(page);
    assert.match(src, /<PastNightRegistrations\b[^>]*event=\{e\}[^>]*eventState=\{eventState\}[^>]*hasRecap=\{!!hasRecap\}/s, page);
    assert.doesNotMatch(src, /registrationsLine|nightForEvent/, `${page} must not repeat the logic`);
  }
  // The page where it is shown for a finished night is gated on state, not date strings in the page.
  assert.match(read("src/components/events/PastNightRegistrations.tsx"), /eventState === "past" && !hasRecap/);
});

test("withEventSource sets utm_source=bstc-event on luma.com links, keeping other parameters", () => {
  assert.equal(withEventSource("https://luma.com/elvmmh6b"), "https://luma.com/elvmmh6b?utm_source=bstc-event");
  assert.equal(withEventSource("https://luma.com/0g3vo4yw?utm_source=website"), "https://luma.com/0g3vo4yw?utm_source=bstc-event");
  assert.equal(
    withEventSource("https://luma.com/abc?ref=x&utm_medium=page#top"),
    "https://luma.com/abc?ref=x&utm_medium=page&utm_source=bstc-event#top"
  );
  assert.equal(withEventSource("https://www.luma.com/abc"), "https://www.luma.com/abc?utm_source=bstc-event");
});

test("withEventSource leaves every other link, and anything that is not a URL, exactly as it was", () => {
  for (const u of [
    "https://www.meetup.com/bali-start-ups-tech-community/events/314000000/",
    "https://balisquad.com/events/x",
    "https://notluma.com/abc",
    "https://luma.com.example.org/abc",
    "/events",
    "",
    "mailto:hello@example.org",
  ]) {
    assert.equal(withEventSource(u), u);
  }
  assert.equal(withEventSource(undefined), undefined);
});

test("tagEventHtml tags luma.com links in a rendered body and leaves the rest of it alone", () => {
  const body =
    '<p>Free entry. <a href="https://luma.com/nbqqsqvu?utm_source=website">RSVP on Luma</a>, then ' +
    '<a href="https://www.balistartupandtech.com/join?src=event-website&amp;x=1">join</a> or ' +
    '<a href="https://luma.com/abc?a=1&amp;b=2">another</a>. luma.com/plain text stays.</p>';
  assert.equal(
    tagEventHtml(body),
    '<p>Free entry. <a href="https://luma.com/nbqqsqvu?utm_source=bstc-event">RSVP on Luma</a>, then ' +
      '<a href="https://www.balistartupandtech.com/join?src=event-website&amp;x=1">join</a> or ' +
      '<a href="https://luma.com/abc?a=1&amp;b=2&amp;utm_source=bstc-event">another</a>. luma.com/plain text stays.</p>'
  );
});

test("every luma.com link an event page renders is tagged: button, call to action, open-registrations line, body, going panel", () => {
  for (const page of ["src/app/events/[slug]/page.tsx", "src/app/how-i-build-with-ai/[slug]/page.tsx"]) {
    const src = read(page);
    assert.match(src, /href=\{withEventSource\(e\.rsvpUrl\)\}/, `${page}: RSVP button`);
    assert.match(src, /canRsvp \? withEventSource\(e\.rsvpUrl\)/, `${page}: call to action`);
    assert.match(src, /tagEventHtml\(htmlContent\)/, `${page}: body links`);
    assert.doesNotMatch(src, /__html: htmlContent/, `${page}: untagged body`);
  }
  assert.match(read("src/components/events/EventPageExtras.tsx"), /href=\{withEventSource\(p\.url\)\}/);
  const view = {
    total: 20, faces: [], more: 0, unread: [], readTime: null,
    platforms: [
      { key: "luma", label: "Luma", count: 12, url: "https://luma.com/abc" },
      { key: "meetup", label: "Meetup", count: 8, url: "https://www.meetup.com/g/events/1/" },
    ],
  };
  const html = renderToStaticMarkup(createElement(PanelView, { view }));
  assert.ok(html.includes('href="https://luma.com/abc?utm_source=bstc-event"'), html);
  assert.ok(html.includes('href="https://www.meetup.com/g/events/1/"'), html);
});

test("stored event data is not changed: no event file carries the new tag", () => {
  for (const f of fs.readdirSync(path.join(root, "content/events"))) {
    assert.doesNotMatch(read(`content/events/${f}`), /utm_source=bstc-event/, f);
  }
});
