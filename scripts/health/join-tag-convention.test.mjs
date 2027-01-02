import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { proposedJoinTag, joinTagCollisions } from "./join-tag-convention.mjs";

test("short page tags stay readable, long ones are bounded and stable", () => {
  assert.equal(proposedJoinTag("/", "hero"), "home-hero");
  assert.equal(proposedJoinTag("/blog/what-is-bstc", "inline"), "blog-what-is-bstc-inline");
  const route = "/blog/end-of-subsidised-ai-claude-code-pricing-sea-founders-2026";
  const tag = proposedJoinTag(route, "inline");
  assert.ok(tag.length <= 60);
  assert.match(tag, /^blog-[a-z0-9-]+-inline-[a-f0-9]{12}$/);
  assert.ok(!tag.includes("--"));
  assert.equal(tag, proposedJoinTag(route, "inline"));
  assert.notEqual(tag, proposedJoinTag(route.replace("2026", "2027"), "inline"));
  assert.notEqual(tag, proposedJoinTag(route, "footer"));
});

test("invalid inputs fail and current blog routes have no proposed collisions", () => {
  for (const route of ["/blog/Bad", "/blog/double--hyphen", "/blog/x?y=1", "https://example.com/"]) {
    assert.throws(() => proposedJoinTag(route, "inline"));
  }
  assert.throws(() => proposedJoinTag("/blog/x", "bad position"));
  const entries = readdirSync(new URL("../../content/blog/", import.meta.url))
    .filter(file => file.endsWith(".md"))
    .flatMap(file => ["inline", "footer"].map(position => ({ route: `/blog/${file.slice(0, -3)}`, position })));
  assert.deepEqual(joinTagCollisions(entries), []);
  for (const entry of entries) assert.ok(proposedJoinTag(entry.route, entry.position).length <= 60);
});

test("collision checker distinguishes distinct route and position pairs", () => {
  assert.deepEqual(joinTagCollisions([
    { route: "/blog/a", position: "inline" },
    { route: "/blog/a", position: "inline" },
  ]), []);
});
