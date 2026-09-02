import { CONSENT_REQUIRED_COOKIE } from "@/lib/consentRegions";

// Shared between the inline gtag script (components/layout/GoogleAnalytics.tsx,
// which reads this before React ever hydrates) and the banner that writes
// it (components/layout/CookieConsentBanner.tsx) - kept in one place so
// the two can't drift onto different key names.
export const COOKIE_CONSENT_KEY = "cookie-consent";
export type CookieConsentChoice = "granted" | "denied";

/** Reads the plain (non-httpOnly) cookie proxy.ts sets from the visitor's
 * network geo (see lib/consentRegions.ts) - client-side document.cookie,
 * not Next's cookies()/headers(), so reading it never forces a Server
 * Component into dynamic rendering. Missing (no proxy.ts has run yet, or a
 * non-Vercel host) defaults to true - the safer direction to guess wrong
 * in. */
export function isConsentRequiredForThisVisitor(): boolean {
  if (typeof document === "undefined") return true;
  const match = document.cookie.match(new RegExp(`(?:^|; )${CONSENT_REQUIRED_COOKIE}=([^;]*)`));
  return match ? match[1] !== "0" : true;
}

declare global {
  interface Window {
    // Defined by the inline script in GoogleAnalytics.tsx before this ever
    // runs - guarded as optional since a browser with an ad blocker (or
    // one that hasn't run that script yet) may not have it.
    gtag?: (...args: unknown[]) => void;
  }
}

/** Persists the visitor's choice and tells gtag about it immediately, so
 * the *current* page load's analytics hit (not just the next one) respects
 * whatever was just chosen - GoogleAnalytics.tsx's own default only covers
 * the choice made on a *previous* visit. */
export function applyCookieConsent(choice: CookieConsentChoice) {
  try {
    localStorage.setItem(COOKIE_CONSENT_KEY, choice);
  } catch {
    // Private browsing / storage disabled - the choice just won't be
    // remembered for next time; still apply it to this page load below.
  }
  window.gtag?.("consent", "update", { analytics_storage: choice });
}
