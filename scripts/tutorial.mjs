import { chat } from "../lib/chat.js";
import { getChatModel } from "../lib/llm.js";
import { forgetPatient, getMemory, listMemories } from "../lib/memory.js";
import { newPatientId } from "../lib/patient.js";
import { SECOND_PATIENT_QUESTION, TUTORIAL_QUESTIONS } from "../lib/presets.js";

async function ask(patientId, question) {
  let answer = "";
  for await (const event of chat({ memory: getMemory(), model: getChatModel(), patientId, question })) {
    if (event.token) answer += event.token;
  }
  console.log(`User: ${question}`);
  console.log(`AI: ${answer.trim()}\n`);
}

const james = newPatientId();
const jacob = newPatientId();

try {
  for (const question of TUTORIAL_QUESTIONS) await ask(james, question);

  console.log("Memories for James:");
  for (const { memory } of await listMemories(james)) console.log(` - ${memory}`);
  console.log();

  await ask(jacob, SECOND_PATIENT_QUESTION);
  console.log(`Memories for Jacob: ${(await listMemories(jacob)).length}`);
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
} finally {
  await forgetPatient(james);
  await forgetPatient(jacob);
}
