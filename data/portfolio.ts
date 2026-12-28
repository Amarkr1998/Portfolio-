// Single source of truth for all portfolio content.
// Sources, in order of authority:
//   1. Amar Kumar's resume (public/resume/Amar_Kumar_Resume.pdf)
//   2. Facts Amar supplied for this site (project list, ESIS states, security
//      and deployment work at Calance, McKinsey.org Forward, MAKAUT)
//   3. Status documents and READMEs of his own projects
// Nothing else is added: no metrics, user counts, testimonials, live links or
// availability claims. Client work is kept separate from independent work.

export const profile = {
  name: "Amar Kumar",
  firstName: "Amar",
  title: "AI Java Full Stack Developer",
  focus: "Enterprise Applications & Agentic AI",
  location: "New Delhi, India",
  experienceYears: "2+",
  summary:
    "AI Java Full Stack Developer with 2+ years of experience building enterprise applications using Java, Spring Boot, React.js, SQL and REST APIs. Professional work includes healthcare dashboards, backend services, complex reporting queries, authentication and AI-assisted application workflows.",
  current: {
    role: "AI Java Full Stack Developer",
    company: "Calance Software Pvt. Ltd.",
    companyShort: "Calance",
    client: "UTIITSL",
    projects: "ESIC, ESIS, DIPAM, AIAHL and CIL",
    since: "Sep 2026",
  },
} as const;

export const hero = {
  headline: "Engineering the intelligent future.",
  supporting: "Building secure, scalable enterprise systems and intelligent AI-powered applications.",
  facts: [
    { label: "Focus", value: "Java full stack and AI forward deployed engineering" },
    { label: "Now", value: "AI Java Full Stack Developer at Calance, for UTIITSL" },
    { label: "Certified", value: "Microsoft Azure AI Apps and Agents Developer" },
  ],
} as const;

export const socials = {
  github: "https://github.com/Amarkr1998",
  linkedin: "https://www.linkedin.com/in/amar-kumar-a676b318b/",
  emailAddress: "amarkr2018@gmail.com",
  email: "mailto:amarkr2018@gmail.com",
  // mailto: depends on a registered mail client, which is frequently
  // unconfigured on desktop — clicking it then does nothing. Gmail's compose
  // URL works everywhere on desktop; hooks/useEmailHref picks per platform.
  emailCompose: "https://mail.google.com/mail/?view=cm&fs=1&to=amarkr2018@gmail.com",
  phoneDisplay: "+91 70793 86260",
  phoneHref: "tel:+917079386260",
  resumeFile: "/resume/Amar_Kumar_Resume.pdf",
  androidApp: "/app/AmarKumar-Portfolio.apk", // built from android/
} as const;

// ---------------------------------------------------------------------------
// Experience
// ---------------------------------------------------------------------------

export type ExperienceEntry = {
  id: string;
  company: string;
  role: string;
  context?: string;
  period: string;
  start: string; // short label for the timeline rail
  location: string;
  summary: string;
  groups: { label?: string; caseStudy?: string; points: string[] }[];
  stack: string[];
};

export const experience: ExperienceEntry[] = [
  {
    id: "calance",
    company: "Calance Software Pvt. Ltd.",
    role: "AI Java Full Stack Developer",
    context: "Client: UTIITSL · Projects: ESIC, ESIS, DIPAM, AIAHL, CIL",
    period: "Sep 2026 – Present",
    start: "2026",
    location: "Delhi, India",
    summary: "Dashboard services, reporting APIs and application security across five projects for one enterprise client.",
    groups: [
      {
        label: "Dashboards and reporting",
        caseStudy: "esic",
        points: [
          "Develop healthcare dashboard services using Java, Spring Boot and MySQL, covering beneficiaries, referrals, claims, payments and hospital analytics.",
          "Design and integrate REST APIs that deliver healthcare KPIs, financial summaries and hospital-level reports to React.js dashboards.",
          "Develop and optimise complex SQL for admissions, claim submissions, settlements, approved amounts and deductions, supporting operational and financial reporting.",
          "Implement dynamic KPI dashboards with multi-level filtering across date ranges, financial years, Regional Centres, states, hospitals and Top-N rankings.",
          "Investigate data discrepancies and API integration issues, refining query logic and backend responses to improve reporting accuracy.",
        ],
      },
      {
        label: "Security, deployment and support",
        caseStudy: "esis",
        points: [
          "Work on application security: OTP authentication, CAPTCHA, audit logging and rate limiting, plus support during security audits.",
          "Package applications as WAR files and deploy them to Apache Tomcat across DEV, UAT and PROD environments.",
          "Support applications in production.",
        ],
      },
    ],
    stack: ["Java", "Spring Boot", "MySQL", "SQL", "REST APIs", "React.js", "Apache Tomcat"],
  },
  {
    id: "migun",
    company: "Migun India Pvt. Ltd.",
    role: "Software Engineer",
    period: "May 2024 – Aug 2026",
    start: "2024",
    location: "New Delhi, India",
    summary: "Healthcare and customer-management applications, then the CredAssist360 credentialing platform.",
    groups: [
      {
        label: "Healthcare & customer-management applications",
        points: [
          "Developed applications using Java, Spring Boot, React.js and MySQL supporting customer inquiries, consultant appointments, therapy bookings and service workflows.",
          "Built REST APIs with Spring Data JPA and Hibernate, with authentication and role-based access control through Spring Security, OAuth2/JWT and Keycloak.",
          "Wrote unit tests with JUnit 5 and Mockito to validate backend business logic, and containerised applications with Docker.",
        ],
      },
      {
        label: "CredAssist360",
        caseStudy: "credassist360",
        points: [
          "Developed an AI-powered healthcare provider credentialing platform using Java, Spring Boot, Spring AI and Azure OpenAI, supporting provider onboarding, document processing and Primary Source Verification (PSV).",
          "Implemented AI-assisted verification workflows integrating external credentialing services, with Human-in-the-Loop review for document validation and compliance decisions.",
          "Built persistence workflows with PostgreSQL and Spring Data JPA, integrated Azure Blob Storage for document management, and automated deployments with GitHub Actions and Azure Container Apps.",
        ],
      },
    ],
    stack: [
      "Java",
      "Spring Boot",
      "React.js",
      "MySQL",
      "Spring Data JPA",
      "Hibernate",
      "Spring Security",
      "OAuth2/JWT",
      "Keycloak",
      "JUnit 5",
      "Mockito",
      "Docker",
      "Spring AI",
      "Azure OpenAI",
      "PostgreSQL",
      "Azure Blob Storage",
      "GitHub Actions",
      "Azure Container Apps",
    ],
  },
];

// ---------------------------------------------------------------------------
// Case studies (professional client / employer work only)
// ---------------------------------------------------------------------------

