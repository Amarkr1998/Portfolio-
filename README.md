# Amar Kumar: portfolio

The portfolio site of Amar Kumar, AI Java Full Stack Developer. Next.js 16, React 19, TypeScript,
Tailwind CSS 4 and Three.js, with a server-side assistant backed by Azure OpenAI.

All professional content is in [`data/portfolio.ts`](data/portfolio.ts). The pages, Recruiter page,
structured data, terminal and assistant read from it, so change facts there and nowhere else.
Don't add metrics, client screens or claims that aren't in the resume or project documentation.

## Run it

```bash
npm install
cp .env.example .env.local   # optional: only the live assistant needs it
npm run dev                  # http://localhost:3005
```

| Command | What it does |
| --- | --- |
| `npm run build` / `npm start` | Production build and server |
| `npm run lint` / `npm run typecheck` | ESLint / TypeScript |
| `npm test` | Unit tests: content rules, retrieval, guardrails, demo logic |
| `npm run test:e2e` | Browser tests, including accessibility on every page. Needs a build first |
| `npm run stills -- http://localhost:3005` | Recaptures the 3D stills in `public/world`. Needs the site running |
| `npm run eval:live -- http://localhost:3005` | Scores the running assistant. Makes about 35 paid model calls |

The browser tests use installed Chrome locally and Playwright's Chromium in CI.

## Pages

| Route | Contents |
| --- | --- |
| `/` | Hero, approach to enterprise AI, client work, independent projects, experience, technology, about, terminal, contact |
| `/work/[slug]` | Case studies: `esic`, `esis`, `credassist360`, `agentshield-ai`, `paynexa` |
| `/architecture` | Reference architecture: follow a request, take a component down |
| `/lab` | Eight AI agent patterns, step by step, and a guardrail tester |
| `/recruiter` | One-page summary |
| `/hi` | Summary in Hindi |
| `/api/ai/chat` | Assistant endpoint |

`/work/esic-esis` redirects to `/work/esic`.

## View modes

The mode is remembered, and switching keeps the visitor's place on the page.

| Mode | Difference |
| --- | --- |
| Cinematic | Everything, including 3D. The opening sequence plays once a session on larger screens and can be skipped |
| Recruiter | Summary, resume and contact first. No 3D |
| Engineering | 3D, plus design problems and decisions |
| Lite | No 3D or motion |

Below 1024 px the site uses a phone layout: a dock for the main sections and the assistant, and rows of
cards to swipe through.

Reduced-motion visitors never get the opening sequence, and the 3D stands still until they turn it on. Without WebGL, the 3D views give way to
the buttons and lists that sit beside them.

## What is real and what is simulated

| Feature | Status |
| --- | --- |
| Site, modes, search, terminal, contact form, resume, offline page | Working. The form opens a prefilled email and stores nothing |
| Assistant | A working agent with Azure credentials. Without them it quotes the portfolio. It drafts emails but can't send them |
| GitHub "last updated" dates | Live, refreshed daily, hidden if GitHub is unavailable |
| ESIC, ESIS, AgentShield and PayNexa demos | Simulations in the browser on invented data |
| AI lab | Scripted. No model is called |
| Architecture explorer | A reference design, not a client's system |
| DIPAM, AIAHL and CIL | Named only. No details are published |
| Java, Spring AI and pgvector backend | Not built. See [docs/ASSISTANT.md](docs/ASSISTANT.md) |
| Blog, GitHub contribution graph, analytics | Not built |

## Android app

`android/` is a small app that shows the live site, so site updates reach it without a new release. The signed file is `public/app/AmarKumar-Portfolio.apk`, offered in the Contact section.

To release a new version, raise `VERSION_CODE` in `android/build.sh`, run it (the variables it needs are listed at the top) and replace that file. Sign with the same key every time. The key is not in this repository and must never be added.

## More

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): how the code fits together, 3D and performance
- [docs/ASSISTANT.md](docs/ASSISTANT.md): retrieval, guardrails, evaluation, costs
- [docs/OPERATIONS.md](docs/OPERATIONS.md): deployment, rollback, security, CI
