"use client";

import { useState } from "react";
import { ThemePicker } from "@/components/ui/ThemePicker";
import { SealPicker } from "@/components/ui/SealPicker";
import { FORM_ID } from "@/components/dashboard/WeddingEditForm";
import { useSetDirty } from "@/components/dashboard/WeddingChrome";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { draftEditorCopy } from "@/lib/i18n/dictionaries/dashboard";

// Renders outside <WeddingEditForm>'s <form> (it lives in its own top-level
// EditorCard on the edit page), so its hidden inputs submit into that form
// via the HTML `form` attribute instead of DOM nesting - which also means
// WeddingEditForm's own delegated input listener never sees these changes,
// so this marks dirty itself instead (see useSetDirty's doc comment).
export function WeddingStylePicker({
  defaultTheme,
  defaultSeal,
  showSeal = true,
}: {
  defaultTheme: string;
  defaultSeal: string;
  // The colour swatches (gold/rose/blue) apply to both templates - VowPlay
  // just resolves them to its own dark-mode palette (see
  // components/templates/vowplay/themes.ts) - but the wax-seal picker is a
  // physical-envelope metaphor that has no equivalent in VowPlay's digital
  // Netflix-style UI, so it's hidden there. CSS-hidden, not unmounted: same
  // "keep the hidden input submitting" reasoning as everywhere else this
  // picker's inputs get conditionally shown (see ClassicOnly's comment).
  showSeal?: boolean;
}) {
  const locale = useLocale();
  const [theme, setTheme] = useState(defaultTheme);
  const [sealDesign, setSealDesign] = useState(defaultSeal);
  const setDirty = useSetDirty();

  return (
    <div>
      <p className="mb-2 text-sm font-medium text-foreground">{draftEditorCopy.colorLabel[locale]}</p>
      <input type="hidden" name="theme" value={theme} form={FORM_ID} />
      <ThemePicker
        value={theme}
        onChange={(v) => {
          setTheme(v);
          setDirty(true);
        }}
      />
      <div className={showSeal ? "" : "hidden"}>
        <p className="mb-2 mt-6 text-sm font-medium text-foreground">{draftEditorCopy.sealLabel[locale]}</p>
        <input type="hidden" name="seal" value={sealDesign} form={FORM_ID} />
        <SealPicker
          value={sealDesign}
          onChange={(v) => {
            setSealDesign(v);
            setDirty(true);
          }}
        />
      </div>
    </div>
  );
}
