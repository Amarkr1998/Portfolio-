// The system that builds up beside "How I take AI into an enterprise", from
// the ground up. Each claim is taken from the experience entries and case
// studies in data/portfolio.ts.
export type Layer = { id: string; name: string; tone: string; title: string; body: string; proof: string; href: string; tech: string[] };

export const LAYERS: Layer[] = [
  {
    id: "data",
    name: "Data",
    tone: "#2fd4c0",
    title: "Get the data right",
    body: "I work through the client's data first: complex SQL for claims, settlements and deductions, and tracing discrepancies back to the query that caused them.",
    proof: "ESIC dashboards",
    href: "/work/esic",
    tech: ["SQL", "MySQL", "PostgreSQL"],
  },
  {
    id: "services",
    name: "Java services",
    tone: "#ff9147",
    title: "Build solid Java services",
    body: "Spring Boot services and REST APIs carry the business rules and feed the React.js front ends. One configurable codebase serves seven states on ESIS.",
    proof: "ESIS",
    href: "/work/esis",
    tech: ["Java", "Spring Boot", "REST APIs"],
  },
  {
    id: "ai",
    name: "AI",
    tone: "#a07bff",
    title: "Add AI where it helps",
    body: "Spring AI and Azure OpenAI run inside the Java application, supporting provider onboarding, document processing and Primary Source Verification.",
    proof: "CredAssist360",
    href: "/work/credassist360",
    tech: ["Spring AI", "Azure OpenAI", "Azure Blob Storage"],
  },
  {
    id: "guardrails",
    name: "Guardrails",
    tone: "#4c82ff",
    title: "Keep people in control",
    body: "People review the AI's output before a compliance decision. Role-based access, OTP, audit logging and rate limiting protect the application around it.",
    proof: "AgentShield AI, an independent project",
    href: "/work/agentshield-ai",
    tech: ["Spring Security", "Keycloak", "OAuth2/JWT"],
  },
  {
    id: "delivery",
    name: "Delivery",
    tone: "#59d9ff",
    title: "Ship it and support it",
    body: "I deploy through DEV, UAT and PROD, automate releases with GitHub Actions and Azure Container Apps, and support the application once people depend on it.",
    proof: "Work history",
    href: "/#experience",
    tech: ["Apache Tomcat", "Docker", "GitHub Actions"],
  },
];
