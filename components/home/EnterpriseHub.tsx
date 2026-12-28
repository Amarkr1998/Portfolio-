"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import GraphCanvas from "@/components/three/GraphCanvas";
import { enterpriseProjects, profile } from "@/data/portfolio";

const COLORS: Record<string, string> = { esic: "#4f83ff", esis: "#55d3e6", dipam: "#b9c4d8", aiahl: "#8f7bf0", cil: "#7fa6c9" };

const NODES = [
  { id: "hub", color: "#6b9bff", size: 0.62, pos: [0, 0, 0] as [number, number, number], shape: "hub" as const },
  ...enterpriseProjects.map((p, i) => {
    const a = (i / enterpriseProjects.length) * Math.PI * 2 + 0.5;
    return { id: p.id, color: COLORS[p.id], size: p.slug ? 0.42 : 0.3, pos: [Math.cos(a) * 2.9, Math.sin(i * 2.1) * 0.75, Math.sin(a) * 2.9] as [number, number, number], shape: "crystal" as const };
  }),
  ...enterpriseProjects.flatMap((p, i) =>
    p.capabilities.map((_, k) => {
      const a = (i / enterpriseProjects.length) * Math.PI * 2 + 0.5;
      // A ring facing outwards, so it opens towards the viewer when the project is in front.
      const b = (k / p.capabilities.length) * Math.PI * 2 + 0.35;
      const side = Math.cos(b) * 1.5;
      return {
        id: `${p.id}:${k}`,
        color: COLORS[p.id],
        size: 0.07,
        pos: [Math.cos(a) * 2.9 - Math.sin(a) * side, Math.sin(i * 2.1) * 0.75 + Math.sin(b) * 1.35, Math.sin(a) * 2.9 + Math.cos(a) * side] as [number, number, number],
      };
    })
  ),
];
const EDGES = [
  ...enterpriseProjects.map((p) => ({ from: "hub", to: p.id })),
  ...enterpriseProjects.flatMap((p) => p.capabilities.map((_, k) => ({ from: p.id, to: `${p.id}:${k}` }))),
];
const LABELS = Object.fromEntries([
  ["hub", `${profile.current.companyShort} × ${profile.current.client}`],
  ...enterpriseProjects.flatMap((p) => [[p.id, p.name], ...p.capabilities.map((c, k) => [`${p.id}:${k}`, c])]),
]);
const ALWAYS = ["hub", ...enterpriseProjects.map((p) => p.id)];

export default function EnterpriseHub() {
  const [id, setId] = useState("esic");
  const project = enterpriseProjects.find((p) => p.id === id)!;
  const select = useMemo(() => (n: string) => n !== "hub" && setId(n.split(":")[0]), []);

  return (
    <div className="on-dark relative isolate overflow-hidden rounded-[var(--radius-lg)] border border-line">
      <div data-modes="cinematic engineering" className="relative h-[22rem] sm:h-[30rem] lg:h-[42rem]">
        <GraphCanvas nodes={NODES} edges={EDGES} labels={LABELS} always={ALWAYS} distance={8.7} shift={0.14} turnToFocus focus={id} onSelect={select} />
      </div>
      <div className="relative grid gap-4 p-3 sm:gap-6 sm:p-6 lg:absolute lg:inset-y-6 lg:right-6 lg:w-[25rem] lg:content-between lg:p-0 [html:not([data-mode=cinematic]):not([data-mode=engineering])_&]:lg:static [html:not([data-mode=cinematic]):not([data-mode=engineering])_&]:lg:w-auto [html:not([data-mode=cinematic]):not([data-mode=engineering])_&]:lg:p-6">
        <div role="group" aria-label="Client projects" className="grid grid-cols-5 gap-1.5 sm:flex sm:flex-wrap sm:gap-2">
          {enterpriseProjects.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={p.id === id}
              onClick={() => setId(p.id)}
              className={`btn btn-sm border max-sm:min-h-10 max-sm:px-0 max-sm:text-sm ${p.id === id ? "border-[var(--line-accent)] bg-[color-mix(in_srgb,var(--accent)_20%,var(--bg))] text-fg" : "border-line bg-[rgb(9_14_24/0.7)] text-fg-2 hover:text-fg"}`}
            >
              {p.name}
            </button>
          ))}
        </div>
        <div className="glass p-5" aria-live="polite">
          <p className="text-sm text-fg-2">{project.domain}</p>
          <h3 className="mt-1 font-display text-2xl font-semibold">{project.name}</h3>
          <p className="mt-2 text-fg-2">{project.body}</p>
          {project.capabilities.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-1.5" aria-label={`${project.name} areas`}>
              {project.capabilities.map((c) => (
                <li key={c} className="chip">
                  {c}
                </li>
              ))}
            </ul>
          )}
          {project.slug && (
            <Link href={`/work/${project.slug}`} className="btn btn-primary mt-5">
              {project.name} case study
              <ArrowRight size={16} className="icon-nudge-x" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
