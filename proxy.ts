import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";
import { LOCALE_COOKIE, localeFromAcceptLanguage } from "@/lib/i18n/shared";
import { isMarketingPath } from "@/lib/i18n/marketingPaths";
import { CONSENT_REQUIRED_COOKIE, countryRequiresConsent } from "@/lib/consentRegions";

// The home/terms/privacy pages are statically pre-rendered per locale (see
// app/(marketing-zh) and app/(marketing-en)) rather than reading the locale
// cookie - zh stays at the bare path, en lives under /en. The blog index
// and posts follow the same scheme; isMarketingPath (shared with
// LanguageSwitcher) is the single list of which bare paths have an /en twin.

// Readable by client-side JS (not httpOnly) - GoogleAnalytics.tsx's inline
// script and CookieConsentBanner.tsx both read this via plain
// document.cookie, not Next's cookies()/headers() APIs, specifically so
// neither of them (nor the root layouts that render them) need to become
// dynamic - two of the three root layouts are deliberately static (see the
// /en split), and reading a Dynamic API in a Server Component there would
// silently undo that. Set fresh on every request (not just first-visit,
// unlike LOCALE_COOKIE) since this reflects current network geo rather
// than a stored preference - there's nothing to preserve across a visitor
// changing location.
function setConsentRequiredCookie(response: NextResponse, request: NextRequest) {
  const countryCode = request.headers.get("x-vercel-ip-country");
  const requiresConsent = countryRequiresConsent(countryCode);
  response.cookies.set(CONSENT_REQUIRED_COOKIE, requiresConsent ? "1" : "0", {
    path: "/",
    maxAge: 86400,
    sameSite: "lax",
  });
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Existing cookie wins; a first-ever visit (no cookie yet) falls back to
  // detecting from the browser's Accept-Language header. Using this
  // resolved `locale` (rather than the raw cookie) for the redirect check
  // below means a first-time English-browser visitor gets sent to /en on
  // *this* request - not just remembered for the next one, which was the
  // bug: the old code only set the cookie from Accept-Language *after*
  // already deciding (based on the not-yet-set cookie) not to redirect.
  const cookieLocale = request.cookies.get(LOCALE_COOKIE)?.value;
  const isFirstVisit = !cookieLocale;
  const locale = cookieLocale ?? localeFromAcceptLanguage(request.headers.get("accept-language"));

  // A visitor whose locale is "en" (saved or just detected) hitting a bare
  // marketing URL (e.g. a bookmarked "/" or a link from search results)
  // still expects the English site - send them to the /en equivalent so
  // they don't land on the Chinese static page.
  if (isMarketingPath(pathname) && locale === "en") {
    const url = request.nextUrl.clone();
    url.pathname = pathname === "/" ? "/en" : `/en${pathname}`;
    const redirectResponse = NextResponse.redirect(url);
    if (isFirstVisit) {
      redirectResponse.cookies.set(LOCALE_COOKIE, locale, { path: "/", maxAge: 31536000, sameSite: "lax" });
    }
    setConsentRequiredCookie(redirectResponse, request);
    return redirectResponse;
  }

  const response = await updateSession(request);

  // First visit (no saved preference yet): remember the detected default
  // so it doesn't need to be redetected on every request.
  if (isFirstVisit) {
    response.cookies.set(LOCALE_COOKIE, locale, { path: "/", maxAge: 31536000, sameSite: "lax" });
  }

  setConsentRequiredCookie(response, request);

  // Visiting the English marketing pages directly (rather than switching
  // via LanguageSwitcher, which navigates instead of setting the cookie)
  // should still leave the visitor in English once they click through to a
  // cookie-based page like /create or /login - force the cookie to "en"
  // here rather than only setting it when absent, unlike the branch above.
  if (pathname === "/en" || pathname.startsWith("/en/")) {
    response.cookies.set(LOCALE_COOKIE, "en", { path: "/", maxAge: 31536000, sameSite: "lax" });
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
