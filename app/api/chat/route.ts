import { NextRequest, NextResponse } from "next/server";
import systemPrompt from "@/lib/systemPrompt";
import { getGroqClient } from "@/lib/groq";
import type { ChatMessage } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

function errorResponse(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse("Request body must be valid JSON.", 400);
  }

  const messages = (body as { messages?: unknown })?.messages;
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > 100) {
    return errorResponse("Provide between 1 and 100 conversation messages.", 400);
  }
  const valid = messages.every((item): item is ChatMessage =>
    !!item && typeof item === "object" &&
    ((item as ChatMessage).role === "user" || (item as ChatMessage).role === "assistant") &&
    typeof (item as ChatMessage).content === "string" &&
    (item as ChatMessage).content.length > 0 && (item as ChatMessage).content.length <= 50_000
  );
  if (!valid) return errorResponse("Each message needs a valid role and non-empty content under 50,000 characters.", 400);
  if (messages[messages.length - 1].role !== "user") return errorResponse("The last message must be from the user.", 400);
  if (!process.env.GROQ_API_KEY) return errorResponse("The AI service is not configured. Add GROQ_API_KEY to the server environment.", 503);

  try {
    const completion = await getGroqClient().chat.completions.create({
      // The previous Llama model is no longer available on developer plans.
      model: "openai/gpt-oss-120b",
      messages: [{ role: "system", content: systemPrompt }, ...messages],
      stream: true,
    }, { signal: request.signal });

    const encoder = new TextEncoder();
    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        try {
          for await (const chunk of completion) {
            const text = chunk.choices[0]?.delta?.content;
            if (text) controller.enqueue(encoder.encode(text));
          }
          controller.close();
        } catch (error) {
          console.error("Groq stream failed:", error);
          controller.error(error);
        }
      },
      cancel() { request.signal.throwIfAborted(); },
    });
    return new Response(stream, {
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-cache, no-transform", "X-Content-Type-Options": "nosniff" },
    });
  } catch (error: unknown) {
    const status = (error as { status?: number })?.status;
    console.error("Groq request failed:", error);
    if (status === 429) return errorResponse("The AI service is busy. Please wait a moment and try again.", 429);
    if (status === 401) return errorResponse("The AI service key is invalid. Check GROQ_API_KEY in the server environment.", 401);
    if (request.signal.aborted) return errorResponse("The request was cancelled.", 408);
    if (error instanceof Error && (error.name === "APIConnectionTimeoutError" || error.name === "TimeoutError")) {
      return errorResponse("The AI service took too long to respond. Please try again.", 504);
    }
    return errorResponse("The AI service could not complete this request. Please try again.", 502);
  }
}
