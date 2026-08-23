import type { Metadata } from "next";
import type { Locale } from "@/lib/i18n/shared";

export const SITE_URL = "https://www.thevowpage.com";
export const SITE_NAME = "The Vow Page 摯頁";

const DEFAULT_OG_IMAGE = {
  url: `${SITE_URL}/og.jpg`,
  width: 1200,
  height: 630,
};

/** A couple's uploaded hero photo is served at whatever resolution they
 * uploaded it at (often several thousand px on a side, straight off a
 * phone/DSLR) - fine for the actual invitation page, but Facebook's/other
 * platforms' link-preview scrapers are unreliable at that size and were
 * observed silently failing to produce any thumbnail at all for a ~3400x5100
 * photo. Supabase Storage's on-the-fly image transformation endpoint (same
 * bucket, /render/image/ instead of /object/) resizes it down to the
 * standard 1200x630 OG size server-side, which is both small enough for
 * every scraper and lets buildMetadata declare real width/height instead of
 * omitting them for "unknown aspect ratio". Only rewrites Supabase Storage
 * public-object URLs - anything else (e.g. the branded default og.jpg,
 * already pre-sized) passes through unchanged. */
function ogImageFromStorageUrl(url: string): { url: string; width: number; height: number } {
  const OG_WIDTH = 1200;
  const OG_HEIGHT = 630;
  if (!url.includes("/storage/v1/object/public/")) {
    return { url, width: OG_WIDTH, height: OG_HEIGHT };
  }
  const renderUrl = url.replace("/storage/v1/object/public/", "/storage/v1/render/image/public/");
  return {
    url: `${renderUrl}?width=${OG_WIDTH}&height=${OG_HEIGHT}&resize=cover&quality=80`,
    width: OG_WIDTH,
    height: OG_HEIGHT,
  };
}

/** Builds a consistent title/description/OG/Twitter Metadata object for a
 * page. `path` must be the final locale-prefixed URL (e.g. "/en/terms",
 * not "/terms") so the canonical/og:url is correct - callers on the
 * marketing pages already have this since they render one fixed locale
 * per route; this file has no dynamic-URL awareness of its own.
 *
 * There's no single shared root layout to hang a site-wide `metadataBase`
 * off of (home/terms/privacy and the rest of the app are three
 * independent root layouts - see the /en migration plan) - every URL
 * here is written out in full instead of relying on that resolution. */
export function buildMetadata({
  title,
  description,
  path,
  locale,
  image,
  noIndex,
}: {
  title: string;
  description: string;
  /** Omit for a layout-level fallback that covers many different URLs
   * (e.g. (app)'s root layout, shared by /login, /create, /dashboard/**) -
   * canonical/og:url only make sense pinned to one specific page. */
  path?: string;
  locale: Locale;
  /** Omit width/height for a couple's own uploaded photo (arbitrary,
   * unrestricted resolution straight off a phone/DSLR) - resized down to
   * the standard OG size via ogImageFromStorageUrl below, so this no
   * longer needs a caller-supplied aspect ratio. Only the default branded
   * image sets these itself, already pre-sized. */
  image?: { url: string; width?: number; height?: number };
  noIndex?: boolean;
}): Metadata {
  const url = path ? `${SITE_URL}${path}` : undefined;
  const ogImage = image ? (image.width && image.height ? image : ogImageFromStorageUrl(image.url)) : DEFAULT_OG_IMAGE;
  return {
    title,
    description,
    ...(url ? { alternates: { canonical: url } } : {}),
    ...(noIndex ? { robots: { index: false, follow: false } } : {}),
    openGraph: {
      title,
      description,
      ...(url ? { url } : {}),
      siteName: SITE_NAME,
      locale: locale === "en" ? "en_GB" : "zh_Hant",
      type: "website",
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage.url],
    },
  };
}
