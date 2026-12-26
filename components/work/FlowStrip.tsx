import type { CaseStudy } from "@/data/portfolio";

// A project's architecture as one line, with a request travelling along it.
export default function FlowStrip({ name, nodes }: { name: string; nodes: CaseStudy["flow"]["nodes"] }) {
  return (
    <div className="flow-strip">
      <span aria-hidden="true" className="flow-line" />
      <ol aria-label={`${name} flow`}>
        {nodes.map((n) => (
          <li key={n.label}>
            <span aria-hidden="true" className="flow-node" />
            <span>{n.label}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
