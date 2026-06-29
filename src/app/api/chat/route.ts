import Anthropic from "@anthropic-ai/sdk";
import { NextRequest } from "next/server";
import { buildSystemPrompt } from "@/lib/systemPrompt";
import { offlineAnswer } from "@/lib/offlineAnswer";
import { checkRateLimit } from "@/lib/rateLimit";

export const runtime = "nodejs";

const MAX_MESSAGES = 20;
const MAX_CHARS = 2000;
const DEFAULT_MODEL = "claude-opus-4-8";

type ClientMessage = { role: "user" | "assistant"; content: string };

function clientIp(req: NextRequest): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "anonymous";
}

/** Validate and trim the incoming message history into the Anthropic message shape. */
function sanitize(messages: unknown): Anthropic.MessageParam[] | null {
  if (!Array.isArray(messages) || messages.length === 0) return null;
  const trimmed = messages.slice(-MAX_MESSAGES) as ClientMessage[];
  const out: Anthropic.MessageParam[] = [];
  for (const m of trimmed) {
    if (!m || (m.role !== "user" && m.role !== "assistant")) return null;
    if (typeof m.content !== "string" || m.content.trim() === "") return null;
    out.push({ role: m.role, content: m.content.slice(0, MAX_CHARS) });
  }
  // The Anthropic API requires the conversation to start with a user turn.
  if (out[0].role !== "user") return null;
  return out;
}

function textStreamResponse(text: string): Response {
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(encoder.encode(text));
      controller.close();
    },
  });
  return new Response(stream, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "X-Mode": "offline" },
  });
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return new Response("Invalid JSON body.", { status: 400 });
  }

  const messages = sanitize((body as { messages?: unknown })?.messages);
  if (!messages) {
    return new Response("Invalid 'messages' payload.", { status: 400 });
  }

  const { allowed, retryAfterSeconds } = checkRateLimit(clientIp(req));
  if (!allowed) {
    return new Response("Too many requests. Please slow down a moment.", {
      status: 429,
      headers: { "Retry-After": String(retryAfterSeconds) },
    });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  const lastUser = [...messages].reverse().find((m) => m.role === "user");
  const question = typeof lastUser?.content === "string" ? lastUser.content : "";

  // No key configured → graceful offline fallback so the site is still useful.
  if (!apiKey) {
    return textStreamResponse(offlineAnswer(question));
  }

  const client = new Anthropic({ apiKey });
  const model = process.env.CHAT_MODEL?.trim() || DEFAULT_MODEL;
  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        const llmStream = client.messages.stream({
          model,
          max_tokens: 1024,
          system: buildSystemPrompt(),
          messages,
        });

        for await (const event of llmStream) {
          if (
            event.type === "content_block_delta" &&
            event.delta.type === "text_delta"
          ) {
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
        controller.close();
      } catch (err) {
        console.error("Chat stream error:", err);
        // If the model call fails mid-flight, degrade to the offline answer.
        controller.enqueue(encoder.encode(offlineAnswer(question)));
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "X-Mode": "live" },
  });
}
