"use client";

import { MODES, useMode, type Mode } from "@/hooks/useMode";

export default function ModeSelect({ id, className = "" }: { id: string; className?: string }) {
  const { mode, setMode } = useMode();
  return (
    <div className={className}>
      <label htmlFor={id} className="sr-only">
        Experience mode
      </label>
      <select id={id} value={mode} onChange={(e) => setMode(e.target.value as Mode)} title={MODES.find((m) => m.id === mode)?.hint} className="h-10 cursor-pointer rounded-[var(--radius-md)] border border-line bg-transparent px-2.5 text-sm text-fg hover:border-line-strong [&>option]:bg-surface [&>option]:text-fg">
        {MODES.map((m) => (
          <option key={m.id} value={m.id}>
            {m.label}
          </option>
        ))}
      </select>
    </div>
  );
}
