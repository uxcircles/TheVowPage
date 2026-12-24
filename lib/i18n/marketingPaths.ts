import type { Locale } from "./shared";

/** The homepage, /terms and /privacy are statically pre-rendered per
 * locale (see app/(marketing-zh) and app/(marketing-en)) rather than
 * reading the locale cookie - Chinese stays at the bare path, English
 * lives under /en. Any link to one of these three pages, from anywhere in
 * the app, needs to resolve to the variant matching the current locale -
 * (The blog index and posts follow the same scheme.) Otherwise an English-locale visitor clicking "Terms" from, say, the
 * login page would land on the Chinese-only /terms. */
export type MarketingPath = "/" | "/terms" | "/privacy" | "/blog" | `/blog/${string}` | `/authors/${string}`;

/** True for any path (in its bare, zh-shaped form) that has a static
 * zh/en pair - the three fixed pages plus the blog index and its posts.
 * Shared by proxy.ts and LanguageSwitcher so both agree on which URLs get
 * the /en treatment. */
export function isMarketingPath(path: string): path is MarketingPath {
  return path === "/" || path === "/terms" || path === "/privacy" || path === "/blog" || /^\/(blog|authors)\/[a-z0-9-]+$/.test(path);
}

export function marketingHref(path: MarketingPath, locale: Locale): string {
  if (locale === "zh") return path;
  return path === "/" ? "/en" : `/en${path}`;
}
