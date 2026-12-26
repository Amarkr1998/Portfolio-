# Ask Amar AI

An agent: it searches the portfolio, calls tools when that isn't enough, shows each step and answers
with sources.

1. **Limits.** Request shape and size are checked, then 30 requests per client per window and a
   daily cap on model calls.
2. **Screening.** Prompt injection, salary and notice-period questions get a fixed reply. No model
   is called.
3. **First search.** `lib/knowledge.ts` splits `data/portfolio.ts` into passages and ranks them with
   BM25, in memory. Most questions are answered from this in one model call.
4. **Agent loop.** `lib/agent.ts` lets the model call tools and read the results, for up to 4 model
   calls and 8 tool calls per question.
5. **Output check.** Text and drafts are checked before they reach the visitor.
6. **Fallback.** If the model is unavailable or over its daily limit, the best passages are quoted
   and labelled as such.

## Tools

Defined in `lib/agent-tools.ts`. None can write data, send anything or reach another system.

| Tool | What it does |
| --- | --- |
| `search_portfolio` | Searches again with other words |
| `read_case_study` | Reads one case study in full |
| `check_skills` | Looks skills up in the skills list and shows where each was used |
| `open_page` | Opens a page of this site, once per answer. Outside links become a button |
| `set_display` | Changes theme or view mode |
| `draft_message` | Shows an editable email draft. The visitor opens and sends it |

Whether Amar has a skill is decided by a lookup (`lib/skill-match.ts`), never by the model. Arguments
come from the model, so unknown pages, projects and modes are refused. Opening a page and changing
the display can be undone in the panel.

To add a tool, add its definition to `TOOLS`, a case to `runTool`, a label to `RUNNING`, and a case to
the evaluation set.

## Protocol

`POST /api/ai/chat` answers with one JSON event per line. The types are in `lib/agent-types.ts`. The
panel is `components/AIAssistant.tsx` and `components/assistant/`.

Logs record the outcome, the tools used and the number of model calls, never the question or answer.
Guardrails lower the risk of a wrong or manipulated answer. They don't remove it, so answers are
labelled as AI-generated.

## Evaluation

`evals/dataset.json` has 26 questions covering facts, unknowns, private topics, prompt injection and
agent tasks, including a job description with a planted instruction.

- `npm test` checks retrieval, screening, tools and the loop with a scripted model. No cost.
- `npm run eval:live` asks a running server and checks the answers. Results go to
  `evals/last-run.json`, which isn't committed.

Last recorded live run, 26 December 2026: 26 of 26 passed, median
2.0 s, slowest 3.8 s. That is one run of a small set, not a guarantee.

## Choices

- **No agent framework.** The loop is about 200 lines and has no dependency.
- **No voice input.** Browser speech recognition can send audio to the browser's maker, and the
  site blocks the microphone. Reading answers aloud uses the visitor's own browser.
- **No Java backend.** A Spring AI and pgvector service would need hosting and a database for
  passages that fit in memory. If the content grows, put it behind the same endpoint.
- **No evaluation library.** DeepEval and Ragas need Python. Promptfoo would fit, but a short script
  covers 26 cases.

## Cost control

A question uses 1 to 4 model calls. `AI_DAILY_REQUEST_LIMIT` (default 500) counts calls, and like the
rate limit it is per server instance. Vercel can run several. For a hard limit, set a budget or quota
in Azure, or use a shared store.
