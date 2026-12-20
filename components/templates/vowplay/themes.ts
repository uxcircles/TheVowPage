// VowPlay's own accent-colour variants, mapped onto the SAME three theme
// IDs Classic already uses ("gold"/"rose"/"blue" from weddings.theme /
// CLASSIC_THEMES) - the couple picks from one shared colour swatch picker
// regardless of template, but each template resolves the id to its own
// actual colours, since VowPlay's dark Netflix-style UI needs a different
// palette than Classic's light cream one. Deliberately independent of
// app/globals.css's --brand-gold (the dashboard's own light-UI token,
// which happens to equal Classic's gold accent) - VowPlay must not drift
// if that dashboard token ever changes.
export type VowplayThemeId = "gold" | "rose" | "blue";

export type VowplayTheme = {
  id: VowplayThemeId;
  accent: string;
  accentInk: string; // text colour to put ON TOP of the accent (buttons)
};

export const VOWPLAY_THEMES: VowplayTheme[] = [
  { id: "gold", accent: "#caa542", accentInk: "#1a1410" },
  { id: "rose", accent: "#d98f86", accentInk: "#2a1412" },
  { id: "blue", accent: "#7fa8c9", accentInk: "#0f1b22" },
];

export function getVowplayTheme(id: string | null | undefined): VowplayTheme {
  return VOWPLAY_THEMES.find((t) => t.id === id) ?? VOWPLAY_THEMES[0];
}
