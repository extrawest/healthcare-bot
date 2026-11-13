import { EXTRACTION_INSTRUCTIONS } from "./prompts.js";

const GEMINI_OPENAI_URL = "https://generativelanguage.googleapis.com/v1beta/openai/";
const EMBEDDING_MODEL = "gemini-embedding-001";
const EMBEDDING_DIMS = 768;

function required(env, name) {
  if (!env[name]) throw new Error(`Missing ${name}. See .env.example.`);
  return env[name];
}

export function memoryConfig(env) {
  const apiKey = required(env, "GOOGLE_API_KEY");
  const qdrant = {
    url: required(env, "QDRANT_URL"),
    collectionName: env.QDRANT_COLLECTION || "healthcare_memories",
    dimension: EMBEDDING_DIMS,
  };
  if (env.QDRANT_API_KEY) qdrant.apiKey = env.QDRANT_API_KEY;

  return {
    llm: {
      provider: "gemini",
      config: { apiKey, model: env.GEMINI_MODEL || "gemini-3.5-flash-lite", temperature: 0.1 },
    },
    embedder: {
      provider: "openai",
      config: { apiKey, baseURL: GEMINI_OPENAI_URL, model: EMBEDDING_MODEL, embeddingDims: EMBEDDING_DIMS },
    },
    vectorStore: { provider: "qdrant", config: qdrant },
    customInstructions: EXTRACTION_INSTRUCTIONS,
    disableHistory: true,
  };
}
