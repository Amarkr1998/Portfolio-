// Server-side only. Never import this from a client component.
// Talks to an Azure OpenAI chat completions deployment, with tool calling.

export type ToolCall = { id: string; type: "function"; function: { name: string; arguments: string } };
export type ChatMessage =
  | { role: "system" | "user"; content: string }
  | { role: "assistant"; content: string | null; tool_calls?: ToolCall[] }
  | { role: "tool"; tool_call_id: string; content: string };
export type ModelEvent = { t: "text"; v: string } | { t: "calls"; calls: ToolCall[] } | { t: "finish"; reason: string | null };

// Time allowed to receive response headers from Azure.
const CONNECT_TIMEOUT_MS = 20_000;
// A silent gap between chunks longer than this ends the stream.
const READ_TIMEOUT_MS = 20_000;

export function isAzureAIConfigured(): boolean {
  return Boolean(process.env.AZURE_AI_ENDPOINT && process.env.AZURE_AI_API_KEY && process.env.AZURE_AI_DEPLOYMENT);
}

// Reasoning models (gpt-5.x, o-series) default to "medium" effort, which can
// think silently for 20–90s before the first visible token. "low" keeps
// grounded answers to a few seconds. AZURE_AI_REASONING_EFFORT=off is for
// deployments without reasoning; one that rejects it is remembered here.
let effortRejected = false;
function reasoningEffort(): string | null {
  const effort = (process.env.AZURE_AI_REASONING_EFFORT || "low").trim().toLowerCase();
  return effortRejected || effort === "off" ? null : effort;
}

// In production a stuck connection was seen to outlive its AbortSignal until
// the platform killed the function. A plain timer doesn't depend on the stuck
// operation noticing.
function within<T>(ms: number, code: string, work: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  const late = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(code)), ms);
  });
  return Promise.race([work, late]).finally(() => clearTimeout(timer));
}

async function connect(messages: ChatMessage[], tools: unknown[] | null, signal: AbortSignal): Promise<Response> {
  const endpoint = process.env.AZURE_AI_ENDPOINT!.replace(/\/+$/, "");
  const version = process.env.AZURE_AI_API_VERSION || "2024-12-01-preview";
  const effort = reasoningEffort();
  const res = await fetch(`${endpoint}/openai/deployments/${process.env.AZURE_AI_DEPLOYMENT}/chat/completions?api-version=${version}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "api-key": process.env.AZURE_AI_API_KEY! },
    body: JSON.stringify({
      messages,
      stream: true,
      // Enough for a detailed multi-project answer, still bounded for cost.
      max_completion_tokens: 1200,
      ...(tools ? { tools } : {}),
      ...(effort ? { reasoning_effort: effort } : {}),
    }),
    signal,
  });
  if (res.status === 400 && effort && (await res.clone().text()).includes("reasoning_effort")) {
    effortRejected = true;
    return connect(messages, tools, signal);
  }
  return res;
}

/** One model call. Throws on failure; the caller decides what to show. */
export async function* streamChat(messages: ChatMessage[], tools: unknown[] | null, signal: AbortSignal): AsyncGenerator<ModelEvent> {
  const own = new AbortController();
  const both = AbortSignal.any([signal, own.signal]);
  try {
    const res = await within(CONNECT_TIMEOUT_MS, "AZURE_REQUEST_TIMEOUT", connect(messages, tools, both));
    if (!res.ok || !res.body) throw new Error(`AZURE_REQUEST_FAILED:${res.status}`);

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    const calls: ToolCall[] = [];
    let reason: string | null = null;
    let buffer = "";
    while (true) {
      const { done, value } = await within(READ_TIMEOUT_MS, "AZURE_READ_TIMEOUT", reader.read());
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";
      for (const line of lines) {
        const data = line.trim();
        if (!data.startsWith("data:") || data.endsWith("[DONE]")) continue;
        let choice;
        try {
          choice = JSON.parse(data.slice(5))?.choices?.[0];
        } catch {
          continue; // malformed frame
        }
        if (choice?.finish_reason) reason = choice.finish_reason;
        if (choice?.delta?.content) yield { t: "text", v: choice.delta.content };
        // A call arrives in pieces: its name first, then its arguments bit by bit.
        for (const d of choice?.delta?.tool_calls ?? []) {
          const call = (calls[d.index] ??= { id: "", type: "function", function: { name: "", arguments: "" } });
          if (d.id) call.id = d.id;
          if (d.function?.name) call.function.name = d.function.name;
          call.function.arguments += d.function?.arguments ?? "";
        }
      }
    }
    // Arguments cut off by the length limit would be broken JSON.
    if (calls.length && reason !== "length") yield { t: "calls", calls: calls.filter(Boolean) };
    yield { t: "finish", reason };
  } finally {
    own.abort();
  }
}
