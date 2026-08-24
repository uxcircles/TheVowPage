import { cookies } from "next/headers";
import { LOCALE_COOKIE, DEFAULT_LOCALE, type Locale } from "@/lib/i18n/shared";

export type { Locale };

/** Server Component only - next/headers' cookies() can't be bundled for
 * the edge proxy or Client Components. Use lib/i18n/shared.ts there.
 *
 * Note this cookie is not a reliable "no preference yet" signal even on a
 * visitor's very first request: proxy.ts stamps a default onto the
 * response (detected from Accept-Language, itself defaulting to zh when
 * absent) on every first visit to every route, and that stamped value is
 * visible here in the same request. A crawler with no Accept-Language
 * header - see isLinkPreviewBot in lib/linkPreviewBots.ts - therefore
 * always reads back as "zh", never as "no cookie". Callers that need to
 * tell those apart (e.g. OG tags wanting a wedding's own primary_locale)
 * can't do it from the cookie and should check the User-Agent instead. */
export async function getLocale(): Promise<Locale> {
  const store = await cookies();
  const value = store.get(LOCALE_COOKIE)?.value;
  return value === "en" ? "en" : DEFAULT_LOCALE;
}
