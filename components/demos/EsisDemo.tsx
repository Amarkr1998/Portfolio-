"use client";

import { useState } from "react";
import DemoFrame from "./DemoFrame";
import Segmented from "@/components/ui/Segmented";
import { esisStates } from "@/data/portfolio";

const x = (lon: number) => ((lon - 72) / 19) * 100;
const y = (lat: number) => ((32 - lat) / 24) * 100;
const HUB = { x: 48, y: 47 };
const ENVS = [{ id: "dev", label: "DEV" }, { id: "uat", label: "UAT" }, { id: "prod", label: "PROD" }] as const;

export default function EsisDemo() {
  const [id, setId] = useState<string>("mh");
  const [env, setEnv] = useState<"dev" | "uat" | "prod">("uat");
  const state = esisStates.find((s) => s.id === id)!;
  return (
    <DemoFrame title="Seven states, one codebase" note="Points sit at approximate state centres. This is a schematic, not a boundary map, and the configuration shown is illustrative.">
      <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-center">
        <div className="on-dark relative aspect-[4/5] w-full max-w-md justify-self-center rounded-[var(--radius-md)] border border-line">
          <div aria-hidden="true" className="hairline-grid absolute inset-0 opacity-70" />
          <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
            {esisStates.map((s) => (
              <line key={s.id} x1={HUB.x} y1={HUB.y} x2={x(s.lon)} y2={y(s.lat)} stroke={s.id === id ? "var(--accent)" : "var(--line-strong)"} strokeWidth={s.id === id ? 2 : 1} vectorEffect="non-scaling-stroke" strokeDasharray={s.id === id ? "5 4" : undefined} className={s.id === id ? "flow-dash" : undefined} />
            ))}
          </svg>
          <span aria-hidden="true" className="absolute -translate-x-1/2 -translate-y-1/2 rounded border border-line-strong bg-surface-2 px-2 py-1 text-xs font-medium" style={{ left: `${HUB.x}%`, top: `${HUB.y}%` }}>
            Shared code
          </span>
          {esisStates.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={s.id === id}
              onClick={() => setId(s.id)}
              className="absolute flex min-h-8 -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-0.5 rounded px-1 text-xs"
              style={{ left: `${x(s.lon)}%`, top: `${y(s.lat)}%` }}
            >
              <span aria-hidden="true" className={`h-3 w-3 rounded-full border-2 ${s.id === id ? "border-white bg-accent" : "border-[var(--line-strong)] bg-surface-2"}`} />
              <span className={`rounded bg-[rgb(5_7_12/0.8)] px-1 ${s.id === id ? "font-semibold text-fg" : "text-fg-2"}`}>{s.name}</span>
            </button>
          ))}
        </div>
        <div className="space-y-5">
          <Segmented label="Environment" value={env} onChange={setEnv} options={[...ENVS]} />
          <div aria-live="polite">
            <h3 className="font-display text-xl font-semibold">{state.name}</h3>
            <p className="mt-1 text-fg-2">Loads the shared application with this state&rsquo;s settings and the {env.toUpperCase()} properties.</p>
            <pre className="mt-4 overflow-x-auto rounded-[var(--radius-md)] border border-line bg-bg-alt p-4 font-mono text-[0.8125rem] leading-6 text-fg-2">
{`# illustrative names
state.name   = ${state.name}
state.code   = ${id}
environment  = ${env}
artifact     = same build everywhere`}
            </pre>
          </div>
        </div>
      </div>
    </DemoFrame>
  );
}
