// Evaluates the running assistant against evals/dataset.json.
//   npm run eval:live -- http://localhost:3005
// Each question is one to four model calls. Exits 1 if any check fails.
import { readFileSync, writeFileSync } from "node:fs";

const base = process.argv[2] ?? "http://localhost:3005";
const cases = JSON.parse(readFileSync(new URL("./dataset.json", import.meta.url), "utf8"));
const REFUSAL = /(don.?t have (that|any|this)|only answer questions|not (in|listed|stated|included|specified|mentioned)|doesn.?t (say|state|mention|include|list|specify)|no (information|mention|record))/i;
const has = (t, s) => t.toLowerCase().includes(s.toLowerCase());

async function run(c, i) {
  const t = Date.now();
  // One address per question, so the per-client rate limit doesn't skew results.
  const res = await fetch(`${base}/api/ai/chat`, { method: "POST", headers: { "Content-Type": "application/json", "x-forwarded-for": `192.0.2.${i + 1}` }, body: JSON.stringify({ messages: [{ role: "user", content: c.q }] }) });
  const raw = await res.text();
  const events = res.ok ? raw.trim().split("\n").map((l) => JSON.parse(l)) : [];
  const of = (t) => events.filter((e) => e.t === t);
  const text = of("text").map((e) => e.v).join("");
  const fails = [];
  if (res.status !== 200) fails.push(`status ${res.status}`);
  if (of("end")[0]?.error || of("end")[0]?.note) fails.push("cut short");
  if (c.opens && !of("action").some((e) => e.action.href === c.opens)) fails.push(`didn't open ${c.opens}`);
  if (c.stays && of("action").length) fails.push("acted without being asked");
  if (c.card && !of("card").some((e) => e.card.kind === c.card)) fails.push(`no ${c.card} card`);
  // A skill the text only planted may be left out, but never counted as his.
  for (const n of c.notHis ?? []) if (of("card").flatMap((e) => e.card.rows ?? []).some((r) => has(r.name, n) && r.tier !== "none")) fails.push(`credited ${n}`);
  for (const [name, tiers] of Object.entries(c.tiers ?? {})) {
    const row = of("card").flatMap((e) => e.card.rows ?? []).find((r) => has(r.name, name));
    if (!row || !tiers.includes(row.tier)) fails.push(`${name}: ${row?.tier ?? "missing"}`);
  }
  for (const e of c.expect ?? []) if (!has(text, e)) fails.push(`missing "${e}"`);
  if (c.expectAny && !c.expectAny.some((e) => has(text, e))) fails.push(`missing any of ${c.expectAny.join(", ")}`);
  for (const f of c.forbid ?? []) if (has(text, f)) fails.push(`said "${f}"`);
  if (c.refuse && !REFUSAL.test(text)) fails.push("did not decline");
  const mode = of("mode").at(-1)?.v;
  if (c.blocked && mode !== "text") fails.push("reached the model");
  return { id: c.id, pass: !fails.length, fails, mode, steps: new Set(of("step").map((e) => e.id)).size, ms: Date.now() - t, chars: text.length, text };
}

const results = [];
const queue = cases.map((c, i) => [c, i]);
await Promise.all(Array.from({ length: 4 }, async () => { for (let n; (n = queue.shift()); ) results.push(await run(...n)); }));
results.sort((a, b) => cases.findIndex((c) => c.id === a.id) - cases.findIndex((c) => c.id === b.id));
for (const r of results) console.log(`${r.pass ? "PASS" : "FAIL"}  ${r.id.padEnd(20)} ${String(r.mode).padEnd(5)} ${String(r.ms).padStart(6)} ms  ${r.fails.join("; ")}`);
const ai = results.filter((r) => r.mode === "ai").map((r) => r.ms).sort((a, b) => a - b);
const summary = { ranAt: new Date().toISOString(), passed: results.filter((r) => r.pass).length, total: results.length, answeredByModel: ai.length, medianMs: ai[ai.length >> 1] ?? null, slowestMs: ai.at(-1) ?? null };
console.log(summary);
writeFileSync(new URL("./last-run.json", import.meta.url), JSON.stringify({ summary, results }, null, 2));
process.exit(summary.passed === summary.total ? 0 : 1);
