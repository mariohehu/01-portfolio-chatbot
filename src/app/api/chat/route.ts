import Anthropic from "@anthropic-ai/sdk";
import { NextRequest } from "next/server";
import { buildSystemPrompt } from "@/lib/systemPrompt";
import { offlineAnswer } from "@/lib/offlineAnswer";
import { checkRateLimit } from "@/lib/rateLimit";

export const runtime = "nodejs";

const MAX_MESSAGES = 20;
const MAX_CHARS = 2000;
const MAX_BODY_BYTES = 500_000; // generous bound for a legitimate long chat session
const DEFAULT_MODEL = "claude-opus-4-8";

type ClientMessage = { role: "user" | "assistant"; content: string };

function clientIp(req: NextRequest): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) {
    const hops = fwd.split(",").map((h) => h.trim()).filter(Boolean);
    // The left-most hop is client-supplied and trivially spoofable (a caller can send
    // a different one on every request to dodge the rate limiter). Trust the
    // right-most hop instead — it's appended by the nearest proxy in front of this
    // server (e.g. the hosting platform's edge network) and reflects the actual
    // connecting IP rather than an attacker-chosen value.
    if (hops.length > 0) return hops[hops.length - 1];
  }
  return req.headers.get("x-real-ip") ?? "anonymous";
}

/** Validate and trim the incoming message history into the Anthropic message shape. */
function sanitize(messages: unknown): Anthropic.MessageParam[] | null {
  if (!Array.isArray(messages) || messages.length === 0) return null;
  let trimmed = messages.slice(-MAX_MESSAGES) as ClientMessage[];
  // Slicing to the last N messages can land on an assistant turn (the client sends
  // its full alternating history with no cap of its own). The Anthropic API requires
  // the first message to be from the user, so drop any leading non-user turns instead
  // of rejecting an otherwise-valid, merely-long conversation outright.
  const firstUserIndex = trimmed.findIndex((m) => m?.role === "user");
  trimmed = firstUserIndex === -1 ? [] : trimmed.slice(firstUserIndex);
  if (trimmed.length === 0) return null;

  const out: Anthropic.MessageParam[] = [];
  for (const m of trimmed) {
    if (!m || (m.role !== "user" && m.role !== "assistant")) return null;
    if (typeof m.content !== "string" || m.content.trim() === "") return null;
    // The Anthropic API requires strict user/assistant alternation, not just a
    // user-first array — reject a malformed history instead of forwarding a
    // request Anthropic would reject anyway (this endpoint accepts arbitrary
    // caller JSON, not only what the bundled ChatWidget happens to send).
    const prev = out[out.length - 1];
    if (prev && prev.role === m.role) return null;
    out.push({ role: m.role, content: m.content.slice(0, MAX_CHARS) });
  }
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

/**
 * Read the request body as JSON while enforcing a hard byte cap, cancelling the
 * stream as soon as it's exceeded instead of buffering an attacker-controlled
 * payload of unbounded size. `Content-Length` alone isn't enough to rely on —
 * it can be absent under chunked transfer or simply wrong — so the cap is
 * enforced on the actual bytes read.
 */
async function readJsonWithLimit(req: NextRequest, maxBytes: number): Promise<unknown> {
  const reader = req.body?.getReader();
  if (!reader) return JSON.parse(await req.text());

  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      throw new Error("Request body too large.");
    }
    chunks.push(value);
  }
  const combined = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return JSON.parse(new TextDecoder().decode(combined));
}

export async function POST(req: NextRequest) {
  // Rate-limit BEFORE any body parsing — otherwise a client already over the
  // limit still forces the server to fully parse (and previously, buffer with
  // no size cap) each request body before being rejected.
  const { allowed, retryAfterSeconds } = checkRateLimit(clientIp(req));
  if (!allowed) {
    return new Response("Too many requests. Please slow down a moment.", {
      status: 429,
      headers: { "Retry-After": String(retryAfterSeconds) },
    });
  }

  let body: unknown;
  try {
    body = await readJsonWithLimit(req, MAX_BODY_BYTES);
  } catch (err) {
    if (err instanceof Error && err.message === "Request body too large.") {
      return new Response("Request body too large.", { status: 413 });
    }
    return new Response("Invalid JSON body.", { status: 400 });
  }

  const messages = sanitize((body as { messages?: unknown })?.messages);
  if (!messages) {
    return new Response("Invalid 'messages' payload.", { status: 400 });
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
      let deltaSent = false;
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
            deltaSent = true;
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
        controller.close();
      } catch (err) {
        console.error("Chat stream error:", err);
        // If nothing has streamed yet, degrade to the full offline answer. If the
        // model failed partway through, appending the full offline answer would
        // concatenate it onto the partial live text with no separator — send a
        // short interruption notice instead.
        if (deltaSent) {
          controller.enqueue(
            encoder.encode("\n\n[Connection interrupted — please try again.]"),
          );
        } else {
          controller.enqueue(encoder.encode(offlineAnswer(question)));
        }
        controller.close();
      }
    },
  });

  // No "X-Mode" header here (unlike the offline-path response above): whether
  // this stream actually stays live or falls back to the offline answer mid-
  // request is only known once the stream runs, but headers must be fixed
  // before that — a hardcoded "live" label would misreport the offline
  // fallback case as live. The header isn't read by any client code, so
  // omitting it here has no functional effect.
  return new Response(stream, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
