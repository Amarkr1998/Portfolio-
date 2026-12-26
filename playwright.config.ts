import { defineConfig } from "@playwright/test";

const port = Number(process.env.PORT ?? 3105);

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  // Several WebGL browsers at once starve each other on a laptop GPU.
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  timeout: 30_000,
  use: {
    baseURL: `http://localhost:${port}`,
    // Locally, use the Chrome that is already installed.
    channel: process.env.CI ? undefined : "chrome",
    // Recording every test makes the suite about seven times slower.
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 900 } } },
    { name: "mobile", use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, testMatch: /(layout|a11y)\.spec/ },
  ],
  webServer: {
    command: `npx next start -p ${port}`,
    url: `http://localhost:${port}/robots.txt`,
    reuseExistingServer: !process.env.CI,
    // Tests never call a paid model: the assistant runs in its quoting mode.
    env: { AZURE_AI_ENDPOINT: "", AZURE_AI_API_KEY: "", AZURE_AI_DEPLOYMENT: "" },
  },
});
