import { cookies } from "next/headers";
import { PATIENT_COOKIE, isPatientId, newPatientId, patientCookie } from "./patient.js";

async function assign(store) {
  const id = newPatientId();
  store.set(patientCookie(id, { production: process.env.NODE_ENV === "production" }));
  return id;
}

export async function currentPatientId() {
  const store = await cookies();
  const value = store.get(PATIENT_COOKIE)?.value;
  if (isPatientId(value)) return value;
  return assign(store);
}

export async function startNewPatient() {
  return assign(await cookies());
}
