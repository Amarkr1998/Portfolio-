import { NextRequest } from "next/server";
import { isAzureAIConfigured, streamChat } from "@/lib/azure-ai";
import { runAgent, type Turn } from "@/lib/agent";
import type { AgentEvent } from "@/lib/agent-types";
import { checkRateLimit, takeDailyBudget } from "@/lib/rate-limit";
import { MAX_ASSISTANT_MESSAGE_LENGTH, MAX_HISTORY, MAX_MESSAGE_LENGTH } from "@/lib/ai-constants";

export const runtime = "nodejs";
// Above TOTAL_MS, so an answer always gets a clean ending before the platform
// stops the function.
export const maxDuration = 60;
const TOTAL_MS = 50_000;

// MAX_HISTORY turns at their caps plus JSON overhead fit; anything larger is
// rejected before it's parsed.
const MAX_BODY_BYTES = 160 * 1024;

function isValidHistory(value: unknown): value is Turn[] {
  if (!Array.isArray(value) || !value.length || value.length > MAX_HISTORY) return false;
  return value.every((m) => {
    if (!m || typeof m !== "object" || typeof m.content !== "string" || !m.content.trim()) return false;
    if (m.role === "user") return m.content.length <= MAX_MESSAGE_LENGTH;
    return m.role === "assistant" && m.content.length <= MAX_ASSISTANT_MESSAGE_LENGTH;
  });
}

function getClientKey(req: NextRequest): string {
  // Best-effort client identifier for rate limiting — trusts the first hop's
  // forwarded-for header when present (typical behind Vercel/a reverse proxy).
  const forwardedFor = req.headers.get("x-forwarded-for");
  return forwardedFor?.split(",")[0]?.trim() || "unknown";
}

const fail = (status: number, error: string, headers: Record<string, string> = {}) => Response.json({ error }, { status, headers });

// Lets the chat panel state up front whether the assistant is available on
// this deployment. Reveals nothing beyond a boolean.
export function GET() {
  return Response.json({ configured: isAzureAIConfigured() }, { headers: { "Cache-Control": "no-store" } });
}

/** Answers with one JSON event per line; see lib/agent-types.ts. */
export async function POST(req: NextRequest) {
  const started = Date.now();
  const { allowed, retryAfterSeconds } = checkRateLimit(getClientKey(req));
  if (!allowed) return fail(429, "Too many requests. Please wait a moment before trying again.", retryAfterSeconds ? { "Retry-After": String(retryAfterSeconds) } : {});

  if (Number(req.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) return fail(413, "Request is too large.");
  let body: { messages?: unknown; page?: unknown } | null;
  try {
    const raw = await req.text();
    if (raw.length > MAX_BODY_BYTES) return fail(413, "Request is too large.");
    body = JSON.parse(raw);
  } catch {
    return fail(400, "Invalid request body.");
  }
  const messages = body?.messages;
  if (!isValidHistory(messages)) return fail(400, "Request must include a valid message history.");
  if (messages[messages.length - 1].role !== "user") return fail(400, "Last message must be from the user.");

  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), TOTAL_MS);
  // The first call needs room in the daily limit. Later calls for the same
  // question count towards it but are let through, so an answer can finish.
  let calls = 0;
  const events = runAgent({
    messages,
    page: typeof body?.page === "string" ? body.page : undefined,
    model: isAzureAIConfigured() && takeDailyBudget() ? (m, tools) => streamChat(m, tools, stop.signal) : null,
    onModelCall: () => calls++ > 0 && takeDailyBudget(),
    // One line per request: outcome and size, never what was asked or answered.
    onDone: (outcome, tools) =>
      console.info(JSON.stringify({ event: "assistant", outcome, tools, modelCalls: calls, ms: Date.now() - started, inputChars: messages[messages.length - 1].content.length })),
  });

  const encoder = new TextEncoder();
  // Safari and some mobile networks hold a reply back until it has some size.
  // Spaces after the first event get it through at once; JSON ignores them.
  let pad = " ".repeat(2048);
  const stream = new ReadableStream<Uint8Array>({
    async pull(c) {
      const next: IteratorResult<AgentEvent, void> = await events.next();
      if (next.done) {
        clearTimeout(timer);
        c.close();
      } else {
        c.enqueue(encoder.encode(`${JSON.stringify(next.value)}${pad}\n`));
        pad = "";
      }
    },
    cancel() {
      clearTimeout(timer);
      stop.abort();
    },
  });
  return new Response(stream, { headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store, no-transform", "X-Accel-Buffering": "no" } });
}
