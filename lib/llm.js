import { ChatGoogleGenerativeAI } from "@langchain/google-genai";

let model;

export function getChatModel() {
  if (!model) {
    model = new ChatGoogleGenerativeAI({
      model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
      apiKey: process.env.GOOGLE_API_KEY,
      temperature: 0.3,
      // The free tier limit is per minute: fail fast with the provider's wait time instead of hanging.
      maxRetries: 1,
    });
  }
  return model;
}
