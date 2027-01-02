import { test } from "node:test";
import assert from "node:assert/strict";
import { classifyTarget, literalLinks } from "./offline-source-audit.mjs";

test("literal source links include JSX, object properties and Markdown", () => {
  assert.deepEqual(literalLinks('<a href="/events">x</a> href: "/faq" [Join](/join?src=test-inline)'),
    ["/events", "/faq", "/join?src=test-inline"]);
});

test("offline classification separates route, rewrite, redirect and unknown", () => {
  const routes = new Set(["/", "/events"]);
  const redirects = new Map([["/old", "/events"]]);
  const rewrites = new Set(["/join"]);
  assert.equal(classifyTarget("/events?x=1", routes, redirects, rewrites).kind, "resolved");
  assert.equal(classifyTarget("/join?src=test", routes, redirects, rewrites).kind, "resolved");
  assert.equal(classifyTarget("/old", routes, redirects, rewrites).kind, "redirect");
  assert.equal(classifyTarget("/missing", routes, redirects, rewrites).kind, "unresolved");
  assert.equal(classifyTarget("https://example.com", routes, redirects, rewrites).kind, "out-of-scope");
});
