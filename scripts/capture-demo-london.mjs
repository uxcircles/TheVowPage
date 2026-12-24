// One-off capture for /w/demo-london (output filename is demo-blue-uk.webp
// / show-blue-uk.webp, not demo-london.webp - the wedding's own slug/URL
// wasn't renamed, only its showcase images, to match the "blue" theme it
// borrows and the other *-uk demos) - kept separate from
// capture-showcase-screenshots.mjs because this demo needs
// extra steps the gold/rose/blue capture doesn't: an explicit locale=en
// cookie (this wedding's primary_locale is "en", and a cookie-less
// Playwright session otherwise defaults to zh), a real scratch gesture to
// clear the ScratchCard canvas (there's no dev bypass - checkProgress()
// only reveals once >50% of the canvas is actually cleared), and manual
// per-viewport stitching instead of Playwright's own `fullPage: true`.
//
// fullPage doesn't work here: several sections (the Moments stacked-photo
// deck, the Schedule flower/timeline, the footer) don't use the simple
// "reveal once, keep a class" IntersectionObserver pattern - their
// opacity/transform is recomputed from the live window.innerHeight and
// scrollY on every scroll/resize event (see the two scroll-driven
// useEffects in ClassicTemplate.tsx). Playwright's fullPage screenshot
// resizes the viewport to the full document height to capture it in one
// shot, which fires a native resize event - these effects then recompute
// using that now-enormous viewport height, landing on a totally different
// (usually reset-looking) state than whatever was on screen a moment ago.
// Capturing each real viewport-sized scroll position separately and
// stitching the bitmaps ourselves sidesteps that entirely.
//
//   npm install --no-save playwright
//   npx playwright install chromium
//   npm run build && npx next start -p 3224  (in another terminal - NOT
//     `npm run dev`: dev mode shows a position:fixed Next.js dev-tools
//     badge in the corner, which gets baked into every one of this
//     script's stitched frames at the same screen position, showing up
//     as a small black circle repeated down the entire final image)
//   node scripts/capture-demo-london.mjs
//   (then stitch-demo-london.py converts the frames to the final .webp)

import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { mkdirSync, writeFileSync, rmSync } from "node:fs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const FRAMES_DIR = path.join(ROOT, ".capture-frames");
const SITE_URL = process.env.CAPTURE_SITE_URL ?? "http://localhost:3224";
const VIEWPORT = { width: 375, height: 700 };

rmSync(FRAMES_DIR, { recursive: true, force: true });
mkdirSync(FRAMES_DIR, { recursive: true });

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: VIEWPORT });
await context.addCookies([{ name: "locale", value: "en", domain: "localhost", path: "/" }]);
const page = await context.newPage();

await page.goto(`${SITE_URL}/w/demo-london`, { waitUntil: "networkidle" });
// Without this, window.scrollTo() animates smoothly and reading
// window.scrollY right after calling it returns a stale, one-step-lagged
// position (wherever the PREVIOUS scroll's animation had settled to, not
// this call's target) - which both misaligns every frame's paste offset
// and makes the final two frames (whose targets both overshoot and clamp
// to the same max scroll position) look like genuine duplicates once
// stitched.
await page.addStyleTag({ content: "html, body { scroll-behavior: auto !important; }" });

const seal = await page.$(".wax-seal");
if (seal) {
  await seal.click();
  await page.waitForTimeout(1500); // envelope-open + reveal transition
}

// Scratch the ScratchCard's canvas for real, dragging a dense serpentine
// pass across it - checkProgress() samples a grid of pixels and only
// reveals once >50% are cleared, so a couple of corner-to-corner swipes
// isn't enough.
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

// The Moments section is a position:sticky stacked-photo deck (see
// ClassicTemplate.tsx) - its DOM height is stretched to `vh + (N-1) *
// vh*0.9` to give the sticky effect room to animate through N photos as
// you scroll, but visually the deck barely moves on screen during that
// whole stretch. Walking it at a normal viewport-per-step cadence like
// the rest of the page captures several of its intermediate stacking
// states - which, once stitched, all land at roughly the same screen
// position and look like a pile of overlapping, mis-cropped photos.
// Instead: scroll to exactly the point where progress===1 (the last
// photo's slide-in transform only fully resolves to depthKeyframes[0],
// its settled front-and-center position, right at progress 1 - short of
// that it's still mid-slide, off-center). That point is NOT the
// section's own bottom edge, though: .moments's sticky child
// (.stack-viewport, height:100vh) only stays pinned to the viewport
// while the section still has one more viewport's worth of height left
// to scroll through (see ClassicTemplate.tsx's totalScrollable = section
// height - vh). Scrolling the section's full height, as if targeting its
// bottom edge, overshoots that by one whole viewport - the sticky
// element has already unpinned and scrolled away with its parent by
// then, so the "final" frame came out with the photo's card shoved
// partway off the top of the screen instead of centered.

