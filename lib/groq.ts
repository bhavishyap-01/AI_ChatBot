import Groq from "groq-sdk";

// Keep provider setup here so another SDK can replace Groq without changing the UI.
let client: Groq | undefined;

export function getGroqClient(): Groq {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error("GROQ_API_KEY is not configured.");
  client ??= new Groq({ apiKey, timeout: 60_000, maxRetries: 0 });
  return client;
}
