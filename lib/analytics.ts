// Client-only - a no-op on the server (window is undefined during SSR) and
// a no-op before the visitor has granted cookie consent (window.gtag
// exists once GoogleAnalytics.tsx's inline script has run, but
// analytics_storage stays "denied" - see components/layout/
// GoogleAnalytics.tsx - so calls still queue harmlessly into a real GA
// property that just won't record them until/unless consent flips).
export const GA_MEASUREMENT_ID = "G-4WLKHRV6QQ";

export function trackEvent(name: string, params?: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  window.gtag?.("event", name, params);
}
