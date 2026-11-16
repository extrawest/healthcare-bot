import { test } from "node:test";
import assert from "node:assert/strict";
import { parseQuestion, MAX_QUESTION_LENGTH } from "../lib/question.js";

test("returns the trimmed question", () => {
  assert.deepEqual(parseQuestion({ question: "  I have a headache  " }), { question: "I have a headache" });
});

test("rejects a missing, empty or non-string question", () => {
  for (const body of [null, {}, { question: "" }, { question: "   " }, { question: 42 }]) {
    assert.match(parseQuestion(body).error, /question/i, JSON.stringify(body));
  }
});

test("rejects a question over the length limit", () => {
  const { error } = parseQuestion({ question: "a".repeat(MAX_QUESTION_LENGTH + 1) });
  assert.match(error, new RegExp(String(MAX_QUESTION_LENGTH)));
});

test("ignores any user id the client sends", () => {
  assert.deepEqual(parseQuestion({ question: "Hi", userId: "someone-else" }), { question: "Hi" });
});
