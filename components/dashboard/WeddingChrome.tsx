"use client";

import {
  createContext,
  Suspense,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
  type Dispatch,
  type SetStateAction,
} from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { setWeddingStatus } from "@/lib/actions/weddings";
import { createCheckoutSession } from "@/lib/actions/billing";
import { ClassicTemplate } from "@/components/templates/classic/ClassicTemplate";
import { localizedText, type ClassicTemplateData } from "@/components/templates/classic/types";
import { VowPlayTemplate, type VowplayPhotos, type VowplayMoment } from "@/components/templates/vowplay/VowPlayTemplate";
import { AccountMenu } from "@/components/dashboard/AccountMenu";
import { LocaleProvider, useLocale } from "@/components/i18n/LocaleProvider";
import { PreviewLocaleToggle } from "@/components/ui/PreviewLocaleToggle";
import type { Locale } from "@/lib/i18n/shared";
import { chromeCopy } from "@/lib/i18n/dictionaries/dashboard";
import { useToast } from "@/components/ui/Toast";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { ArrowLeftIcon } from "@/components/ui/ArrowLeftIcon";

function ShieldIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      className="h-3.5 w-3.5 shrink-0"
      aria-hidden="true"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 3.5l7 2.5v5.5c0 4.5-3 8-7 9.5-4-1.5-7-5-7-9.5V6l7-2.5Z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4.5" />
    </svg>
  );
}

type SaveBarState = {
  formId: string;
  pending: boolean;
  error?: string;
  success?: boolean;
} | null;

export type PreviewSnapshot = {
  templateId: string;
  data: ClassicTemplateData;
  vowplayPhotos: VowplayPhotos;
  // Episode titles/synopses save immediately on blur via their own server
  // action (see VowplayMomentTitles), not through this form's submission -
  // so the snapshot just passes through whatever's already saved, same as
  // momentPhotoUrls itself. Guestbook has nothing to preview (it's guest-
  // submitted, unrelated to the couple's own in-progress edits), so the
  // live preview always shows it empty rather than faking entries.
  vowplayMoments: VowplayMoment[];
};
type PreviewSnapshotFn = (() => PreviewSnapshot) | null;

const EditChromeContext = createContext<{
  saveBar: SaveBarState;
  setSaveBar: (s: SaveBarState) => void;
  setPreviewSnapshot: Dispatch<SetStateAction<PreviewSnapshotFn>>;
  setDirty: (d: boolean) => void;
} | null>(null);

/** Lets a form deep in the tree (e.g. WeddingEditForm) publish its
 * save/pending/error state up into the shared bottom action bar, so the
 * "儲存" button can live in the same bar as 預覽/發布 instead of the form
 * rendering its own separate fixed bar. Registers on mount, clears on
 * unmount (so switching tabs away from the form doesn't leave a stale
 * 儲存 button behind). */
export function useEditSaveBar(
  state: Omit<NonNullable<SaveBarState>, "formId"> & { formId: string },
) {
  // Depend on setSaveBar itself (a stable useState setter, never changes
  // identity), not the wrapping context object - that object's identity
  // changes whenever saveBar updates, which would otherwise re-fire this
  // effect on every registration and create a render loop.
  const setSaveBar = useContext(EditChromeContext)?.setSaveBar;
  const { formId, pending, error, success } = state;
  useEffect(() => {
    setSaveBar?.({ formId, pending, error, success });
    return () => setSaveBar?.(null);
  }, [setSaveBar, formId, pending, error, success]);
}

/** Lets the edit form register a function that snapshots its current
 * (possibly unsaved) field values into a PreviewSnapshot (template choice +
 * ClassicTemplateData + VowPlay's extra guest-picker photos), so "預覽喜帖"
 * can show a live draft preview - matching /create's behavior - instead of
 * only ever showing the last-saved public page. Only registered while the
 * 內容編輯 tab is mounted; other tabs have nothing to preview, so the
 * button (and the whole bottom bar, once that's all it held) just doesn't
 * render there. */
