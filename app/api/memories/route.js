import { describeError } from "@/lib/errors";
import { forgetPatient, listMemories } from "@/lib/memory";
import { currentPatientId } from "@/lib/session";

export const runtime = "nodejs";

export async function GET() {
  try {
    const memories = await listMemories(await currentPatientId());
    return Response.json({ memories }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("Listing memories failed:", err?.name);
    return Response.json({ error: describeError(err) }, { status: 502 });
  }
}

export async function DELETE() {
  try {
    await forgetPatient(await currentPatientId());
    return Response.json({ memories: [] });
  } catch (err) {
    console.error("Deleting memories failed:", err?.name);
    return Response.json({ error: describeError(err) }, { status: 502 });
  }
}
