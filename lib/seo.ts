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
  languagePaths,
  article,
  keywords,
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
  /** Both locale variants of this page (e.g. { zh: "/terms", en:
   * "/en/terms" }) - emitted as hreflang alternates so search engines
   * serve each language's searchers the right URL instead of treating the
   * pair as duplicates. zh doubles as x-default (the site's default). */
  languagePaths?: Record<Locale, string>;
  /** Switches og:type to "article" and adds its published/modified times. */
  article?: { publishedTime: string; modifiedTime: string };
  keywords?: string[];
}): Metadata {
  const url = path ? `${SITE_URL}${path}` : undefined;
  const ogImage = image ? (image.width && image.height ? image : ogImageFromStorageUrl(image.url)) : DEFAULT_OG_IMAGE;
  return {
    title,
    description,
    ...(keywords?.length ? { keywords } : {}),
    ...(url || languagePaths
      ? {
          alternates: {
            ...(url ? { canonical: url } : {}),
            ...(languagePaths
              ? {
                  languages: {
                    "zh-Hant": `${SITE_URL}${languagePaths.zh}`,
                    "en-GB": `${SITE_URL}${languagePaths.en}`,
                    "x-default": `${SITE_URL}${languagePaths.zh}`,
                  },
                }
              : {}),
          },
        }
      : {}),
    ...(noIndex ? { robots: { index: false, follow: false } } : {}),
    openGraph: {
      title,
      description,
      ...(url ? { url } : {}),
      siteName: SITE_NAME,
      locale: locale === "en" ? "en_GB" : "zh_Hant",
      ...(article
        ? { type: "article", publishedTime: article.publishedTime, modifiedTime: article.modifiedTime }
        : { type: "website" }),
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

/** Serialises a JSON-LD object for a <script type="application/ld+json">,
 * escaping "<" so no string inside can close the script tag early (per
 * Next's JSON-LD guide). */
export function jsonLdHtml(data: unknown): { __html: string } {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}

export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

/** Site-wide entities, emitted on the home pages. Gives search and AI
 * engines a single, unambiguous description of what The Vow Page is, who
 * runs it and what it costs - the facts they most often need to quote. */
export function siteJsonLd(locale: Locale) {
  const en = locale === "en";
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": ORGANIZATION_ID,
        name: "The Vow Page",
        alternateName: "摯頁",
        url: SITE_URL,
        logo: `${SITE_URL}/icon.png`,
        legalName: "UX CIRCLES Ltd",
        address: {
          "@type": "PostalAddress",
          streetAddress: "71-75 Shelton Street, Covent Garden",
          addressLocality: "London",
          postalCode: "WC2H 9JQ",
          addressCountry: "GB",
        },
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        url: SITE_URL,
        name: SITE_NAME,
        inLanguage: ["zh-Hant", "en-GB"],
        publisher: { "@id": ORGANIZATION_ID },
      },
      {
        "@type": "WebApplication",
        name: en ? "The Vow Page - online wedding invitations" : "The Vow Page 摯頁 電子喜帖",
        url: en ? `${SITE_URL}/en` : SITE_URL,
        applicationCategory: "LifestyleApplication",
        operatingSystem: "Web",
        inLanguage: en ? "en-GB" : "zh-Hant",
        description: en
          ? "Create a digital wedding invitation with a wax-seal envelope reveal and scratch-card date reveal, collect RSVPs online, manage your guest list and share wedding photos. Free to design and preview; £39 one-off to publish, with no limit on guests."
          : "製作具備封蠟拆信封與刮刮卡揭曉婚期效果的電子喜帖，線上收集 RSVP、管理賓客名單並分享婚紗相簿。免費設計與預覽，發布一次性 £39，賓客人數不限。",
        offers: {
          "@type": "Offer",
          price: "39.00",
          priceCurrency: "GBP",
          description: en ? "One-off payment to publish one invitation, live for one year" : "單份喜帖一次性發布費用，公開瀏覽期一年",
        },
        featureList: en
          ? ["Wax-seal envelope reveal", "Scratch-card date reveal", "Online RSVP form", "Guest list and RSVP CSV export", "Automatic venue map and time zone", "Photo gallery", "Bilingual Chinese/English invitations", "Custom invitation URL"]
          : ["封蠟拆信封動畫", "刮刮卡揭曉婚期", "線上 RSVP 表單", "賓客名單與 RSVP 匯出 CSV", "自動場地地圖與時區", "婚紗相簿", "中英雙語喜帖", "自訂喜帖網址"],
        provider: { "@id": ORGANIZATION_ID },
      },
    ],
  };
}

export function faqJsonLd(faqs: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}
