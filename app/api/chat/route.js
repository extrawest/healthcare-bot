import { chatTurn } from "@/lib/chat";
import { getMemory } from "@/lib/memory";
import { getChatModel } from "@/lib/llm";
import { ndjsonResponse } from "@/lib/ndjson";
import { parseQuestion } from "@/lib/question";
import { currentPatientId } from "@/lib/session";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request) {
  const body = await request.json().catch(() => null);
  const { question, error } = parseQuestion(body);
  if (error) return Response.json({ error }, { status: 400 });

  const patientId = await currentPatientId();
  const events = chatTurn({ memory: getMemory(), model: getChatModel(), patientId, question });
  return ndjsonResponse(events);
}
