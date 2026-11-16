import { test } from "node:test";
import assert from "node:assert/strict";
import { chat, APP_ID } from "../lib/chat.js";

const PATIENT = "6f1c2a52-6a4e-4d1b-9a43-0d3c9d2f7b10";

function fakeMemory({ found = [], added = [] } = {}) {
  const calls = { search: [], add: [] };
  return {
    calls,
    async search(query, options) {
      calls.search.push({ query, options });
      return { results: found };
    },
    async add(messages, options) {
      calls.add.push({ messages, options });
      return { results: added };
    },
  };
}

function fakeModel(tokens) {
  const calls = [];
  return {
    calls,
    async *stream(messages) {
      calls.push(messages);
      for (const token of tokens) yield { content: token };
    },
  };
}

async function collect(events) {
  const out = [];
  for await (const event of events) out.push(event);
  return out;
}

test("searches only this patient's memories with the question", async () => {
  const memory = fakeMemory();
  await collect(chat({ memory, model: fakeModel(["ok"]), patientId: PATIENT, question: "Any diet tips?" }));
  assert.equal(memory.calls.search.length, 1);
  assert.equal(memory.calls.search[0].query, "Any diet tips?");
  assert.deepEqual(memory.calls.search[0].options.filters, { user_id: PATIENT });
});

test("sends recalled memories first, then answer tokens, then saved memories", async () => {
  const memory = fakeMemory({
    found: [{ id: "m1", memory: "Family history of diabetes", score: 0.71, hash: "x", user_id: PATIENT }],
    added: [{ id: "m2", memory: "Asked about diet", metadata: { event: "ADD" } }],
  });
  const events = await collect(
    chat({ memory, model: fakeModel(["Eat ", "less sugar."]), patientId: PATIENT, question: "Diet?" })
  );
  assert.deepEqual(events, [
    { memories: [{ id: "m1", memory: "Family history of diabetes", score: 0.71 }] },
    { token: "Eat " },
    { token: "less sugar." },
    { saved: [{ id: "m2", memory: "Asked about diet", event: "ADD" }] },
  ]);
});

test("gives the model the recalled memories as context", async () => {
  const model = fakeModel(["ok"]);
  const memory = fakeMemory({ found: [{ id: "m1", memory: "Allergic to penicillin" }] });
  await collect(chat({ memory, model, patientId: PATIENT, question: "Antibiotics?" }));
  const [system, human] = model.calls[0];
  assert.match(system.content, / - Allergic to penicillin/);
  assert.equal(human.content, "Antibiotics?");
});

test("saves the exchange as user and assistant messages for this patient", async () => {
  const memory = fakeMemory();
  await collect(
    chat({ memory, model: fakeModel(["Drink ", "water."]), patientId: PATIENT, question: "Headache" })
  );
  assert.equal(memory.calls.add.length, 1);
  const { messages, options } = memory.calls.add[0];
  assert.deepEqual(messages, [
    { role: "user", content: "Headache" },
    { role: "assistant", content: "Drink water." },
  ]);
  assert.equal(options.userId, PATIENT);
  assert.deepEqual(options.metadata, { app_id: APP_ID });
});

test("skips empty chunks and joins content blocks", async () => {
  const model = {
    async *stream() {
      yield { content: "" };
      yield { content: [{ type: "text", text: "Hi" }] };
    },
  };
  const events = await collect(chat({ memory: fakeMemory(), model, patientId: PATIENT, question: "Hello" }));
  assert.deepEqual(events.filter((e) => "token" in e), [{ token: "Hi" }]);
});
