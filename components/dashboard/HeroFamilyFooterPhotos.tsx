"use client";

import { PhotoSlot } from "@/components/dashboard/PhotoSlot";
import { useTemplateId } from "@/components/dashboard/TemplateIdContext";
import { EditorCard } from "@/components/ui/EditorCard";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { draftEditorCopy } from "@/lib/i18n/dictionaries/dashboard";

type PhotoRef = { id: string | null; url: string | null };

// Cover photo is used by both templates (VowPlay's hero background too).
// "Photo of the couple" and "Footer photo" are Classic-only - confirmed by
// reading VowPlayTemplate.tsx, which never reads familyPhotoUrl/
// footerPhotoUrl at all (its "family"-equivalent content is the bride/groom/
// couple guest-picker photos in VowplayPhotoSlots instead) - so unlike
// venue/schedule/etc, this isn't a guess: hide them for VowPlay rather than
// showing upload slots that quietly do nothing.
export function HeroFamilyFooterPhotos({
  weddingId,
  hero,
  family,
  footer,
}: {
  weddingId: string;
  hero: PhotoRef;
  family: PhotoRef;
  footer: PhotoRef;
}) {
  const { templateId } = useTemplateId();
  const locale = useLocale();
  const isClassic = templateId === "classic";

  return (
    <EditorCard title={isClassic ? draftEditorCopy.heroFamilyFooterTitle[locale] : draftEditorCopy.heroPhotoLabel[locale]}>
      <div className={`grid grid-cols-1 gap-6 ${isClassic ? "sm:grid-cols-3" : "sm:max-w-xs"}`}>
        <PhotoSlot weddingId={weddingId} kind="hero" label={draftEditorCopy.heroPhotoLabel[locale]} photoId={hero.id} photoUrl={hero.url} />
        {isClassic && (
          <>
            <PhotoSlot weddingId={weddingId} kind="family" label={draftEditorCopy.familyPhotoLabel[locale]} photoId={family.id} photoUrl={family.url} />
            <PhotoSlot weddingId={weddingId} kind="footer" label={draftEditorCopy.footerPhotoLabel[locale]} photoId={footer.id} photoUrl={footer.url} />
          </>
        )}
      </div>
    </EditorCard>
  );
}
