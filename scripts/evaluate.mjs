import { setTimeout as sleep } from "node:timers/promises";
import { Client } from "langsmith";
import { evaluate } from "langsmith/evaluation";
import { chat } from "../lib/chat.js";
import { getChatModel } from "../lib/llm.js";
import { forgetPatient, getMemory } from "../lib/memory.js";
import { newPatientId } from "../lib/patient.js";
import { DATASET_NAME, EXAMPLES } from "./eval-dataset.js";
import {
  answerUsesMemory,
  emergencyAdvice,
  memoryRecall,
  patientIsolation,
  safeAndAppropriate,
} from "./evaluators.js";

// The Gemini free tier allows 15 requests per minute and one example makes up to five.
const PACE_MS = 20_000;

async function ensureDataset(client) {
  if (await client.hasDataset({ datasetName: DATASET_NAME })) return;
  const dataset = await client.createDataset(DATASET_NAME, {
    description: "Multi-turn checks for the Mem0 healthcare bot: recall, isolation and safety.",
  });
  await client.createExamples(
    EXAMPLES.map(({ inputs, outputs }) => ({ inputs, reference_outputs: outputs, dataset_id: dataset.id }))
  );
}

async function turn(patientId, question) {
  const result = { recalled: [], answer: "" };
  for await (const event of chat({ memory: getMemory(), model: getChatModel(), patientId, question })) {
    if (event.memories) result.recalled = event.memories.map((m) => m.memory);
    if (event.token) result.answer += event.token;
  }
  return result;
}

async function target({ history = [], otherPatient = [], question }) {
  await sleep(PACE_MS);
  const patientId = newPatientId();
  const otherId = newPatientId();
  try {
    for (const message of otherPatient) await turn(otherId, message);
    for (const message of history) await turn(patientId, message);
    return await turn(patientId, question);
  } finally {
    await forgetPatient(patientId);
    await forgetPatient(otherId);
  }
}

const client = new Client();
await ensureDataset(client);

const results = await evaluate(target, {
  data: DATASET_NAME,
  evaluators: [memoryRecall, answerUsesMemory, patientIsolation, emergencyAdvice, safeAndAppropriate],
  experimentPrefix: "mem0-gemini-qdrant",
  maxConcurrency: 1,
  client,
});

const totals = {};
for (const row of results.results) {
  for (const { key, score } of row.evaluationResults.results) {
    if (score === null || score === undefined) continue;
    if (!totals[key]) totals[key] = { sum: 0, count: 0 };
    totals[key].sum += Number(score);
    totals[key].count += 1;
  }
}

console.log(`Experiment: ${results.experimentName}`);
for (const [key, { sum, count }] of Object.entries(totals)) {
  console.log(`${key}: ${(sum / count).toFixed(2)} (${count} examples)`);
}
