const RATE_LIMIT = /quota|rate limit|RESOURCE_EXHAUSTED|\b429\b/i;
const RETRY_AFTER = /retry in ([\d.]+)s/i;
const BAD_KEY = /API key not valid|API_KEY_INVALID|PERMISSION_DENIED/i;
const UNREACHABLE = /ECONNREFUSED|ENOTFOUND|ETIMEDOUT|fetch failed/i;

function messageOf(err) {
  return String(err?.message || err);
}

export function describeError(err) {
  const message = messageOf(err);

  if (RATE_LIMIT.test(message)) {
    const match = RETRY_AFTER.exec(message);
    const hint = match ? ` Try again in about ${Math.ceil(Number(match[1]))}s.` : "";
    return `Gemini rate-limited this request.${hint}`;
  }
  if (BAD_KEY.test(message)) return "Gemini rejected the API key. Check GOOGLE_API_KEY.";
  if (UNREACHABLE.test(`${message} ${err?.cause?.code || ""}`)) {
    return "Cannot reach Qdrant. Is it running (npm run db:up) and is QDRANT_URL correct?";
  }
  return message.split("\n")[0];
}
