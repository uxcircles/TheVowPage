"use client";

import { useState } from "react";
import { updateMomentPhotoDetails } from "@/lib/actions/weddings";
import { useTemplateId } from "@/components/dashboard/TemplateIdContext";
import { EditorCard } from "@/components/ui/EditorCard";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { draftEditorCopy } from "@/lib/i18n/dictionaries/dashboard";

type MomentPhoto = { id: string; url: string; title: string; caption: string };

// VowPlay-only (gated live via TemplateIdContext, same as VowplayPhotoSlots)
// - lets the couple give each moment photo an "episode" title/synopsis for
// VowPlay's Netflix-style browsing grid. Deliberately separate from
// MomentsGallery (upload/reorder/delete, shared with Classic) rather than
// adding fields into that already-intricate drag-and-drop component - this
// only ever edits two plain text columns on an existing row, so it doesn't
// need any of that component's optimistic-upload/reorder machinery.
export function VowplayMomentTitles({ weddingId, photos }: { weddingId: string; photos: MomentPhoto[] }) {
  const { templateId } = useTemplateId();
  const locale = useLocale();
  const [edits, setEdits] = useState<Record<string, { title: string; caption: string }>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  if (templateId !== "vowplay" || photos.length === 0) return null;

  function valueFor(photo: MomentPhoto, field: "title" | "caption") {
    return edits[photo.id]?.[field] ?? photo[field];
  }

  function setValue(photoId: string, field: "title" | "caption", value: string, photo: MomentPhoto) {
    setEdits((prev) => ({
      ...prev,
      [photoId]: {
        title: field === "title" ? value : (prev[photoId]?.title ?? photo.title),
        caption: field === "caption" ? value : (prev[photoId]?.caption ?? photo.caption),
      },
    }));
  }

  async function handleBlur(photo: MomentPhoto) {
    const title = valueFor(photo, "title");
    const caption = valueFor(photo, "caption");
    if (title === photo.title && caption === photo.caption) return;
    setSavingId(photo.id);
    try {
      await updateMomentPhotoDetails(weddingId, photo.id, title, caption);
    } finally {
      setSavingId(null);
    }
  }

  return (
    <EditorCard title={draftEditorCopy.vowplayEpisodeTitlesTitle[locale]}>
      <p className="mb-4 text-sm text-[var(--brand-ink-soft)]">{draftEditorCopy.vowplayEpisodeTitlesHint[locale]}</p>
      <div className="flex flex-col gap-4">
        {photos.map((photo, i) => (
          <div key={photo.id} className="flex gap-3 rounded-lg border border-[var(--brand-line)] p-3">
            <img src={photo.url} alt="" className="h-20 w-14 shrink-0 rounded object-cover" />
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <p className="text-xs text-[var(--brand-ink-soft)]">S1:E{i + 1}</p>
              <input
                value={valueFor(photo, "title")}
                onChange={(e) => setValue(photo.id, "title", e.target.value, photo)}
                onBlur={() => handleBlur(photo)}
                placeholder={draftEditorCopy.vowplayEpisodeTitlePlaceholder[locale]}
                className="rounded border border-[var(--brand-line)] bg-white px-3 py-1.5 text-sm text-foreground outline-none focus:border-[var(--brand-gold)]"
              />
              <textarea
                value={valueFor(photo, "caption")}
                onChange={(e) => setValue(photo.id, "caption", e.target.value, photo)}
                onBlur={() => handleBlur(photo)}
                placeholder={draftEditorCopy.vowplayEpisodeCaptionPlaceholder[locale]}
                rows={2}
                className="rounded border border-[var(--brand-line)] bg-white px-3 py-1.5 text-sm text-foreground outline-none focus:border-[var(--brand-gold)]"
              />
            </div>
            {savingId === photo.id && (
              <p className="shrink-0 self-start text-xs text-[var(--brand-ink-soft)]">{draftEditorCopy.saving[locale]}</p>
            )}
          </div>
        ))}
      </div>
    </EditorCard>
  );
}
