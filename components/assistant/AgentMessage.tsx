"use client";

import { useEffect, useState } from "react";
import { AlertCircle, Check, ChevronDown, Copy, CornerUpLeft, LoaderCircle, RotateCcw, Volume2, VolumeX } from "lucide-react";
import MarkdownLite from "@/components/ui/MarkdownLite";
import AgentCard, { SmartLink } from "./Cards";
import AgentOrb from "./AgentOrb";
import type { Message, Receipt } from "./useAgent";

const LONG = 420;

export function UserMessage({ text }: { text: string }) {
  const [all, setAll] = useState(false);
  const long = text.length > LONG;
  return (
    <div className="ml-auto max-w-[88%] agent-you rounded-2xl rounded-br-md px-4 py-2.5 text-white">
      <span className="sr-only">You: </span>
      <p className="whitespace-pre-wrap break-words">{long && !all ? `${text.slice(0, LONG).trimEnd()}…` : text}</p>
      {long && (
        <button type="button" onClick={() => setAll(!all)} className="mt-1 text-sm underline underline-offset-4">
          {all ? "Show less" : "Show all"}
        </button>
      )}
    </div>
  );
}

function Steps({ m, live, still }: { m: Message; live: boolean; still: boolean }) {
  const [open, setOpen] = useState(false);
  const waiting = live && !m.content && m.steps.every((s) => s.done);
  const show = live || open;
  // Until there is an answer to read, the work itself is what there is to see.
  const stage = live && !m.content;
  return (
    <div className={stage ? "agent-stage" : "text-sm text-fg-2"}>
      {stage && <AgentOrb size={116} state="working" still={still} className="shrink-0" />}
      {!live && (
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="flex min-h-7 items-center gap-1.5 hover:text-fg">
          <Check size={14} className="text-[var(--ok)]" aria-hidden="true" />
          {m.steps.length} {m.steps.length === 1 ? "step" : "steps"}
          {m.ms ? `, ${(m.ms / 1000).toFixed(1)} s` : ""}
          <ChevronDown size={14} className={`transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
        </button>
      )}
      {show && (
        <ol className="agent-steps">
          {m.steps.map((s) => (
            <li key={s.id} data-done={s.done}>
              <span className="text-fg">{s.label}</span>
              {s.detail && <span> · {s.detail}</span>}
            </li>
          ))}
          {waiting && (
            <li data-done={false}>
              <span className="text-fg">Thinking</span>
            </li>
          )}
        </ol>
      )}
    </div>
  );
}

function ReceiptRow({ r, onUndo }: { r: Receipt; onUndo: () => void }) {
  const { action: a } = r;
  if (a.kind === "link") return <SmartLink href={a.href} title={a.title} className="btn btn-secondary btn-sm self-start" />;
  const what = a.kind === "open" ? `Opened ${a.title}` : `Switched to ${[a.theme && `the ${a.theme} theme`, a.mode && `${a.mode} mode`].filter(Boolean).join(" and ")}`;
  return (
    <p className="flex items-center justify-between gap-3 rounded-[var(--radius-md)] border border-line-strong py-2 pl-3.5 pr-2">
      <span className="flex items-center gap-2 text-fg">
        <Check size={16} className="shrink-0 text-[var(--ok)]" aria-hidden="true" /> {r.undone ? `${what}, then went back` : what}
      </span>
      {r.undo && !r.undone && (
        <button type="button" onClick={onUndo} className="btn btn-ghost btn-sm">
          <CornerUpLeft size={14} aria-hidden="true" /> Undo
        </button>
      )}
    </p>
  );
}

const canSpeak = () => typeof window !== "undefined" && "speechSynthesis" in window;

function Tools({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  useEffect(() => () => { if (canSpeak()) speechSynthesis.cancel(); }, []);

  const speak = () => {
    speechSynthesis.cancel();
    if (speaking) return setSpeaking(false);
    const u = new SpeechSynthesisUtterance(text.replace(/[*`#]/g, "").replace(/https?:\/\/\S+/g, "link"));
    u.lang = "en";
    u.onend = u.onerror = () => setSpeaking(false);
    speechSynthesis.speak(u);
    setSpeaking(true);
  };
  const button = "inline-flex min-h-8 items-center gap-1.5 rounded-md px-2 hover:bg-white/5 hover:text-fg";
  return (
    <div className="-ml-2 flex gap-1 text-sm text-fg-2">
      <button type="button" className={button} onClick={() => navigator.clipboard.writeText(text).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); }, () => {})}>
        {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />} {copied ? "Copied" : "Copy"}
      </button>
      {canSpeak() && (
        <button type="button" className={button} onClick={speak} aria-pressed={speaking}>
          {speaking ? <VolumeX size={14} aria-hidden="true" /> : <Volume2 size={14} aria-hidden="true" />} {speaking ? "Stop reading" : "Read aloud"}
        </button>
      )}
    </div>
  );
}

export default function AgentMessage({ m, live, latest, still, onRetry, onUndo }: { m: Message; live: boolean; latest: boolean; still: boolean; onRetry: () => void; onUndo: (i: number) => void }) {
  return (
    <div data-latest={latest || undefined} className="flex flex-col gap-3">
      <span className="sr-only">Assistant: </span>
      {(live || m.steps.length > 0) && <Steps m={m} live={live} still={still} />}
      {m.receipts.map((r, i) => (
        <ReceiptRow key={i} r={r} onUndo={() => onUndo(i)} />
      ))}
      {m.content && (
        <div className="leading-relaxed text-fg">
          <MarkdownLite text={m.content} />
        </div>
      )}
      {m.cards.map((c, i) => (
        <AgentCard key={i} card={c} />
      ))}
      {m.error && (
        <div role="alert" className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-[var(--radius-md)] border border-[color-mix(in_srgb,var(--danger)_50%,transparent)] px-4 py-3 text-fg">
          <AlertCircle size={17} className="shrink-0 text-[var(--danger)]" aria-hidden="true" />
          <span className="flex-1">{m.error}</span>
          <button type="button" onClick={onRetry} className="btn btn-secondary btn-sm">
            <RotateCcw size={14} aria-hidden="true" /> Retry
          </button>
        </div>
      )}
      {m.sources.length > 0 && (
        <p className="flex flex-wrap items-center gap-2 text-sm text-fg-2">
          <span className="mr-1">Sources</span>
          {m.sources.map((s) => (
            <SmartLink key={s.href} {...s} className="agent-source" />
          ))}
        </p>
      )}
      {(m.note || m.mode === "text") && !live && <p className="text-sm text-fg-2">{m.note ?? "Quoted from the portfolio, without AI."}</p>}
      {m.content && !live && <Tools text={m.content} />}
      {live && <LoaderCircle size={16} className={m.content ? "animate-spin text-accent" : "hidden"} aria-hidden="true" />}
    </div>
  );
}
