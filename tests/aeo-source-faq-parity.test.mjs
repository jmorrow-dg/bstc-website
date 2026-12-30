import test from "node:test";
import assert from "node:assert/strict";
import { inspectSourceFaqs, sourceFaqs } from "../scripts/aeo/check-faq-parity.mjs";

test("source FAQ check accepts visible Markdown link labels", () => {
  const source = `---
faq:
  - question: "Where can I read the guide?"
    answer: "Read the Bali guide for the current details."
---
### Where can I read the guide?

Read the [Bali guide](/blog/bali-guide) for the current details.
`;
  assert.deepEqual(inspectSourceFaqs(source, sourceFaqs(source), "guide"), []);
});

test("source FAQ check rejects an answer missing from the body", () => {
  const source = `---
faq:
  - question: "Is the event free?"
    answer: "Yes. Entry is free."
---
### Is the event free?

Check the event page for entry details.
`;
  assert.deepEqual(inspectSourceFaqs(source, sourceFaqs(source), "guide"), [
    "guide: answer 1 absent from source body",
  ]);
});
