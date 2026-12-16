// Company marks on perk cards stay in their own map, so a feed refresh cannot
// drop them, and example listings never pick up a real brand logo.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");

test("logo files are local pngs and examples are left as monograms", () => {
  const map = JSON.parse(read("src/data/perk-logos.json"));
  const perks = [
    ...JSON.parse(read("src/data/perks.json")).perks,
    ...JSON.parse(read("src/data/member-offers.json")).perks,
  ];
  const byId = new Map(perks.map((perk) => [perk.id, perk]));
  const ids = Object.keys(map.logos);
  assert.ok(ids.length > 0, "expected saved logos");
  for (const id of ids) {
    const file = map.logos[id];
    assert.equal(file, `${id}.png`);
    const perk = byId.get(id);
    assert.ok(perk, `mapped id ${id} is a perk`);
    assert.ok(perk.type === "open" || perk.type === "member", `${id} is not an example`);
    const bytes = fs.readFileSync(path.join(root, "public/perks/logos", file));
    assert.equal(bytes.subarray(0, 8).toString("hex"), "89504e470d0a1a0a", `${file} is a png`);
  }
  for (const perk of perks) {
    if (perk.type === "exclusive" || perk.type === "local") {
      assert.equal(map.logos[perk.id], undefined, `${perk.id} must not have a brand logo`);
    }
  }
});

test("the perks refresh script does not write the logo map", () => {
  const refresh = read("scripts/refresh-perks.mjs");
  assert.match(refresh, /perk-logos\.json/);
  assert.doesNotMatch(refresh, /writeFileSync\([\s\S]*perk-logos/);
  assert.doesNotMatch(refresh, /writeFileSync\([\s\S]*perks\/logos/);
});

test("perk cards label a logo with the company name", () => {
  const mark = read("src/components/perks/PerkMark.tsx");
  assert.match(mark, /alt=\{`\$\{company\} logo`\}/);
  assert.match(mark, /width=\{48\}/);
  assert.match(mark, /height=\{48\}/);
  assert.match(read("src/app/perks/page.tsx"), /<PerkMark company=\{perk\.company\} src=\{perkLogoSrc\(perk\)\} \/>/);
  assert.match(read("src/app/page.tsx"), /<PerkMark company=\{perk\.company\} src=\{perkLogoSrc\(perk\)\} \/>/);
});
