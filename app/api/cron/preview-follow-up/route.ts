import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendEmail } from "@/lib/email";
import { followUpEmailCopy } from "@/lib/i18n/dictionaries/followUpEmail";
import type { Locale } from "@/lib/i18n/shared";

// Triggered by Vercel Cron (see vercel.json) - Vercel signs every cron
// request with this same secret as a Bearer token, so this is the one
// thing standing between this endpoint and anyone who finds the URL and
// starts firing off emails to real leads.
function isAuthorized(request: Request): boolean {
  const auth = request.headers.get("authorization");
  return auth === `Bearer ${process.env.CRON_SECRET}`;
}

function renderEmailHtml(locale: Locale): string {
  const c = followUpEmailCopy;
  return `
    <div style="font-family: Georgia, serif; max-width: 480px; margin: 0 auto; color: #3c352c;">
      <h1 style="font-size: 20px; font-weight: 600;">${c.heading[locale]}</h1>
      <p style="font-size: 15px; line-height: 1.6;">${c.body[locale]}</p>
      <p style="margin: 28px 0;">
        <a href="https://thevowpage.com/create"
           style="display: inline-block; background: #a3835a; color: #fff; padding: 12px 24px; border-radius: 4px; text-decoration: none; font-size: 14px;">
          ${c.cta[locale]}
        </a>
      </p>
      <p style="font-size: 12px; color: #6b6156; line-height: 1.6;">${c.footnote[locale]}</p>
    </div>
  `;
}

export async function GET(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createAdminClient();
  const { data: leads, error } = await admin.rpc("get_preview_leads_due_for_follow_up");
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  let sent = 0;
  let failed = 0;
  for (const lead of leads ?? []) {
    const locale: Locale = lead.locale === "en" ? "en" : "zh";
    try {
      await sendEmail({
        to: lead.email,
        subject: followUpEmailCopy.subject[locale],
        html: renderEmailHtml(locale),
      });
      // Marked sent even if a later lead in this same batch fails, so a
      // retry of this run never double-emails someone it already reached.
      await admin.from("preview_leads").update({ follow_up_sent_at: new Date().toISOString() }).eq("id", lead.id);
      sent++;
    } catch {
      failed++;
    }
  }

  return NextResponse.json({ checked: leads?.length ?? 0, sent, failed });
}
