"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { ARCH_EDGES, ARCH_NODES, FLOWS, LAYERS, type Layer } from "@/data/architecture";
import Segmented from "@/components/ui/Segmented";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const COLOR: Record<Layer, string> = { edge: "var(--c-frontend)", app: "var(--c-backend)", data: "var(--c-data)", ai: "var(--c-ai)", ops: "var(--c-testing)" };
const CX = (x: number) => 10 + x * 20;
const CY = (y: number) => 13 + y * 24.7;
const node = (id: string) => ARCH_NODES.find((n) => n.id === id)!;

export default function ArchitectureExplorer() {
  const [layer, setLayer] = useState<Layer | "all">("all");
  const [flowId, setFlowId] = useState("read");
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [sel, setSel] = useState("service");
  const [failing, setFailing] = useState(false);
  const reducedMotion = useReducedMotion();
  const flow = FLOWS.find((f) => f.id === flowId)!;
  const n = node(sel);
  const down = new Set(failing ? [sel] : []);
  const hurt = new Set(failing ? n.impact : []);
  const running = playing && step < flow.path.length - 1;

  useEffect(() => {
    if (!running) return;
    const t = setTimeout(() => {
      setStep(step + 1);
      setSel(flow.path[step + 1]);
    }, reducedMotion ? 2600 : 1800);
    return () => clearTimeout(t);
  }, [running, step, flow, reducedMotion]);

  const go = (i: number) => {
    setPlaying(false);
    setStep(i);
    setSel(flow.path[i]);
  };
  const onPath = flow.path.slice(0, step + 1);

  return (
    <div className="on-dark overflow-hidden rounded-[var(--radius-lg)] border border-line">
      <div className="grid gap-5 border-b border-line p-5 sm:p-6 lg:grid-cols-2">
        <Segmented label="Follow a request" value={flowId} onChange={(v) => { setFlowId(v); setStep(0); setPlaying(false); setFailing(false); setSel(FLOWS.find((f) => f.id === v)!.path[0]); }} options={FLOWS} />
        <Segmented label="Highlight a layer" value={layer} onChange={setLayer} options={[{ id: "all" as const, label: "All" }, ...LAYERS]} />
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-line px-5 py-4 sm:px-6">
        <div className="flex gap-1.5">
          <button type="button" className="btn btn-primary btn-sm" onClick={() => { if (step === flow.path.length - 1) { setStep(0); setSel(flow.path[0]); } setPlaying(!running); }}>
            {running ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />} {running ? "Pause" : "Play"}
          </button>
          <button type="button" className="btn btn-secondary btn-sm" aria-label="Previous step" disabled={step === 0} onClick={() => go(step - 1)}><ChevronLeft size={14} aria-hidden="true" /></button>
          <button type="button" className="btn btn-secondary btn-sm" aria-label="Next step" disabled={step === flow.path.length - 1} onClick={() => go(step + 1)}><ChevronRight size={14} aria-hidden="true" /></button>
        </div>
        <p className="min-w-0 flex-1 text-fg" aria-live="polite">
          <span className="mr-2 text-sm tabular-nums text-fg-3">{step + 1}/{flow.path.length}</span>
          {flow.steps[step]}
        </p>
      </div>

      <div className="grid lg:grid-cols-[minmax(0,1fr)_22rem]">
        {/* Wide screens: the diagram. Small screens: the same components as a list, in layers. */}
        <div className="relative hidden aspect-[16/10] md:block">
          <div aria-hidden="true" className="hairline-grid absolute inset-0 opacity-60" />
          <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
            {ARCH_EDGES.map(([a, b]) => {
              const A = node(a), B = node(b);
              return <line key={a + b} x1={CX(A.x)} y1={CY(A.y)} x2={CX(B.x)} y2={CY(B.y)} vectorEffect="non-scaling-stroke" stroke={down.has(a) || down.has(b) ? "var(--danger)" : "var(--line-strong)"} strokeWidth={1.2} strokeDasharray={down.has(a) || down.has(b) ? "3 5" : undefined} />;
            })}
            {onPath.slice(1).map((id, i) => {
              const A = node(onPath[i]), B = node(id);
              return <line key={i} x1={CX(A.x)} y1={CY(A.y)} x2={CX(B.x)} y2={CY(B.y)} vectorEffect="non-scaling-stroke" stroke="var(--accent)" strokeWidth={2.5} strokeDasharray="6 5" className="flow-dash" />;
            })}
          </svg>
          {ARCH_NODES.map((a) => <NodeButton key={a.id} id={a.id} className="absolute w-[17%] -translate-x-1/2 -translate-y-1/2" style={{ left: `${CX(a.x)}%`, top: `${CY(a.y)}%` }} {...{ layer, sel, down, hurt, onPath }} onClick={() => setSel(a.id)} />)}
        </div>
        <div className="space-y-4 p-5 md:hidden">
          {LAYERS.filter((l) => layer === "all" || l.id === layer).map((l) => (
            <div key={l.id}>
              <p className="mb-1.5 text-sm text-fg-2">{l.label}</p>
              <div className="grid grid-cols-2 gap-2">
                {ARCH_NODES.filter((a) => a.layer === l.id).map((a) => <NodeButton key={a.id} id={a.id} className="w-full" {...{ layer, sel, down, hurt, onPath }} onClick={() => setSel(a.id)} />)}
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-line p-5 sm:p-6 lg:border-l lg:border-t-0">
          <p className="text-sm" style={{ color: COLOR[n.layer] }}>{LAYERS.find((l) => l.id === n.layer)!.label}</p>
          <h3 className="mt-1 font-display text-xl font-semibold">{n.label}</h3>
          <p className="mt-2 text-fg">{n.does}</p>
          <dl className="mt-5 space-y-4 text-sm">
            <div><dt className="text-fg-3">Security boundary</dt><dd className="mt-0.5 text-fg-2">{n.boundary}</dd></div>
            <div><dt className="text-fg-3">Trade-off</dt><dd className="mt-0.5 text-fg-2">{n.tradeoff}</dd></div>
          </dl>
          <button type="button" aria-pressed={failing} onClick={() => setFailing(!failing)} className={`btn btn-sm mt-5 border ${failing ? "border-[var(--danger)] text-fg" : "border-line-strong text-fg-2 hover:text-fg"}`}>
            {failing ? "Restore it" : "Take it down"}
          </button>
          <div aria-live="polite">
            {failing && (
              <p className="mt-3 text-sm text-fg">
                {n.fails}
                {n.impact.length > 0 && <span className="mt-1 block text-fg-2">Affected: {n.impact.map((i) => node(i).label).join(", ")}.</span>}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function NodeButton({ id, className, style, layer, sel, down, hurt, onPath, onClick }: { id: string; className: string; style?: React.CSSProperties; layer: Layer | "all"; sel: string; down: Set<string>; hurt: Set<string>; onPath: string[]; onClick: () => void }) {
  const a = node(id);
  const color = down.has(id) ? "var(--danger)" : hurt.has(id) ? "var(--warn)" : COLOR[a.layer];
  const dim = layer !== "all" && layer !== a.layer;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={sel === id}
      className={`min-h-11 rounded-[var(--radius-md)] border px-2 py-2 text-center text-[0.8125rem] leading-tight transition-[box-shadow,border-color,color] duration-300 ${className} ${dim ? "text-fg-3" : "text-fg"}`}
      style={{
        ...style,
        borderColor: sel === id || onPath.includes(id) || down.has(id) || hurt.has(id) ? color : "var(--line-strong)",
        background: `linear-gradient(170deg, color-mix(in srgb, ${dim ? "var(--fg-3)" : color} 16%, var(--surface)), var(--bg-alt))`,
        boxShadow: sel === id ? `0 0 0 1px ${color}, 0 0 30px -8px ${color}` : "none",
      }}
    >
      {a.label}
      {(down.has(id) || hurt.has(id)) && <span className="block text-xs text-fg-2">{down.has(id) ? "Down" : "Affected"}</span>}
    </button>
  );
}
