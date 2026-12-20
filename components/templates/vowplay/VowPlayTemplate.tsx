"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { localizedText, THANKS_MESSAGE_FALLBACK, type ClassicTemplateData } from "@/components/templates/classic/types";
import { buildGoogleCalendarUrl, buildIcsDataUrl, scheduleDetails } from "@/components/templates/classic/calendar";
import { VenueMap } from "@/components/templates/classic/VenueMap";
import { getVowplayTheme } from "@/components/templates/vowplay/themes";
import { vowplayCopy } from "@/lib/i18n/dictionaries/template";
import { rsvpCopy, dietOptions, calendarEventCopy } from "@/lib/i18n/dictionaries/template";
import type { Locale } from "@/lib/i18n/shared";

export type VowplayPhotos = { bride: string | null; groom: string | null; couple: string | null };
export type VowplayMoment = { url: string; title: string; caption: string };
export type GuestbookMessage = { id: string; name: string; message: string; createdAt: string };

// No login/session per guest, so "continue watching" is tracked per device
// via localStorage rather than a backend - a visitor picks up their own
// watch history on return visits, which is the only "real" guest identity
// available here anyway (matches the decision to keep the whole profile
// picker itself client-only/decorative).
function watchedStorageKey(weddingId: string) {
  return `vowplay-watched-${weddingId}`;
}
function loadWatchedIndices(weddingId: string): number[] {
  try {
    const raw = window.localStorage.getItem(watchedStorageKey(weddingId));
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((n) => typeof n === "number") : [];
  } catch {
    return [];
  }
}

type ProfileKind = "bride" | "groom" | "couple";
type Profile = { kind: ProfileKind; label: string; photo: string | null; glyph: string };
// Only the kind (or, for a typed-in identity, the committed label text) is
// kept in state - not the translated label itself - so switching locale
// re-derives the header's displayed label live instead of freezing
// whatever language was active at the moment the guest picked a profile.
type SelectedProfile = { kind: ProfileKind; photo: string | null } | { kind: "custom"; label: string };

// Vegetarian/vegan already rule out beef/pork/seafood - checking either
// clears and disables those, matching Classic's RsvpForm behaviour exactly
// (same rsvps table, same semantics - just a differently-styled form).
const MEAT_DIET_IDS = new Set(["no-beef", "no-pork", "seafood-allergy"]);

function LangToggle({ locale, onToggle }: { locale: Locale; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={locale === "zh" ? "Switch to English" : "切換為中文"}
      title={locale === "zh" ? "EN" : "中文"}
      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#f4ead2]/70 transition hover:bg-white/10 hover:text-[#f4ead2]"
    >
      <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <ellipse cx="12" cy="12" rx="4" ry="9" />
        <path d="M3 12h18" />
        <path d="M4.8 7.5h14.4" />
        <path d="M4.8 16.5h14.4" />
      </svg>
    </button>
  );
}