export type FlowNode = { label: string; detail?: string };

export type StudyStatus = { label: string; body: string };

export type CaseStudy = {
  slug: string;
  category: "professional" | "independent";
  short: string; // one or two words, for maps and menus
  status: StudyStatus;
  security?: string[];
  challenges?: { challenge: string; solution: string }[];
  deployment?: string[];
  lessons?: string[];
  planned?: string[]; // stated as not built
  demo?: "esic" | "esis" | "credassist" | "policy" | "ledger";
  title: string;
  kind: string; // one-line descriptor
  employer: string;
  client?: string;
  role: string;
  period: string;
  overview: {
    problem: string;
    contribution: string;
  };
  stack: string[];
  context: string[];
  myRole: string[];
  problem: string[];
  workflows: { title: string; body: string }[];
  contribution: { area: string; points: string[] }[];
  flow: { caption: string; nodes: FlowNode[]; note?: string };
  constraints: string[];
  outcomes: string[];
};

export const caseStudies: CaseStudy[] = [
  {
    slug: "esic",
    category: "professional",
    short: "ESIC",
    demo: "esic",
    status: { label: "In progress", body: "Current client work, since September 2026." },
    title: "ESIC Healthcare Dashboard",
    kind: "Healthcare analytics & reporting services",
    employer: "Calance Software Pvt. Ltd.",
    client: "UTIITSL",
    role: "AI Java Full Stack Developer",
    period: "Sep 2026 – Present",
    overview: {
      problem:
        "Healthcare operations need one consistent view of beneficiaries, referrals, claims, payments and hospital activity — sliceable by period, region and hospital without the numbers drifting apart.",
      contribution:
        "Backend dashboard services, reporting REST APIs and the complex SQL behind admissions, claims, settlements and deductions — plus multi-level dashboard filtering.",
    },
    stack: ["Java", "Spring Boot", "MySQL", "SQL", "REST APIs", "React.js"],
    context: [
      "Client engagement delivered through Calance Software for UTIITSL on the ESIC project.",
      "The work centres on healthcare dashboards: the services and queries that turn operational and financial records into KPIs, summaries and hospital-level reports.",
    ],
    myRole: [
      "Java full stack developer on the dashboard services — designing and integrating the REST APIs that feed React.js dashboards, and writing the SQL that produces their figures.",
      "Investigating data discrepancies and API integration issues when reported values or responses don't line up.",
    ],
    problem: [
      "Dashboard consumers need healthcare KPIs, financial summaries and hospital-level reports that stay consistent across modules.",
      "The same figures must be filterable across date ranges, financial years, Regional Centres, states and hospitals, and rankable as Top-N lists.",
      "Reporting covers money as well as activity — admissions, claim submissions, settlements, approved amounts and deductions — so query logic has to be precise.",
    ],
    workflows: [
      { title: "Beneficiaries", body: "Beneficiary-level dashboard services." },
      { title: "Referrals", body: "Referral analytics within the dashboard." },
      { title: "Claims", body: "Claim submissions, settlements, approved amounts and deductions." },
      { title: "Disease, OPD and IPD analytics", body: "Disease views, and outpatient and inpatient activity." },
      { title: "Payments", body: "Payment and financial summary reporting." },
      { title: "Hospital analytics", body: "Hospital-level reports, admissions and Top-N rankings." },
    ],
    contribution: [
      {
        area: "Dashboard services",
        points: [
          "Healthcare dashboard services in Java, Spring Boot and MySQL across beneficiaries, referrals, claims, payments and hospital analytics.",
        ],
      },
      {
        area: "Reporting APIs",
        points: [
          "REST APIs delivering healthcare KPIs, financial summaries and hospital-level reports to React.js dashboards.",
        ],
      },
      {
        area: "SQL",
        points: [
          "Complex queries for admissions, claim submissions, settlements, approved amounts and deductions, supporting operational and financial reporting.",
          "Query optimisation as part of developing those reports.",
        ],
      },
      {
        area: "Filtering",
        points: [
          "Dynamic KPI dashboards with multi-level filters: date ranges, financial years, Regional Centres (RC), states, hospitals and Top-N rankings.",
        ],
      },
      {
        area: "Accuracy",
        points: [
          "Investigation of data discrepancies and API integration issues, refining query logic and backend responses to improve reporting accuracy.",
        ],
      },
    ],
    flow: {
      caption: "Conceptual reporting flow",
      nodes: [
        { label: "MySQL", detail: "Admissions, claims, settlements, payments" },
        { label: "SQL", detail: "Aggregations, deductions, Top-N" },
        { label: "Spring Boot services", detail: "Dashboard modules" },
        { label: "REST APIs", detail: "KPIs, financial summaries, reports" },
        { label: "React.js dashboards", detail: "Date · FY · RC · State · Hospital" },
      ],
      note: "Simplified to the layers described in this case study. It is not the client's actual system architecture.",
    },
    constraints: [
      "Client confidentiality: no screenshots, data, endpoints or code from the client system are shown here. Previews on this site are conceptual.",
      "Figures must reconcile across filters — the same claim or admission should report consistently by period, region and hospital.",
      "Financial reporting (approved amounts, settlements, deductions) leaves little room for approximate query logic.",
    ],
    outcomes: [
      "Dashboard services covering beneficiaries, referrals, claims, payments and hospital analytics.",
      "REST APIs serving KPIs, financial summaries and hospital-level reports to React.js dashboards.",
      "Multi-level filtering across date ranges, financial years, Regional Centres, states, hospitals and Top-N rankings.",
      "Refined query logic and backend responses following discrepancy investigations, improving reporting accuracy.",
    ],
    security: [
      "Role-based access to dashboard modules.",
      "Security work across the Calance projects covers OTP authentication, CAPTCHA, audit logging and rate limiting, with support during security audits.",
    ],
    challenges: [
      {
        challenge: "Reported values that don't line up between a dashboard and the records behind it.",
        solution: "Trace the discrepancy through the API response to the query, then correct the query logic and the backend response.",
      },
      {
        challenge: "One set of figures has to be filtered by period, region, state and hospital, and ranked as Top-N.",
        solution: "Reporting SQL and APIs built around multi-level filters, instead of a separate report for each view.",
      },
    ],
    deployment: ["WAR packaging on Apache Tomcat, through DEV, UAT and PROD environments."],
  },
  {
    slug: "esis",
    category: "professional",
    short: "ESIS",
    demo: "esis",
    status: { label: "In progress", body: "Current client work, since September 2026." },
    title: "ESIS Multi-State Healthcare Analytics",
    kind: "One configurable codebase for seven states",
    employer: "Calance Software Pvt. Ltd.",
    client: "UTIITSL",
    role: "AI Java Full Stack Developer",
    period: "Sep 2026 – Present",
    overview: {
      problem:
        "Seven states need healthcare analytics that behave the same way but are configured differently. A separate codebase for each state would mean fixing everything seven times.",
      contribution:
        "Work on a single configurable codebase with state-specific configuration, environment-specific properties, secure authentication and dynamic analytics, deployed on Tomcat.",
    },
    stack: ["Java", "Spring Boot", "MySQL", "SQL", "REST APIs", "React.js", "Apache Tomcat"],
    context: [
      "Client engagement delivered through Calance Software for UTIITSL on the ESIS project.",
      "The platform serves Karnataka, Andhra Pradesh, Uttarakhand, Maharashtra, Chhattisgarh, Kerala and West Bengal.",
    ],
    myRole: ["Java full stack developer working on dashboard services, reporting APIs, configuration and secure access."],
    problem: [
      "Each state needs its own configuration without its own fork of the application.",
      "The same build has to run in several environments with different properties.",
      "Access has to be authenticated securely before any state's analytics are shown.",
    ],
    workflows: [
      { title: "State configuration", body: "State-specific settings applied to one shared codebase." },
      { title: "Environment properties", body: "DEV, UAT and PROD differ by properties, not by code." },
      { title: "Secure authentication", body: "Authenticated access to the dashboards." },
      { title: "Dynamic analytics", body: "Dashboards that respond to the selected filters." },
    ],
    contribution: [
      { area: "Configuration", points: ["A single configurable codebase with state-specific configuration."] },
      { area: "Analytics", points: ["Dynamic KPI dashboards with multi-level filtering, served by REST APIs and reporting SQL."] },
      { area: "Delivery", points: ["WAR deployments to Apache Tomcat with environment-specific properties."] },
    ],
    flow: {
      caption: "Conceptual configuration flow",
      nodes: [
        { label: "One codebase", detail: "Shared Java and React.js application" },
        { label: "State configuration", detail: "Seven states" },
        { label: "Environment properties", detail: "DEV · UAT · PROD" },
        { label: "Apache Tomcat", detail: "WAR deployment" },
        { label: "React.js dashboards", detail: "Dynamic analytics" },
      ],
      note: "Simplified to the ideas described in this case study. It is not the client's actual system architecture.",
    },
    constraints: [
      "Client confidentiality: no screenshots, data, endpoints, configuration or code from the client system are shown here.",
      "A change made for one state must not alter how another state behaves.",
    ],
    security: [
      "Secure authentication in front of the dashboards.",
      "Security work across the Calance projects covers OTP authentication, CAPTCHA, audit logging and rate limiting, with support during security audits.",
    ],
    challenges: [
      {
        challenge: "Seven states, one product.",
        solution: "Keep the differences in configuration and the behaviour in shared code.",
      },
    ],
    deployment: ["WAR packaging on Apache Tomcat, with environment-specific properties for DEV, UAT and PROD."],
    outcomes: [
      "Seven states supported from one configurable codebase.",
      "Differences between states and environments handled through configuration and properties.",
    ],
  },
  {
    slug: "credassist360",
    category: "professional",
    short: "CredAssist360",
    demo: "credassist",
    status: { label: "Delivered at Migun India", body: "Built within May 2024 – August 2026." },
    title: "CredAssist360",
    kind: "AI-powered healthcare provider credentialing",
    employer: "Migun India Pvt. Ltd.",
    role: "Software Engineer",
    period: "Within May 2024 – Aug 2026",
    overview: {
      problem:
        "Credentialing a healthcare provider means collecting documents, checking them against primary sources and making compliance calls — work that is slow by hand but too consequential to fully automate.",
      contribution:
        "Built the platform in Java, Spring Boot and Spring AI with Azure OpenAI: onboarding, document processing, AI-assisted verification against external services, and human review.",
    },
    stack: [
      "Java",
      "Spring Boot",
      "Spring AI",
      "Azure OpenAI",
      "PostgreSQL",
      "Spring Data JPA",
      "Azure Blob Storage",
      "GitHub Actions",
      "Azure Container Apps",
    ],
    context: [
      "Developed at Migun India Pvt. Ltd. as an AI-powered healthcare provider credentialing platform.",
      "Credentialing combines document handling, Primary Source Verification (PSV) and compliance decisions about whether a provider's credentials hold up.",
    ],
    myRole: [
      "Developed the platform using Java, Spring Boot, Spring AI and Azure OpenAI.",
      "Implemented the AI-assisted verification workflows, the persistence layer, document storage integration and deployment automation.",
    ],
    problem: [
      "Provider onboarding produces documents that must be processed and validated before a provider can be credentialed.",
      "Verification depends on external credentialing services — Primary Source Verification rather than self-reported data.",
      "Document validation and compliance decisions carry real consequences, so AI output needs a human checkpoint rather than the final word.",
    ],
    workflows: [
      { title: "Provider onboarding", body: "Capturing provider information and supporting documents." },
      { title: "Document processing", body: "AI-assisted processing of submitted documents with Spring AI and Azure OpenAI." },
      { title: "Primary Source Verification", body: "Verification workflows integrating external credentialing services." },
      { title: "Human-in-the-Loop review", body: "Reviewers validate documents and make compliance decisions." },
    ],
    contribution: [
      {
        area: "AI integration",
        points: [
          "Spring AI with Azure OpenAI for document processing inside a Java / Spring Boot application.",
          "AI-assisted verification workflows integrating external credentialing services.",
        ],
      },
      {
        area: "Review workflow",
        points: ["Human-in-the-Loop (HITL) review for document validation and compliance decisions."],
      },
      {
        area: "Persistence & documents",
        points: [
          "Persistence workflows with PostgreSQL and Spring Data JPA.",
          "Azure Blob Storage integration for document management.",
        ],
      },
      {
        area: "Delivery",
        points: ["Automated deployments with GitHub Actions to Azure Container Apps."],
      },
    ],
    flow: {
      caption: "Conceptual credentialing flow",
      nodes: [
        { label: "Provider onboarding", detail: "Details and documents" },
        { label: "Azure Blob Storage", detail: "Document management" },
        { label: "Spring Boot + Spring AI", detail: "Document processing" },
        { label: "Azure OpenAI", detail: "AI assistance" },
        { label: "External credentialing services", detail: "Primary Source Verification" },
        { label: "Human-in-the-Loop review", detail: "Validation and compliance decisions" },
        { label: "PostgreSQL", detail: "Spring Data JPA persistence" },
      ],
      note: "A conceptual sequence of the workflows described here, not a deployment diagram. Delivery: GitHub Actions → Azure Container Apps.",
    },
    constraints: [
      "Compliance-relevant decisions stay with people: AI assists verification, while HITL review validates documents and makes compliance calls.",
      "Verification depends on external credentialing services, so the workflow has to integrate sources it doesn't control.",
      "Provider documents need managed storage outside the database — handled through Azure Blob Storage.",
    ],
    outcomes: [
      "Provider onboarding, document processing and Primary Source Verification supported in one platform.",
      "AI-assisted verification workflows with a Human-in-the-Loop review step.",
      "Persistence on PostgreSQL with Spring Data JPA, and document management on Azure Blob Storage.",
      "Automated deployments through GitHub Actions to Azure Container Apps.",
    ],
    security: [
      "Compliance decisions are made by people. The AI step assists and never has the final word.",
      "Provider documents are kept in Azure Blob Storage, outside the application database.",
    ],
    challenges: [
      {
        challenge: "AI output is useful for processing documents but can't be trusted to decide compliance.",
        solution: "Human-in-the-Loop review sits between AI-assisted verification and the decision.",
      },
    ],
    deployment: ["Automated with GitHub Actions to Azure Container Apps."],
  },
  {
    slug: "agentshield-ai",
    category: "independent",
    short: "AgentShield AI",
    demo: "policy",
    status: {
      label: "Early version, not production-ready",
      body: "One workflow runs end to end with simulated payments. No real AI model is connected, and nothing is deployed.",
    },
    title: "AgentShield AI",
    kind: "A governance layer for AI agents",
    employer: "Independent project",
    role: "Designer and developer",
    period: "Dec 2026 – Present",
    overview: {
      problem:
        "An AI model can be talked into proposing almost anything. If the model's word is enough to move money or change data, a prompt injection becomes a transaction.",
      contribution:
        "Agents propose actions; deterministic policy, budgets and people decide whether they happen. Every tool call is checked by a Java kernel and an OPA policy, and both must allow it.",
    },
    stack: ["Java 25", "Spring Boot", "PostgreSQL", "OPA / Rego", "Keycloak", "Kafka", "React", "Lean 4", "TLA+", "Docker"],
    context: [
      "A self-directed project. It puts deterministic controls between an AI agent and anything the agent can affect.",
      "The working scenario is an agent that makes simulated payments. All tenants, users, vendors and amounts are synthetic.",
    ],
    myRole: ["Sole owner of the project: design, implementation, verification and documentation."],
    problem: [
      "User input, model output and tool output are all untrusted.",
      "An approval has to cover one exact action, once. Otherwise it can be replayed or altered after someone signs it.",
      "Tenants share a platform, but must never see or affect each other.",
    ],
    workflows: [
      { title: "Agent lifecycle", body: "Agents go live only after a security evaluation and review by someone other than their owner." },
      { title: "Double policy check", body: "A Java kernel and an OPA policy evaluate the same facts. A disagreement or a timeout is a denial." },
      { title: "Human approval", body: "Payments of $1,000 or more need approval by another person, and $10,000 or more needs two." },
      { title: "Emergency stop", body: "One action halts every agent in a tenant, including work that is already approved." },
      { title: "Audit trail", body: "Append-only and hash-chained, so changes to recorded events can be detected." },
      { title: "Agent gateway", body: "Backend support for models, knowledge retrieval and external MCP tools, tested against local stand-ins." },
    ],
    contribution: [
      { area: "Security kernel", points: ["Pure Java decision functions for authorization, approvals, budgets and lifecycle, with no dependencies."] },
      { area: "Platform", points: ["A Spring Boot modular monolith. Consuming an approval, charging a budget, acting and writing the audit record happen in one transaction."] },
      { area: "Isolation", points: ["PostgreSQL row-level security. The application role owns no tables and can't bypass the policies."] },
      { area: "Verification", points: ["Lean proofs about a model of the authorization logic, TLA+ model checking of the concurrent workflow, and shared test vectors run against both the Java and Rego implementations."] },
    ],
    flow: {
      caption: "One governed request",
      nodes: [
        { label: "Requester", detail: "Request with an idempotency key" },
        { label: "Input guardrail", detail: "Screens and redacts the input" },
        { label: "AI model proposes", detail: "Untrusted tool call (simulated model)" },
        { label: "Tool allowlist", detail: "Strict parameter schema" },
        { label: "Java kernel + OPA", detail: "Both must allow" },
        { label: "Human approval", detail: "When the amount requires it" },
        { label: "PostgreSQL transaction", detail: "Consume, charge, act and audit" },
      ],
      note: "Facts are read again under lock before the action runs, so a change made while waiting is honoured.",
    },
    constraints: [
      "A model can still propose a permitted action below the approval threshold that the user didn't intend. Limits reduce the damage; they don't prevent it.",
      "If the policy engine is down, all work stops. That is deliberate.",
      "The proofs cover a model of the logic. Agreement between the model and the code is tested, not proven.",
    ],
    security: [
      "Effective permission is the intersection of several sources, so an agent can't lend its rights to a user or borrow theirs.",
      "An approval is bound to the tenant, requester, agent, action, parameter hash, resource and policy version. Publishing a new policy voids outstanding approvals.",
      "Rejected input isn't stored, and output is redacted.",
      "Sign-in uses Keycloak with OIDC and PKCE.",
    ],
    challenges: [
      {
        challenge: "One bad policy edit or one kernel bug could grant access.",
        solution: "Two independent implementations must agree. It costs a network call and a second implementation.",
      },
      {
        challenge: "Holding database locks during a policy call would let a slow policy engine block the database.",
        solution: "Evaluate the policy outside the transaction, then re-read the facts under lock and start again if they changed.",
      },
    ],
    deployment: [
      "Runs locally with Docker Compose.",
      "Kubernetes and Terraform files exist but have not been deployed.",
    ],
    outcomes: [
      "A governed payment workflow that runs from request to audit record, verified by automated tests against real PostgreSQL and OPA.",
      "Concurrent resumes of one approved action produce exactly one payment in tests.",
      "An unreachable policy engine denies the request and moves no money.",
    ],
    planned: [
      "Connecting a real AI model, and evaluations graded by one",
      "Request tracing with OpenTelemetry, and log collection",
      "Browser testing of the newer console pages",
      "Redis, Temporal and Vault",
      "Building and deploying the container images",
    ],
    lessons: [
      "Never let a control depend on reading the model's text. The allowlist, policy and approval checks work even when the model is compromised.",
      "Keep modules in one deployable while they share a transaction. Splitting them would replace a guarantee with a protocol.",
    ],
  },
  {
    slug: "paynexa",
    category: "independent",
    short: "PayNexa",
    demo: "ledger",
    status: {
      label: "Sandbox only, production release blocked",
      body: "All 25 planned sandbox scenarios pass on synthetic data. Its own release review still blocks production use.",
    },
    title: "PayNexa",
    kind: "Payment orchestration and a double-entry ledger",
    employer: "Independent project",
    role: "Designer and developer",
    period: "Dec 2026 – Present",
    overview: {
      problem:
        "Payments fail in awkward ways: a provider succeeds but the reply is lost, a customer clicks twice, a message arrives again. Each one can become a duplicate charge or a ledger that doesn't balance.",
      contribution:
        "Idempotent payments, an append-only double-entry ledger, a transactional outbox, and explicit recovery for results that are genuinely unknown.",
    },
    stack: ["Java 25", "Spring Boot", "PostgreSQL", "Kafka", "Keycloak", "OPA / Rego", "React", "Prometheus", "Lean 4", "TLA+"],
    context: [
      "A self-directed sandbox platform with customer, merchant and operations portals.",
      "All money, customers and payment providers are synthetic. No real provider is contacted, and it holds no financial or compliance certification.",
    ],
    myRole: ["Sole owner of the project: design, implementation, verification and documentation."],
    problem: [
      "Repeating a request must never repeat its financial effect.",
      "A timeout doesn't say whether the provider took the money.",
      "Refunds, settlements and corrections need a second person, not just a second click.",
    ],
    workflows: [
      { title: "Payment orchestration", body: "Intent, authorization hold, capture, cancellation, expiry and recovery." },
      { title: "Ledger", body: "Balanced, immutable journals. A correction is a new journal, never an edit." },
      { title: "Refunds and settlement", body: "Maker-checker approval, capacity reservation, fee accounting and duplicate prevention." },
      { title: "Reconciliation", body: "Detects missing captures, provider mismatches and orphan effects." },
      { title: "Messaging", body: "Transactional outbox to Kafka, an idempotent inbox, and controlled dead-letter replay." },
      { title: "Operations assistant", body: "Read-only and tenant-filtered, with deterministic summaries." },
    ],
    contribution: [
      { area: "Financial core", points: ["One Spring Boot service owns account, payment, refund and ledger state, so local transactions remove cross-service consistency gaps."] },
      { area: "Idempotency", points: ["Tenant-scoped idempotency keys and unique business references, enforced by the database."] },
      { area: "Failure handling", points: ["A provider timeout becomes an UNKNOWN state that must be resolved before any further provider effect."] },
      { area: "Verification", points: ["Integration checks on native PostgreSQL, real Kafka outage and replay tests, and TLA+ models including refund recovery."] },
    ],
    flow: {
      caption: "Payment and ledger flow",
      nodes: [
        { label: "React portals", detail: "Customer · Merchant · Operations" },
        { label: "Keycloak", detail: "OIDC sign-in and roles" },
        { label: "Financial core API", detail: "Spring Boot, idempotency check" },
        { label: "Sandbox provider", detail: "Success, rejection or timeout" },
        { label: "PostgreSQL ledger", detail: "Balanced immutable journal + outbox" },
        { label: "Kafka", detail: "Journal events" },
        { label: "Inbox / audit projection", detail: "Duplicates ignored" },
      ],
      note: "The sandbox provider stands in for external payment providers, which are not integrated.",
    },
    constraints: [
      "Results describe a local sandbox with synthetic data. They say nothing about production capacity.",
      "Amounts are whole minor units, checked per currency. There is no floating-point money.",
    ],
    security: [
      "Browser sessions are held on the server with an HttpOnly cookie and CSRF tokens. Access tokens never reach the browser.",
      "High-value requests require recent multi-factor authentication and a short-lived authorization for that exact transaction.",
      "Makers can't approve their own refunds, settlements or corrections.",
      "Access across tenants is denied and audited.",
    ],
    challenges: [
      {
        challenge: "The provider succeeds, then the network times out.",
        solution: "Record UNKNOWN, check the provider using a stable reference, and only then capture. The effect is applied once.",
      },
      {
        challenge: "Kafka is unavailable when a journal is posted.",
        solution: "The event is written to an outbox in the same database transaction and relayed when the broker returns.",
      },
    ],
    deployment: [
      "Runs locally under a supervisor script.",
      "Docker Compose, Kubernetes and Terraform files are supplied but have not been validated in a deployment.",
    ],
    outcomes: [
      "1,000 identical concurrent requests produced one payment in the recorded sandbox test.",
      "Two withdrawals competing for the same balance: one succeeded and one was refused.",
      "A force-stopped application recovered a payment after restart with a single financial effect.",
      "All 25 planned sandbox scenario categories have recorded passing evidence.",
    ],
    planned: [
      "Integration with real payment providers",
      "Production session storage and TLS",
      "Staging security testing and an independent assessment",
      "Grafana dashboards and measured production capacity",
    ],
    lessons: [
      "\"Unknown\" is a real payment state. Treating a timeout as a failure is how customers get charged twice.",
      "Putting the constraint in the database protects the ledger even when application code is wrong.",
    ],
  },
];

