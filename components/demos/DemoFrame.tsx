import type { ReactNode } from "react";

export default function DemoFrame({ title, note, children }: { title: string; note: string; children: ReactNode }) {
  return (
    <figure className="panel m-0 overflow-hidden">
      <figcaption className="border-b border-line px-5 py-4">
        <span className="block font-display text-lg font-semibold text-fg">{title}</span>
        <span className="mt-0.5 block text-sm text-fg-2">{note}</span>
      </figcaption>
      <div className="p-5">{children}</div>
    </figure>
  );
}