// Real data → real public page. Content and photo fields map directly onto
// ClassicTemplateData - the only things VowPlay doesn't use are the
// formal-invitation fields (parents/parents-relation/labels) and
// family/footer photos, which don't fit its Western "Olivia & Marcus"
// tone. The guest-picker photos (bride/groom/couple) are VowPlay-only,
// passed in separately since Classic has no equivalent concept.
export function VowPlayTemplate({
  data,
  vowplayPhotos,
  vowplayMoments,
  guestbookMessages: initialGuestbookMessages,
  locale: initialLocale,
}: {
  data: ClassicTemplateData;
  vowplayPhotos: VowplayPhotos;
  vowplayMoments: VowplayMoment[];
  guestbookMessages: GuestbookMessage[];
  locale: Locale;
}) {
  // A guest-facing toggle (unlike Classic, which has none) only when the
  // couple actually turned bilingual on - VowPlay's Netflix-app framing
  // reads as something you'd expect to switch live, matching the original
  // prototype's globe-icon toggle; Classic's static-invitation framing
  // never had one, purely relying on which /en vs default URL a guest is
  // on. Seeded from the server-detected locale so it's still correct for a
  // guest who never touches the toggle.
  const [locale, setLocale] = useState(initialLocale);
  // Same "gold/rose/blue" ids and swatch picker Classic already has
  // (weddings.theme) - each just resolves to its own dark-mode-appropriate
  // colours here instead of Classic's light cream palette.
  const vpTheme = getVowplayTheme(data.theme);
  const vpAccentVars = { "--vp-accent": vpTheme.accent, "--vp-accent-ink": vpTheme.accentInk } as React.CSSProperties;
  const groomDisplay = localizedText(data.groomName, data.contentEn.groomName, locale, data.bilingualEnabled);
  const brideDisplay = localizedText(data.brideName, data.contentEn.brideName, locale, data.bilingualEnabled);
  const venueNameDisplay = localizedText(data.venueName, data.contentEn.venueName, locale, data.bilingualEnabled);
  const venueHallDisplay = localizedText(data.venueHall, data.contentEn.venueHall, locale, data.bilingualEnabled);
  const dressCodeDisplay = localizedText(data.dressCode, data.contentEn.dressCode, locale, data.bilingualEnabled);
  const taglineDisplay =
    localizedText(data.tagline, data.contentEn.tagline, locale, data.bilingualEnabled) || vowplayCopy.taglineFallback[locale];
  const thanksDisplay =
    localizedText(data.thanksMessage, data.contentEn.thanksMessage, locale, data.bilingualEnabled) ||
    THANKS_MESSAGE_FALLBACK[locale];

  const scheduleDisplay = useMemo(
    () =>
      data.schedule.map((row, i) => ({
        time: row.time,
        event: localizedText(row.event, data.contentEn.schedule?.[i]?.event, locale, data.bilingualEnabled),
      })),
    [data.schedule, data.contentEn.schedule, locale, data.bilingualEnabled]
  );

  const eventDate = data.eventDate ? new Date(data.eventDate) : null;
  const dateDisplay = eventDate
    ? new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "zh-Hant", {
        timeZone: data.timezone || undefined,
        weekday: "short",
        year: "numeric",
        month: "long",
        day: "numeric",
      }).format(eventDate)
    : "";
  const timeDisplay = eventDate
    ? new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "zh-Hant", {
        timeZone: data.timezone || undefined,
        hour: "numeric",
        minute: "2-digit",
      }).format(eventDate)
    : "";

  const googleCalendarUrl = useMemo(() => {
    if (!eventDate) return null;
    const title = `${groomDisplay} ＆ ${brideDisplay} ${calendarEventCopy.titleSuffix[locale]}`;
    const location = [venueNameDisplay, venueHallDisplay, data.venueAddress].filter(Boolean).join(calendarEventCopy.locationSeparator[locale]);
    const details = scheduleDetails(scheduleDisplay);
    const end = new Date(eventDate.getTime() + 4 * 60 * 60 * 1000);
    return buildGoogleCalendarUrl({ title, location, details, start: eventDate, end });
  }, [eventDate, groomDisplay, brideDisplay, venueNameDisplay, venueHallDisplay, data.venueAddress, scheduleDisplay, locale]);

  const icsLinkRef = useRef<HTMLAnchorElement>(null);
  function fillIcsLink() {
    if (!eventDate || !icsLinkRef.current) return;
    const title = `${groomDisplay} ＆ ${brideDisplay} ${calendarEventCopy.titleSuffix[locale]}`;
    const location = [venueNameDisplay, venueHallDisplay, data.venueAddress].filter(Boolean).join(calendarEventCopy.locationSeparator[locale]);
    const details = scheduleDetails(scheduleDisplay);
    const end = new Date(eventDate.getTime() + 4 * 60 * 60 * 1000);
    const ics = buildIcsDataUrl({ title, location, details, start: eventDate, end, uid: `${data.weddingId}@vowplay-wedding` });
    icsLinkRef.current.href = ics;
    icsLinkRef.current.download = `${groomDisplay}${brideDisplay}${calendarEventCopy.icsFilenameSuffix[locale]}.ics`;
  }

  const profiles: Profile[] = [
    { kind: "bride", label: vowplayCopy.profileBride[locale], photo: vowplayPhotos.bride, glyph: "🌸" },
    { kind: "groom", label: vowplayCopy.profileGroom[locale], photo: vowplayPhotos.groom, glyph: "🎩" },
    { kind: "couple", label: vowplayCopy.profileCouple[locale], photo: vowplayPhotos.couple, glyph: "💍" },
  ];

  const [selectedProfile, setSelectedProfile] = useState<SelectedProfile | null>(null);
  // Derived fresh every render from the current `locale`, so it re-translates
  // on toggle instead of freezing whatever language was active at pick-time.
  const selectedLabel =
    selectedProfile?.kind === "custom" ? selectedProfile.label : profiles.find((p) => p.kind === selectedProfile?.kind)?.label ?? "";
  const selectedPhoto = selectedProfile && selectedProfile.kind !== "custom" ? selectedProfile.photo : null;
  const [addingCustom, setAddingCustom] = useState(false);
  const [customLabel, setCustomLabel] = useState("");
  const [receptionOpen, setReceptionOpen] = useState(false);
  const [rsvpOpen, setRsvpOpen] = useState(false);
  const [momentsIndex, setMomentsIndex] = useState<number | null>(null);
  const [watchedIndices, setWatchedIndices] = useState<number[]>([]);
  useEffect(() => {
    setWatchedIndices(loadWatchedIndices(data.weddingId));
  }, [data.weddingId]);
  function markWatched(index: number) {
    setWatchedIndices((prev) => {
      const next = [index, ...prev.filter((i) => i !== index)].slice(0, 10);
      try {
        window.localStorage.setItem(watchedStorageKey(data.weddingId), JSON.stringify(next));
      } catch {
        // Private browsing / storage disabled - continue watching just
        // won't persist across visits, nothing else depends on it.
      }
      return next;
    });
  }
  const continueWatching = watchedIndices.map((i) => ({ index: i, moment: vowplayMoments[i] })).filter((e) => e.moment);

  const [guestbookOpen, setGuestbookOpen] = useState(false);
  const [guestbookMessages, setGuestbookMessages] = useState(initialGuestbookMessages);
  const [guestbookName, setGuestbookName] = useState("");
  const [guestbookText, setGuestbookText] = useState("");
  const [guestbookSubmitting, setGuestbookSubmitting] = useState(false);
  async function handleGuestbookSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const name = guestbookName.trim();
    const message = guestbookText.trim();
    if (!name || !message) return;
    setGuestbookSubmitting(true);
    const supabase = createClient();
    const { data: inserted, error } = await supabase
      .from("guestbook_messages")
      .insert({ wedding_id: data.weddingId, name, message })
      .select()
      .single();
    setGuestbookSubmitting(false);
    if (error || !inserted) return;
    setGuestbookMessages((prev) => [{ id: inserted.id, name: inserted.name, message: inserted.message, createdAt: inserted.created_at }, ...prev]);
    setGuestbookName("");
    setGuestbookText("");
  }

  const [attending, setAttending] = useState<"yes" | "no">("yes");
  const [diet, setDiet] = useState<Set<string>>(new Set());
  const [rsvpStatus, setRsvpStatus] = useState("");
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const vegetarianOrVegan = diet.has("vegetarian") || diet.has("vegan");

  function toggleDiet(id: string) {
    setDiet((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
        if (id === "vegetarian" || id === "vegan") for (const meat of MEAT_DIET_IDS) next.delete(meat);
      }
      return next;
    });
  }

  async function handleRsvpSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    const name = String(formData.get("name") ?? "").trim();
    const message = String(formData.get("message") ?? "").trim();
    const adults = attending === "yes" ? Number(formData.get("adults") ?? 1) : 0;
    const children = attending === "yes" ? Number(formData.get("children") ?? 0) : 0;
    const dietNote = attending === "yes" ? String(formData.get("dietNote") ?? "").trim() : "";
    const dietValue =
      attending === "yes"
        ? dietOptions
            .filter((option) => diet.has(option.id))
            .map((option) => option[locale])
            .join(locale === "en" ? ", " : "、")
        : "";
    if (!name) return;

    setRsvpSubmitting(true);
    setRsvpStatus(rsvpCopy.submitting[locale]);
    const supabase = createClient();
    const { error } = await supabase.from("rsvps").insert({
      wedding_id: data.weddingId,
      name,
      attending: attending === "yes",
      adults,
      children,
      diet: dietValue,
      diet_note: dietNote,
      message,
    });
    setRsvpSubmitting(false);

    if (error) {
      setRsvpStatus(rsvpCopy.submitFailed[locale]);
      return;
    }
    setRsvpStatus(rsvpCopy.submitSuccess[locale]);
    form.reset();
    setAttending("yes");
    setDiet(new Set());
    setTimeout(() => setRsvpOpen(false), 1400);
  }

  if (!selectedProfile) {
    return (
      <div
        className="relative flex min-h-screen flex-col items-center justify-center gap-10 bg-[#0a0908] px-6 py-20 text-center text-[#f4ead2]"
        style={vpAccentVars}
      >
        {data.bilingualEnabled && (
          <div className="absolute right-4 top-4 sm:right-8 sm:top-8">
            <LangToggle locale={locale} onToggle={() => setLocale((l) => (l === "zh" ? "en" : "zh"))} />
          </div>
        )}
        <p className="text-2xl font-bold tracking-[0.15em] text-[var(--vp-accent)]">{vowplayCopy.brand[locale]}</p>
        <h1 className="text-2xl font-semibold sm:text-3xl">{vowplayCopy.whoScreen[locale]}</h1>
        <div className="flex flex-wrap justify-center gap-5">
          {profiles.map((p) => (
            <button
              key={p.kind}
              type="button"
              onClick={() => setSelectedProfile({ kind: p.kind, photo: p.photo })}
              className="flex w-28 flex-col items-center gap-2 sm:w-36"
            >
              <span
                className="flex aspect-square w-full items-center justify-center rounded-xl bg-cover bg-center text-4xl outline outline-3 outline-transparent transition hover:outline-[#f4ead2]"
                style={
                  p.photo
                    ? { backgroundImage: `url("${p.photo}")` }
                    : { background: "linear-gradient(135deg, #6b3a3f, #2c1418)" }
                }
              >
                {!p.photo && p.glyph}
              </span>
              <span className="text-sm text-[#f4ead2]/80">{p.label}</span>
            </button>
          ))}
          <button
            type="button"
            onClick={() => setAddingCustom(true)}
            className="flex w-28 flex-col items-center gap-2 sm:w-36"
          >
            <span className="flex aspect-square w-full items-center justify-center rounded-xl border-2 border-dashed border-[#f4ead2]/30 text-3xl text-[#f4ead2]/60 transition hover:border-[#f4ead2]/60">
              +
            </span>
            <span className="text-sm text-[#f4ead2]/80">{vowplayCopy.profileAdd[locale]}</span>
          </button>
        </div>
        {addingCustom && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const label = customLabel.trim();
              if (!label) return;
              setSelectedProfile({ kind: "custom", label });
            }}
            className="flex flex-col items-center gap-3"
          >
            <p className="text-sm text-[#f4ead2]/70">{vowplayCopy.addIdentityPrompt[locale]}</p>
            <input
              autoFocus
              value={customLabel}
              onChange={(e) => setCustomLabel(e.target.value)}
              placeholder={vowplayCopy.addIdentityPlaceholder[locale]}
              className="rounded border border-[#f4ead2]/30 bg-transparent px-3 py-2 text-center text-[#f4ead2] outline-none focus:border-[var(--vp-accent)]"
            />
            <button type="submit" className="rounded-full bg-[var(--vp-accent)] px-6 py-2 text-sm font-medium text-[var(--vp-accent-ink)]">
              {vowplayCopy.addIdentityConfirm[locale]}
            </button>
          </form>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0908] text-[#f4ead2]" style={vpAccentVars}>
      <header className="flex items-center justify-between px-6 py-5 sm:px-10">
        <p className="text-lg font-bold tracking-[0.15em] text-[var(--vp-accent)]">{vowplayCopy.brand[locale]}</p>
        <div className="flex items-center gap-1">
          {data.bilingualEnabled && (
            <LangToggle locale={locale} onToggle={() => setLocale((l) => (l === "zh" ? "en" : "zh"))} />
          )}
          <button
            type="button"
            onClick={() => setGuestbookOpen(true)}
            className="text-sm text-[#f4ead2]/70 hover:text-[#f4ead2]"
          >
            {vowplayCopy.guestbook[locale]}
          </button>
          <button
            type="button"
            onClick={() => {
              setSelectedProfile(null);
              setAddingCustom(false);
              setCustomLabel("");
            }}
            className="flex items-center gap-2 text-sm text-[#f4ead2]/70 hover:text-[#f4ead2]"
          >
            <span
              className="h-7 w-7 rounded bg-cover bg-center"
              style={
                selectedPhoto
                  ? { backgroundImage: `url("${selectedPhoto}")` }
                  : { background: "linear-gradient(135deg, #6b3a3f, #2c1418)" }
              }
            />
            {selectedLabel}
          </button>
        </div>
      </header>

      <section className="relative flex min-h-[70vh] flex-col items-start justify-end gap-4 px-6 pb-16 sm:px-10">
        {data.heroPhotoUrl && (
          <div className="absolute inset-0 -z-10">
            <img src={data.heroPhotoUrl} alt="" className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0a0908] via-[#0a0908]/40 to-transparent" />
          </div>
        )}
        <p className="text-xs uppercase tracking-[0.25em] text-[var(--vp-accent)]">{vowplayCopy.heroEyebrow[locale]}</p>
        <h1 className="text-4xl font-bold sm:text-6xl">
          {brideDisplay} {locale === "en" ? "&" : "＆"} {groomDisplay}
        </h1>
        <p className="max-w-xl italic text-[#f4ead2]/85">{taglineDisplay}</p>
        {eventDate && <p className="text-sm text-[#f4ead2]/80">{dateDisplay}</p>}
        <div className="mt-4 flex flex-wrap gap-3">
          {vowplayMoments.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setMomentsIndex(0);
                markWatched(0);
              }}
              className="rounded bg-[var(--vp-accent)] px-6 py-3 text-sm font-semibold text-[var(--vp-accent-ink)]"
            >
              {vowplayCopy.watchStory[locale]}
            </button>
          )}
          <button
            type="button"
            onClick={() => setReceptionOpen(true)}
            className="rounded border border-[#f4ead2]/40 px-6 py-3 text-sm font-semibold text-[#f4ead2]"
          >
            {vowplayCopy.receptionInfo[locale]}
          </button>
        </div>
      </section>

      {continueWatching.length > 0 && (
        <section className="px-6 pb-10 sm:px-10">
          <h2 className="mb-3 text-lg font-semibold">{vowplayCopy.continueWatching[locale]}</h2>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {continueWatching.map(({ index, moment }) => (
              <button
                key={index}
                type="button"
                onClick={() => {
                  setMomentsIndex(index);
                  markWatched(index);
                }}
                className="w-32 shrink-0 text-left sm:w-40"
              >
                <span
                  className="block aspect-[2/3] overflow-hidden rounded bg-cover bg-center transition hover:scale-105"
                  style={{ backgroundImage: `url("${moment.url}")` }}
                />
                <span className="mt-1 block truncate text-xs text-[#f4ead2]/70">
                  S1:E{index + 1} {moment.title}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {vowplayMoments.length > 0 && (
        <section className="px-6 pb-16 sm:px-10">
          <h2 className="mb-3 text-lg font-semibold">{vowplayCopy.allEpisodes[locale]}</h2>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {vowplayMoments.map((moment, i) => (
              <button
                key={moment.url + i}
                type="button"
                onClick={() => {
                  setMomentsIndex(i);
                  markWatched(i);
                }}
                className="w-32 shrink-0 text-left sm:w-40"
              >
                <span
                  className="block aspect-[2/3] overflow-hidden rounded bg-cover bg-center transition hover:scale-105"
                  style={{ backgroundImage: `url("${moment.url}")` }}
                />
                <span className="mt-1 block truncate text-xs text-[#f4ead2]/70">
                  S1:E{i + 1} {moment.title}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {momentsIndex !== null && vowplayMoments[momentsIndex] && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/90 p-4">
          <button
            type="button"
            aria-label={vowplayCopy.closeAria[locale]}
            onClick={() => setMomentsIndex(null)}
            className="absolute right-4 top-4 text-3xl text-white/80 hover:text-white"
          >
            &times;
          </button>
          {momentsIndex > 0 && (
            <button
              type="button"
              aria-label={vowplayCopy.prevAria[locale]}
              onClick={() => setMomentsIndex((i) => {
                const next = i !== null ? i - 1 : i;
                if (next !== null) markWatched(next);
                return next;
              })}
              className="absolute left-4 text-3xl text-white/70 hover:text-white"
            >
              ‹
            </button>
          )}
          <img src={vowplayMoments[momentsIndex].url} alt="" className="max-h-[70vh] max-w-[90vw] object-contain" />
          <div className="mt-4 max-w-md text-center text-[#f4ead2]">
            <p className="text-sm text-[var(--vp-accent)]">S1:E{momentsIndex + 1}</p>
            {vowplayMoments[momentsIndex].title && <p className="text-lg font-semibold">{vowplayMoments[momentsIndex].title}</p>}
            {vowplayMoments[momentsIndex].caption && (
              <p className="mt-1 text-sm text-[#f4ead2]/70">{vowplayMoments[momentsIndex].caption}</p>
            )}
          </div>
          {momentsIndex < vowplayMoments.length - 1 && (
            <button
              type="button"
              aria-label={vowplayCopy.nextAria[locale]}
              onClick={() => setMomentsIndex((i) => {
                const next = i !== null ? i + 1 : i;
                if (next !== null) markWatched(next);
                return next;
              })}
              className="absolute right-4 text-3xl text-white/70 hover:text-white"
            >
              ›
            </button>
          )}
        </div>
      )}

      {guestbookOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          onClick={(e) => e.target === e.currentTarget && setGuestbookOpen(false)}
        >
          <div className="flex max-h-[85vh] w-full max-w-md flex-col overflow-y-auto rounded-lg bg-[#151210] p-6 text-[#f4ead2]">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-semibold">{vowplayCopy.guestbook[locale]}</h2>
              <button type="button" aria-label={vowplayCopy.closeAria[locale]} onClick={() => setGuestbookOpen(false)} className="text-2xl text-[#f4ead2]/60 hover:text-[#f4ead2]">
                &times;
              </button>
            </div>
            <form onSubmit={handleGuestbookSubmit} className="mb-5 flex flex-col gap-2">
              <input
                value={guestbookName}
                onChange={(e) => setGuestbookName(e.target.value)}
                placeholder={vowplayCopy.guestbookNamePlaceholder[locale]}
                required
                className="rounded border border-[#f4ead2]/30 bg-transparent px-3 py-2 text-sm outline-none focus:border-[var(--vp-accent)]"
              />
              <textarea
                value={guestbookText}
                onChange={(e) => setGuestbookText(e.target.value)}
                placeholder={vowplayCopy.guestbookMessagePlaceholder[locale]}
                rows={2}
                required
                className="rounded border border-[#f4ead2]/30 bg-transparent px-3 py-2 text-sm outline-none focus:border-[var(--vp-accent)]"
              />
              <button
                type="submit"
                disabled={guestbookSubmitting}
                className="self-start rounded bg-[var(--vp-accent)] px-5 py-2 text-sm font-semibold text-[var(--vp-accent-ink)] disabled:opacity-60"
              >
                {vowplayCopy.guestbookSubmit[locale]}
              </button>
            </form>
            <div className="flex flex-col gap-3 border-t border-[#f4ead2]/10 pt-4">
              {guestbookMessages.length === 0 && (
                <p className="text-sm text-[#f4ead2]/60">{vowplayCopy.guestbookEmpty[locale]}</p>
              )}
              {guestbookMessages.map((m) => (
                <div key={m.id} className="text-sm">
                  <p className="font-semibold text-[var(--vp-accent)]">{m.name}</p>
                  <p className="text-[#f4ead2]/85">{m.message}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {receptionOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          onClick={(e) => e.target === e.currentTarget && setReceptionOpen(false)}
        >
          <div className="max-h-[85vh] w-full max-w-md overflow-y-auto rounded-lg bg-[#151210] p-6 text-[#f4ead2]">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-semibold">{vowplayCopy.receptionInfo[locale]}</h2>
              <button type="button" aria-label={vowplayCopy.closeAria[locale]} onClick={() => setReceptionOpen(false)} className="text-2xl text-[#f4ead2]/60 hover:text-[#f4ead2]">
                &times;
              </button>
            </div>
            <div className="flex flex-col gap-4 text-sm">
              {eventDate && (
                <div>
                  <p className="text-[var(--vp-accent)]">{vowplayCopy.dateLabel[locale]}</p>
                  <p>
                    {dateDisplay} · {timeDisplay}
                  </p>
                </div>
              )}
              {(venueNameDisplay || data.venueAddress) && (
                <div>
                  <p className="text-[var(--vp-accent)]">{vowplayCopy.venueLabel[locale]}</p>
                  <p>{[venueNameDisplay, venueHallDisplay].filter(Boolean).join(" · ")}</p>
                  {data.venueAddress && <p className="text-[#f4ead2]/70">{data.venueAddress}</p>}
                </div>
              )}
              {data.venueLat !== null && data.venueLng !== null && (
                <div className="h-48 overflow-hidden rounded">
                  <VenueMap lat={data.venueLat} lng={data.venueLng} label={venueNameDisplay || brideDisplay} />
                </div>
              )}
              {data.showDressCode && dressCodeDisplay && (
                <div>
                  <p className="text-[var(--vp-accent)]">{vowplayCopy.dressCodeLabel[locale]}</p>
                  <p>{dressCodeDisplay}</p>
                </div>
              )}
              {data.showSchedule && scheduleDisplay.length > 0 && (
                <div>
                  <p className="mb-1 text-[var(--vp-accent)]">{vowplayCopy.programLabel[locale]}</p>
                  <ul className="flex flex-col gap-1">
                    {scheduleDisplay.map((row, i) => (
                      <li key={i} className="flex gap-3">
                        <span className="text-[#f4ead2]/60">{row.time}</span>
                        <span>{row.event}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {thanksDisplay && <p className="italic text-[#f4ead2]/80">{thanksDisplay}</p>}
              {googleCalendarUrl && (
                <div>
                  <p className="mb-1 text-[var(--vp-accent)]">{vowplayCopy.addToCalendar[locale]}</p>
                  <div className="flex gap-2">
                    <a href={googleCalendarUrl} target="_blank" rel="noopener" className="rounded border border-[#f4ead2]/30 px-3 py-1.5 text-xs">
                      + {vowplayCopy.googleCalendar[locale]}
                    </a>
                    <a href="#" ref={icsLinkRef} onClick={fillIcsLink} className="rounded border border-[#f4ead2]/30 px-3 py-1.5 text-xs">
                      + {vowplayCopy.appleOutlook[locale]}
                    </a>
                  </div>
                </div>
              )}
              {data.showRsvp && (
                <button
                  type="button"
                  onClick={() => {
                    setReceptionOpen(false);
                    setRsvpOpen(true);
                  }}
                  className="mt-2 rounded bg-[var(--vp-accent)] px-6 py-3 text-sm font-semibold text-[var(--vp-accent-ink)]"
                >
                  {vowplayCopy.rsvpButton[locale]}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {rsvpOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          onClick={(e) => e.target === e.currentTarget && setRsvpOpen(false)}
        >
          <form onSubmit={handleRsvpSubmit} className="flex max-h-[85vh] w-full max-w-md flex-col gap-4 overflow-y-auto rounded-lg bg-[#151210] p-6 text-[#f4ead2]">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">RSVP</h2>
              <button type="button" aria-label={vowplayCopy.closeAria[locale]} onClick={() => setRsvpOpen(false)} className="text-2xl text-[#f4ead2]/60 hover:text-[#f4ead2]">
                &times;
              </button>
            </div>
            <label className="flex flex-col gap-1 text-sm">
              {rsvpCopy.name[locale]}
              <input name="name" required className="rounded border border-[#f4ead2]/30 bg-transparent px-3 py-2 outline-none focus:border-[var(--vp-accent)]" />
            </label>
            <fieldset className="flex gap-4 text-sm">
              <legend className="mb-1 w-full">{rsvpCopy.attendingLegend[locale]}</legend>
              <label className="flex items-center gap-1.5">
                <input type="radio" name="attending" checked={attending === "yes"} onChange={() => setAttending("yes")} />
                {rsvpCopy.attendingYes[locale]}
              </label>
              <label className="flex items-center gap-1.5">
                <input type="radio" name="attending" checked={attending === "no"} onChange={() => setAttending("no")} />
                {rsvpCopy.attendingNo[locale]}
              </label>
            </fieldset>
            {attending === "yes" && (
              <>
                <div className="flex gap-4">
                  <label className="flex min-w-0 flex-1 flex-col gap-1 text-sm">
                    {rsvpCopy.adultsCount[locale]}
                    <input type="number" name="adults" min={0} defaultValue={1} className="w-full min-w-0 rounded border border-[#f4ead2]/30 bg-transparent px-3 py-2 outline-none focus:border-[var(--vp-accent)]" />
                  </label>
                  <label className="flex min-w-0 flex-1 flex-col gap-1 text-sm">
                    {rsvpCopy.childrenCount[locale]}
                    <input type="number" name="children" min={0} defaultValue={0} className="w-full min-w-0 rounded border border-[#f4ead2]/30 bg-transparent px-3 py-2 outline-none focus:border-[var(--vp-accent)]" />
                  </label>
                </div>
                <fieldset className="text-sm">
                  <legend className="mb-1">{rsvpCopy.dietLegend[locale]}</legend>
                  <p className="mb-2 text-xs text-[#f4ead2]/60">{rsvpCopy.dietHint[locale]}</p>
                  <div className="flex flex-wrap gap-x-4 gap-y-1.5">
                    {dietOptions.map((option) => (
                      <label key={option.id} className="flex items-center gap-1.5">
                        <input
                          type="checkbox"
                          checked={diet.has(option.id)}
                          disabled={vegetarianOrVegan && MEAT_DIET_IDS.has(option.id)}
                          onChange={() => toggleDiet(option.id)}
                        />
                        {option[locale]}
                      </label>
                    ))}
                  </div>
                  <label className="mt-2 flex flex-col gap-1">
                    {rsvpCopy.dietNote[locale]}
                    <input name="dietNote" placeholder={rsvpCopy.dietNotePlaceholder[locale]} className="rounded border border-[#f4ead2]/30 bg-transparent px-3 py-2 outline-none focus:border-[var(--vp-accent)]" />
                  </label>
                </fieldset>
              </>
            )}
            <label className="flex flex-col gap-1 text-sm">
              {rsvpCopy.messageLabel[locale]}
              <textarea name="message" rows={3} placeholder={rsvpCopy.messagePlaceholder[locale]} className="rounded border border-[#f4ead2]/30 bg-transparent px-3 py-2 outline-none focus:border-[var(--vp-accent)]" />
            </label>
            <div className="flex items-center justify-between">
              <button type="submit" disabled={rsvpSubmitting} className="rounded bg-[var(--vp-accent)] px-6 py-3 text-sm font-semibold text-[var(--vp-accent-ink)] disabled:opacity-60">
                {rsvpCopy.submit[locale]}
              </button>
              <p className="text-sm text-[#f4ead2]/70">{rsvpStatus}</p>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