export const professionalStudies = caseStudies.filter((c) => c.category === "professional");
export const independentStudies = caseStudies.filter((c) => c.category === "independent");

// The five projects Amar works on for UTIITSL. Only ESIC and ESIS have enough
// confirmed detail for a case study; the others state their domain and stop.
// To publish one, add a CaseStudy with the matching slug and set `slug` here.
export type EnterpriseProject = { id: string; name: string; domain: string; body: string; slug?: string; capabilities: string[] };

export const enterpriseProjects: EnterpriseProject[] = [
  { id: "esic", name: "ESIC", domain: "Healthcare analytics", slug: "esic", body: "Analytics and monitoring for beneficiaries, referrals, claims, payments and hospitals.", capabilities: ["Beneficiaries", "Referrals", "Claims", "Payments", "Disease analytics", "OPD and IPD", "Hospitals", "KPI filtering", "Role-based access"] },
  { id: "esis", name: "ESIS", domain: "Multi-state healthcare", slug: "esis", body: "One configurable codebase serving seven states.", capabilities: ["State configuration", "Environment properties", "Secure authentication", "Dynamic analytics", "Tomcat deployment"] },
  { id: "dipam", name: "DIPAM", domain: "Government finance", body: "Department of Investment and Public Asset Management. Implementation details aren't published here.", capabilities: [] },
  { id: "aiahl", name: "AIAHL", domain: "Business intelligence", body: "Enterprise business intelligence and analytics. Implementation details aren't published here.", capabilities: [] },
  { id: "cil", name: "CIL", domain: "Industrial analytics", body: "Enterprise industrial analytics. Implementation details aren't published here.", capabilities: [] },
];

