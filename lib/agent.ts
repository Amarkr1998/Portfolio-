// The agent loop. The model answers straight away from the first search, or
// calls tools and looks at what they return first, a few times at most.
import type { ChatMessage, ModelEvent, ToolCall } from "@/lib/azure-ai";
import { answerWithoutModel, createGuard, ground, NOT_FOUND, redact, screen, SYSTEM_PROMPT, unsafeOutput } from "@/lib/assistant";
import { PAGES, RUNNING, runTool, TOOLS } from "@/lib/agent-tools";
import { skillsIn } from "@/lib/skill-match";
import type { AgentEvent, Card, Source } from "@/lib/agent-types";

const MAX_ROUNDS = 4; // model calls per question
const MAX_TOOL_CALLS = 8;

export type Turn = { role: "user" | "assistant"; content: string };
export type Model = (messages: ChatMessage[], tools: typeof TOOLS | null) => AsyncIterable<ModelEvent>;
type Input = {
  messages: Turn[];
  /** Path of the page the visitor is on. */
  page?: string;
  /** Null when no model is configured or today's allowance is used up. */
  model: Model | null;
  onModelCall?: () => void;
  onDone?: (outcome: string, tools: string[]) => void;
};

const pageTitle = (path?: string) => (path ? Object.values(PAGES).find((p) => !p.external && p.href === path)?.title : undefined);

/** Next questions the portfolio can answer, chosen without the model. */
export function followUps(asked: string[], sources: Source[], cards: Card[], page?: string): string[] {
  const out: string[] = [];
  if (cards.some((c) => c.kind === "skills")) out.push("Which project shows these skills best?", "Draft a message about this role");
  for (const s of sources) {
    const m = /^\/work\/([\w-]+)/.exec(s.href);
    const name = m && PAGES[m[1]]?.title;
    if (!name) continue;
    out.push(`How is ${name} secured?`, `What was difficult about ${name}?`);
    if (page !== s.href.split("#")[0]) out.push(`Open the ${name} case study`);
  }
  out.push("Which AI projects has he built?", "Compare AgentShield AI and PayNexa", "How can I contact him?");
  const seen = new Set(asked.map((q) => q.toLowerCase()));
  return [...new Set(out)].filter((q) => !seen.has(q.toLowerCase())).slice(0, 3);
}

const isProject = (s: Source) => /^\/work\/|github\.com/.test(s.href);

/**
 * What an answer rests on. Search also returns projects that share a few words
 * with the question, so a project is listed only if the answer names it, in the
 * order it does. `seen` is everything the model was given; `best` is the part
 * worth listing when it isn't a project.
 */
