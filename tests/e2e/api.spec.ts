import { expect, test } from "@playwright/test";

const post = (request: import("@playwright/test").APIRequestContext, data: unknown, ip: string) =>
  request.post("/api/ai/chat", { data: data as object, headers: { "x-forwarded-for": ip } });
const ask = (q: string) => ({ messages: [{ role: "user", content: q }] });

test("rejects malformed requests", async ({ request }) => {
  const ip = "10.9.0.1";
  expect((await post(request, {}, ip)).status()).toBe(400);
  expect((await post(request, { messages: [] }, ip)).status()).toBe(400);
  expect((await post(request, { messages: [{ role: "system", content: "x" }] }, ip)).status()).toBe(400);
  expect((await post(request, ask("x".repeat(6_001)), ip)).status()).toBe(400);
  expect((await post(request, { messages: [{ role: "assistant", content: "x" }] }, ip)).status()).toBe(400);
  expect((await post(request, { pad: "x".repeat(170 * 1024) }, ip)).status()).toBe(413);
});

test("limits the request rate per client", async ({ request }) => {
  const ip = `10.8.${Date.now() % 250}.${Math.floor(Math.random() * 250)}`; // fresh on every run
  const codes = [];
  for (let i = 0; i < 32; i++) codes.push((await post(request, ask("contact"), ip)).status());
  expect(codes.slice(0, 30).every((c) => c === 200)).toBe(true);
  expect(codes.slice(30)).toEqual([429, 429]);
});

test("security headers are present", async ({ request }) => {
  const h = (await request.get("/")).headers();
  expect(h["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(h["strict-transport-security"]).toContain("max-age=63072000");
  expect(h["x-content-type-options"]).toBe("nosniff");
  expect(h["x-powered-by"]).toBeUndefined();
});

test("metadata: canonical, structured data, sitemap", async ({ request }) => {
  const home = await (await request.get("/")).text();
  expect(home).toContain('"ProfilePage"');
  expect(home).toContain('rel="canonical"');
  expect(await (await request.get("/work/paynexa")).text()).toContain('"@type":"Article"');
  const map = await (await request.get("/sitemap.xml")).text();
  for (const p of ["/work/agentshield-ai", "/lab", "/architecture", "/hi"]) expect(map).toContain(p);
  expect((await request.get("/work/paynexa/opengraph-image")).headers()["content-type"]).toBe("image/png");
});
