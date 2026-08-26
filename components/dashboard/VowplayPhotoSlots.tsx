"use client";

import { PhotoSlot } from "@/components/dashboard/PhotoSlot";
import { useTemplateId } from "@/components/dashboard/TemplateIdContext";
import { EditorCard } from "@/components/ui/EditorCard";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { draftEditorCopy } from "@/lib/i18n/dictionaries/dashboard";

type PhotoRef = { id: string | null; url: string | null };

// Only shown once VowPlay is selected (reacts live via TemplateIdContext,
// same as TemplateChoicePicker's colour/seal gating) - these three feed the
// "who's watching" guest picker cards, a concept Classic has no equivalent
// of at all, unlike venue/schedule/etc which stay visible for both.
export function VowplayPhotoSlots({
  weddingId,
  bride,
  groom,
  couple,
}: {
  weddingId: string;
  bride: PhotoRef;
  groom: PhotoRef;
  couple: PhotoRef;
}) {
  const { templateId } = useTemplateId();
  const locale = useLocale();

  if (templateId !== "vowplay") return null;

  return (
    <EditorCard title={draftEditorCopy.vowplayProfilePhotosTitle[locale]}>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        <PhotoSlot
          weddingId={weddingId}
          kind="bride"
          label={draftEditorCopy.bridePhotoLabel[locale]}
          photoId={bride.id}
          photoUrl={bride.url}
        />
        <PhotoSlot
          weddingId={weddingId}
          kind="groom"
          label={draftEditorCopy.groomPhotoLabel[locale]}
          photoId={groom.id}
          photoUrl={groom.url}
        />
        <PhotoSlot
          weddingId={weddingId}
          kind="couple"
          label={draftEditorCopy.couplePhotoLabel[locale]}
          photoId={couple.id}
          photoUrl={couple.url}
        />
      </div>
      <p className="mt-4 text-sm text-[var(--brand-ink-soft)]">{draftEditorCopy.vowplayProfilePhotosHint[locale]}</p>
    </EditorCard>
  );
}
