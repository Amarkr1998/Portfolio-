// A lookup table, not a shell: input is matched against these names and is
// never executed or evaluated.
import { caseStudies, credentials, education, enterpriseProjects, experience, independentProjects, profile, skillGroups, socials } from "@/data/portfolio";

export type Output = { lines: string[]; href?: string; external?: boolean; clear?: boolean };

const study = (slug: string): Output => {
  const c = caseStudies.find((x) => x.slug === slug)!;
  return { lines: [`${c.title}: ${c.kind}`, `Status: ${c.status.label}`, "", c.overview.contribution, "", `Stack: ${c.stack.join(", ")}`], href: `/work/${slug}` };
};
const client = (id: string) => (): Output => {
  const p = enterpriseProjects.find((x) => x.id === id)!;
  return p.slug ? study(p.slug) : { lines: [`${p.name}: ${p.domain}`, p.body] };
};

export const COMMANDS: Record<string, { help: string; run: () => Output }> = {
  help: { help: "List commands", run: () => ({ lines: Object.entries(COMMANDS).map(([k, v]) => `${k.padEnd(16)}${v.help}`) }) },
  whoami: { help: "Who this site is about", run: () => ({ lines: [profile.name, `${profile.title}, ${profile.focus}`, profile.location, "", profile.summary] }) },
  skills: { help: "Technologies by domain", run: () => ({ lines: skillGroups.map((g) => `${g.title}: ${g.skills.map((s) => s.name).join(", ")}`), href: "/#stack" }) },
  experience: { help: "Roles and dates", run: () => ({ lines: experience.flatMap((j) => [`${j.period}  ${j.role}, ${j.company}`, `  ${j.summary}`]), href: "/#experience" }) },
  projects: { help: "Client and independent work", run: () => ({ lines: ["Client and employer:", ...enterpriseProjects.map((p) => `  ${p.name}: ${p.domain}`), "  CredAssist360: healthcare credentialing", "Independent:", ...caseStudies.filter((c) => c.category === "independent").map((c) => `  ${c.title}: ${c.kind}`), ...independentProjects.map((p) => `  ${p.title}: ${p.domain}`)], href: "/#projects" }) },
  calance: { help: "Current role", run: () => { const j = experience[0]; return { lines: [`${j.role}, ${j.company} (${j.period})`, j.context ?? "", "", ...j.groups.flatMap((g) => g.points.map((p) => `- ${p}`))] }; } },
  esic: { help: "ESIC case study", run: client("esic") },
  esis: { help: "ESIS case study", run: client("esis") },
  dipam: { help: "DIPAM project", run: client("dipam") },
  aiahl: { help: "AIAHL project", run: client("aiahl") },
  cil: { help: "CIL project", run: client("cil") },
  agentshield: { help: "AgentShield AI", run: () => study("agentshield-ai") },
  paynexa: { help: "PayNexa", run: () => study("paynexa") },
  architecture: { help: "Architecture explorer", run: () => ({ lines: ["Follow requests through a reference architecture and take parts of it down."], href: "/architecture" }) },
  certifications: { help: "Credentials and education", run: () => ({ lines: [...credentials.map((c) => `${c.name}${c.issued ? ` (${c.issued})` : ""}`), `${education.degree}, ${education.institution}, ${education.period}, CGPA ${education.cgpa}`], href: "/#about" }) },
  resume: { help: "Open the resume PDF", run: () => ({ lines: ["Resume (PDF)"], href: socials.resumeFile, external: true }) },
  github: { help: "GitHub profile", run: () => ({ lines: [socials.github], href: socials.github, external: true }) },
  linkedin: { help: "LinkedIn profile", run: () => ({ lines: [socials.linkedin], href: socials.linkedin, external: true }) },
  contact: { help: "Email and phone", run: () => ({ lines: [socials.emailAddress, socials.phoneDisplay], href: "/#contact" }) },
  clear: { help: "Clear the screen", run: () => ({ lines: [], clear: true }) },
};

export function runCommand(raw: string): Output {
  const name = raw.trim().toLowerCase();
  if (Object.hasOwn(COMMANDS, name)) return COMMANDS[name].run();
  const near = Object.keys(COMMANDS).find((c) => name.length > 1 && (c.startsWith(name) || name.startsWith(c)));
  return { lines: [`Unknown command: ${raw.trim().slice(0, 60)}`, near ? `Did you mean ${near}?` : "Type help to see the commands."] };
}
export const complete = (input: string) => {
  const q = input.trim().toLowerCase();
  return q ? Object.keys(COMMANDS).filter((c) => c.startsWith(q)) : [];
};
