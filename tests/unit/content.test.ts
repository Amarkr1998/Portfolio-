import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ARCH_EDGES, ARCH_NODES, FLOWS } from "@/data/architecture";
import { ATTACK, PATTERNS, STAGES } from "@/data/lab";
import { caseStudies, credentials, enterpriseProjects, experience, independentProjects, profile, skillGroups, skillRepos, socials } from "@/data/portfolio";
import { COMMANDS, complete, runCommand } from "@/lib/terminal";
import { PASSAGES } from "@/lib/knowledge";

describe("content", () => {
  const slugs = caseStudies.map((c) => c.slug);
  it("links resolve to a page", () => {
    for (const p of enterpriseProjects) if (p.slug) expect(slugs).toContain(p.slug);
    for (const j of experience) for (const g of j.groups) if (g.caseStudy) expect(slugs).toContain(g.caseStudy);
  });
  it("every project named against a skill exists, and every such skill is listed", () => {
    const known = new Set([...slugs, ...independentProjects.map((p) => p.repo)]);
    const names = new Set(skillGroups.flatMap((g) => g.skills.map((s) => s.name)));
    for (const [skill, ids] of Object.entries(skillRepos)) {
      expect(names, skill).toContain(skill);
      ids.forEach((i) => expect(known).toContain(i));
    }
  });
  it("skill names are unique", () => {
    const all = skillGroups.flatMap((g) => g.skills.map((s) => s.name));
    expect(new Set(all).size).toBe(all.length);
  });
  it("the resume file exists", () => expect(existsSync(`public${socials.resumeFile}`)).toBe(true));
  it("projects without confirmed details publish none", () => {
    for (const id of ["dipam", "aiahl", "cil"]) expect(enterpriseProjects.find((p) => p.id === id)).toMatchObject({ capabilities: [] });
  });
  it("independent projects always carry a caveat", () => {
    for (const c of caseStudies.filter((x) => x.category === "independent")) expect(c.planned?.length).toBeGreaterThan(0);
  });
  it("no passage contains a URL to an internal system", () => {
    for (const p of PASSAGES) expect(p.text).not.toMatch(/localhost|\b10\.\d+\.\d+|192\.168|\.gov\.in|\.nic\.in/);
  });
  it("names the current role and credentials", () => {
    expect(profile.current.role).toBe("AI Java Full Stack Developer");
    expect(credentials).toHaveLength(2);
  });
});

describe("diagrams", () => {
  const ids = ARCH_NODES.map((n) => n.id);
  it("refer to real components", () => {
    [...ARCH_EDGES.flat(), ...FLOWS.flatMap((f) => f.path), ...ARCH_NODES.flatMap((n) => n.impact)].forEach((i) => expect(ids).toContain(i));
    FLOWS.forEach((f) => expect(f.steps).toHaveLength(f.path.length));
  });
  it("lab steps use known stages and end with a response", () => {
    const stages = STAGES.map((s) => s.id);
    for (const steps of [ATTACK, ...PATTERNS.map((p) => p.steps)]) {
      steps.forEach((s) => expect(stages).toContain(s.stage));
      expect(steps.at(-1)!.stage).toBe("response");
    }
  });
});

describe("terminal", () => {
  it.each("help whoami skills experience projects calance esic esis dipam aiahl cil agentshield paynexa architecture certifications resume github linkedin contact clear".split(" "))("%s works", (c) => {
    const out = runCommand(c);
    expect(out.lines.length > 0 || out.clear).toBeTruthy();
  });
  it("treats anything else as text", () => {
    for (const x of ["rm -rf /", "constructor", "__proto__", "toString", "<img src=x onerror=alert(1)>", "esic; cat /etc/passwd"]) expect(runCommand(x).lines[0]).toContain("Unknown command");
  });
  it("completes prefixes", () => {
    expect(complete("age")).toEqual(["agentshield"]);
    expect(complete("")).toEqual([]);
    expect(Object.keys(COMMANDS)).toHaveLength(20);
  });
});
