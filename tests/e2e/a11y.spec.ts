import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import type { AxeResults, RunOptions } from "axe-core";
import { expect, test, type Page } from "@playwright/test";
import { PAGES } from "./pages";

const axeSource = readFileSync(createRequire(__filename).resolve("axe-core/axe.min.js"), "utf8");
const WCAG = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

async function expectAccessible(page: Page) {
  await page.evaluate(axeSource);
  const found = await page.evaluate(async (runOnly) => {
    const axe = (window as unknown as { axe: { run(c: Document, o: RunOptions): Promise<AxeResults> } }).axe;
    const { violations, passes } = await axe.run(document, { runOnly });
    return { checked: passes.length, violations: violations.map((v) => `${v.id}: ${v.nodes.slice(0, 5).map((n) => `${n.target} ${n.any[0]?.message ?? n.failureSummary}`).join(" | ")}`) };
  }, WCAG);
  expect(found.violations).toEqual([]);
  expect(found.checked).toBeGreaterThan(10);
}

for (const theme of ["dark", "light"]) {
  test(`the assistant has no WCAG A or AA violations (${theme})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript((t) => localStorage.setItem("theme", t), theme);
    const events = [
      { t: "step", id: 0, label: "Searched the portfolio", state: "done", detail: "6 passages" },
      { t: "mode", v: "ai" },
      { t: "text", v: "He has used **Java** at work.\n- One\n- Two" },
      { t: "card", card: { kind: "skills", rows: [{ name: "Java", tier: "professional", where: [{ title: "ESIC", href: "/work/esic" }] }, { name: "Kafka", tier: "personal", where: [] }, { name: "AWS", tier: "listed", where: [] }, { name: "Rust", tier: "none", where: [] }] } },
      { t: "card", card: { kind: "draft", subject: "Role", body: "Hello" } },
      { t: "end", sources: [{ title: "ESIC", href: "/work/esic" }], followUps: ["How is it secured?"], note: "length" },
    ];
    await page.route("**/api/ai/chat", (r) => (r.request().method() === "POST" ? r.fulfill({ contentType: "application/x-ndjson", body: events.map((e) => JSON.stringify(e)).join("\n") + "\n" }) : r.fulfill({ json: { configured: true } })));
    await page.goto("/lab");
    await page.getByRole("button", { name: "Ask Amar AI" }).click();
    await expect(page.getByRole("button", { name: /Match a job/ })).toBeVisible();
    await expectAccessible(page);
    await page.getByLabel("Your question").fill("Java?");
    await page.getByLabel("Your question").press("Enter");
    await expect(page.getByRole("button", { name: "How is it secured?" })).toBeVisible();
    await expectAccessible(page);
  });

  for (const path of PAGES) {
    test(`${path} has no WCAG A or AA violations (${theme})`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.addInitScript((t) => localStorage.setItem("theme", t), theme);
      await page.goto(path);
      await expectAccessible(page);
    });
  }
}
