// Pure logic behind the interactive demos. No network, no real data.

// ---- ESIC: synthetic figures from a fixed formula, so every filter
// combination reconciles: the regions always add up to "All regions".
export const ESIC_YEARS = ["2024–25", "2025–26"] as const;
export const ESIC_REGIONS = ["Region A", "Region B", "Region C", "Region D"] as const;
export const ESIC_MEASURES = { claims: "Claims submitted", settled: "Claims settled", referrals: "Referrals", admissions: "Admissions" } as const;
export const MONTHS = ["Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar"];
export type Measure = keyof typeof ESIC_MEASURES;

export function esicValue(year: number, region: number, measure: Measure, month: number) {
  const base = [420, 310, 260, 180][region] * (1 + year * 0.12);
  const season = 1 + 0.22 * Math.sin((month + region) * 0.9) + 0.08 * Math.cos(month * 2.1 + year);
  const claims = Math.round(base * season);
  switch (measure) {
    case "claims":
      return claims;
    case "settled":
      return Math.round(claims * (0.78 + 0.02 * region));
    case "referrals":
      return Math.round(claims * 0.61);
    case "admissions":
      return Math.round(claims * 0.34);
  }
}
export function esicSeries(year: number, region: number | null, measure: Measure) {
  return MONTHS.map((_, m) => (region === null ? ESIC_REGIONS.reduce((n, _r, r) => n + esicValue(year, r, measure, m), 0) : esicValue(year, region, measure, m)));
}

// ---- AgentShield: a small model of its published rules.
export type PolicyInput = { amount: number; agentActive: boolean; halted: boolean; injected: boolean; opaUp: boolean; budget: number; approvals: number; selfApproved: boolean };
export type PolicyCheck = { name: string; ok: boolean | null; detail: string };
export type PolicyResult = { decision: "ALLOW" | "NEEDS_APPROVAL" | "DENY"; reason: string; checks: PolicyCheck[] };

export const approvalsNeeded = (amount: number) => (amount >= 10_000 ? 2 : amount >= 1_000 ? 1 : 0);

export function decide(i: PolicyInput): PolicyResult {
  const need = approvalsNeeded(i.amount);
  const valid = i.selfApproved ? Math.max(0, i.approvals - 1) : i.approvals;
  const steps: [string, boolean, string, string][] = [
    ["Input guardrail", !i.injected, "No injection pattern found", "Injection pattern found. The request is rejected and not stored"],
    ["Emergency stop", !i.halted, "Tenant is running", "All agents in this tenant are halted"],
    ["Agent state", i.agentActive, "Agent is active", "Agent is suspended"],
    ["Budget", i.amount <= i.budget, "Within the agent's budget", "Exceeds the agent's remaining budget"],
    ["Java kernel and OPA", i.opaUp, "Both evaluated the same facts", "The policy engine is unreachable, so the answer is no"],
  ];
  const checks: PolicyCheck[] = [];
  let failed: string | null = null;
  for (const [name, ok, yes, no] of steps) {
    if (failed) checks.push({ name, ok: null, detail: "Not reached" });
    else {
      checks.push({ name, ok, detail: ok ? yes : no });
      if (!ok) failed = no;
    }
  }
  if (failed) {
    checks.push({ name: "Human approval", ok: null, detail: "Not reached" });
    return { decision: "DENY", reason: failed, checks };
  }
  const enough = valid >= need;
  const detail = need === 0 ? "Not required below $1,000" : `${valid} of ${need} valid approval${need > 1 ? "s" : ""}${i.selfApproved && i.approvals > 0 ? ". A requester's own approval doesn't count" : ""}`;
  checks.push({ name: "Human approval", ok: enough, detail });
  return enough ? { decision: "ALLOW", reason: "Every check passed. The action runs once and is written to the audit trail", checks } : { decision: "NEEDS_APPROVAL", reason: "Waiting for a person who isn't the requester", checks };
}

// ---- PayNexa: payment state machine over a double-entry ledger, in minor units.
export type Entry = { journal: number; account: string; debit: number; credit: number };
export type Payment = { key: string; amount: number; state: "CAPTURED" | "UNKNOWN" | "REJECTED" };
export type Ledger = { customer: number; merchant: number; held: number; payments: Payment[]; entries: Entry[]; log: string[] };
export type Provider = "success" | "timeout" | "reject";

export const newLedger = (): Ledger => ({
  customer: 50_000,
  merchant: 0,
  held: 0,
  payments: [],
  entries: [
    { journal: 1, account: "Opening equity", debit: 50_000, credit: 0 },
    { journal: 1, account: "Customer wallet", debit: 0, credit: 50_000 },
  ],
  log: ["Sandbox wallet opened with a balanced journal."],
});

function post(l: Ledger, amount: number): Ledger {
  const journal = Math.max(...l.entries.map((e) => e.journal)) + 1;
  return {
    ...l,
    customer: l.customer - amount,
    merchant: l.merchant + amount,
    entries: [...l.entries, { journal, account: "Customer wallet", debit: amount, credit: 0 }, { journal, account: "Merchant wallet", debit: 0, credit: amount }],
  };
}
const say = (l: Ledger, m: string): Ledger => ({ ...l, log: [m, ...l.log].slice(0, 8) });

export function pay(l: Ledger, key: string, amount: number, provider: Provider): Ledger {
  const seen = l.payments.find((p) => p.key === key);
  if (seen) return say(l, seen.amount === amount ? `${key}: already processed. Returned the original result (${seen.state}); no money moved.` : `${key}: refused. The same key was sent with a different amount.`);
  if (amount > l.customer - l.held) return say(l, `${key}: refused. The available balance is too low.`);
  const add = (state: Payment["state"]): Ledger => ({ ...l, payments: [...l.payments, { key, amount, state }] });
  if (provider === "reject") return say(add("REJECTED"), `${key}: the provider rejected it. The hold was released.`);
  if (provider === "timeout") return say({ ...add("UNKNOWN"), held: l.held + amount }, `${key}: no reply from the provider. State is UNKNOWN and the funds stay held.`);
  return say(post(add("CAPTURED"), amount), `${key}: captured. One balanced journal posted.`);
}

export function recover(l: Ledger, key: string): Ledger {
  const p = l.payments.find((x) => x.key === key && x.state === "UNKNOWN");
  if (!p) return l;
  const next = { ...l, held: l.held - p.amount, payments: l.payments.map((x) => (x === p ? { ...x, state: "CAPTURED" as const } : x)) };
  return say(post(next, p.amount), `${key}: the provider confirms it succeeded. Captured once.`);
}

export const balanced = (l: Ledger) => l.entries.reduce((n, e) => n + e.debit - e.credit, 0) === 0;