export function useEditPreview(getSnapshot: () => PreviewSnapshot) {
  const setPreviewSnapshot = useContext(EditChromeContext)?.setPreviewSnapshot;
  // Registration only needs to happen once (see useEditSaveBar above for why
  // depending on setSaveBar/setPreviewSnapshot itself avoids re-registering
  // every render) - but getSnapshot is a fresh closure every render, closing
  // over the form's latest field values. Keeping it in a ref and having the
  // registered wrapper read through the ref means the effect can register
  // just once while still always calling the *current* snapshot logic.
  const getSnapshotRef = useRef(getSnapshot);
  useEffect(() => {
    getSnapshotRef.current = getSnapshot;
  });

  useEffect(() => {
    const stableSnapshot = () => getSnapshotRef.current();
    setPreviewSnapshot?.(() => stableSnapshot);
    return () => setPreviewSnapshot?.(null);
  }, [setPreviewSnapshot]);
}

/** Raw access to the shared dirty flag, so the chrome can warn before a tab
 * switch, the "← 返回" link, or a browser close/refresh/back throws away
 * unsaved changes. A plain setter rather than a single "report my dirty
 * state" hook because the fields that need to mark it live in more than
 * one component: most of the form's own inputs (WeddingEditForm, via a
 * single delegated input/change listener) but also the theme/seal/moments
 * pickers, which render as sibling EditorCards *outside* the actual
 * &lt;form&gt; DOM subtree (they only associate via the `form=` attribute
 * for submission), so a listener on the form itself never sees their
 * changes - each caller flips this on directly instead. */
export function useSetDirty() {
  return useContext(EditChromeContext)?.setDirty ?? (() => {});
}

// Reads the `?checkout=success` param Stripe Checkout's success_url redirects
// here with (see lib/actions/billing.ts). Isolated in its own component so
// useSearchParams's Suspense requirement doesn't force the rest of the chrome
// to bail out of static rendering, matching OAuthErrorNotice/DeletedNotice.
function CheckoutSuccessNotice() {
  const locale = useLocale();
  const searchParams = useSearchParams();
  const showToast = useToast();
  useEffect(() => {
    if (searchParams.get("checkout") !== "success") return;
    showToast(chromeCopy.checkoutSuccess[locale], "success");
    window.history.replaceState(null, "", window.location.pathname);
  }, [searchParams, showToast, locale]);
  return null;
}

