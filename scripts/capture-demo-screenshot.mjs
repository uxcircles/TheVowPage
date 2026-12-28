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
// (see ClassicTemplate.tsx). Jumping straight to a point deep inside
// .moments's own scroll range skips over the real scroll distance the
// label/divider occupy entirely - their .reveal IntersectionObserver
// never fires (it only fires once a real scroll position brings them
// into view), so they stay invisible.
//
// Fix: jump to the label's own top instead of anywhere inside .moments.
// At that position .moments's progress is exactly 0 (scrollY - .moments
// top === 0), where the first photo's transform is *already* fully
// resolved to depthKeyframes[0] (its settled, centered, undistorted
// state - see ClassicTemplate.tsx: at progress 0, e=1 and a=0 for photo
// index 0) - not mid-slide, so nothing is cropped. Since the label sits
// just above .moments, both land in the same single viewport-tall
// capture. Then skip past .moments's entire remaining scroll range (its
// own top + height) in one jump, rather than resuming at a normal
// per-viewport cadence, which would otherwise capture several more
// mid-animation stacking states before the deck settles.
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
// recomputes against the actual, unchanged viewport size. Deliberately
// ends resting near the bottom rather than scrolling back to the top -
// the schedule/footer items' opacity is forced to 1 only while scroll
// position is at/near document max (see ClassicTemplate.tsx's
// atMaxScroll), and scrolling away from there fades them back out.
//
// scrollTarget drives which real page position we capture next; outputY
// is the paste position in the final stitched image, tracked separately
// because of two things that can each make a frame's real scroll
// distance from the last one not equal to one full viewport: the
// Moments jump (skips ~1900px for a single frame - pasting it at its
// real scrollTarget would leave most of its capture immediately
// overwritten by the next, non-skipped frame), and scrollTo clamping
// near the bottom of the page (the real distance can end up less than a
// full viewport - advancing the output by a flat step anyway would paste
// genuinely overlapping content into two different output slots,
// duplicating whatever's there). Output advances by each frame's own
// actual displacement, except the Moments jump, which always advances by
// exactly one viewport regardless of how far it really skipped.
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
  // Two cases always advance the output by exactly one viewport
  // regardless of real scroll distance: the Moments jump itself (it
  // intentionally skips most of .moments's scroll range for a single
  // frame), and the frame right after it (its real distance back to the
  // jump frame is however far .moments's sticky range extended past the
  // jump target - advancing by that much would leave a long stretch of
  // blank output between the Moments photo and whatever comes right
  // after it, since that scroll distance never corresponded to any real
  // additional content on screen). The family-photo insert never needs
  // this: it's a genuinely extra frame alongside the normal cadence (see
  // below), not a replacement for any of it, so its own real scroll delta
  // - however large or even negative, since it may land *before* the
  // frame captured right before it - already keeps every frame's output
  // position aligned with its real document position.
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
    // Trigger as soon as this frame's own viewport-tall capture range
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
    // top + height), not effectiveTarget + one viewport - the gap is
    // still deep inside the sticky scroll range, and resuming there
    // would fall back into the same per-viewport cadence that captures
    // several more mid-animation stacking states before the deck
    // settles, reintroducing the pile-of-overlapping-photos bug this
    // whole jump exists to avoid.
    scrollTarget = Math.round(momentsBounds.top + momentsBounds.height);
  } else {
    scrollTarget += VIEWPORT.height;
  }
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
