// Captures public/world/*.webp from the running site. Run it after changing
// the 3D world:  npm run build && npm start   then   npm run stills
import { chromium } from "@playwright/test";
import sharp from "sharp";

const base = process.argv[2] ?? "http://localhost:3005";
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 2000, height: 900 } });
await page.addInitScript(() => sessionStorage.setItem("intro-seen", "1"));
await page.goto(base);
await page.addStyleTag({ content: "body *{visibility:hidden!important} .world,.world canvas{visibility:visible!important} .world{z-index:999!important}" });
for (const form of ["core", "system", "helix", "emblem"]) {
  await page.evaluate((f) => {
    const all = document.querySelectorAll(f === "system" ? "[data-layer='5']" : `[data-stage='${f}']`);
    all[0].scrollIntoView({ block: "center", behavior: "instant" });
  }, form);
  await page.waitForTimeout(form === "core" ? 5000 : 4500);
  // The form is centred 24% right of the middle, as in worldScene.ts.
  const png = await page.screenshot({ clip: { x: 1480 - 450, y: 0, width: 900, height: 900 } });
  await sharp(png).webp({ quality: 58 }).toFile(`public/world/${form}.webp`);
}
await browser.close();
