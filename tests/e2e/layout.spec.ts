import { expect, test } from "@playwright/test";
import { PAGES } from "./pages";

// The header is fixed, so its overflow doesn't widen the page.
test("the header fits at every width", async ({ page }) => {
  await page.goto("/recruiter");
  for (const width of [320, 390, 640, 768, 1024, 1279, 1280, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    const out = await page.locator("header nav :is(a, button, select)").evaluateAll((els) =>
      els.filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.right > window.innerWidth || r.left < 0); }).map((e) => e.textContent));
    expect(out, `${width}px`).toEqual([]);
  }
});

for (const path of PAGES) {
  test(`${path} loads cleanly and fits the screen`, async ({ page }) => {
    const problems: string[] = [];
    page.on("pageerror", (e) => problems.push(e.message));
    page.on("console", (m) => m.type() === "error" && problems.push(m.text()));
    await page.addInitScript(() => sessionStorage.setItem("intro-seen", "1"));
    await page.goto(path);
    await expect(page.locator("h1")).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    expect(problems).toEqual([]);
  });
}