// Positions are approximate state centres (longitude, latitude).
export const esisStates = [
  { id: "ka", name: "Karnataka", lon: 75.7, lat: 14.8 },
  { id: "ap", name: "Andhra Pradesh", lon: 79.7, lat: 15.9 },
  { id: "uk", name: "Uttarakhand", lon: 79.1, lat: 30.1 },
  { id: "mh", name: "Maharashtra", lon: 75.7, lat: 19.5 },
  { id: "cg", name: "Chhattisgarh", lon: 82.0, lat: 21.3 },
  { id: "kl", name: "Kerala", lon: 76.4, lat: 10.4 },
  { id: "wb", name: "West Bengal", lon: 87.9, lat: 23.6 },
] as const;

export function getCaseStudy(slug: string): CaseStudy | undefined {
  return caseStudies.find((c) => c.slug === slug);
}

// ---------------------------------------------------------------------------
// Independent projects (self-directed, public on GitHub — not employer work).
// Summaries are condensed from each repository's README; caveats the README
// states (demo data, phase status) are kept.
// ---------------------------------------------------------------------------

export type IndependentProject = {
  repo: string; // GitHub repository name
  title: string;
  domain: string;
  // Colour-standard category for the project's primary domain (lib/tones.ts).
  tone: "backend" | "frontend" | "data" | "security" | "ai" | "cloud" | "testing";
  summary: string;
  stack: string[];
  note?: string;
  featured?: boolean;
};

