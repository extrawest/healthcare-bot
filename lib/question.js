export const MAX_QUESTION_LENGTH = 2000;

export function parseQuestion(body) {
  const question = typeof body?.question === "string" ? body.question.trim() : "";
  if (!question) return { error: "Missing question" };
  if (question.length > MAX_QUESTION_LENGTH) {
    return { error: `The question is longer than ${MAX_QUESTION_LENGTH} characters` };
  }
  return { question };
}