export function WeddingChrome({
  weddingId,
  groomName,
  groomNameEn,
  brideName,
  brideNameEn,
  bilingualEnabled,
  groomLabel,
  brideLabel,
  status,
  plan,
  expiresAt,
  tabs,
  children,
  email,
  displayName,
  avatarUrl,
  hasPassword,
}: {
  weddingId: string;
  groomName: string;
  groomNameEn: string;
  brideName: string;
  brideNameEn: string;
  bilingualEnabled: boolean;
  groomLabel: string;
  brideLabel: string;
  status: string;
  plan: string;
  expiresAt: string | null;
  tabs: { href: string; label: string }[];
  children: React.ReactNode;
  email: string;
  displayName: string | null;
  avatarUrl: string | null;
  hasPassword: boolean;
}) {
  const locale = useLocale();
  // This is the admin's own dashboard header, not the guest-facing
  // invitation - so it follows *this* locale (whichever language the
  // admin is currently browsing the dashboard in), not a guest's.
  const groomDisplay = localizedText(groomName, groomNameEn, locale, bilingualEnabled);
  const brideDisplay = localizedText(brideName, brideNameEn, locale, bilingualEnabled);
  const pathname = usePathname();
  const router = useRouter();
  const showToast = useToast();
  const [saveBar, setSaveBar] = useState<SaveBarState>(null);
  const [previewSnapshot, setPreviewSnapshot] =
    useState<PreviewSnapshotFn>(null);
  const [dirty, setDirty] = useState(false);
  const contextValue = useMemo(
    () => ({ saveBar, setSaveBar, setPreviewSnapshot, setDirty }),
    [saveBar],
  );
  const [previewData, setPreviewData] = useState<PreviewSnapshot | null>(
    null,
  );
  // Independent from the admin's own site locale (`locale` above) -
  // overrides only the preview's own LocaleProvider below, so switching
  // it to see the English version never touches the dashboard's actual
  // language setting.
  const [previewLocale, setPreviewLocale] = useState<Locale>(locale);
  const [isPublished, setIsPublished] = useState(status === "published");
  const [publishPending, startPublishTransition] = useTransition();
  const isPaid = plan !== "draft";
  const expiryDate = expiresAt ? new Date(expiresAt) : null;
  const isExpired = Boolean(expiryDate && expiryDate < new Date());
  const expiryLabel = expiryDate
    ? `${expiryDate.getFullYear()}/${String(expiryDate.getMonth() + 1).padStart(2, "0")}/${String(
        expiryDate.getDate()
      ).padStart(2, "0")}`
    : null;
  // Guests and RSVP tabs register neither, so there's nothing for this bar
  // to show - both hooks below register their state as null on unmount,
  // so switching tabs clears these correctly.
  const showBottomBar = Boolean(saveBar || previewSnapshot);

  // Closing the tab, refreshing, or typing a new URL bypasses React/Next
  // entirely - only the browser's own beforeunload prompt can catch that.
  // Its text is browser-controlled (can't be customized in modern
  // browsers), which is a platform limitation, not a bug.
  useEffect(() => {
    if (!dirty) return;
    function handleBeforeUnload(e: BeforeUnloadEvent) {
      e.preventDefault();
    }
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [dirty]);

  // In-app navigation (the "← 返回" link, the tab bar) is client-side
  // routing, which beforeunload never sees - guard it separately so
  // switching tabs with unsaved text doesn't silently discard it. Uses the
  // same ConfirmDialog as deleting a draft wedding, not the native
  // window.confirm() browser dialog: this navigation is fully within our
  // own control (unlike beforeunload's dialog, which the browser owns and
  // won't let a page restyle), so there's no reason to fall back to the
  // plain OS box here when it'd look out of place next to the rest of the
  // dashboard's styling.
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  function guardNavigation(e: React.MouseEvent, href: string) {
    if (!dirty) return;
    e.preventDefault();
    setPendingHref(href);
  }

  // Fires a toast on the pending->not-pending edge (not just whenever
  // success/error is truthy) since saveBar.success/error stays set until
  // the next submit - without edge detection this would show every time
  // any part of the chrome re-renders, not just right after a save.
  const wasPendingRef = useRef(false);
  useEffect(() => {
    const isPending = Boolean(saveBar?.pending);
    const justFinished = wasPendingRef.current && !isPending;
    wasPendingRef.current = isPending;
    if (!justFinished) return;
    if (saveBar?.success) showToast(chromeCopy.saved[locale], "success");
    else if (saveBar?.error) showToast(saveBar.error, "error");
  }, [saveBar?.pending, saveBar?.success, saveBar?.error, showToast]);

  function togglePublish() {
    // Turning it on for the first time on a still-draft (unpaid) plan sends
    // the couple to Stripe Checkout instead of publishing directly; the
    // webhook flips `plan` once payment succeeds, and this button becomes a
    // normal publish toggle from then on.
    if (!isPublished && !isPaid) {
      startPublishTransition(async () => {
        const result = await createCheckoutSession(weddingId);
        if ("error" in result) {
          showToast(result.error, "error");
        } else {
          window.location.href = result.url;
        }
      });
      return;
    }
    const next = isPublished ? "draft" : "published";
    startPublishTransition(async () => {
      try {
        await setWeddingStatus(weddingId, next);
        setIsPublished(next === "published");
      } catch {
        showToast(chromeCopy.publishToggleFailed[locale], "error");
      }
    });
  }

  // Only ever called from the preview button below, which is itself only
  // rendered when previewSnapshot is registered (the 內容編輯 tab) - guests
  // and RSVP tabs have nothing to preview, so the button (and once that's
  // the only thing left, the whole bottom bar) just doesn't render there.
  function handlePreviewClick() {
    if (!previewSnapshot) return;
    setPreviewData(previewSnapshot());
    // The preview reuses the real window scroll (not a new scroll
    // container), so without this it opens wherever the editor form
    // happened to be scrolled to instead of the envelope at the top.
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  return (
    <EditChromeContext.Provider value={contextValue}>
      <Suspense fallback={null}>
        <CheckoutSuccessNotice />
      </Suspense>
      {previewData &&
        createPortal(
          // Portaled straight to <body>, escaping the dashboard layout's own
          // <header> and its max-w-4xl <main> - without this the preview
          // rendered nested inside them, so the outer "← 返回" header stayed
          // visible above it and the theme background was capped at that
          // narrow content width instead of the full page. Positioned
          // (not fixed) so it still scrolls with the real window, which
          // ClassicTemplate's scroll-driven reveals depend on.
          <div className="absolute left-0 top-0 z-[1000] w-screen">
            <button
              type="button"
              onClick={() => setPreviewData(null)}
              className="fixed right-4 top-4 z-[1001] rounded-full bg-white px-4 py-2 text-sm shadow-lg hover:opacity-90"
            >
              {chromeCopy.backToEditing[locale]}
            </button>
            {previewData.data.bilingualEnabled && (
              <PreviewLocaleToggle
                value={previewLocale}
                onChange={setPreviewLocale}
                className="fixed right-4 top-16 z-[1001]"
              />
            )}
            <LocaleProvider locale={previewLocale}>
              {previewData.templateId === "vowplay" ? (
                <VowPlayTemplate
                  data={previewData.data}
                  vowplayPhotos={previewData.vowplayPhotos}
                  vowplayMoments={previewData.vowplayMoments}
                  guestbookMessages={[]}
                  locale={previewLocale}
                />
              ) : (
                <ClassicTemplate data={previewData.data} />
              )}
            </LocaleProvider>
          </div>,
          document.body,
        )}
      {/* The editor stays mounted (just hidden) during preview, rather than
          being unmounted/swapped like /create's preview - most fields here
          are uncontrolled inputs holding their live-typed value only in the
          DOM, so unmounting would silently wipe out anything typed but not
          yet saved. display:none also removes it from layout entirely, so
          the preview above still gets the real window scroll it needs for
          ClassicTemplate's scroll-driven animations. */}
      <div className={previewData ? "hidden" : ""}>
        <div className="-mx-6 border-b border-[var(--brand-line)] bg-[var(--background)]/95 px-6 backdrop-blur sm:sticky sm:top-0 sm:z-30">
          <div className="mx-auto max-w-4xl pt-3">
            <div className="flex items-center justify-between">
              <Link
                href="/dashboard"
                onClick={(e) => guardNavigation(e, "/dashboard")}
                className="inline-flex items-center gap-1 text-sm text-[var(--brand-gold)]"
              >
                <ArrowLeftIcon className="h-4 w-4 shrink-0" />
                {chromeCopy.back[locale]}
              </Link>
              <AccountMenu
                email={email}
                displayName={displayName}
                avatarUrl={avatarUrl}
                hasPassword={hasPassword}
              />
            </div>
            <h1 className="mt-1.5 text-2xl font-medium text-foreground">
              {groomDisplay || groomLabel} ＆ {brideDisplay || brideLabel}
            </h1>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm">
              <StatusBadge
                published={isPublished}
                label={isPublished ? chromeCopy.published[locale] : chromeCopy.draft[locale]}
              />
              {expiryLabel && (
                <span className={isExpired ? "text-[var(--brand-error)]" : "text-[var(--brand-ink-soft)]"}>
                  {isExpired ? chromeCopy.expired[locale] : `${chromeCopy.validUntilPrefix[locale]}${expiryLabel}`}
                </span>
              )}
            </div>
            <nav className="mt-5 flex gap-6">
              {tabs.map((tab) => {
                const active = pathname === tab.href;
                return (
                  <Link
                    key={tab.href}
                    href={tab.href}
                    onClick={(e) => guardNavigation(e, tab.href)}
                    className={`border-b-2 pb-2 text-sm transition-colors ${
                      active
                        ? "border-[var(--brand-gold)] font-medium text-foreground"
                        : "border-transparent text-[var(--brand-ink-soft)] hover:text-[var(--brand-gold)]"
                    }`}
                  >
                    {tab.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>

        <div className={`mx-auto max-w-4xl pt-8 ${showBottomBar ? "pb-44 sm:pb-28" : "pb-8"}`}>
          {children}
        </div>

        {showBottomBar && (
          <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--brand-line)] bg-[var(--background)]/95 backdrop-blur">
            <div className="mx-auto flex max-w-4xl flex-col items-center gap-1 px-6 py-3 sm:items-end">
              <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center sm:justify-end sm:gap-3">
                {/* Save/Preview group as their own row on mobile (so the
                    long "Pay to publish" label below always gets the full
                    width it needs and never wraps); sm:contents drops this
                    wrapper from the box model at that breakpoint so both
                    buttons rejoin the single right-aligned row instead. */}
                {(saveBar || previewSnapshot) && (
                  <div className="flex gap-2 sm:contents">
                    {saveBar && (
                      <button
                        type="submit"
                        form={saveBar.formId}
                        disabled={saveBar.pending}
                        className={
                          isPublished
                            ? "flex-1 rounded bg-[var(--brand-gold)] px-6 py-2.5 text-white transition-opacity hover:opacity-90 disabled:opacity-60 sm:flex-none"
                            : "flex-1 rounded border border-[var(--brand-line)] px-6 py-2.5 text-[var(--brand-ink-soft)] transition-colors hover:border-[var(--brand-gold)] hover:text-[var(--brand-gold)] disabled:opacity-60 sm:flex-none"
                        }
                      >
                        {saveBar.pending ? chromeCopy.saving[locale] : chromeCopy.save[locale]}
                      </button>
                    )}
                    {previewSnapshot && (
                      <button
                        type="button"
                        onClick={handlePreviewClick}
                        className="flex-1 rounded border border-[var(--brand-line)] px-6 py-2.5 text-[var(--brand-ink-soft)] transition-colors hover:border-[var(--brand-gold)] hover:text-[var(--brand-gold)] sm:flex-none"
                      >
                        {chromeCopy.preview[locale]}
                      </button>
                    )}
                  </div>
                )}
                <button
                  type="button"
                  disabled={publishPending}
                  onClick={togglePublish}
                  className={
                    isPublished
                      ? "w-full rounded border border-[var(--brand-line)] px-6 py-2.5 text-[var(--brand-ink-soft)] transition-colors hover:border-[var(--brand-gold)] hover:text-[var(--brand-gold)] disabled:opacity-60 sm:w-auto"
                      : "w-full rounded bg-[var(--brand-gold)] px-6 py-2.5 text-white transition-opacity hover:opacity-90 disabled:opacity-60 sm:w-auto"
                  }
                >
                  {publishPending
                    ? chromeCopy.processing[locale]
                    : isPublished
                      ? chromeCopy.unpublish[locale]
                      : isPaid
                        ? chromeCopy.publish[locale]
                        : chromeCopy.payToPublish[locale]}
                </button>
              </div>
              {!isPaid && !isPublished && (
                <p className="flex items-center gap-1.5 text-xs text-[var(--brand-ink-soft)]">
                  <ShieldIcon />
                  {chromeCopy.refundGuarantee[locale]}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
      {pendingHref && (
        <ConfirmDialog
          title={chromeCopy.unsavedTitle[locale]}
          message={chromeCopy.unsavedMessage[locale]}
          confirmLabel={chromeCopy.leave[locale]}
          danger
          onConfirm={() => {
            const href = pendingHref;
            setPendingHref(null);
            setDirty(false);
            router.push(href);
          }}
          onCancel={() => setPendingHref(null)}
        />
      )}
    </EditChromeContext.Provider>
  );
}
