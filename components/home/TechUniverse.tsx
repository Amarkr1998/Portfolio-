"use client";

import { useState } from "react";
import Link from "next/link";
import GraphCanvas from "@/components/three/GraphCanvas";
import { evidenceDetails, skillGroups, skillNotes, skillRepos, skillTier, TIERS, workLink, projectTitle, type Tier } from "@/data/portfolio";

const HUES: Record<string, string> = { backend: "#6ea8fe", frontend: "#67c6e3", data: "#5cc8a8", security: "#d9b26a", ai: "#a99bff", cloud: "#e393b9", testing: "#9aa8bf" };
const SIZE: Record<Tier, number> = { professional: 0.17, personal: 0.12, listed: 0.075 };

type P3 = [number, number, number];
const all = skillGroups.flatMap((g) => g.skills.map((s) => ({ ...s, group: g })));

// Each domain is a cluster on a wide ring; its technologies orbit it.
const NODES = skillGroups.flatMap((g, gi) => {
  const a = (gi / skillGroups.length) * Math.PI * 2;
  const c: P3 = [Math.cos(a) * 3.3, Math.sin(gi * 1.9) * 1.1, Math.sin(a) * 3.3];
  return [
    { id: `g:${g.id}`, color: HUES[g.id], size: 0.26, pos: c, shape: "crystal" as const },
    ...g.skills.map((s, i) => {
      const y = 1 - (2 * (i + 0.5)) / g.skills.length;
      const t = i * 2.4;
      const q = Math.sqrt(1 - y * y);
      return { id: s.name, color: HUES[g.id], size: SIZE[skillTier(s)], pos: [c[0] + Math.cos(t) * q * 1.25, c[1] + y * 1.25, c[2] + Math.sin(t) * q * 1.25] as P3 };
    }),
  ];
});
const EDGES = [
  ...skillGroups.flatMap((g) => g.skills.map((s) => ({ from: `g:${g.id}`, to: s.name }))),
  // Technologies in different domains used together on professional work.
  ...[["Java 17/21", "Spring Boot"], ["Spring Boot", "MySQL"], ["Spring Boot", "PostgreSQL"], ["REST APIs", "React.js"], ["Spring Boot", "Spring AI"], ["Spring AI", "Azure OpenAI"], ["Spring Boot", "Spring Security"], ["Spring Boot", "JUnit 5"], ["GitHub Actions", "Azure Container Apps"], ["Spring Security", "Keycloak"], ["PostgreSQL", "pgvector"], ["RAG", "pgvector"]].map(([from, to]) => ({ from, to })),
];
const LABELS = Object.fromEntries([...skillGroups.map((g) => [`g:${g.id}`, g.title]), ...all.map((s) => [s.name, s.name])]);
const ALWAYS = skillGroups.map((g) => `g:${g.id}`);

export default function TechUniverse() {
  const [id, setId] = useState<string>("Spring Boot");
  const skill = all.find((s) => s.name === id);
  const group = skill?.group ?? skillGroups.find((g) => `g:${g.id}` === id)!;
  const connected = skill ? EDGES.filter((e) => !e.from.startsWith("g:") && (e.from === id || e.to === id)).map((e) => (e.from === id ? e.to : e.from)) : [];

  return (
    <div className="on-dark overflow-hidden rounded-[var(--radius-lg)] border border-line">
      <div className="grid lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div data-modes="cinematic engineering" className="relative h-[21rem] border-b sm:h-[26rem] border-line lg:h-auto lg:min-h-[38rem] lg:border-b-0 lg:border-r">
          <GraphCanvas nodes={NODES} edges={EDGES} labels={LABELS} always={ALWAYS} distance={10.6} focus={id} onSelect={setId} />
        </div>
        <div className="flex flex-col gap-6 p-5 sm:p-6">
          <div>
            <label htmlFor="tech-domain" className="text-sm text-fg-2">
              Domain
            </label>
            <select
              id="tech-domain"
              value={group.id}
              onChange={(e) => setId(`g:${e.target.value}`)}
              className="mt-1.5 h-11 w-full rounded-[var(--radius-md)] border border-line-strong bg-surface px-3 text-fg"
            >
              {skillGroups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.title}
                </option>
              ))}
            </select>
            <div role="group" aria-label={`${group.title} technologies`} className="mt-3 flex flex-wrap gap-1.5">
              {group.skills.map((s) => (
                <button
                  key={s.name}
                  type="button"
                  aria-pressed={s.name === id}
                  onClick={() => setId(s.name)}
                  className={`rounded-[var(--radius-sm)] border px-2.5 py-1.5 text-[0.9375rem] transition-colors ${s.name === id ? "border-[var(--line-accent)] bg-[color-mix(in_srgb,var(--accent)_20%,transparent)] text-fg" : "border-line text-fg-2 hover:border-line-strong hover:text-fg"}`}
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-line pt-5" aria-live="polite">
            {skill ? (
              <>
                <h3 className="font-display text-xl font-semibold">{skill.name}</h3>
                <p className="mt-1 text-sm" style={{ color: HUES[group.id] }}>
                  {TIERS[skillTier(skill)]}
                </p>
                {skillNotes[skill.name] && <p className="mt-3 text-fg-2">{skillNotes[skill.name]}</p>}
                {(skill.evidence?.length || skillRepos[skill.name]) && (
                  <dl className="mt-4 space-y-3 text-[0.9375rem]">
                    {!!skill.evidence?.length && (
                      <div>
                        <dt className="text-fg-3">Professional work</dt>
                        <dd className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
                          {skill.evidence.map((e) => (
                            <Link key={e} href={evidenceDetails[e].href} className="link-u link-u-static">
                              {evidenceDetails[e].title}
                            </Link>
                          ))}
                        </dd>
                      </div>
                    )}
                    {skillRepos[skill.name] && (
                      <div>
                        <dt className="text-fg-3">Independent projects</dt>
                        <dd className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
                          {skillRepos[skill.name].map((r) => (
                            <a key={r} href={workLink(r)} className="link-u link-u-static">
                              {projectTitle(r)}
                            </a>
                          ))}
                        </dd>
                      </div>
                    )}
                    {connected.length > 0 && (
                      <div>
                        <dt className="text-fg-3">Works with</dt>
                        <dd className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
                          {connected.map((n) => (
                            <button key={n} type="button" onClick={() => setId(n)} className="link-u link-u-static">
                              {n}
                            </button>
                          ))}
                        </dd>
                      </div>
                    )}
                  </dl>
                )}
              </>
            ) : (
              <>
                <h3 className="font-display text-xl font-semibold">{group.title}</h3>
                <p className="mt-2 text-fg-2">
                  {group.skills.filter((s) => skillTier(s) === "professional").length} of {group.skills.length} used in professional work. Choose one to see where.
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
