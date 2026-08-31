import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  // Only ever redirect to a same-site path - never follow an absolute or
  // protocol-relative `next` value, which would turn this into an open
  // redirect.
  const nextParam = searchParams.get("next");
  const next = nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : "/dashboard";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      // A one-shot marker for GoogleAuthEventTracker (rendered in
      // (app)/layout.tsx) to pick up and fire a GA login event from - this
      // route is a plain Route Handler with no browser/gtag access of its
      // own, and `next` varies per caller (plain /dashboard, or
      // /create?resume=1 from AuthModal's Google button), so building the
      // URL properly here is safer than string-concatenating a query
      // separator onto an unknown existing query string.
      const redirectUrl = new URL(next, origin);
      redirectUrl.searchParams.set("auth", "google");
      return NextResponse.redirect(redirectUrl);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=oauth`);
}
