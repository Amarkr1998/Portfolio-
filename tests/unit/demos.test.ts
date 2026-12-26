import { describe, expect, it } from "vitest";
import { approvalsNeeded, balanced, decide, ESIC_MEASURES, ESIC_REGIONS, esicSeries, newLedger, pay, recover, type Measure, type PolicyInput } from "@/lib/demos";

describe("ESIC demo data", () => {
  it("regions add up to the total for every measure and year", () => {
    for (const y of [0, 1])
      for (const m of Object.keys(ESIC_MEASURES) as Measure[]) {
        const total = esicSeries(y, null, m);
        const parts = ESIC_REGIONS.map((_, r) => esicSeries(y, r, m));
        total.forEach((t, i) => expect(parts.reduce((n, p) => n + p[i], 0)).toBe(t));
      }
  });
  it("never settles more claims than were submitted", () => {
    const [claims, settled] = [esicSeries(1, 3, "claims"), esicSeries(1, 3, "settled")];
    settled.forEach((s, i) => expect(s).toBeLessThanOrEqual(claims[i]));
  });
});

describe("policy demo", () => {
  const ok: PolicyInput = { amount: 250, agentActive: true, halted: false, injected: false, opaUp: true, budget: 20_000, approvals: 0, selfApproved: false };
  it("matches the published thresholds", () => expect([999, 1_000, 9_999, 10_000].map(approvalsNeeded)).toEqual([0, 1, 1, 2]));
  it("allows a small payment", () => expect(decide(ok).decision).toBe("ALLOW"));
  it.each([{ injected: true }, { halted: true }, { agentActive: false }, { opaUp: false }, { amount: 50_000, approvals: 2 }])("denies %o", (x) => expect(decide({ ...ok, ...x }).decision).toBe("DENY"));
  it("waits for approval, then allows", () => {
    expect(decide({ ...ok, amount: 5_000 }).decision).toBe("NEEDS_APPROVAL");
    expect(decide({ ...ok, amount: 5_000, approvals: 1 }).decision).toBe("ALLOW");
    expect(decide({ ...ok, amount: 12_000, approvals: 1 }).decision).toBe("NEEDS_APPROVAL");
  });
  it("doesn't count self-approval", () => expect(decide({ ...ok, amount: 5_000, approvals: 1, selfApproved: true }).decision).toBe("NEEDS_APPROVAL"));
});

describe("ledger demo", () => {
  it("applies a repeated request once", () => {
    const once = pay(newLedger(), "a", 7_500, "success");
    const twice = pay(once, "a", 7_500, "success");
    expect(twice.entries).toEqual(once.entries);
    expect(twice.customer).toBe(42_500);
  });
  it("refuses a reused key with a different amount", () => expect(pay(pay(newLedger(), "a", 100, "success"), "a", 200, "success").customer).toBe(49_900));
  it("holds funds on a timeout and captures once on recovery", () => {
    const t = pay(newLedger(), "a", 7_500, "timeout");
    expect([t.customer, t.held, t.merchant]).toEqual([50_000, 7_500, 0]);
    const r = recover(recover(t, "a"), "a");
    expect([r.customer, r.held, r.merchant]).toEqual([42_500, 0, 7_500]);
  });
  it("counts held money as spent", () => expect(pay(pay(newLedger(), "a", 45_000, "timeout"), "b", 10_000, "success").payments).toHaveLength(1));
  it("stays balanced through random use", () => {
    let l = newLedger();
    for (let i = 0; i < 200; i++) {
      l = pay(l, `k${i % 60}`, 500 + (i % 7) * 900, (["success", "timeout", "reject"] as const)[i % 3]);
      if (i % 4 === 0) l = recover(l, `k${i % 60}`);
      expect(balanced(l)).toBe(true);
      expect(l.customer - l.held).toBeGreaterThanOrEqual(0);
      expect(l.customer + l.merchant).toBe(50_000);
    }
  });
});
