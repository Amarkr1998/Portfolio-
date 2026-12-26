"use client";

import { useState } from "react";
import DemoFrame from "./DemoFrame";
import Segmented from "@/components/ui/Segmented";
import { balanced, newLedger, pay, recover, type Provider } from "@/lib/demos";

const money = (n: number) => `₹${(n / 100).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`;

export default function LedgerDemo() {
  const [l, setL] = useState(newLedger);
  const [n, setN] = useState(1);
  const [provider, setProvider] = useState<Provider>("success");
  const last = l.payments.at(-1);
  const unknown = l.payments.find((p) => p.state === "UNKNOWN");
  const send = () => {
    setL(pay(l, `pay-${n}`, 7_500, provider));
    setN(n + 1);
  };
  return (
    <DemoFrame title="Try to charge the customer twice" note="A simulation of PayNexa's payment and ledger rules, running in your browser with invented money.">
      <div className="flex flex-wrap items-end gap-x-8 gap-y-4">
        <Segmented label="The provider will" value={provider} onChange={setProvider} options={[{ id: "success", label: "Succeed" }, { id: "timeout", label: "Time out" }, { id: "reject", label: "Reject" }]} />
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn btn-primary btn-sm" onClick={send}>
            Pay {money(7_500)}
          </button>
          <button type="button" className="btn btn-secondary btn-sm" disabled={!last} onClick={() => last && setL(pay(l, last.key, last.amount, "success"))}>
            Send the last request again
          </button>
          <button type="button" className="btn btn-secondary btn-sm" disabled={!unknown} onClick={() => unknown && setL(recover(l, unknown.key))}>
            Check the provider
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setL(newLedger()); setN(1); }}>
            Reset
          </button>
        </div>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-[var(--radius-md)] border border-line bg-line sm:grid-cols-4">
        {[["Customer balance", money(l.customer)], ["Held", money(l.held)], ["Merchant balance", money(l.merchant)], ["Ledger", balanced(l) ? "Balanced" : "Out of balance"]].map(([k, v]) => (
          <div key={k} className="bg-surface p-3.5">
            <dt className="text-xs text-fg-2">{k}</dt>
            <dd className="mt-1 text-lg font-semibold tabular-nums text-fg">{v}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div>
          <p className="text-sm font-medium text-fg">What happened</p>
          <ol className="mt-2 space-y-2 text-sm" aria-live="polite">
            {l.log.map((m, i) => (
              <li key={`${l.log.length}-${i}-${m}`} className={i === 0 ? "text-fg" : "text-fg-3"}>
                {m}
              </li>
            ))}
          </ol>
        </div>
        <div className="max-h-64 overflow-auto" tabIndex={0} role="region" aria-label="Ledger entries">
          <table className="w-full text-sm">
            <caption className="pb-1 text-left font-medium text-fg">Ledger entries</caption>
            <thead>
              <tr className="text-left text-fg-3">
                <th scope="col" className="py-1 pr-3 font-normal">Journal</th>
                <th scope="col" className="py-1 font-normal">Account</th>
                <th scope="col" className="py-1 text-right font-normal">Debit</th>
                <th scope="col" className="py-1 text-right font-normal">Credit</th>
              </tr>
            </thead>
            <tbody>
              {[...l.entries].reverse().map((e, i) => (
                <tr key={l.entries.length - i} className="border-t border-line text-fg-2">
                  <td className="py-1.5 tabular-nums">{e.journal}</td>
                  <td className="py-1.5">{e.account}</td>
                  <td className="py-1.5 text-right tabular-nums">{e.debit ? money(e.debit) : ""}</td>
                  <td className="py-1.5 text-right tabular-nums">{e.credit ? money(e.credit) : ""}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DemoFrame>
  );
}