export function citedSources(answer: string, seen: Source[], best: Source[]): Source[] {
  const text = answer.toLowerCase();
  const at = (s: Source) => text.indexOf(s.title.split(/[ :(]/)[0].toLowerCase());
  const projects = new Map<string, Source>();
  for (const s of seen) {
    const page = s.href.split("#")[0];
    if (isProject(s) && at(s) >= 0 && !projects.has(page)) projects.set(page, s);
  }
  const others = new Map(best.filter((s) => !isProject(s)).map((s) => [s.href, s]));
  return [...[...projects.values()].sort((a, b) => at(a) - at(b)), ...others.values()].slice(0, 4);
}

export async function* runAgent({ messages, page, model, onModelCall, onDone }: Input): AsyncGenerator<AgentEvent> {
  const question = messages[messages.length - 1].content;
  const asked = messages.filter((m) => m.role === "user").map((m) => m.content);
  const used: string[] = [];

  const blocked = screen(question);
  if (blocked) {
    onDone?.(`refused:${blocked.code}`, used);
    yield { t: "mode", v: "text" };
    yield { t: "text", v: blocked.refuse };
    yield { t: "end", sources: [], followUps: followUps(asked, [], []) };
    return;
  }

  const viewing = pageTitle(page);
  // "How does this work?" on a case study is about that project.
  const earlier = asked.at(-2)?.slice(0, 300) || (viewing && /\b(this|it|its|here)\b/i.test(question) ? viewing : "");
  yield { t: "step", id: 0, label: "Searching the portfolio", state: "run" };
  const first = ground(question, earlier);
  yield { t: "step", id: 0, label: "Searched the portfolio", state: "done", detail: first.hits.length ? `${first.hits.length} ${first.hits.length === 1 ? "passage" : "passages"}` : "Nothing direct" };

  const cards: Card[] = [];
  const read: Source[] = [];

  function* quote(outcome: string): Generator<AgentEvent> {
    onDone?.(outcome, used);
    yield { t: "mode", v: "text" };
    // A pasted job description: list what is recognised instead of quoting.
    const rows = question.length > 240 && !cards.length ? skillsIn(question) : [];
    if (rows.length > 1) {
      const card: Card = { kind: "skills", rows, partial: true };
      yield { t: "text", v: "These skills appear in both your text and Amar's portfolio." };
      yield { t: "card", card };
      yield { t: "end", sources: [], followUps: [] };
      return;
    }
    const a = answerWithoutModel(question, earlier);
    yield { t: "text", v: a.text };
    yield { t: "end", sources: a.sources, followUps: followUps(asked, a.sources, [], page) };
  }
  if (!model) return yield* quote("fallback:no-model");

  const chat: ChatMessage[] = [
    { role: "system", content: `${SYSTEM_PROMPT}${viewing ? `The visitor is looking at: ${viewing}. "This" may mean that page.\n\n` : ""}${first.context}` },
    ...messages.map((m) => ({ role: m.role, content: redact(m.content) }) as ChatMessage),
  ];
  let answer = "";
  let stepId = 0;
  let finish: string | null = null;

  try {
    for (let round = 0; round < MAX_ROUNDS; round++) {
      onModelCall?.();
      const calls: ToolCall[] = [];
      const guard = createGuard();
      let said = "";
      const say = function* (chunk: string): Generator<AgentEvent> {
        if (!chunk) return;
        if (!answer) yield { t: "mode", v: "ai" };
        // Words written before a tool call shouldn't run into those after it.
        const v = !said && answer ? `\n\n${chunk}` : chunk;
        said += chunk;
        answer += v;
        yield { t: "text", v };
      };
      const mayUseTools = round < MAX_ROUNDS - 1 && used.length < MAX_TOOL_CALLS;
      for await (const e of model(chat, mayUseTools ? TOOLS : null)) {
        if (e.t === "text") yield* say(guard.push(e.v));
        else if (e.t === "calls") calls.push(...e.calls);
        else finish = e.reason;
        if (guard.blocked) break;
      }
      yield* say(guard.end());
      if (guard.blocked) {
        onDone?.("filtered", used);
        yield { t: "end", sources: [], followUps: [], error: "filtered" };
        return;
      }
      if (!calls.length) break;

      chat.push({ role: "assistant", content: said || null, tool_calls: calls });
      for (const call of calls) {
        const id = ++stepId;
        const over = used.length >= MAX_TOOL_CALLS;
        // One move per answer: two would leave the visitor somewhere they didn't choose.
        const again = call.function.name === "open_page" && used.includes("open_page");
        yield { t: "step", id, label: RUNNING[call.function.name] ?? "Working", state: "run" };
        const r = over || again ? { label: "Skipped a step", forModel: "Error: limit reached. Answer with what you have." } : runTool(call.function.name, call.function.arguments);
        used.push(call.function.name);
        yield { t: "step", id, label: r.label, state: "done", detail: "detail" in r ? r.detail : undefined };
        if ("sources" in r && r.sources) read.push(...r.sources);
        if ("action" in r && r.action) yield { t: "action", action: r.action };
        if ("card" in r && r.card && !(r.card.kind === "draft" && unsafeOutput(`${r.card.subject} ${r.card.body}`))) {
          cards.push(r.card);
          yield { t: "card", card: r.card };
        }
        chat.push({ role: "tool", tool_call_id: call.id, content: r.forModel });
      }
    }
  } catch (err) {
    // Log a code only: upstream errors can contain endpoint details.
    console.error("AI chat error:", err instanceof Error ? err.message.split(":").slice(0, 2).join(":") : "unknown");
    if (!answer) return yield* quote("fallback:upstream");
    onDone?.("ai:cut-short", used);
    yield { t: "end", sources: [], followUps: [], note: "timeout" };
    return;
  }

  if (!answer.trim()) {
    onDone?.("empty", used);
    // A tool may have done all that was asked, such as opening a page.
    yield { t: "end", sources: [], followUps: [], ...(used.length ? {} : { error: finish === "content_filter" ? ("filtered" as const) : ("empty" as const) }) };
    return;
  }
  onDone?.("ai", used);
  // Sources belong to answers, not to refusals or to steps like opening a page.
  const onlyActed = used.length > 0 && used.every((u) => ["open_page", "set_display", "draft_message", "check_skills"].includes(u));
  const declined = answer.includes(NOT_FOUND.split(".")[0]);
  const sources = onlyActed || declined ? [] : citedSources(answer, read.length ? [...read, ...first.read] : [...first.sources, ...first.read], read.length ? read : first.sources);
  yield { t: "end", sources, followUps: followUps(asked, sources, cards, page), note: finish === "length" ? "length" : undefined };
}