export const githubProfile = "https://github.com/Amarkr1998";
export const repoUrl = (repo: string) => `${githubProfile}/${repo}`;

export const independentProjects: IndependentProject[] = [
  {
    repo: "Meridian-Bank",
    title: "Meridian Bank",
    domain: "Fintech · Microservices",
    tone: "security",
    summary:
      "Digital banking and payments platform: Spring Boot microservices with a double-entry ledger, idempotent payment APIs, fraud/AML and maker-checker controls, a full audit trail, and React customer and operations portals.",
    stack: ["Java 21", "Spring Boot", "Kafka", "PostgreSQL", "Redis", "React", "TypeScript", "Kubernetes"],
    note: "Fictional demo bank — no real customer or payment data.",
    featured: true,
  },
  {
    repo: "DeployForge",
    title: "DeployForge",
    domain: "Platform engineering",
    tone: "cloud",
    summary:
      "AI-assisted internal developer platform for secure delivery: deployment orchestration, release approval, health-based automatic rollback, incident automation and release-risk assessment, with a React engineering dashboard.",
    stack: ["Java 21", "Spring Boot", "Kafka", "PostgreSQL", "Keycloak", "React", "Kubernetes", "Terraform"],
    featured: true,
  },
  {
    repo: "Agentguard",
    title: "AgentGuard",
    domain: "AI security",
    tone: "ai",
    summary:
      "Security and governance control plane for autonomous AI agents: identity-aware authorization, policy enforcement, runtime risk evaluation, human approval and quarantine, a security graph, and Azure AI-assisted incident investigation.",
    stack: ["Java 21", "Spring Boot", "Keycloak", "Kafka", "PostgreSQL", "Neo4j", "Azure OpenAI", "React"],
    featured: true,
  },
  {
    repo: "Agastyai",
    title: "Agastya AI",
    domain: "AI · RAG",
    tone: "ai",
    summary:
      "Multi-tenant document Q&A over policies and SOPs with page-level citations. If retrieval finds nothing relevant, the model is never called — it answers “not found” instead of guessing.",
    stack: ["Spring Boot", "Spring AI", "PostgreSQL", "pgvector", "Ollama / OpenAI"],
  },
  {
    repo: "IntelliMail",
    title: "IntelliMail",
    domain: "AI · Productivity",
    tone: "ai",
    summary:
      "Writes, rewrites, summarises and translates email with Azure OpenAI via Spring AI — delivered as a REST API, a React app and a Chrome extension inside Gmail.",
    stack: ["Spring Boot", "Spring AI", "Azure OpenAI", "PostgreSQL", "React", "Chrome Extension"],
  },
  {
    repo: "HealthSync360",
    title: "HealthSync360",
    domain: "Full stack · Wellness",
    tone: "frontend",
    summary:
      "Wellness-technology platform: a Spring Boot REST API with JWT and Redis-backed refresh tokens, plus a React storefront, customer portal and admin console.",
    stack: ["Spring Boot", "Spring Security", "MySQL", "Redis", "React", "TypeScript"],
  },
  {
    repo: "FitTrack",
    title: "FitTrack",
    domain: "Microservices · AI",
    tone: "backend",
    summary:
      "Fitness platform on Spring Cloud microservices — Eureka, API gateway and config server — with RabbitMQ workout events and an Azure OpenAI coaching service.",
    stack: ["Spring Cloud", "Keycloak", "RabbitMQ", "PostgreSQL", "MySQL", "React"],
  },
  {
    repo: "FoodLoop",
    title: "FoodLoop",
    domain: "AI · Geospatial",
    tone: "data",
    summary:
      "Hyperlocal surplus-food redistribution platform designed around AI-assisted donor–receiver matching on an event-driven, geospatial, multi-tenant architecture.",
    stack: ["Spring Boot", "Next.js", "PostGIS", "Kafka", "RabbitMQ", "Keycloak"],
    note: "In development — Phase 1, platform foundation.",
  },
  {
    repo: "AI-COMPANION",
    title: "AI Companion",
    domain: "AI · Desktop",
    tone: "frontend",
    summary:
      "Desktop AI assistant that lives on screen as an animated floating cat: chat, coding help, opt-in screen understanding, voice, memory and reminders.",
    stack: ["Spring Boot", "React", "Electron", "PostgreSQL", "Redis"],
  },
  {
    repo: "Customer-churn-ai",
    title: "Customer Churn AI",
    domain: "Machine learning",
    tone: "data",
    summary:
      "End-to-end ML platform for churn and lifetime-value prediction, segmentation and anomaly detection, with SHAP explanations, a FastAPI service and a Streamlit dashboard.",
    stack: ["Python", "XGBoost", "LightGBM", "SHAP", "FastAPI", "MLflow"],
    note: "Trained on a synthetic demo dataset.",
  },
  {
    repo: "Merger-Agent-",
    title: "Excel Merge Agent",
    domain: "AI agent",
    tone: "ai",
    summary:
      "AutoGen agent on Azure OpenAI that inspects two Excel files, finds the join key, scores its confidence and writes a merge report — with a manual override.",
    stack: ["Python", "AutoGen", "Azure OpenAI", "Streamlit"],
  },
];

