"use client";

import { WeddingStylePicker } from "@/components/dashboard/WeddingStylePicker";
import { FORM_ID } from "@/components/dashboard/WeddingEditForm";
import { useSetDirty } from "@/components/dashboard/WeddingChrome";
import { useTemplateId } from "@/components/dashboard/TemplateIdContext";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { draftEditorCopy } from "@/lib/i18n/dictionaries/dashboard";

const TEMPLATES = [
  { id: "classic", name: draftEditorCopy.templateClassicName },
  { id: "vowplay", name: draftEditorCopy.templateVowplayName },
] as const;

// Same hidden-input-into-a-foreign-<form> pattern as WeddingStylePicker -
// this lives in its own EditorCard, not inside WeddingEditForm's own <form>.
//
// templateId lives in TemplateIdProvider (context), not local state, so it's
// available to other client islands on the page too (VowplayPhotoSlots).
// Colour/wax-seal genuinely don't apply to VowPlay (confirmed: it's a single
// fixed champagne-gold look, no per-theme variants exist), so that picker is
// gated here. Everything else on the page (venue, schedule, photos, etc.)
// stays visible for both - VowPlay's public page is now really wired up to
// read it (see VowPlayTemplate), not just a placeholder.
//
// A <select> rather than the toggle-buttons used elsewhere on this page
// (colour, seal) deliberately: switching template is a much bigger change
// than switching a colour swatch, so it shouldn't be a single accidental
// click - a dropdown needs an extra deliberate step to open before picking.
export function TemplateChoicePicker({
  defaultTheme,
  defaultSeal,
}: {
  defaultTheme: string;
  defaultSeal: string;
}) {
  const locale = useLocale();
  const { templateId, setTemplateId } = useTemplateId();
  const setDirty = useSetDirty();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="mb-2 text-sm font-medium text-foreground">{draftEditorCopy.templateChoiceLabel[locale]}</p>
        <select
          name="templateId"
          form={FORM_ID}
          value={templateId}
          onChange={(e) => {
            setTemplateId(e.target.value);
            setDirty(true);
          }}
          className="rounded border border-[var(--brand-line)] bg-white px-3 py-2 text-sm text-foreground outline-none focus:border-[var(--brand-gold)]"
        >
          {TEMPLATES.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name[locale]}
              {t.id === "vowplay" ? ` — ${draftEditorCopy.templateVowplayBadge[locale]}` : ""}
            </option>
          ))}
        </select>
      </div>
      {templateId === "classic" && <WeddingStylePicker defaultTheme={defaultTheme} defaultSeal={defaultSeal} />}
    </div>
  );
}
