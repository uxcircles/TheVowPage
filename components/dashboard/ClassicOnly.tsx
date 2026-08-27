"use client";

import type { ReactNode } from "react";
import { useTemplateId } from "@/components/dashboard/TemplateIdContext";

// Small generic gate for fields confirmed (by reading VowPlayTemplate.tsx,
// not guessed) to have no VowPlay equivalent - e.g. Gallery display style
// (momentsStyle), which VowPlay never reads: its moments row always renders
// the same way, there's nothing to pick between.
//
// CSS-hidden rather than unmounted: children like MomentsStyleField hold a
// `name="momentsStyle"` hidden input wired into WeddingEditForm's <form> via
// the `form=` attribute (same pattern as WeddingStylePicker/
// TemplateChoicePicker) - unmounting it removes that input from the form
// entirely, so saving while hidden would submit no value at all, and
// updateWeddingContent's `formData.get("momentsStyle") ?? "stack"` fallback
// would silently overwrite whatever the couple had actually chosen. Same
// "stays mounted, just hidden" reasoning as showFamily/showSchedule/
// showDressCode's own hidden inputs elsewhere in WeddingEditForm.
export function ClassicOnly({ children }: { children: ReactNode }) {
  const { templateId } = useTemplateId();
  return <div className={templateId === "classic" ? "" : "hidden"}>{children}</div>;
}