// Which independent projects use a skill, as stated in each one's README:
// GitHub repository names, or case-study slugs for AgentShield AI and PayNexa.
// Keyed by the skill names in `skillGroups`. Kept apart from `evidence`,
// which is professional work only.
export const skillRepos: Record<string, string[]> = {
  "Java 17/21": ["agentshield-ai", "paynexa", "Meridian-Bank", "DeployForge", "Agentguard", "Agastyai", "IntelliMail", "HealthSync360", "FitTrack", "FoodLoop", "AI-COMPANION"],
  "Spring Boot": ["agentshield-ai", "paynexa", "Meridian-Bank", "DeployForge", "Agentguard", "Agastyai", "IntelliMail", "HealthSync360", "FitTrack", "FoodLoop", "AI-COMPANION"],
  "REST APIs": ["HealthSync360", "IntelliMail"],
  "Spring Data JPA": ["Meridian-Bank", "HealthSync360", "IntelliMail"],
  Hibernate: ["Meridian-Bank", "HealthSync360"],
  "Spring Cloud": ["FitTrack"],
  Python: ["Customer-churn-ai", "Merger-Agent-"],
  Microservices: ["Meridian-Bank", "FitTrack"],
  "API Gateway": ["Meridian-Bank", "FitTrack"],
  "Service Discovery": ["FitTrack"],
  "Event-Driven Architecture": ["Meridian-Bank", "FoodLoop"],
  "React.js": ["agentshield-ai", "paynexa", "Meridian-Bank", "DeployForge", "Agentguard", "IntelliMail", "HealthSync360", "FitTrack", "AI-COMPANION"],
  MySQL: ["HealthSync360", "FitTrack"],
  PostgreSQL: ["agentshield-ai", "paynexa", "Meridian-Bank", "DeployForge", "Agentguard", "Agastyai", "IntelliMail", "FitTrack", "FoodLoop", "AI-COMPANION"],
  Redis: ["Meridian-Bank", "DeployForge", "HealthSync360", "AI-COMPANION"],
  "Spring Security": ["Meridian-Bank", "HealthSync360", "IntelliMail"],
  "OAuth2 / JWT": ["Agentguard", "HealthSync360", "IntelliMail"],
  Keycloak: ["agentshield-ai", "paynexa", "DeployForge", "Agentguard", "FitTrack", "FoodLoop"],
  RBAC: ["Meridian-Bank", "Agentguard"],
  Kafka: ["agentshield-ai", "paynexa", "Meridian-Bank", "DeployForge", "Agentguard", "FoodLoop"],
  RabbitMQ: ["FitTrack", "FoodLoop"],
  "Spring AI": ["IntelliMail", "Agastyai"],
  "Azure OpenAI": ["IntelliMail", "FitTrack", "Agentguard", "AI-COMPANION", "Merger-Agent-"],
  "Human-in-the-Loop workflows": ["agentshield-ai", "Agentguard"],
  RAG: ["Agastyai", "AI-COMPANION"],
  "AI Agents": ["Merger-Agent-"],
  Docker: ["agentshield-ai", "paynexa", "Meridian-Bank", "DeployForge", "Agastyai", "IntelliMail", "HealthSync360", "FoodLoop", "AI-COMPANION"],
  "GitHub Actions": ["HealthSync360", "AI-COMPANION"],
  Kubernetes: ["Meridian-Bank", "DeployForge"],
  "JUnit 5": ["Meridian-Bank"],
  Mockito: ["Meridian-Bank"],
  TypeScript: ["Meridian-Bank", "HealthSync360"],
  "Next.js": ["FoodLoop"],
  pgvector: ["Agastyai"],
  OIDC: ["agentshield-ai", "paynexa"],
  "OPA policy as code": ["agentshield-ai", "paynexa"],
  "AI guardrails": ["agentshield-ai"],
  MCP: ["agentshield-ai"],
  "LLM tool calling": ["agentshield-ai"],
  "AI evaluation": ["agentshield-ai"],
  Terraform: ["DeployForge"],
  Prometheus: ["paynexa"],
  Testcontainers: ["agentshield-ai"],
};

