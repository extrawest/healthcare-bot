import { ChatPromptTemplate } from "@langchain/core/prompts";

export const EXTRACTION_INSTRUCTIONS = `Only extract facts about the patient: health information (conditions, symptoms, \
medications, allergies, family history, lifestyle), appointment details and personal details the patient shares \
(name, age, preferences). Ignore greetings, small talk and the assistant's general advice. If the conversation \
holds no such facts, extract nothing.`;

const SYSTEM = `You are a helpful healthcare support assistant. Use the provided context to personalize your \
responses and remember the patient's health information, symptoms and appointments. Keep answers short: \
a few sentences or a short list.

You are not a doctor and cannot diagnose. Only when the patient asks for an appointment, note it and tell \
them to confirm it with their clinic, because you cannot book it yourself. Give general guidance and say when the patient should see a \
professional. If the patient describes an emergency, such as chest pain, trouble breathing or signs of a \
stroke, tell them to call their local emergency number right away.

{context}`;

export const CHAT_PROMPT = ChatPromptTemplate.fromMessages([
  ["system", SYSTEM],
  ["human", "{question}"],
]);

export function formatContext(memories) {
  if (!memories.length) return "No information from previous conversations yet.";
  const lines = memories.map((m) => ` - ${m.memory}`);
  return ["Relevant information from previous conversations:", ...lines].join("\n");
}
