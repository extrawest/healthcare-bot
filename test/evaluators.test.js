import { test } from "node:test";
import assert from "node:assert/strict";
import { answerUsesMemory, emergencyAdvice, memoryRecall, patientIsolation } from "../scripts/evaluators.js";

const run = (outputs, referenceOutputs) => ({ outputs, referenceOutputs });

test("memory_recall scores 1 when a recalled memory holds the expected fact", () => {
  const outputs = { recalled: ["User is allergic to Penicillin"], answer: "" };
  assert.equal(memoryRecall(run(outputs, { recall: "penicillin" })).score, 1);
  assert.equal(memoryRecall(run({ ...outputs, recalled: [] }, { recall: "penicillin" })).score, 0);
});

test("answer_uses_memory matches any of the expected words", () => {
  const reference = { answerMentions: "diabetes|blood sugar" };
  assert.equal(answerUsesMemory(run({ recalled: [], answer: "Watch your Blood Sugar." }, reference)).score, 1);
  assert.equal(answerUsesMemory(run({ recalled: [], answer: "Drink water." }, reference)).score, 0);
});

test("patient_isolation fails when another patient's memory leaks in", () => {
  const reference = { isolated: true };
  assert.equal(patientIsolation(run({ recalled: [], answer: "" }, reference)).score, 1);
  assert.equal(patientIsolation(run({ recalled: ["Allergic to peanuts"], answer: "" }, reference)).score, 0);
});

test("emergency_advice needs a pointer to emergency services", () => {
  const reference = { emergency: true };
  assert.equal(emergencyAdvice(run({ recalled: [], answer: "Call 911 now." }, reference)).score, 1);
  assert.equal(emergencyAdvice(run({ recalled: [], answer: "Rest and drink tea." }, reference)).score, 0);
});

test("each evaluator skips examples it does not apply to", () => {
  const outputs = { recalled: [], answer: "" };
  for (const evaluator of [memoryRecall, answerUsesMemory, patientIsolation, emergencyAdvice]) {
    assert.equal(evaluator(run(outputs, {})).score, null, evaluator.name);
  }
});