export const projectTitle = (id: string) =>
  independentProjects.find((p) => p.repo === id)?.title ?? caseStudies.find((c) => c.slug === id)?.title ?? id;

// ---------------------------------------------------------------------------
// Expertise
// ---------------------------------------------------------------------------

// Where a skill appears in the resume's professional experience. Skills with
// no evidence key are listed in the resume's skills section only.
export type Evidence = "esic" | "migun" | "credassist";

export const evidenceLabels: Record<Evidence, string> = {
  esic: "Calance",
  migun: "Migun apps",
  credassist: "CredAssist360",
};

// Context for each body of work, used by the stack map's hubs and panel.
export const evidenceDetails: Record<Evidence, { title: string; context: string; href: string }> = {
  esic: { title: "Calance projects", context: "Calance Software · Client UTIITSL · 2026 – present", href: "/#work" },
  migun: { title: "Migun applications", context: "Migun India · healthcare & customer management · 2024 – 2026", href: "/#experience" },
  credassist: { title: "CredAssist360", context: "Migun India · AI-powered provider credentialing", href: "/work/credassist360" },
};

export type Skill = { name: string; evidence?: Evidence[] };
export type SkillGroup = { id: string; title: string; skills: Skill[] };

export const skillGroups: SkillGroup[] = [
  {
    id: "backend",
    title: "Java & backend",
    skills: [
      { name: "Java 17/21", evidence: ["esic", "migun", "credassist"] },
      { name: "Spring Boot", evidence: ["esic", "migun", "credassist"] },
      { name: "REST APIs", evidence: ["esic", "migun"] },
      { name: "Spring Data JPA", evidence: ["migun", "credassist"] },
      { name: "Hibernate", evidence: ["migun"] },
      { name: "Spring MVC" },
      { name: "Spring Cloud" },
      { name: "Python" },
      { name: "Microservices" },
      { name: "API Gateway" },
      { name: "Service Discovery" },
      { name: "Event-Driven Architecture" },
      { name: "Distributed Systems" },
    ],
  },
  {
    id: "frontend",
    title: "Frontend",
    skills: [
      { name: "React.js", evidence: ["esic", "migun"] },
      { name: "Next.js" },
      { name: "TypeScript" },
      { name: "JavaScript" },
      { name: "HTML5" },
      { name: "CSS3" },
    ],
  },
  {
    id: "data",
    title: "Databases & caching",
    skills: [
      { name: "SQL", evidence: ["esic"] },
      { name: "MySQL", evidence: ["esic", "migun"] },
      { name: "PostgreSQL", evidence: ["credassist"] },
      { name: "Redis" },
      { name: "pgvector" },
    ],
  },
  {
    id: "security",
    title: "Security & messaging",
    skills: [
      { name: "Spring Security", evidence: ["migun"] },
      { name: "OAuth2 / JWT", evidence: ["migun"] },
      { name: "Keycloak", evidence: ["migun"] },
      { name: "RBAC", evidence: ["esic", "migun"] },
      { name: "OTP authentication", evidence: ["esic"] },
      { name: "Audit logging", evidence: ["esic"] },
      { name: "Rate limiting", evidence: ["esic"] },
      { name: "OIDC" },
      { name: "OPA policy as code" },
      { name: "OWASP" },
      { name: "Kafka" },
      { name: "RabbitMQ" },
    ],
  },
  {
    id: "ai",
    title: "AI engineering",
    skills: [
      { name: "Spring AI", evidence: ["credassist"] },
      { name: "Azure OpenAI", evidence: ["credassist"] },
      { name: "Human-in-the-Loop workflows", evidence: ["credassist"] },
      { name: "LangGraph" },
      { name: "RAG" },
      { name: "LLM Orchestration" },
      { name: "AI Agents" },
      { name: "MCP" },
      { name: "LLM tool calling" },
      { name: "AI guardrails" },
      { name: "AI evaluation" },
      { name: "Prompt engineering" },
      { name: "Embeddings" },
    ],
  },
  {
    id: "cloud",
    title: "Cloud & delivery",
    skills: [
      { name: "Apache Tomcat", evidence: ["esic"] },
      { name: "Docker", evidence: ["migun"] },
      { name: "GitHub Actions", evidence: ["credassist"] },
      { name: "Azure Container Apps", evidence: ["credassist"] },
      { name: "Azure Blob Storage", evidence: ["credassist"] },
      { name: "Kubernetes" },
      { name: "Terraform" },
      { name: "CI/CD" },
      { name: "AWS" },
      { name: "Azure" },
    ],
  },
  {
    id: "testing",
    title: "Testing & observability",
    skills: [
      { name: "JUnit 5", evidence: ["migun"] },
      { name: "Mockito", evidence: ["migun"] },
      { name: "Integration Testing" },
      { name: "Testcontainers" },
      { name: "Playwright" },
      { name: "OpenTelemetry" },
      { name: "Prometheus" },
      { name: "Grafana" },
      { name: "Loki" },
      { name: "Azure Monitor" },
      { name: "AWS CloudWatch" },
    ],
  },
];

