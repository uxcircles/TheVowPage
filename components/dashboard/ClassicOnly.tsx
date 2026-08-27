"use client";

import type { ReactNode } from "react";
import { useTemplateId } from "@/components/dashboard/TemplateIdContext";

// Small generic gate for fields confirmed (by reading VowPlayTemplate.tsx,
// not guessed) to have no VowPlay equivalent - e.g. Gallery display style
// (momentsStyle), which VowPlay never reads: its moments row always renders
// the same way, there's nothing to pick between.
export function ClassicOnly({ children }: { children: ReactNode }) {
  const { templateId } = useTemplateId();
  if (templateId !== "classic") return null;
  return <>{children}</>;
}
