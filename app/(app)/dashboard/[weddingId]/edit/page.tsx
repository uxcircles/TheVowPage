import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getOwnedWedding } from "@/lib/weddings";
import { WeddingEditForm } from "@/components/dashboard/WeddingEditForm";
import { SlugField } from "@/components/dashboard/SlugField";
import { TemplateChoicePicker } from "@/components/dashboard/TemplateChoicePicker";
import { TemplateIdProvider } from "@/components/dashboard/TemplateIdContext";
import { MomentsStyleField } from "@/components/dashboard/MomentsStyleField";
import { HeroFamilyFooterPhotos } from "@/components/dashboard/HeroFamilyFooterPhotos";
import { VowplayPhotoSlots } from "@/components/dashboard/VowplayPhotoSlots";
import { ClassicOnly } from "@/components/dashboard/ClassicOnly";
import { MomentsGallery } from "@/components/dashboard/MomentsGallery";
import { VowplayMomentTitles } from "@/components/dashboard/VowplayMomentTitles";
import { EditorCard } from "@/components/ui/EditorCard";
import { getLocale } from "@/lib/i18n/locale";
import { editPageCopy, draftEditorCopy } from "@/lib/i18n/dictionaries/dashboard";

export default async function EditWeddingPage({
  params,
}: {
  params: Promise<{ weddingId: string }>;
}) {
  const { weddingId } = await params;
  const wedding = await getOwnedWedding(weddingId);
  if (!wedding) notFound();
  const locale = await getLocale();

  const supabase = await createClient();
  const { data: photos } = await supabase
    .from("wedding_photos")
    .select("*")
    .eq("wedding_id", weddingId)
    .order("sort_order", { ascending: true });

  const publicUrl = (path: string) =>
    supabase.storage.from("wedding-photos").getPublicUrl(path).data.publicUrl;

  const heroPhoto = photos?.find((p) => p.kind === "hero");
  const familyPhoto = photos?.find((p) => p.kind === "family");
  const footerPhoto = photos?.find((p) => p.kind === "footer");
  const bridePhoto = photos?.find((p) => p.kind === "bride");
  const groomPhoto = photos?.find((p) => p.kind === "groom");
  const couplePhoto = photos?.find((p) => p.kind === "couple");
  const moments = (photos ?? []).filter((p) => p.kind === "moment");

  return (
    <TemplateIdProvider defaultTemplateId={wedding.template_id}>
      <div className="flex flex-col gap-10">
        <section>
          <h2 className="mb-4 text-lg font-medium">{editPageCopy.slugSection[locale]}</h2>
          {/* Rendered outside <WeddingEditForm>'s own <form> so it can sit in
              its own card at the top of the page (separate from the rest of
              the content fields further down) while still submitting through
              the same 儲存 action via the form attribute. */}
          <EditorCard>
            <SlugField slug={wedding.slug} />
          </EditorCard>
        </section>

        <section>
          <h2 className="mb-4 text-lg font-medium">{draftEditorCopy.templateSection[locale]}</h2>
          <EditorCard>
            <TemplateChoicePicker defaultTheme={wedding.theme} defaultSeal={wedding.seal} />
          </EditorCard>
        </section>

        <section>
          <h2 className="mb-4 text-lg font-medium">{draftEditorCopy.photosSection[locale]}</h2>
          <div className="flex flex-col gap-6">
            <HeroFamilyFooterPhotos
              weddingId={weddingId}
              hero={{ id: heroPhoto?.id ?? null, url: heroPhoto ? publicUrl(heroPhoto.storage_path) : null }}
              family={{ id: familyPhoto?.id ?? null, url: familyPhoto ? publicUrl(familyPhoto.storage_path) : null }}
              footer={{ id: footerPhoto?.id ?? null, url: footerPhoto ? publicUrl(footerPhoto.storage_path) : null }}
            />
            <VowplayPhotoSlots
              weddingId={weddingId}
              bride={{ id: bridePhoto?.id ?? null, url: bridePhoto ? publicUrl(bridePhoto.storage_path) : null }}
              groom={{ id: groomPhoto?.id ?? null, url: groomPhoto ? publicUrl(groomPhoto.storage_path) : null }}
              couple={{ id: couplePhoto?.id ?? null, url: couplePhoto ? publicUrl(couplePhoto.storage_path) : null }}
            />
            <EditorCard title={draftEditorCopy.momentsTitle[locale]}>
              <MomentsGallery
                weddingId={weddingId}
                photos={moments.map((p) => ({ id: p.id, url: publicUrl(p.storage_path) }))}
              />
              <ClassicOnly>
                <div className="mt-6">
                  <MomentsStyleField defaultValue={wedding.moments_style} />
                </div>
              </ClassicOnly>
            </EditorCard>
            <VowplayMomentTitles
              weddingId={weddingId}
              photos={moments.map((p) => ({ id: p.id, url: publicUrl(p.storage_path), title: p.title, caption: p.caption }))}
            />
          </div>
        </section>

        <section>
          <h2 className="mb-4 text-lg font-medium">{draftEditorCopy.contentSection[locale]}</h2>
          <WeddingEditForm
            weddingId={weddingId}
            wedding={wedding}
            heroPhotoUrl={heroPhoto ? publicUrl(heroPhoto.storage_path) : null}
            familyPhotoUrl={familyPhoto ? publicUrl(familyPhoto.storage_path) : null}
            footerPhotoUrl={footerPhoto ? publicUrl(footerPhoto.storage_path) : null}
            momentPhotoUrls={moments.map((p) => publicUrl(p.storage_path))}
            vowplayPhotos={{
              bride: bridePhoto ? publicUrl(bridePhoto.storage_path) : null,
              groom: groomPhoto ? publicUrl(groomPhoto.storage_path) : null,
              couple: couplePhoto ? publicUrl(couplePhoto.storage_path) : null,
            }}
            vowplayMoments={moments.map((p) => ({ url: publicUrl(p.storage_path), title: p.title, caption: p.caption }))}
          />
        </section>
      </div>
    </TemplateIdProvider>
  );
}
