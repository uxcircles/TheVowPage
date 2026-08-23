import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

// Link-preview/share bots that need to actually fetch a /w/[slug] page to
// build the og:image/title/description card the couple sees when *they*
// paste their own link somewhere - unlike a real search-engine crawler,
// these don't index anything on their own, and the page's own per-page
// noIndex (see generateMetadata in app/(app)/w/[slug]/page.tsx) still
// applies regardless of whether the fetch happens. Facebook in particular
// enforces this robots.txt disallow rather than just ignoring it as
// advisory - confirmed live via the Sharing Debugger, which reported a 403
// "Bad Response Code" with "could be due to a robots.txt block" for
// wedding-Joe-Lillian-Smith before this allowlist existed.
const LINK_PREVIEW_BOT_USER_AGENTS = [
  "facebookexternalhit",
  "Facebot",
  "Twitterbot",
  "LinkedInBot",
  "Slackbot",
  "Slackbot-LinkExpanding",
  "WhatsApp",
  "TelegramBot",
  "Discordbot",
  "redditbot",
  "Pinterestbot",
  "Applebot",
  "SkypeUriPreview",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // /w/[slug] pages carry a couple's own private event details (date,
        // exact venue) - each page already sets a per-page noIndex too (see
        // generateMetadata in app/(app)/w/[slug]/page.tsx), but disallowing
        // the crawl here as well means it's never fetched in the first
        // place. /dashboard is behind auth anyway; disallowing it here just
        // keeps crawlers from wasting time on 401s.
        disallow: ["/w/", "/dashboard"],
      },
      // One block per bot (not one block with a stacked User-agent list) -
      // some parsers, Facebook's included per unconfirmed reports, only
      // reliably apply rules grouped under a single User-agent line.
      ...LINK_PREVIEW_BOT_USER_AGENTS.map((userAgent) => ({ userAgent, allow: "/" })),
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
