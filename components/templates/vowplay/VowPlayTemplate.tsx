"use client";

import { useMemo, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { localizedText, THANKS_MESSAGE_FALLBACK, type ClassicTemplateData } from "@/components/templates/classic/types";
import { buildGoogleCalendarUrl, buildIcsDataUrl, scheduleDetails } from "@/components/templates/classic/calendar";
import { VenueMap } from "@/components/templates/classic/VenueMap";
import { vowplayCopy } from "@/lib/i18n/dictionaries/template";
import { rsvpCopy, dietOptions, calendarEventCopy } from "@/lib/i18n/dictionaries/template";
import type { Locale } from "@/lib/i18n/shared";

export type VowplayPhotos = { bride: string | null; groom: string | null; couple: string | null };

type Profile = { label: string; photo: string | null; glyph: string };

// Vegetarian/vegan already rule out beef/pork/seafood - checking either
// clears and disables those, matching Classic's RsvpForm behaviour exactly
// (same rsvps table, same semantics - just a differently-styled form).
const MEAT_DIET_IDS = new Set(["no-beef", "no-pork", "seafood-allergy"]);

// Real data → real public page. Content and photo fields map directly onto
// ClassicTemplateData - the only things VowPlay doesn't use are the
// formal-invitation fields (parents/parents-relation/labels) and
// family/footer photos, which don't fit its Western "Olivia & Marcus"
// tone. The guest-picker photos (bride/groom/couple) are VowPlay-only,
// passed in separately since Classic has no equivalent concept.
export function VowPlayTemplate({
  data,
  vowplayPhotos,
  locale,
}: {
  data: ClassicTemplateData;
  vowplayPhotos: VowplayPhotos;
  locale: Locale;
}) {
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
    { label: vowplayCopy.profileBride[locale], photo: vowplayPhotos.bride, glyph: "🌸" },
    { label: vowplayCopy.profileGroom[locale], photo: vowplayPhotos.groom, glyph: "🎩" },
    { label: vowplayCopy.profileCouple[locale], photo: vowplayPhotos.couple, glyph: "💍" },
  ];

  const [selectedProfile, setSelectedProfile] = useState<Profile | null>(null);
  const [addingCustom, setAddingCustom] = useState(false);
  const [customLabel, setCustomLabel] = useState("");
  const [receptionOpen, setReceptionOpen] = useState(false);
  const [rsvpOpen, setRsvpOpen] = useState(false);
  const [momentsIndex, setMomentsIndex] = useState<number | null>(null);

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
      <div className="flex min-h-screen flex-col items-center justify-center gap-10 bg-[#0a0908] px-6 py-20 text-center text-[#f4ead2]">
        <p className="text-2xl font-bold tracking-[0.15em] text-[var(--brand-gold)]">{vowplayCopy.brand[locale]}</p>
        <h1 className="text-2xl font-semibold sm:text-3xl">{vowplayCopy.whoScreen[locale]}</h1>
        <div className="flex flex-wrap justify-center gap-5">
          {profiles.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => setSelectedProfile(p)}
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
              setSelectedProfile({ label, photo: null, glyph: "+" });
            }}
            className="flex flex-col items-center gap-3"
          >
            <p className="text-sm text-[#f4ead2]/70">{vowplayCopy.addIdentityPrompt[locale]}</p>
            <input
              autoFocus
              value={customLabel}
              onChange={(e) => setCustomLabel(e.target.value)}
              placeholder={vowplayCopy.addIdentityPlaceholder[locale]}
              className="rounded border border-[#f4ead2]/30 bg-transparent px-3 py-2 text-center text-[#f4ead2] outline-none focus:border-[var(--brand-gold)]"
            />
            <button type="submit" className="rounded-full bg-[var(--brand-gold)] px-6 py-2 text-sm font-medium text-black">
              {vowplayCopy.addIdentityConfirm[locale]}
            </button>
          </form>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0908] text-[#f4ead2]">
      <header className="flex items-center justify-between px-6 py-5 sm:px-10">
        <p className="text-lg font-bold tracking-[0.15em] text-[var(--brand-gold)]">{vowplayCopy.brand[locale]}</p>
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
              selectedProfile.photo
                ? { backgroundImage: `url("${selectedProfile.photo}")` }
                : { background: "linear-gradient(135deg, #6b3a3f, #2c1418)" }
            }
          />
          {selectedProfile.label}
        </button>
      </header>

      <section className="relative flex min-h-[70vh] flex-col items-start justify-end gap-4 px-6 pb-16 sm:px-10">
        {data.heroPhotoUrl && (
          <div className="absolute inset-0 -z-10">
            <img src={data.heroPhotoUrl} alt="" className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0a0908] via-[#0a0908]/40 to-transparent" />
          </div>
        )}
        <p className="text-xs uppercase tracking-[0.25em] text-[var(--brand-gold)]">{vowplayCopy.heroEyebrow[locale]}</p>
        <h1 className="text-4xl font-bold sm:text-6xl">
          {brideDisplay} {locale === "en" ? "&" : "＆"} {groomDisplay}
        </h1>
        <p className="max-w-xl italic text-[#f4ead2]/85">{taglineDisplay}</p>
        {eventDate && <p className="text-sm text-[#f4ead2]/80">{dateDisplay}</p>}
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => data.momentPhotoUrls.length > 0 && setMomentsIndex(0)}
            className="rounded bg-[var(--brand-gold)] px-6 py-3 text-sm font-semibold text-black"
          >
            {vowplayCopy.watchStory[locale]}
          </button>
          <button
            type="button"
            onClick={() => setReceptionOpen(true)}
            className="rounded border border-[#f4ead2]/40 px-6 py-3 text-sm font-semibold text-[#f4ead2]"
          >
            {vowplayCopy.receptionInfo[locale]}
          </button>
        </div>
      </section>

      {data.momentPhotoUrls.length > 0 && (
        <section className="px-6 pb-16 sm:px-10">
          <div className="flex gap-3 overflow-x-auto pb-2">
            {data.momentPhotoUrls.map((url, i) => (
              <button
                key={url}
                type="button"
                onClick={() => setMomentsIndex(i)}
                className="aspect-[2/3] w-32 shrink-0 overflow-hidden rounded bg-cover bg-center transition hover:scale-105 sm:w-40"
                style={{ backgroundImage: `url("${url}")` }}
              />
            ))}
          </div>
        </section>
      )}

      {momentsIndex !== null && data.momentPhotoUrls[momentsIndex] && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4">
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
              onClick={() => setMomentsIndex((i) => (i !== null ? i - 1 : i))}
              className="absolute left-4 text-3xl text-white/70 hover:text-white"
            >
              ‹
            </button>
          )}
          <img src={data.momentPhotoUrls[momentsIndex]} alt="" className="max-h-[85vh] max-w-[90vw] object-contain" />
          {momentsIndex < data.momentPhotoUrls.length - 1 && (
            <button
              type="button"
              aria-label={vowplayCopy.nextAria[locale]}
              onClick={() => setMomentsIndex((i) => (i !== null ? i + 1 : i))}
              className="absolute right-4 text-3xl text-white/70 hover:text-white"
            >
              ›
            </button>
          )}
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
                  <p className="text-[var(--brand-gold)]">{vowplayCopy.dateLabel[locale]}</p>
                  <p>
                    {dateDisplay} · {timeDisplay}
                  </p>
                </div>
              )}
              {(venueNameDisplay || data.venueAddress) && (
                <div>
                  <p className="text-[var(--brand-gold)]">{vowplayCopy.venueLabel[locale]}</p>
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
                  <p className="text-[var(--brand-gold)]">{vowplayCopy.dressCodeLabel[locale]}</p>
                  <p>{dressCodeDisplay}</p>
                </div>
              )}
              {data.showSchedule && scheduleDisplay.length > 0 && (
                <div>
                  <p className="mb-1 text-[var(--brand-gold)]">{vowplayCopy.programLabel[locale]}</p>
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
                  <p className="mb-1 text-[var(--brand-gold)]">{vowplayCopy.addToCalendar[locale]}</p>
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
                  className="mt-2 rounded bg-[var(--brand-gold)] px-6 py-3 text-sm font-semibold text-black"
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
              <input name="name" required className="rounded border border-[#f4ead2]/30 bg-transparent px-3 py-2 outline-none focus:border-[var(--brand-gold)]" />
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
                    <input type="number" name="adults" min={0} defaultValue={1} className="w-full min-w-0 rounded border border-[#f4ead2]/30 bg-transparent px-3 py-2 outline-none focus:border-[var(--brand-gold)]" />
                  </label>
                  <label className="flex min-w-0 flex-1 flex-col gap-1 text-sm">
                    {rsvpCopy.childrenCount[locale]}
                    <input type="number" name="children" min={0} defaultValue={0} className="w-full min-w-0 rounded border border-[#f4ead2]/30 bg-transparent px-3 py-2 outline-none focus:border-[var(--brand-gold)]" />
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
                    <input name="dietNote" placeholder={rsvpCopy.dietNotePlaceholder[locale]} className="rounded border border-[#f4ead2]/30 bg-transparent px-3 py-2 outline-none focus:border-[var(--brand-gold)]" />
                  </label>
                </fieldset>
              </>
            )}
            <label className="flex flex-col gap-1 text-sm">
              {rsvpCopy.messageLabel[locale]}
              <textarea name="message" rows={3} placeholder={rsvpCopy.messagePlaceholder[locale]} className="rounded border border-[#f4ead2]/30 bg-transparent px-3 py-2 outline-none focus:border-[var(--brand-gold)]" />
            </label>
            <div className="flex items-center justify-between">
              <button type="submit" disabled={rsvpSubmitting} className="rounded bg-[var(--brand-gold)] px-6 py-3 text-sm font-semibold text-black disabled:opacity-60">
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
