import { describeError } from "./errors.js";

export function ndjsonResponse(events) {
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (event) => controller.enqueue(encoder.encode(JSON.stringify(event) + "\n"));
      try {
        for await (const event of events) send(event);
      } catch (err) {
        console.error("Chat stream failed:", err?.name, err?.status ?? err?.cause?.code ?? "");
        send({ error: describeError(err) });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "application/x-ndjson", "Cache-Control": "no-store" },
  });
}
