import type { ReactNode } from "react";

export default function SectionHeader({
  title,
  id,
  children,
}: {
  title: ReactNode;
  id: string;
  children?: ReactNode;
}) {
  return (
    <header className="reveal mb-12 grid gap-6 lg:mb-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end">
      <div>
        <h2 id={id} className="display-xl max-w-[18ch]">
          {title}
        </h2>
      </div>
      {children && <div className="max-w-[50ch] text-lg text-fg-2 lg:justify-self-end">{children}</div>}
    </header>
  );
}
