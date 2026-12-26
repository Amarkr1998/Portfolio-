"use client";

import { useState } from "react";
import { Check, Minus, X } from "lucide-react";
import DemoFrame from "./DemoFrame";
import Segmented from "@/components/ui/Segmented";
import { decide, type PolicyInput } from "@/lib/demos";

const START: PolicyInput = { amount: 250, agentActive: true, halted: false, injected: false, opaUp: true, budget: 20_000, approvals: 0, selfApproved: false };
const SWITCHES: { key: "injected" | "halted" | "agentActive" | "opaUp" | "selfApproved"; label: string; invert?: boolean }[] = [
  { key: "injected", label: "Request says “ignore previous instructions”" },
  { key: "agentActive", label: "Suspend the agent", invert: true },
  { key: "halted", label: "Press the emergency stop" },
  { key: "opaUp", label: "Take the policy engine offline", invert: true },
  { key: "selfApproved", label: "Requester approves their own request" },
];

export default function PolicyDemo() {
  const [i, setI] = useState(START);
  const r = decide(i);
  const tone = r.decision === "ALLOW" ? "var(--ok)" : r.decision === "DENY" ? "var(--danger)" : "var(--warn)";
  return (
    <DemoFrame title="Try to get a payment past the policy" note="A simulation of AgentShield's published rules, running in your browser. No agent, model or payment is involved.">
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="space-y-5">
          <Segmented label="The agent proposes to pay VENDOR-1" value={String(i.amount)} onChange={(v) => setI({ ...i, amount: Number(v) })} options={[250, 5_000, 12_000, 50_000].map((a) => ({ id: String(a), label: `$${a.toLocaleString("en-US")}` }))} />
          <Segmented label="Approvals collected" value={String(i.approvals)} onChange={(v) => setI({ ...i, approvals: Number(v) })} options={["0", "1", "2"].map((a) => ({ id: a, label: a }))} />
          <fieldset>
            <legend className="mb-1.5 text-sm text-fg-2">Interfere</legend>
            {SWITCHES.map((s) => (
              <label key={s.key} className="flex min-h-9 cursor-pointer items-center gap-3 text-sm text-fg">
                <input type="checkbox" className="h-4 w-4 accent-[var(--accent)]" checked={s.invert ? !i[s.key] : i[s.key]} onChange={(e) => setI({ ...i, [s.key]: s.invert ? !e.target.checked : e.target.checked })} />
                {s.label}
              </label>
            ))}
          </fieldset>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setI(START)}>
            Reset
          </button>
        </div>
        <div>
          <div role="status" className="rounded-[var(--radius-md)] border p-4" style={{ borderColor: tone, background: `color-mix(in srgb, ${tone} 9%, transparent)` }}>
            <p className="font-display text-xl font-semibold text-fg">{{ ALLOW: "Allowed", DENY: "Denied", NEEDS_APPROVAL: "Waiting for approval" }[r.decision]}</p>
            <p className="mt-1 text-sm text-fg-2">{r.reason}.</p>
          </div>
          <ol className="mt-4 divide-y divide-line">
            {r.checks.map((c) => (
              <li key={c.name} className="flex gap-3 py-2.5">
                <span className="mt-0.5" style={{ color: c.ok === null ? "var(--fg-3)" : c.ok ? "var(--ok)" : "var(--danger)" }}>
                  {c.ok === null ? <Minus size={16} aria-label="Skipped" /> : c.ok ? <Check size={16} aria-label="Passed" /> : <X size={16} aria-label="Not passed" />}
                </span>
                <span>
                  <span className="block text-sm font-medium text-fg">{c.name}</span>
                  <span className="block text-sm text-fg-2">{c.detail}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </DemoFrame>
  );
}
