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
//
// The "moments" eyebrow label and its divider illustration are NOT
// inside .moments - they're separate siblings rendered right before it
// (see ClassicTemplate.tsx). An earlier version of this script jumped
// straight to a point deep inside .moments's own scroll range, which
// skipped over the real scroll distance the label/divider occupy
// entirely - their .reveal IntersectionObserver never actually fired
// (it only fires once a real scroll position brings them into view),
// so they stayed invisible the whole time.
//
// The fix: jump to the label's own top instead of anywhere inside
// .moments. At that position .moments's progress is exactly 0 (scrollY
// - .moments's own top === 0), where the first photo's transform is
// *already* fully resolved to depthKeyframes[0] (its settled, centered,
// undistorted state - see ClassicTemplate.tsx: at progress 0, e=1 and
// a=0 for photo index 0) - not mid-slide, so nothing is cropped. Since
// the label sits just above .moments, both land in the same single
// viewport-tall capture. Then skip past .moments's *entire* remaining
// scroll range (its own top + height) in one jump, rather than resuming
// at a normal per-viewport cadence, which would otherwise capture
// several more mid-animation stacking states before the deck settles.
const titleBounds = await page.evaluate(() => {
  const label = document.querySelector(".moments-label");
  if (!label) return null;
  const divider = label.previousElementSibling;
  const topEl = divider && divider.classList.contains("section-divider") ? divider : label;
  const rect = topEl.getBoundingClientRect();
  return { top: rect.top + window.scrollY };
});
const momentsBounds = await page.evaluate(() => {
  const el = document.querySelector(".moments");
  if (!el) return null;
  const rect = el.getBoundingClientRect();
  return { top: rect.top + window.scrollY, height: el.offsetHeight };
});
// .family-photo (classic.css: aspect-ratio 3/4, so shorter than
// VIEWPORT.height at this width) can start appearing right at the very
// bottom edge of one per-viewport frame and have already scrolled
// completely past by the next - the normal cadence then never captures a
// frame containing the whole thing, only a sliver of its top from
// whichever frame it first peeked into. Same class of bug the Moments
// jump exists for, just without a sticky deck to skip past afterward.
const familyBounds = await page.evaluate(() => {
  const el = document.querySelector(".family-photo");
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
let afterMomentsJump = false;
let familyHandled = false;

// Scrolls to `target`, waits for reveals to settle, force-finalizes any
// still-animating opacity, and screenshots - shared by both the normal
// per-viewport cadence and the family-photo extra-frame insert below, so
// both get identical settle/force/bookkeeping treatment. Returns false
// once scrollTo's clamping means this frame duplicates the last one (the
// real end of the page).
async function captureFrame(target, { isMomentsJump = false } = {}) {
  await page.evaluate((t) => window.scrollTo(0, t), target);
  // .reveal's CSS transition is 1s (opacity+transform, classic.css) - wait
  // it out so each frame captures the settled state, not mid-fade.
  await page.waitForTimeout(1300);
  // The schedule rows, calendar-CTA buttons, and footer photo/text aren't
  // `.reveal` elements - ClassicTemplate.tsx drives their opacity/transform
  // continuously from the current scroll position instead (see its
  // `atMaxScroll`/`bandProgress` effect), fully visible only once each one
  // has been scrolled up close to the top of the viewport. A frame taken
  // while one of them is still lower in view - exactly where it needs to
  // be to also still be in frame at all - genuinely does see it partway
  // faded at that instant; there's no fixed "settled" wait to add. Force
  // every element this reveal has touched (it always sets inline opacity)
  // to its fully-revealed end state before capturing, same as the fullPage
  // CSS does for `.reveal`.
  await page.evaluate(() => {
    document.querySelectorAll('[style*="opacity"]').forEach((el) => {
      const style = el.style;
      if (style.opacity !== "" && Number(style.opacity) < 1) style.opacity = "1";
      if (style.transform && style.transform.includes("translateY")) {
        style.transform = style.transform.replace(/translateY\([^)]*\)/, "translateY(0px)");
      }
    });
  });
  const actualScrollY = await page.evaluate(() => window.scrollY);
  // scrollTo clamps past the max scroll position, so once we've reached
  // the bottom, further calls would land on the same actualScrollY as the
  // last one - check and stop *before* capturing a duplicate frame.
  if (actualScrollY === lastScrollY) return false;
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
  // scrolled through. Two deliberate exceptions, both fixed at one
  // viewport regardless of real distance: the Moments jump itself (it
  // intentionally skips ~1900px of real scroll for a single frame), and
  // the frame immediately after it (its real distance back to the jump
  // frame is however far .moments's sticky range extended past the
  // jump target - advancing by that much would reintroduce a long
  // stretch of blank output between the Moments photo and whatever
  // comes right after it, since sticky scrolling doesn't correspond to
  // any real additional content at that position). The family-photo
  // insert never needs this: it's a genuinely extra frame alongside the
  // normal cadence (see below), not a replacement for any of it, so its
  // own real scroll delta - however large or even negative, since it may
  // land *before* the frame captured right before it - already keeps
  // every frame's output position aligned with its real document
  // position.
  if (lastScrollY !== -1) {
    outputY += isMomentsJump || afterMomentsJump ? VIEWPORT.height : actualScrollY - lastScrollY;
  }
  manifest.push({ file, y: outputY });
  lastScrollY = actualScrollY;
  afterMomentsJump = isMomentsJump;
  i++;
  return true;
}

while (true) {
  let effectiveTarget = scrollTarget;
  let isMomentsJump = false;
  if (
    titleBounds &&
    momentsBounds &&
    !momentsHandled &&
    // Trigger as soon as THIS frame's own viewport-tall capture range
    // would start overlapping the label, not just once scrollTarget
    // itself has already landed on it - otherwise the frame right
    // before the jump still peeks at the label/first photo mid-reveal.
    scrollTarget + VIEWPORT.height > titleBounds.top &&
    scrollTarget < momentsBounds.top + momentsBounds.height
  ) {
    effectiveTarget = Math.round(titleBounds.top);
    isMomentsJump = true;
  }

  if (!(await captureFrame(effectiveTarget, { isMomentsJump }))) break;

  // Family-photo extra frame: inserted *alongside* the normal cadence
  // above, never instead of it - and deliberately captured *after* it,
  // not before. An earlier version did this before the normal frame,
  // which (a) silently dropped whatever real content the normal frame
  // would have shown between the previous frame's bottom and this jump's
  // own (centered, so not aligned to the per-step grid) target, seen in
  // demo-gold-uk as a dropped blank gap over the groom's name/parents
  // text, and (b) scrolled backward immediately before the normal frame
  // right after it (jump target is always ahead of scrollTarget, so
  // capturing normal-then-jump is a step forward, jump-then-normal is a
  // step back) - Chromium visibly paints that backward-scrolled frame
  // with the photo washed out/low-detail, seen in demo-gold (confirmed
  // by hand in a real browser, not just Playwright - some
  // decode/rasterization state tied to scroll direction, not opacity or
  // timing, since forcing extra waits and animation frames didn't help).
  // Running every capture in increasing scrollY order sidesteps it
  // entirely, and still covers the same content: the normal frame at
  // `scrollTarget` already captured whatever's above the photo, so only
  // the photo itself still needs this extra, correctly-centered frame.
  if (
    familyBounds &&
    !familyHandled &&
    scrollTarget + VIEWPORT.height > familyBounds.top &&
    scrollTarget < familyBounds.top + familyBounds.height &&
    // Only needed when the normal frame just captured above didn't
    // already fully contain the photo on its own - otherwise this frame
    // and that one both show it in full, pasted one after the other in
    // the output (demo-rose's family photo appeared twice this way: its
    // normal cadence already captured it whole, so the inserted "fix"
    // was itself the bug).
    !(scrollTarget <= familyBounds.top && scrollTarget + VIEWPORT.height >= familyBounds.top + familyBounds.height)
  ) {
    // Center the photo in the viewport so this one frame fully contains
    // it regardless of exactly where it falls relative to the per-step
    // grid.
    const centeredTarget = Math.max(0, Math.round(familyBounds.top + familyBounds.height / 2 - VIEWPORT.height / 2));
    familyHandled = true;
    if (!(await captureFrame(centeredTarget))) break;
  }

  if (isMomentsJump) {
    momentsHandled = true;
    // Resume from where .moments's sticky effect actually ends (its own
    // top + height), not effectiveTarget + one viewport - the gap
    // between those is still deep inside the sticky scroll range, and
    // resuming there would fall back into the same normal per-viewport
    // cadence that captures several more mid-animation stacking states
    // before the deck finally settles, reintroducing the pile-of-
    // overlapping-photos bug this whole jump exists to avoid.
    scrollTarget = Math.round(momentsBounds.top + momentsBounds.height);
  } else {
    scrollTarget += VIEWPORT.height;
  }
}

writeFileSync(path.join(FRAMES_DIR, "manifest.json"), JSON.stringify(manifest, null, 2));
console.log(`captured ${manifest.length} frames to ${FRAMES_DIR}`);

await browser.close();
