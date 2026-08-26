"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

// Shares the *live, unsaved* template choice across the edit page's client
// islands (the picker itself, plus whichever sections need to react to it
// immediately - e.g. hiding Classic-only fields) without waiting for a save
// + reload round-trip. page.tsx (a server component) still owns the initial
// value from the DB; this only tracks in-progress edits.
const TemplateIdContext = createContext<{
  templateId: string;
  setTemplateId: (id: string) => void;
} | null>(null);

export function TemplateIdProvider({
  defaultTemplateId,
  children,
}: {
  defaultTemplateId: string;
  children: ReactNode;
}) {
  const [templateId, setTemplateId] = useState(defaultTemplateId);
  return (
    <TemplateIdContext.Provider value={{ templateId, setTemplateId }}>{children}</TemplateIdContext.Provider>
  );
}

export function useTemplateId() {
  const ctx = useContext(TemplateIdContext);
  if (!ctx) throw new Error("useTemplateId must be used within a TemplateIdProvider");
  return ctx;
}
