import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = fs.readFileSync(path.join(root, "src/lib/event-status.ts"), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText;
const exports = {};
vm.runInNewContext(compiled, { exports, URL });
const { getEventState, canRsvpToEvent } = exports;

const edition24 = {
  date: "2026-12-16",
  time: "18:00",
  endTime: "21:00",
  status: "upcoming",
  rsvpUrl: "https://luma.com/example",
};

test("a night closes at its verified Bali end time", () => {
  const before = new Date("2026-12-16T20:59:00+08:00");
  const end = new Date("2026-12-16T21:00:00+08:00");
  assert.equal(getEventState(edition24, before), "upcoming");
  assert.equal(canRsvpToEvent(edition24, before), true);
  assert.equal(getEventState(edition24, end), "past");
  assert.equal(canRsvpToEvent(edition24, end), false);
});

test("an unknown or invalid end time is not guessed on the event day", () => {
  const late = new Date("2026-12-16T23:30:00+08:00");
  const nextDay = new Date("2026-12-17T00:00:00+08:00");
  for (const endTime of [undefined, "21:99", "17:00"]) {
    const event = { ...edition24, endTime };
    assert.equal(getEventState(event, late), "upcoming", String(endTime));
    assert.equal(getEventState(event, nextDay), "past", String(endTime));
  }
});

test("an explicit completed status and an invalid current time keep their prior states", () => {
  assert.equal(getEventState({ ...edition24, status: "completed" }, new Date("2026-12-16T10:00:00+08:00")), "past");
  assert.equal(getEventState(edition24, new Date("invalid")), "unavailable");
});
