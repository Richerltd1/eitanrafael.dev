// Captures each demo route as the poster frame its case study shows before
// the visitor boots the live demo. The demos run on synthetic data and say
// so on screen, so the frames do too.
//
// Usage (with the site running, e.g. `npm run dev` on 3100):
//   node scripts/demo-previews/capture.mjs [baseURL]
// Writes public/demo-previews/<handle>.webp at 2880x1800 (16:10, 2x).

import { mkdir } from "node:fs/promises";
import path from "node:path";
import { chromium } from "@playwright/test";
import sharp from "sharp";

const BASE = process.argv[2] ?? "http://localhost:3100";
const HANDLES = ["command-center", "agents-hub", "richertask"];
const OUT = path.join(process.cwd(), "public/demo-previews");

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 2,
  reducedMotion: "reduce",
});
for (const handle of HANDLES) {
  await page.goto(`${BASE}/demo/${handle}`, { waitUntil: "networkidle" });
  // The dev server's floating indicator is not part of the demo.
  await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
  await page.waitForTimeout(800);
  const png = await page.screenshot({ type: "png" });
  const file = path.join(OUT, `${handle}.webp`);
  await sharp(png).webp({ quality: 78 }).toFile(file);
  console.log("wrote", path.relative(process.cwd(), file));
}
await browser.close();
