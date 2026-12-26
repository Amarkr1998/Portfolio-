# Operations

## Deploy

The site deploys to Vercel without extra configuration. For the assistant, set the variables listed
in `.env.example` under Project Settings, Environment Variables. They are only read on the server.

The canonical URL comes from `VERCEL_PROJECT_PRODUCTION_URL`. The fallback is in `lib/site.ts`.

## Roll back

In Vercel, open Deployments, choose the last good one and select Promote to Production.

## Security

Headers are set in `next.config.ts`: content security policy, HSTS, no framing, no MIME sniffing,
and a restricted permissions policy. The policy allows inline scripts, because static pages can't
use per-request nonces. The site never renders visitor or model text as HTML.

The terminal looks commands up in a fixed list and runs nothing.

## CI

| Workflow | Checks |
| --- | --- |
| `ci.yml` | Lint, types, unit tests, dependency audit, build, browser tests |
| `codeql.yml` | Static security analysis, on each change and weekly |
| `dependabot.yml` | Dependency updates |

Load testing and dynamic scanning (k6, OWASP ZAP) aren't set up. Only run them against a
deployment you own, with the assistant's credentials removed.
