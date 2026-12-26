// Conceptual previews. These are abstract compositions, explicitly labelled
// as such — never client screenshots, never real data or figures.

function PreviewFrame({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="relative overflow-hidden rounded-[var(--radius-lg)] border border-line bg-bg-alt shadow-[var(--shadow-md)]">
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-2.5">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="h-2 w-2 rounded-full bg-line-strong" />
          <span className="h-2 w-2 rounded-full bg-line-strong" />
          <span className="h-2 w-2 rounded-full bg-line-strong" />
        </div>
        <span className="annot truncate text-[0.8125rem]">{title}</span>
      </div>
      {children}
      <p className="annot border-t border-line px-4 py-2 text-[0.8125rem]">
        Conceptual preview · not a client screenshot · no real data
      </p>
    </div>
  );
}

export function CredPreview() {
  const stages = [
    { name: "Provider onboarding", who: "Provider", tone: "var(--fg-2)" },
    { name: "Document processing", who: "Spring AI · Azure OpenAI", tone: "var(--accent-2)" },
    { name: "Primary Source Verification", who: "External services", tone: "var(--accent)" },
    { name: "Human-in-the-Loop review", who: "Reviewer decision", tone: "var(--teal)" },
  ];

  return (
    <PreviewFrame title="Credentialing workflow · concept">
      <ol className="relative space-y-2.5 p-4 sm:p-5" aria-hidden="true">
        <span className="absolute bottom-9 left-[1.85rem] top-9 w-px bg-line-strong sm:left-[2.1rem]" />
        {stages.map((s, i) => (
          <li key={s.name} className="relative flex items-center gap-3 rounded-md border border-line bg-surface p-2.5">
            <span
              className="relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border bg-bg-alt font-mono text-xs"
              style={{ borderColor: s.tone, color: s.tone }}
            >
              {i + 1}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[0.8125rem] font-medium text-fg">{s.name}</span>
              <span className="block truncate text-[0.8125rem] text-fg-2">{s.who}</span>
            </span>
            <span className="hidden h-2 w-14 rounded-sm sm:block" style={{ background: `color-mix(in srgb, ${s.tone} 30%, transparent)` }} />
          </li>
        ))}
      </ol>
    </PreviewFrame>
  );
}
