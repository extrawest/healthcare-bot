export const PATIENT_COOKIE = "patient_id";
const ONE_YEAR = 60 * 60 * 24 * 365;
const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isPatientId(value) {
  return typeof value === "string" && UUID_V4.test(value);
}

export function newPatientId() {
  return crypto.randomUUID();
}

export function patientCookie(value, { production }) {
  return {
    name: PATIENT_COOKIE,
    value,
    httpOnly: true,
    sameSite: "lax",
    secure: production,
    path: "/",
    maxAge: ONE_YEAR,
  };
}
