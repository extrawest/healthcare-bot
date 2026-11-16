import { traceable } from "langsmith/traceable";
import { CHAT_PROMPT, formatContext } from "./prompts.js";
import { textOf } from "./messages.js";

export const APP_ID = "healthcare-bot";
const TOP_K = 5;

// Trace the data, not the Mem0 and model clients passed alongside it.
const traceInputs = ({ patientId, question, answer }) => ({ patientId, question, answer });

const recall = traceable(
  async ({ memory, patientId, question }) => {
    const { results } = await memory.search(question, { filters: { user_id: patientId }, topK: TOP_K });
    return results;
  },
  { name: "recall_memories", run_type: "retriever", processInputs: traceInputs }
);

const remember = traceable(
  async ({ memory, patientId, question, answer }) => {
    const messages = [
      { role: "user", content: question },
      { role: "assistant", content: answer },
    ];
    const { results } = await memory.add(messages, { userId: patientId, metadata: { app_id: APP_ID } });
    return results;
  },
  { name: "save_memories", processInputs: traceInputs }
);

export async function* chat({ memory, model, patientId, question }) {
  const memories = await recall({ memory, patientId, question });
  yield { memories: memories.map(({ id, memory: text, score }) => ({ id, memory: text, score })) };

  const messages = await CHAT_PROMPT.formatMessages({ context: formatContext(memories), question });
  let answer = "";
  for await (const chunk of await model.stream(messages)) {
    const token = textOf(chunk);
    if (!token) continue;
    answer += token;
    yield { token };
  }

  const saved = await remember({ memory, patientId, question, answer });
  yield { saved: saved.map(({ id, memory: text, metadata }) => ({ id, memory: text, event: metadata?.event })) };
}

export const chatTurn = traceable(chat, { name: "chat_turn", processInputs: traceInputs });
