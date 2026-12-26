// A reference architecture, not any client's system.
export type Layer = "edge" | "app" | "data" | "ai" | "ops";
export const LAYERS: { id: Layer; label: string }[] = [
  { id: "edge", label: "Edge and identity" },
  { id: "app", label: "Services" },
  { id: "data", label: "Data and events" },
  { id: "ai", label: "AI" },
  { id: "ops", label: "Delivery and operations" },
];

export type ArchNode = { id: string; label: string; layer: Layer; x: number; y: number; does: string; boundary: string; tradeoff: string; fails: string; impact: string[] };

export const ARCH_NODES: ArchNode[] = [
  { id: "web", label: "React client", layer: "edge", x: 0, y: 1, does: "Renders dashboards and forms.", boundary: "Untrusted. It can hide a button, but it enforces nothing.", tradeoff: "Keeping tokens on the server is safer than in the browser, but needs session storage.", fails: "Users see an error page. No data is at risk.", impact: [] },
  { id: "gateway", label: "API gateway", layer: "edge", x: 1, y: 1, does: "Terminates TLS, balances load and limits request rates.", boundary: "The first trusted hop. Oversized or too frequent requests stop here.", tradeoff: "One front door is easy to secure, and is also one thing to keep available.", fails: "Everything behind it is unreachable, so it runs as several instances.", impact: ["web", "service", "agent"] },
  { id: "auth", label: "Keycloak", layer: "edge", x: 1, y: 0, does: "Signs users in with OIDC and issues short-lived tokens.", boundary: "The only issuer services trust. Roles and tenant come from the token, never from the request body.", tradeoff: "A dedicated identity server is more to run than a users table, and far less to get wrong.", fails: "New sign-ins fail. Existing tokens work until they expire.", impact: ["web"] },
  { id: "service", label: "Spring Boot services", layer: "app", x: 2, y: 1, does: "Validates input, applies business rules and owns transactions.", boundary: "Checks permissions on every request, even behind the gateway.", tradeoff: "Start as a modular monolith: shared transactions beat distributed ones until scale demands a split.", fails: "The gateway routes to healthy instances. Idempotency keys make retries safe.", impact: ["web"] },
  { id: "policy", label: "OPA policy", layer: "app", x: 2, y: 0, does: "Answers “may this identity do this?” from versioned rules.", boundary: "A timeout or an unusable answer means no.", tradeoff: "Failing closed protects data, at the price of stopping work during an outage.", fails: "Protected actions are refused until it returns.", impact: ["service", "agent"] },
  { id: "db", label: "PostgreSQL", layer: "data", x: 3, y: 1, does: "System of record. Constraints and row-level security back up the code.", boundary: "The application role can't bypass row-level security.", tradeoff: "Rules in the database are harder to change, and still hold when code is wrong.", fails: "Writes stop. Restore from replica or backup.", impact: ["service", "agent", "kafka", "vector"] },
  { id: "redis", label: "Redis cache", layer: "data", x: 3, y: 0, does: "Holds short-lived copies of expensive reads.", boundary: "Never the only copy of anything.", tradeoff: "Faster reads, in return for deciding how stale is acceptable.", fails: "Reads go to PostgreSQL: slower, still correct.", impact: ["service"] },
  { id: "kafka", label: "Kafka", layer: "data", x: 4, y: 1, does: "Carries events to consumers that work at their own pace.", boundary: "Consumers expect duplicates and ignore them.", tradeoff: "Loose coupling, but results arrive later instead of now.", fails: "Events wait in the outbox table and are sent when the broker returns.", impact: [] },
  { id: "agent", label: "Agent orchestrator", layer: "ai", x: 2, y: 2, does: "Runs the agent's steps with limits on count, time and spend.", boundary: "Model output is a proposal. Only policy can authorise it.", tradeoff: "A fixed graph is predictable; a free loop is flexible and harder to test.", fails: "AI features are unavailable. Core services keep working.", impact: [] },
  { id: "model", label: "Model gateway", layer: "ai", x: 3, y: 2, does: "One interface to model providers, with redaction, timeouts and budgets.", boundary: "The last point before data leaves for a provider.", tradeoff: "An extra hop, in return for switching providers in one place.", fails: "The assistant falls back to search results without a generated answer.", impact: ["agent"] },
  { id: "vector", label: "pgvector", layer: "ai", x: 4, y: 2, does: "Finds passages by meaning, filtered by access before ranking.", boundary: "Filter by tenant first. Never retrieve and then hide.", tradeoff: "Staying in PostgreSQL avoids another database, until the index outgrows it.", fails: "No evidence, so no answer. The agent says so.", impact: ["agent"] },
  { id: "mcp", label: "MCP servers", layer: "ai", x: 4, y: 3, does: "Expose external tools to agents through a standard protocol.", boundary: "Allowlisted servers and tools only. Results are untrusted input.", tradeoff: "A standard plug is convenient, and widens what can go wrong.", fails: "That tool is unavailable. Others continue.", impact: [] },
  { id: "ci", label: "CI/CD", layer: "ops", x: 0, y: 3, does: "Builds, tests, scans and deploys.", boundary: "Holds deployment rights, so changes to it need review.", tradeoff: "Every gate adds minutes and removes a class of mistakes.", fails: "Releases wait. Running systems are unaffected.", impact: [] },
  { id: "cloud", label: "Containers", layer: "ops", x: 1, y: 3, does: "Runs the services. Kubernetes only when the number of services justifies it.", boundary: "Each workload has its own identity and secrets.", tradeoff: "Managed containers cover most needs with far less to operate.", fails: "Instances are rescheduled. Traffic moves to the healthy ones.", impact: ["service", "agent"] },
  { id: "obs", label: "Monitoring", layer: "ops", x: 2, y: 3, does: "Collects metrics, logs and traces, and alerts on symptoms.", boundary: "Logs carry identifiers, never personal data or secrets.", tradeoff: "Tracing everything is expensive. Sample, and keep every error.", fails: "The system runs, but nobody can see it.", impact: [] },
];

