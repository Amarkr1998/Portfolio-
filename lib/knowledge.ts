// Retrieval over approved portfolio content. The corpus is a few dozen short
// passages, so BM25 with a small synonym list in memory is accurate and free;
// embeddings and a vector database would add a service to run and nothing the
// evaluation set can measure (see docs/ASSISTANT.md).
import { about, caseStudies, credentials, education, enterpriseProjects, esisStates, experience, independentProjects, profile, repoUrl, skillGroups, skillTier, socials, TIERS } from "@/data/portfolio";

export type Passage = { id: string; title: string; href: string; text: string; keys?: string };

export const PASSAGES: Passage[] = [
  { id: "profile", title: "Profile", href: "/#about", keys: "who is amar kumar about background introduction years", text: `${profile.name} is an ${profile.title} (${profile.focus}) in ${profile.location} with ${profile.experienceYears} years of experience. ${profile.summary} ${about.paragraphs.join(" ")}` },
  { id: "contact", title: "Contact", href: "/#contact", keys: "contact reach email phone call hire linkedin github message", text: `Email ${socials.emailAddress}. Phone ${socials.phoneDisplay}. LinkedIn ${socials.linkedin}. GitHub ${socials.github}.` },
  { id: "resume", title: "Resume (PDF)", href: socials.resumeFile, keys: "resume cv download pdf", text: `Amar's resume can be downloaded as a PDF at ${socials.resumeFile}.` },
  { id: "education", title: "Education and certifications", href: "/#about", keys: "education degree college university cgpa certification certifications certified certificate credentials", text: `${education.degree}, ${education.institution} (${education.university}), ${education.period}, CGPA ${education.cgpa}. Certifications: ${credentials.map((c) => `${c.name}${c.issued ? ` (${c.issued})` : ""}`).join("; ")}.` },
  ...experience.map((j) => ({ id: `job-${j.id}`, title: `Experience: ${j.company}`, href: "/#experience", keys: "experience professional work job role career employer company", text: `${j.role} at ${j.company}, ${j.period}, ${j.location}. ${j.context ?? ""} ${j.groups.flatMap((g) => g.points).join(" ")} Technologies: ${j.stack.join(", ")}.` })),
  { id: "client-projects", title: "Projects for UTIITSL", href: "/#work", keys: "client projects dipam aiahl cil esic esis utiitsl calance", text: `Projects for client UTIITSL through Calance Software: ${enterpriseProjects.map((p) => `${p.name} (${p.domain}): ${p.body}`).join(" ")} ESIS serves ${esisStates.map((s) => s.name).join(", ")}.` },
  ...caseStudies.flatMap((c) => [
    { id: `${c.slug}-overview`, title: c.title, href: `/work/${c.slug}`, keys: `${c.short} ${c.category} project what explain overview status`, text: `${c.title}: ${c.kind}. ${c.category === "independent" ? "An independent, self-directed project, not employer work." : `Professional work at ${c.employer}${c.client ? ` for client ${c.client}` : ""}.`} Status: ${c.status.label}. ${c.status.body} Problem: ${c.overview.problem} Contribution: ${c.overview.contribution} Technologies: ${c.stack.join(", ")}.${c.planned ? ` Not built yet: ${c.planned.join("; ")}.` : ""}` },
    { id: `${c.slug}-architecture`, title: `${c.title}: architecture`, href: `/work/${c.slug}#architecture`, keys: `${c.short} architecture design flow technical how works components`, text: `${c.title} flow: ${c.flow.nodes.map((n) => `${n.label} (${n.detail})`).join(" → ")}. ${c.contribution.map((x) => `${x.area}: ${x.points.join(" ")}`).join(" ")}` },
    { id: `${c.slug}-security`, title: `${c.title}: security and challenges`, href: `/work/${c.slug}#security`, keys: `${c.short} security secure challenge solution lessons deployment`, text: `${c.title}. ${(c.security ?? []).join(" ")} ${(c.challenges ?? []).map((x) => `Challenge: ${x.challenge} Solution: ${x.solution}`).join(" ")} Deployment: ${(c.deployment ?? []).join(" ")} Outcomes: ${c.outcomes.join(" ")}` },
  ]),
  ...independentProjects.map((p) => ({ id: `repo-${p.repo}`, title: `${p.title} (GitHub)`, href: repoUrl(p.repo), keys: "independent project github", text: `${p.title}: an independent project on GitHub, not employer work. ${p.domain}. ${p.summary} Technologies: ${p.stack.join(", ")}. ${p.note ?? ""}` })),
  ...skillGroups.map((g) => ({ id: `skills-${g.id}`, title: `Skills: ${g.title}`, href: "/#stack", keys: "skills technologies tech stack tools use know", text: `${g.title}. ${(["professional", "personal", "listed"] as const).map((t) => { const s = g.skills.filter((x) => skillTier(x) === t); return s.length ? `${TIERS[t]}: ${s.map((x) => x.name).join(", ")}.` : ""; }).join(" ")}` })),
];

const STOP = new Set("a an and are as at be by can did do does for from has have he her him his how i in is it me my of on or she show tell that the their them they this to was what when where which who why will with you your amar kumar s about explain".split(" "));
const SYNONYMS: Record<string, string[]> = { cv: ["resume"], job: ["experience"], jobs: ["experience"], career: ["experience"], certificates: ["certifications"], certs: ["certifications"], call: ["phone"], reach: ["contact"], ai: ["ai", "agents"], agent: ["agents"], technologies: ["technologies", "skills"], study: ["education"], studied: ["education"], degree: ["education"], payments: ["payment"], ledger: ["ledger", "paynexa"] };
const words = (s: string) => s.toLowerCase().match(/[a-z0-9]+(?:\.[a-z]+)?/g) ?? [];
const stem = (w: string) => (w.length > 4 ? w.replace(/(ies|es|s)$/, (m) => (m === "ies" ? "y" : "")) : w);

const DOCS = PASSAGES.map((p) => {
  // Titles and keys count more than body text.
  const terms = [...words(p.text), ...Array(4).fill(words(`${p.title} ${p.keys ?? ""}`)).flat()].map(stem);
  const tf = new Map<string, number>();
  terms.forEach((t) => tf.set(t, (tf.get(t) ?? 0) + 1));
  return { p, tf, len: terms.length };
});
const AVG = DOCS.reduce((n, d) => n + d.len, 0) / DOCS.length;
const df = (t: string) => DOCS.filter((d) => d.tf.has(t)).length;

export type Hit = { passage: Passage; score: number };

export function retrieve(query: string, k = 6): Hit[] {
  const terms = [...new Set(words(query).filter((w) => !STOP.has(w)).flatMap((w) => [w, ...(SYNONYMS[w] ?? [])]).map(stem))];
  return DOCS.map((d) => ({
    passage: d.p,
    score: terms.reduce((n, t) => {
      const f = d.tf.get(t);
      if (!f) return n;
      const idf = Math.log(1 + (DOCS.length - df(t) + 0.5) / (df(t) + 0.5));
      return n + (idf * f * 2.2) / (f + 1.2 * (0.25 + (0.75 * d.len) / AVG));
    }, 0),
  }))
    .filter((h) => h.score > 0.6)
    .sort((a, b) => b.score - a.score)
    .slice(0, k);
}
