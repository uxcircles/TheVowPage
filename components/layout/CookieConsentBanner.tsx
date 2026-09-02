"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Locale } from "@/lib/i18n/shared";
import { marketingHref } from "@/lib/i18n/marketingPaths";
import { cookieConsentCopy } from "@/lib/i18n/dictionaries/common";
import {
  COOKIE_CONSENT_KEY,
  applyCookieConsent,
  isConsentRequiredForThisVisitor,
  type CookieConsentChoice,
} from "@/lib/cookieConsent";

/** Bottom bar shown once, the first time a browser visits with no stored
 * choice yet - and only for a visitor whose network geo actually requires
 * asking (EEA/UK; see proxy.ts and lib/consentRegions.ts). Starts hidden
 * (`choice === null`) on both server and initial client render - reading
 * localStorage has to happen in an effect, so rendering the banner
 * unconditionally on first paint would show it even to a returning
 * visitor who already chose, for one flash of a frame. */
type BannerState = "loading" | CookieConsentChoice | "unset" | "not-required";

export function CookieConsentBanner({ locale }: { locale: Locale }) {
  const [state, setState] = useState<BannerState>("loading");

  useEffect(() => {
    if (!isConsentRequiredForThisVisitor()) {
      setState("not-required");
      return;
    }
    let stored: string | null = null;
    try {
      stored = localStorage.getItem(COOKIE_CONSENT_KEY);
    } catch {
      // Private browsing / storage disabled - treat as "no choice yet",
      // same as a first-ever visit.
    }
    setState(stored === "granted" || stored === "denied" ? stored : "unset");
  }, []);

  function choose(next: CookieConsentChoice) {
    applyCookieConsent(next);
    setState(next);
  }

  if (state !== "unset") return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-[var(--brand-line)] bg-white/95 px-6 py-4 backdrop-blur sm:px-10">
      <div className="mx-auto flex max-w-4xl flex-col items-center justify-between gap-3 sm:flex-row">
        <p className="text-sm text-[var(--brand-ink-soft)]">
          {cookieConsentCopy.body[locale]}{" "}
          <Link href={marketingHref("/privacy", locale)} target="_blank" className="underline hover:text-[var(--brand-gold)]">
            {cookieConsentCopy.privacyLink[locale]}
          </Link>
        </p>
        <div className="flex shrink-0 gap-3">
          <button
            type="button"
            onClick={() => choose("denied")}
            className="rounded border border-[var(--brand-line)] px-4 py-2 text-sm text-[var(--brand-ink-soft)] transition-colors hover:border-[var(--brand-gold)] hover:text-[var(--brand-gold)]"
          >
            {cookieConsentCopy.reject[locale]}
          </button>
          <button
            type="button"
            onClick={() => choose("granted")}
            className="rounded bg-[var(--brand-gold)] px-4 py-2 text-sm text-white transition-opacity hover:opacity-90"
          >
            {cookieConsentCopy.accept[locale]}
          </button>
        </div>
      </div>
    </div>
  );
}
