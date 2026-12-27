// Regenerates public/templates/classic/env-en.webp - the hero phone-1
// envelope screenshot for English-locale visitors. The original env.webp
// (used for zh) has the Chinese envelope hint ("點擊封蠟，拆開信封") baked
// in; English visitors need their own capture of the same closed-envelope
// state with English copy instead. Run against a production build (same
// reasoning as scripts/capture-showcase-screenshots.mjs - avoids baking in
// the Next.js dev-mode indicator):
//
//   npm install --no-save playwright
//   brew install webp  (for cwebp - only needed once)
//   npm run build && npm run start  (in another terminal, serving on localhost:3100)
//   node scripts/capture-envelope-en.mjs

import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { unlinkSync } from "node:fs";

const OUT_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public", "templates", "classic");
const SITE_URL = process.env.CAPTURE_SITE_URL ?? "http://localhost:3100";
// demo-gold-uk matches the hero's gold-themed screenshot (demo-gold-uk.webp)
// - capturing the envelope against it too keeps the wax-seal color
// consistent between phone 1 (this envelope) and phone 2 (the gold hero
// screenshot) rather than mixing in demo-london's blue seal.
const PAGE_PATH = "/w/demo-gold-uk";

const browser = await chromium.launch();
// 375x812 matches the original env.webp's own aspect ratio (500x1083) -
// found by comparing .envelope-intro's rendered ratio at a few viewport
// heights until it matched, since there's no dedicated capture script for
// the original to read the exact viewport back from.
const page = await browser.newPage({ viewport: { width: 375, height: 812 } });

// /w/[slug] ignores a wedding's own primary_locale for real visitors (that
// field only drives OG tags for link-preview bots - see the comment above
// `const locale = isLinkPreviewBot(...)` in app/(app)/w/[slug]/page.tsx) -
// it always renders whatever lib/i18n/locale.ts's getLocale() reads back
// from the "locale" cookie, which proxy.ts defaults to "zh" for a
// cookieless request with no Accept-Language header (exactly what a fresh
// Playwright context sends). Set the cookie directly rather than relying
// on Accept-Language detection, so this doesn't silently break if that
// detection logic ever changes.
await page.context().addCookies([{ name: "locale", value: "en", url: SITE_URL }]);
await page.goto(`${SITE_URL}${PAGE_PATH}`, { waitUntil: "networkidle" });
// Captured in the closed state deliberately - no seal click here, unlike
// scripts/capture-showcase-screenshots.mjs which opens it first.
const envelope = page.locator(".envelope-intro");

const jpegPath = path.join(OUT_DIR, "env-en.jpg");
const webpPath = path.join(OUT_DIR, "env-en.webp");
await envelope.screenshot({ path: jpegPath, type: "jpeg", quality: 92 });
execFileSync("cwebp", ["-q", "90", jpegPath, "-o", webpPath]);
unlinkSync(jpegPath);
console.log(`saved ${webpPath}`);

await browser.close();
