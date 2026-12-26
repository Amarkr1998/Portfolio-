"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from "lucide-react";
import { ATTACK, PATTERNS, STAGES } from "@/data/lab";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import Segmented from "@/components/ui/Segmented";

export default function AgentLab() {
  const [pid, setPid] = useState("rag");
  const [attack, setAttack] = useState(false);
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const reducedMotion = useReducedMotion();
  const pattern = PATTERNS.find((p) => p.id === pid)!;
  const steps = attack ? ATTACK : pattern.steps;
  const step = steps[i];
  const used = new Set(steps.map((s) => s.stage));
  const atEnd = i === steps.length - 1;
  const running = playing && !atEnd;

  useEffect(() => {
    if (!running) return;
    const t = setTimeout(() => setI((n) => n + 1), reducedMotion ? 2600 : 1700);
    return () => clearTimeout(t);
  }, [running, i, reducedMotion]);

  const choose = (id: string, hostile = false) => {
    setPid(id);
    setAttack(hostile);
    setI(0);
    setPlaying(false);
  };

  return (
    <div className="on-dark overflow-hidden rounded-[var(--radius-lg)] border border-line">
      <div className="grid gap-5 border-b border-line p-5 sm:p-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
        <Segmented label="Agent pattern" value={attack ? "" : pid} onChange={(v) => choose(v)} options={PATTERNS.map((p) => ({ id: p.id, label: p.name }))} />
        <button type="button" aria-pressed={attack} onClick={() => choose(pid, !attack)} className={`btn btn-sm border justify-self-start ${attack ? "border-[var(--danger)] text-fg" : "border-line text-fg-2 hover:text-fg"}`}>
          Run a prompt injection
        </button>
      </div>

      <ol className="grid gap-2 p-5 sm:grid-cols-3 sm:p-6 lg:grid-cols-9" aria-label="Pipeline stages">
        {STAGES.map((s, n) => {
          const active = s.id === step.stage;
          const first = steps.findIndex((x) => x.stage === s.id);
          const visited = first !== -1 && first <= i;
          return (
            <li key={s.id}>
              <button
                type="button"
                disabled={!used.has(s.id)}
                aria-current={active ? "step" : undefined}
                onClick={() => { setPlaying(false); setI(first); }}
                className={`flex h-full w-full items-center gap-3 rounded-[var(--radius-md)] border p-3 text-left text-sm transition-[border-color,background-color,box-shadow] duration-300 lg:min-h-28 lg:flex-col lg:items-start lg:justify-between ${
                  active
                    ? "border-[var(--accent)] bg-[color-mix(in_srgb,var(--accent)_20%,transparent)] shadow-[0_0_32px_-8px_var(--accent)]"
                    : visited
                      ? "border-line-strong bg-surface"
                      : used.has(s.id)
                        ? "border-line"
                        : "border-dashed border-line text-fg-3"
                }`}
              >
                <span className="font-mono text-xs text-fg-3">{n + 1}</span>
                <span className="font-medium">{s.label}</span>
                {!used.has(s.id) && <span className="sr-only">(not used by this pattern)</span>}
              </button>
            </li>
          );
        })}
      </ol>

      <div className="grid gap-6 border-t border-line p-5 sm:p-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className="btn btn-primary btn-sm" onClick={() => { if (atEnd) setI(0); setPlaying(!running); }}>
              {running ? <Pause size={14} aria-hidden="true" /> : atEnd ? <RotateCcw size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              {running ? "Pause" : atEnd ? "Replay" : "Play"}
            </button>
            <button type="button" className="btn btn-secondary btn-sm" disabled={i === 0} onClick={() => { setPlaying(false); setI(i - 1); }}>
              <ChevronLeft size={14} aria-hidden="true" /> Back
            </button>
            <button type="button" className="btn btn-secondary btn-sm" disabled={atEnd} onClick={() => { setPlaying(false); setI(i + 1); }}>
              Next <ChevronRight size={14} aria-hidden="true" />
            </button>
            <span className="text-sm tabular-nums text-fg-2">
              Step {i + 1} of {steps.length}
            </span>
          </div>
          <div className="mt-5 min-h-32" aria-live="polite">
            <h3 className="font-display text-xl font-semibold">{STAGES.find((s) => s.id === step.stage)!.label}</h3>
            <p className="mt-1 text-lg text-fg">{step.note}</p>
            <p className="mt-2 text-sm text-fg-2">{STAGES.find((s) => s.id === step.stage)!.what}</p>
            <p className="mt-3 inline-block rounded border border-line bg-surface px-2 py-1 font-mono text-xs text-fg-2">{step.state}</p>
          </div>
        </div>
        <dl className="space-y-4 border-line lg:border-l lg:pl-6">
          <div>
            <dt className="text-sm text-fg-3">{attack ? "What this shows" : "When to use it"}</dt>
            <dd className="mt-1 text-fg">{attack ? "Defences have to hold even when the model has been fooled." : pattern.use}</dd>
          </div>
          <div>
            <dt className="text-sm text-fg-3">{attack ? "What still remains" : "What to watch for"}</dt>
            <dd className="mt-1 text-fg">{attack ? "A fooled model can still propose something policy permits. Limits reduce that damage; they don't remove it." : pattern.risk}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
