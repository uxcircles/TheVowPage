"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Reveal } from "./Reveal";
import type { Locale } from "@/lib/i18n/shared";
import type { ClassicTheme } from "@/components/templates/classic/themes";

const copy = {
  popular: { zh: "熱門配色", en: "Popular" },
  viewExample: { zh: "查看完整範例 →", en: "View full example →" },
};

// The card shows a fixed aspect-[4/5] window (matches the old hero-only
// crop) onto the *top* of a full-page screenshot that's much taller than
// that window. `scrollPct` is how far up (in % of the image's own height)
// the image needs to translate for its bottom edge to reach the window's
// bottom - computed per image since each demo page is a different total
// height.
const CONTAINER_ASPECT = 5 / 4; // aspect-[4/5] → height / width

function computeScrollPct(img: HTMLImageElement): number {
  const imageAspect = img.naturalHeight / img.naturalWidth;
  return Math.max(0, (1 - CONTAINER_ASPECT / imageAspect) * 100);
}

export type ShowcaseEntry = {
  theme: ClassicTheme;
  /** The actual /w/[slug] this card links to and sources its images from -
   * independent of theme.id so two cards can share a color palette (the
   * UK showcase entry reuses the "blue" theme for its styling but points
   * at demo-london, not demo-blue). */
  slug: string;
  /** Overrides the showcase image filenames (demo-{assetId}.webp,
   * show-{assetId}.webp) when they shouldn't just be slug with its
   * "demo-" prefix dropped - e.g. demo-london's images are named
   * demo-blue-uk.webp/show-blue-uk.webp to match its "blue" theme and
   * the other *-uk demos, without renaming the wedding's own slug/URL. */
  assetId?: string;
};

