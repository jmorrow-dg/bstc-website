import { test } from "node:test";
import assert from "node:assert/strict";
import { auditCurrentReports, auditReportText } from "../scripts/measure/check-report-facts.mjs";

test("measurement reports accept only the approved member stat", () => {
  const approved = "2,850+ members on Meetup from 100+ countries (28 Nov 2026)";
  assert.deepEqual(auditReportText(`Snapshot: ${approved}.`), []);
  assert.deepEqual(auditReportText("Example: 999+ members."), [
    { line: 1, kind: "unapproved member figure" },
  ]);
  assert.deepEqual(auditReportText("An old report says 4,321+ across several groups."), [
    { line: 1, kind: "unapproved member figure" },
  ]);
});

test("measurement reports distinguish a planned January event from a cancellation", () => {
  assert.deepEqual(auditReportText("The next example event is 9 January 2027."), [
    { line: 1, kind: "January 2027 presented as upcoming" },
  ]);
  assert.deepEqual(auditReportText("January 2027 nights were cancelled; check February dates."), []);
});

test("new measurement reports pass the source guard", () => {
  assert.deepEqual(auditCurrentReports(), []);
});
