import { Memory } from "mem0ai/oss";
import { memoryConfig } from "./memory-config.js";

let memory;

export function getMemory() {
  if (!memory) memory = new Memory(memoryConfig(process.env));
  return memory;
}

export async function listMemories(patientId) {
  const { results } = await getMemory().getAll({ filters: { user_id: patientId } });
  return results
    .map(({ id, memory: text, createdAt, updatedAt }) => ({ id, memory: text, createdAt, updatedAt }))
    .sort((a, b) => String(b.updatedAt || b.createdAt).localeCompare(String(a.updatedAt || a.createdAt)));
}

export async function forgetPatient(patientId) {
  await getMemory().deleteAll({ userId: patientId });
}
