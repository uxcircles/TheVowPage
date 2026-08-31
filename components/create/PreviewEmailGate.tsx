"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { trackEvent } from "@/lib/analytics";
import { useLockBodyScroll } from "@/lib/useLockBodyScroll";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { authCopy, previewGateCopy } from "@/lib/i18n/dictionaries/auth";
import { footerCopy } from "@/lib/i18n/dictionaries/common";
import { marketingHref } from "@/lib/i18n/marketingPaths";

/** Lighter-touch gate than AuthModal - a visitor previewing their draft for
 * the first time leaves just an email (no password, no account) before
 * seeing the result. onUnlocked() runs even if the insert fails: a lead we
 * failed to capture shouldn't be the reason someone can't see their own
 * design. */
export function PreviewEmailGate({ onClose, onUnlocked }: { onClose: () => void; onUnlocked: () => void }) {
  const locale = useLocale();
  useLockBodyScroll();
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    const supabase = createClient();
    await supabase.from("preview_leads").insert({ email, locale });
    trackEvent("preview_unlocked");
    setPending(false);
    onUnlocked();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="w-full max-w-sm rounded bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-medium text-[var(--brand-gold)]">{previewGateCopy.title[locale]}</h2>
          <button type="button" onClick={onClose} className="text-[var(--brand-ink-soft)]">
            ✕
          </button>
        </div>
        <p className="mb-4 text-sm text-[var(--brand-ink-soft)]">{previewGateCopy.body[locale]}</p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <label className="flex flex-col gap-1 text-sm text-[var(--brand-ink-soft)]">
            {authCopy.email[locale]}
            <input
              type="email"
              required
              autoComplete="email"
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="rounded border border-[var(--brand-line)] px-3 py-2 text-foreground"
            />
          </label>

          <button
            type="submit"
            disabled={pending}
            className="mt-1 rounded bg-[var(--brand-gold)] px-4 py-2 text-white transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {pending ? previewGateCopy.submitPending[locale] : previewGateCopy.submit[locale]}
          </button>
        </form>

        <p className="mt-4 text-center text-xs text-[var(--brand-ink-soft)]">
          {authCopy.agreePrefix[locale]}{" "}
          <Link href={marketingHref("/terms", locale)} target="_blank" className="underline hover:text-[var(--brand-gold)]">
            {footerCopy.terms[locale]}
          </Link>{" "}
          {authCopy.and[locale]}{" "}
          <Link href={marketingHref("/privacy", locale)} target="_blank" className="underline hover:text-[var(--brand-gold)]">
            {footerCopy.privacy[locale]}
          </Link>
          {locale === "en" ? "." : "。"}
        </p>
      </div>
    </div>
  );
}
