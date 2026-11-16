import { test } from "node:test";
import assert from "node:assert/strict";
import { isPatientId, newPatientId, patientCookie, PATIENT_COOKIE } from "../lib/patient.js";

test("accepts ids the server generates", () => {
  assert.equal(isPatientId(newPatientId()), true);
});

test("rejects anything that is not a v4 uuid", () => {
  for (const value of [undefined, "", "james", "../etc", "6f1c2a52-6a4e-1d1b-9a43-0d3c9d2f7b10", "*"]) {
    assert.equal(isPatientId(value), false, String(value));
  }
});

test("new ids are unique", () => {
  assert.notEqual(newPatientId(), newPatientId());
});

test("the cookie is httpOnly, same-site and scoped to the whole app", () => {
  const cookie = patientCookie("id-1", { production: false });
  assert.equal(cookie.name, PATIENT_COOKIE);
  assert.equal(cookie.value, "id-1");
  assert.equal(cookie.httpOnly, true);
  assert.equal(cookie.sameSite, "lax");
  assert.equal(cookie.path, "/");
  assert.equal(cookie.secure, false);
  assert.ok(cookie.maxAge > 0);
});

test("the cookie is secure in production", () => {
  assert.equal(patientCookie("id-1", { production: true }).secure, true);
});
