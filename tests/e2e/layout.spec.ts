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

test("nothing is wider than the smallest phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  for (const path of PAGES) {
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBeLessThanOrEqual(320);
  }
});

test("phones: the dock moves around the page and opens the assistant", async ({ page, isMobile }) => {
  test.skip(!isMobile, "desktop has the header links");
  await page.goto("/lab");
  const dock = page.getByRole("navigation", { name: "Quick links" });
  await dock.getByRole("link", { name: "Career" }).click();
  await expect(page).toHaveURL(/#experience$/);
  await expect(dock.getByRole("link", { name: "Career" })).toHaveAttribute("aria-current", "location");
  await dock.getByRole("button", { name: "Ask Amar AI" }).click();
  const panel = page.getByRole("dialog", { name: "Ask Amar AI" });
  // Opening it doesn't raise the keyboard.
  await expect(panel).toBeFocused();
  await panel.getByRole("button", { name: "Close Ask Amar AI" }).click();
  await expect(dock.getByRole("button", { name: "Ask Amar AI" })).toBeFocused();
});

test("phones: swiping the steps builds the system", async ({ page, isMobile }) => {
  test.skip(!isMobile, "desktop scrolls through them");
  await page.goto("/");
  const dots = page.getByRole("group", { name: "Layers" });
  for (const [name, n] of [["AI", 3], ["Delivery", 5], ["Data", 1]] as const) {
    await dots.getByRole("button", { name, exact: true }).click();
    await expect(page.locator("[data-current]")).toHaveAttribute("data-layer", String(n));
    await expect(page.locator(`[data-layer="${n}"] h3`)).toBeInViewport({ ratio: 1 });
  }
});

for (const path of PAGES) {
  test(`${path} loads cleanly and fits the screen`, async ({ page }) => {
    const width = page.viewportSize()!.width;
    const problems: string[] = [];
    page.on("pageerror", (e) => problems.push(e.message));
    page.on("console", (m) => m.type() === "error" && problems.push(m.text()));
    await page.addInitScript(() => sessionStorage.setItem("intro-seen", "1"));
    await page.goto(path);
    await expect(page.locator("h1")).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    expect(problems).toEqual([]);
  });
}
