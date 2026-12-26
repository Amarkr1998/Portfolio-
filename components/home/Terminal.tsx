"use client";

import { useEffect, useRef, useState } from "react";
import { complete, runCommand, type Output } from "@/lib/terminal";

type Entry = { cmd: string; out: Output };
const QUICK = ["help", "whoami", "projects", "agentshield", "contact"];

export default function Terminal() {
  const [entries, setEntries] = useState<Entry[]>([{ cmd: "whoami", out: runCommand("whoami") }]);
  const [value, setValue] = useState("");
  const [cursor, setCursor] = useState(-1);
  const input = useRef<HTMLInputElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const history = entries.map((e) => e.cmd).reverse();
  const matches = complete(value);

  useEffect(() => {
    screen.current?.scrollTo({ top: screen.current.scrollHeight });
  }, [entries]);

  const run = (cmd: string) => {
    if (!cmd.trim()) return;
    const out = runCommand(cmd);
    setEntries(out.clear ? [] : [...entries, { cmd: cmd.trim().slice(0, 60), out }].slice(-40));
    setValue("");
    setCursor(-1);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Tab" && !e.shiftKey && matches.length && matches[0] !== value) {
      e.preventDefault();
      setValue(matches[0]);
    } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      const next = Math.max(-1, Math.min(history.length - 1, cursor + (e.key === "ArrowUp" ? 1 : -1)));
      setCursor(next);
      setValue(next === -1 ? "" : history[next]);
    }
  };

  return (
    <div className="on-dark overflow-hidden rounded-[var(--radius-lg)] border border-line shadow-[var(--shadow-lg)]" onClick={(e) => { if (e.target === e.currentTarget) input.current?.focus(); }}>
      <div className="flex flex-wrap gap-1.5 border-b border-line bg-surface px-4 py-3">
        {QUICK.map((c) => (
          <button key={c} type="button" onClick={() => run(c)} className="rounded border border-line px-2.5 py-1 font-mono text-sm text-fg-2 hover:border-line-strong hover:text-fg">
            {c}
          </button>
        ))}
      </div>
      <div ref={screen} role="log" aria-label="Terminal output" tabIndex={0} className="h-80 overflow-y-auto p-4 font-mono text-[0.9375rem] leading-6">
        {entries.map((e, i) => (
          <div key={i} className="mb-4">
            <p><span aria-hidden="true" className="text-accent">amar $ </span>{e.cmd}</p>
            {e.out.lines.map((l, k) => <p key={k} className="min-h-6 whitespace-pre-wrap break-words text-fg-2">{l}</p>)}
            {e.out.href && (
              <a href={e.out.href} {...(e.out.external ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="link-u link-u-static text-accent">
                Open {e.cmd.toLowerCase()}{e.out.external && <span className="sr-only"> (opens in a new tab)</span>}
              </a>
            )}
          </div>
        ))}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); run(value); }} className="flex items-center gap-2 border-t border-line px-4 font-mono text-sm">
        <span aria-hidden="true" className="text-accent">amar $</span>
        <label htmlFor="terminal-input" className="sr-only">Terminal command</label>
        <input ref={input} id="terminal-input" value={value} onChange={(e) => { setValue(e.target.value); setCursor(-1); }} onKeyDown={onKeyDown} maxLength={60} autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} placeholder="Type a command, or help" aria-describedby="terminal-hint" className="h-12 min-w-0 flex-1 bg-transparent text-fg placeholder:text-fg-3" />
        <span id="terminal-hint" className="text-sm text-fg-3">{matches.length && matches[0] !== value ? `Tab: ${matches[0]}` : ""}</span>
      </form>
    </div>
  );
}
