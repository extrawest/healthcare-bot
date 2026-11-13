import { test } from "node:test";
import assert from "node:assert/strict";
import { formatContext, CHAT_PROMPT } from "../lib/prompts.js";

test("lists recalled memories under the tutorial's context header", () => {
  const context = formatContext([
    { memory: "Has a family history of diabetes" },
    { memory: "Prefers morning appointments" },
  ]);
  assert.equal(
    context,
    "Relevant information from previous conversations:\n" +
      " - Has a family history of diabetes\n" +
      " - Prefers morning appointments"
  );
});

test("says so when nothing is known about the patient", () => {
  assert.equal(formatContext([]), "No information from previous conversations yet.");
});

test("puts the context in the system message and the question in the human message", async () => {
  const messages = await CHAT_PROMPT.formatMessages({
    context: "Relevant information from previous conversations:\n - Allergic to penicillin",
    question: "Which antibiotic is safe for me?",
  });
  assert.equal(messages.length, 2);
  assert.equal(messages[0].getType(), "system");
  assert.match(messages[0].content, /Allergic to penicillin/);
  assert.match(messages[0].content, /emergency/i);
  assert.equal(messages[1].getType(), "human");
  assert.equal(messages[1].content, "Which antibiotic is safe for me?");
});
