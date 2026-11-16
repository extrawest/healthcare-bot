import { test } from "node:test";
import assert from "node:assert/strict";
import { ndjsonResponse } from "../lib/ndjson.js";

async function lines(response) {
  const text = await response.text();
  return text.trim().split("\n").map((line) => JSON.parse(line));
}

test("writes one JSON object per line", async () => {
  async function* events() {
    yield { memories: [] };
    yield { token: "Hi" };
  }
  const response = ndjsonResponse(events());
  assert.equal(response.headers.get("Content-Type"), "application/x-ndjson");
  assert.equal(response.headers.get("Cache-Control"), "no-store");
  assert.deepEqual(await lines(response), [{ memories: [] }, { token: "Hi" }]);
});

test("ends with an error line when the generator throws", async (t) => {
  t.mock.method(console, "error", () => {});
  async function* events() {
    yield { token: "Hi" };
    throw new Error("[429] Please retry in 3s.");
  }
  assert.deepEqual(await lines(ndjsonResponse(events())), [
    { token: "Hi" },
    { error: "Gemini rate-limited this request. Try again in about 3s." },
  ]);
});
