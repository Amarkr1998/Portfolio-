// Matches skill names a visitor or the model mentions to the portfolio's skills
// list. Plain lookup: whether Amar has a skill is never left to the model.
import { evidenceDetails, projectTitle, skillGroups, skillRepos, skillTier, workLink, type Skill } from "@/data/portfolio";
import type { SkillRow } from "@/lib/agent-types";

const SKILLS: Skill[] = skillGroups.flatMap((g) => g.skills);
export const SKILL_NAMES = SKILLS.map((s) => s.name);

const ALSO: Record<string, string[]> = {
  "REST APIs": ["rest", "rest api", "restful", "restful apis", "restful services", "restful web services"],
  "Spring Data JPA": ["jpa", "spring data"],
  Microservices: ["microservice", "microservices architecture"],
  "Event-Driven Architecture": ["event driven", "event driven systems"],
  JavaScript: ["js", "es6"],
  TypeScript: ["ts"],
  PostgreSQL: ["postgres"],
  RBAC: ["role based access control", "role based access"],
  OIDC: ["openid connect"],
  "OPA policy as code": ["opa", "open policy agent"],
  "Human-in-the-Loop workflows": ["human in the loop", "hitl"],
  RAG: ["retrieval augmented generation"],
  "LLM Orchestration": ["llm", "llms"],
  "AI Agents": ["ai agent", "agentic ai", "agentic workflows"],
  MCP: ["model context protocol"],
  "LLM tool calling": ["tool calling", "function calling"],
  "Apache Tomcat": ["tomcat"],
  Kubernetes: ["k8s"],
  "CI/CD": ["ci cd pipelines"],
  AWS: ["amazon web services"],
  Azure: ["microsoft azure"],
  "AWS CloudWatch": ["cloudwatch"],
};
// Words that don't change which skill is meant.
const FILLER = /\b(experience|knowledge|skills?|development|programming|framework|language|apache|databases?|strong|hands on|with|in|v?\d+(\s*\d+)*)\b/g;

const norm = (s: string) => s.toLowerCase().replace(/\.js\b/g, "").replace(/[^a-z0-9+#]+/g, " ").trim();
const bare = (s: string) => norm(s).replace(FILLER, " ").replace(/\s+/g, " ").trim();

const INDEX = new Map<string, Skill>();
for (const s of SKILLS) {
  const names = [s.name, ...(ALSO[s.name] ?? []), ...(/ \/ /.test(s.name) ? s.name.split(" / ") : [])];
  for (const n of names) for (const k of [norm(n), bare(n), norm(n).replace(/\d+$/, "").trim()]) if (k && !INDEX.has(k)) INDEX.set(k, s);
}

const row = (s: Skill): SkillRow => ({
  name: s.name,
  tier: skillTier(s),
  where: [
    ...(s.evidence ?? []).map((e) => ({ title: evidenceDetails[e].title, href: evidenceDetails[e].href })),
    ...(skillRepos[s.name] ?? []).map((id) => ({ title: projectTitle(id), href: workLink(id) })),
  ].slice(0, 4),
});

/** Exact matches only: "AWS Lambda" isn't answered with "AWS". */
export function checkSkills(asked: string[]): SkillRow[] {
  const out = new Map<string, SkillRow>();
  for (const a of asked) {
    const s = INDEX.get(norm(a)) ?? INDEX.get(bare(a));
    const r: SkillRow = s ? row(s) : { name: a.trim(), tier: "none", where: [] };
    if (r.name) out.set(r.name.toLowerCase(), r);
  }
  const order = ["professional", "personal", "listed", "none"];
  return [...out.values()].sort((a, b) => order.indexOf(a.tier) - order.indexOf(b.tier));
}

/** Known skills named in a longer text, for when no model can read it. */
export function skillsIn(text: string): SkillRow[] {
  const t = ` ${norm(text)} `;
  // "rest", "react" and the two-letter names are also ordinary words.
  const word = (k: string) => k.length < 3 || k === "rest" || (k === "react" && !/\bReact\b/.test(text));
  const found = [...INDEX].filter(([k]) => !word(k) && t.includes(` ${k} `)).map(([, s]) => s.name);
  return checkSkills(found);
}
