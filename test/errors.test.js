import { test } from "node:test";
import assert from "node:assert/strict";
import { describeError } from "../lib/errors.js";

test("explains a Gemini rate limit with the wait time", () => {
  const err = new Error("[429 Too Many Requests] Quota exceeded. Please retry in 21.4s.");
  assert.equal(describeError(err), "Gemini rate-limited this request. Try again in about 22s.");
});

test("explains an unreachable Qdrant", () => {
  const err = new TypeError("fetch failed", { cause: { code: "ECONNREFUSED" } });
  assert.match(describeError(err), /Qdrant/);
});

test("explains a rejected API key", () => {
  assert.match(describeError(new Error("API key not valid. Please pass a valid API key.")), /GOOGLE_API_KEY/);
});

test("falls back to the first line of the message", () => {
  assert.equal(describeError(new Error("Something broke\n  at stack")), "Something broke");
});
