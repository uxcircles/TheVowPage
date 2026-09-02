import Script from "next/script";
import { COOKIE_CONSENT_KEY } from "@/lib/cookieConsent";
import { CONSENT_REQUIRED_COOKIE } from "@/lib/consentRegions";
import { GA_MEASUREMENT_ID } from "@/lib/analytics";

/** Standard GA4 gtag.js snippet, loaded via next/script rather than raw
 * <script> tags so Next.js can schedule it correctly (afterInteractive:
 * runs once the page is interactive, not blocking initial render, but
 * still early enough to catch the first pageview). Included once per root
 * layout - see (app)/layout.tsx, (marketing-zh)/layout.tsx and
 * (marketing-en)/en/layout.tsx - same placement as the existing Vercel
 * <Analytics />/<SpeedInsights /> components.
 *
 * Wired up to Google's Consent Mode: analytics_storage defaults to
 * "denied" for a visitor whose network geo requires it (EEA/UK - see
 * proxy.ts and lib/consentRegions.ts) unless this browser already chose
 * "granted" via CookieConsentBanner on an earlier visit; everywhere else
 * defaults straight to "granted" - GA itself flagged a 0% consent rate
 * for non-EEA/UK traffic as a red flag, since none of that traffic was
 * ever legally required to be asked in the first place. Both the geo cookie
 * and the stored choice are read directly from document.cookie/localStorage
 * here, in plain JS, because this has to run before React hydrates and
 * decide the *default* gtag sends with its very first hit, not just after
 * the banner's own effect runs. ad_storage/ad_user_data/ad_personalization
 * stay denied outright regardless of region - the Service doesn't run ads
 * or remarketing, so there's nothing to ask consent for there yet. */
export function GoogleAnalytics() {
  return (
    <>
      <Script async src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`} strategy="afterInteractive" />
      <Script id="ga4-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          var storedConsent;
          try { storedConsent = localStorage.getItem('${COOKIE_CONSENT_KEY}'); } catch (e) { storedConsent = null; }
          var consentRequiredMatch = document.cookie.match(/(?:^|; )${CONSENT_REQUIRED_COOKIE}=([^;]*)/);
          var consentRequired = consentRequiredMatch ? consentRequiredMatch[1] !== '0' : true;
          gtag('consent', 'default', {
            ad_storage: 'denied',
            ad_user_data: 'denied',
            ad_personalization: 'denied',
            analytics_storage: (!consentRequired || storedConsent === 'granted') ? 'granted' : 'denied'
          });
          gtag('js', new Date());
          gtag('config', '${GA_MEASUREMENT_ID}');
        `}
      </Script>
    </>
  );
}
