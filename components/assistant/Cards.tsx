"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, FolderGit2, List, Mail, Minus } from "lucide-react";
import { useIsTouchDevice } from "@/hooks/useIsTouchDevice";
import { composeEmail } from "@/lib/compose-email";
import type { Card, SkillRow, Source } from "@/lib/agent-types";

export function SmartLink({ href, title, className }: Source & { className?: string }) {
  if (!/^https:|\.pdf$/.test(href)) return <Link href={href} className={className}>{title}</Link>;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {title}
      <ArrowUpRight size={13} className="ml-0.5 inline" aria-hidden="true" />
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

const TIER: Record<SkillRow["tier"], { title: string; tone: string; icon: typeof Check }> = {
  professional: { title: "Used at work", tone: "var(--ok)", icon: Check },
  personal: { title: "Used in independent projects", tone: "var(--accent)", icon: FolderGit2 },
  listed: { title: "On his skills list, no project shown", tone: "var(--warn)", icon: List },
  none: { title: "Not in this portfolio", tone: "var(--fg-3)", icon: Minus },
};

function Skills({ rows, partial }: { rows: SkillRow[]; partial?: boolean }) {
  const found = rows.filter((r) => r.tier !== "none").length;
  return (
    <section aria-label="Skill check" className="agent-card">
      <h3 className="font-display text-lg font-semibold">{partial ? `${rows.length} skills in both` : `${found} of ${rows.length} skills in the portfolio`}</h3>
      {/* One mark per skill: a count, not a score. */}
      <div aria-hidden="true" className="mt-3 flex gap-1">
        {rows.map((r) => (
          <span key={r.name} className="h-1.5 flex-1 rounded-full" style={{ background: TIER[r.tier].tone, opacity: r.tier === "none" ? 0.4 : 1 }} />
        ))}
      </div>
      {(Object.keys(TIER) as SkillRow["tier"][]).map((tier) => {
        const list = rows.filter((r) => r.tier === tier);
        const { title, tone, icon: Icon } = TIER[tier];
        return (
          list.length > 0 && (
            <div key={tier} className="mt-4">
              <h4 className="flex items-center gap-2 font-sans text-sm font-medium" style={{ color: tone }}>
                <Icon size={14} aria-hidden="true" /> {title}
              </h4>
              <ul className="mt-1.5">
                {list.map((r) => (
                  <li key={r.name} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-3 border-t border-line py-2">
                    <span className="font-medium text-fg">{r.name}</span>
                    <span className="flex flex-wrap gap-x-3 gap-y-0.5 text-sm text-fg-2">
                      {r.where.slice(0, 3).map((w) => (
                        <SmartLink key={w.title} {...w} className="link-u link-u-static" />
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )
        );
      })}
      {partial && <p className="mt-3 text-sm text-fg-2">Without AI, only skills on his list can be recognised, so gaps aren&rsquo;t shown.</p>}
    </section>
  );
}

function Draft({ subject, body }: { subject: string; body: string }) {
  const touch = useIsTouchDevice();
  const [s, setS] = useState(subject);
  const [b, setB] = useState(body);
  const [opened, setOpened] = useState(false);
  const field = "mt-1 w-full rounded-[var(--radius-md)] border border-line-strong bg-bg px-3 text-base text-fg";
  return (
    <section aria-label="Draft email" className="agent-card">
      <h3 className="font-display text-lg font-semibold">Your draft</h3>
      <label className="mt-3 block text-sm text-fg-2">
        Subject
        <input value={s} onChange={(e) => setS(e.target.value)} className={`${field} h-11`} />
      </label>
      <label className="mt-3 block text-sm text-fg-2">
        Message
        <textarea value={b} onChange={(e) => setB(e.target.value)} rows={7} className={`${field} py-2.5 leading-relaxed`} />
      </label>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button type="button" className="btn btn-primary btn-sm" onClick={() => { composeEmail(s, b, touch); setOpened(true); }}>
          <Mail size={15} aria-hidden="true" /> Approve and open email
        </button>
        <p role="status" className="text-sm text-fg-2">{opened ? "Opened. Send it from your email." : "Nothing is sent until you send it."}</p>
      </div>
    </section>
  );
}

export default function AgentCard({ card }: { card: Card }) {
  return card.kind === "skills" ? <Skills rows={card.rows} partial={card.partial} /> : <Draft subject={card.subject} body={card.body} />;
}
