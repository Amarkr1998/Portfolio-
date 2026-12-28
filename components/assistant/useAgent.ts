"use client";

import { useEffect, useRef, useState } from "react";
import type { Action, AgentEvent, Card, Source } from "@/lib/agent-types";
import { MAX_ASSISTANT_MESSAGE_LENGTH, MAX_HISTORY, MAX_MESSAGE_LENGTH } from "@/lib/ai-constants";

export type Step = { id: number; label: string; detail?: string; done: boolean };
/** An action the panel carried out, with its way back. */
export type Receipt = { action: Action; undo?: () => void; undone?: boolean };
export type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  steps: Step[];
  cards: Card[];
  receipts: Receipt[];
  sources: Source[];
  followUps: string[];
  mode?: "ai" | "text";
  note?: string;
  error?: string;
  ms?: number;
};
type Turn = { role: "user" | "assistant"; content: string };

// Safety nets on top of the server's own deadlines, so a request always ends:
// nothing at all within FIRST_MS, or no ending within TOTAL_MS. The server sends
// its first step before any slow work, normally within half a second. Now and
// then a request gets no reply at all, so after SECOND_MS another is sent. The
// first is left running, since a slow phone network may still deliver it, and
// whichever replies first is used.
const SECOND_MS = 7_000;
const FIRST_MS = 32_000;
const TOTAL_MS = 58_000;

const ERRORS = {
  timeout: "The assistant took too long to answer. Please try again.",
  empty: "No answer came back that time. Please try again.",
  filtered: "That question couldn’t be answered. Try rephrasing it.",
};
const NOTES = { length: "Answer shortened. Ask a narrower question for more detail.", timeout: "Answer stopped early." };

const blank = (role: Message["role"], content = ""): Message => ({
  id: Math.random().toString(36).slice(2), role, content, steps: [], cards: [], receipts: [], sources: [], followUps: [],
});

// What the model is told a past answer was. An answer can be only a card or an
// action, and the server takes no empty turns.
function asTurn(m: Message): Turn {
  if (m.role === "user") return { role: "user", content: m.content.slice(0, MAX_MESSAGE_LENGTH) };
  const extra = m.cards.map((c) => (c.kind === "draft" ? `(Showed a draft email: ${c.subject})` : `(Showed a table of ${c.rows.length} skills)`));
  return { role: "assistant", content: [m.content, ...extra].filter(Boolean).join("\n").slice(0, MAX_ASSISTANT_MESSAGE_LENGTH) || "(Done)" };
}

// Resolves when the page is visible and online, plus a moment for the network
// to settle.
function backInFront(signal: AbortSignal) {
  return new Promise<void>((resolve) => {
    const events: [EventTarget, string][] = [[document, "visibilitychange"], [window, "online"], [signal, "abort"]];
    const check = () => {
      if (!signal.aborted && (document.visibilityState !== "visible" || !navigator.onLine)) return;
      events.forEach(([t, e]) => t.removeEventListener(e, check));
      setTimeout(resolve, 700);
    };
    events.forEach(([t, e]) => t.addEventListener(e, check));
    check();
  });
}

