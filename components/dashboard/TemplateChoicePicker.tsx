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
        <div className="relative w-full sm:w-64">
          <select
            name="templateId"
            form={FORM_ID}
            value={templateId}
            onChange={(e) => {
              setTemplateId(e.target.value);
              setDirty(true);
            }}
            className="w-full appearance-none rounded border border-[var(--brand-line)] bg-white py-2 pl-3 pr-9 text-sm text-foreground outline-none focus:border-[var(--brand-gold)]"
          >
            {TEMPLATES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name[locale]}
                {t.id === "vowplay" ? ` — ${draftEditorCopy.templateVowplayBadge[locale]}` : ""}
              </option>
            ))}
          </select>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden="true"
            className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--brand-ink-soft)]"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
          </svg>
        </div>
      </div>
      {/* CSS-hidden rather than unmounted while VowPlay is selected: theme/
          seal each hold a hidden input wired into WeddingEditForm's <form>
          via the `form=` attribute. Unmounting would drop those inputs from
          the submission entirely, and updateWeddingContent's `?? "gold"` /
          `?? "calla"` fallbacks would then silently overwrite whatever
          colour/seal the couple had actually chosen on Classic - exactly
          the bug this same reasoning already fixed for momentsStyle (see
          ClassicOnly's comment). */}
      <div className={templateId === "classic" ? "" : "hidden"}>
        <WeddingStylePicker defaultTheme={defaultTheme} defaultSeal={defaultSeal} />
      </div>
    </div>
  );
}
