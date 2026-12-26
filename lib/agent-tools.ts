// The assistant's tools. All of them read published portfolio content or
// suggest something to the visitor's own browser: none can write data, send
// anything or reach another system.
import { caseStudies, navSections, socials } from "@/data/portfolio";
import { retrieve, PASSAGES } from "@/lib/knowledge";
import { checkSkills, SKILL_NAMES } from "@/lib/skill-match";
import type { Action, Card, Source } from "@/lib/agent-types";

type Page = Source & { external?: boolean };
export const PAGES: Record<string, Page> = {
  ...Object.fromEntries(navSections.map((s) => [s.id, { title: `${s.label} section`, href: `/#${s.id}` }])),
  ...Object.fromEntries(caseStudies.map((c) => [c.slug, { title: c.title, href: `/work/${c.slug}` }])),
  lab: { title: "AI lab", href: "/lab" },
  architecture: { title: "Architecture explorer", href: "/architecture" },
  recruiter: { title: "One-page summary", href: "/recruiter" },
  resume: { title: "Resume (PDF)", href: socials.resumeFile, external: true },
  github: { title: "GitHub profile", href: socials.github, external: true },
  linkedin: { title: "LinkedIn profile", href: socials.linkedin, external: true },
};
const SLUGS = caseStudies.map((c) => c.slug);
const MAX_SKILLS = 30;

const fn = (name: string, description: string, properties: Record<string, unknown>, required: string[]) => ({
  type: "function" as const,
  function: { name, description, parameters: { type: "object", properties, required, additionalProperties: false } },
});
const str = (description: string, values?: string[]) => ({ type: "string", description, ...(values ? { enum: values } : {}) });

export const TOOLS = [
  fn("search_portfolio", "Search the portfolio again with different words, when the passages you have don't answer the question.", { query: str("Key words to look for") }, ["query"]),
  fn("read_case_study", "Read one case study in full: architecture, security, challenges, status. Use for detailed questions and once per project when comparing projects.", { project: str("Project", SLUGS) }, ["project"]),
  fn(
    "check_skills",
    `Look up skills and show the visitor a table of where each was used. Always use this for job descriptions (pass every technical skill they ask for, including ones Amar may lack) and for questions about two or more skills. Use these names where they mean the same thing: ${SKILL_NAMES.join(", ")}.`,
    { skills: { type: "array", items: { type: "string" }, description: "Skill names, one per item" } },
    ["skills"]
  ),
  fn("open_page", "Take the visitor to a page or section of this site. Only when they ask to see, open or go to something.", { page: str("Where to go", Object.keys(PAGES)) }, ["page"]),
  fn("set_display", "Change how the site looks for this visitor. Only when they ask for it.", { theme: str("Colour theme", ["dark", "light"]), mode: str("View mode: cinematic has 3D, recruiter is a summary, engineering adds design decisions, lite has no 3D or motion", ["cinematic", "recruiter", "engineering", "lite"]) }, []),
  fn("draft_message", "Draft an email from the visitor to Amar. The visitor edits and sends it themselves. Only when they ask for help writing to him.", { subject: str("Subject line"), body: str("Message in the visitor's voice, under 120 words. Don't invent details about them; use [square brackets] for what they need to fill in.") }, ["subject", "body"]),
];

export type ToolResult = { label: string; detail?: string; forModel: string; sources?: Source[]; card?: Card; action?: Action };

/** What to show while a tool runs. */
export const RUNNING: Record<string, string> = {
  search_portfolio: "Searching the portfolio",
  read_case_study: "Reading a case study",
  check_skills: "Checking skills",
  open_page: "Opening a page",
  set_display: "Changing the display",
  draft_message: "Drafting a message",
};

const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const failed = (why: string): ToolResult => ({ label: "Tried a step that didn't work", forModel: `Error: ${why}` });

// Arguments come from the model, so nothing in them is trusted: unknown names
// are refused and text is cut to size.
export function runTool(name: string, rawArgs: string): ToolResult {
  let a: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(rawArgs || "{}");
    if (!parsed || typeof parsed !== "object") return failed("arguments must be an object");
    a = parsed as Record<string, unknown>;
  } catch {
    return failed("arguments were not valid JSON");
  }

  switch (name) {
    case "search_portfolio": {
      const query = text(a.query, 200);
      const hits = retrieve(query, 5);
      return {
        label: `Searched for “${query}”`,
        detail: hits.length ? `${hits.length} ${hits.length === 1 ? "passage" : "passages"}` : "Nothing found",
        forModel: hits.length ? hits.map((h) => `[${h.passage.title}]\n${h.passage.text}`).join("\n\n").slice(0, 8_000) : "Nothing in the portfolio matches.",
        sources: hits.slice(0, 2).map((h) => ({ title: h.passage.title, href: h.passage.href })),
      };
    }
    case "read_case_study": {
      const c = caseStudies.find((x) => x.slug === a.project);
      if (!c) return failed("unknown project");
      return {
        label: `Read the ${c.short} case study`,
        forModel: PASSAGES.filter((p) => p.id.startsWith(`${c.slug}-`)).map((p) => `[${p.title}]\n${p.text}`).join("\n\n"),
        sources: [{ title: c.title, href: `/work/${c.slug}` }],
      };
    }
    case "check_skills": {
      const asked = Array.isArray(a.skills) ? a.skills.map((s) => text(s, 60)).filter(Boolean).slice(0, MAX_SKILLS) : [];
      if (!asked.length) return failed("no skills given");
      const rows = checkSkills(asked);
      const found = rows.filter((r) => r.tier !== "none").length;
      return {
        label: `Checked ${rows.length} ${rows.length === 1 ? "skill" : "skills"}`,
        detail: `${found} in the portfolio`,
        forModel: `The visitor sees this as a table.\n${rows.map((r) => `${r.name}: ${{ professional: "professional experience", personal: "independent projects only", listed: "on the skills list, no project shown", none: "NOT in the portfolio" }[r.tier]}${r.where.length ? ` (${r.where.map((w) => w.title).join(", ")})` : ""}`).join("\n")}`,
        card: { kind: "skills", rows },
      };
    }
    case "open_page": {
      const p = Object.hasOwn(PAGES, String(a.page)) ? PAGES[String(a.page)] : null;
      if (!p) return failed("unknown page");
      return p.external
        ? { label: `Found the link: ${p.title}`, forModel: `A button for "${p.title}" is shown. It opens when the visitor presses it.`, action: { kind: "link", title: p.title, href: p.href } }
        : { label: `Opened ${p.title}`, forModel: `The visitor is now looking at "${p.title}".`, action: { kind: "open", title: p.title, href: p.href } };
    }
    case "set_display": {
      const theme = a.theme === "dark" || a.theme === "light" ? a.theme : undefined;
      const mode = a.mode === "cinematic" || a.mode === "recruiter" || a.mode === "engineering" || a.mode === "lite" ? a.mode : undefined;
      if (!theme && !mode) return failed("nothing to change");
      return { label: "Changed the display", detail: [theme && `${theme} theme`, mode && `${mode} mode`].filter(Boolean).join(", "), forModel: "Done.", action: { kind: "display", theme, mode } };
    }
    case "draft_message": {
      const subject = text(a.subject, 120);
      const body = text(a.body, 1_500);
      if (!subject || !body) return failed("a subject and body are needed");
      return { label: "Drafted a message", forModel: "The draft is shown in an editable box. Nothing has been sent: the visitor reviews it and sends it from their own email.", card: { kind: "draft", subject, body } };
    }
    default:
      return failed("unknown tool");
  }
}
