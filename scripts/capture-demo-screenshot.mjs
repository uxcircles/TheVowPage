// Regenerates public/showcase/demo-{slug}.webp for one demo wedding -
// generalized from capture-demo-london.mjs (see that file's header for why
// this doesn't just use Playwright's fullPage screenshot: the Moments
// stacked-photo deck, the schedule timeline, and the footer recompute
// their opacity/transform from live scroll position rather than toggling
// a class once, and fullPage's viewport-resize-to-capture approach resets
// them back to their initial state).
//
//   npm install --no-save playwright
//   npx playwright install chromium
//   npm run build && npx next start -p <port>  (in another terminal - NOT
//     `npm run dev`: dev mode shows a position:fixed Next.js dev-tools
//     badge in the corner, which gets baked into every one of this
//     script's stitched frames at the same screen position, showing up
//     as a small black circle repeated down the entire final image)
//   CAPTURE_SITE_URL=http://localhost:<port> node scripts/capture-demo-screenshot.mjs <slug> [locale]
//
// e.g. node scripts/capture-demo-screenshot.mjs demo-rose
//
// Not for demo-london specifically - its output filename doesn't match
// its slug (demo-blue-uk.webp, not demo-london.webp) and it needs a real
// scratch gesture on the ScratchCard canvas that this script doesn't do.
// Use capture-demo-london.mjs for that one.

import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT_DIR = path.join(ROOT, "public", "showcase");
const SITE_URL = process.env.CAPTURE_SITE_URL ?? "http://localhost:3100";
const VIEWPORT = { width: 375, height: 700 };

const slug = process.argv[2];
const locale = process.argv[3] ?? "zh";
if (!slug) {
  console.error("usage: node scripts/capture-demo-screenshot.mjs <slug> [locale]");
  process.exit(1);
}

const FRAMES_DIR = path.join(ROOT, `.capture-frames-${slug}`);
rmSync(FRAMES_DIR, { recursive: true, force: true });
mkdirSync(FRAMES_DIR, { recursive: true });

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: VIEWPORT });
await context.addCookies([{ name: "locale", value: locale, domain: "localhost", path: "/" }]);
const page = await context.newPage();

await page.goto(`${SITE_URL}/w/${slug}`, { waitUntil: "networkidle" });
// Without this, window.scrollTo() animates smoothly and reading
// window.scrollY right after calling it returns a stale, one-step-lagged
// position - see capture-demo-london.mjs's history for the full story.
await page.addStyleTag({ content: "html, body { scroll-behavior: auto !important; }" });

const seal = await page.$(".wax-seal");
if (seal) {
  await seal.click();
  await page.waitForTimeout(1500); // envelope-open + reveal transition
}

// Scratch the ScratchCard's canvas for real - checkProgress() only reveals
// once >50% of it is actually cleared, there's no dev bypass.
await page.locator(".scratch-canvas").scrollIntoViewIfNeeded();
const canvasBox = await page.locator(".scratch-canvas").boundingBox();
if (canvasBox) {
  const rows = 10;
  await page.mouse.move(canvasBox.x + 2, canvasBox.y + 2);
  await page.mouse.down();
  for (let row = 0; row <= rows; row++) {
    const y = canvasBox.y + (row / rows) * canvasBox.height;
    const steps = 14;
    for (let s = 0; s <= steps; s++) {
      const x = canvasBox.x + (row % 2 === 0 ? s / steps : 1 - s / steps) * canvasBox.width;
      await page.mouse.move(x, y, { steps: 2 });
    }
  }
  await page.mouse.up();
  await page.waitForTimeout(5000); // let the confetti burst finish and clear
}

// Hide the floating "Try this design" CTA so it doesn't get baked into the
// static showcase image - that button only makes sense on the live page.
await page.addStyleTag({ content: ".fixed { display: none !important; }" });

// Walk down the page one real viewport at a time, screenshotting each
// position as its own frame (not fullPage) so every scroll-driven effect
// recomputes against the actual, unchanged viewport size. Deliberately
// ends resting near the bottom rather than scrolling back to the top -
// the schedule/footer items' opacity is forced to 1 only while scroll
// position is at/near document max (see ClassicTemplate.tsx's
// atMaxScroll), and scrolling away from there fades them back out.
const scrollHeight = await page.evaluate(() => document.body.scrollHeight);
const manifest = [];
let lastY = -1;
let y = 0;
let i = 0;
while (true) {
  await page.evaluate((target) => window.scrollTo(0, target), y);
  // .reveal's CSS transition is 1s (opacity+transform, classic.css) - wait
  // it out so each frame captures the settled state, not mid-fade.
  await page.waitForTimeout(1300);
  const actualY = await page.evaluate(() => window.scrollY);
  // scrollTo clamps past the max scroll position, so once we've reached
  // the bottom, further iterations would land on the same actualY as the
  // last one - check and stop *before* capturing a duplicate frame of it.
  if (actualY === lastY) break;
  const file = path.join(FRAMES_DIR, `frame_${String(i).padStart(3, "0")}.png`);
  await page.screenshot({ path: file });
  manifest.push({ file, y: actualY });
  lastY = actualY;
  y += VIEWPORT.height;
  i++;
  if (y > scrollHeight + VIEWPORT.height * 2) break; // safety valve
}

writeFileSync(path.join(FRAMES_DIR, "manifest.json"), JSON.stringify(manifest, null, 2));
console.log(`captured ${manifest.length} frames to ${FRAMES_DIR}`);
await browser.close();

// Composite the frames into the final image - later frames painted over
// earlier ones in any overlap, which favors whichever is "more scrolled",
// matching how these reveal effects settle.
const first = manifest[0];
const probe = execFileSync("python3", [
  "-c",
  `from PIL import Image; im = Image.open("${first.file}"); print(im.size[0], im.size[1])`,
]).toString().trim();
const [frameW, frameH] = probe.split(" ").map(Number);
const totalHeight = manifest[manifest.length - 1].y + frameH;

const pySnippet = `
import json
from PIL import Image
manifest = json.load(open(${JSON.stringify(path.join(FRAMES_DIR, "manifest.json"))}))
canvas = Image.new("RGB", (${frameW}, ${totalHeight}), "white")
for entry in manifest:
    frame = Image.open(entry["file"]).convert("RGB")
    canvas.paste(frame, (0, entry["y"]))
canvas.save(${JSON.stringify(path.join(FRAMES_DIR, "stitched.png"))})
`;
execFileSync("python3", ["-c", pySnippet]);

const webpPath = path.join(OUT_DIR, `${slug}.webp`);
execFileSync("cwebp", ["-q", "85", path.join(FRAMES_DIR, "stitched.png"), "-o", webpPath]);
console.log(`saved ${webpPath} (${frameW}x${totalHeight})`);