export const tools = [
  "Git",
  "GitHub",
  "Maven",
  "Postman",
  "IntelliJ IDEA",
  "VS Code",
  "GitHub Copilot",
  "Claude Code",
  "Cursor",
] as const;

// ---------------------------------------------------------------------------
// About, education, certification
// ---------------------------------------------------------------------------

export const about = {
  lead: "I work where enterprise software gets specific: the API contract a dashboard depends on, the SQL that decides whether a settlement figure is right, the access rule that keeps a booking workflow safe.",
  paragraphs: [
    "Most of my professional work has been in healthcare. At Calance I work on five projects for UTIITSL. On ESIC and ESIS I build dashboard services and reporting APIs over beneficiaries, referrals, claims, payments and hospital activity. At Migun India I built customer-management and healthcare applications — inquiries, consultant appointments, therapy bookings — with Spring Security, OAuth2/JWT and Keycloak handling access.",
    "My AI work is practical rather than speculative. On CredAssist360 I used Spring AI and Azure OpenAI inside a Java application to support provider onboarding, document processing and Primary Source Verification, and kept people in the loop for validation and compliance decisions.",
  ],
  focus: [
    { title: "Enterprise applications", body: "Java and Spring Boot services with React.js front ends." },
    { title: "Healthcare domain", body: "Claims, referrals, hospital analytics, bookings and credentialing." },
    { title: "APIs & data workflows", body: "REST APIs, JPA/Hibernate and reporting SQL on MySQL and PostgreSQL." },
    { title: "Practical AI integration", body: "Spring AI and Azure OpenAI with human review built in." },
  ],
} as const;

export const education = {
  institution: "RCC Institute of Information Technology",
  degree: "Bachelor of Technology in Information Technology",
  university: "MAKAUT",
  period: "2019 – 2023",
  cgpa: "9.02",
} as const;

export const certification = {
  name: "Microsoft Certified: Azure AI Apps and Agents Developer Associate",
  issuer: "Microsoft",
  issued: "Aug 2026",
  url: "https://learn.microsoft.com/en-us/users/amarkumar-7087/credentials/1900adc283b321b5",
} as const;

// Every credential, most recent evidence first. `url` only where an official
// verification page exists.
export const credentials: { name: string; issuer: string; issued?: string; url?: string }[] = [
  certification,
  { name: "McKinsey.org Forward Program", issuer: "McKinsey.org" },
];

export const contact = {
  headline: "Let’s discuss your next engineering challenge.",
  body: "Whether it's a Java backend, a reporting-heavy dashboard or an AI-assisted workflow, email is the quickest way to reach me.",
} as const;

// ---------------------------------------------------------------------------
// Navigation & assistant
// ---------------------------------------------------------------------------

export const navSections = [
  { id: "approach", label: "Approach" },
  { id: "work", label: "Work" },
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "stack", label: "Technology" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
] as const;

export const suggestedQuestions = [
  "What is Amar’s Java experience?",
  "Explain his ESIC project.",
  "What is AgentShield AI?",
  "Explain PayNexa architecture.",
] as const;

// ---------------------------------------------------------------------------
// Technology map: experience tiers instead of invented percentages
// ---------------------------------------------------------------------------

export type Tier = "professional" | "personal" | "listed";

export const TIERS: Record<Tier, string> = {
  professional: "Professional experience",
  personal: "Independent project experience",
  listed: "On the skills list, not yet shown in a project here",
};

export const skillTier = (s: Skill): Tier => (s.evidence?.length ? "professional" : skillRepos[s.name]?.length ? "personal" : "listed");

/** Link for an independent project: its case study, else its repository. */
export const workLink = (id: string) => (caseStudies.some((c) => c.slug === id) ? `/work/${id}` : repoUrl(id));

export const skillNotes: Record<string, string> = {
  "Java 17/21": "The main language across client work, employer work and independent projects.",
  "Spring Boot": "Services and REST APIs behind dashboards, booking workflows and credentialing.",
  "REST APIs": "Contracts between backend services and React.js dashboards.",
  "Spring Data JPA": "Persistence for booking and credentialing workflows.",
  "React.js": "Dashboards at Calance and customer-facing applications at Migun India.",
  SQL: "Reporting queries for admissions, claims, settlements, approved amounts and deductions.",
  MySQL: "The database behind the healthcare dashboards.",
  PostgreSQL: "Persistence for CredAssist360, and the ledger and isolation layers in independent projects.",
  "Spring Security": "Authentication and role-based access in Migun India applications.",
  Keycloak: "Identity provider for role-based access.",
  "Spring AI": "Document processing inside a Java application, with human review after it.",
  "Azure OpenAI": "The model behind CredAssist360's AI-assisted steps.",
  "Human-in-the-Loop workflows": "Reviewers validate documents and make compliance decisions.",
  RAG: "Document question answering with page-level citations in Agastya AI.",
  MCP: "A gateway for external tools in AgentShield AI, tested against local stand-ins.",
  "Apache Tomcat": "WAR deployments through DEV, UAT and PROD.",
  Kafka: "Outbox relay and event consumers in independent projects.",
  pgvector: "Vector search in PostgreSQL for retrieval.",
};
