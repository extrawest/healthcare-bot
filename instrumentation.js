export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { getMemory } = await import("./lib/memory.js");
  const { getChatModel } = await import("./lib/llm.js");
  getMemory();
  getChatModel();
}