const momentsBounds = await page.evaluate(() => {
  const el = document.querySelector(".moments");
  if (!el) return null;
  const rect = el.getBoundingClientRect();
  return { top: rect.top + window.scrollY, height: el.offsetHeight };
});

// Walk down the page one real viewport at a time, screenshotting each
// position as its own frame (not fullPage) so every scroll-driven effect
// recomputes against the actual, unchanged viewport size.
//
// scrollTarget drives which real page position we capture next; outputY
// is the paste position in the FINAL stitched image, tracked separately
// because the Moments jump below skips ~1900px of real scroll distance
// for a single frame - pasting that frame at its real scrollTarget would
// leave most of its 700px screenshot immediately overwritten by the next
// (non-skipped) frame pasted right after it.
const manifest = [];
let lastScrollY = -1;
let scrollTarget = 0;
let outputY = 0;
let i = 0;
let momentsHandled = false;
while (true) {
  let effectiveTarget = scrollTarget;
  let isMomentsJump = false;
  if (
    momentsBounds &&
    !momentsHandled &&
    // Trigger as soon as THIS frame's own 700px-tall capture range would
    // start overlapping the section, not just once scrollTarget itself
    // has already landed inside it - otherwise the frame right before
    // the jump still peeks at Moments' very first photo mid-slide-in
    // (since its bottom edge already reaches past momentsBounds.top),
    // so the stitched image showed that half-cropped photo immediately
    // followed by the jump frame's fully-settled one.
    scrollTarget + VIEWPORT.height > momentsBounds.top &&
    scrollTarget < momentsBounds.top + momentsBounds.height
  ) {
    effectiveTarget = Math.round(momentsBounds.top + momentsBounds.height - VIEWPORT.height);
    isMomentsJump = true;
  }

  await page.evaluate((target) => window.scrollTo(0, target), effectiveTarget);
  // .reveal's CSS transition is 1s (opacity+transform, classic.css) - wait
  // it out so each frame captures the settled state, not mid-fade.
  await page.waitForTimeout(1300);
  const actualScrollY = await page.evaluate(() => window.scrollY);
  // scrollTo clamps past the max scroll position, so once we've reached
  // the bottom, further iterations would land on the same actualScrollY
  // as the last one - check and stop *before* capturing a duplicate frame.
  if (actualScrollY === lastScrollY) break;
  const file = path.join(FRAMES_DIR, `frame_${String(i).padStart(3, "0")}.png`);
  await page.screenshot({ path: file });
  // Near the bottom, scrollTo clamps to the max scroll position, so the
  // real distance from the last frame can end up less than a full
  // viewport (e.g. 404px instead of 700px) - advancing the output by a
  // flat VIEWPORT.height anyway would paste ~300px of genuinely
  // overlapping content into two different output slots, duplicating
  // whatever's there (this is how the footer photo ended up appearing
  // twice). Advance by the frame's own ACTUAL displacement instead, so
  // the output never contains more vertical content than was really
  // scrolled through. The Moments jump is the one deliberate exception -
  // it intentionally skips ~1900px of real distance for a single frame,
  // and should still only occupy one normal frame's worth of output.
  if (lastScrollY !== -1) {
    outputY += isMomentsJump ? VIEWPORT.height : actualScrollY - lastScrollY;
  }
  manifest.push({ file, y: outputY });
  lastScrollY = actualScrollY;

  if (isMomentsJump) {
    momentsHandled = true;
    // Continue from where THIS frame's own content actually ends
    // (effectiveTarget + one viewport), not momentsBounds.top+height -
    // those two numbers rarely match exactly, and the gap between them
    // showed up as a second frame whose content almost entirely
    // overlapped this one, duplicating whatever came right after Moments
    // (the Venue section) once both got pasted at their own output slot.
    scrollTarget = effectiveTarget + VIEWPORT.height;
  } else {
    scrollTarget += VIEWPORT.height;
  }
  i++;
}

writeFileSync(path.join(FRAMES_DIR, "manifest.json"), JSON.stringify(manifest, null, 2));
console.log(`captured ${manifest.length} frames to ${FRAMES_DIR}`);

await browser.close();
