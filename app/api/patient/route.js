import { startNewPatient } from "@/lib/session";

export const runtime = "nodejs";

export async function POST() {
  await startNewPatient();
  return Response.json({ memories: [] });
}