function ShowcaseCard({
  entry,
  locale,
  isActive,
}: {
  entry: ShowcaseEntry;
  locale: Locale;
  isActive: boolean;
}) {
  const { theme, slug } = entry;
  // Asset filenames drop the slug's "demo-" prefix (demo-gold -> gold.webp
  // / show-gold.webp) - kept as one derived value rather than repeating the
  // same .replace() at each image's src. entry.assetId overrides this when
  // the images aren't named to match the slug (see ShowcaseEntry).
  const assetId = entry.assetId ?? slug.replace(/^demo-/, "");
  const [hovered, setHovered] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);
  // Real pointer-hover devices only - checked once on mount rather than
  // relying on CSS media-query gating, since driving this crossfade from
  // JS state (see the file-level comment for why) means nothing stops a
  // touch tap from setting `hovered` too unless this guards it explicitly.
  const canHoverRef = useRef(false);

  useEffect(() => {
    canHoverRef.current = window.matchMedia("(hover: hover)").matches;
  }, []);

  // A plain `onLoad` prop misses images the browser serves from its disk
  // cache and finishes loading before React hydrates and attaches the
  // listener - checking `img.complete` in the ref callback covers that
  // race as well as the normal not-yet-loaded case.
  function scrollImageRef(img: HTMLImageElement | null) {
    if (!img) return;
    if (img.complete && img.naturalWidth > 0) {
      setScrollPct(computeScrollPct(img));
    } else {
      img.addEventListener("load", () => setScrollPct(computeScrollPct(img)), { once: true });
    }
  }

  return (
    <Link
      href={`/w/${slug}`}
      className={`group block transition-transform duration-500 ease-out ${isActive ? "-translate-y-2" : ""}`}
      onMouseEnter={() => {
        if (canHoverRef.current) setHovered(true);
      }}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="relative aspect-[4/5] w-full rounded-2xl shadow-[0_20px_45px_-25px_rgba(60,53,44,0.45)]">
        {isActive && (
          <span className="absolute -top-3 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full bg-[var(--brand-gold-dark)] px-3 py-1 text-xs text-white shadow-sm">
            {copy.popular[locale]}
          </span>
        )}
        {/* Everything that needs clipping to the card's rounded corners
            lives in this one wrapper - kept separate from the outer card
            div so the "Popular" pill (which floats above the top edge via
            -top-3) doesn't get clipped along with it. */}
        <div className="absolute inset-0 overflow-hidden rounded-2xl" style={{ backgroundColor: theme.cream }}>
          {/* Hover-layer painted first (behind, by DOM order) - it covers
              the *whole* card, wider than the polaroid mat's own inset
              area below, so it needs its own opacity toggle too: without
              one it stays visible at rest in the cream-tinted margin
              around the mat, peeking out from behind it.
              Driven by inline styles + React state (not Tailwind's
              group-hover:) so the pan's duration reliably differs between
              hover-in and hover-out - transitioning `transform` through a
              CSS custom property (var(--scroll-pct)) turned out not to
              animate consistently across browsers when both the target
              value *and* which transition-duration rule applies changed
              on the same :hover toggle. */}
          <div
            className="absolute inset-0 overflow-hidden transition-opacity duration-500 ease-out"
            style={{ opacity: hovered ? 1 : 0 }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              ref={scrollImageRef}
              src={`/showcase/demo-${assetId}.webp`}
              alt={theme.name[locale]}
              className="absolute inset-x-0 top-[-11%] w-full"
              style={{
                transform: `translateY(-${hovered ? scrollPct : 0}%)`,
                transition: hovered ? "transform 14s linear" : "transform 6s ease-in-out",
              }}
            />
          </div>
          {/* Default: a polaroid-look photo inset within this same fixed
              aspect-[4/5] footprint (white mat, extra margin at the
              bottom). */}
          <div
            className="absolute inset-4 bottom-3 rounded-lg bg-white p-2 shadow-sm transition-opacity duration-500 ease-out sm:inset-5 sm:bottom-4"
            style={{ opacity: hovered ? 0 : 1 }}
          >
            <div className="h-full w-full overflow-hidden rounded">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/showcase/show-${assetId}.webp`}
                alt={theme.name[locale]}
                className="h-full w-full object-cover"
              />
            </div>
          </div>
          <div
            className="absolute inset-0 flex items-center justify-center px-6 transition-all duration-200"
            style={{ backgroundColor: hovered ? "rgba(0,0,0,0.3)" : "rgba(0,0,0,0)", opacity: hovered ? 1 : 0 }}
          >
            <span className="rounded-full bg-white px-5 py-2.5 text-center text-sm font-medium text-foreground shadow-sm">
              {copy.viewExample[locale]}
            </span>
          </div>
        </div>
      </div>
      <div className="mt-4">
        <p className="font-medium text-foreground">{theme.name[locale]}</p>
        <p className="text-sm text-[var(--brand-ink-soft)]">{theme.tagline[locale]}</p>
      </div>
      <span className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-[var(--brand-gold-dark)] [@media(hover:hover)]:hidden">
        {copy.viewExample[locale]}
      </span>
    </Link>
  );
}

/** Cycles a "熱門配色" highlight across the cards so the showcase grid has
 * some motion instead of sitting static once revealed. Each card links to
 * a real, published demo wedding (/w/{slug}) rather than just showing a
 * static mockup, so visitors can see the actual product - slug is kept
 * independent of theme.id so a card can borrow a theme's palette for its
 * styling without actually being that theme's own demo (the UK showcase
 * entry uses the "blue" theme's colors but points at demo-london).
 *
 * The card shows a real engagement photo by default (public/showcase/
 * show-{assetId}.webp) in a polaroid-style frame tinted with the theme's
 * own cream color - on hover (hover-capable devices only) it crossfades to
 * a real, full-page screenshot of the matching demo wedding
 * (public/showcase/demo-{assetId}.webp, regenerate via
 * scripts/capture-showcase-screenshots.mjs for gold/rose/blue, or
 * scripts/capture-demo-london.mjs for demo-london specifically - it needs
 * an explicit locale=en cookie, a real scratch gesture on the ScratchCard
 * canvas, and per-viewport stitching instead of a single fullPage
 * screenshot, since several sections' reveal animations are driven by live
 * scroll position rather than a persistent IntersectionObserver class) and
 * starts the same slow scroll-through as before, so hovering still
 * previews the actual product rather than just another static photo. */
export function ShowcaseCarousel({
  entries,
  locale,
}: {
  entries: ShowcaseEntry[];
  /** HomePageContent (the only caller) renders outside any LocaleProvider -
   * the marketing pages are statically pre-rendered per locale rather than
   * reading the locale cookie, so useLocale()'s context default ("zh")
   * would otherwise always win regardless of which locale actually
   * rendered the page. */
  locale: Locale;
}) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setActive((a) => (a + 1) % entries.length), 3200);
    return () => clearInterval(id);
  }, [entries.length]);

  return (
    <>
      {entries.map((entry, i) => (
        <Reveal key={entry.slug} delay={(i % 4) * 100}>
          <ShowcaseCard entry={entry} locale={locale} isActive={active === i} />
        </Reveal>
      ))}
    </>
  );
}
