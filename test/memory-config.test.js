import { test } from "node:test";
import assert from "node:assert/strict";
import { memoryConfig } from "../lib/memory-config.js";

const env = {
  GOOGLE_API_KEY: "google-key",
  QDRANT_URL: "https://cluster.qdrant.io:6333",
  QDRANT_API_KEY: "qdrant-key",
};

test("embeds with gemini-embedding-001 at 768 dims through the OpenAI-compatible endpoint", () => {
  const { embedder } = memoryConfig(env);
  assert.equal(embedder.provider, "openai");
  assert.equal(embedder.config.baseURL, "https://generativelanguage.googleapis.com/v1beta/openai/");
  assert.equal(embedder.config.model, "gemini-embedding-001");
  assert.equal(embedder.config.embeddingDims, 768);
  assert.equal(embedder.config.apiKey, "google-key");
});

test("stores vectors in Qdrant with a matching 768 dimension", () => {
  const { vectorStore } = memoryConfig(env);
  assert.equal(vectorStore.provider, "qdrant");
  assert.equal(vectorStore.config.url, "https://cluster.qdrant.io:6333");
  assert.equal(vectorStore.config.apiKey, "qdrant-key");
  assert.equal(vectorStore.config.dimension, 768);
  assert.equal(vectorStore.config.collectionName, "healthcare_memories");
});

test("extracts facts with Gemini and the healthcare instructions", () => {
  const config = memoryConfig(env);
  assert.equal(config.llm.provider, "gemini");
  assert.equal(config.llm.config.apiKey, "google-key");
  assert.match(config.customInstructions, /health/i);
});

test("turns off the SQLite history store, which needs a writable disk", () => {
  assert.equal(memoryConfig(env).disableHistory, true);
});

test("omits the Qdrant api key for a local server", () => {
  const { vectorStore } = memoryConfig({ ...env, QDRANT_API_KEY: "" });
  assert.equal("apiKey" in vectorStore.config, false);
});

test("reads model and collection overrides", () => {
  const config = memoryConfig({ ...env, GEMINI_MODEL: "gemini-x", QDRANT_COLLECTION: "other" });
  assert.equal(config.llm.config.model, "gemini-x");
  assert.equal(config.vectorStore.config.collectionName, "other");
});

test("fails with the variable name when a required one is missing", () => {
  assert.throws(() => memoryConfig({ ...env, GOOGLE_API_KEY: "" }), /GOOGLE_API_KEY/);
  assert.throws(() => memoryConfig({ ...env, QDRANT_URL: undefined }), /QDRANT_URL/);
});
