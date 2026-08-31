import Script from "next/script";

const GA_MEASUREMENT_ID = "G-4WLKHRV6QQ";

/** Standard GA4 gtag.js snippet, loaded via next/script rather than raw
 * <script> tags so Next.js can schedule it correctly (afterInteractive:
 * runs once the page is interactive, not blocking initial render, but
 * still early enough to catch the first pageview). Included once per root
 * layout - see (app)/layout.tsx, (marketing-zh)/layout.tsx and
 * (marketing-en)/en/layout.tsx - same placement as the existing Vercel
 * <Analytics />/<SpeedInsights /> components. */
export function GoogleAnalytics() {
  return (
    <>
      <Script async src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`} strategy="afterInteractive" />
      <Script id="ga4-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${GA_MEASUREMENT_ID}');
        `}
      </Script>
    </>
  );
}
