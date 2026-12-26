"use client";

// One-of-many choice, as a labelled group of toggle buttons.
export default function Segmented<T extends string>({ label, options, value, onChange }: { label: string; options: { id: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm text-fg-2">{label}</legend>
      <div className="flex flex-wrap gap-1.5">
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            aria-pressed={o.id === value}
            onClick={() => onChange(o.id)}
            className={`btn btn-sm border ${o.id === value ? "border-[var(--line-accent)] bg-[color-mix(in_srgb,var(--accent)_16%,transparent)] text-fg" : "border-line text-fg-2 hover:border-line-strong hover:text-fg"}`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
