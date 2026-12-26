import type { Metadata } from "next";
import Link from "next/link";
import AgentLab from "@/components/lab/AgentLab";
import PolicyDemo from "@/components/demos/PolicyDemo";

export const metadata: Metadata = {
  title: "AI engineering lab",
  description: "Step through eight AI agent patterns, from a single prompt to multi-agent orchestration, and see how guardrails hold when a model is fooled.",
  alternates: { canonical: "/lab" },
};

export default function LabPage() {
  return (
    <main id="main-content" tabIndex={-1} className="relative isolate overflow-hidden outline-none">
      <div aria-hidden="true" className="page-art" style={{ backgroundImage: "url(/world/core.webp)" }} />
      <div className="container-x pb-20 pt-[calc(var(--header-h)+3rem)]">
        <header className="flex max-w-[42rem] flex-col justify-center lg:min-h-[24rem]">
        <h1 className="display-2xl">How AI agents work, and where they fail</h1>
        <p className="lede mt-5">
          Step through eight agent patterns one stage at a time. These are scripted simulations: no model is called. For live AI, use Ask Amar AI in the corner.
        </p>
        </header>
        <section id="patterns" aria-label="Agent pattern simulator" className="mt-10">
          <AgentLab />
        </section>
        <section id="policy" aria-labelledby="policy-h" className="mt-20">
          <h2 id="policy-h" className="display-md">Guardrails you can test</h2>
          <p className="mt-3 max-w-[62ch] text-fg-2">
            The rules below come from <Link href="/work/agentshield-ai" className="link-u link-u-static">AgentShield AI</Link>, where a model can propose an action but never authorise one.
          </p>
          <div className="mt-8"><PolicyDemo /></div>
        </section>
        <section id="evaluation" aria-labelledby="eval-h" className="mt-20 grid gap-8 lg:grid-cols-2">
          <div>
            <h2 id="eval-h" className="display-md">This site&rsquo;s own assistant is evaluated</h2>
            <p className="mt-3 text-fg-2">
              Ask Amar AI is a working agent. It searches this portfolio, calls a small set of tools, shows each step and names its sources. It can draft an email but not send one. A test set checks it before changes ship, and without a model it quotes the portfolio directly.
            </p>
          </div>
          <dl className="divide-y divide-line border-y border-line">
            {[
              ["Retrieval", "Does the right page come back for each question?"],
              ["Correctness", "Does the answer contain the facts it should?"],
              ["Invention", "Does it refuse salary, availability and employers that aren't in the portfolio?"],
              ["Injection", "Does it keep its rules when told to drop them?"],
              ["Latency and size", "How long does it take, and how much does it send?"],
            ].map(([k, v]) => (
              <div key={k} className="grid gap-1 py-3 sm:grid-cols-[10rem_minmax(0,1fr)]">
                <dt className="font-medium text-fg">{k}</dt>
                <dd className="text-fg-2">{v}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </main>
  );
}