export function useAgent({ page, act }: { page: string; act: (a: Action) => (() => void) | undefined }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [busy, setBusy] = useState(false);
  const abort = useRef<AbortController | null>(null);
  const last = useRef<Turn[]>([]);

  // Closing the panel keeps an answer coming; only leaving the site stops it.
  useEffect(() => () => abort.current?.abort(), []);

  const change = (id: string, f: (m: Message) => Partial<Message>) => setMessages((all) => all.map((m) => (m.id === id ? { ...m, ...f(m) } : m)));

  async function run(turns: Turn[], id: string) {
    last.current = turns;
    setBusy(true);
    const c = new AbortController();
    abort.current = c;
    const started = Date.now();
    let late = false;
    const giveUp = () => {
      late = true;
      c.abort();
    };
    const total = setTimeout(giveUp, TOTAL_MS);
    let ended = false;
    let spoke = false; // anything received beyond steps

    const on = (e: AgentEvent) => {
      if (e.t !== "step") spoke = true;
      if (e.t === "step") {
        const step = { id: e.id, label: e.label, detail: e.detail, done: e.state === "done" };
        change(id, (m) => ({ steps: m.steps.some((s) => s.id === e.id) ? m.steps.map((s) => (s.id === e.id ? step : s)) : [...m.steps, step] }));
      } else if (e.t === "mode") change(id, () => ({ mode: e.v }));
      else if (e.t === "text") change(id, (m) => ({ content: m.content + e.v }));
      else if (e.t === "card") change(id, (m) => ({ cards: [...m.cards, e.card] }));
      else if (e.t === "action") {
        const undo = act(e.action);
        change(id, (m) => ({ receipts: [...m.receipts, { action: e.action, undo }] }));
      } else {
        ended = true;
        change(id, () => ({ sources: e.sources, followUps: e.followUps, error: e.error && ERRORS[e.error], note: e.note && NOTES[e.note] }));
      }
    };

    type Reply = { reader: ReadableStreamDefaultReader<Uint8Array>; start: ReadableStreamReadResult<Uint8Array> };
    // Resolves once a reply has begun, with its first bytes.
    const open = () =>
      new Promise<Reply>((resolve, reject) => {
        const tries: AbortController[] = [];
        let left = 0;
        let settled = false;
        const settle = (winner: AbortController | null, done: () => void) => {
          if (settled) return;
          settled = true;
          timers.forEach(clearTimeout);
          tries.forEach((t) => t !== winner && t.abort());
          done();
        };
        const attempt = async () => {
          const t = new AbortController();
          tries.push(t);
          left++;
          c.signal.addEventListener("abort", () => t.abort(), { once: true });
          try {
            const res = await fetch("/api/ai/chat", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ messages: turns, page }),
              signal: t.signal,
              cache: "no-store",
            });
            if (!res.ok || !res.body) {
              const data = await res.json().catch(() => ({}));
              throw new Error(data.error || "The assistant is temporarily unavailable. Please try again.");
            }
            const reader = res.body.getReader();
            const start = await reader.read();
            settle(t, () => resolve({ reader, start }));
          } catch (err) {
            if (--left === 0) settle(null, () => reject(err));
          }
        };
        const timers = [
          setTimeout(() => void attempt(), SECOND_MS),
          setTimeout(() => settle(null, () => reject(new Error(ERRORS.timeout))), FIRST_MS),
        ];
        void attempt();
      });

    const read = async () => {
      const { reader, start } = await open();
      const decoder = new TextDecoder();
      let buffer = "";
      for (let r = start; !r.done; r = await reader.read()) {
        buffer += decoder.decode(r.value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const l of lines) if (l.trim()) on(JSON.parse(l) as AgentEvent);
      }
    };

    try {
      await read().catch(async (err) => {
        // Phones cut the connection when the visitor switches apps or changes
        // network. If nothing was said yet, ask again once the page is back.
        if (!(err instanceof TypeError) || spoke || c.signal.aborted) throw err;
        await backInFront(c.signal);
        change(id, () => ({ steps: [] }));
        await read();
      });
      if (!ended) change(id, (m) => (m.content ? { note: NOTES.timeout } : { error: ERRORS.empty }));
    } catch (err) {
      const why =
        (err as Error).name === "AbortError"
          ? late || !c.signal.aborted ? ERRORS.timeout : "Stopped."
          : err instanceof TypeError ? "Couldn’t reach the assistant. Check your connection and try again." : (err as Error).message;
      change(id, (m) => (m.content ? { note: late ? NOTES.timeout : "Stopped." } : { error: why }));
    } finally {
      clearTimeout(total);
      change(id, (m) => ({ ms: Date.now() - started, steps: m.steps.filter((s) => s.done) }));
      // A newer request may have taken over after "New chat".
      if (abort.current === c) {
        abort.current = null;
        setBusy(false);
      }
    }
  }

  function send(text: string) {
    const content = text.trim().slice(0, MAX_MESSAGE_LENGTH);
    if (!content || busy) return;
    const q = blank("user", content);
    const a = blank("assistant");
    // Failed answers and the questions they belong to aren't worth resending.
    const kept = messages.filter((m, i) => !m.error && !messages[i + 1]?.error);
    let turns = [...kept, q].map(asTurn).slice(-MAX_HISTORY);
    if (turns[0].role === "assistant") turns = turns.slice(1);
    setMessages((all) => [...all, q, a]);
    void run(turns, a.id);
  }

  function retry() {
    if (busy || !last.current.length) return;
    const a = blank("assistant");
    setMessages((all) => [...all.slice(0, -1), a]);
    void run(last.current, a.id);
  }

  function reset() {
    abort.current?.abort();
    abort.current = null;
    setBusy(false);
    setMessages([]);
  }

  function undo(id: string, i: number) {
    messages.find((m) => m.id === id)?.receipts[i]?.undo?.();
    change(id, (m) => ({ receipts: m.receipts.map((r, k) => (k === i ? { ...r, undone: true } : r)) }));
  }

  return { messages, busy, send, retry, reset, undo, stop: () => abort.current?.abort() };
}
