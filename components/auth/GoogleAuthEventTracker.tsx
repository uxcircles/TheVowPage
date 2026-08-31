"use client";

import { Suspense, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { trackEvent } from "@/lib/analytics";

// Fires once for the `?auth=google` marker app/auth/callback/route.ts adds
// to its redirect on a successful OAuth round trip, then strips it -
// mirrors the `?checkout=success` pattern in WeddingChrome.tsx. Rendered
// once, high up in (app)/layout.tsx, so it catches the landing regardless
// of which page `next` pointed at (plain /dashboard, or /create?resume=1
// from AuthModal's Google button).
//
// Simplification: this always fires "login", not "sign_up" - Supabase's
// OAuth callback doesn't cheaply distinguish a brand-new account from a
// returning one at this point, and getting that wrong (e.g. double-firing
// both) would pollute both funnels worse than slightly undercounting
// Google sign-ups.
function GoogleAuthEventTrackerInner() {
  const searchParams = useSearchParams();
  useEffect(() => {
    if (searchParams.get("auth") !== "google") return;
    trackEvent("login", { method: "google" });
    // Strip only this param, not the whole query string - unlike
    // OAuthErrorNotice/CheckoutSuccessNotice's equivalent cleanup, `next`
    // here can legitimately carry another param alongside this one (e.g.
    // /create?resume=1, which DraftEditor.tsx still needs to read after
    // this runs).
    const url = new URL(window.location.href);
    url.searchParams.delete("auth");
    window.history.replaceState(null, "", `${url.pathname}${url.search}`);
  }, [searchParams]);
  return null;
}

export function GoogleAuthEventTracker() {
  return (
    <Suspense fallback={null}>
      <GoogleAuthEventTrackerInner />
    </Suspense>
  );
}