export const ARCH_EDGES: [string, string][] = [
  ["web", "gateway"], ["web", "auth"], ["gateway", "service"], ["gateway", "agent"], ["service", "policy"], ["service", "redis"], ["service", "db"],
  ["db", "kafka"], ["agent", "policy"], ["agent", "model"], ["agent", "vector"], ["agent", "mcp"], ["ci", "cloud"], ["cloud", "service"], ["service", "obs"], ["agent", "obs"],
];

export const FLOWS: { id: string; label: string; path: string[]; steps: string[] }[] = [
  { id: "read", label: "Load a dashboard", path: ["web", "auth", "gateway", "service", "redis", "db"], steps: ["The user opens a dashboard.", "Keycloak confirms who they are.", "The gateway checks the rate limit and forwards GET /kpis.", "The service checks the role and validates the filters.", "Redis is asked first.", "On a miss, PostgreSQL runs the reporting query."] },
  { id: "write", label: "Make a payment", path: ["web", "gateway", "service", "policy", "db", "kafka"], steps: ["POST /payments is sent with an idempotency key.", "The gateway forwards it.", "The service validates the amount and looks for the key.", "Policy decides whether it may proceed.", "The journal and an outbox event are saved in one transaction.", "The event is published. Duplicates are ignored downstream."] },
  { id: "agent", label: "Ask an AI agent", path: ["web", "gateway", "agent", "vector", "model", "policy"], steps: ["The user asks a question.", "The gateway applies the AI request limit.", "The orchestrator starts a run with a budget.", "Relevant passages are retrieved, limited to this tenant.", "The model proposes an answer or an action.", "Policy decides whether an action may run."] },
  { id: "deploy", label: "Ship a change", path: ["ci", "cloud", "service", "obs"], steps: ["Tests and scans pass, and a person approves.", "A new container version starts beside the old one.", "Traffic moves after health checks pass.", "Errors are watched. A rise rolls the change back."] },
];
